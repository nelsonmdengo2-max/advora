"use client";

import { UserRound, Building2, CalendarCheck, MessageSquare, Sparkles, ImagePlus, Wallet } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/utils";

interface AdminStatsProps {
  stats: {
    users: number;
    workspaces: number;
    campaigns: number;
    products: number;
    unhandledMessages: number;
    aiTextTotal: number;
    aiImageTotal: number;
    revenueTzs: number;
  };
  recentAudit: { id: string; action: string; actorEmail: string; createdAt: string }[];
  recentUsers: { id: string; name: string; email: string; createdAt: string }[];
}

export function AdminStats({ stats, recentAudit, recentUsers }: AdminStatsProps) {
  const { t } = useLanguage();

  const cards = [
    { label: t("Jumla ya watumiaji"), value: stats.users, icon: UserRound, accent: "text-cyan-200" },
    { label: t("Workspaces"), value: stats.workspaces, icon: Building2, accent: "text-cyan-200" },
    { label: t("Jumla ya kampeni"), value: stats.campaigns, icon: CalendarCheck, accent: "text-cyan-200" },
    { label: t("Ujumbe wa mawasiliano"), value: stats.unhandledMessages, icon: MessageSquare, accent: "text-amber-200" },
    { label: t("Tumia zaidi ya AI (maandishi)"), value: stats.aiTextTotal, icon: Sparkles, accent: "text-[#C7F98D]" },
    { label: t("Tumia zaidi ya AI (picha)"), value: stats.aiImageTotal, icon: ImagePlus, accent: "text-[#C7F98D]" },
    { label: t("Mapato ya majaribio"), value: formatMoney(stats.revenueTzs), icon: Wallet, accent: "text-[#B6F36A]" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t("Msimamizi wa ADVORA")}</h1>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{card.label}</p>
                <card.icon className={`h-4.5 w-4.5 ${card.accent}`} aria-hidden="true" />
              </div>
              <p className="mt-2 text-3xl font-bold tabular-nums text-white">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Hivi karibuni")} — {t("Kumbukumbu za ukaguzi")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentAudit.length === 0 ? (
              <p className="text-sm text-slate-500">{t("Hakuna kumbukumbu bado.")}</p>
            ) : (
              recentAudit.map((entry) => (
                <article key={entry.id} className="rounded-xl border border-white/[.07] bg-[#091222]/80 p-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-bold text-cyan-200">{entry.action}</span>
                    <span className="text-xs text-slate-500">
                      {new Date(entry.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{entry.actorEmail}</p>
                </article>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {t("Watumiaji")} — {t("Hivi karibuni")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentUsers.map((user) => (
              <article key={user.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-[#091222]/80 p-3">
                <div>
                  <p className="text-sm font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <Badge>{new Date(user.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</Badge>
              </article>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
