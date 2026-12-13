import { prisma } from "@/lib/prisma";

/** Database-backed fixed-window limiter. Safe across serverless instances. */
export async function enforceRateLimit(key: string, limit: number, windowMs: number) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);
  const rows = await prisma.$queryRaw<Array<{ count: number }>>\u0060
    INSERT INTO "RateLimitBucket" ("key", "count", "expiresAt", "updatedAt")
    VALUES (\u0024{key}, 1, \u0024{expiresAt}, NOW())
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimitBucket"."expiresAt" <= NOW() THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
      "expiresAt" = CASE WHEN "RateLimitBucket"."expiresAt" <= NOW() THEN EXCLUDED."expiresAt" ELSE "RateLimitBucket"."expiresAt" END,
      "updatedAt" = NOW()
    RETURNING "count"
  \u0060;
  const count = Number(rows[0]?.count ?? 0);
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt: expiresAt };
}
