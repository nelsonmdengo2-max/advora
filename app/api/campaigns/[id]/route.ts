import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAdminWorkspace, canManageWorkspace } from "@/lib/workspace-permissions";

const inputSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120).optional(),
  objective: z.string().trim().max(500).optional().nullable(),
  status: z.enum(["DRAFT", "SCHEDULED", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"]).optional()
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  if (Number(req.headers.get("content-length") || 0) > 16_384) return NextResponse.json({ error: "Ombi ni kubwa mno." }, { status: 413 });
  const parsed = inputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || (!parsed.data.name && parsed.data.objective === undefined && !parsed.data.status)) return NextResponse.json({ error: "Hakuna taarifa sahihi za kusasisha." }, { status: 400 });
  const { id } = await params;
  const { workspaceId, name, objective, status } = parsed.data;
  if (!(await canManageWorkspace(workspaceId, session.user.id))) return NextResponse.json({ error: "Unahitaji ruhusa ya meneja kuhariri kampeni." }, { status: 403 });
  const exists = await prisma.campaign.findFirst({ where: { id, workspaceId }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Kampeni haipo." }, { status: 404 });
  const campaign = await prisma.campaign.update({ where: { id }, data: { ...(name ? { name } : {}), ...(objective !== undefined ? { objective: objective || null } : {}), ...(status ? { status } : {}) } });
  return NextResponse.json({ campaign });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const parsed = z.object({ workspaceId: z.string().min(1).max(128) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Workspace inahitajika." }, { status: 400 });
  const { id } = await params;
  if (!(await canAdminWorkspace(parsed.data.workspaceId, session.user.id))) return NextResponse.json({ error: "Ni OWNER au ADMIN pekee anayeweza kufuta kampeni." }, { status: 403 });
  const exists = await prisma.campaign.findFirst({ where: { id, workspaceId: parsed.data.workspaceId }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "Kampeni haipo." }, { status: 404 });
  await prisma.campaign.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
