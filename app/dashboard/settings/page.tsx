export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, getActiveWorkspace } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { WORKSPACE_COOKIE } from "@/components/dashboard-shell";
import SettingsPanel from "@/components/settings-panel";

export default async function SettingsPage() {
  const bundle = await getSessionUser();
  if (!bundle) redirect("/sign-in");
  const user = bundle.user;
  const cookieStore = await cookies();
  const cookieWorkspaceId = cookieStore.get(WORKSPACE_COOKIE)?.value ?? null;
  const active = await getActiveWorkspace(user.id, cookieWorkspaceId);

  const workspaceId = active?.active.id;
  const workspace = workspaceId
    ? await prisma.workspace.findUnique({
        where: { id: workspaceId },
        select: { name: true, description: true, industry: true, location: true, phone: true, website: true, plan: true },
      })
    : null;

  const workspaceCount = active?.workspaces.length ?? 0;
  const limitReached = workspace ? workspaceCount >= planOf(workspace.plan).limits.workspaces : false;

  return (
    <SettingsPanel
      user={{ name: user.name, email: user.email }}
      workspaces={active?.workspaces.map((w) => ({ id: w.id, name: w.name, plan: w.plan })) ?? []}
      activeWorkspaceId={workspaceId ?? null}
      workspaceProfile={
        workspace
          ? {
              name: workspace.name,
              description: workspace.description ?? "",
              industry: workspace.industry ?? "",
              location: workspace.location ?? "",
              phone: workspace.phone ?? "",
              website: workspace.website ?? "",
            }
          : null
      }
      plan={workspace?.plan ?? null}
      workspaceLimitReached={limitReached}
    />
  );
}
