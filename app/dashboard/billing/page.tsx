export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, getActiveWorkspace } from "@/lib/session";
import { getCreditsUsed, getUsage } from "@/lib/usage";
import { WORKSPACE_COOKIE } from "@/components/dashboard-shell";
import BillingPanel from "@/components/billing-panel";

export default async function BillingPage() {
  const bundle = await getSessionUser();
  if (!bundle) redirect("/sign-in");
  const user = bundle.user;
  const cookieStore = await cookies();
  const cookieWorkspaceId = cookieStore.get(WORKSPACE_COOKIE)?.value ?? null;
  const active = await getActiveWorkspace(user.id, cookieWorkspaceId);
  if (!active) redirect("/dashboard");

  const workspaceId = active.active.id;
  const [subscription, usage, credits, productCount, campaignCount, brandCount, workflowCount, payments] = await Promise.all([
    prisma.subscription.findUnique({ where: { workspaceId } }),
    getUsage(workspaceId, active.active.plan, ["AI_TEXT", "AI_IMAGE", "AI_VIDEO", "AI_AGENT"]),
    getCreditsUsed(workspaceId),
    prisma.product.count({ where: { workspaceId } }),
    prisma.campaign.count({ where: { workspaceId } }),
    prisma.brand.count({ where: { workspaceId } }),
    prisma.workflow.count({ where: { workspaceId } }),
    prisma.payment.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, amount: true, currency: true, status: true, reference: true, description: true, createdAt: true },
    }),
  ]);

  const aiText = usage.find((u) => u.kind === "AI_TEXT")!;
  const aiImage = usage.find((u) => u.kind === "AI_IMAGE")!;
  const aiVideo = usage.find((u) => u.kind === "AI_VIDEO")!;
  const aiAgent = usage.find((u) => u.kind === "AI_AGENT")!;

  return (
    <BillingPanel
      plan={active.active.plan}
      subscription={
        subscription
          ? {
              status: subscription.status,
              provider: subscription.provider,
              currentPeriodStart: subscription.currentPeriodStart.toISOString(),
              currentPeriodEnd: subscription.currentPeriodEnd ? subscription.currentPeriodEnd.toISOString() : null,
            }
          : null
      }
      usage={{
        aiText: { used: aiText.used, limit: aiText.limit },
        aiImage: { used: aiImage.used, limit: aiImage.limit },
        aiVideo: { used: aiVideo.used, limit: aiVideo.limit },
        aiAgent: { used: aiAgent.used, limit: aiAgent.limit },
        credits,
      }}
      counts={{ products: productCount, campaigns: campaignCount, brands: brandCount, workflows: workflowCount }}
      payments={payments.map((payment) => ({
        id: payment.id,
        amount: String(payment.amount),
        currency: payment.currency,
        status: payment.status,
        reference: payment.reference,
        description: payment.description,
        createdAt: payment.createdAt.toISOString(),
      }))}
    />
  );
}
