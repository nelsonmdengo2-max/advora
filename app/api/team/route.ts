import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const workspaceId = new URL(req.url).searchParams.get("workspaceId");
  if (!workspaceId) return NextResponse.json({ error: "Workspace inahitajika." }, { status: 400 });
  const actor = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: session.user.id }, select: { role: true } });
  if (!actor) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  if (!["OWNER", "ADMIN"].includes(actor.role)) return NextResponse.json({ error: "Msimamizi pekee ndiye anayeweza kuona timu." }, { status: 403 });
  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: { id: true, role: true, createdAt: true, user: { select: { id: true, name: true, email: true, image: true } } }
  });
  return NextResponse.json({ members, currentRole: actor.role });
}
