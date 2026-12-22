import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const inputSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  objective: z.enum(["AWARENESS", "TRAFFIC", "LEADS", "SALES", "ENGAGEMENT", "PRODUCT_PROMOTION", "APP_PROMOTION"]).optional(),
  budget: z.string().trim().max(20).nullable().optional(),
  startDate: z.string().trim().max(40).nullable().optional(),
  endDate: z.string().trim().max(40).nullable().optional(),
  targetAudience: z.string().trim().max(300).nullable().optional(),
  platforms: z.array(z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X"])).optional(),
  status: z.enum(["DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED", "SCHEDULED", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"]).optional(),
});

const MANAGER_ROLES = new Set(["OWNER", "ADMIN", "MANAGER"]);

/** Statuses that put real money/spend behind a campaign. */
const LIVE_STATUSES = new Set(["SCHEDULED", "ACTIVE"]);

/**
 * Blueprint rule: a campaign may only go live (SCHEDULED/ACTIVE) after explicit
 * approval. Direct PATCH transitions into live states are blocked otherwise.
 */
function assertStatusTransition(current: string, next: string | undefined) {
  if (!next || next === current) return;
  if (LIVE_STATUSES.has(next)) {
    const approvedBefore = current === "APPROVED" || current === "PAUSED" || current === "SCHEDULED";
    if (!approvedBefore) {
      throw new ApiError(403, "Kampeni inahitaji idhini kwanza kabla ya kuzinduliwa (Submit for approval → Approve).", );
    }
  }
  if (["APPROVED", "PENDING_APPROVAL", "REJECTED"].includes(next)) {
    throw new ApiError(403, "Hali za idhini hubadilishwa kwa njia maalum ya review (approve/reject). Tuma kampeni kwa idhini kwanza.");
  }
}

function parseDate(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function authorize(workspaceId: string, id: string) {
  const campaign = await prisma.campaign.findFirst({ where: { id, workspaceId }, select: { id: true } });
  return Boolean(campaign);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`campaigns-update:${clientIp(req)}`, 60, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = inputSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || Object.keys(parsed.data).length <= 1) {
      throw new ApiError(400, "Hakuna taarifa sahihi za kusasisha.");
    }
    const { id } = await params;
    const { workspaceId, ...fields } = parsed.data;
    await requireMembership(workspaceId, user.id);
    const existing = await prisma.campaign.findFirst({
      where: { id, workspaceId },
      select: { id: true, status: true, name: true, createdById: true },
    });
    if (!existing) {
      throw new ApiError(404, "Kampeni haipo au huna ruhusa.");
    }
    assertStatusTransition(existing.status, fields.status);

    const budgetValue =
      fields.budget === undefined
        ? undefined
        : fields.budget === null || fields.budget === "" || Number.isNaN(Number(fields.budget))
          ? null
          : Number(fields.budget);

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        ...(fields.name ? { name: fields.name } : {}),
        ...(fields.description !== undefined ? { description: fields.description } : {}),
        ...(fields.objective ? { objective: fields.objective } : {}),
        ...(budgetValue !== undefined ? { budget: budgetValue } : {}),
        ...(fields.startDate !== undefined ? { startDate: parseDate(fields.startDate) } : {}),
        ...(fields.endDate !== undefined ? { endDate: parseDate(fields.endDate) } : {}),
        ...(fields.targetAudience !== undefined ? { targetAudience: fields.targetAudience } : {}),
        ...(fields.platforms ? { platforms: fields.platforms } : {}),
        ...(fields.status ? { status: fields.status } : {}),
      },
    });

    if (fields.status) {
      await notify({
        workspaceId,
        userId: user.id,
        type: "CAMPAIGN",
        title: "Hali ya kampeni imebadilika",
        body: `"${campaign.name}" sasa ni ${fields.status}.`,
        link: "/dashboard/campaigns",
      });
    }

    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "campaign.update",
      entity: "Campaign",
      entityId: id,
      meta: fields.status ? { status: fields.status } : undefined,
      ip: clientIp(req),
    });

    return NextResponse.json({ campaign });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const parsed = z.object({ workspaceId: z.string().min(1).max(128) }).safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Workspace inahitajika.");
    const { id } = await params;
    const membership = await requireMembership(parsed.data.workspaceId, user.id);
    if (!MANAGER_ROLES.has(membership.role)) {
      throw new ApiError(403, "Huna ruhusa ya kufuta kampeni.");
    }
    if (!(await authorize(parsed.data.workspaceId, id))) {
      throw new ApiError(404, "Kampeni haipo au huna ruhusa.");
    }
    await prisma.campaign.delete({ where: { id } });
    await audit({
      workspaceId: parsed.data.workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "campaign.delete",
      entity: "Campaign",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
