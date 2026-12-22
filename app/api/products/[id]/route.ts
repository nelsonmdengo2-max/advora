import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const inputSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  category: z.string().trim().max(60).nullable().optional(),
  price: z.string().trim().max(20).nullable().optional(),
  benefits: z.string().trim().max(500).nullable().optional(),
  features: z.string().trim().max(500).nullable().optional(),
  targetAudience: z.string().trim().max(300).nullable().optional(),
  available: z.boolean().optional(),
});

async function authorize(workspaceId: string, userId: string, id: string) {
  const product = await prisma.product.findFirst({ where: { id, workspaceId }, select: { id: true } });
  return Boolean(product);
}

const MANAGER_ROLES = new Set(["OWNER", "ADMIN", "MANAGER"]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`products-update:${clientIp(req)}`, 60, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = inputSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || (!parsed.data.name && Object.keys(parsed.data).length <= 1)) {
      throw new ApiError(400, "Hakuna taarifa sahihi za kusasisha.");
    }
    const { id } = await params;
    const { workspaceId, ...fields } = parsed.data;
    await requireMembership(workspaceId, user.id);
    if (!(await authorize(workspaceId, user.id, id))) {
      throw new ApiError(404, "Bidhaa haipo au huna ruhusa.");
    }

    const priceValue =
      fields.price === undefined
        ? undefined
        : fields.price === null || fields.price === "" || Number.isNaN(Number(fields.price))
          ? null
          : Number(fields.price);

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(fields.name ? { name: fields.name } : {}),
        ...(fields.description !== undefined ? { description: fields.description } : {}),
        ...(fields.category !== undefined ? { category: fields.category } : {}),
        ...(priceValue !== undefined ? { price: priceValue } : {}),
        ...(fields.benefits !== undefined ? { benefits: fields.benefits } : {}),
        ...(fields.features !== undefined ? { features: fields.features } : {}),
        ...(fields.targetAudience !== undefined ? { targetAudience: fields.targetAudience } : {}),
        ...(fields.available !== undefined ? { available: fields.available } : {}),
      },
    });

    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "product.update",
      entity: "Product",
      entityId: id,
      ip: clientIp(req),
    });

    return NextResponse.json({ product });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const parsed = z.object({ workspaceId: z.string().min(1).max(128) }).safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Workspace inahitajika.");
    const { id } = await params;
    const membership = await requireMembership(parsed.data.workspaceId, user.id);
    if (!MANAGER_ROLES.has(membership.role)) {
      throw new ApiError(403, "Huna ruhusa ya kufuta bidhaa.");
    }
    if (!(await authorize(parsed.data.workspaceId, user.id, id))) {
      throw new ApiError(404, "Bidhaa haipo au huna ruhusa.");
    }
    await prisma.product.delete({ where: { id } });
    await audit({
      workspaceId: parsed.data.workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "product.delete",
      entity: "Product",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
