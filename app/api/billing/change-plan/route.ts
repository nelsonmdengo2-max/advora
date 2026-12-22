import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { PAYMENT_DESCRIPTIONS, planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const schema = z.object({
  planTier: z.enum(["FREE", "STARTER", "GROWTH", "PROFESSIONAL", "AGENCY", "ENTERPRISE"]),
});

/**
 * MVP test-mode billing: switch the workspace plan and record a mock payment.
 * Real payment integration (Stripe / Flutterwave) will replace the provider
 * internals here without changing the API shape.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`billing-change:${clientIp(req)}`, 10, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Mpango si sahihi.");

    const memberships = await prisma.workspaceMember.findMany({ where: { userId: user.id }, select: { workspaceId: true } });
    const cookie = req.headers.get("cookie") || "";
    const match = cookie.match(/advora_ws=([^;]+)/);
    const cookieWorkspaceId = match ? decodeURIComponent(match[1]) : null;
    const workspaceId =
      cookieWorkspaceId && memberships.some((m) => m.workspaceId === cookieWorkspaceId)
        ? cookieWorkspaceId
        : memberships[0]?.workspaceId;
    if (!workspaceId) throw new ApiError(403, "Huna workspace.");

    const membership = await requireMembership(workspaceId, user.id);
    if (!["OWNER", "ADMIN"].includes(membership.role)) {
      throw new ApiError(403, "Ni mmiliki tu anayeweza kubadilisha mpango.");
    }

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true, name: true } });
    if (!workspace) throw new ApiError(404, "Workspace haipo.");

    const tier = parsed.data.planTier;
    if (tier === "ENTERPRISE") {
      throw new ApiError(402, "Mpango wa ENTERPRISE unaandaliwa kwa mazungumzo. Wasiliana nasi kupitia ukurasa wa contact.");
    }
    const config = planOf(tier);
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const subscription = await prisma.subscription.upsert({
      where: { workspaceId },
      create: {
        workspaceId,
        plan: tier,
        status: tier === "FREE" ? "ACTIVE" : "ACTIVE",
        provider: "mock",
        providerRef: `mock_${crypto.randomUUID()}`,
        currentPeriodStart: now,
        currentPeriodEnd: tier === "FREE" ? null : periodEnd,
      },
      update: {
        plan: tier,
        status: "ACTIVE",
        provider: "mock",
        currentPeriodStart: now,
        currentPeriodEnd: tier === "FREE" ? null : periodEnd,
      },
    });

    await prisma.workspace.update({ where: { id: workspaceId }, data: { plan: tier } });

    let payment = null;
    if (tier !== "FREE") {
      payment = await prisma.payment.create({
        data: {
          workspaceId,
          subscriptionId: subscription.id,
          amount: config.priceUsd ?? 0,
          currency: "USD",
          status: "SUCCEEDED",
          provider: "mock",
          reference: `MOCK-${crypto.randomUUID().slice(0, 12).toUpperCase()}`,
          description: PAYMENT_DESCRIPTIONS[tier],
        },
      });
    }

    await notify({
      workspaceId,
      userId: user.id,
      type: "BILLING",
      title: "Mpango umebadilishwa",
      body: `Workspace "${workspace.name}" sasa iko kwenye mpango wa ${tier}.`,
      link: "/dashboard/billing",
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "billing.change_plan",
      entity: "Subscription",
      entityId: subscription.id,
      meta: { from: workspace.plan, to: tier, testMode: true },
      ip: clientIp(req),
    });

    return NextResponse.json({ success: true, plan: tier, payment });
  } catch (error) {
    return toErrorResponse(error);
  }
}
