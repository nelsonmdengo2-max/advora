import Link from "next/link";

type BrandProps = { compact?: boolean; light?: boolean; href?: string; className?: string };

export function BrandMark({ className = "h-10 w-10" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <defs><linearGradient id="advora-gradient" x1="5" y1="4" x2="43" y2="44" gradientUnits="userSpaceOnUse"><stop stopColor="#63E6FF"/><stop offset="1" stopColor="#5675FF"/></linearGradient></defs>
    <rect x="1" y="1" width="46" height="46" rx="14" fill="#101D36" stroke="#8ADFFF" strokeOpacity=".2"/>
    <path d="M10 34.5 21.1 11.7c1.1-2.2 4.3-2.2 5.4 0l11.5 22.8h-8.2L24 21.3l-5.5 13.2H10Z" fill="url(#advora-gradient)"/>
    <path d="M25.5 29.2h12.2" stroke="#B6F36A" strokeWidth="3.4" strokeLinecap="round"/>
    <path d="m33.6 24.8 4.5 4.4-4.5 4.4" stroke="#B6F36A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function Brand({ compact = false, light = false, href = "/", className = "" }: BrandProps) {
  return <Link href={href} aria-label="ADVORA home" className={"inline-flex items-center gap-3 " + className}>
    <BrandMark className="h-10 w-10 shrink-0"/>
    {!compact && <span className={"text-[1.3rem] font-extrabold tracking-[.16em] " + (light ? "text-white" : "text-[#101D36]")}>ADVORA<span className="text-[#648BFF]">.</span></span>}
  </Link>;
}
