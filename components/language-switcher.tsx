"use client";

import { useLanguage } from "./language-provider";

interface LanguageSwitcherProps {
  /** "dark" renders for dark surfaces (dashboard), "light" for bright public pages. */
  tone?: "dark" | "light";
}

export default function LanguageSwitcher({ tone = "dark" }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage();

  const wrap =
    tone === "light"
      ? "border border-slate-200 bg-white/80 text-slate-600 shadow-sm"
      : "border border-white/15 bg-white/5 text-xs font-bold";

  const inactive =
    tone === "light"
      ? "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
      : "text-slate-300 hover:bg-white/10";

  return (
    <div className={"inline-flex rounded-full border p-1 text-xs font-bold " + wrap} aria-label="Choose language">
      <button
        type="button"
        onClick={() => setLocale("sw")}
        aria-pressed={locale === "sw"}
        className={
          "min-w-10 rounded-full px-3 py-2 transition " + (locale === "sw" ? "bg-[#B6F36A] text-[#101B25]" : inactive)
        }
      >
        SW
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={
          "min-w-10 rounded-full px-3 py-2 transition " + (locale === "en" ? "bg-[#B6F36A] text-[#101B25]" : inactive)
        }
      >
        EN
      </button>
    </div>
  );
}
