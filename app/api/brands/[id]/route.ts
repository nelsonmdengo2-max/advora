import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120).optional(),
  industry: z.string().trim().max(120).nullable().optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  toneOfVoice: z.string().trim().max(300).nullable().optional(),
  primaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  secondaryColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  logoUrl: z.string().trim().max(2000).nullable().optional(),
  guidelines: z.string().trim().max(8000).nullable().optional(),
});

const MANAGER_ROLES = new Set(["OWNER", "ADMIN", "MANAGER"]);

async function authorize(workspaceId: string, id: string) {
  const brand = await prisma.brand.findFirst({ where: { id, workspaceId }, select: { id: true } });
  return Boolean(brand);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`brands-update:${clientIp(req)}`, 60, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = patchSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || Object.keys(parsed.data).length <= 1) {
      throw new ApiError(400, "Hakuna taarifa sahihi za kusasisha.");
    }
    const { id } = await params;
    const { workspaceId, ...fields } = parsed.data;
    await requireMembership(workspaceId, user.id);
    if (!(await authorize(workspaceId, id))) {
      throw new ApiError(404, "Brendi haipo au huna ruhusa.");
    }
    const clean = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));
    const brand = await prisma.brand.update({ where: { id }, data: clean });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "brand.update",
      entity: "Brand",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ brand });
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
      throw new ApiError(403, "Huna ruhusa ya kufuta brendi.");
    }
    if (!(await authorize(parsed.data.workspaceId, id))) {
      throw new ApiError(404, "Brendi haipo au huna ruhusa.");
    }
    await prisma.brand.delete({ where: { id } });
    await audit({
      workspaceId: parsed.data.workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "brand.delete",
      entity: "Brand",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
