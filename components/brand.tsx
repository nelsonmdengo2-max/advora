import Link from "next/link";

type BrandProps = { compact?: boolean; light?: boolean; href?: string; className?: string; showDescriptor?: boolean };

export function BrandMark({ className = "h-10 w-10" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 64 64" fill="none" role="img" aria-label="ADVORA">
    <defs>
      <linearGradient id="advora-ribbon-gradient" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse"><stop stopColor="#D946EF"/><stop offset=".48" stopColor="#8B35F5"/><stop offset="1" stopColor="#38BDF8"/></linearGradient>
      <linearGradient id="advora-sheen-gradient" x1="14" y1="44" x2="48" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#C026D3"/><stop offset="1" stopColor="#60A5FA"/></linearGradient>
    </defs>
    <path d="M7.5 48.8 24.2 15.2c2.8-5.7 10.9-5.7 13.7 0l18.6 33.6H43.2L31.1 26.1 19.8 48.8H7.5Z" fill="url(#advora-ribbon-gradient)"/>
    <path d="M13.5 49.1 44.4 30.5c3.5-2.1 7.7 1.8 5.7 5.4L42 49.1H28.2l10.4-9.3-18.7 11.1c-2.4 1.4-5.4.7-6.4-1.8Z" fill="url(#advora-sheen-gradient)"/>
    <path d="m50.7 7.8 1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8 1.8-5.2Z" fill="#C66BFF"/>
  </svg>;
}

export function Brand({ compact = false, light = false, href = "/", className = "", showDescriptor = true }: BrandProps) {
  return <Link href={href} aria-label="ADVORA home" className={"inline-flex items-center gap-2.5 " + className}>
    <BrandMark className="h-10 w-10 shrink-0 sm:h-11 sm:w-11"/>
    {!compact && <span className="flex flex-col leading-none">
      <span className={"text-[1.22rem] font-black tracking-[.075em] " + (light ? "text-white" : "text-[#101026]")}>ADVORA</span>
      {showDescriptor && <span className={"mt-1 text-[6px] font-semibold tracking-[.22em] " + (light ? "text-white/55" : "text-[#77718c]")}>AI MARKETING OPERATING SYSTEM</span>}
    </span>}
  </Link>;
}
