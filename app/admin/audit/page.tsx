export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminAuditPage() {
  const entries = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      action: true,
      entity: true,
      entityId: true,
      actorEmail: true,
      actor: { select: { email: true } },
      ip: true,
      createdAt: true,
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Kumbukumbu za ukaguzi</h1>
      <Card>
        <CardHeader>
          <CardTitle>Kumbukumbu za ukaguzi (100 za hivi karibuni)</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {entries.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">Hakuna kumbukumbu bado.</p>
          ) : (
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="pb-3 pr-4">Muda</th>
                  <th className="pb-3 pr-4">Kitendo</th>
                  <th className="pb-3 pr-4">Aliyefanya</th>
                  <th className="pb-3 pr-4">Kiumbo</th>
                  <th className="pb-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[.06]">
                {entries.map((entry) => (
                  <tr key={entry.id} className="text-slate-300">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      {entry.createdAt.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-cyan-200">{entry.action}</td>
                    <td className="py-3 pr-4">{entry.actorEmail || entry.actor?.email || "—"}</td>
                    <td className="py-3 pr-4 text-xs">{entry.entity ? `${entry.entity}${entry.entityId ? ` · ${entry.entityId.slice(-8)}` : ""}` : "—"}</td>
                    <td className="py-3 text-xs text-slate-500">{entry.ip || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
