"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { dictionaries, defaultLocale, isLocale, type Locale } from "@/lib/dictionaries";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (value: Locale) => void;
  /** Translate a key. Supports {placeholders}: t("Mpango umebadilishwa kuwa {plan}.", { plan: "BUSINESS" }) */
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const STORAGE_KEY = "advora-locale";

const LanguageContext = createContext<LanguageContextValue>({
  locale: defaultLocale,
  setLocale: () => {},
  t: (key) => key,
});

function translate(locale: Locale, key: string, vars?: Record<string, string | number>) {
  const map = dictionaries[locale];
  let value = map[key] ?? dictionaries[defaultLocale][key] ?? key;
  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
  }
  return value;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && isLocale(saved)) setLocaleState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale: (next: Locale) => setLocaleState(next),
      t: (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars),
    }),
    [locale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
