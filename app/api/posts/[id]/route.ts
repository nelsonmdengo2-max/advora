import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  workspaceId: z.string().min(1).max(128),
  action: z.enum(["REQUEST_APPROVAL", "APPROVE", "EDIT", "CANCEL"]),
  caption: z.string().trim().min(1).max(5000).optional(),
  scheduledAt: z.string().datetime().nullable().optional()
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ombi si sahihi." }, { status: 400 });
  const { id } = await params;
  const { workspaceId, action, caption, scheduledAt } = parsed.data;
  const member = await prisma.workspaceMember.findFirst({
    where: { workspaceId, userId: session.user.id }, select: { id: true, role: true }
  });
  if (!member) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  const post = await prisma.scheduledPost.findFirst({
    where: { id, campaign: { workspaceId } },
    include: { campaign: { select: { id: true, name: true } } }
  });
  if (!post) return NextResponse.json({ error: "Chapisho halijapatikana." }, { status: 404 });

  if (action === "REQUEST_APPROVAL") {
    if (post.status !== "DRAFT") return NextResponse.json({ error: "Ni rasimu pekee inayoweza kupelekwa kuidhinishwa." }, { status: 409 });
    const updated = await prisma.scheduledPost.update({ where: { id }, data: { status: "PENDING_APPROVAL" }, include: { campaign: { select: { id: true, name: true } } } });
    return NextResponse.json({ post: updated });
  }

  if (action === "APPROVE") {
    if (!["OWNER", "ADMIN", "MANAGER"].includes(member.role)) return NextResponse.json({ error: "Msimamizi pekee ndiye anayeweza kuidhinisha chapisho." }, { status: 403 });
    if (post.status !== "PENDING_APPROVAL") return NextResponse.json({ error: "Chapisho halijasubiri idhini." }, { status: 409 });
    const updated = await prisma.scheduledPost.update({
      where: { id },
      data: { status: "APPROVED", approvedAt: new Date(), approvedById: session.user.id },
      include: { campaign: { select: { id: true, name: true } } }
    });
    return NextResponse.json({ post: updated, message: "Chapisho limeidhinishwa. Halitachapishwa mpaka akaunti ya jukwaa na huduma ya uchapishaji viwe vimeunganishwa." });
  }

  if (action === "EDIT") {
    if (post.status !== "DRAFT") return NextResponse.json({ error: "Hariri rasimu kabla ya kuipeleka kuidhinishwa." }, { status: 409 });
    if (caption === undefined) return NextResponse.json({ error: "Maandishi yanahitajika." }, { status: 400 });
    const updated = await prisma.scheduledPost.update({
      where: { id },
      data: { caption, ...(scheduledAt !== undefined ? { scheduledAt: scheduledAt ? new Date(scheduledAt) : null } : {}) },
      include: { campaign: { select: { id: true, name: true } } }
    });
    return NextResponse.json({ post: updated });
  }

  if (post.status === "PUBLISHED") return NextResponse.json({ error: "Chapisho lililochapishwa haliwezi kufutwa hapa." }, { status: 409 });
  const updated = await prisma.scheduledPost.update({
    where: { id },
    data: { status: "CANCELLED" },
    include: { campaign: { select: { id: true, name: true } } }
  });
  return NextResponse.json({ post: updated });
}
