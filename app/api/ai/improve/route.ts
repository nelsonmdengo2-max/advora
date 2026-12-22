import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { improveContent, aiProviderName, aiModelName } from "@/lib/ai";
import { assertQuota, recordCredits, getUsage } from "@/lib/usage";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const requestSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  action: z.enum(["rewrite", "shorten", "expand", "translate", "grammar", "tone"]),
  text: z.string().trim().min(5).max(4000),
  language: z.enum(["sw", "en"]).default("sw"),
  tone: z.enum(["professional", "friendly", "persuasive", "luxury", "playful", "creative"]).optional(),
});

export async function POST(req: Request) {
  try {
    if (!rateLimit(`ai-improve:${clientIp(req)}`, 12, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi za AI. Subiri dakika moja.");
    }
    const user = await requireApiUser();
    const parsed = requestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa hazijakamilika au si sahihi.");

    const input = parsed.data;
    await requireMembership(input.workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({ where: { id: input.workspaceId }, select: { plan: true } });

    try {
      await assertQuota(input.workspaceId, workspace?.plan ?? "FREE", "AI_TEXT");
    } catch {
      throw new ApiError(402, "Umefika ukomo wa AI wa mpango wako mwezi huu. Boresha mpango ili kuendelea.");
    }

    let text: string;
    try {
      const improved = await improveContent({
        action: input.action,
        text: input.text,
        language: input.language,
        tone: input.tone,
      });
      text = improved.text;
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "RATE_LIMIT") {
        throw new ApiError(429, "AI imefikiwa na kikomo cha matumizi. Jaribu tena baadaye.");
      }
      console.error("ADVORA AI improve failed", error instanceof Error ? error.message : error);
      throw new ApiError(502, "Imeshindikana kuboresha maudhui kwa sasa.");
    }

    await recordCredits({ workspaceId: input.workspaceId, userId: user.id, kind: "AI_TEXT", task: "improve", provider: aiProviderName(), model: aiModelName(), meta: { action: input.action } });
    const usage = (await getUsage(input.workspaceId, workspace?.plan ?? "FREE", ["AI_TEXT"])).find((u) => u.kind === "AI_TEXT")!;

    return NextResponse.json({ text, usage: { aiText: { used: usage.used, limit: usage.limit } } });
  } catch (error) {
    return toErrorResponse(error);
  }
}
