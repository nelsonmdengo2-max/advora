import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SocialPlatform } from "@prisma/client";

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X", "WHATSAPP"]),
  caption: z.string().trim().min(1).max(4000),
  hashtags: z.string().trim().max(500).optional().default(""),
  socialAccountId: z.string().trim().max(128).optional().nullable(),
  scheduledAt: z.string().trim().max(40).optional().nullable(),
  publishNow: z.boolean().optional().default(false),
});

function parseDate(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const params = new URL(req.url).searchParams;
    const workspaceId = params.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const statusFilter = params.get("status");
    const posts = await prisma.socialPost.findMany({
      where: {
        workspaceId,
        ...(statusFilter && ["QUEUED", "PROCESSING", "PUBLISHED", "FAILED", "CANCELLED"].includes(statusFilter)
          ? { status: statusFilter as never }
          : {}),
      },
      orderBy: [{ scheduledAt: "asc" }, { createdAt: "desc" }],
      take: 200,
      include: { socialAccount: { select: { displayName: true, handle: true, status: true } } },
    });
    return NextResponse.json({ posts });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`social-post-create:${clientIp(req)}`, 60, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza caption na jukwaa sahihi.");

    const { workspaceId, platform, caption, hashtags, socialAccountId, scheduledAt, publishNow } = parsed.data;
    await requireMembership(workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true } });
    const plan = planOf(workspace?.plan);
    if (plan.limits.socialPosts !== -1) {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const count = await prisma.socialPost.count({ where: { workspaceId, createdAt: { gte: startOfMonth } } });
      if (count >= plan.limits.socialPosts) {
        throw new ApiError(402, `Ukomo wa machapisho (${plan.limits.socialPosts}) kwa mwezi umefika kwenye mpango wako.`);
      }
    }

    if (socialAccountId) {
      const account = await prisma.socialAccount.findFirst({
        where: { id: socialAccountId, workspaceId },
        select: { id: true },
      });
      if (!account) throw new ApiError(404, "Akaunti ya social haijatwa kwenye workspace hii.");
    }

    const scheduled = parseDate(scheduledAt);
    const post = await prisma.socialPost.create({
      data: {
        workspaceId,
        platform: platform as SocialPlatform,
        caption,
        hashtags: hashtags || "",
        socialAccountId: socialAccountId || undefined,
        scheduledAt: scheduled,
        status: publishNow ? "PROCESSING" : "QUEUED",
        logs: [{ at: new Date().toISOString(), level: "info", message: "Post imeundwa kwenye planner." }],
      },
    });

    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "social.post.create",
      entity: "SocialPost",
      entityId: post.id,
      ip: clientIp(req),
    });
    if (!publishNow) {
      await notify({
        workspaceId,
        userId: user.id,
        type: "CAMPAIGN",
        title: "Post imepangwa",
        body: `Machapisho ya ${platform} yameongezwa kwenye planner.`,
        link: "/dashboard/social",
      });
    }

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
