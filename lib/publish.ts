/**
 * ADVORA social publishing engine.
 *
 * LIVE mode: when a connected SocialAccount carries a real encrypted OAuth
 * token AND the platform adapter is configured (META_APP_ID etc.), the engine
 * calls the official platform API. Not-yet-implemented adapters throw so we
 * never pretend a post succeeded.
 *
 * SANDBOX mode (default, no real credentials): the engine runs the full
 * lifecycle (validate → PROCESSING → PUBLISHED) but every step is recorded in
 * the post's `logs` as a clearly-labelled SANDBOX entry. Nothing is sent to a
 * real platform, so no one can mistake a sandbox run for a real publication.
 */

import { PublishStatus, SocialPlatform } from "@prisma/client";

export type PublishLogEntry = {
  at: string;
  level: "info" | "warn" | "error";
  message: string;
};

const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  LINKEDIN: "LinkedIn",
  X: "X",
  WHATSAPP: "WhatsApp",
};

export function platformLabel(platform: SocialPlatform) {
  return PLATFORM_LABELS[platform] ?? platform;
}

export function nowLog(level: PublishLogEntry["level"], message: string): PublishLogEntry {
  return { at: new Date().toISOString(), level, message };
}

/** Whether a real platform adapter can run for this account. */
export function hasRealCredentials(account: { status: string; accessTokenEncrypted: string | null }) {
  return Boolean(account.accessTokenEncrypted) && account.status === "CONNECTED";
}

export interface PublishOutcome {
  status: PublishStatus;
  publishedAt: Date | null;
  errorCode: string | null;
  errorMessage: string | null;
  attempts: number;
  logs: PublishLogEntry[];
}

/**
 * Attempt to publish one post now. Never silently simulates: sandbox runs are
 * labelled in logs and in errorMessage-free success with a sandbox marker.
 */
export async function publishSocialPost(input: {
  platform: SocialPlatform;
  caption: string;
  hashtags?: string | null;
  account: { status: string; accessTokenEncrypted: string | null; displayName: string | null } | null;
  existingLogs?: unknown;
  attempts: number;
}): Promise<PublishOutcome> {
  const logs: PublishLogEntry[] = Array.isArray(input.existingLogs)
    ? (input.existingLogs as PublishLogEntry[])
    : [];

  const fullText = [input.caption, input.hashtags].filter(Boolean).join("\n\n").trim();
  if (!fullText) {
    logs.push(nowLog("error", "Maandishi ni tupu — hairiwezi kuchapishwa."));
    return { status: "FAILED", publishedAt: null, errorCode: "EMPTY_CAPTION", errorMessage: "Maandishi ni tupu.", attempts: input.attempts + 1, logs };
  }
  if (fullText.length > 5000) {
    logs.push(nowLog("error", "Maandishi marefu mno (zaidi ya herufi 5,000)."));
    return { status: "FAILED", publishedAt: null, errorCode: "TOO_LONG", errorMessage: "Maandishi marefu mno.", attempts: input.attempts + 1, logs };
  }

  logs.push(nowLog("info", `Publishing engine ilianza kwa ${platformLabel(input.platform)}.`));

  const account = input.account;
  if (account && hasRealCredentials(account)) {
    // A real OAuth account: only adapters shipped in later phases call the
    // live APIs, so fail honestly instead of pretending success.
    logs.push(nowLog("warn", "Akaunti yenye token halali imegunduliwa, lakini adapter ya LIVE ya jukwaa hili bado iko kwenye maendeleo."));
    return {
      status: "FAILED",
      publishedAt: null,
      errorCode: "ADAPTER_NOT_READY",
      errorMessage: "Uchapishaji wa LIVE kwa jukwaa hili bado haujawekwa. Token yako imehifadhiwa kwa usalama.",
      attempts: input.attempts + 1,
      logs,
    };
  }

  logs.push(nowLog("warn", "SANDBOX: hakuna token halali ya OAuth — hii ni simulation ya ndani, hakuna kitu kilichotumwa kwenye jukwaa halisi."));
  logs.push(nowLog("info", "Uthibitisho wa maudhui umepita. Post imefika hali ya PUBLISHED (sandbox)."));

  return {
    status: "PUBLISHED",
    publishedAt: new Date(),
    errorCode: null,
    errorMessage: "SANDBOX simulation — posting halisi itafanya kazi baada ya kuunganisha akaunti kwa OAuth.",
    attempts: input.attempts + 1,
    logs,
  };
}
