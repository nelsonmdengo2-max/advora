"use client";

import { LegalPage } from "@/components/legal-page";

export default function PrivacyPage() {
  return (
    <LegalPage
      titleKey="Sera ya Faragha"
      introKey="privacyIntro"
      sectionKeys={[
        "privacyCollect",
        "privacyUse",
        "privacyAi",
        "privacySharing",
        "privacySecurity",
        "privacyRetention",
        "privacyRights",
        "privacyChildren",
      ]}
    />
  );
}
