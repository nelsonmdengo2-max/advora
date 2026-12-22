import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(""),
  objective: z.enum(["AWARENESS", "TRAFFIC", "LEADS", "SALES", "ENGAGEMENT", "PRODUCT_PROMOTION", "APP_PROMOTION"]).optional().default("AWARENESS"),
  budget: z.string().trim().max(20).optional(),
  startDate: z.string().trim().max(40).optional(),
  endDate: z.string().trim().max(40).optional(),
  targetAudience: z.string().trim().max(300).optional().default(""),
  platforms: z.array(z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X"])).optional().default([]),
  status: z.literal("DRAFT").optional().default("DRAFT"),
});

function parseDate(value: string | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const campaigns = await prisma.campaign.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { _count: { select: { posts: true } } },
    });
    return NextResponse.json({
      campaigns: campaigns.map(({ _count, ...campaign }) => ({ ...campaign, postsCount: _count.posts })),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`campaigns-create:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza jina sahihi la kampeni.");

    const { workspaceId, name, description, objective, budget, startDate, endDate, targetAudience, platforms, status } = parsed.data;
    await requireMembership(workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true } });
    const limit = planOf(workspace?.plan).limits.campaigns;
    if (limit !== -1) {
      const count = await prisma.campaign.count({ where: { workspaceId } });
      if (count >= limit) {
        throw new ApiError(402, `Ukomo wa kampeni (${limit}) umefika kwenye mpango wako. Boresha mpango ili kuongeza zaidi.`);
      }
    }

    const budgetValue = budget && !Number.isNaN(Number(budget)) ? Number(budget) : null;
    const campaign = await prisma.campaign.create({
      data: {
        workspaceId,
        createdById: user.id,
        name,
        description: description || null,
        objective,
        budget: budgetValue,
        startDate: parseDate(startDate),
        endDate: parseDate(endDate),
        targetAudience: targetAudience || null,
        platforms,
        status,
      },
    });

    await notify({
      workspaceId,
      userId: user.id,
      type: "CAMPAIGN",
      title: "Kampeni imeundwa",
      body: `"${name}" iko tayari kwenye workspace yako.`,
      link: "/dashboard/campaigns",
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "campaign.create",
      entity: "Campaign",
      entityId: campaign.id,
      ip: clientIp(req),
    });

    return NextResponse.json({ campaign }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
