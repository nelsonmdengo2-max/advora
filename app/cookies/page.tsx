"use client";

import { LegalPage } from "@/components/legal-page";

export default function CookiesPage() {
  return (
    <LegalPage
      titleKey="Sera ya Cookies"
      introKey="cookiesIntro"
      sectionKeys={["cookiesEssential", "cookiesPreferences", "cookiesTracking", "cookiesThird", "cookiesControl", "cookiesChanges"]}
    />
  );
}
