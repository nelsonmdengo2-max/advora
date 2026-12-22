import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const patchSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120).optional(),
  website: z.string().trim().max(200).nullable().optional(),
  industry: z.string().trim().max(80).nullable().optional(),
  platform: z.string().trim().max(40).nullable().optional(),
  handle: z.string().trim().max(80).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`competitor-update:${clientIp(req)}`, 60, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const { id } = await params;
    const parsed = patchSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa za kubadilishi si sahihi.");

    const { workspaceId, ...data } = parsed.data;
    await requireMembership(workspaceId, user.id);
    const competitor = await prisma.competitor.findFirst({ where: { id, workspaceId }, select: { id: true } });
    if (!competitor) throw new ApiError(404, "Mdindani hajapatikana kwenye workspace hii.");

    const clean = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v === "" ? null : v]));
    const updated = await prisma.competitor.update({ where: { id }, data: clean });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "intelligence.competitor.update",
      entity: "Competitor",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ competitor: updated });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const competitor = await prisma.competitor.findFirst({ where: { id, workspaceId }, select: { id: true } });
    if (!competitor) throw new ApiError(404, "Mdindani hajapatikana kwenye workspace hii.");
    await prisma.competitor.delete({ where: { id } });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "intelligence.competitor.delete",
      entity: "Competitor",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
