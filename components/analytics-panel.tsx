"use client";

import { useEffect, useState } from "react";
import { Activity, BarChart3, CreditCard, FolderOpen, Package, Radar, Share2, Sparkles, Target } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatMoney, formatDate } from "@/lib/utils";

interface AnalyticsData {
  campaignsByStatus: { status: string; count: number }[];
  postsByStatus: { status: string; count: number }[];
  usage: { kind: string; count: number }[];
  counts: { products: number; media: number; competitors: number; socialAccounts: number; activeCampaigns: number };
  billing: { totalPaidTzs: number; recentPayments: { amount: number; currency: string; description: string | null; createdAt: string }[] };
  platformCounts: Record<string, number>;
  activityByDay: { day: string; total: number; published: number }[];
}

const campaignStatusLabels: Record<string, string> = {
  DRAFT: "Rasimu", SCHEDULED: "Imepangwa", ACTIVE: "Inaendelea", PAUSED: "Imesimama", COMPLETED: "Imekamilika", ARCHIVED: "Imehifadhiwa",
};
const postStatusLabels: Record<string, string> = {
  QUEUED: "Zilizopangwa", PROCESSING: "Zinashughulikiwa", PUBLISHED: "Zilizochapishwa", FAILED: "Zilizoshindikana", CANCELLED: "Zilizofutwa",
};
const usageLabels: Record<string, string> = { AI_TEXT: "Maandishi ya AI", AI_IMAGE: "Picha za AI" };
const platformLabels: Record<string, string> = {
  FACEBOOK: "Facebook", INSTAGRAM: "Instagram", TIKTOK: "TikTok", YOUTUBE: "YouTube", LINKEDIN: "LinkedIn", X: "X",
};

export default function AnalyticsPanel({ workspaceId }: { workspaceId: string }) {
  const { t } = useLanguage();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetch(`/api/analytics/overview?workspaceId=${workspaceId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (alive && json) setData(json);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [workspaceId]);

  if (loading) {
    return <p className="text-sm text-slate-500">{t("Inapakia takwimu...")}</p>;
  }
  if (!data) {
    return <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">{t("Takwimu hazipatikani kwa sasa.")}</p>;
  }

  const maxDay = Math.max(1, ...data.activityByDay.map((d) => d.total));
  const platformRows = Object.entries(data.platformCounts).sort((a, b) => b[1] - a[1]);
  const maxPlatform = Math.max(1, ...platformRows.map(([, v]) => v));

  const statCards = [
    { icon: Target, label: t("Kampeni zinazoendelea"), value: data.counts.activeCampaigns, tone: "text-indigo-600 bg-indigo-50" },
    { icon: Share2, label: t("Akaunti za social"), value: data.counts.socialAccounts, tone: "text-sky-600 bg-sky-50" },
    { icon: Package, label: t("Bidhaa"), value: data.counts.products, tone: "text-lime-600 bg-lime-50" },
    { icon: FolderOpen, label: t("Picha kwenye maktaba"), value: data.counts.media, tone: "text-cyan-600 bg-cyan-50" },
    { icon: Radar, label: t("Wadindani"), value: data.counts.competitors, tone: "text-amber-600 bg-amber-50" },
    { icon: CreditCard, label: t("Malipo yaliyofanikiwa"), value: formatMoney(data.billing.totalPaidTzs), tone: "text-emerald-600 bg-emerald-50" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="flex items-center gap-4">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${card.tone}`}>
                <card.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{card.label}</p>
                <p className="text-xl font-extrabold text-slate-900">{card.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4 text-indigo-600" /> {t("Shughuli za siku 14 zilizopita (posts)")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-40 items-end gap-1.5" aria-hidden="true">
            {data.activityByDay.map((day) => (
              <div key={day.day} className="group flex flex-1 flex-col items-center justify-end gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-indigo-500 to-sky-400 transition-all group-hover:from-indigo-600"
                  style={{ height: `${Math.max(6, (day.total / maxDay) * 100)}%` }}
                  title={`${day.day}: ${day.total}`}
                />
                <span className="text-[10px] font-semibold text-slate-400">{day.day}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-indigo-600" /> {t("Kampeni kwa hali")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.campaignsByStatus.length === 0 ? (
              <p className="text-sm text-slate-500">{t("Hakuna kampeni bado.")}</p>
            ) : (
              data.campaignsByStatus.map((row) => (
                <div key={row.status} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-2.5">
                  <span className="text-sm font-semibold text-slate-700">{t(campaignStatusLabels[row.status] ?? row.status)}</span>
                  <Badge variant="info">{row.count}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Share2 className="h-4 w-4 text-indigo-600" /> {t("Machapisho kwa hali")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.postsByStatus.length === 0 ? (
              <p className="text-sm text-slate-500">{t("Hakuna machapisho bado.")}</p>
            ) : (
              data.postsByStatus.map((row) => (
                <div key={row.status} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-2.5">
                  <span className="text-sm font-semibold text-slate-700">{t(postStatusLabels[row.status] ?? row.status)}</span>
                  <Badge variant={row.status === "PUBLISHED" ? "success" : row.status === "FAILED" ? "danger" : "info"}>{row.count}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-indigo-600" /> {t("Matumizi ya AI (mwezi huu)")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.usage.length === 0 ? (
              <p className="text-sm text-slate-500">{t("Bado hakuna matumizi ya AI mwezi huu.")}</p>
            ) : (
              data.usage.map((row) => (
                <div key={row.kind} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-2.5">
                  <span className="text-sm font-semibold text-slate-700">{t(usageLabels[row.kind] ?? row.kind)}</span>
                  <Badge variant="lime">{row.count}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4 w-4 text-indigo-600" /> {t("Majukwaa ya kampeni")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {platformRows.length === 0 ? (
              <p className="text-sm text-slate-500">{t("Hakuna kampeni zenye majukwaa bado.")}</p>
            ) : (
              platformRows.map(([platform, count]) => (
                <div key={platform}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-700">{t(platformLabels[platform] ?? platform)}</span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${(count / maxPlatform) * 100}%` }} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("Malipo ya hivi karibuni")}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.billing.recentPayments.length === 0 ? (
            <p className="text-sm text-slate-500">{t("Hakuna malipo bado.")}</p>
          ) : (
            <div className="space-y-2">
              {data.billing.recentPayments.map((payment, index) => (
                <div key={index} className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-2.5">
                  <span className="text-sm text-slate-700">{payment.description || t("Malipo ya huduma")}</span>
                  <span className="text-sm font-bold text-emerald-700">
                    {formatMoney(payment.amount, payment.currency)} · {formatDate(payment.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="rounded-lg bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800 ring-1 ring-sky-100">
        {t("Takwimu hizi zinatokana na data ya ADVORA yenyewe (kampeni, machapisho, matumizi ya AI, malipo). Vipimo vya majukwaa ya nje (impressions, clicks, ROAS) vitaonekana baada ya kuunganisha akaunti rasmi za matangazo.")}
      </p>
    </div>
  );
}
