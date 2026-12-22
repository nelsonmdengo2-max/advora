import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`saved-ad-delete:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const { id } = await params;
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const ad = await prisma.savedAd.findFirst({ where: { id, workspaceId }, select: { id: true } });
    if (!ad) throw new ApiError(404, "Tangazo halijapatikana kwenye workspace hii.");
    await prisma.savedAd.delete({ where: { id } });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "intelligence.saved_ad.delete",
      entity: "SavedAd",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
