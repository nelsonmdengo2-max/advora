import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const schema = z.object({
  workspaceId: z.string().min(1).max(128),
  action: z.enum(["submit", "approve", "reject"]),
  note: z.string().trim().max(500).optional(),
});

const MANAGER_ROLES = new Set(["OWNER", "ADMIN", "MANAGER"]);
const EDITOR_ROLES = new Set(["OWNER", "ADMIN", "MANAGER", "EDITOR"]);

/**
 * Campaign approval flow (blueprint): an AI-planned campaign that spends money
 * can never go live without an explicit human decision.
 *   DRAFT → PENDING_APPROVAL → APPROVED | REJECTED
 * Launching (SCHEDULED/ACTIVE) is only allowed from APPROVED.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`campaigns-review:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa za idhini si sahihi.");

    const { id } = await params;
    const { workspaceId, action, note } = parsed.data;
    const membership = await requireMembership(workspaceId, user.id);
    if (action === "submit" && !EDITOR_ROLES.has(membership.role)) {
      throw new ApiError(403, "Huna ruhusa ya kutuma kampeni kwa idhini.");
    }
    if (action !== "submit" && !MANAGER_ROLES.has(membership.role)) {
      throw new ApiError(403, "Ni OWNER, ADMIN au MANAGER tu wanaweza kuidhinisha kampeni.");
    }

    const campaign = await prisma.campaign.findFirst({ where: { id, workspaceId } });
    if (!campaign) throw new ApiError(404, "Kampeni haipo au huna ruhusa.");

    if (action === "submit") {
      if (campaign.status !== "DRAFT" && campaign.status !== "REJECTED") {
        throw new ApiError(409, "Ni rasimu (DRAFT) au zilizokataliwa tu ndizo zinazotumwa kwa idhini.");
      }
    } else if (action === "approve") {
      if (campaign.status !== "PENDING_APPROVAL") {
        throw new ApiError(409, "Kampeni hii iko kwenye hali inayosubiri idhini tu.");
      }
    } else {
      if (campaign.status !== "PENDING_APPROVAL" && campaign.status !== "APPROVED") {
        throw new ApiError(409, "Ni kampeni zinazosubiri au zilizoidhinishwa tu ndizo zinazorudishwa.");
      }
    }

    const status = action === "submit" ? "PENDING_APPROVAL" : action === "approve" ? "APPROVED" : "REJECTED";
    const updated = await prisma.campaign.update({
      where: { id },
      data: { status },
    });

    await notify({
      workspaceId,
      userId: campaign.createdById,
      type: "CAMPAIGN",
      title:
        action === "submit" ? "Kampeni imetumwa kwa idhini" : action === "approve" ? "Kampeni imeidhinishwa" : "Kampeni imerudishwa",
      body:
        action === "submit"
          ? `"${campaign.name}" inasubiri idhini yako kwenye Campaign Manager.`
          : action === "approve"
            ? `"${campaign.name}" imeidhinishwa na ${user.name}. Sasa inaweza kuzinduliwa.`
            : `"${campaign.name}" imekataliwa na ${user.name}.${note ? ` Sababu: ${note}` : ""}`,
      link: "/dashboard/campaigns",
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: `campaign.${action}`,
      entity: "Campaign",
      entityId: id,
      meta: { from: campaign.status, to: status, note: note ?? null },
      ip: clientIp(req),
    });

    return NextResponse.json({ campaign: updated });
  } catch (error) {
    return toErrorResponse(error);
  }
}
