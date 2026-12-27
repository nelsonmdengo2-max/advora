/* Blueprint alignment: 6-tier plans, campaign approval flow, extended RBAC,
   AI credit ledger, brand center, automation workflows, English default locale. */

-- ── Plan ladder: FREE / STARTER / GROWTH / PROFESSIONAL / AGENCY / ENTERPRISE ──
DO $$ BEGIN
  ALTER TYPE "PlanTier" RENAME VALUE 'BUSINESS' TO 'GROWTH';
EXCEPTION
  WHEN invalid_parameter_value THEN NULL;
END $$;
-- Insurance for databases whose pre-existing PlanTier enum pre-dates the
-- rename above (e.g. no 'BUSINESS' label to rename): guarantee every label of
-- the 6-tier ladder exists. IF NOT EXISTS makes each line a no-op otherwise.
ALTER TYPE "PlanTier" ADD VALUE IF NOT EXISTS 'GROWTH';
ALTER TYPE "PlanTier" ADD VALUE IF NOT EXISTS 'STARTER';
ALTER TYPE "PlanTier" ADD VALUE IF NOT EXISTS 'AGENCY';
ALTER TYPE "PlanTier" ADD VALUE IF NOT EXISTS 'PROFESSIONAL';
ALTER TYPE "PlanTier" ADD VALUE IF NOT EXISTS 'ENTERPRISE';

-- ── Campaign approval flow ──
ALTER TYPE "CampaignStatus" ADD VALUE IF NOT EXISTS 'PENDING_APPROVAL';
ALTER TYPE "CampaignStatus" ADD VALUE IF NOT EXISTS 'APPROVED';
ALTER TYPE "CampaignStatus" ADD VALUE IF NOT EXISTS 'REJECTED';

-- ── Extended workspace roles ──
ALTER TYPE "WorkspaceRole" ADD VALUE IF NOT EXISTS 'EDITOR';
ALTER TYPE "WorkspaceRole" ADD VALUE IF NOT EXISTS 'VIEWER';

-- ── AI usage kinds (video, agent) ──
ALTER TYPE "UsageKind" ADD VALUE IF NOT EXISTS 'AI_VIDEO';
ALTER TYPE "UsageKind" ADD VALUE IF NOT EXISTS 'AI_AGENT';

-- ── English default locale ──
ALTER TABLE "User" ALTER COLUMN "locale" SET DEFAULT 'en';
ALTER TABLE "AdContent" ALTER COLUMN "language" SET DEFAULT 'en';

-- ── Brand center ──
CREATE TABLE IF NOT EXISTS "Brand" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "industry" TEXT,
    "description" TEXT,
    "toneOfVoice" TEXT,
    "primaryColor" TEXT DEFAULT '#4F46E5',
    "secondaryColor" TEXT DEFAULT '#B6F36A',
    "logoUrl" TEXT,
    "guidelines" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Brand_workspaceId_createdAt_idx" ON "Brand"("workspaceId", "createdAt");
DO $$ BEGIN
  ALTER TABLE "Brand" ADD CONSTRAINT "Brand_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "brandId" TEXT;
CREATE INDEX IF NOT EXISTS "Product_brandId_idx" ON "Product"("brandId");
DO $$ BEGIN
  ALTER TABLE "Product" ADD CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Campaign" ADD COLUMN IF NOT EXISTS "brandId" TEXT;
CREATE INDEX IF NOT EXISTS "Campaign_brandId_idx" ON "Campaign"("brandId");
DO $$ BEGIN
  ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ── AI credit ledger ──
CREATE TABLE IF NOT EXISTS "CreditLog" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "userId" TEXT,
    "kind" "UsageKind" NOT NULL,
    "task" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "credits" INTEGER NOT NULL DEFAULT 1,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "CreditLog_workspaceId_createdAt_idx" ON "CreditLog"("workspaceId", "createdAt");
CREATE INDEX IF NOT EXISTS "CreditLog_workspaceId_kind_idx" ON "CreditLog"("workspaceId", "kind");
DO $$ BEGIN
  ALTER TABLE "CreditLog" ADD CONSTRAINT "CreditLog_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ── Marketing automation ──
DO $$ BEGIN
  CREATE TYPE "WorkflowTrigger" AS ENUM ('MANUAL', 'DAILY', 'WEEKLY', 'MONTHLY');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  CREATE TYPE "WorkflowRunStatus" AS ENUM ('RUNNING', 'SUCCESS', 'FAILED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "Workflow" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "trigger" "WorkflowTrigger" NOT NULL DEFAULT 'MANUAL',
    "actions" JSONB NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "runs" INTEGER NOT NULL DEFAULT 0,
    "lastRunAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workflow_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Workflow_workspaceId_createdAt_idx" ON "Workflow"("workspaceId", "createdAt");
DO $$ BEGIN
  ALTER TABLE "Workflow" ADD CONSTRAINT "Workflow_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "WorkflowRun" (
    "id" TEXT NOT NULL,
    "workflowId" TEXT NOT NULL,
    "status" "WorkflowRunStatus" NOT NULL DEFAULT 'RUNNING',
    "output" JSONB,
    "error" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "WorkflowRun_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "WorkflowRun_workflowId_startedAt_idx" ON "WorkflowRun"("workflowId", "startedAt");
DO $$ BEGIN
  ALTER TABLE "WorkflowRun" ADD CONSTRAINT "WorkflowRun_workflowId_fkey" FOREIGN KEY ("workflowId") REFERENCES "Workflow"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
