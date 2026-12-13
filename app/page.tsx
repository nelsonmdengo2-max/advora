import Link from "next/link";
import { Brand } from "@/components/brand";

const features = [
  { n: "01", title: "AI Ad Studio", desc: "Badilisha maelezo ya bidhaa kuwa matangazo, captions na mawazo ya ubunifu kwa dakika chache.", tag: "CREATE WITH AI" },
  { n: "02", title: "Campaign workspace", desc: "Panga kampeni, weka malengo na dhibiti kazi zako za masoko kutoka sehemu moja.", tag: "STAY ORGANIZED" },
  { n: "03", title: "Product library", desc: "Hifadhi bidhaa na huduma zako ili kurahisisha utengenezaji wa maudhui ya matangazo.", tag: "YOUR CATALOG" },
  { n: "04", title: "Team & channels", desc: "Jenga mtiririko wa kazi wa timu yako na andaa kuunganisha majukwaa yako ya kijamii.", tag: "WORK TOGETHER" }
];

export default function Home() {
  return <main className="min-h-screen overflow-hidden bg-[#080E1B] text-white selection:bg-[#8BDDFB]/30">
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -right-40 -top-52 h-[34rem] w-[34rem] rounded-full bg-blue-600/20 blur-[130px]"/>
      <div className="absolute -left-48 top-[38rem] h-[30rem] w-[30rem] rounded-full bg-cyan-500/10 blur-[130px]"/>
      <div className="absolute inset-0 opacity-[.13]" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px, transparent 1px)",backgroundSize:"64px 64px",maskImage:"linear-gradient(to bottom,black,transparent 75%)"}}/>
    </div>
    <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
      <Brand light/>
      <nav className="flex items-center gap-2 sm:gap-4">
        <Link href="/sign-in" className="rounded-full px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white">Ingia</Link>
        <Link href="/sign-up" className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0B1427] shadow-lg shadow-white/10 transition hover:-translate-y-0.5 hover:bg-[#DDF7FF]">Anza bure <span aria-hidden="true">↗</span></Link>
      </nav>
    </header>

    <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-12 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:px-10 lg:pb-32 lg:pt-20">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#8BDDFB]/20 bg-[#8BDDFB]/[.07] px-3.5 py-2 text-[11px] font-bold tracking-[.16em] text-[#A9E9FF]"><span className="h-1.5 w-1.5 rounded-full bg-[#B6F36A] shadow-[0_0_12px_#B6F36A]"/> AI-POWERED MARKETING WORKSPACE</div>
        <h1 className="mt-8 max-w-2xl text-[2.8rem] font-semibold leading-[1.08] tracking-[-.055em] sm:text-6xl lg:text-[4.35rem]">Marketing yako, <span className="bg-gradient-to-r from-[#8BE7FF] via-[#8AAEFF] to-[#B6F36A] bg-clip-text text-transparent">kwa kiwango kingine.</span></h1>
        <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">ADVORA inakusanya zana za kutengeneza matangazo kwa AI, kupanga kampeni na kusimamia bidhaa zako katika workspace moja yenye mpangilio.</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/sign-up" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#B6F36A] px-7 py-4 text-sm font-extrabold text-[#111B25] shadow-[0_12px_45px_rgba(182,243,106,.16)] transition hover:-translate-y-1 hover:bg-[#C8FF7C]">Tengeneza akaunti <span className="text-lg">→</span></Link>
          <Link href="/sign-in" className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[.035] px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/[.08]">Nina akaunti tayari</Link>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400"><span className="flex items-center gap-2"><span className="text-[#B6F36A]">✓</span> Kiswahili na English</span><span className="flex items-center gap-2"><span className="text-[#B6F36A]">✓</span> AI content studio</span><span className="flex items-center gap-2"><span className="text-[#B6F36A]">✓</span> Business workspace</span></div>
      </div>

      <div className="relative mx-auto w-full max-w-[570px]">
        <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-blue-500/20 via-cyan-400/10 to-lime-300/10 blur-2xl"/>
        <div className="relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-[#111B2D]/95 p-4 shadow-[0_35px_100px_rgba(0,0,0,.48)] backdrop-blur-xl sm:p-5">
          <div className="flex items-center justify-between border-b border-white/[.08] pb-4">
            <div className="flex items-center gap-3"><Brand compact/><div><p className="text-sm font-bold">Workspace overview</p><p className="mt-0.5 text-[11px] text-slate-500">Your marketing command center</p></div></div>
            <span className="rounded-full border border-[#B6F36A]/20 bg-[#B6F36A]/10 px-3 py-1 text-[10px] font-bold tracking-wider text-[#C7F98D]">PREVIEW</span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/[.07] bg-white/[.035] p-4"><p className="text-[11px] text-slate-400">AI content studio</p><div className="mt-3 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-400/15 text-lg text-blue-200">✳</span><span className="text-sm font-bold">Create smarter</span></div><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-3/4 rounded-full bg-gradient-to-r from-blue-400 to-cyan-300"/></div></div>
            <div className="rounded-2xl border border-white/[.07] bg-white/[.035] p-4"><p className="text-[11px] text-slate-400">Campaign planning</p><div className="mt-3 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-lime-300/10 text-lg text-lime-200">◫</span><span className="text-sm font-bold">Stay in control</span></div><div className="mt-4 flex gap-1.5"><span className="h-1.5 w-1/3 rounded-full bg-lime-300"/><span className="h-1.5 w-1/3 rounded-full bg-blue-300"/><span className="h-1.5 w-1/3 rounded-full bg-white/15"/></div></div>
          </div>
          <div className="mt-3 rounded-2xl border border-white/[.07] bg-[#0B1425] p-4 sm:p-5">
            <div className="flex items-center justify-between"><div><p className="text-xs font-bold">AI Ad Studio</p><p className="mt-1 text-[11px] text-slate-500">From product details to ad creative</p></div><span className="rounded-lg bg-blue-400/10 px-2.5 py-1.5 text-[10px] font-bold text-blue-200">AI POWERED</span></div>
            <div className="mt-5 rounded-xl border border-white/[.08] bg-white/[.035] p-4"><p className="text-[9px] font-bold tracking-[.17em] text-slate-500">PRODUCT BRIEF</p><p className="mt-2 text-sm leading-6 text-slate-300">Premium everyday essentials, made for modern businesses and ambitious people.</p><div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-white/[.06] px-3 py-1.5 text-[10px] text-slate-400">Social caption</span><span className="rounded-full bg-white/[.06] px-3 py-1.5 text-[10px] text-slate-400">Ad headline</span><span className="rounded-full bg-white/[.06] px-3 py-1.5 text-[10px] text-slate-400">Call to action</span></div></div>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#B6F36A] to-[#8BDDFB] px-4 py-3 text-xs font-extrabold text-[#101B29]"><span>Generate your campaign</span><span>✦</span></div>
          </div>
          <div className="mt-4 flex items-center justify-between px-1 text-[10px] text-slate-500"><span>One workspace. More possibilities.</span><span>SW / EN</span></div>
        </div>
      </div>
    </section>

    <section className="relative z-10 border-y border-white/[.07] bg-white/[.018]">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
        <div className="max-w-2xl"><p className="text-[11px] font-extrabold tracking-[.2em] text-[#A9E9FF]">BUILT FOR GROWTH</p><h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Kila kitu cha masoko, kikiwa sehemu moja.</h2><p className="mt-4 text-sm leading-7 text-slate-400">Punguza kurukaruka kati ya zana. Panga mawazo, bidhaa na kampeni zako kwa mtiririko mmoja.</p></div>
        <div className="mt-11 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(f=><article key={f.n} className="group rounded-2xl border border-white/[.08] bg-[#101A2B]/75 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#8BDDFB]/30 hover:bg-[#142139]"><p className="text-xs font-bold text-[#B6F36A]">{f.n} / {f.tag}</p><h3 className="mt-8 text-lg font-bold">{f.title}</h3><p className="mt-3 text-sm leading-7 text-slate-400">{f.desc}</p></article>)}</div>
      </div>
    </section>
    <section className="relative z-10 mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 lg:px-10"><Brand light className="justify-center"/><h2 className="mx-auto mt-7 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Tayari kuendesha masoko kwa akili zaidi?</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400">Anza kujenga workspace yako ya ADVORA leo.</p><Link href="/sign-up" className="mt-8 inline-flex rounded-full bg-[#B6F36A] px-8 py-4 text-sm font-extrabold text-[#111B25] transition hover:-translate-y-1">Fungua akaunti yako <span className="ml-2">→</span></Link></section>
    <footer className="relative z-10 border-t border-white/[.07]"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10"><span>© {new Date().getFullYear()} ADVORA. All rights reserved.</span><div className="flex items-center gap-5"><Link href="/sign-in" className="hover:text-white">Ingia</Link><Link href="/sign-up" className="hover:text-white">Jisajili</Link><span>Advertise smarter. Reach further.</span></div></div></footer>
  </main>;
}
