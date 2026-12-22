import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { currentPeriod } from "@/lib/utils";

/**
 * Cross-module analytics computed from ADVORA's own data (workspaces,
 * campaigns, posts, usage, payments). External ad-platform metrics (impressions,
 * clicks, ROAS) arrive later once the official Ads APIs are connected —
 * until then nothing here pretends to be platform performance data.
 */
export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);

    const period = currentPeriod();
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const [campaignsByStatus, postsByStatus, usagePeriod, productsCount, mediaCount, competitorCount, accountCount, payments, campaignPlatforms, recentPosts] =
      await Promise.all([
        prisma.campaign.groupBy({ by: ["status"], _count: { _all: true }, where: { workspaceId } }),
        prisma.socialPost.groupBy({ by: ["status"], _count: { _all: true }, where: { workspaceId } }),
        prisma.usageRecord.findMany({ where: { workspaceId, period }, select: { kind: true, count: true } }),
        prisma.product.count({ where: { workspaceId } }),
        prisma.mediaAsset.count({ where: { workspaceId } }),
        prisma.competitor.count({ where: { workspaceId } }),
        prisma.socialAccount.count({ where: { workspaceId } }),
        prisma.payment.findMany({
          where: { workspaceId, status: "SUCCEEDED" },
          orderBy: { createdAt: "desc" },
          take: 6,
          select: { amount: true, currency: true, description: true, createdAt: true },
        }),
        prisma.campaign.groupBy({ by: ["platforms"], _count: { _all: true }, where: { workspaceId } }),
        prisma.socialPost.findMany({
          where: { workspaceId, createdAt: { gte: since } },
          orderBy: { createdAt: "asc" },
          select: { createdAt: true, status: true },
        }),
      ]);

    // Activity per day (last 14 days) for the chart.
    const dayBuckets: { day: string; total: number; published: number }[] = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const inDay = recentPosts.filter((p) => p.createdAt >= d && p.createdAt < next);
      dayBuckets.push({
        day: d.toISOString().slice(5, 10),
        total: inDay.length,
        published: inDay.filter((p) => p.status === "PUBLISHED").length,
      });
    }

    // Platform breakdown from campaigns' platforms array.
    const platformCounts: Record<string, number> = {};
    for (const row of campaignPlatforms) {
      for (const platform of row.platforms) {
        platformCounts[platform] = (platformCounts[platform] ?? 0) + row._count._all;
      }
    }

    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);

    return NextResponse.json({
      campaignsByStatus: campaignsByStatus.map((row) => ({ status: row.status, count: row._count._all })),
      postsByStatus: postsByStatus.map((row) => ({ status: row.status, count: row._count._all })),
      usage: usagePeriod.map((row) => ({ kind: row.kind, count: row.count, period })),
      counts: {
        products: productsCount,
        media: mediaCount,
        competitors: competitorCount,
        socialAccounts: accountCount,
        activeCampaigns: campaignsByStatus.find((r) => r.status === "ACTIVE")?._count._all ?? 0,
      },
      billing: {
        totalPaidTzs: totalPaid,
        recentPayments: payments,
      },
      platformCounts,
      activityByDay: dayBuckets,
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
