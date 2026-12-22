import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const actionSchema = z.object({
  type: z.enum(["GENERATE_AD_COPY", "CREATE_SOCIAL_POST", "CREATE_NOTIFICATION"]),
  productId: z.string().trim().max(128).optional(),
  socialAccountId: z.string().trim().max(128).optional(),
  caption: z.string().trim().max(4000).optional(),
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X", "WHATSAPP"]).optional(),
  message: z.string().trim().max(500).optional(),
});

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  trigger: z.enum(["MANUAL", "DAILY", "WEEKLY", "MONTHLY"]).optional().default("MANUAL"),
  actions: z.array(actionSchema).min(1).max(5),
});

const EDITOR_ROLES = new Set(["OWNER", "ADMIN", "MANAGER", "EDITOR"]);

/** Marketing automation: workflows that perform real actions on the workspace. */
export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const workflows = await prisma.workflow.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { runsList: { orderBy: { startedAt: "desc" }, take: 3 } },
    });
    return NextResponse.json({ workflows });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`workflows-create:${clientIp(req)}`, 40, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza jina na angalau hatua moja ya workflow.");

    const { workspaceId, name, description, trigger, actions } = parsed.data;
    const membership = await requireMembership(workspaceId, user.id);
    if (!EDITOR_ROLES.has(membership.role)) {
      throw new ApiError(403, "Huna ruhusa ya kutengeneza workflows.");
    }

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true } });
    const limit = planOf(workspace?.plan).limits.workspaces;
    if (limit !== -1) {
      const count = await prisma.workflow.count({ where: { workspaceId } });
      if (count >= Math.max(3, limit * 3)) {
        throw new ApiError(402, `Ukomo wa workflows umefika kwenye mpango wako. Boresha mpango ili kuongeza zaidi.`);
      }
    }

    const workflow = await prisma.workflow.create({
      data: { workspaceId, name, description: description || null, trigger, actions },
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "workflow.create",
      entity: "Workflow",
      entityId: workflow.id,
      ip: clientIp(req),
    });
    return NextResponse.json({ workflow }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
