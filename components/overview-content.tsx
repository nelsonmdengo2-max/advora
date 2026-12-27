"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  Bot,
  Building2,
  CalendarClock,
  Check,
  CreditCard,
  FolderOpen,
  Globe,
  ImagePlus,
  Images,
  Megaphone,
  Package,
  Radar,
  Rocket,
  Settings,
  Sparkles,
  TrendingUp,
  Workflow,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/utils";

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
  counts: { products: number; campaigns: number; social: number; ads: number };
  usage: { aiText: { used: number; limit: number }; aiImage: { used: number; limit: number } };
  notifications: { id: string; title: string; createdAt: string; readAt: string | null }[];
  recentCampaigns: { id: string; name: string; status: string; createdAt: string }[];
  recentProducts: { id: string; name: string; price: string | null; currency: string; available: boolean }[];
}

const CAMPAIGN_STATUS: Record<string, { label: string; chip: string }> = {
  DRAFT: { label: "Rasimu", chip: "bg-slate-400/15 text-slate-300 ring-slate-400/25" },
  PENDING_APPROVAL: { label: "Inasubiri idhini", chip: "bg-amber-400/15 text-amber-300 ring-amber-400/25" },
  APPROVED: { label: "Imeidhinishwa", chip: "bg-cyan-400/15 text-cyan-300 ring-cyan-400/25" },
  REJECTED: { label: "Imekataliwa", chip: "bg-red-400/15 text-red-300 ring-red-400/25" },
  SCHEDULED: { label: "Imepangwa", chip: "bg-indigo-400/15 text-indigo-300 ring-indigo-400/25" },
  ACTIVE: { label: "Inaendelea", chip: "bg-lime-400/15 text-lime-300 ring-lime-400/25" },
  PAUSED: { label: "Imesimama", chip: "bg-orange-400/15 text-orange-300 ring-orange-400/25" },
  COMPLETED: { label: "Imekamilika", chip: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/25" },
  ARCHIVED: { label: "Imehifadhiwa", chip: "bg-slate-400/15 text-slate-400 ring-slate-400/20" },
};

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
          className={
            percent >= 100
              ? "h-full rounded-full bg-red-400"
              : percent >= 80
                ? "h-full rounded-full bg-amber-300"
                : "h-full rounded-full bg-gradient-to-r from-cyan-300 to-blue-300"
          }
          style={{ width: `${unlimited ? 100 : Math.max(2, percent)}%` }}
        />
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
  chip,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;
  label: string;
  value: string | number;
  href: string;
  chip: string;
}) {
  const { t } = useLanguage();
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.04] p-5 transition hover:-translate-y-0.5 hover:border-cyan-300/30 hover:bg-white/[.06]"
    >
      <div className="flex items-start justify-between">
        <span className={cn("grid h-10 w-10 place-items-center rounded-xl ring-1", chip)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <ArrowUpRight className="h-4 w-4 text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-200" aria-hidden="true" />
      </div>
      <p className="mt-4 text-3xl font-extrabold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-400 group-hover:text-slate-300">{t(label)}</p>
    </Link>
  );
}

export function OverviewContent({
  userName,
  workspaceName,
  plan,
  counts,
  usage,
  notifications,
  recentCampaigns,
  recentProducts,
}: OverviewStatsProps) {
  const { t, locale } = useLanguage();

  const quickActions = [
    { href: "/dashboard/ads", label: "Tengeneza tangazo", icon: Sparkles, chip: "bg-indigo-400/15 text-indigo-300 ring-indigo-400/25" },
    { href: "/dashboard/images", label: "Tengeneza picha", icon: ImagePlus, chip: "bg-cyan-400/15 text-cyan-300 ring-cyan-400/25" },
    { href: "/dashboard/products", label: "Ongeza bidhaa", icon: Package, chip: "bg-lime-400/15 text-lime-300 ring-lime-400/25" },
    { href: "/dashboard/campaigns", label: "Unda kampeni", icon: Megaphone, chip: "bg-amber-400/15 text-amber-300 ring-amber-400/25" },
    { href: "/dashboard/social", label: "Panga machapisho", icon: CalendarClock, chip: "bg-fuchsia-400/15 text-fuchsia-300 ring-fuchsia-400/25" },
    { href: "/dashboard/intelligence", label: "Fuatilia washindani", icon: Radar, chip: "bg-rose-400/15 text-rose-300 ring-rose-400/25" },
  ];

  const checklist = [
    { label: "Unda workspace yako", done: Boolean(workspaceName), href: "/dashboard/settings" },
    { label: "Ongeza bidhaa yako ya kwanza", done: counts.products > 0, href: "/dashboard/products" },
    { label: "Tengeneza tangazo lako la kwanza kwa AI", done: counts.ads > 0, href: "/dashboard/ads" },
    { label: "Anzisha kampeni yako ya kwanza", done: counts.campaigns > 0, href: "/dashboard/campaigns" },
    { label: "Unganisha mtandao wa kijamii", done: counts.social > 0, href: "/dashboard/social" },
  ];
  const doneSteps = checklist.filter((step) => step.done).length;

  const dateFormatter = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "sw-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const shortDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "sw-KE", { day: "numeric", month: "short" }).format(new Date(iso));

  return (
    <div className="space-y-6">
      {/* Welcome hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#12244A] via-[#0E1B33] to-[#0B1526] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="advora-blob pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br from-cyan-400/20 via-lime-300/10 to-transparent blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.06] px-3.5 py-1.5 text-[10px] font-extrabold tracking-[.18em] text-[#A9E9FF]">
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" /> {t("Muhtasari wa dashibodi").toUpperCase()}
            </p>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t("Karibu tena")}, <span className="advora-grad-text">{userName}</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">{t("Simamia masoko ya biashara yako sehemu moja.")}</p>
            <p className="mt-3 text-xs font-semibold text-slate-500">
              {workspaceName ? (
                <>
                  {workspaceName} · {dateFormatter.format(new Date())}
                </>
              ) : null}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {plan && (
              <Link
                href="/dashboard/billing"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.05] px-4 py-2.5 text-sm font-semibold text-cyan-100 transition hover:bg-white/10"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                {t("Mpango wako")}: <span className="font-extrabold">{plan}</span>
              </Link>
            )}
            <Link href="/dashboard/ads">
              <Button className="rounded-xl bg-gradient-to-r from-[#B6F36A] to-[#8BDDFB] font-extrabold text-[#101B25] shadow-lg shadow-lime-300/10 hover:opacity-90">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> {t("Tengeneza tangazo kwa AI")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Bidhaa" value={counts.products} href="/dashboard/products" chip="bg-lime-400/15 text-lime-300 ring-lime-400/25" />
        <StatCard icon={Megaphone} label="Kampeni" value={counts.campaigns} href="/dashboard/campaigns" chip="bg-amber-400/15 text-amber-300 ring-amber-400/25" />
        <StatCard icon={Globe} label="Mitandao iliyounganishwa" value={counts.social} href="/dashboard/social" chip="bg-cyan-400/15 text-cyan-300 ring-cyan-400/25" />
        <StatCard icon={Sparkles} label="Tangazo la AI" value={counts.ads} href="/dashboard/library" chip="bg-indigo-400/15 text-indigo-300 ring-indigo-400/25" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Getting started checklist */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#B6F36A]" /> {t("Anza haraka")}
              </CardTitle>
              <span className="text-xs font-bold text-slate-400">
                {doneSteps} / {checklist.length} {t("zimetekelezwa")}
              </span>
            </CardHeader>
            <CardContent>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B6F36A] to-[#8BDDFB] transition-all duration-500"
                  style={{ width: `${Math.max(4, (doneSteps / checklist.length) * 100)}%` }}
                />
              </div>
              <ul className="mt-4 space-y-2">
                {checklist.map((step) => (
                  <li key={step.label}>
                    <Link
                      href={step.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm font-semibold transition",
                        step.done
                          ? "border-lime-300/20 bg-lime-300/[.06] text-slate-200"
                          : "border-white/10 bg-white/[.03] text-slate-400 hover:border-cyan-300/25 hover:bg-white/[.06] hover:text-white"
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-6 w-6 shrink-0 place-items-center rounded-full ring-1",
                          step.done ? "bg-[#B6F36A] text-[#101B25] ring-[#B6F36A]" : "bg-white/[.05] text-slate-500 ring-white/15"
                        )}
                      >
                        {step.done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <span className="text-[10px] font-extrabold">{checklist.indexOf(step) + 1}</span>}
                      </span>
                      <span className="flex-1">{t(step.label)}</span>
                      {step.done ? (
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#C7F98D]">{t("Imekamilika")}</span>
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-slate-600" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card>
            <CardHeader>
              <CardTitle>{t("Vitendo vya haraka")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {quickActions.map((action) => (
                  <a
                    key={action.href + action.label}
                    href={action.href}
                    className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#091222]/80 p-4 transition hover:border-cyan-300/30 hover:bg-white/[.05]"
                  >
                    <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg ring-1 transition group-hover:scale-110", action.chip)}>
                      <action.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold text-slate-200 group-hover:text-white">{t(action.label)}</span>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent campaigns + products */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>{t("Kampeni za hivi karibuni")}</CardTitle>
                <Link href="/dashboard/campaigns" className="text-xs font-bold text-cyan-200 hover:text-white">
                  {t("Ona zote")} →
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentCampaigns.length === 0 ? (
                  <p className="text-sm text-slate-500">{t("Hakuna kampeni bado. Unda kampeni yako ya kwanza.")}</p>
                ) : (
                  recentCampaigns.map((campaign) => {
                    const status = CAMPAIGN_STATUS[campaign.status] ?? CAMPAIGN_STATUS.DRAFT;
                    return (
                      <Link
                        key={campaign.id}
                        href="/dashboard/campaigns"
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-[#091222]/80 px-3.5 py-3 transition hover:border-cyan-300/25 hover:bg-white/[.05]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-200">{campaign.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{shortDate(campaign.createdAt)}</p>
                        </div>
                        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ring-1", status.chip)}>
                          {t(status.label)}
                        </span>
                      </Link>
                    );
                  })
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>{t("Bidhaa za hivi karibuni")}</CardTitle>
                <Link href="/dashboard/products" className="text-xs font-bold text-cyan-200 hover:text-white">
                  {t("Ona zote")} →
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentProducts.length === 0 ? (
                  <p className="text-sm text-slate-500">{t("Hakuna bidhaa bado. Ongeza bidhaa yako ya kwanza.")}</p>
                ) : (
                  recentProducts.map((product) => (
                    <Link
                      key={product.id}
                      href="/dashboard/products"
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-[#091222]/80 px-3.5 py-3 transition hover:border-cyan-300/25 hover:bg-white/[.05]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-200">{product.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {product.price ? `${product.currency} ${Number(product.price).toLocaleString()}` : "—"}
                        </p>
                      </div>
                      {product.available ? (
                        <Badge variant="success">{t("Inaendelea")}</Badge>
                      ) : (
                        <Badge variant="default">{t("Rasimu")}</Badge>
                      )}
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          {/* AI usage */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#A9E9FF]" /> {t("Matumizi ya AI mwezi huu")}
              </CardTitle>
              <Link href="/dashboard/billing" className="text-xs font-bold text-cyan-200 hover:text-white">
                {t("Boresha mpango")} →
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              <UsageBar used={usage.aiText.used} limit={usage.aiText.limit} label={t("Tangazo kwa AI")} />
              <UsageBar used={usage.aiImage.used} limit={usage.aiImage.limit} label={t("Picha kwa AI")} />
              <div className="rounded-xl border border-white/10 bg-[#091222]/80 p-4">
                <p className="text-xs font-semibold text-slate-400">{t("Zana za AI")}</p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    { icon: Sparkles, label: "Tangazo la AI", href: "/dashboard/ads" },
                    { icon: ImagePlus, label: "Tengeneza picha", href: "/dashboard/images" },
                    { icon: Bot, label: "ADVORA Agent", href: "/dashboard/agent" },
                  ].map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="rounded-lg border border-white/10 bg-white/[.03] p-3 transition hover:border-cyan-300/30 hover:bg-white/[.06]"
                    >
                      <tool.icon className="mx-auto h-4.5 w-4.5 text-cyan-200" aria-hidden="true" />
                      <p className="mt-2 text-[10px] font-bold leading-tight text-slate-400">{t(tool.label)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-cyan-200" /> {t("Taarifa")}
              </CardTitle>
              <Link href="/dashboard/notifications" className="text-xs font-bold text-cyan-200 hover:text-white">
                {t("Ona zote")} →
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500">{t("Hakuna taarifa bado.")}</p>
              ) : (
                notifications.map((item) => (
                  <article
                    key={item.id}
                    className={cn(
                      "rounded-xl border border-white/[.07] bg-[#091222]/80 p-3.5 text-sm",
                      item.readAt ? "" : "border-cyan-300/20 bg-cyan-300/[.04]"
                    )}
                  >
                    <p className="font-semibold text-slate-200">{item.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{shortDate(item.createdAt)}</p>
                  </article>
                ))
              )}
            </CardContent>
          </Card>

          {/* Workspace tools shortcuts */}
          <Card>
            <CardHeader>
              <CardTitle>{t("Simamia")}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {[
                { href: "/dashboard/brand", label: "Kituo cha brendi", icon: Building2 },
                { href: "/dashboard/library", label: "Maktaba ya maudhui", icon: FolderOpen },
                { href: "/dashboard/media", label: "Maktaba ya picha", icon: Images },
                { href: "/dashboard/automation", label: "Automation", icon: Workflow },
                { href: "/dashboard/analytics", label: "Uchambuzi", icon: TrendingUp },
                { href: "/dashboard/settings", label: "Mipangilio", icon: Settings },
              ].map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#091222]/80 px-3.5 py-3 text-xs font-bold text-slate-300 transition hover:border-cyan-300/25 hover:bg-white/[.05] hover:text-white"
                >
                  <tool.icon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="truncate">{t(tool.label)}</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
