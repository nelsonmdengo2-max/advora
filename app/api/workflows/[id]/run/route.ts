import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { assertQuota, recordCredits } from "@/lib/usage";
import { generateAdCopy, aiProviderName, aiModelName } from "@/lib/ai";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const schema = z.object({ workspaceId: z.string().min(1).max(128) });

const EDITOR_ROLES = new Set(["OWNER", "ADMIN", "MANAGER", "EDITOR"]);

interface WorkflowAction {
  type: "GENERATE_AD_COPY" | "CREATE_SOCIAL_POST" | "CREATE_NOTIFICATION";
  productId?: string;
  socialAccountId?: string;
  caption?: string;
  platform?: "FACEBOOK" | "INSTAGRAM" | "TIKTOK" | "YOUTUBE" | "LINKEDIN" | "X" | "WHATSAPP";
  message?: string;
}

/**
 * Execute a workflow for real: every action writes real rows / calls the real
 * AI provider. Nothing here is simulated; failures are recorded on the run.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let runId: string | null = null;
  try {
    if (!rateLimit(`workflow-run:${clientIp(req)}`, 12, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Workspace inahitajika.");
    const { id } = await params;
    const { workspaceId } = parsed.data;

    const membership = await requireMembership(workspaceId, user.id);
    if (!EDITOR_ROLES.has(membership.role)) {
      throw new ApiError(403, "Huna ruhusa ya kuendesha workflows.");
    }
    const workflow = await prisma.workflow.findFirst({ where: { id, workspaceId } });
    if (!workflow) throw new ApiError(404, "Workflow haipo au huna ruhusa.");
    if (!workflow.enabled) throw new ApiError(409, "Workflow hii imezimwa. Iwashe kwanza.");

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true, name: true } });
    const actions = (workflow.actions as unknown as WorkflowAction[]) ?? [];
    if (actions.length === 0) throw new ApiError(400, "Workflow haina hatua.");

    const run = await prisma.workflowRun.create({
      data: { workflowId: workflow.id, status: "RUNNING" },
    });
    runId = run.id;

    const output: { steps: { type: string; result: string }[] } = { steps: [] };
    let lastAdCopy: { headline: string; caption: string; callToAction: string; hashtags: string[] } | null = null;

    for (const action of actions) {
      if (action.type === "GENERATE_AD_COPY") {
        await assertQuota(workspaceId, workspace?.plan ?? "FREE", "AI_AGENT");
        const product =
          action.productId
            ? await prisma.product.findFirst({ where: { id: action.productId, workspaceId } })
            : await prisma.product.findFirst({ where: { workspaceId, available: true }, orderBy: { createdAt: "asc" } });
        if (!product) throw new Error("Hakuna bidhaa kwenye workspace. Ongeza bidhaa kwanza.");
        const brand = await prisma.brand.findFirst({ where: { workspaceId }, orderBy: { createdAt: "asc" } });
        const result = await generateAdCopy({
          productName: product.name,
          productDescription: product.description || "",
          audience: product.targetAudience || undefined,
          platform: action.platform || "FACEBOOK",
          language: "en",
          tone: brand?.toneOfVoice || "professional",
          offer: undefined,
        });
        await recordCredits({
          workspaceId,
          userId: user.id,
          kind: "AI_AGENT",
          task: "workflow_ad_copy",
          provider: aiProviderName(),
          model: aiModelName(),
          meta: { workflowId: workflow.id, productId: product.id },
        });
        const saved = await prisma.adContent.create({
          data: {
            workspaceId,
            kind: "AD_COPY",
            platform: action.platform || "FACEBOOK",
            language: "en",
            tone: brand?.toneOfVoice || "professional",
            productName: product.name,
            payload: result,
          },
        });
        lastAdCopy = result;
        output.steps.push({ type: action.type, result: `AdContent ${saved.id} kutengenezwa kwa "${product.name}"` });
      } else if (action.type === "CREATE_SOCIAL_POST") {
        const caption = action.caption || (lastAdCopy ? `${lastAdCopy.headline}\n\n${lastAdCopy.caption}\n\n${lastAdCopy.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}` : null);
        if (!caption) throw new Error("Hakuna caption: weka caption au anzisha hatua ya GENERATE_AD_COPY kwanza.");
        const socialAccount = action.socialAccountId
          ? await prisma.socialAccount.findFirst({ where: { id: action.socialAccountId, workspaceId, status: "CONNECTED" } })
          : await prisma.socialAccount.findFirst({ where: { workspaceId, status: "CONNECTED" } });
        const post = await prisma.socialPost.create({
          data: {
            workspaceId,
            socialAccountId: socialAccount?.id ?? null,
            platform: socialAccount?.platform ?? action.platform ?? "FACEBOOK",
            caption,
            status: "QUEUED",
          },
        });
        output.steps.push({
          type: action.type,
          result: socialAccount
            ? `SocialPost ${post.id} imepangwa kwa ${post.platform} (Queued — inachapishwa na worker)`
            : `SocialPost ${post.id} imehifadhiwa (Queued — hakuna akaunti iliyounganishwa bado)`,
        });
      } else if (action.type === "CREATE_NOTIFICATION") {
        await prisma.notification.create({
          data: {
            workspaceId,
            type: "SYSTEM",
            title: `Workflow: ${workflow.name}`,
            body: action.message || "Hatua ya automation imekamilika.",
            link: "/dashboard/automation",
          },
        });
        output.steps.push({ type: action.type, result: "Notification imetumwa kwa timu" });
      }
    }

    const finished = await prisma.workflowRun.update({
      where: { id: run.id },
      data: { status: "SUCCESS", output, finishedAt: new Date() },
    });
    await prisma.workflow.update({
      where: { id: workflow.id },
      data: { runs: { increment: 1 }, lastRunAt: new Date() },
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "workflow.run",
      entity: "Workflow",
      entityId: workflow.id,
      meta: { runId: run.id, steps: output.steps.length },
      ip: clientIp(req),
    });
    return NextResponse.json({ run: finished });
  } catch (error) {
    if (runId) {
      const message = error instanceof Error ? error.message : "Hitilafu isiyojulikana";
      await prisma.workflowRun.update({
        where: { id: runId },
        data: { status: "FAILED", error: message, finishedAt: new Date() },
      }).catch(() => undefined);
    }
    return toErrorResponse(error);
  }
}
