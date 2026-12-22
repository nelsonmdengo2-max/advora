import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  trigger: z.enum(["MANUAL", "DAILY", "WEEKLY", "MONTHLY"]).optional(),
  enabled: z.boolean().optional(),
  actions: z
    .array(
      z.object({
        type: z.enum(["GENERATE_AD_COPY", "CREATE_SOCIAL_POST", "CREATE_NOTIFICATION"]),
        productId: z.string().trim().max(128).optional(),
        socialAccountId: z.string().trim().max(128).optional(),
        caption: z.string().trim().max(4000).optional(),
        platform: z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X", "WHATSAPP"]).optional(),
        message: z.string().trim().max(500).optional(),
      })
    )
    .min(1)
    .max(5)
    .optional(),
});

const MANAGER_ROLES = new Set(["OWNER", "ADMIN", "MANAGER"]);

async function authorize(workspaceId: string, id: string) {
  const workflow = await prisma.workflow.findFirst({ where: { id, workspaceId }, select: { id: true } });
  return Boolean(workflow);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const parsed = patchSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || Object.keys(parsed.data).length <= 1) {
      throw new ApiError(400, "Hakuna taarifa sahihi za kusasisha.");
    }
    const { id } = await params;
    const { workspaceId, ...fields } = parsed.data;
    await requireMembership(workspaceId, user.id);
    if (!(await authorize(workspaceId, id))) {
      throw new ApiError(404, "Workflow haipo au huna ruhusa.");
    }
    const clean = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));
    const workflow = await prisma.workflow.update({ where: { id }, data: clean });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "workflow.update",
      entity: "Workflow",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ workflow });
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
      throw new ApiError(403, "Huna ruhusa ya kufuta workflow.");
    }
    if (!(await authorize(parsed.data.workspaceId, id))) {
      throw new ApiError(404, "Workflow haipo au huna ruhusa.");
    }
    await prisma.workflow.delete({ where: { id } });
    await audit({
      workspaceId: parsed.data.workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "workflow.delete",
      entity: "Workflow",
      entityId: id,
      ip: clientIp(req),
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
