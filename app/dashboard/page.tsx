export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, getActiveWorkspace } from "@/lib/session";
import { getUsage } from "@/lib/usage";
import { OverviewContent, WorkspaceCreateForm } from "@/components/overview-content";
import { WORKSPACE_COOKIE } from "@/components/dashboard-shell";

export default async function DashboardOverview() {
  const bundle = await getSessionUser();
  if (!bundle) redirect("/sign-in");
  const user = bundle.user;

  const cookieStore = await cookies();
  const cookieWorkspaceId = cookieStore.get(WORKSPACE_COOKIE)?.value ?? null;
  const active = await getActiveWorkspace(user.id, cookieWorkspaceId);

  if (!active) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{user.name}</h1>
        <WorkspaceCreateForm />
      </div>
    );
  }

  const workspaceId = active.active.id;
  const [productCount, campaignCount, socialCount, usage, notifications] = await Promise.all([
    prisma.product.count({ where: { workspaceId } }),
    prisma.campaign.count({ where: { workspaceId } }),
    prisma.socialAccount.count({ where: { workspaceId, status: "CONNECTED" } }),
    getUsage(workspaceId, active.active.plan, ["AI_TEXT", "AI_IMAGE"]),
    prisma.notification.findMany({
      where: { OR: [{ workspaceId }, { userId: user.id }] },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, createdAt: true, readAt: true },
    }),
  ]);

  const aiText = usage.find((u) => u.kind === "AI_TEXT")!;
  const aiImage = usage.find((u) => u.kind === "AI_IMAGE")!;

  return (
    <OverviewContent
      userName={user.name}
      workspaceName={active.active.name}
      plan={active.active.plan}
      counts={{ products: productCount, campaigns: campaignCount, social: socialCount }}
      usage={{
        aiText: { used: aiText.used, limit: aiText.limit },
        aiImage: { used: aiImage.used, limit: aiImage.limit },
      }}
      notifications={notifications.map((n) => ({
        id: n.id,
        title: n.title,
        createdAt: n.createdAt.toISOString(),
        readAt: n.readAt ? n.readAt.toISOString() : null,
      }))}
    />
  );
}
