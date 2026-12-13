import { prisma } from "@/lib/prisma";

export type WorkspaceRole = "OWNER" | "ADMIN" | "MANAGER" | "MEMBER";

const roleRank: Record<WorkspaceRole, number> = {
  MEMBER: 10,
  MANAGER: 20,
  ADMIN: 30,
  OWNER: 40
};

export async function getWorkspaceMembership(workspaceId: string, userId: string) {
  return prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
    select: { id: true, role: true, workspaceId: true, userId: true }
  });
}

export function hasWorkspaceRole(role: string, minimum: WorkspaceRole) {
  return role in roleRank && roleRank[role as WorkspaceRole] >= roleRank[minimum];
}

export async function canManageWorkspace(workspaceId: string, userId: string) {
  const member = await getWorkspaceMembership(workspaceId, userId);
  return Boolean(member && hasWorkspaceRole(member.role, "MANAGER"));
}

export async function canAdminWorkspace(workspaceId: string, userId: string) {
  const member = await getWorkspaceMembership(workspaceId, userId);
  return Boolean(member && hasWorkspaceRole(member.role, "ADMIN"));
}
