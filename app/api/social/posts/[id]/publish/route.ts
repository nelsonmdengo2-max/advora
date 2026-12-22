import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { PublishLogEntry, nowLog, publishSocialPost } from "@/lib/publish";

const publishSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  action: z.enum(["PUBLISH_NOW", "SCHEDULE"]).optional().default("PUBLISH_NOW"),
  scheduledAt: z.string().trim().max(40).optional().nullable(),
});

/** Publish one post now (engine decides sandbox vs live) or set a schedule. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`social-post-publish:${clientIp(req)}`, 60, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const { id } = await params;
    const parsed = publishSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa za kuchapisha si sahihi.");

    const { workspaceId, action, scheduledAt } = parsed.data;
    await requireMembership(workspaceId, user.id);
    const post = await prisma.socialPost.findFirst({
      where: { id, workspaceId },
      include: { socialAccount: { select: { status: true, accessTokenEncrypted: true, displayName: true } } },
    });
    if (!post) throw new ApiError(404, "Post haijatwa kwenye workspace hii.");
    if (post.status === "PUBLISHED") throw new ApiError(409, "Post hii imechapishwa tayari.");
    if (post.status === "CANCELLED") throw new ApiError(409, "Post iliyofutwa — badilisha hali yake kwanza.");

    if (action === "SCHEDULE") {
      const scheduled = scheduledAt ? new Date(scheduledAt) : null;
      if (!scheduled || Number.isNaN(scheduled.getTime())) throw new ApiError(400, "Toleo la tarehe ya kupanga si sahihi.");
      const logs = Array.isArray(post.logs) ? (post.logs as unknown as PublishLogEntry[]) : [];
      logs.push(nowLog("info", `Post imepangwa kufika ${scheduled.toISOString()}.`));
      const updated = await prisma.socialPost.update({
        where: { id: post.id },
        data: { status: "QUEUED", scheduledAt: scheduled, logs },
        include: { socialAccount: { select: { displayName: true, handle: true, status: true } } },
      });
      return NextResponse.json({ post: updated });
    }

    const logs = Array.isArray(post.logs) ? (post.logs as unknown as PublishLogEntry[]) : [];
    logs.push(nowLog("info", "Mtumiaji aliomba kuchapisha sasa hivi."));
    await prisma.socialPost.update({ where: { id: post.id }, data: { status: "PROCESSING", logs } });

    const outcome = await publishSocialPost({
      platform: post.platform,
      caption: post.caption,
      hashtags: post.hashtags,
      account: post.socialAccount,
      existingLogs: logs,
      attempts: post.attempts,
    });

    const finalLogs = [...outcome.logs, nowLog("info", `Hali ya mwisho: ${outcome.status}.`)];
    const updated = await prisma.socialPost.update({
      where: { id: post.id },
      data: {
        status: outcome.status,
        publishedAt: outcome.publishedAt,
        errorCode: outcome.errorCode,
        errorMessage: outcome.errorMessage,
        attempts: outcome.attempts,
        logs: finalLogs,
      },
      include: { socialAccount: { select: { displayName: true, handle: true, status: true } } },
    });

    await notify({
      workspaceId,
      userId: user.id,
      type: outcome.status === "PUBLISHED" ? "CAMPAIGN" : "SYSTEM",
      title: outcome.status === "PUBLISHED" ? "Post imechapishwa" : "Uchapishaji umeshindikana",
      body:
        outcome.status === "PUBLISHED"
          ? `Post ya ${post.platform} imefikia hali ya PUBLISHED (sandbox).`
          : outcome.errorMessage || "Uchapishaji umeshindikana.",
      link: "/dashboard/social",
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "social.post.publish",
      entity: "SocialPost",
      entityId: post.id,
      meta: { status: outcome.status, errorCode: outcome.errorCode },
      ip: clientIp(req),
    });

    return NextResponse.json({ post: updated });
  } catch (error) {
    return toErrorResponse(error);
  }
}
