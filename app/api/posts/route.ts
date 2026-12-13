import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  workspaceId: z.string().min(1).max(128),
  campaignId: z.string().min(1).max(128),
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X"]),
  caption: z.string().trim().min(1).max(5000),
  scheduledAt: z.string().datetime().optional().nullable()
});

export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const workspaceId = new URL(req.url).searchParams.get("workspaceId");
  if (!workspaceId) return NextResponse.json({ error: "Workspace inahitajika." }, { status: 400 });
  const member = await prisma.workspaceMember.findFirst({
    where: { workspaceId, userId: session.user.id }, select: { id: true }
  });
  if (!member) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  const posts = await prisma.scheduledPost.findMany({
    where: { campaign: { workspaceId } },
    include: { campaign: { select: { id: true, name: true } } },
    orderBy: [{ createdAt: "desc" }],
    take: 100
  });
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Hakiki kampeni, jukwaa na maandishi ya chapisho." }, { status: 400 });
  const input = parsed.data;
  const member = await prisma.workspaceMember.findFirst({
    where: { workspaceId: input.workspaceId, userId: session.user.id }, select: { id: true }
  });
  if (!member) return NextResponse.json({ error: "Huna ruhusa kwenye workspace hii." }, { status: 403 });
  const campaign = await prisma.campaign.findFirst({
    where: { id: input.campaignId, workspaceId: input.workspaceId }, select: { id: true }
  });
  if (!campaign) return NextResponse.json({ error: "Kampeni haijapatikana." }, { status: 404 });
  const rate = await enforceRateLimit("post-create:" + session.user.id, 30, 60_000);
  if (!rate.allowed) return NextResponse.json({ error: "Umefikia kikomo cha kutengeneza machapisho. Jaribu tena baadaye." }, { status: 429, headers: { "Retry-After": "60" } });
  const post = await prisma.scheduledPost.create({
    data: {
      campaignId: input.campaignId,
      platform: input.platform,
      caption: input.caption,
      scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      status: "DRAFT"
    },
    include: { campaign: { select: { id: true, name: true } } }
  });
  return NextResponse.json({ post }, { status: 201 });
}
