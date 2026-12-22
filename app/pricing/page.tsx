"use client";

import { ChevronDown } from "lucide-react";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { PlansGrid } from "@/components/plans-grid";
import { useLanguage } from "@/components/language-provider";
import { Reveal } from "@/components/reveal";
import { WhatsAppFloat } from "@/components/whatsapp-float";

const billingFaqs = [
  { q: "Je, naweza kubadilisha mpango baadaye?", a: "Ndiyo. Unaweza kupandisha au kupunguza mpango wakati wowote kutoka kwenye dashibodi yako, na mabadiliko hutekelezwa mara moja." },
  { q: "Je, malipo yanaendeleaje?", a: "Kwa awamu hii ya MVP, malipo yanaendesha kwa hali ya majaribio. Uunganishaji wa malipo halisi (kadi na mobile money) unaandaliwa kwa awamu inayofuata." },
  { q: "Je, kuna mkataba wa muda mrefu?", a: "Hapana. Mipango yote ni ya kila mwezi na unaweza kusimamisha wakati wowote." },
  { q: "Je, nini kinatokea nikizidi ukomo wa mpango wangu?", a: "Mfumo utakuambia ukomo umefika na utakuongoza jinsi ya kupandisha mpango au kusubiri mwezi mpya." },
];

export default function PricingPage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#F5F8FD] text-[#0B1526]">
      {/* Ambient light background */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <div className="advora-blob absolute -right-40 -top-48 h-[30rem] w-[30rem] rounded-full bg-gradient-to-br from-indigo-200/55 via-sky-200/45 to-transparent blur-[110px]" />
        <div className="advora-blob-slow absolute -left-48 top-[28rem] h-[26rem] w-[26rem] rounded-full bg-gradient-to-tr from-lime-200/50 to-transparent blur-[110px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-10">
          <Brand />
          <div className="flex items-center gap-3">
            <LanguageSwitcher tone="light" />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-indigo-600">PRICING</p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">{t("Mipango ya bei")}</h1>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              {t("Chagua mpango unaofaa hatua ya biashara yako. Unaweza kubadilisha wakati wowote.")}
            </p>
          </div>
        </Reveal>

        <div className="mt-12">
          <PlansGrid tone="light" />
        </div>
        <p className="mt-6 text-center text-xs font-medium text-slate-500">
          {t("Kwa MVP hii, malipo ni katika hali ya majaribio (test mode) — hakuna malipo halisi yanayofanyika.")}
        </p>

        <Reveal className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t("Maswali kuhusu malipo na mipango")}
          </h2>
        </Reveal>
        <div className="mt-6 space-y-3">
          {billingFaqs.map((item, index) => (
            <Reveal key={item.q} delay={index * 60}>
              <details className="group rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition open:border-indigo-200 open:shadow-md open:shadow-indigo-100/60">
                <summary className="flex items-center justify-between gap-4 font-bold text-slate-900">
                  {t(item.q)}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 transition group-open:rotate-180 group-open:bg-indigo-50">
                    <ChevronDown className="h-4 w-4 text-slate-500 group-open:text-indigo-600" aria-hidden="true" />
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">{t(item.a)}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      <WhatsAppFloat />
    </main>
  );
}
