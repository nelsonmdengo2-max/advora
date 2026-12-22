"use client";

import { LegalPage } from "@/components/legal-page";

export default function TermsPage() {
  return (
    <LegalPage
      titleKey="Sheria ya Matumizi"
      introKey="termsIntro"
      sectionKeys={[
        "termsService",
        "termsAccount",
        "termsAcceptable",
        "termsAi",
        "termsContent",
        "termsPayments",
        "termsPrivacy",
        "termsTermination",
        "termsLiability",
        "termsChanges",
        "termsLaw",
      ]}
    />
  );
}
