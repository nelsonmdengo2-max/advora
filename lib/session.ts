import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PlanTier, WorkspaceRole } from "@prisma/client";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  locale: string;
}

interface SessionBundle {
  user: SessionUser;
  sessionId: string;
}

/** Resolve the current session; suspended accounts resolve to null. */
export async function getSessionUser(): Promise<SessionBundle | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = session.user as unknown as SessionUser;
  if (user.status === "SUSPENDED") return null;
  return { user, sessionId: session.session.id };
}

/** Fetch the full user record (for suspended checks with explicit messaging). */
export async function getSessionUserOrSuspended(): Promise<
  { user: SessionUser; suspended: false } | { suspended: true; email?: string } | null
> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = session.user as unknown as SessionUser;
  if (user.status === "SUSPENDED") return { suspended: true, email: user.email };
  return { user, suspended: false };
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Convert an ApiError (or unknown error) into a JSON response. */
export function toErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error("ADVORA API error", error instanceof Error ? error.message : error);
  return NextResponse.json({ error: "Hitilafu ya ndani ya mfumo. Jaribu tena." }, { status: 500 });
}

/** Authenticated user for API routes (suspended => 401). */
export async function requireApiUser(): Promise<SessionUser> {
  const bundle = await getSessionUser();
  if (!bundle) throw new ApiError(401, "Tafadhali ingia kwanza.");
  return bundle.user;
}

/** Admin-only API guard. */
export async function requireApiAdmin(): Promise<SessionUser> {
  const user = await requireApiUser();
  if (user.role !== "ADMIN") throw new ApiError(403, "Huna ruhusa ya kiatu hii.");
  return user;
}

/** Verify the user belongs to the workspace; returns the membership role. */
export async function requireMembership(workspaceId: string, userId: string) {
  const member = await prisma.workspaceMember.findFirst({
    where: { workspaceId, userId },
    select: { role: true },
  });
  if (!member) throw new ApiError(403, "Huna ruhusa ya workspace hii.");
  return member;
}

/** Current active workspace for a user: cookie hint first, then oldest membership. */
export async function getActiveWorkspace(userId: string, cookieWorkspaceId?: string | null) {
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId },
    include: { workspace: { select: { id: true, name: true, slug: true, plan: true } } },
    orderBy: { createdAt: "asc" },
  });
  if (memberships.length === 0) return null;
  const match = cookieWorkspaceId
    ? memberships.find((m) => m.workspace.id === cookieWorkspaceId)
    : undefined;
  const active = match ?? memberships[0];
  return {
    workspaces: memberships.map((m) => m.workspace),
    active: {
      id: active.workspace.id,
      name: active.workspace.name,
      slug: active.workspace.slug,
      plan: active.workspace.plan as PlanTier,
      role: active.role as WorkspaceRole,
    },
  };
}
