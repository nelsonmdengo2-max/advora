import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Disconnect a social account. Tokens (if any) are deleted with the row. */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`social-disconnect:${clientIp(req)}`, 30, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const { id } = await params;
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const account = await prisma.socialAccount.findFirst({
      where: { id, workspaceId },
      select: { id: true, displayName: true, platform: true },
    });
    if (!account) throw new ApiError(404, "Akaunti haijatwa kwenye workspace hii.");
    await prisma.socialAccount.delete({ where: { id } });
    await notify({
      workspaceId,
      userId: user.id,
      type: "TEAM",
      title: "Akaunti imekatishwa",
      body: `${account.displayName} (${account.platform}) imeondolewa kwenye workspace.`,
      link: "/dashboard/social",
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "social.account.disconnect",
      entity: "SocialAccount",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
