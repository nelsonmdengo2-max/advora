ALTER TABLE "ScheduledPost"
  ADD COLUMN "approvedAt" TIMESTAMP(3),
  ADD COLUMN "approvedById" TEXT;

ALTER TABLE "ScheduledPost" ALTER COLUMN "status" SET DEFAULT 'DRAFT';

CREATE INDEX "ScheduledPost_campaignId_createdAt_idx"
  ON "ScheduledPost"("campaignId", "createdAt");
