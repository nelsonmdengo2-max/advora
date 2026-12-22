"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Gauge } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-provider";
import { PlansGrid } from "@/components/plans-grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { formatDate, formatMoney } from "@/lib/utils";
import { PLANS } from "@/lib/plans";
import type { PlanTier } from "@prisma/client";

interface PaymentRow {
  id: string;
  amount: string;
  currency: string;
  status: string;
  reference: string;
  description: string | null;
  createdAt: string;
}

interface BillingPanelProps {
  plan: PlanTier;
  subscription: { status: string; provider: string; currentPeriodStart: string; currentPeriodEnd: string | null } | null;
  usage: {
    aiText: { used: number; limit: number };
    aiImage: { used: number; limit: number };
    aiVideo: { used: number; limit: number };
    aiAgent: { used: number; limit: number };
    credits: number;
  };
  counts: { products: number; campaigns: number; brands: number; workflows: number };
  payments: PaymentRow[];
}

function UsageRow({ label, used, limit }: { label: string; used: number; limit: number }) {
  const percent = limit === -1 ? 0 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="tabular-nums font-semibold text-white">
          {used} / {limit === -1 ? "∞" : limit}
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={percent >= 100 ? "h-full rounded-full bg-red-400" : percent >= 80 ? "h-full rounded-full bg-amber-300" : "h-full rounded-full bg-gradient-to-r from-cyan-300 to-blue-300"}
          style={{ width: `${limit === -1 ? 100 : Math.max(2, percent)}%` }}
        />
      </div>
    </div>
  );
}

export default function BillingPanel({ plan, subscription, usage, counts, payments }: BillingPanelProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [pendingTier, setPendingTier] = useState<PlanTier | null>(null);
  const [confirmTier, setConfirmTier] = useState<PlanTier | null>(null);
  const [busyChange, setBusyChange] = useState(false);

  const planConfig = PLANS[plan];

  async function changePlan(tier: PlanTier) {
    setBusyChange(true);
    try {
      const response = await fetch("/api/billing/change-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planTier: tier }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || t("Imeshindikana kufanya mabadiliko."));
      toast.success(t("Mpango umebadilishwa kuwa {plan}.", { plan: tier }));
      setConfirmTier(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Hitilafu imetokea. Jaribu tena."));
    } finally {
      setBusyChange(false);
      setPendingTier(null);
    }
  }

  function onSelectTier(tier: PlanTier) {
    const price = PLANS[tier].priceUsd;
    if (price === null) return; // Enterprise goes through /contact
    setPendingTier(tier);
    const confirmed = window.confirm(
      t("Utabadilishwa kwenda mpango wa {plan} kwa {price} kila mwezi (test mode — hakuna malipo halisi). Endelea?", {
        plan: tier,
        price: `$${price}`,
      })
    );
    if (confirmed) {
      void changePlan(tier);
    } else {
      setPendingTier(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[.2em] text-[#A9E9FF]">{t("Mipango na malipo").toUpperCase()}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("Mpango wako wa sasa")}</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-[#B6F36A]/25 bg-gradient-to-br from-[#14213a] to-[#101827]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[#B6F36A]" /> {plan}
              </CardTitle>
              <Badge variant="lime">{subscription?.status ?? "ACTIVE"}</Badge>
            </div>
            <p className="text-sm text-slate-400">
              {planConfig.priceUsd === null
                ? t("Bei maalum")
                : planConfig.priceUsd === 0
                  ? t("Bila malipo")
                  : `$${planConfig.priceUsd} / ${t("Kila mwezi")}`}
              {subscription?.currentPeriodEnd ? ` · ${t("Kumaliza:")} ${formatDate(subscription.currentPeriodEnd)}` : ""}
            </p>
            <p className="text-xs text-slate-500">{t("Njia ya malipo ya MVP ni ya majaribio. Uunganishaji wa Stripe/Flutterwave unaandaliwa kwa awamu inayofuata.")}</p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="h-5 w-5 text-cyan-200" /> {t("Matumizi ya mwezi huu")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <UsageRow label={t("Tengeneza matangazo kwa AI")} used={usage.aiText.used} limit={usage.aiText.limit} />
            <UsageRow label={t("Picha kwa AI")} used={usage.aiImage.used} limit={usage.aiImage.limit} />
            <UsageRow label={t("Video scripts kwa AI")} used={usage.aiVideo.used} limit={usage.aiVideo.limit} />
            <UsageRow label={t("Agent tool-calls")} used={usage.aiAgent.used} limit={usage.aiAgent.limit} />
            <div className="flex items-center justify-between rounded-xl border border-[#B6F36A]/25 bg-[#B6F36A]/[.06] px-4 py-3">
              <span className="text-sm font-semibold text-[#C7F98D]">{t("AI credits zilizotumika mwezi huu")}</span>
              <span className="text-lg font-extrabold tabular-nums text-white">{usage.credits}</span>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-400">
              <span>
                {t("Bidhaa")}: <span className="font-bold text-white">{counts.products}</span> / {planConfig.limits.products === -1 ? "∞" : planConfig.limits.products}
              </span>
              <span>
                {t("Kampeni")}: <span className="font-bold text-white">{counts.campaigns}</span> / {planConfig.limits.campaigns === -1 ? "∞" : planConfig.limits.campaigns}
              </span>
              <span>
                {t("Brendi")}: <span className="font-bold text-white">{counts.brands}</span> / {planConfig.limits.brands === -1 ? "∞" : planConfig.limits.brands}
              </span>
              <span>
                {t("Automation")}: <span className="font-bold text-white">{counts.workflows}</span> / {planConfig.limits.workspaces === -1 ? "∞" : planConfig.limits.workspaces}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold">{t("Mipango ya bei")}</h2>
        <PlansGrid currentPlan={plan} onSelect={onSelectTier} loadingTier={pendingTier} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("Historia ya malipo")}</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">{t("Hakuna malipo bado.")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="pb-2 pr-4">{t("Muda")}</th>
                    <th className="pb-2 pr-4">{t("Maelezo")}</th>
                    <th className="pb-2 pr-4">{t("Kiasi")}</th>
                    <th className="pb-2 pr-4">{t("Hali")}</th>
                    <th className="pb-2">{t("Kumbukumbu")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[.06]">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="text-slate-300">
                      <td className="py-3 pr-4">{formatDate(payment.createdAt)}</td>
                      <td className="py-3 pr-4">{payment.description || "—"}</td>
                      <td className="py-3 pr-4 font-semibold text-white">{formatMoney(payment.amount, payment.currency)}</td>
                      <td className="py-3 pr-4">
                        <Badge variant="success">{t("Imefanikiwa")}</Badge>
                      </td>
                      <td className="py-3 font-mono text-xs text-slate-500">{payment.reference}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={confirmTier !== null} onClose={() => setConfirmTier(null)} title={t("Thibitisha mabadiliko ya mpango")}>
        <p className="text-sm leading-7 text-slate-300">
          {t("Utabadilishwa kwenda mpango wa {plan} kwa {price} kila mwezi (test mode — hakuna malipo halisi). Endelea?", {
            plan: confirmTier ?? "",
            price: confirmTier && PLANS[confirmTier].priceUsd !== null ? `$${PLANS[confirmTier].priceUsd}` : t("Bei maalum"),
          })}
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmTier(null)}>
            {t("Futa")}
          </Button>
          <Button className="flex-1" loading={busyChange} onClick={() => confirmTier && changePlan(confirmTier)}>
            {t("Thibitisha")}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
