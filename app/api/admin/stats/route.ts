import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin, toErrorResponse } from "@/lib/session";

export async function GET() {
  try {
    await requireApiAdmin();

    const [users, workspaces, campaigns, products, unhandledMessages, aiText, aiImage, payments, subscriptions] = await Promise.all([
      prisma.user.count(),
      prisma.workspace.count(),
      prisma.campaign.count(),
      prisma.product.count(),
      prisma.contactMessage.count({ where: { handled: false } }),
      prisma.usageRecord.aggregate({ where: { kind: "AI_TEXT" }, _sum: { count: true } }),
      prisma.usageRecord.aggregate({ where: { kind: "AI_IMAGE" }, _sum: { count: true } }),
      prisma.payment.findMany({ where: { status: "SUCCEEDED" }, select: { amount: true, currency: true } }),
      prisma.subscription.groupBy({ by: ["plan"], _count: true }),
    ]);

    const revenue = payments.reduce((sum, payment) => (payment.currency === "TZS" ? sum + Number(payment.amount) : sum), 0);

    return NextResponse.json({
      users,
      workspaces,
      campaigns,
      products,
      unhandledMessages,
      aiTextTotal: aiText._sum.count ?? 0,
      aiImageTotal: aiImage._sum.count ?? 0,
      revenueTzs: revenue,
      subscriptionsByPlan: subscriptions.map((item) => ({ plan: item.plan, count: item._count })),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
