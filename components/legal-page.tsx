"use client";

import Link from "next/link";
import { ArrowLeft, LifeBuoy, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";
import { Reveal } from "@/components/reveal";
import { WhatsAppFloat } from "@/components/whatsapp-float";

interface LegalPageProps {
  titleKey: string;
  introKey: string;
  sectionKeys: string[];
}

/** Shared layout for Terms / Privacy / Cookie pages (bilingual via language switcher). */
export function LegalPage({ titleKey, introKey, sectionKeys }: LegalPageProps) {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#F5F8FD] text-[#0B1526]">
      {/* Ambient light background */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <div className="advora-blob absolute -right-44 -top-52 h-[30rem] w-[30rem] rounded-full bg-gradient-to-br from-indigo-200/55 via-sky-200/45 to-transparent blur-[110px]" />
        <div className="advora-blob-slow absolute -left-52 top-[24rem] h-[26rem] w-[26rem] rounded-full bg-gradient-to-tr from-lime-200/50 to-transparent blur-[110px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Brand />
          <div className="flex items-center gap-3">
            <LanguageSwitcher tone="light" />
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Reveal>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600">
            <ArrowLeft className="h-4 w-4" /> {t("Nyumbani")}
          </Link>
          <div className="mt-6 flex items-start gap-4">
            <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-200 sm:grid">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{t(titleKey)}</h1>
              <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
                {t("Imesasishwa")}: {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>
          <p className="mt-7 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 text-sm leading-7 text-slate-700">{t(introKey)}</p>
        </Reveal>

        <div className="mt-6 space-y-4">
          {sectionKeys.map((key, index) => (
            <Reveal key={key} delay={index * 40}>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md hover:shadow-slate-200 sm:p-6">
                <p className="text-sm leading-7 text-slate-700">{t(key)}</p>
              </section>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <div className="flex flex-col items-start gap-4 rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime-100 text-lime-700 ring-1 ring-lime-200">
                <LifeBuoy className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-sm font-semibold text-slate-700">
                {t("Wasiliana nasi")}:{" "}
                <a href="tel:+255768799110" className="font-extrabold text-indigo-700 hover:text-indigo-900">
                  0768799110
                </a>
              </p>
            </div>
            <a href="https://wa.me/255768799110" target="_blank" rel="noreferrer" className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 shadow-sm transition hover:bg-slate-50">
              WhatsApp →
            </a>
          </div>
        </Reveal>
      </article>

      <WhatsAppFloat />
    </main>
  );
}
