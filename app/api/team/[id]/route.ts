import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  workspaceId: z.string().min(1).max(128),
  role: z.enum(["ADMIN", "MANAGER", "MEMBER"])
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Jukumu si sahihi." }, { status: 400 });
  const { id } = await params;
  const { workspaceId, role } = parsed.data;
  const actor = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: session.user.id }, select: { role: true } });
  if (!actor || !["OWNER", "ADMIN"].includes(actor.role)) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  if (role === "ADMIN" && actor.role !== "OWNER") return NextResponse.json({ error: "Owner pekee ndiye anayeweza kumpa mtu jukumu la Admin." }, { status: 403 });
  const target = await prisma.workspaceMember.findFirst({ where: { id, workspaceId }, select: { id: true, role: true } });
  if (!target) return NextResponse.json({ error: "Mwanachama hajapatikana." }, { status: 404 });
  if (target.role === "OWNER") return NextResponse.json({ error: "Jukumu la Owner haliwezi kubadilishwa hapa." }, { status: 409 });
  if (target.role === "ADMIN" && actor.role !== "OWNER") return NextResponse.json({ error: "Owner pekee ndiye anayeweza kubadilisha Admin mwingine." }, { status: 403 });
  const updated = await prisma.workspaceMember.update({ where: { id }, data: { role }, select: { id: true, role: true } });
  return NextResponse.json({ member: updated });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const parsed = z.object({ workspaceId: z.string().min(1).max(128) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Workspace inahitajika." }, { status: 400 });
  const { id } = await params;
  const { workspaceId } = parsed.data;
  const actor = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: session.user.id }, select: { id: true, role: true } });
  if (!actor || !["OWNER", "ADMIN"].includes(actor.role)) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  const target = await prisma.workspaceMember.findFirst({ where: { id, workspaceId }, select: { id: true, userId: true, role: true } });
  if (!target) return NextResponse.json({ error: "Mwanachama hajapatikana." }, { status: 404 });
  if (target.role === "OWNER") return NextResponse.json({ error: "Owner hawezi kuondolewa kwenye workspace." }, { status: 409 });
  if (target.userId === session.user.id) return NextResponse.json({ error: "Huwezi kujiondoa mwenyewe kupitia sehemu hii." }, { status: 409 });
  if (target.role === "ADMIN" && actor.role !== "OWNER") return NextResponse.json({ error: "Owner pekee ndiye anayeweza kumuondoa Admin." }, { status: 403 });
  await prisma.workspaceMember.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
