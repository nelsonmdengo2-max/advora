import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  const workspaceId = new URL(req.url).searchParams.get("workspaceId");
  if (!workspaceId) return NextResponse.json({ error: "Workspace inahitajika." }, { status: 400 });
  const member = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: session.user.id }, select: { id: true } });
  if (!member) return NextResponse.json({ error: "Huna ruhusa." }, { status: 403 });
  const postWhere = { campaign: { workspaceId } };
  const [products,campaigns,channels,connectedChannels,posts,drafts,pendingApproval,approved,queued,published,failed,activeCampaigns] = await Promise.all([
    prisma.product.count({ where: { workspaceId } }),
    prisma.campaign.count({ where: { workspaceId } }),
    prisma.socialAccount.count({ where: { workspaceId } }),
    prisma.socialAccount.count({ where: { workspaceId, status: "CONNECTED" } }),
    prisma.scheduledPost.count({ where: postWhere }),
    prisma.scheduledPost.count({ where: { ...postWhere, status: "DRAFT" } }),
    prisma.scheduledPost.count({ where: { ...postWhere, status: "PENDING_APPROVAL" } }),
    prisma.scheduledPost.count({ where: { ...postWhere, status: "APPROVED" } }),
    prisma.scheduledPost.count({ where: { ...postWhere, status: "QUEUED" } }),
    prisma.scheduledPost.count({ where: { ...postWhere, status: "PUBLISHED" } }),
    prisma.scheduledPost.count({ where: { ...postWhere, status: "FAILED" } }),
    prisma.campaign.count({ where: { workspaceId, status: "ACTIVE" } })
  ]);
  return NextResponse.json({ metrics: { products,campaigns,channels,connectedChannels,posts,drafts,pendingApproval,approved,queued,published,failed,activeCampaigns } });
}
