import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface AuditInput {
  workspaceId?: string | null;
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  meta?: Record<string, unknown>;
  ip?: string | null;
}

/** Record an audit trail entry. Never throws — auditing must not break requests. */
export async function audit(input: AuditInput) {
  try {
    await prisma.auditLog.create({
      data: {
        workspaceId: input.workspaceId ?? undefined,
        actorId: input.actorId ?? undefined,
        actorEmail: input.actorEmail ?? undefined,
        action: input.action,
        entity: input.entity ?? undefined,
        entityId: input.entityId ?? undefined,
        meta: (input.meta ?? undefined) as Prisma.InputJsonValue | undefined,
        ip: input.ip ?? undefined,
      },
    });
  } catch (error) {
    console.error("ADVORA audit write failed", error instanceof Error ? error.message : error);
  }
}
