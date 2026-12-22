import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { PublishLogEntry, nowLog } from "@/lib/publish";

const patchSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  caption: z.string().trim().min(1).max(4000).optional(),
  hashtags: z.string().trim().max(500).nullable().optional(),
  socialAccountId: z.string().trim().max(128).nullable().optional(),
  scheduledAt: z.string().trim().max(40).nullable().optional(),
  cancel: z.boolean().optional(),
});

async function loadPost(id: string, workspaceId: string) {
  const post = await prisma.socialPost.findFirst({
    where: { id, workspaceId },
    include: { socialAccount: { select: { displayName: true, handle: true, status: true } } },
  });
  if (!post) throw new ApiError(404, "Post haijatwa kwenye workspace hii.");
  return post;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`social-post-update:${clientIp(req)}`, 60, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const { id } = await params;
    const parsed = patchSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa za kubadilishi si sahihi.");

    const { workspaceId, caption, hashtags, socialAccountId, scheduledAt, cancel } = parsed.data;
    await requireMembership(workspaceId, user.id);
    const post = await loadPost(id, workspaceId);
    if (post.status === "PUBLISHED") throw new ApiError(409, "Post iliyochapishwa haiwezi kubadilishwa.");

    if (cancel) {
      if (post.status === "PROCESSING") throw new ApiError(409, "Post inashughulikiwa sasa hivi.");
      const logs = Array.isArray(post.logs) ? (post.logs as unknown as PublishLogEntry[]) : [];
      logs.push(nowLog("info", "Post imefutwa (CANCELLED) na mtumiaji."));
      const updated = await prisma.socialPost.update({
        where: { id: post.id },
        data: { status: "CANCELLED", logs },
        include: { socialAccount: { select: { displayName: true, handle: true, status: true } } },
      });
      return NextResponse.json({ post: updated });
    }

    const scheduled = scheduledAt === undefined ? undefined : scheduledAt === null ? null : new Date(scheduledAt);
    if (scheduled && Number.isNaN(scheduled.getTime())) throw new ApiError(400, "Tarehe ya kupanga si sahihi.");

    const updateData: Prisma.SocialPostUncheckedUpdateInput = {
      ...(caption !== undefined ? { caption } : {}),
      ...(hashtags !== undefined ? { hashtags: hashtags === null ? "" : hashtags } : {}),
      ...(socialAccountId !== undefined ? { socialAccountId: socialAccountId || null } : {}),
      ...(scheduled !== undefined ? { scheduledAt: scheduled } : {}),
      ...(post.status === "FAILED" ? { status: "QUEUED", errorCode: null, errorMessage: null } : {}),
    };
    const updated = await prisma.socialPost.update({
      where: { id: post.id },
      data: updateData,
      include: { socialAccount: { select: { displayName: true, handle: true, status: true } } },
    });

    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "social.post.update",
      entity: "SocialPost",
      entityId: post.id,
      ip: clientIp(req),
    });

    return NextResponse.json({ post: updated });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const post = await loadPost(id, workspaceId);
    await prisma.socialPost.delete({ where: { id: post.id } });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "social.post.delete",
      entity: "SocialPost",
      entityId: post.id,
      ip: clientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
