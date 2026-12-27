import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  objective: z.string().trim().max(500).optional().default("")
});

export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const workspaceId = new URL(req.url).searchParams.get("workspaceId");
  if (!workspaceId) return NextResponse.json({ error: "Workspace inahitajika." }, { status: 400 });
  const member = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: session.user.id }, select: { id: true } });
  if (!member) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  const campaigns = await prisma.campaign.findMany({ where: { workspaceId }, orderBy: { createdAt: "desc" }, take: 50, include: { _count: { select: { posts: true } } } });
  return NextResponse.json({ campaigns });
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Jaza jina sahihi la kampeni." }, { status: 400 });
  const { workspaceId, name, objective } = parsed.data;
  const member = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: session.user.id }, select: { id: true } });
  if (!member) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  const campaign = await prisma.campaign.create({ data: { workspaceId, createdById: session.user.id, name, objective: objective || null } });
  return NextResponse.json({ campaign }, { status: 201 });
}
