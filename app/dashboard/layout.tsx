import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspace } from "@/lib/session";
import { DashboardShell, WORKSPACE_COOKIE } from "@/components/dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { getSessionUser } = await import("@/lib/session");
  const bundle = await getSessionUser();
  if (!bundle) redirect("/sign-in");
  const user = bundle.user;

  const cookieStore = await cookies();
  const cookieWorkspaceId = cookieStore.get(WORKSPACE_COOKIE)?.value ?? null;
  const active = await getActiveWorkspace(user.id, cookieWorkspaceId);

  const unreadCount = await prisma.notification.count({
    where: { readAt: null, OR: [{ userId: user.id }, { workspaceId: active?.active.id }] },
  });

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, role: user.role }}
      workspaces={active?.workspaces.map((w) => ({ id: w.id, name: w.name, plan: w.plan })) ?? []}
      activeWorkspace={active ? { id: active.active.id, name: active.active.name, plan: active.active.plan } : null}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
