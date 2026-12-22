"use client";

import { useState } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/components/language-provider";

type LocaleCopy = {
  navProduct: string; navSolutions: string; navResources: string; navPricing: string; login: string; start: string;
  badge: string; hero1: string; hero2: string; heroText: string; primary: string; secondary: string; noCard: string; setup: string; global: string;
  platformLine: string; featuresEyebrow: string; featuresTitle: string; featuresText: string;
  featureTitles: string[]; featureTexts: string[];
  workflowEyebrow: string; workflowTitle: string; workflowText: string; steps: {title:string;text:string}[];
  studioEyebrow: string; studioTitle: string; studioText: string; studioCta: string;
  intelligenceEyebrow: string; intelligenceTitle: string; intelligenceText: string; intelligencePoints: string[];
  agentEyebrow: string; agentTitle: string; agentText: string; agentPrompt: string;
  analyticsEyebrow: string; analyticsTitle: string; analyticsText: string;
  integrationsEyebrow: string; integrationsTitle: string; integrationsText: string;
  pricingEyebrow: string; pricingTitle: string; pricingText: string; monthly: string; annual: string; save: string; plans: {name:string;description:string;price:string;features:string[];cta:string;popular?:boolean}[];
  faqEyebrow: string; faqTitle: string; faqs: {q:string;a:string}[];
  ctaTitle: string; ctaText: string; ctaButton: string; footerLine: string; product: string; company: string; resources: string; legal: string;
};

const en: LocaleCopy = {
  navProduct:"Product",navSolutions:"Solutions",navResources:"Resources",navPricing:"Pricing",login:"Log in",start:"Get started",
  badge:"THE COMPLETE AI MARKETING OPERATING SYSTEM",hero1:"Every marketing move.",hero2:"One intelligent system.",
  heroText:"Research your market, create standout ads, launch campaigns, publish content and optimize performance — all from one AI-powered workspace.",
  primary:"Start creating for free",secondary:"Explore the platform",noCard:"Start with a free workspace",setup:"Built for teams and growing brands",global:"Ready for global teams",
  platformLine:"CONNECT YOUR MARKETING WORKFLOW",featuresEyebrow:"ONE CONNECTED WORKSPACE",featuresTitle:"Everything your marketing team needs to move faster.",featuresText:"From the first competitor insight to the next campaign decision, ADVORA brings your essential marketing work together.",
  featureTitles:["AI Creative Studio","Ad Intelligence","Campaign Manager","Social Media Manager","AI Marketing Agents","Workflow Automation","Analytics & Reporting","Agency & Enterprise"],
  featureTexts:[
    "Create on-brand image ads, video concepts, UGC-style content and persuasive copy with AI.",
    "Explore public ads, study competitor messaging and organize creative inspiration in one place.",
    "Prepare, manage and monitor paid campaigns across connected advertising accounts.",
    "Plan content, manage connected channels and schedule posts from a unified calendar.",
    "Give your marketing team an AI copilot for research, planning, creation and reporting.",
    "Connect triggers, conditions, approvals and actions with flexible visual workflows.",
    "Bring channel metrics together and turn campaign data into useful business insights.",
    "Manage brands, clients, teams, approvals and reporting with workspace-level controls."
  ],
  workflowEyebrow:"FROM INSIGHT TO IMPACT",workflowTitle:"A smarter way to run the entire marketing cycle.",workflowText:"Move from research to execution without switching between disconnected tools.",
  steps:[
    {title:"Research the opportunity",text:"Understand your audience, explore competitor activity and identify creative angles."},
    {title:"Create with your brand",text:"Generate images, videos, UGC concepts and copy that follow your brand guidelines."},
    {title:"Plan and launch",text:"Build content calendars and prepare paid campaigns for review and approval."},
    {title:"Measure and improve",text:"Review results, compare creative performance and act on clear recommendations."}
  ],
  studioEyebrow:"ADVORA CREATIVE STUDIO",studioTitle:"Turn a product brief into a campaign-ready creative.",studioText:"Start with a product, a URL or a simple idea. Build ad concepts, headlines, captions and creative variations while keeping your brand identity in focus.",studioCta:"Explore AI Studio",
  intelligenceEyebrow:"ADVORA INTELLIGENCE",intelligenceTitle:"Know the market before you spend.",intelligenceText:"Organize competitor research and public advertising examples to understand messaging patterns, creative formats and opportunities worth testing.",intelligencePoints:["Save competitor profiles and research notes","Discover public advertising examples from permitted sources","Compare creative angles, offers and messaging","Turn insights into original campaign concepts"],
  agentEyebrow:"YOUR AI MARKETING COPILOT",agentTitle:"Describe the goal. Let ADVORA organize the work.",agentText:"Use natural language to brief your marketing assistant. It can coordinate research, creative tasks, campaign preparation and reporting — with your approval before important actions.",agentPrompt:"Build a launch campaign for my new product...",
  analyticsEyebrow:"PERFORMANCE, IN CONTEXT",analyticsTitle:"See what is happening across your marketing.",analyticsText:"Bring available platform metrics and your own business signals into clearer reports. Understand spend, reach, engagement and conversions with transparent data sources.",
  integrationsEyebrow:"CONNECTED MARKETING",integrationsTitle:"Bring your channels into one workflow.",integrationsText:"Connect supported social and advertising accounts using their official authorization flows. Available actions depend on each platform's API access and account permissions.",
  pricingEyebrow:"SIMPLE PLANS THAT SCALE",pricingTitle:"Choose a workspace for your next stage.",pricingText:"Start with the essentials and expand into deeper collaboration, automation and reporting as your team grows.",monthly:"Monthly",annual:"Yearly",save:"Save 2 months",
  plans:[
    {name:"Free",description:"Explore the ADVORA workspace.",price:"$0",features:["Core workspace","Limited AI usage","Basic brand and product library","Creative drafts"],cta:"Start free"},
    {name:"Starter",description:"For individuals and small businesses.",price:"$19",features:["More AI credits","AI copy and image tools","One brand workspace","Content planning"],cta:"Choose Starter"},
    {name:"Growth",description:"For growing brands and marketing teams.",price:"$49",features:["Expanded AI credits","Advanced creative workflows","Competitor research tools","Campaign and social management","Multiple brands"],cta:"Choose Growth",popular:true},
    {name:"Agency",description:"For agencies managing multiple clients.",price:"$199",features:["Multiple client workspaces","Team roles and approvals","Automation workflows","Advanced reporting","Priority support"],cta:"Choose Agency"}
  ],
  faqEyebrow:"GOOD TO KNOW",faqTitle:"Questions before you get started?",faqs:[
    {q:"What is ADVORA?",a:"ADVORA is an AI-powered advertising and marketing operating system designed to bring research, creative production, campaign workflows, publishing and analytics into one workspace."},
    {q:"Can ADVORA launch paid advertising campaigns?",a:"The platform is designed to prepare and manage campaigns through supported official APIs. Actual launch capabilities depend on each advertising platform's permissions, review requirements and your connected account."},
    {q:"Does ADVORA automatically publish social content?",a:"ADVORA is designed for scheduling and publishing through supported platform integrations. Each channel has its own API capabilities and authorization requirements."},
    {q:"Can agencies manage multiple clients?",a:"Yes. Agency workspaces are designed for separated client environments, team permissions, approval workflows and consolidated reporting."},
    {q:"Which languages does ADVORA support?",a:"The initial experience supports English and Swahili, with a localization structure that can be extended to additional languages."}
  ],
  ctaTitle:"Make every marketing move count.",ctaText:"Bring your research, creative work, campaigns and performance insights into one intelligent workspace.",ctaButton:"Create your free workspace",
  footerLine:"One intelligent system for the entire marketing journey.",product:"Product",company:"Company",resources:"Resources",legal:"Legal"
};

const sw: LocaleCopy = {
  ...en,
  navProduct:"Bidhaa",navSolutions:"Suluhisho",navResources:"Rasilimali",navPricing:"Bei",login:"Ingia",start:"Anza",
  badge:"MFUMO KAMILI WA MASOKO UNAOTUMIA AI",hero1:"Kila hatua ya masoko.",hero2:"Mfumo mmoja wenye akili.",
  heroText:"Chunguza soko, tengeneza matangazo yenye mvuto, simamia kampeni, chapisha maudhui na boresha matokeo — yote kupitia workspace moja ya AI.",
  primary:"Anza bure",secondary:"Gundua mfumo",noCard:"Anza na workspace ya bure",setup:"Umeundwa kwa timu na brand zinazokua",global:"Tayari kwa timu za kimataifa",
  platformLine:"UNGANISHA MTIRIRIKO WAKO WA MASOKO",featuresEyebrow:"WORKSPACE MOJA ILIYOUNGANISHWA",featuresTitle:"Kila kitu ambacho timu yako ya masoko inahitaji.",featuresText:"Kuanzia utafiti wa washindani hadi maamuzi ya kampeni, ADVORA inaunganisha kazi muhimu za masoko.",
  featureTitles:["AI Creative Studio","Ad Intelligence","Campaign Manager","Social Media Manager","AI Marketing Agents","Workflow Automation","Analytics & Reporting","Agency & Enterprise"],
  featureTexts:["Tengeneza matangazo ya picha, video, mawazo ya UGC na maandishi yanayoendana na brand yako.","Chunguza matangazo ya umma, ujumbe wa washindani na hifadhi mawazo ya ubunifu.","Andaa, simamia na fuatilia kampeni kupitia akaunti za matangazo zilizounganishwa.","Panga maudhui, simamia akaunti na ratibu machapisho sehemu moja.","Msaidizi wa AI kwa utafiti, mipango, ubunifu na ripoti za masoko.","Unganisha triggers, masharti, approvals na actions kwa visual workflows.","Kusanya metrics zinazopatikana na kuzigeuza kuwa maarifa ya biashara.","Simamia brand, wateja, timu, approvals na ripoti kwa udhibiti wa workspace."],
  workflowEyebrow:"KUTOKA UTAFITI HADI MATOKEO",workflowTitle:"Njia bora ya kusimamia mzunguko mzima wa masoko.",workflowText:"Hama kutoka utafiti hadi utekelezaji bila kurukaruka kati ya tools zisizounganishwa.",
  steps:[{title:"Chunguza fursa",text:"Elewa hadhira, chunguza matangazo ya washindani na tafuta mawazo ya ubunifu."},{title:"Tengeneza kwa brand yako",text:"Tengeneza picha, video, mawazo ya UGC na maandishi yanayofuata miongozo ya brand."},{title:"Panga na zindua",text:"Tengeneza content calendar na andaa kampeni kwa ukaguzi na idhini."},{title:"Pima na boresha",text:"Kagua matokeo, linganisha creatives na tumia mapendekezo yenye data."}],
  studioEyebrow:"ADVORA CREATIVE STUDIO",studioTitle:"Geuza maelezo ya bidhaa kuwa ubunifu ulio tayari kwa kampeni.",studioText:"Anza na bidhaa, link au wazo. Tengeneza ad concepts, headlines, captions na creative variations huku ukihifadhi utambulisho wa brand yako.",studioCta:"Gundua AI Studio",
  intelligenceEyebrow:"ADVORA INTELLIGENCE",intelligenceTitle:"Ijue market kabla hujatumia bajeti.",intelligenceText:"Panga utafiti wa washindani na mifano ya matangazo ya umma ili kuelewa ujumbe, formats na fursa za kujaribu.",intelligencePoints:["Hifadhi profiles za washindani na research notes","Gundua matangazo ya umma kupitia vyanzo vinavyoruhusiwa","Linganisha creative angles, offers na ujumbe","Geuza insights kuwa mawazo mapya ya kampeni"],
  agentEyebrow:"MDAIDIZI WAKO WA MASOKO WA AI",agentTitle:"Eleza lengo. ADVORA ipange kazi.",agentText:"Elekeza msaidizi wako wa masoko kwa lugha ya kawaida. Anaweza kuratibu utafiti, ubunifu, maandalizi ya kampeni na ripoti — kwa idhini yako kabla ya hatua muhimu.",agentPrompt:"Andaa kampeni ya uzinduzi wa bidhaa yangu...",
  analyticsEyebrow:"MATOKEO YENYE MUKTADHA",analyticsTitle:"Ona kinachoendelea kwenye masoko yako.",analyticsText:"Unganisha metrics zinazopatikana na taarifa za biashara yako. Elewa matumizi, reach, engagement na conversions kwa uwazi wa vyanzo vya data.",
  integrationsEyebrow:"UNGANISHA CHANNELS",integrationsTitle:"Leta channels zako kwenye mtiririko mmoja.",integrationsText:"Unganisha akaunti zinazoungwa mkono kupitia official authorization flows. Uwezo wa kila channel hutegemea API na ruhusa za akaunti.",
  pricingEyebrow:"BEI RAHISI INAYOKUA NA BIASHARA",pricingTitle:"Chagua workspace kwa hatua yako inayofuata.",pricingText:"Anza na zana muhimu na ongeza collaboration, automation na reporting kadri timu inavyokua.",monthly:"Kwa mwezi",annual:"Kwa mwaka",save:"Okoa miezi 2",
  plans:[{name:"Free",description:"Fahamu ADVORA workspace.",price:"$0",features:["Core workspace","AI usage yenye kikomo","Brand na product library ya msingi","Creative drafts"],cta:"Anza bure"},{name:"Starter",description:"Kwa mtu binafsi na biashara ndogo.",price:"$19",features:["AI credits zaidi","AI copy na image tools","Workspace moja ya brand","Content planning"],cta:"Chagua Starter"},{name:"Growth",description:"Kwa brand na timu zinazokua.",price:"$49",features:["AI credits zilizoongezwa","Advanced creative workflows","Competitor research tools","Campaign na social management","Brand nyingi"],cta:"Chagua Growth",popular:true},{name:"Agency",description:"Kwa agencies zenye wateja wengi.",price:"$199",features:["Client workspaces nyingi","Team roles na approvals","Automation workflows","Advanced reporting","Priority support"],cta:"Chagua Agency"}],
  faqEyebrow:"TAARIFA MUHIMU",faqTitle:"Maswali kabla ya kuanza?",faqs:[{q:"ADVORA ni nini?",a:"ADVORA ni mfumo wa matangazo na masoko unaotumia AI kuunganisha utafiti, creative production, campaigns, publishing na analytics kwenye workspace moja."},{q:"Je, ADVORA inaweza kuzindua paid campaigns?",a:"Mfumo umeandaliwa kusimamia campaigns kupitia official APIs zinazoungwa mkono. Uwezo wa kuzindua hutegemea ruhusa, review requirements na akaunti yako."},{q:"Je, ADVORA inaweza kuchapisha maudhui moja kwa moja?",a:"ADVORA imeundwa kwa scheduling na publishing kupitia integrations zinazoungwa mkono. Kila platform ina uwezo na masharti yake."},{q:"Je, agency inaweza kusimamia wateja wengi?",a:"Ndiyo. Agency workspaces zimekusudiwa kutenganisha mazingira ya wateja, roles, approvals na reporting."},{q:"ADVORA inasaidia lugha gani?",a:"Toleo la mwanzo lina Kiingereza na Kiswahili, na linaweza kupanuliwa kwa lugha nyingine."}],
  ctaTitle:"Fanya kila hatua ya masoko ihesabike.",ctaText:"Unganisha utafiti, ubunifu, kampeni na maarifa ya matokeo kwenye workspace moja yenye akili.",ctaButton:"Fungua workspace yako bure",
  footerLine:"Mfumo mmoja wenye akili kwa safari nzima ya masoko.",product:"Bidhaa",company:"Kampuni",resources:"Rasilimali",legal:"Sheria"
};

const featureIcons = ["✦","◎","◈","▦","✧","⌘","▥","◇"];
const channels = ["Meta","Google Ads","TikTok","LinkedIn","YouTube","Instagram","X"];

export default function Home() {
  const { locale } = useLanguage();
  const c = locale === "sw" ? sw : en;
  const [annual,setAnnual] = useState(false);
  const [menuOpen,setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9fd] text-[#17142d]">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#100d22]/95 text-white backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <Brand light />
          <nav className="hidden items-center gap-8 lg:flex">
            <a href="#product" className="text-sm font-semibold text-white/75 hover:text-white">{c.navProduct}</a>
            <a href="#solutions" className="text-sm font-semibold text-white/75 hover:text-white">{c.navSolutions}</a>
            <a href="#resources" className="text-sm font-semibold text-white/75 hover:text-white">{c.navResources}</a>
            <a href="#pricing" className="text-sm font-semibold text-white/75 hover:text-white">{c.navPricing}</a>
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitcher />
            <Link href="/sign-in" className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10">{c.login}</Link>
            <Link href="/sign-up" className="rounded-full bg-gradient-to-r from-[#8652f6] to-[#6336e9] px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-violet-950/40 hover:brightness-110">{c.start} ↗</Link>
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            <LanguageSwitcher />
            <button type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={()=>setMenuOpen(v=>!v)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 text-xl">{menuOpen?"×":"☰"}</button>
          </div>
        </div>
        {menuOpen && <nav className="grid gap-1 border-t border-white/10 bg-[#100d22] px-5 py-4 lg:hidden">
          {[[c.navProduct,"#product"],[c.navSolutions,"#solutions"],[c.navResources,"#resources"],[c.navPricing,"#pricing"]].map(([label,href])=><a key={href} href={href} onClick={()=>setMenuOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-white/85 hover:bg-white/10">{label}</a>)}
          <Link href="/sign-in" className="px-3 py-3 text-sm font-semibold text-white/85">{c.login}</Link>
          <Link href="/sign-up" className="mt-1 rounded-full bg-[#7545ef] px-4 py-3 text-center text-sm font-extrabold text-white">{c.start} ↗</Link>
        </nav>}
      </header>

      <section className="relative isolate overflow-hidden bg-[#100d22] text-white">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-40 top-20 h-[34rem] w-[34rem] rounded-full bg-[#6336e9]/35 blur-[120px]"/>
          <div className="absolute -right-20 -top-40 h-[40rem] w-[40rem] rounded-full bg-[#a044ed]/25 blur-[130px]"/>
          <div className="absolute bottom-0 left-1/3 h-48 w-2/3 bg-gradient-to-r from-transparent via-[#4f36d8]/20 to-transparent blur-3xl"/>
          <div className="absolute inset-0 opacity-[.08]" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.18) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.18) 1px,transparent 1px)",backgroundSize:"54px 54px"}}/>
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[.88fr_1.12fr] lg:px-10 lg:pb-24 lg:pt-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/25 bg-violet-300/10 px-4 py-2 text-[10px] font-extrabold tracking-[.16em] text-violet-100"><span className="text-violet-300">✦</span>{c.badge}</span>
            <h1 className="mt-7 text-[2.85rem] font-extrabold leading-[1.04] tracking-[-.055em] sm:text-6xl lg:text-[4.35rem]">{c.hero1}<br/><span className="bg-gradient-to-r from-[#c8a7ff] via-[#9b73ff] to-[#67d7ed] bg-clip-text text-transparent">{c.hero2}</span></h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-[#c5bfd8] sm:text-lg">{c.heroText}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/sign-up" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#8b4cf6] to-[#6338e8] px-7 py-4 text-sm font-extrabold text-white shadow-[0_14px_45px_rgba(112,66,235,.35)] transition hover:-translate-y-1 hover:brightness-110">{c.primary}<span className="text-lg">→</span></Link>
              <a href="#product" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-white/25 bg-white/[.04] px-7 py-4 text-sm font-bold text-white transition hover:bg-white/10"><span className="grid h-6 w-6 place-items-center rounded-full bg-white/10 text-[10px]">▶</span>{c.secondary}</a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#b6afca]"><span>✓ {c.noCard}</span><span>✓ {c.setup}</span><span>✓ {c.global}</span></div>
          </div>

          <div className="relative mx-auto w-full max-w-[700px]">
            <div className="absolute -inset-10 rounded-[4rem] bg-gradient-to-br from-violet-600/40 via-fuchsia-500/20 to-cyan-400/20 blur-[70px]"/>
            <div className="relative rounded-[1.8rem] border border-white/15 bg-[#17132d]/95 p-3 shadow-[0_35px_100px_rgba(0,0,0,.55)] sm:p-4">
              <div className="flex items-center justify-between border-b border-white/10 px-2 pb-3">
                <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-[#a477ff] to-[#6138e6] font-black">A</span><div><p className="text-xs font-extrabold">ADVORA</p><p className="text-[9px] text-white/45">Marketing Command Center</p></div></div>
                <div className="flex gap-1.5"><span className="h-2 w-2 rounded-full bg-[#ff777d]"/><span className="h-2 w-2 rounded-full bg-[#ffc65d]"/><span className="h-2 w-2 rounded-full bg-[#58d6a1]"/></div>
              </div>
              <div className="grid grid-cols-[92px_1fr] gap-3 pt-3 sm:grid-cols-[132px_1fr] sm:gap-4">
                <aside className="space-y-1 rounded-xl bg-[#100d22] p-2">
                  {["Dashboard","AI Studio","Intelligence","Campaigns","Social","Automation","Analytics"].map((item,i)=><div key={item} className={"flex items-center gap-2 rounded-lg px-2 py-2 text-[8px] font-bold sm:text-[9px] "+(i===0?"bg-[#7545ef] text-white":"text-white/55")}><span>{["⌂","✦","◎","◈","▦","⌘","▥"][i]}</span><span className="truncate">{item}</span></div>)}
                  <div className="mt-5 rounded-lg border border-violet-300/15 bg-violet-400/10 p-2"><p className="text-[8px] font-bold text-violet-200">AI COPILOT</p><p className="mt-1 text-[7px] leading-4 text-white/50">Your marketing team, powered by AI.</p></div>
                </aside>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2"><div><p className="text-[9px] text-white/45">Workspace overview</p><p className="mt-1 text-sm font-extrabold sm:text-base">Good morning, team</p></div><span className="rounded-lg border border-white/10 px-2 py-1 text-[8px] text-white/55">Last 30 days⌄</span></div>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["Ad spend","$8,420"],["Reach","1.28M"],["Conversions","3,842"],["Campaigns","12"]].map(([label,value],i)=><div key={label} className="rounded-xl border border-white/10 bg-white/[.04] p-2.5"><p className="text-[8px] text-white/45">{label}</p><p className="mt-1 text-sm font-extrabold sm:text-base">{value}</p><p className="mt-1 text-[7px] text-emerald-300">{["Connected data","Across channels","Reported results","In progress"][i]}</p></div>)}</div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[1.3fr_.7fr]">
                    <div className="rounded-xl border border-white/10 bg-white/[.035] p-3"><div className="flex items-center justify-between"><p className="text-[9px] font-bold">Campaign performance</p><span className="text-[8px] text-violet-200">Overview</span></div><div className="mt-4 flex h-28 items-end gap-1.5 border-b border-l border-white/10 px-2 pb-1">{[24,35,29,48,41,58,52,76,65,91,82,100].map((h,i)=><div key={i} className="flex-1 rounded-t-sm bg-gradient-to-t from-[#6338e8] to-[#b58cff]" style={{height:h+"%"}}/>)}</div><div className="mt-2 flex justify-between text-[7px] text-white/35"><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span></div></div>
                    <div className="rounded-xl border border-white/10 bg-white/[.035] p-3"><p className="text-[9px] font-bold">Create with AI</p><div className="mt-3 grid grid-cols-2 gap-2">{[["✦","Image"],["▶","Video"],["T","Copy"],["◎","UGC"]].map(([icon,label])=><div key={label} className="rounded-lg bg-violet-400/10 px-2 py-3 text-center"><span className="text-lg text-violet-200">{icon}</span><p className="mt-1 text-[8px] font-bold">{label}</p></div>)}</div></div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-300/20 bg-violet-400/[.08] px-3 py-2.5"><span className="text-[8px] font-bold text-violet-100">✦ AI insight · Review your top creative this week</span><span className="rounded-full bg-violet-400/20 px-2 py-1 text-[7px] font-bold text-violet-100">View insight →</span></div>
                </div>
              </div>
            </div>
            <div className="absolute -right-3 top-10 hidden rounded-xl border border-violet-200/20 bg-[#21183d] px-3 py-2 text-[9px] font-bold text-violet-100 shadow-xl sm:block">✦ AI Ad Studio</div>
            <div className="absolute -bottom-5 -left-4 hidden rounded-xl border border-cyan-200/20 bg-[#15243a] px-3 py-2 text-[9px] font-bold text-cyan-100 shadow-xl sm:block">↗ Multi-channel workflow</div>
          </div>
        </div>
        <div className="relative mx-auto max-w-7xl px-5 pb-10 sm:px-8 lg:px-10">
          <p className="text-center text-[9px] font-extrabold tracking-[.2em] text-white/45">{c.platformLine}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-9 gap-y-4 text-sm font-extrabold text-white/75 sm:gap-x-12">{channels.map((channel,i)=><span key={channel} className="flex items-center gap-2"><PlatformMark index={i}/>{channel}</span>)}</div>
          <p className="mx-auto mt-4 max-w-3xl text-center text-[10px] leading-5 text-white/35">{c.integrationsText}</p>
        </div>
      </section>

      <section id="product" className="bg-white px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.featuresEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{c.featuresTitle}</h2><p className="mt-5 text-sm leading-8 text-[#77738a] sm:text-base">{c.featuresText}</p></div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{c.featureTitles.map((title,i)=><article key={title} className="group rounded-[1.5rem] border border-[#eeeaf7] bg-[#fcfbff] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:bg-white hover:shadow-[0_20px_50px_rgba(70,48,130,.09)]"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#f0eaff] to-[#e5e9ff] text-2xl font-bold text-[#7545ef]">{featureIcons[i]}</span><h3 className="mt-6 text-base font-extrabold">{title}</h3><p className="mt-3 text-sm leading-7 text-[#77738a]">{c.featureTexts[i]}</p><a href="#solutions" className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-[#7545ef]">{c.secondary} <span>→</span></a></article>)}</div>
        </div>
      </section>

      <section id="solutions" className="bg-[#f5f2fb] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.workflowEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{c.workflowTitle}</h2><p className="mt-5 max-w-xl text-sm leading-8 text-[#77738a]">{c.workflowText}</p><Link href="/sign-up" className="mt-8 inline-flex rounded-full bg-[#7545ef] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-[#6336d9]">{c.primary} →</Link></div>
          <div className="grid gap-3 sm:grid-cols-2">{c.steps.map((step,i)=><article key={step.title} className={"rounded-[1.5rem] border border-white p-6 shadow-sm "+(i===0?"bg-[#17132d] text-white":"bg-white text-[#17142d]")}><span className={"grid h-10 w-10 place-items-center rounded-xl text-sm font-extrabold "+(i===0?"bg-violet-400/20 text-violet-200":"bg-[#f0eaff] text-[#7545ef]")}>0{i+1}</span><h3 className="mt-7 text-base font-extrabold">{step.title}</h3><p className={"mt-3 text-sm leading-7 "+(i===0?"text-white/60":"text-[#77738a]")}>{step.text}</p></article>)}</div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#17132d] p-6 text-white shadow-[0_25px_70px_rgba(43,28,91,.18)] sm:p-9">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet-500/30 blur-[70px]"/>
            <div className="relative"><div className="flex items-center justify-between"><span className="text-[10px] font-extrabold tracking-[.18em] text-violet-200">{c.studioEyebrow}</span><span className="rounded-full bg-violet-400/15 px-3 py-1.5 text-[9px] font-bold text-violet-100">✦ AI POWERED</span></div><div className="mt-7 grid gap-4 sm:grid-cols-[1fr_.85fr]"><div className="rounded-2xl border border-white/10 bg-white/[.05] p-4"><p className="text-xs font-extrabold">Product brief</p><div className="mt-4 rounded-xl bg-white/[.06] p-3"><p className="text-[9px] text-white/40">PRODUCT NAME</p><p className="mt-2 text-xs font-bold">Aurora wireless headphones</p></div><div className="mt-3 rounded-xl bg-white/[.06] p-3"><p className="text-[9px] text-white/40">CAMPAIGN GOAL</p><p className="mt-2 text-xs font-bold">Drive product discovery</p></div><div className="mt-4 flex flex-wrap gap-2">{["Image ad","Video concept","Ad copy"].map(x=><span key={x} className="rounded-full border border-violet-200/20 bg-violet-300/10 px-2.5 py-1.5 text-[8px] font-bold text-violet-100">{x}</span>)}</div><div className="mt-5 rounded-xl bg-gradient-to-r from-[#8652f6] to-[#6336e9] px-4 py-3 text-center text-[10px] font-extrabold">Generate creative ✦</div></div><div className="rounded-2xl bg-gradient-to-br from-[#d9c9ff] via-[#e9e2ff] to-[#c9f0e9] p-4 text-[#21183d]"><div className="flex aspect-[4/5] flex-col justify-between rounded-xl border border-white/60 bg-white/35 p-4"><span className="text-[8px] font-extrabold tracking-[.2em]">AURORA AUDIO</span><div className="text-center"><div className="mx-auto grid h-32 w-32 place-items-center rounded-full bg-gradient-to-br from-[#9270ed] to-[#4a3a9e] text-6xl text-white shadow-xl">◖</div><p className="mt-5 text-xl font-black leading-tight">Sound<br/>without limits.</p></div><span className="self-center rounded-full bg-[#21183d] px-4 py-2 text-[8px] font-extrabold text-white">DISCOVER MORE</span></div><p className="mt-3 text-center text-[8px] font-extrabold tracking-widest">CREATIVE PREVIEW · CONCEPT</p></div></div></div>
          </div>
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.studioEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{c.studioTitle}</h2><p className="mt-6 text-sm leading-8 text-[#77738a]">{c.studioText}</p><div className="mt-7 flex flex-wrap gap-2">{["On-brand image ads","Video concepts","UGC-style ideas","Headlines & captions"].map(tag=><span key={tag} className="rounded-full border border-[#e9e3f7] bg-[#faf8ff] px-3 py-2 text-[10px] font-bold text-[#67558f]">{tag}</span>)}</div><Link href="/sign-up" className="mt-8 inline-flex rounded-full border border-[#d8cafa] px-6 py-3.5 text-sm font-extrabold text-[#7545ef] transition hover:bg-[#f6f1ff]">{c.studioCta} →</Link></div>
        </div>
      </section>

      <section id="resources" className="bg-[#100d22] px-5 py-20 text-white sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-violet-200">{c.intelligenceEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{c.intelligenceTitle}</h2><p className="mt-6 text-sm leading-8 text-[#c5bfd8]">{c.intelligenceText}</p><ul className="mt-7 space-y-4">{c.intelligencePoints.map(point=><li key={point} className="flex gap-3 text-sm text-white/80"><span className="text-emerald-300">✓</span>{point}</li>)}</ul></div>
          <div className="rounded-[1.8rem] border border-white/10 bg-white/[.05] p-4 sm:p-6"><div className="flex items-center justify-between border-b border-white/10 pb-4"><div><p className="text-xs font-extrabold">Competitor research board</p><p className="mt-1 text-[9px] text-white/45">Saved public examples · concept preview</p></div><span className="rounded-full bg-violet-400/15 px-3 py-1.5 text-[8px] font-bold text-violet-100">INTELLIGENCE</span></div><div className="mt-5 grid grid-cols-2 gap-3">{[["Creative angle","Lifestyle"],["Format","Short video"],["Message","Product benefit"],["Offer type","Seasonal offer"]].map(([a,b],i)=><div key={a} className="rounded-xl border border-white/10 bg-[#17132d] p-4"><p className="text-[8px] font-bold tracking-wider text-white/40">{a}</p><p className="mt-2 text-sm font-extrabold">{b}</p><p className="mt-2 text-[8px] text-violet-200">{["Research note","Public example","Observed pattern","Idea to test"][i]}</p></div>)}</div><div className="mt-4 rounded-xl bg-gradient-to-r from-violet-500/20 to-cyan-400/10 p-4"><p className="text-[9px] font-extrabold text-violet-100">ADVORA INSIGHT</p><p className="mt-2 text-xs leading-6 text-white/70">Turn observations into original creative experiments. Validate performance with your own campaign data.</p></div></div>
        </div>
      </section>

      <section className="bg-[#f5f2fb] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.agentEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{c.agentTitle}</h2><p className="mt-6 text-sm leading-8 text-[#77738a]">{c.agentText}</p><div className="mt-7 flex flex-wrap gap-2">{["Research","Create","Plan","Analyze"].map(x=><span key={x} className="rounded-full bg-white px-3 py-2 text-[10px] font-bold text-[#68568e] shadow-sm">{x}</span>)}</div></div>
          <div className="rounded-[1.8rem] border border-white bg-white p-5 shadow-[0_25px_65px_rgba(62,43,119,.09)] sm:p-7"><div className="flex items-center gap-3 border-b border-[#f0edf7] pb-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#8b4cf6] to-[#6338e8] text-lg text-white">✦</span><div><p className="text-sm font-extrabold">ADVORA AI Copilot</p><p className="text-[9px] text-[#9690a7]">Marketing assistant · Concept preview</p></div><span className="ml-auto rounded-full bg-[#eaf8f2] px-3 py-1.5 text-[8px] font-extrabold text-[#238768]">READY</span></div><div className="mt-6 max-w-[85%] rounded-2xl rounded-tl-sm bg-[#f4f0ff] p-4 text-xs leading-6 text-[#45386c]">{c.agentPrompt}</div><div className="ml-auto mt-4 max-w-[88%] rounded-2xl rounded-tr-sm bg-[#17132d] p-4 text-xs leading-6 text-white/85">I can research the market, prepare creative directions and build a campaign draft. You will review the plan before anything is published or launched.</div><div className="mt-6 flex items-center justify-between rounded-xl border border-[#eeeaf7] px-4 py-3"><span className="text-[10px] text-[#9690a7]">Ask ADVORA to plan, create or analyze...</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#7545ef] text-white">↑</span></div><p className="mt-3 text-[8px] leading-4 text-[#a5a0b3]">Illustrative interface. AI actions and integrations depend on enabled services and user approval.</p></div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.analyticsEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-.045em] sm:text-5xl">{c.analyticsTitle}</h2><p className="mt-6 text-sm leading-8 text-[#77738a]">{c.analyticsText}</p><Link href="/sign-up" className="mt-8 inline-flex rounded-full bg-[#7545ef] px-6 py-3.5 text-sm font-extrabold text-white hover:bg-[#6336d9]">{c.primary} →</Link></div>
          <div className="rounded-[1.8rem] border border-[#eeeaf7] bg-[#fcfbff] p-5 shadow-[0_20px_60px_rgba(62,43,119,.07)] sm:p-7"><div className="flex items-center justify-between"><div><p className="text-xs font-extrabold">Marketing performance</p><p className="mt-1 text-[9px] text-[#9690a7]">Illustrative dashboard · Sample data</p></div><span className="rounded-lg bg-white px-3 py-2 text-[9px] font-bold text-[#77738a]">Last 30 days⌄</span></div><div className="mt-5 grid grid-cols-3 gap-2">{[["Reach","128K"],["Clicks","8.4K"],["Conversions","642"]].map(([a,b])=><div key={a} className="rounded-xl border border-[#eeeaf7] bg-white p-3"><p className="text-[8px] text-[#9690a7]">{a}</p><p className="mt-2 text-lg font-extrabold text-[#21183d]">{b}</p></div>)}</div><div className="mt-4 rounded-xl border border-[#eeeaf7] bg-white p-4"><div className="flex justify-between text-[9px] font-bold"><span>Performance trend</span><span className="text-[#7545ef]">Cross-channel view</span></div><div className="mt-5 flex h-36 items-end gap-2 border-b border-l border-[#eeeaf7] px-2 pb-1">{[30,42,38,58,48,70,63,85,76,92,82,100].map((h,i)=><div key={i} className="flex-1 rounded-t-sm bg-gradient-to-t from-[#7545ef] to-[#c0a7ff]" style={{height:h+"%"}}/>)}</div><div className="mt-3 flex justify-between text-[8px] text-[#aaa4b8]"><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span></div></div></div>
        </div>
      </section>

      <section className="bg-[#f5f2fb] px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl text-center"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.integrationsEyebrow}</p><h2 className="mt-4 text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">{c.integrationsTitle}</h2><p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#77738a]">{c.integrationsText}</p><div className="mt-9 flex flex-wrap items-center justify-center gap-3">{channels.map((channel,i)=><div key={channel} className="flex items-center gap-2 rounded-full border border-white bg-white px-4 py-3 text-xs font-extrabold text-[#49435e] shadow-sm"><PlatformMark index={i}/>{channel}</div>)}</div></div>
      </section>

      <section id="pricing" className="bg-white px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.pricingEyebrow}</p><h2 className="mt-5 text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">{c.pricingTitle}</h2><p className="mt-5 text-sm leading-8 text-[#77738a]">{c.pricingText}</p><div className="mt-7 inline-flex items-center gap-1 rounded-full border border-[#eeeaf7] bg-[#faf9fd] p-1"><button type="button" onClick={()=>setAnnual(false)} className={"rounded-full px-4 py-2 text-xs font-extrabold "+(!annual?"bg-[#7545ef] text-white shadow":"text-[#77738a]")}>{c.monthly}</button><button type="button" onClick={()=>setAnnual(true)} className={"rounded-full px-4 py-2 text-xs font-extrabold "+(annual?"bg-[#7545ef] text-white shadow":"text-[#77738a]")}>{c.annual} · {c.save}</button></div></div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{c.plans.map(plan=><article key={plan.name} className={"relative flex flex-col rounded-[1.6rem] border p-6 "+(plan.popular?"border-[#7545ef] bg-[#17132d] text-white shadow-[0_25px_65px_rgba(76,48,150,.18)]":"border-[#eeeaf7] bg-[#fcfbff] text-[#17142d]")}>{plan.popular&&<span className="absolute -top-3 right-6 rounded-full bg-gradient-to-r from-[#9b72ff] to-[#7545ef] px-3 py-1.5 text-[9px] font-extrabold text-white">MOST POPULAR</span>}<h3 className="text-lg font-extrabold">{plan.name}</h3><p className={"mt-2 min-h-10 text-xs leading-5 "+(plan.popular?"text-white/55":"text-[#77738a]")}>{plan.description}</p><div className="mt-5 flex items-end gap-1"><span className="text-4xl font-black tracking-tight">{annual ? ({ Free: "$0", Starter: "$15.83", Growth: "$40.83", Agency: "$165.83" } as Record<string, string>)[plan.name] : plan.price}</span><span className={"pb-1 text-[10px] "+(plan.popular?"text-white/50":"text-[#9690a7]")}>/ {annual?"month, billed yearly":"month"}</span></div><ul className="mt-7 flex-1 space-y-3">{plan.features.map(feature=><li key={feature} className={"flex gap-2 text-xs "+(plan.popular?"text-white/80":"text-[#5f5a70]")}><span className="font-black text-emerald-500">✓</span>{feature}</li>)}</ul><Link href="/sign-up" className={"mt-8 inline-flex min-h-11 items-center justify-center rounded-full px-4 py-3 text-xs font-extrabold transition "+(plan.popular?"bg-white text-[#6336d9] hover:bg-violet-100":"border border-[#dcd4ef] bg-white text-[#5d3bc8] hover:border-[#7545ef] hover:bg-[#f7f3ff]")}>{plan.cta} →</Link></article>)}</div><p className="mt-5 text-center text-[10px] leading-5 text-[#9b96a9]">Pricing shown is an initial proposal and may change before public launch. Features and usage limits depend on the selected plan.</p>
        </div>
      </section>

      <section id="faq" className="bg-white px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28">
        <div className="mx-auto max-w-4xl"><div className="text-center"><p className="text-[10px] font-extrabold tracking-[.2em] text-[#7545ef]">{c.faqEyebrow}</p><h2 className="mt-4 text-3xl font-extrabold tracking-[-.04em] sm:text-4xl">{c.faqTitle}</h2></div><div className="mt-9 space-y-3">{c.faqs.map(item=><details key={item.q} className="group rounded-2xl border border-[#eeeaf7] bg-[#fcfbff] p-5 open:bg-white open:shadow-sm"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold">{item.q}<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f0eaff] text-lg text-[#7545ef] transition group-open:rotate-45">+</span></summary><p className="mt-4 max-w-3xl text-sm leading-7 text-[#77738a]">{item.a}</p></details>)}</div></div>
      </section>

      <section className="px-5 pb-20 sm:px-8 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#17132d] px-7 py-14 text-center text-white shadow-[0_25px_75px_rgba(53,35,108,.18)] sm:px-14 sm:py-20"><div className="pointer-events-none absolute -left-20 -top-32 h-80 w-80 rounded-full bg-violet-600/35 blur-[90px]"/><div className="pointer-events-none absolute -right-20 -bottom-36 h-80 w-80 rounded-full bg-cyan-500/20 blur-[90px]"/><div className="relative"><p className="text-[10px] font-extrabold tracking-[.2em] text-violet-200">ADVORA · AI MARKETING OPERATING SYSTEM</p><h2 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-[-.045em] sm:text-5xl">{c.ctaTitle}</h2><p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-white/65">{c.ctaText}</p><Link href="/sign-up" className="mt-8 inline-flex rounded-full bg-gradient-to-r from-[#8b4cf6] to-[#6338e8] px-7 py-4 text-sm font-extrabold text-white shadow-lg shadow-violet-950/40 hover:brightness-110">{c.ctaButton} →</Link></div></div>
      </section>

      <footer className="border-t border-[#eeeaf7] bg-[#100d22] px-5 py-12 text-white sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]"><div><Brand light/><p className="mt-5 max-w-xs text-xs leading-6 text-white/50">{c.footerLine}</p><p className="mt-6 text-[10px] text-white/35">© {new Date().getFullYear()} ADVORA. All rights reserved.</p></div><FooterColumn title={c.product} links={[["AI Creative Studio","#product"],["Ad Intelligence","#resources"],["Campaign Manager","#product"],["Analytics","#resources"]]}/><FooterColumn title={c.company} links={[["About ADVORA","#product"],["Solutions","#solutions"],["Pricing","#pricing"],["Contact","mailto:hello@advora.ai"]]}/><FooterColumn title={c.legal} links={[["FAQs","#faq"],["Pricing","#pricing"],["Sign in","/sign-in"],["Create account","/sign-up"]]}/></div>
      </footer>
    </main>
  );
}

function FooterColumn({title,links}:{title:string;links:[string,string][]}) {
  return <div><h3 className="text-xs font-extrabold text-white">{title}</h3><ul className="mt-5 space-y-3">{links.map(([label,href])=><li key={label}>{href.startsWith("/")?<Link href={href} className="text-xs text-white/50 transition hover:text-white">{label}</Link>:<a href={href} className="text-xs text-white/50 transition hover:text-white">{label}</a>}</li>)}</ul></div>;
}

function PlatformMark({index}:{index:number}) {
  const marks = ["M","G","♪","in","▶","◎","𝕏"];
  const colors = ["#67a5ff","#4c8bf5","#161616","#0a66c2","#e53935","#c13584","#171717"];
  return <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-md text-[10px] font-black" style={{backgroundColor:colors[index],color:"#fff"}}>{marks[index]}</span>;
}
