import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X", "WHATSAPP"]),
  headline: z.string().trim().min(2).max(300),
  hook: z.string().trim().max(1000).optional().nullable(),
  format: z.string().trim().max(60).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  competitorId: z.string().trim().max(128).optional().nullable(),
});

/**
 * Inspiration library: users save ad examples they observed in public spaces
 * (platform ad libraries, competitor pages). ADVORA never claims a saved ad
 * is a proven "winner" — performance data only exists if the user adds it.
 */
export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const ads = await prisma.savedAd.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { competitor: { select: { id: true, name: true } } },
    });
    return NextResponse.json({ ads });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`saved-ad-create:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza kichwa cha tangazo na jukwaa.");

    const { workspaceId, platform, headline, hook, format, notes, competitorId } = parsed.data;
    await requireMembership(workspaceId, user.id);

    if (competitorId) {
      const competitor = await prisma.competitor.findFirst({ where: { id: competitorId, workspaceId }, select: { id: true } });
      if (!competitor) throw new ApiError(404, "Mdindani hajapatikana kwenye workspace hii.");
    }

    const ad = await prisma.savedAd.create({
      data: {
        workspaceId,
        platform,
        headline,
        hook: hook || null,
        format: format || null,
        notes: notes || null,
        competitorId: competitorId || null,
      },
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "intelligence.saved_ad.create",
      entity: "SavedAd",
      entityId: ad.id,
      ip: clientIp(req),
    });
    return NextResponse.json({ ad }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
