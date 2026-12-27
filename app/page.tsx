"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  ChevronDown,
  ImagePlus,
  Languages,
  Package,
  Share2,
  Sparkles,
  Zap,
} from "lucide-react";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { PlansGrid } from "@/components/plans-grid";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { Reveal } from "@/components/reveal";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  PinterestIcon,
  TikTokIcon,
  YouTubeIcon,
} from "@/components/platform-icons";

const steps = [
  { n: "01", title: "Weka bidhaa yako", desc: "Eleza bidhaa, faida, walengwa na ofa yako.", icon: Package, chip: "bg-indigo-50 text-indigo-600 ring-indigo-100" },
  {
    n: "02",
    title: "Tengeneza kwa AI",
    desc: "Chagua jukwaa, lugha na mtindo. Pata kichwa, caption, wito wa hatua na hashtags.",
    icon: Sparkles,
    chip: "bg-cyan-50 text-cyan-600 ring-cyan-100",
  },
  { n: "03", title: "Panga kampeni", desc: "Hifadhi bidhaa na kampeni kwenye workspace ili kazi zako ziwe na mpangilio.", icon: CalendarCheck, chip: "bg-lime-50 text-lime-600 ring-lime-100" },
];

const platformAds = [
  {
    name: "Facebook Ads",
    desc: "Kampeni za Feed, Stories, Reels na carousel.",
    icon: FacebookIcon,
    chip: "bg-[#1877F2]/10 text-[#1877F2] ring-[#1877F2]/20",
    ring: "hover:border-[#1877F2]/50 hover:shadow-[#1877F2]/15",
    glow: "from-[#1877F2]/25",
    formats: ["Feed", "Stories", "Reels", "Carousel"],
  },
  {
    name: "Instagram Ads",
    desc: "Maudhui ya Stories, Reels, carousel na feed.",
    icon: InstagramIcon,
    chip: "bg-[#E1306C]/10 text-[#E1306C] ring-[#E1306C]/20",
    ring: "hover:border-[#E1306C]/50 hover:shadow-[#E1306C]/15",
    glow: "from-[#E1306C]/25",
    formats: ["Stories", "Reels", "Carousel", "Feed"],
  },
  {
    name: "TikTok Ads",
    desc: "Video fupi, wima na matangazo ya kiasili.",
    icon: TikTokIcon,
    chip: "bg-slate-900/[.07] text-slate-900 ring-slate-900/15",
    ring: "hover:border-slate-900/50 hover:shadow-slate-900/15",
    glow: "from-[#25F4EE]/30",
    formats: ["In-Feed", "Spark Ads", "TopView"],
  },
  {
    name: "YouTube Ads",
    desc: "Kampeni za video, Shorts na maudhui ya in-stream.",
    icon: YouTubeIcon,
    chip: "bg-[#FF0000]/10 text-[#FF0000] ring-[#FF0000]/20",
    ring: "hover:border-[#FF0000]/50 hover:shadow-[#FF0000]/15",
    glow: "from-[#FF0000]/25",
    formats: ["In-stream", "Shorts", "Bumper"],
  },
  {
    name: "LinkedIn Ads",
    desc: "Kampeni za B2B, sponsored content na lead ads.",
    icon: LinkedInIcon,
    chip: "bg-[#0A66C2]/10 text-[#0A66C2] ring-[#0A66C2]/20",
    ring: "hover:border-[#0A66C2]/50 hover:shadow-[#0A66C2]/15",
    glow: "from-[#0A66C2]/25",
    formats: ["Sponsored", "Lead ads", "Text ads"],
  },
  {
    name: "Pinterest Ads",
    desc: "Promoted pins na kampeni za utafutaji wa kuona.",
    icon: PinterestIcon,
    chip: "bg-[#E60023]/10 text-[#E60023] ring-[#E60023]/20",
    ring: "hover:border-[#E60023]/50 hover:shadow-[#E60023]/15",
    glow: "from-[#E60023]/25",
    formats: ["Pins", "Idea pins", "Shopping"],
  },
];

const features = [
  {
    icon: Sparkles,
    title: "AI Ad Studio",
    desc: "Badilisha maelezo ya bidhaa kuwa vichwa vya matangazo, captions, wito wa hatua na hashtags kwa majukwaa tofauti.",
    chip: "bg-indigo-50 text-indigo-600 ring-indigo-100",
  },
  {
    icon: ImagePlus,
    title: "AI Image Studio",
    desc: "Tengeneza picha za matangazo za kitaalamu kwa AI — posters, banners na maudhui ya majukwaa yako.",
    chip: "bg-cyan-50 text-cyan-600 ring-cyan-100",
  },
  {
    icon: Package,
    title: "Product Library",
    desc: "Hifadhi maelezo ya bidhaa na huduma zako ili uweze kuyatumia tena unapotengeneza maudhui na kampeni.",
    chip: "bg-violet-50 text-violet-600 ring-violet-100",
  },
  {
    icon: CalendarCheck,
    title: "Campaign Manager",
    desc: "Panga kampeni, weka malengo na fuatilia kazi zako za matangazo kutoka sehemu moja.",
    chip: "bg-lime-50 text-lime-600 ring-lime-100",
  },
  {
    icon: Share2,
    title: "Social channels",
    desc: "Andaa maudhui kwa Facebook, Instagram, TikTok, LinkedIn, WhatsApp na X. Uunganishaji wa akaunti huongezwa kwa ruhusa husika.",
    chip: "bg-sky-50 text-sky-600 ring-sky-100",
  },
  {
    icon: Languages,
    title: "Kiswahili / English",
    desc: "Fanya kazi kwa lugha unayopenda na badilisha wakati wowote. Lugha zaidi zinakuja hivi karibuni.",
    chip: "bg-amber-50 text-amber-600 ring-amber-100",
  },
];

const platforms = ["Facebook", "Instagram", "TikTok", "WhatsApp", "LinkedIn", "X", "YouTube"];

const stats = [
  { value: "2", label: "Studio za AI", note: "Maandishi na picha" },
  { value: "7", label: "Majukwaa makuu", note: "Facebook hadi WhatsApp" },
  { value: "2", label: "Lugha za kazi", note: "Kiswahili na English" },
  { value: "6", label: "Mipango ya bei", note: "Kuanzia bure" },
];

const faqs = [
  { q: "faqQ1", a: "faqA1" },
  { q: "faqQ2", a: "faqA2" },
  { q: "faqQ3", a: "faqA3" },
  { q: "faqQ4", a: "faqA4" },
  { q: "faqQ5", a: "faqA5" },
  { q: "faqQ6", a: "faqA6" },
];

const lightSecondary = "border-slate-300 bg-white text-slate-800 shadow-sm hover:border-slate-400 hover:bg-slate-50";

export default function Home() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F5F8FD] text-[#0B1526] selection:bg-indigo-200/50">
      {/* Ambient light background */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
        <div className="advora-blob absolute -right-44 -top-56 h-[36rem] w-[36rem] rounded-full bg-gradient-to-br from-indigo-200/60 via-sky-200/50 to-transparent blur-[110px]" />
        <div className="advora-blob-slow absolute -left-52 top-[30rem] h-[32rem] w-[32rem] rounded-full bg-gradient-to-tr from-lime-200/55 via-emerald-100/40 to-transparent blur-[110px]" />
        <div className="advora-blob absolute -bottom-64 right-[12%] h-[30rem] w-[30rem] rounded-full bg-gradient-to-tr from-cyan-200/50 to-transparent blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[.5] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(15,23,42,.05) 1px, transparent 1px),linear-gradient(90deg,rgba(15,23,42,.05) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3.5 sm:px-8 lg:px-10">
          <Brand />
          <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <a href="#how" className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline">
              {t("ADVORA inavyofanya kazi")}
            </a>
            <a href="#platforms" className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline">
              {t("Majukwaa")}
            </a>
            <a href="#features" className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline">
              {t("Kwa nini biashara zitumie ADVORA")}
            </a>
            <Link href="/pricing" className="rounded-full px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
              {t("Bei")}
            </Link>
            <Link href="/contact" className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline">
              {t("Wasiliana")}
            </Link>
            <LanguageSwitcher tone="light" />
            <Link href="/sign-in" className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
              {t("Ingia")}
            </Link>
            <Link href="/sign-up">
              <Button size="sm" className="rounded-full px-5 py-2.5 shadow-lg shadow-lime-300/40">
                {t("Anza sasa")} ↗
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:px-10 lg:pb-24 lg:pt-16">
        <div className="advora-rise max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-[11px] font-extrabold tracking-[.16em] text-indigo-600 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#65A30D] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#65A30D]" />
            </span>
            {t("AI-POWERED MARKETING WORKSPACE")}
          </div>
          <h1 className="mt-7 text-[2.7rem] font-extrabold leading-[1.06] tracking-[-.04em] text-slate-900 sm:text-6xl lg:text-[4.2rem]">
            {t("Masoko yaliyorahisishwa.")}{" "}
            <span className="advora-grad-text">{t("Sehemu moja ya kusimamia masoko kwa akili.")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            {t("ADVORA inasaidia biashara kutengeneza maudhui bora ya matangazo kwa AI, kupanga bidhaa na kampeni, na kusimamia shughuli za masoko sehemu moja.")}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/sign-up">
              <Button size="lg" className="w-full rounded-full text-base shadow-xl shadow-lime-300/40 sm:w-auto">
                {t("Tengeneza akaunti")} <ArrowRight className="text-lg" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="secondary" className={lightSecondary + " w-full rounded-full sm:w-auto"}>
                {t("Angalia bei")}
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#65A30D]" /> Kiswahili / English
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#65A30D]" /> AI content assistant
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#65A30D]" /> Business workspace
            </span>
          </div>
        </div>

        {/* Live preview mock */}
        <div className="advora-rise relative mx-auto w-full max-w-[560px]" style={{ animationDelay: "120ms" }}>
          <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-indigo-200/50 via-cyan-200/40 to-lime-200/50 blur-2xl" aria-hidden="true" />

          <div className="relative overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white/90 p-4 shadow-[0_35px_90px_-20px_rgba(30,41,89,.25)] backdrop-blur-xl sm:p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <Brand compact />
                <div>
                  <p className="text-sm font-extrabold text-slate-900">ADVORA Workspace</p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">Your marketing command center</p>
                </div>
              </div>
              <span className="rounded-full border border-lime-200 bg-lime-50 px-3 py-1 text-[10px] font-extrabold tracking-wide text-lime-700">
                LIVE PREVIEW
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-[11px] font-semibold text-slate-500">AI Ad Studio</p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-100 text-lg text-indigo-600">✳</span>
                  <span className="text-sm font-bold text-slate-800">Create smarter</span>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" />
                </div>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-[11px] font-semibold text-slate-500">Campaign planning</p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-lime-100 text-lg text-lime-600">◫</span>
                  <span className="text-sm font-bold text-slate-800">Stay in control</span>
                </div>
                <div className="mt-4 flex gap-1.5">
                  <span className="h-1.5 w-1/3 rounded-full bg-lime-400" />
                  <span className="h-1.5 w-1/3 rounded-full bg-indigo-400" />
                  <span className="h-1.5 w-1/3 rounded-full bg-slate-200" />
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">AI Ad Studio</p>
                  <p className="mt-1 text-[11px] font-medium text-slate-500">Product details → ad content</p>
                </div>
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[10px] font-extrabold text-indigo-600">AI POWERED</span>
              </div>
              <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                <p className="text-[9px] font-extrabold tracking-[.17em] text-slate-500">PRODUCT BRIEF</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Premium everyday essentials, made for modern businesses and ambitious people.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">Ad headline</span>
                  <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">Social caption</span>
                  <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">Call to action</span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#B6F36A] to-[#8BDDFB] px-4 py-3 text-xs font-extrabold text-[#101B29]">
                <span>Generate your campaign</span>
                <span>✦</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between px-1 text-[10px] font-semibold text-slate-400">
              <span>One workspace. More possibilities.</span>
              <span>SW / EN</span>
            </div>
          </div>

          {/* Floating accent chips */}
          <div className="advora-float absolute -left-6 top-16 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl shadow-slate-900/10 md:flex">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-lime-100 text-lime-700">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-slate-900">{t("Caption + hashtags tayari")}</p>
              <p className="text-[10px] font-medium text-slate-500">AI Ad Studio</p>
            </div>
          </div>
          <div className="advora-float-delayed absolute -bottom-7 right-4 hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl shadow-slate-900/10 md:flex">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-cyan-100 text-cyan-700">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-slate-900">{t("Panga kampeni kwa dakika")}</p>
              <p className="text-[10px] font-medium text-slate-500">Campaign Manager</p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform marquee */}
      <section className="relative z-10 border-y border-slate-200/80 bg-white/70 py-6" aria-hidden="true">
        <p className="mb-5 text-center text-[11px] font-extrabold uppercase tracking-[.22em] text-slate-400">
          {t("Tunaunganisha biashara na majukwaa haya")}
        </p>
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <div className="advora-marquee flex w-max items-center gap-10 pr-10">
            {[...platforms, ...platforms].map((platform, index) => (
              <span key={platform + index} className="flex items-center gap-10 text-lg font-extrabold tracking-wide text-slate-400">
                {platform}
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-indigo-400 to-lime-400" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl border border-slate-200 bg-white/85 p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200"
              >
                <p className="advora-grad-text text-4xl font-extrabold tracking-tight">{stat.value}</p>
                <p className="mt-2 text-sm font-bold text-slate-800">{t(stat.label)}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{t(stat.note)}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 scroll-mt-24 border-y border-slate-200/80 bg-white/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-indigo-600">{t("SIMPLE WORKFLOW")}</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t("ADVORA inavyofanya kazi")}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                {t("Kutoka wazo la bidhaa hadi maudhui ya matangazo yaliyoandaliwa, ADVORA inakupa mtiririko rahisi wa kazi.")}
              </p>
            </div>
          </Reveal>
          <div className="mt-11 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <Reveal key={step.n} delay={index * 90}>
                <article className="group h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold tracking-widest text-slate-400">{step.n} / STEP</p>
                    <span className={"grid h-11 w-11 place-items-center rounded-2xl ring-1 transition group-hover:scale-110 " + step.chip}>
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-7 text-xl font-extrabold text-slate-900">{t(step.title)}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{t(step.desc)}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Ads for every platform */}
      <section id="platforms" className="relative z-10 scroll-mt-24 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-indigo-600">{t("PLATFORM COVERAGE")}</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t("Matangazo kwa kila jukwaa")}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              {t("Tengeneza maudhui yaliyoandaliwa kwa kila jukwaa — muundo, vipimo na mitindo yanayofaa hadhira yako.")}
            </p>
          </div>
        </Reveal>
        <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {platformAds.map((platform, index) => (
            <Reveal key={platform.name} delay={(index % 3) * 90}>
              <article
                className={
                  "group relative h-full overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl " +
                  platform.ring
                }
              >
                {/* animated glow on hover */}
                <span
                  aria-hidden="true"
                  className={"pointer-events-none absolute -top-24 right-0 h-48 w-48 rounded-full bg-gradient-to-br to-transparent opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100 " + platform.glow}
                />
                <div className="relative flex items-center justify-between">
                  <span className={"grid h-12 w-12 place-items-center rounded-2xl ring-1 transition duration-300 group-hover:scale-110 group-hover:rotate-3 " + platform.chip}>
                    <platform.icon className="h-5.5 w-5.5" />
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[9px] font-extrabold tracking-[.18em] text-slate-500 transition group-hover:border-slate-300 group-hover:text-slate-700">
                    {t("JUKWAA LA MATANGAZO")}
                  </span>
                </div>
                <h3 className="relative mt-6 text-xl font-extrabold tracking-tight text-slate-900">{platform.name}</h3>
                <p className="relative mt-2.5 text-sm leading-7 text-slate-600">{t(platform.desc)}</p>
                <div className="relative mt-4 flex flex-wrap gap-1.5">
                  {platform.formats.map((format) => (
                    <span key={format} className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500 ring-1 ring-slate-200 transition group-hover:bg-slate-100 group-hover:text-slate-700">
                      {format}
                    </span>
                  ))}
                </div>
                <div className="relative mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <Link
                    href="/dashboard/ads"
                    className="inline-flex items-center gap-1.5 text-sm font-extrabold text-indigo-600 transition group-hover:gap-2.5 group-hover:text-indigo-700"
                  >
                    {t("Tengeneza tangazo")}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-400 transition duration-300 group-hover:bg-indigo-50 group-hover:text-indigo-600">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal delay={120}>
          <p className="mt-8 text-center text-xs font-medium text-slate-500">
            {t("Unganisha akaunti yako na anza kutengeneza maudhui kwa majukwaa yote kutoka dashibodi moja.")}
          </p>
        </Reveal>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-indigo-600">{t("BUILT FOR BUSINESS GROWTH")}</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t("Kwa nini biashara zitumie ADVORA")}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              {t("Zana za msingi za masoko zimekusanywa kwenye dashibodi moja ili kupunguza kazi zinazojirudia na kuweka mipango yako katika mpangilio.")}
            </p>
          </div>
        </Reveal>
        <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 3) * 80}>
              <article className="group h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-cyan-200 hover:shadow-xl hover:shadow-cyan-100">
                <span className={"grid h-12 w-12 place-items-center rounded-2xl ring-1 transition group-hover:scale-110 " + feature.chip}>
                  <feature.icon className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-lg font-extrabold text-slate-900">{t(feature.title)}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{t(feature.desc)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Pricing preview */}
      <section id="pricing" className="relative z-10 scroll-mt-24 border-y border-slate-200/80 bg-white/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-indigo-600">PRICING</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t("Bei rahisi na wazi")}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">{t("Anza bila malipo na pandisha mpango ukiwa tayari. Bila ada zilizofichwa.")}</p>
            </div>
          </Reveal>
          <div className="mt-12">
            <PlansGrid tone="light" />
          </div>
          <p className="mt-6 text-center text-xs font-medium text-slate-500">{t("Kwa MVP hii, malipo ni katika hali ya majaribio (test mode) — hakuna malipo halisi yanayofanyika.")}</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative z-10 mx-auto max-w-3xl px-5 py-20 sm:px-8 lg:px-10">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t("Maswali yanayoulizwa mara nyingi")}</h2>
        </Reveal>
        <div className="mt-8 space-y-3">
          {faqs.map((item, index) => (
            <Reveal key={item.q} delay={index * 50}>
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

      {/* CTA band */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#4F46E5] via-[#0EA5E9] to-[#16A34A] px-6 py-14 text-center text-white shadow-2xl shadow-indigo-300/40 sm:px-12">
            <div className="advora-blob absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl" aria-hidden="true" />
            <div className="advora-blob-slow absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
            <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t("Anza kupanga kampeni kwa akili zaidi")}
            </h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
              {t("ADVORA ni workspace ya kusaidia kazi za matangazo na masoko. Maudhui yanayotengenezwa na AI ni rasimu ya kuhariri; matangazo ya kulipia na uchapishaji huhitaji akaunti na ruhusa za majukwaa husika.")}
            </p>
            <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/sign-up">
                <Button size="lg" className="w-full rounded-full bg-white px-8 text-base text-indigo-700 shadow-xl hover:bg-indigo-50 sm:w-auto">
                  {t("Tengeneza akaunti")} →
                </Button>
              </Link>
              <a href="https://wa.me/255768799110" target="_blank" rel="noreferrer">
                <Button size="lg" className="w-full rounded-full border border-white/40 bg-white/10 px-8 text-base text-white shadow-none backdrop-blur hover:bg-white/20 sm:w-auto">
                  {t("Tuandikie WhatsApp")}
                </Button>
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 text-sm text-slate-500 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Brand />
              <p className="mt-3 max-w-xs leading-6">One Platform. Smarter Marketing. Better Growth.</p>
            </div>
            <div className="grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-3">
              <div className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900">{t("Viungo vya haraka")}</p>
                <Link href="/pricing" className="block font-medium hover:text-indigo-600">{t("Bei")}</Link>
                <Link href="/contact" className="block font-medium hover:text-indigo-600">{t("Mawasiliano")}</Link>
                <Link href="/sign-up" className="block font-medium hover:text-indigo-600">{t("Anza sasa")}</Link>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900">{t("Sheria na faragha")}</p>
                <Link href="/terms" className="block font-medium hover:text-indigo-600">{t("Sheria ya Matumizi")}</Link>
                <Link href="/privacy" className="block font-medium hover:text-indigo-600">{t("Sera ya Faragha")}</Link>
                <Link href="/cookies" className="block font-medium hover:text-indigo-600">{t("Sera ya Cookies")}</Link>
              </div>
              <div className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900">{t("Mawasiliano")}</p>
                <a href="tel:+255768799110" className="block font-medium hover:text-indigo-600">0768799110</a>
                <a href="https://wa.me/255768799110" target="_blank" rel="noreferrer" className="block font-medium hover:text-indigo-600">WhatsApp</a>
                <p className="font-medium">Dar es Salaam, Tanzania</p>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-6">
            <p>© {new Date().getFullYear()} ADVORA. {t("Haki zote zimehifadhiwa.")}</p>
          </div>
        </div>
      </footer>

      <WhatsAppFloat />
    </main>
  );
}
