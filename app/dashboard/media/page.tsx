export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser, getActiveWorkspace } from "@/lib/session";
import { WORKSPACE_COOKIE } from "@/components/dashboard-shell";
import MediaLibrary from "@/components/media-library";

export default async function MediaPage() {
  const bundle = await getSessionUser();
  if (!bundle) redirect("/sign-in");
  const cookieStore = await cookies();
  const cookieWorkspaceId = cookieStore.get(WORKSPACE_COOKIE)?.value ?? null;
  const active = await getActiveWorkspace(bundle.user.id, cookieWorkspaceId);
  if (!active) redirect("/dashboard");

  return <MediaLibrary workspaceId={active.active.id} />;
}
