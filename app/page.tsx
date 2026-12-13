"use client";

import Link from "next/link";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";

const channels = ["Facebook", "Instagram", "TikTok", "LinkedIn", "WhatsApp", "X"];
const swFeatures = [
  { number: "01", icon: "✦", title: "Tengeneza matangazo kwa AI", text: "Geuza maelezo ya bidhaa kuwa vichwa vya matangazo, captions na miito ya kuchukua hatua kwa muda mfupi." },
  { number: "02", icon: "▦", title: "Hifadhi bidhaa zako", text: "Kusanya maelezo ya bidhaa, huduma, bei na ofa kwenye sehemu moja ili uyatumie tena." },
  { number: "03", icon: "◫", title: "Panga kampeni kwa urahisi", text: "Weka mawazo, malengo na maudhui ya kampeni zako katika mpangilio mmoja." },
  { number: "04", icon: "◎", title: "Andaa maudhui ya mitandao", text: "Tengeneza maudhui yanayolingana na jukwaa na hadhira unayotaka kufikia." },
];
const enFeatures = [
  { number: "01", icon: "✦", title: "Create ads with AI", text: "Turn product details into ad headlines, captions and calls to action in less time." },
  { number: "02", icon: "▦", title: "Keep products organized", text: "Bring product, service, pricing and offer details together so you can reuse them." },
  { number: "03", icon: "◫", title: "Plan campaigns with ease", text: "Keep campaign ideas, goals and creative work organized in one workspace." },
  { number: "04", icon: "◎", title: "Prepare social content", text: "Create content tailored to the platform and audience you want to reach." },
];

export default function Home() {
  const { locale } = useLanguage();
  const sw = locale === "sw";
  const features = sw ? swFeatures : enFeatures;
  const copy = sw ? {
    navAbout: "Kuhusu ADVORA", navFeatures: "Vipengele", navHow: "Jinsi inavyofanya kazi",
    signIn: "Ingia", start: "Anza bure", eyebrow: "WORKSPACE YA MASOKO INAYOTUMIA AI",
    heroA: "Matangazo bora.",
    heroB: "Kazi rahisi zaidi.",
    heroText: "ADVORA inakusaidia kutengeneza maudhui ya matangazo kwa AI, kupanga bidhaa na kusimamia kampeni zako — yote kutoka sehemu moja.",
    primary: "Anza kutumia ADVORA", secondary: "Gundua jinsi inavyofanya kazi",
    note: "Imeundwa kwa biashara zinazotaka kufanya masoko kwa mpangilio.",
    trusted: "ZANA MOJA YA KAZI ZA MASOKO",
    productLabel: "WORKSPACE YAKO", overview: "Muhtasari wa masoko",
    welcome: "Karibu tena", thisWeek: "Wiki hii",
    createAd: "Tengeneza tangazo", productLibrary: "Bidhaa zako", campaigns: "Kampeni", drafts: "Rasimu za AI",
    ready: "Tayari kuanza", prompt: "Ni bidhaa gani unayotaka kuitangaza leo?",
    generate: "Tengeneza maudhui", preview: "Muonekano wa tangazo", sample: "Bidhaa mpya imewasili!",
    sampleText: "Fikisha biashara yako hatua inayofuata. Gundua ubora unaoendana na mahitaji yako.",
    aboutEyebrow: "UTAMBULISHO WA ADVORA", aboutTitle: "Kila kitu cha masoko, sehemu moja.", aboutText: "ADVORA ni jukwaa la kusaidia biashara na timu kupanga kazi za matangazo. Tumia AI kuandaa maudhui, hifadhi taarifa za bidhaa na panga kampeni katika workspace moja iliyo rahisi kutumia.",
    featuresEyebrow: "ZANA ZA KUKUZA BIASHARA", featuresTitle: "Kutoka wazo hadi tangazo, bila vurugu.", featuresText: "Zana muhimu za masoko zinakutana kwenye mtiririko mmoja wa kazi ili uweze kutumia muda mwingi kukuza biashara yako.",
    howEyebrow: "MTIRIRIKO RAHISI", howTitle: "Anza na wazo. Malizia na maudhui yaliyo tayari.",
    step1: "Weka taarifa za bidhaa", step1Text: "Ongeza jina, maelezo, faida, bei na ofa ya bidhaa au huduma yako.",
    step2: "Tengeneza kwa msaada wa AI", step2Text: "Chagua jukwaa, lugha na mtindo wa mawasiliano. Pata rasimu ya tangazo unayoweza kuhariri.",
    step3: "Panga kazi zako", step3Text: "Hifadhi maudhui na panga kampeni zako ndani ya workspace yako.",
    studioEyebrow: "AI AD STUDIO", studioTitle: "Ujumbe sahihi kwa kila bidhaa.", studioText: "Anza na maelezo ya bidhaa yako. ADVORA AI inakusaidia kuandaa vichwa, captions na miito ya kuchukua hatua unayoweza kuiboresha kabla ya kuitumia.",
    studioTag1: "Vichwa vya matangazo", studioTag2: "Social captions", studioTag3: "Call to action", studioTag4: "Hashtags",
    galleryEyebrow: "MAUDHUI YANAYOANZA NA AI", galleryTitle: "Mawazo ya matangazo, tayari kuendelezwa.", galleryText: "Pata mwanzo mzuri wa ubunifu kwa bidhaa na huduma tofauti. Kila rasimu inaweza kuhaririwa kulingana na brand yako.",
    card1: "Mtindo wa maisha", card2: "Bidhaa za rejareja", card3: "Huduma za biashara",
    channelsEyebrow: "SOCIAL MEDIA WORKFLOW", channelsTitle: "Andaa maudhui kwa majukwaa unayotumia.", channelsText: "Panga ujumbe wako kwa kuzingatia mahitaji ya kila jukwaa. Uchapishaji wa moja kwa moja unategemea kuunganishwa na kuidhinishwa kwa akaunti husika.",
    ctaTitle: "Biashara yako inastahili masoko yenye mpangilio.", ctaText: "Fungua workspace yako ya ADVORA na anza kuandaa maudhui ya matangazo kwa njia rahisi zaidi.",
    faqEyebrow: "MASWALI YA MARA KWA MARA", faqTitle: "Ungependa kujua nini?",
    q1: "ADVORA ni nini?", a1: "ADVORA ni workspace ya masoko inayosaidia biashara kuandaa maudhui ya matangazo kwa AI, kuhifadhi bidhaa na kupanga kampeni.",
    q2: "Je, nahitaji ujuzi wa masoko?", a2: "Hapana. ADVORA imeundwa kurahisisha hatua za kuandaa maudhui. Unaweza kuanza na maelezo ya kawaida ya bidhaa yako na kuhariri matokeo ya AI.",
    q3: "Je, ADVORA inachapisha matangazo moja kwa moja?", a3: "Uwezo wa kuchapisha hutegemea kuunganishwa na ruhusa za majukwaa husika. Usidhani akaunti imeunganishwa mpaka hali hiyo ithibitishwe ndani ya mfumo.",
    q4: "Je, naweza kutumia Kiswahili na Kiingereza?", a4: "Ndiyo. ADVORA inaunga mkono Kiswahili na Kiingereza, na usanifu wake unaweza kupanuliwa kwa lugha nyingine.",
    footerText: "Workspace moja. Mawazo mengi. Masoko yenye mpangilio.",
    disclaimer: "Maudhui yanayotengenezwa na AI ni rasimu ya kuhariri. Hakikisha taarifa, madai na ofa ni sahihi kabla ya kuchapisha.",
  } : {
    navAbout: "About", navFeatures: "Features", navHow: "How it works",
    signIn: "Log in", start: "Get started", eyebrow: "YOUR AI-POWERED MARKETING WORKSPACE",
    heroA: "Better ads.",
    heroB: "Less busywork.",
    heroText: "ADVORA helps you create ad content with AI, organize products and manage campaigns — all from one workspace.",
    primary: "Get started with ADVORA", secondary: "See how it works",
    note: "Built for businesses that want a more organized way to market.",
    trusted: "ONE WORKSPACE FOR YOUR MARKETING",
    productLabel: "YOUR WORKSPACE", overview: "Marketing overview",
    welcome: "Welcome back", thisWeek: "This week",
    createAd: "Create an ad", productLibrary: "Your products", campaigns: "Campaigns", drafts: "AI drafts",
    ready: "Ready when you are", prompt: "What product would you like to promote today?",
    generate: "Generate content", preview: "Ad preview", sample: "Something new has arrived!",
    sampleText: "Take your business to the next level. Discover quality made for what matters to you.",
    aboutEyebrow: "GET TO KNOW ADVORA", aboutTitle: "Everything marketing. All in one place.", aboutText: "ADVORA is a workspace that helps businesses and teams organize their advertising. Use AI to prepare content, keep product information handy and plan campaigns in one simple place.",
    featuresEyebrow: "TOOLS FOR BUSINESS GROWTH", featuresTitle: "From idea to ad, without the chaos.", featuresText: "Bring essential marketing tasks into one workflow, so you can spend more time growing your business.",
    howEyebrow: "A SIMPLE WORKFLOW", howTitle: "Start with an idea. Finish with content ready to refine.",
    step1: "Add your product details", step1Text: "Add the name, description, benefits, price and offer for your product or service.",
    step2: "Create with AI", step2Text: "Choose a platform, language and tone. Get an ad draft you can review and edit.",
    step3: "Organize your work", step3Text: "Save your content and keep your campaigns organized in your workspace.",
    studioEyebrow: "AI AD STUDIO", studioTitle: "The right message for every product.", studioText: "Start with your product details. ADVORA AI helps prepare headlines, captions and calls to action that you can refine before using.",
    studioTag1: "Ad headlines", studioTag2: "Social captions", studioTag3: "Calls to action", studioTag4: "Hashtags",
    galleryEyebrow: "AI-ASSISTED CREATIVE", galleryTitle: "Fresh campaign ideas, ready to build on.", galleryText: "Get a creative starting point for different products and services. Every draft can be refined to match your brand.",
    card1: "Lifestyle", card2: "Retail products", card3: "Business services",
    channelsEyebrow: "SOCIAL MEDIA WORKFLOW", channelsTitle: "Prepare content for the platforms you use.", channelsText: "Shape your message around each platform. Direct publishing depends on connecting and authorizing the relevant social accounts.",
    ctaTitle: "Your business deserves more organized marketing.", ctaText: "Create your ADVORA workspace and start preparing better ad content with less effort.",
    faqEyebrow: "FREQUENTLY ASKED QUESTIONS", faqTitle: "Good questions. Clear answers.",
    q1: "What is ADVORA?", a1: "ADVORA is a marketing workspace that helps businesses create ad content with AI, organize products and plan campaigns.",
    q2: "Do I need marketing experience?", a2: "No. ADVORA is designed to simplify content preparation. Start with a simple product description and refine the AI draft.",
    q3: "Does ADVORA publish ads automatically?", a3: "Publishing depends on connecting and authorizing the relevant platforms. An account should only be considered connected once its status is confirmed in the app.",
    q4: "Can I use Swahili and English?", a4: "Yes. ADVORA supports Swahili and English, with an architecture that can be extended to more languages.",
    footerText: "One workspace. More ideas. Better organized marketing.",
    disclaimer: "AI-generated content is a draft for review. Check claims, details and offers before publishing.",
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f7f3] text-[#182235]">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-48 -top-56 h-[42rem] w-[42rem] rounded-full bg-[#dcd4ff]/55 blur-[100px]" />
        <div className="absolute -left-56 top-[48rem] h-[38rem] w-[38rem] rounded-full bg-[#d8f5f1]/60 blur-[110px]" />
      </div>

      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <Brand />
        <nav className="hidden items-center gap-7 lg:flex">
          <a href="#about" className="text-sm font-semibold text-[#66647a] transition hover:text-[#5c42d8]">{copy.navAbout}</a>
          <a href="#features" className="text-sm font-semibold text-[#66647a] transition hover:text-[#5c42d8]">{copy.navFeatures}</a>
          <a href="#how" className="text-sm font-semibold text-[#66647a] transition hover:text-[#5c42d8]">{copy.navHow}</a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <Link href="/sign-in" className="hidden rounded-full px-4 py-2.5 text-sm font-bold text-[#34445a] transition hover:bg-[#f0edfb] sm:inline-flex">{copy.signIn}</Link>
          <Link href="/sign-up" className="inline-flex items-center gap-2 rounded-full bg-[#245b9e] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(36,91,158,.2)] transition hover:-translate-y-0.5 hover:bg-[#174477]">{copy.start}<span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[.92fr_1.08fr] lg:px-10 lg:pb-28 lg:pt-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ded8ff] bg-[#fffefa]/90 px-4 py-2 text-[11px] font-extrabold tracking-[.14em] text-[#315c9b] shadow-sm">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#e9eef4] text-sm">✦</span>{copy.eyebrow}
          </div>
          <h1 className="mt-7 text-[3.25rem] font-extrabold leading-[1.02] tracking-[-.065em] sm:text-6xl lg:text-[4.65rem]">
            {copy.heroA}<br /><span className="bg-gradient-to-r from-[#245b9e] via-[#367db4] to-[#159b8e] bg-clip-text text-transparent">{copy.heroB}</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-[#69677c] sm:text-lg">{copy.heroText}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/sign-up" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#6246e5] px-7 py-4 text-sm font-extrabold text-white shadow-[0_14px_35px_rgba(36,91,158,.22)] transition hover:-translate-y-1 hover:bg-[#5035d0]">{copy.primary}<span className="text-lg">→</span></Link>
            <a href="#how" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-[#e5e1f0] bg-[#fffefa] px-7 py-4 text-sm font-bold text-[#393650] transition hover:border-[#c9c0f4] hover:bg-[#f8f6ff]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#e9eef4] text-xs text-[#245b9e]">▶</span>{copy.secondary}</a>
          </div>
          <p className="mt-6 text-xs font-medium text-[#9290a2]">{copy.note}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-semibold text-[#77758a]">
            <span className="flex items-center gap-2"><span className="text-[#159b8e]">✓</span>Swahili & English</span>
            <span className="flex items-center gap-2"><span className="text-[#159b8e]">✓</span>AI-assisted content</span>
            <span className="flex items-center gap-2"><span className="text-[#159b8e]">✓</span>Business workspace</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[650px]">
          <div className="absolute -inset-7 rounded-[3rem] bg-gradient-to-br from-[#c9bfff]/65 via-[#dceaff]/45 to-[#bcece3]/55 blur-3xl" />
          <div className="relative rotate-0 rounded-[1.8rem] border border-white bg-white p-3 shadow-[0_35px_100px_rgba(53,39,105,.17)] sm:rotate-[1deg] sm:p-4">
            <div className="flex items-center justify-between border-b border-[#f0eef6] px-2 pb-4">
              <div className="flex items-center gap-3"><BrandMarkMini /><div><p className="text-xs font-extrabold text-[#25223c]">ADVORA Studio</p><p className="mt-0.5 text-[10px] text-[#a09daf]">{copy.productLabel}</p></div></div>
              <span className="rounded-full bg-[#effaf6] px-3 py-1.5 text-[9px] font-extrabold tracking-wide text-[#168b72]">● WORKSPACE</span>
            </div>
            <div className="grid grid-cols-[118px_1fr] gap-3 pt-3 sm:grid-cols-[145px_1fr] sm:gap-4">
              <aside className="rounded-2xl bg-[#f0f1ee] p-3">
                <p className="mb-4 px-2 text-[8px] font-extrabold tracking-[.16em] text-[#aaa6bb]">MENU</p>
                {[["⌂",copy.overview,true],["✦",copy.createAd,false],["▦",copy.productLibrary,false],["◫",copy.campaigns,false]].map(([icon,label,active]) => <div key={String(label)} className={`mb-1 flex items-center gap-2 rounded-xl px-2 py-2.5 text-[9px] font-bold ${active ? "bg-white text-[#6246e5] shadow-sm" : "text-[#858196]"}`}><span className="text-sm">{icon}</span><span className="truncate">{label}</span></div>)}
                <div className="mt-8 rounded-xl bg-gradient-to-br from-[#ece8ff] to-[#e4f7f3] p-3"><span className="text-base text-[#6246e5]">✧</span><p className="mt-2 text-[9px] font-extrabold text-[#494268]">AI Assistant</p><p className="mt-1 text-[8px] leading-4 text-[#89849e]">Your creative partner.</p></div>
              </aside>
              <div className="min-w-0">
                <div className="flex items-center justify-between"><div><p className="text-[9px] text-[#aaa6b8]">{copy.welcome}</p><h3 className="mt-1 text-sm font-extrabold text-[#25223c] sm:text-base">{copy.overview}</h3></div><span className="rounded-lg border border-[#efedf5] px-2 py-1.5 text-[8px] font-bold text-[#77738b]">{copy.thisWeek}⌄</span></div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {[[copy.campaigns,"08","◫"],[copy.productLibrary,"24","▦"],[copy.drafts,"16","✦"]].map(([label,value,icon]) => <div key={label} className="rounded-xl border border-[#efedf6] bg-white p-2.5 sm:p-3"><span className="text-sm text-[#765fe0]">{icon}</span><p className="mt-2 text-base font-extrabold text-[#25354a]">{value}</p><p className="mt-0.5 truncate text-[8px] font-semibold text-[#9692a6]">{label}</p></div>)}
                </div>
                <div className="mt-3 rounded-2xl border border-[#eeeaf8] bg-[#f4f5f1] p-3 sm:p-4">
                  <div className="flex items-center justify-between"><div><p className="text-[10px] font-extrabold text-[#302c48]">{copy.ready}</p><p className="mt-1 text-[8px] text-[#9692a6]">{copy.prompt}</p></div><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#eeeaff] text-[#6246e5]">✦</span></div>
                  <div className="mt-3 rounded-xl border border-[#eae6f5] bg-white p-3"><p className="text-[8px] font-bold text-[#a09caf]">PRODUCT BRIEF</p><p className="mt-2 text-[9px] leading-5 text-[#68647b]">{copy.sampleText}</p><div className="mt-3 flex flex-wrap gap-1.5">{[copy.studioTag1,copy.studioTag2,copy.studioTag3].map(tag=><span key={tag} className="rounded-full bg-[#e9eef4] px-2 py-1 text-[7px] font-bold text-[#6d58cf]">{tag}</span>)}</div></div>
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-[#6246e5] px-3 py-2.5 text-[9px] font-extrabold text-white"><span>{copy.generate}</span><span>✦</span></div>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#f0eef6] px-2 pt-3 text-[8px] text-[#aaa6b8]"><span>ADVORA · AI MARKETING WORKSPACE</span><span>SW / EN</span></div>
          </div>
          <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:block"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#e9f8f3] text-[#159b8e]">✓</span><div><p className="text-[9px] font-extrabold text-[#34304b]">Content organized</p><p className="text-[8px] text-[#9b97aa]">One place for your ideas</p></div></div></div>
        </div>
      </section>

      <section className="relative z-10 border-y border-[#eeebf5] bg-[#fffefa]/85">
        <div className="mx-auto max-w-7xl px-5 py-7 text-center sm:px-8 lg:px-10"><p className="text-[9px] font-extrabold tracking-[.2em] text-[#aaa6b8]">{copy.trusted}</p><div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-12">{channels.map((channel,i)=><span key={channel} className="flex items-center gap-2 text-xs font-extrabold text-[#77738a]"><span className={`grid h-7 w-7 place-items-center rounded-lg text-[10px] ${i%2===0?"bg-[#f0edff] text-[#315f9d]":"bg-[#eaf8f5] text-[#168e82]"}`}>{["f","◎","♪","in","◉","𝕏"][i]}</span>{channel}</span>)}</div></div>
      </section>

      <section id="about" className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-10 lg:py-28">
        <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7057df]">{copy.aboutEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{copy.aboutTitle}</h2><p className="mt-6 max-w-xl text-sm leading-8 text-[#77738a] sm:text-base">{copy.aboutText}</p><Link href="/sign-up" className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-[#6246e5] hover:text-[#3821b6]">{copy.primary} <span>→</span></Link></div>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.slice(0,4).map((feature,i)=><article key={feature.number} className={`rounded-[1.5rem] border border-[#eeeaf5] bg-white p-6 shadow-[0_12px_40px_rgba(46,35,89,.04)] transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(46,35,89,.09)] ${i===1?"sm:translate-y-7":""}`}><span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#f0edff] to-[#e8f8f4] text-2xl text-[#7057df]">{feature.icon}</span><h3 className="mt-6 text-base font-extrabold text-[#25354a]">{feature.title}</h3><p className="mt-3 text-xs leading-7 text-[#858196]">{feature.text}</p></article>)}
        </div>
      </section>

      <section id="features" className="relative z-10 bg-[#eeefeb]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7057df]">{copy.featuresEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">{copy.featuresTitle}</h2><p className="mt-5 text-sm leading-8 text-[#77738a] sm:text-base">{copy.featuresText}</p></div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map((feature)=><article key={feature.number} className="rounded-[1.5rem] border border-white bg-white p-6 shadow-[0_12px_35px_rgba(46,35,89,.045)]"><p className="text-[10px] font-extrabold tracking-widest text-[#9d91e7]">{feature.number} / ADVORA</p><span className="mt-7 grid h-12 w-12 place-items-center rounded-2xl bg-[#f0edff] text-2xl text-[#7057df]">{feature.icon}</span><h3 className="mt-6 text-base font-extrabold">{feature.title}</h3><p className="mt-3 text-xs leading-7 text-[#858196]">{feature.text}</p></article>)}</div>
        </div>
      </section>

      <section id="how" className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="max-w-2xl"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7057df]">{copy.howEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">{copy.howTitle}</h2></div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">{[[copy.step1,copy.step1Text,"01"],[copy.step2,copy.step2Text,"02"],[copy.step3,copy.step3Text,"03"]].map(([title,text,num],i)=><article key={num} className="relative overflow-hidden rounded-[1.5rem] border border-[#eeeaf5] bg-white p-7"><span className="absolute -right-2 -top-7 text-[7rem] font-black tracking-tighter text-[#f6f3ff]">{num}</span><div className="relative"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#6246e5] text-xs font-extrabold text-white">{num}</span><h3 className="mt-8 text-lg font-extrabold">{title}</h3><p className="mt-3 text-sm leading-7 text-[#858196]">{text}</p></div>{i<2&&<div className="absolute -right-2 top-1/2 hidden h-px w-4 bg-[#d9d1fb] md:block" />}</article>)}</div>
      </section>

      <section className="relative z-10 overflow-hidden bg-[#17142d] text-white">
        <div className="absolute -right-20 -top-36 h-[30rem] w-[30rem] rounded-full bg-[#6246e5]/35 blur-[100px]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:px-10 lg:py-28">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#b5a8ff]">{copy.studioEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{copy.studioTitle}</h2><p className="mt-6 text-sm leading-8 text-[#c0bdd1]">{copy.studioText}</p><div className="mt-7 flex flex-wrap gap-2">{[copy.studioTag1,copy.studioTag2,copy.studioTag3,copy.studioTag4].map(tag=><span key={tag} className="rounded-full border border-white/15 bg-white/[.06] px-3 py-2 text-[10px] font-bold text-[#e1ddf5]">{tag}</span>)}</div><Link href="/sign-up" className="mt-9 inline-flex rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-[#4e36c8] transition hover:-translate-y-0.5 hover:bg-[#eeeaff]">{copy.primary} →</Link></div>
          <div className="rounded-[1.7rem] border border-white/10 bg-[#24203f] p-4 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4"><div><p className="text-xs font-extrabold">{copy.createAd}</p><p className="mt-1 text-[9px] text-[#aaa5c1]">ADVORA AI · CONTENT ASSISTANT</p></div><span className="rounded-full bg-[#6f58dc]/25 px-3 py-1.5 text-[9px] font-extrabold text-[#c7bbff]">✦ AI STUDIO</span></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_.85fr]">
              <div className="rounded-2xl bg-[#17142d] p-4"><p className="text-[9px] font-extrabold tracking-wider text-[#a9a3c0]">PRODUCT DETAILS</p><div className="mt-3 rounded-xl border border-white/10 bg-white/[.04] p-3"><p className="text-[10px] font-bold">{sw?"Jina la bidhaa":"Product name"}</p><p className="mt-2 text-[9px] text-[#aaa5c1]">{sw?"Mfano: Bidhaa mpya ya ngozi":"Example: Premium skincare product"}</p></div><div className="mt-3 rounded-xl border border-white/10 bg-white/[.04] p-3"><p className="text-[10px] font-bold">{sw?"Eleza faida zake":"Describe its benefits"}</p><p className="mt-2 text-[9px] leading-5 text-[#aaa5c1]">{sw?"Eleza kinachofanya bidhaa yako iwe ya kipekee...":"Tell us what makes your product special..."}</p></div><div className="mt-4 rounded-xl bg-[#7057df] px-4 py-3 text-center text-[10px] font-extrabold">{copy.generate} ✦</div></div>
              <div className="rounded-2xl bg-white p-4 text-[#29263f]"><p className="text-[9px] font-extrabold tracking-wider text-[#938da7]">{copy.preview.toUpperCase()}</p><div className="mt-3 flex aspect-[4/3] items-center justify-center rounded-xl bg-gradient-to-br from-[#e7e0ff] via-[#f4e8f4] to-[#d8f4ec]"><div className="text-center"><span className="text-4xl">✧</span><p className="mt-2 text-[9px] font-extrabold text-[#5b48b5]">YOUR BRAND HERE</p></div></div><p className="mt-3 text-[10px] font-extrabold">{copy.sample}</p><p className="mt-2 text-[9px] leading-5 text-[#858196]">{copy.sampleText}</p><span className="mt-3 inline-block rounded-full bg-[#f0edff] px-3 py-1.5 text-[8px] font-extrabold text-[#6246e5]">#YourBrand #ADVORA</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7057df]">{copy.galleryEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">{copy.galleryTitle}</h2><p className="mt-5 text-sm leading-8 text-[#77738a]">{copy.galleryText}</p></div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <CreativeCard title={copy.card1} variant="lavender" label="01" />
          <CreativeCard title={copy.card2} variant="mint" label="02" />
          <CreativeCard title={copy.card3} variant="peach" label="03" />
        </div>
      </section>

      <section className="relative z-10 border-y border-[#eeebf5] bg-[#fffefa]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:px-10 lg:py-20">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7057df]">{copy.channelsEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold tracking-[-.045em] sm:text-4xl">{copy.channelsTitle}</h2><p className="mt-5 text-sm leading-8 text-[#77738a]">{copy.channelsText}</p></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{channels.map((channel,i)=><div key={channel} className="flex items-center gap-3 rounded-2xl border border-[#eeeaf5] bg-[#fcfbff] p-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f0f2f4] text-[#24364d]"><SocialIcon channel={channel} /></span><span className="text-xs font-extrabold text-[#3d4c60]">{channel}</span></div>)}</div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="rounded-[2rem] bg-gradient-to-br from-[#245b9e] via-[#347bb0] to-[#159b8e] px-7 py-12 text-center text-white shadow-[0_25px_70px_rgba(87,65,195,.2)] sm:px-14 sm:py-16"><p className="text-[10px] font-extrabold tracking-[.2em] text-white/70">ADVORA · AI MARKETING WORKSPACE</p><h2 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">{copy.ctaTitle}</h2><p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-white/80">{copy.ctaText}</p><Link href="/sign-up" className="mt-8 inline-flex rounded-full bg-white px-7 py-4 text-sm font-extrabold text-[#5239cd] transition hover:-translate-y-1 hover:bg-[#f3f0ff]">{copy.start} ↗</Link></div>
      </section>

      <section className="relative z-10 mx-auto max-w-4xl px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="text-center"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7057df]">{copy.faqEyebrow}</p><h2 className="mt-4 text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">{copy.faqTitle}</h2></div>
        <div className="mt-9 space-y-3">{[[copy.q1,copy.a1],[copy.q2,copy.a2],[copy.q3,copy.a3],[copy.q4,copy.a4]].map(([q,a])=><details key={q} className="group rounded-2xl border border-[#eeeaf5] bg-white p-5 open:shadow-[0_12px_35px_rgba(46,35,89,.05)]"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold text-[#302c48]">{q}<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f0edff] text-base text-[#7057df] transition group-open:rotate-45">+</span></summary><p className="mt-4 max-w-3xl text-sm leading-7 text-[#858196]">{a}</p></details>)}</div>
      </section>

      <footer className="relative z-10 border-t border-[#eeebf5] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <div><Brand /><p className="mt-3 text-xs text-[#89859b]">{copy.footerText}</p><p className="mt-2 text-[10px] text-[#aaa6b8]">© {new Date().getFullYear()} ADVORA. All rights reserved.</p></div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-bold text-[#77738a]"><a href="#about" className="hover:text-[#6246e5]">{copy.navAbout}</a><a href="#features" className="hover:text-[#6246e5]">{copy.navFeatures}</a><Link href="/sign-in" className="hover:text-[#6246e5]">{copy.signIn}</Link><Link href="/sign-up" className="hover:text-[#6246e5]">{copy.start}</Link><a href="tel:+255768799110" className="hover:text-[#6246e5]">0768799110</a></div>
        </div>
        <p className="mx-auto max-w-7xl px-5 pb-6 text-[10px] leading-5 text-[#aaa6b8] sm:px-8 lg:px-10">{copy.disclaimer}</p>
      </footer>
    </main>
  );
}

function SocialIcon({ channel }: { channel: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (channel === "Facebook") return <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label="Facebook"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8z"/></svg>;
  if (channel === "Instagram") return <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label="Instagram" {...common}><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.7" cy="6.6" r=".9" fill="currentColor" stroke="none"/></svg>;
  if (channel === "TikTok") return <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label="TikTok" fill="currentColor"><path d="M15.8 3c.3 2.1 1.5 3.4 3.7 3.6v3.2a8.3 8.3 0 0 1-3.7-1.1v6.6a5.8 5.8 0 1 1-5.8-5.8c.4 0 .8 0 1.2.1v3.3a2.7 2.7 0 1 0 1.5 2.4V3z"/></svg>;
  if (channel === "LinkedIn") return <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label="LinkedIn" fill="currentColor"><path d="M5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.5 9h3.4v11.5H3.5zm5.5 0h3.3v1.6h.1A3.6 3.6 0 0 1 15.7 8c3.5 0 4.2 2.3 4.2 5.2v7.3h-3.4V14c0-1.5 0-3.3-2-3.3s-2.2 1.6-2.2 3.2v6.6H9z"/></svg>;
  if (channel === "WhatsApp") return <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label="WhatsApp" {...common}><path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3.5 20l1.2-4.4a8.2 8.2 0 1 1 15.5-3.9Z"/><path d="M8.5 7.8c.3-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.8 1.9c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .7.6 1 1.4 1.8 2.5 2.4.3.2.5.2.7-.1l.8-.9c.2-.2.4-.3.7-.2l1.8.9c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.6-.6.5-1.3.7-2.1.5-1.1-.3-2.4-.9-3.8-2.2-1.2-1.1-2.1-2.5-2.4-3.5-.3-.9.1-2.1.7-2.8Z"/></svg>;
  return <svg viewBox="0 0 24 24" className="h-5 w-5" aria-label="X" fill="currentColor"><path d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3l-4.9-6.4L6.4 21H3.2l7.3-8.4L2.8 3h6.5l4.4 5.9zm-1.1 16h1.7L8.3 4.9H6.5z"/></svg>;
}

function BrandMarkMini() {
  return <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#17142d] text-lg font-black text-white"><span className="bg-gradient-to-br from-[#9a8aff] to-[#55d4c1] bg-clip-text text-transparent">A</span></span>;
}

function CreativeCard({ title, variant, label }: { title: string; variant: "lavender" | "mint" | "peach"; label: string }) {
  const palettes = {
    lavender: "from-[#dcd4ff] via-[#eee9ff] to-[#c7c2f8]",
    mint: "from-[#c7eee4] via-[#e7f8f2] to-[#b9e7dc]",
    peach: "from-[#ffe0d0] via-[#fff0e7] to-[#f5d1c0]",
  };
  return <article className="overflow-hidden rounded-[1.5rem] border border-[#eeeaf5] bg-white p-3 shadow-[0_12px_40px_rgba(46,35,89,.05)]"><div className={`relative flex aspect-[4/4.2] items-center justify-center overflow-hidden rounded-[1.1rem] bg-gradient-to-br ${palettes[variant]}`}><div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border-[22px] border-white/30" /><div className="absolute -bottom-10 -left-8 h-44 w-44 rounded-full bg-white/25 blur-2xl" /><div className="relative z-10 w-[76%] rounded-2xl border border-white/60 bg-white/75 p-5 text-center shadow-xl backdrop-blur"><span className="text-[8px] font-extrabold tracking-[.2em] text-[#756c9b]">ADVORA CREATIVE</span><p className="mt-5 text-2xl font-black leading-tight tracking-tight text-[#28233f]">{title}</p><p className="mt-3 text-[9px] leading-5 text-[#77718e]">Make your next campaign stand out.</p><span className="mt-4 inline-flex rounded-full bg-[#6246e5] px-4 py-2 text-[8px] font-extrabold text-white">DISCOVER MORE</span></div><span className="absolute bottom-4 right-4 text-[9px] font-extrabold tracking-widest text-[#625a82]/60">{label}</span></div><div className="flex items-center justify-between px-2 pb-1 pt-4"><p className="text-xs font-extrabold text-[#39354f]">{title}</p><span className="text-xs font-bold text-[#7057df]">✦ AI</span></div></article>;
}
