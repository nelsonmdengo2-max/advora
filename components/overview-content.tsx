"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Bell, Building2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/field";

/** Shown when the account has no workspace yet. */
export function WorkspaceCreateForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kuhifadhi."));
      toast.success(t("Mabadiliko yamehifadhiwa."));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-8 max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-[#B6F36A]" /> {t("Karibu ADVORA — tengeneza workspace yako")}
        </CardTitle>
        <p className="text-sm leading-6 text-slate-400">
          {t("Akaunti yako imetengenezwa. Weka jina la biashara au timu yako ili tuanze.")}
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <Input
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("Jina la biashara")}
            className="min-w-0 flex-1"
          />
          <Button type="submit" loading={busy}>
            {busy ? t("Inatengeneza…") : t("Unda workspace")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

interface OverviewStatsProps {
  userName: string;
  workspaceName: string | null;
  plan: string | null;
  counts: { products: number; campaigns: number; social: number };
  usage: { aiText: { used: number; limit: number }; aiImage: { used: number; limit: number } };
  notifications: { id: string; title: string; createdAt: string; readAt: string | null }[];
}

function UsageBar({ used, limit, label }: { used: number; limit: number; label: string }) {
  const unlimited = limit === -1;
  const percent = unlimited ? 0 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{label}</span>
        <span className="tabular-nums font-semibold text-slate-300">
          {used} / {unlimited ? "∞" : limit}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={percent >= 100 ? "h-full rounded-full bg-red-400" : percent >= 80 ? "h-full rounded-full bg-amber-300" : "h-full rounded-full bg-gradient-to-r from-cyan-300 to-blue-300"}
          style={{ width: `${unlimited ? 100 : Math.max(2, percent)}%` }}
        />
      </div>
    </div>
  );
}

export function OverviewContent({ userName, workspaceName, plan, counts, usage, notifications }: OverviewStatsProps) {
  const { t } = useLanguage();

  const quickActions = [
    { href: "/dashboard/ads", label: "Tengeneza tangazo", icon: Sparkles },
    { href: "/dashboard/images", label: "Tengeneza picha", icon: Sparkles },
    { href: "/dashboard/products", label: "Ongeza bidhaa", icon: Building2 },
    { href: "/dashboard/campaigns", label: "Unda kampeni", icon: ArrowUpRight },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("Muhtasari wa dashibodi").toUpperCase()}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {t("Karibu tena")}, {userName}
          </h1>
          <p className="mt-2 text-sm text-slate-400">{t("Simamia masoko ya biashara yako sehemu moja.")}</p>
        </div>
        {plan && (
          <a href="/dashboard/billing" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-white/10">
            {t("Mpango wako")}: {plan} · {t("Boresha mpango")}
          </a>
        )}
      </div>

      {workspaceName && (
        <Card className="bg-gradient-to-br from-[#14213a] to-[#101827]">
          <CardHeader>
            <p className="text-xs font-bold tracking-wider text-[#A9E9FF]">{t("Workspace yako").toUpperCase()}</p>
            <CardTitle className="text-2xl">{workspaceName}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: t("Bidhaa"), value: counts.products },
                { label: t("Kampeni"), value: counts.campaigns },
                { label: t("Mitandao iliyounganishwa"), value: counts.social },
                null,
              ].map((item, index) =>
                item ? (
                  <article key={index} className="rounded-xl border border-white/10 bg-[#091222]/80 p-5">
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <p className="mt-2 text-3xl font-bold tabular-nums text-[#A9E9FF]">{item.value}</p>
                  </article>
                ) : (
                  <article key="ai" className="rounded-xl border border-white/10 bg-[#091222]/80 p-5">
                    <UsageBar used={usage.aiText.used} limit={usage.aiText.limit} label={t("Tangazo kwa AI")} />
                    <div className="mt-3">
                      <UsageBar used={usage.aiImage.used} limit={usage.aiImage.limit} label={t("Picha kwa AI")} />
                    </div>
                  </article>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {workspaceName && (
        <Card>
          <CardHeader>
            <CardTitle>{t("Vitendo vya haraka")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {quickActions.map((action) => (
                <a
                  key={action.href + action.label}
                  href={action.href}
                  className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#091222]/80 p-4 transition hover:border-cyan-300/30 hover:bg-white/[.05]"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-cyan-300/10 text-cyan-200">
                    <action.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-slate-200 group-hover:text-white">{t(action.label)}</span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-cyan-200" /> {t("Taarifa")}
          </CardTitle>
          <a href="/dashboard/notifications" className="text-sm font-semibold text-cyan-200 hover:text-white">
            {t("Taarifa")} →
          </a>
        </CardHeader>
        <CardContent className="space-y-2">
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">{t("Hakuna taarifa bado.")}</p>
          ) : (
            notifications.map((item) => (
              <article
                key={item.id}
                className={`rounded-xl border border-white/[.07] bg-[#091222]/80 p-3.5 text-sm ${item.readAt ? "" : "border-cyan-300/20 bg-cyan-300/[.04]"}`}
              >
                <p className="font-semibold text-slate-200">{item.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(item.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </p>
              </article>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
