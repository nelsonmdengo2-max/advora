import { PlanTier } from "@prisma/client";

export type UsageKindKey = "AI_TEXT" | "AI_IMAGE" | "AI_VIDEO" | "AI_AGENT";

export interface PlanConfig {
  tier: PlanTier;
  /** Monthly price in USD (null = custom / contact sales). */
  priceUsd: number | null;
  limits: {
    workspaces: number;
    brands: number;
    products: number;
    campaigns: number;
    AI_TEXT: number; // per month, -1 = unlimited
    AI_IMAGE: number; // per month, -1 = unlimited
    AI_VIDEO: number; // video scripts / storyboards per month
    AI_AGENT: number; // agent tool-calls per month
    mediaAssets: number;
    socialAccounts: number; // connected accounts per workspace
    socialPosts: number; // scheduled/published posts per month
    competitors: number; // tracked competitors per workspace
  };
  features: { key: string }[];
}

/** Blueprint ladder: FREE → STARTER → GROWTH → PROFESSIONAL → AGENCY → ENTERPRISE. */
export const PLAN_ORDER: PlanTier[] = [
  "FREE",
  "STARTER",
  "GROWTH",
  "PROFESSIONAL",
  "AGENCY",
  "ENTERPRISE",
];

export const PLANS: Record<PlanTier, PlanConfig> = {
  FREE: {
    tier: "FREE",
    priceUsd: 0,
    limits: { workspaces: 1, brands: 1, products: 10, campaigns: 3, AI_TEXT: 15, AI_IMAGE: 5, AI_VIDEO: 2, AI_AGENT: 10, mediaAssets: 20, socialAccounts: 1, socialPosts: 10, competitors: 2 },
    features: [
      { key: "planFreeF1" }, { key: "planFreeF2" }, { key: "planFreeF3" }, { key: "planFreeF4" },
    ],
  },
  STARTER: {
    tier: "STARTER",
    priceUsd: 19,
    limits: { workspaces: 1, brands: 2, products: 50, campaigns: 20, AI_TEXT: 100, AI_IMAGE: 20, AI_VIDEO: 10, AI_AGENT: 50, mediaAssets: 150, socialAccounts: 3, socialPosts: 60, competitors: 10 },
    features: [
      { key: "planStarterF1" }, { key: "planStarterF2" }, { key: "planStarterF3" }, { key: "planStarterF4" },
    ],
  },
  GROWTH: {
    tier: "GROWTH",
    priceUsd: 49,
    limits: { workspaces: 3, brands: 5, products: 300, campaigns: 100, AI_TEXT: 500, AI_IMAGE: 100, AI_VIDEO: 30, AI_AGENT: 200, mediaAssets: 1000, socialAccounts: 10, socialPosts: 300, competitors: 50 },
    features: [
      { key: "planGrowthF1" }, { key: "planGrowthF2" }, { key: "planGrowthF3" }, { key: "planGrowthF4" }, { key: "planGrowthF5" },
    ],
  },
  PROFESSIONAL: {
    tier: "PROFESSIONAL",
    priceUsd: 99,
    limits: { workspaces: 5, brands: 10, products: 1000, campaigns: 300, AI_TEXT: 1500, AI_IMAGE: 300, AI_VIDEO: 80, AI_AGENT: 600, mediaAssets: 3000, socialAccounts: 20, socialPosts: 1000, competitors: 150 },
    features: [
      { key: "planProfessionalF1" }, { key: "planProfessionalF2" }, { key: "planProfessionalF3" }, { key: "planProfessionalF4" }, { key: "planProfessionalF5" },
    ],
  },
  AGENCY: {
    tier: "AGENCY",
    priceUsd: 199,
    limits: { workspaces: 20, brands: 50, products: 5000, campaigns: 1000, AI_TEXT: 5000, AI_IMAGE: 1000, AI_VIDEO: 200, AI_AGENT: 2000, mediaAssets: 10000, socialAccounts: 100, socialPosts: 5000, competitors: 500 },
    features: [
      { key: "planAgencyF1" }, { key: "planAgencyF2" }, { key: "planAgencyF3" }, { key: "planAgencyF4" }, { key: "planAgencyF5" },
    ],
  },
  ENTERPRISE: {
    tier: "ENTERPRISE",
    priceUsd: null,
    limits: { workspaces: -1, brands: -1, products: -1, campaigns: -1, AI_TEXT: -1, AI_IMAGE: -1, AI_VIDEO: -1, AI_AGENT: -1, mediaAssets: -1, socialAccounts: -1, socialPosts: -1, competitors: -1 },
    features: [
      { key: "planEnterpriseF1" }, { key: "planEnterpriseF2" }, { key: "planEnterpriseF3" }, { key: "planEnterpriseF4" },
    ],
  },
};

export function planOf(tier: PlanTier | string | null | undefined): PlanConfig {
  if (tier && tier in PLANS) return PLANS[tier as PlanTier];
  return PLANS.FREE;
}

export function planRank(tier: PlanTier | string | null | undefined): number {
  return PLAN_ORDER.indexOf(planOf(tier).tier);
}

export function isUpgrade(from: PlanTier | string | null | undefined, to: PlanTier | string): boolean {
  return planRank(to) > planRank(from);
}

/** Tiers a workspace can switch to from its current plan (used by billing). */
export function selectablePlans(current: PlanTier | string | null | undefined): PlanTier[] {
  return PLAN_ORDER.filter((tier) => tier !== planOf(current).tier);
}

/** Mock-billing payment descriptions per tier (USD test mode). */
export const PAYMENT_DESCRIPTIONS: Record<string, string> = {
  STARTER: "ADVORA STARTER — monthly subscription",
  GROWTH: "ADVORA GROWTH — monthly subscription",
  PROFESSIONAL: "ADVORA PROFESSIONAL — monthly subscription",
  AGENCY: "ADVORA AGENCY — monthly subscription",
  ENTERPRISE: "ADVORA ENTERPRISE — custom agreement",
};
