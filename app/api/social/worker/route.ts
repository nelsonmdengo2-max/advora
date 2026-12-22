import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, toErrorResponse, ApiError } from "@/lib/session";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { PublishLogEntry, nowLog, publishSocialPost } from "@/lib/publish";

/**
 * Background worker entry point: publishes every QUEUED post whose scheduled
 * time has arrived across the caller's workspaces. The planner page calls
 * this periodically (and once on load) so scheduled content goes out on time
 * without a separate always-on worker process.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`social-worker:${clientIp(req)}`, 30, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await prisma.workspaceMember.findFirstOrThrow({ where: { workspaceId, userId: user.id } });

    const due = await prisma.socialPost.findMany({
      where: {
        workspaceId,
        status: "QUEUED",
        scheduledAt: { lte: new Date() },
      },
      take: 25,
      include: { socialAccount: { select: { status: true, accessTokenEncrypted: true, displayName: true } } },
    });

    let published = 0;
    let failed = 0;
    for (const post of due) {
      const logs = Array.isArray(post.logs) ? (post.logs as unknown as PublishLogEntry[]) : [];
      logs.push(nowLog("info", "Worker ilichukua post (mpango umefika)."));
      await prisma.socialPost.update({ where: { id: post.id }, data: { status: "PROCESSING", logs } });
      const outcome = await publishSocialPost({
        platform: post.platform,
        caption: post.caption,
        hashtags: post.hashtags,
        account: post.socialAccount,
        existingLogs: logs,
        attempts: post.attempts,
      });
      await prisma.socialPost.update({
        where: { id: post.id },
        data: {
          status: outcome.status,
          publishedAt: outcome.publishedAt,
          errorCode: outcome.errorCode,
          errorMessage: outcome.errorMessage,
          attempts: outcome.attempts,
          logs: outcome.logs,
        },
      });
      if (outcome.status === "PUBLISHED") published += 1;
      else failed += 1;
    }

    if (due.length > 0) {
      await notify({
        workspaceId,
        userId: user.id,
        type: "CAMPAIGN",
        title: "Worker imekamilisha",
        body: `Machapisho yaliyofika muda: ${due.length}. Yamefanikiwa: ${published}. Yameshindikana: ${failed}.`,
        link: "/dashboard/social",
      });
    }
    return NextResponse.json({ processed: due.length, published, failed });
  } catch (error) {
    return toErrorResponse(error);
  }
}
