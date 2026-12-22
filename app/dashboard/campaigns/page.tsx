export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser, getActiveWorkspace } from "@/lib/session";
import { WORKSPACE_COOKIE } from "@/components/dashboard-shell";
import CampaignsManager from "@/components/campaigns-manager";

export default async function CampaignsPage() {
  const bundle = await getSessionUser();
  if (!bundle) redirect("/sign-in");
  const cookieStore = await cookies();
  const cookieWorkspaceId = cookieStore.get(WORKSPACE_COOKIE)?.value ?? null;
  const active = await getActiveWorkspace(bundle.user.id, cookieWorkspaceId);
  if (!active) redirect("/dashboard");

  return <CampaignsManager workspaceId={active.active.id} plan={active.active.plan} />;
}
