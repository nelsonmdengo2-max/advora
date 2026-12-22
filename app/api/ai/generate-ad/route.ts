import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { generateAdCopy, aiProviderName, aiModelName, type AdCopyResult } from "@/lib/ai";
import { assertQuota, recordCredits, getUsage } from "@/lib/usage";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const requestSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  productName: z.string().trim().min(2).max(120),
  productDescription: z.string().trim().min(5).max(1200),
  audience: z.string().trim().max(300).optional().default("Wateja wanaoweza kununua bidhaa hii"),
  platform: z.enum(["Facebook", "Instagram", "TikTok", "LinkedIn", "WhatsApp", "X"]),
  language: z.enum(["sw", "en"]).default("sw"),
  tone: z.enum(["professional", "friendly", "persuasive", "luxury", "playful", "creative"]).default("persuasive"),
  offer: z.string().trim().max(300).optional(),
  save: z.boolean().optional().default(false),
});

export async function POST(req: Request) {
  try {
    if (!rateLimit(`ai-text:${clientIp(req)}`, 12, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi za AI. Subiri dakika moja.");
    }
    const user = await requireApiUser();
    const parsed = requestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Taarifa ulizoingiza hazijakamilika au si sahihi.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const input = parsed.data;
    await requireMembership(input.workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({
      where: { id: input.workspaceId },
      select: { plan: true },
    });

    // Plan quota check before calling the provider.
    try {
      await assertQuota(input.workspaceId, workspace?.plan ?? "FREE", "AI_TEXT");
    } catch {
      throw new ApiError(402, "Umefika ukomo wa tangazo za AI wa mpango wako mwezi huu. Boresha mpango ili kuendelea.");
    }

    let result: AdCopyResult;
    try {
      result = await generateAdCopy({
        productName: input.productName,
        productDescription: input.productDescription,
        audience: input.audience,
        platform: input.platform,
        language: input.language,
        tone: input.tone,
        offer: input.offer,
      });
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "RATE_LIMIT") {
        throw new ApiError(429, "AI imefikiwa na kikomo cha matumizi. Jaribu tena baadaye.");
      }
      console.error("ADVORA AI generate-ad failed", error instanceof Error ? error.message : error);
      throw new ApiError(502, "Imeshindikana kutengeneza tangazo kwa sasa.");
    }

    // Successful generation counts against the plan quota.
    await recordCredits({ workspaceId: input.workspaceId, userId: user.id, kind: "AI_TEXT", task: "ad_copy", provider: aiProviderName(), model: aiModelName(), meta: { platform: input.platform, language: input.language } });
    const usage = (await getUsage(input.workspaceId, workspace?.plan ?? "FREE", ["AI_TEXT"])).find((u) => u.kind === "AI_TEXT")!;

    if (input.save) {
      await prisma.adContent.create({
        data: {
          workspaceId: input.workspaceId,
          kind: "AD_COPY",
          platform: input.platform,
          language: input.language,
          tone: input.tone,
          productName: input.productName,
          payload: result,
        },
      });
    }

    await audit({
      workspaceId: input.workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "ai.generate_ad",
      entity: "AI",
      meta: { provider: aiProviderName(), platform: input.platform, language: input.language },
      ip: clientIp(req),
    });

    return NextResponse.json({ result, usage: { aiText: { used: usage.used, limit: usage.limit } } });
  } catch (error) {
    return toErrorResponse(error);
  }
}
