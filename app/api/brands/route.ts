import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  industry: z.string().trim().max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  toneOfVoice: z.string().trim().max(300).optional(),
  primaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  secondaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  logoUrl: z.string().trim().max(2000).optional(),
  guidelines: z.string().trim().max(8000).optional(),
});

/** Brand Center: brand kits that drive consistent AI generation. */
export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const brands = await prisma.brand.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { _count: { select: { products: true, campaigns: true } } },
    });
    return NextResponse.json({
      brands: brands.map(({ _count, ...brand }) => ({
        ...brand,
        productsCount: _count.products,
        campaignsCount: _count.campaigns,
      })),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`brands-create:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza jina sahihi la brendi.");

    const { workspaceId, ...fields } = parsed.data;
    await requireMembership(workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true } });
    const limit = planOf(workspace?.plan).limits.brands;
    if (limit !== -1) {
      const count = await prisma.brand.count({ where: { workspaceId } });
      if (count >= limit) {
        throw new ApiError(402, `Ukomo wa brendi (${limit}) umefika kwenye mpango wako. Boresha mpango ili kuongeza zaidi.`);
      }
    }

    const brand = await prisma.brand.create({
      data: { workspaceId, ...fields },
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "brand.create",
      entity: "Brand",
      entityId: brand.id,
      ip: clientIp(req),
    });
    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
