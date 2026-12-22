import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  website: z.string().trim().max(200).optional().nullable(),
  industry: z.string().trim().max(80).optional().nullable(),
  platform: z.string().trim().max(40).optional().nullable(),
  handle: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const competitors = await prisma.competitor.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { _count: { select: { savedAds: true } } },
    });
    return NextResponse.json({
      competitors: competitors.map(({ _count, ...c }) => ({ ...c, savedAdsCount: _count.savedAds })),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`competitor-create:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza jina sahihi la mdindani.");

    const { workspaceId, name, website, industry, platform, handle, notes } = parsed.data;
    await requireMembership(workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true } });
    const limit = planOf(workspace?.plan).limits.competitors;
    if (limit !== -1) {
      const count = await prisma.competitor.count({ where: { workspaceId } });
      if (count >= limit) {
        throw new ApiError(402, `Ukomo wa wadindani (${limit}) umefika kwenye mpango wako. Boresha mpango ili kuongeza zaidi.`);
      }
    }

    const competitor = await prisma.competitor.create({
      data: {
        workspaceId,
        name,
        website: website || null,
        industry: industry || null,
        platform: platform || null,
        handle: handle || null,
        notes: notes || null,
      },
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "intelligence.competitor.create",
      entity: "Competitor",
      entityId: competitor.id,
      ip: clientIp(req),
    });
    return NextResponse.json({ competitor }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
