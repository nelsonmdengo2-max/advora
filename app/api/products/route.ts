import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const listQuery = z.object({
  workspaceId: z.string().min(1).max(128),
  q: z.string().trim().max(120).optional(),
});

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().default(""),
  category: z.string().trim().max(60).optional().default(""),
  price: z.string().trim().max(20).optional(),
  benefits: z.string().trim().max(500).optional().default(""),
  features: z.string().trim().max(500).optional().default(""),
  targetAudience: z.string().trim().max(300).optional().default(""),
  available: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const url = new URL(req.url);
    const parsed = listQuery.safeParse({
      workspaceId: url.searchParams.get("workspaceId") || "",
      q: url.searchParams.get("q") || undefined,
    });
    if (!parsed.success) throw new ApiError(400, "Workspace inahitajika.");

    await requireMembership(parsed.data.workspaceId, user.id);
    const products = await prisma.product.findMany({
      where: {
        workspaceId: parsed.data.workspaceId,
        ...(parsed.data.q
          ? { OR: [{ name: { contains: parsed.data.q, mode: "insensitive" } }, { description: { contains: parsed.data.q, mode: "insensitive" } }, { category: { contains: parsed.data.q, mode: "insensitive" } }] }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({ products });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`products-create:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza jina na maelezo sahihi ya bidhaa.");

    const { workspaceId, name, description, category, price, benefits, features, targetAudience, available } = parsed.data;
    await requireMembership(workspaceId, user.id);

    // Enforce the plan's product limit.
    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true } });
    const limit = planOf(workspace?.plan).limits.products;
    if (limit !== -1) {
      const count = await prisma.product.count({ where: { workspaceId } });
      if (count >= limit) {
        throw new ApiError(402, `Ukomo wa bidhaa (${limit}) umefika kwenye mpango wako. Boresha mpango ili kuongeza zaidi.`);
      }
    }

    const priceValue = price && !Number.isNaN(Number(price)) ? Number(price) : null;
    const product = await prisma.product.create({
      data: {
        workspaceId,
        name,
        description: description || null,
        category: category || null,
        price: priceValue,
        benefits: benefits || null,
        features: features || null,
        targetAudience: targetAudience || null,
        available,
      },
    });

    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "product.create",
      entity: "Product",
      entityId: product.id,
      ip: clientIp(req),
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
