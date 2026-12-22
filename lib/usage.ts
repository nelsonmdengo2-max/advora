import { UsageKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { planOf } from "@/lib/plans";
import { currentPeriod } from "@/lib/utils";

export interface UsageSnapshot {
  kind: UsageKind;
  used: number;
  limit: number; // -1 = unlimited
  remaining: number; // -1 = unlimited
}

/** Atomically increment a usage counter for the current period. */
export async function incrementUsage(workspaceId: string, kind: UsageKind, by = 1) {
  const period = currentPeriod();
  await prisma.usageRecord.upsert({
    where: { workspaceId_kind_period: { workspaceId, kind, period } },
    create: { workspaceId, kind, period, count: by },
    update: { count: { increment: by } },
  });
}

/** Read usage snapshots for the given workspace and kinds. */
export async function getUsage(workspaceId: string, plan: string, kinds: UsageKind[]): Promise<UsageSnapshot[]> {
  const period = currentPeriod();
  const limits = planOf(plan).limits;
  const rows = await prisma.usageRecord.findMany({
    where: { workspaceId, kind: { in: kinds }, period },
    select: { kind: true, count: true },
  });
  return kinds.map((kind) => {
    const used = rows.find((r) => r.kind === kind)?.count ?? 0;
    const limit = limits[kind];
    return { kind, used, limit, remaining: limit === -1 ? -1 : Math.max(0, limit - used) };
  });
}

/** Ensure the workspace still has quota for the given kind. Throws a friendly error if exhausted. */
export async function assertQuota(workspaceId: string, plan: string, kind: UsageKind) {
  const [snapshot] = await getUsage(workspaceId, plan, [kind]);
  if (snapshot && snapshot.limit !== -1 && snapshot.used >= snapshot.limit) {
    const err = new Error("quota_exceeded") as Error & { code: string; kind: UsageKind };
    err.code = "QUOTA_EXCEEDED";
    err.kind = kind;
    throw err;
  }
  return snapshot;
}

export interface CreditEntry {
  workspaceId: string;
  userId?: string | null;
  kind: UsageKind;
  task: string;
  provider: string;
  model: string;
  credits?: number;
  meta?: Record<string, unknown>;
}

/**
 * Precise AI credit metering: one CreditLog row per real AI request.
 * Called after a successful provider call so retries are never double-charged.
 */
export async function recordCredits(entry: CreditEntry) {
  await prisma.creditLog.create({
    data: {
      workspaceId: entry.workspaceId,
      userId: entry.userId ?? null,
      kind: entry.kind,
      task: entry.task,
      provider: entry.provider,
      model: entry.model,
      credits: entry.credits ?? 1,
      meta: (entry.meta ?? undefined) as never,
    },
  });
  await incrementUsage(entry.workspaceId, entry.kind);
}

/** Total credits consumed by a workspace in the current period. */
export async function getCreditsUsed(workspaceId: string): Promise<number> {
  const period = currentPeriod();
  const result = await prisma.creditLog.aggregate({
    where: { workspaceId, createdAt: { gte: new Date(`${period}-01T00:00:00Z`) } },
    _sum: { credits: true },
  });
  return result._sum.credits ?? 0;
}
