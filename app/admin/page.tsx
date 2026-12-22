export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { AdminStats } from "@/components/admin-stats";

export default async function AdminOverview() {
  const [users, workspaces, campaigns, products, unhandledMessages, aiText, aiImage, payments, recentAudit, recentUsers] =
    await Promise.all([
      prisma.user.count(),
      prisma.workspace.count(),
      prisma.campaign.count(),
      prisma.product.count(),
      prisma.contactMessage.count({ where: { handled: false } }),
      prisma.usageRecord.aggregate({ where: { kind: "AI_TEXT" }, _sum: { count: true } }),
      prisma.usageRecord.aggregate({ where: { kind: "AI_IMAGE" }, _sum: { count: true } }),
      prisma.payment.findMany({ where: { status: "SUCCEEDED" }, select: { amount: true, currency: true } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { actor: { select: { email: true } } } }),
      prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, name: true, email: true, createdAt: true } }),
    ]);

  const revenue = payments.reduce((sum, payment) => (payment.currency === "TZS" ? sum + Number(payment.amount) : sum), 0);

  return (
    <AdminStats
      stats={{
        users,
        workspaces,
        campaigns,
        products,
        unhandledMessages,
        aiTextTotal: aiText._sum.count ?? 0,
        aiImageTotal: aiImage._sum.count ?? 0,
        revenueTzs: revenue,
      }}
      recentAudit={recentAudit.map((entry) => ({
        id: entry.id,
        action: entry.action,
        actorEmail: entry.actorEmail || entry.actor?.email || "—",
        createdAt: entry.createdAt.toISOString(),
      }))}
      recentUsers={recentUsers.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      }))}
    />
  );
}
