CREATE TABLE "ApiRateLimit" (
    "id" TEXT NOT NULL,
    "bucket" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "windowStartedAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ApiRateLimit_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ApiRateLimit_bucket_key" ON "ApiRateLimit"("bucket");
CREATE INDEX "ApiRateLimit_windowStartedAt_idx" ON "ApiRateLimit"("windowStartedAt");
