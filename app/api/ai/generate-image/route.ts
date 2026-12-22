import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { generateAdImage, imageSizes, aiProviderName, aiModelName } from "@/lib/ai";
import { assertQuota, recordCredits, getUsage } from "@/lib/usage";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 120;

const formatToSize: Record<string, string> = {
  square: "1024x1024",
  story: "720x1440",
  portrait: "864x1152",
  landscape: "1344x768",
  wide: "1440x720",
};

const requestSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  prompt: z.string().trim().min(5).max(1000),
  format: z.enum(["square", "story", "portrait", "landscape", "wide"]).default("square"),
});

export async function POST(req: Request) {
  try {
    if (!rateLimit(`ai-image:${clientIp(req)}`, 8, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi za AI. Subiri dakika moja.");
    }
    const user = await requireApiUser();
    const parsed = requestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa hazijakamilika au si sahihi.");

    const input = parsed.data;
    await requireMembership(input.workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({ where: { id: input.workspaceId }, select: { plan: true } });

    try {
      await assertQuota(input.workspaceId, workspace?.plan ?? "FREE", "AI_IMAGE");
    } catch {
      throw new ApiError(402, "Umefika ukomo wa picha za AI wa mpango wako mwezi huu. Boresha mpango ili kuendelea.");
    }

    const size = formatToSize[input.format] ?? "1024x1024";
    if (!imageSizes.includes(size as (typeof imageSizes)[number])) {
      throw new ApiError(400, "Umbizo halipatikani.");
    }

    const prompt = `${input.prompt}. Professional advertising visual, clean composition, high quality, no text overlay.`;

    let image: { base64: string; mimeType: string };
    try {
      image = await generateAdImage({ prompt, size: size as (typeof imageSizes)[number] });
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "RATE_LIMIT") {
        throw new ApiError(429, "AI imefikiwa na kikomo cha matumizi. Jaribu tena baadaye.");
      }
      console.error("ADVORA AI image failed", error instanceof Error ? error.message : error);
      throw new ApiError(502, "Imeshindikana kutengeneza picha kwa sasa.");
    }

    const [width, height] = size.split("x").map((value) => Number(value));
    const sizeBytes = Math.round((image.base64.length * 3) / 4);

    const asset = await prisma.mediaAsset.create({
      data: {
        workspaceId: input.workspaceId,
        name: null,
        prompt: input.prompt,
        format: input.format,
        mimeType: image.mimeType,
        width,
        height,
        sizeBytes,
        data: image.base64,
      },
      select: { id: true, prompt: true, format: true, createdAt: true },
    });

    await recordCredits({ workspaceId: input.workspaceId, userId: user.id, kind: "AI_IMAGE", task: "image", provider: aiProviderName(), model: aiModelName(), meta: { format: input.format } });
    const usage = (await getUsage(input.workspaceId, workspace?.plan ?? "FREE", ["AI_IMAGE"])).find((u) => u.kind === "AI_IMAGE")!;

    await audit({
      workspaceId: input.workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "ai.generate_image",
      entity: "MediaAsset",
      entityId: asset.id,
      meta: { format: input.format, size },
      ip: clientIp(req),
    });

    return NextResponse.json({
      id: asset.id,
      url: `/api/media/${asset.id}`,
      width,
      height,
      usage: { aiImage: { used: usage.used, limit: usage.limit } },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
