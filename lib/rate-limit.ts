import { prisma } from "@/lib/prisma";

type RateLimitResult = { allowed: boolean; remaining: number; resetAt: Date };

export async function consumeRateLimit(input: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const now = new Date();
  const cutoff = new Date(now.getTime() - input.windowMs);
  const rows = await prisma.$queryRaw<Array<{ count: number; windowStartedAt: Date }>>`
    INSERT INTO "ApiRateLimit" ("id", "bucket", "count", "windowStartedAt", "updatedAt")
    VALUES (${crypto.randomUUID()}, ${input.key}, 1, ${now}, ${now})
    ON CONFLICT ("bucket") DO UPDATE SET
      "count" = CASE
        WHEN "ApiRateLimit"."windowStartedAt" <= ${cutoff} THEN 1
        ELSE "ApiRateLimit"."count" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "ApiRateLimit"."windowStartedAt" <= ${cutoff} THEN ${now}
        ELSE "ApiRateLimit"."windowStartedAt"
      END,
      "updatedAt" = ${now}
    RETURNING "count", "windowStartedAt"
  `;
  const count = rows[0]?.count ?? input.limit + 1;
  return {
    allowed: count <= input.limit,
    remaining: Math.max(0, input.limit - count),
    resetAt: new Date(new Date(rows[0]?.windowStartedAt ?? now).getTime() + input.windowMs)
  };
}
