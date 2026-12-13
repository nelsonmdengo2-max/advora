import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canManageWorkspace, getWorkspaceMembership } from "@/lib/workspace-permissions";

const schema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().default("")
});

export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const workspaceId = new URL(req.url).searchParams.get("workspaceId");
  if (!workspaceId || workspaceId.length > 128) return NextResponse.json({ error: "Workspace inahitajika." }, { status: 400 });
  const member = await getWorkspaceMembership(workspaceId, session.user.id);
  if (!member) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  const products = await prisma.product.findMany({ where: { workspaceId }, orderBy: { createdAt: "desc" }, take: 50 });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  if (Number(req.headers.get("content-length") || 0) > 16_384) return NextResponse.json({ error: "Ombi ni kubwa mno." }, { status: 413 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Jaza jina na maelezo sahihi ya bidhaa." }, { status: 400 });
  const { workspaceId, name, description } = parsed.data;
  if (!(await canManageWorkspace(workspaceId, session.user.id))) return NextResponse.json({ error: "Unahitaji ruhusa ya meneja kuongeza bidhaa." }, { status: 403 });
  const product = await prisma.product.create({ data: { workspaceId, name, description: description || null } });
  return NextResponse.json({ product }, { status: 201 });
}
