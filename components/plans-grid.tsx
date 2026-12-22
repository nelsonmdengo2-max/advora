"use client";

import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { cn } from "@/lib/utils";
import type { PlanTier } from "@prisma/client";

interface PlansGridProps {
  currentPlan?: string | null;
  onSelect?: (tier: PlanTier) => void;
  loadingTier?: PlanTier | null;
  /** "light" for public bright pages, "dark" (default) for the dashboard. */
  tone?: "light" | "dark";
}

/** Shared pricing grid: 6-tier ladder (FREE → ENTERPRISE), USD per blueprint. */
export function PlansGrid({ currentPlan, onSelect, loadingTier, tone = "dark" }: PlansGridProps) {
  const { t } = useLanguage();
  const light = tone === "light";

  const cardFor = (highlight: boolean) =>
    light
      ? highlight
        ? "border-indigo-200 bg-gradient-to-b from-indigo-50/80 to-white shadow-xl shadow-indigo-100"
        : "border-slate-200 bg-white shadow-sm"
      : highlight
        ? "border-[#B6F36A]/40 bg-gradient-to-b from-[#14213a] to-[#101827] shadow-xl shadow-lime-300/5"
        : "border-white/10 bg-[#101827]/90";

  const titleStyles = light ? "text-slate-900" : "text-white";
  const priceStyles = light ? "text-slate-900" : "text-white";
  const perStyles = light ? "text-slate-500" : "text-slate-400";
  const featureStyles = light ? "text-slate-600" : "text-slate-300";
  const checkStyles = light ? "text-[#65A30D]" : "text-[#B6F36A]";
  const secondaryButton = light ? "border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50" : undefined;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {PLAN_ORDER.map((tier) => {
        const plan = PLANS[tier];
        const isCurrent = currentPlan === tier;
        const highlight = tier === "GROWTH";
        const enterprise = tier === "ENTERPRISE";
        const cardStyles = cardFor(highlight);
        return (
          <article
            key={tier}
            className={cn(
              "relative flex flex-col rounded-2xl border p-6",
              cardStyles
            )}
          >
            {highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge variant="lime" className={light ? "border-transparent bg-[#65A30D] text-white shadow-md" : undefined}>
                  <Sparkles className="h-3 w-3" /> {t("POPULAR")}
                </Badge>
              </span>
            )}
            <div className="flex items-center justify-between">
              <h3 className={cn("text-lg font-extrabold tracking-wide", titleStyles)}>{tier}</h3>
              {isCurrent && <Badge variant={light ? "info" : "success"}>{t("Inatumika sasa")}</Badge>}
            </div>
            <p className="mt-3">
              {plan.priceUsd === null ? (
                <span className={cn("text-2xl font-extrabold", priceStyles)}>{t("Bei maalum")}</span>
              ) : plan.priceUsd === 0 ? (
                <span className={cn("text-3xl font-extrabold", priceStyles)}>{t("Bila malipo")}</span>
              ) : (
                <>
                  <span className={cn("text-3xl font-extrabold", priceStyles)}>${plan.priceUsd}</span>
                  <span className={cn("ml-1 text-xs", perStyles)}> / {t("Kila mwezi")}</span>
                </>
              )}
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {plan.features.map((feature) => (
                <li key={feature.key} className={cn("flex items-start gap-2 text-sm leading-6", featureStyles)}>
                  <Check className={cn("mt-1 h-4 w-4 shrink-0", checkStyles)} aria-hidden="true" />
                  <span>{t(feature.key)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {isCurrent ? (
                <Button variant="secondary" className={secondaryButton ? cn("w-full", secondaryButton) : "w-full"} disabled>
                  {t("Mpango huu ndio unaotumika")}
                </Button>
              ) : enterprise && !onSelect ? (
                <Link href="/contact">
                  <Button variant="secondary" className={secondaryButton ? cn("w-full", secondaryButton) : "w-full"}>
                    {t("Wasiliana nasi")}
                  </Button>
                </Link>
              ) : onSelect ? (
                enterprise ? (
                  <Link href="/contact">
                    <Button variant="secondary" className={secondaryButton ? cn("w-full", secondaryButton) : "w-full"}>
                      {t("Wasiliana nasi")}
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant={highlight ? "primary" : "secondary"}
                    className={highlight ? "w-full" : cn("w-full", secondaryButton)}
                    loading={loadingTier === tier}
                    onClick={() => onSelect(tier)}
                  >
                    {(plan.priceUsd ?? 0) > (currentPlan ? PLANS[currentPlan as PlanTier]?.priceUsd ?? 0 : 0)
                      ? t("Boresha")
                      : t("Chagua mpango huu")}
                  </Button>
                )
              ) : (
                <Link href={`/sign-up?plan=${tier.toLowerCase()}`}>
                  <Button variant={highlight ? "primary" : "secondary"} className={highlight ? "w-full" : cn("w-full", secondaryButton)}>
                    {t("Chagua mpango huu")}
                  </Button>
                </Link>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
