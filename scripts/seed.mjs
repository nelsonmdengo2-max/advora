/**
 * Seed demo data for local development / preview.
 * Usage: node scripts/seed.mjs
 * Creates: demo user (demo@advora.app / Demo1234!), one workspace,
 * a few products and campaigns so the dashboard shows life.
 * Safe to re-run (skips if the demo user already exists).
 */

import { PrismaClient } from "@prisma/client";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

const prisma = new PrismaClient();

const auth = betterAuth({
  appName: "ADVORA",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET || "dev-secret-not-for-production-000000000000",
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, autoSignIn: false },
});

async function main() {
  const email = "demo@advora.app";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Seed skipped: demo user already exists.");
    return;
  }

  const signUp = await auth.api.signUpEmail({
    body: { name: "Demo Biashara", email, password: "Demo1234!", locale: "en" },
  });
  const userId = signUp?.user?.id;
  if (!userId) throw new Error("Seed: imeshindikana kutengeneza mtumiaji wa demo.");

  const workspace = await prisma.workspace.create({
    data: { name: "Duka la Demo", slug: "duka-la-demo", industry: "Uuzaji wa mtandaoni", location: "Dar es Salaam" },
  });
  await prisma.workspaceMember.create({ data: { workspaceId: workspace.id, userId, role: "OWNER" } });
  await prisma.subscription.create({
    data: { workspaceId: workspace.id, plan: "STARTER", provider: "mock", providerRef: "mock_seed" },
  });
  await prisma.workspace.update({ where: { id: workspace.id }, data: { plan: "STARTER" } });

  await prisma.brand.create({
    data: {
      workspaceId: workspace.id,
      name: "Jamii Foods",
      industry: "Food & beverage",
      description: "Chapa ya maziwa ya soya na vinywa vya afya kwa familia za mijini.",
      toneOfVoice: "friendly",
      primaryColor: "#4F46E5",
      secondaryColor: "#B6F36A",
      guidelines: "Tumia maneno rahisi na ya kupenda. Siitize faida ya afya kwa familia. Daima tupe nafasi ya kuagiza kwa WhatsApp.",
    },
  });
  const demoBrand = await prisma.brand.findFirst({ where: { workspaceId: workspace.id } });

  await prisma.product.createMany({
    data: [
      {
        workspaceId: workspace.id,
        brandId: demoBrand?.id,
        name: "Maziwa ya Soya Jamii 500ml",
        description: "Maziwa ya soya ya kibinafsi, yenye protini nyingi na bei nafuu kwa familia.",
        category: "Vinywa",
        price: 1500,
        benefits: "Bila laktosi, protini 8g, bei nafuu",
        targetAudience: "Familia za mijini",
        available: true,
      },
      {
        workspaceId: workspace.id,
        brandId: demoBrand?.id,
        name: "Huduma ya Usafiri wa Mji",
        description: "Usafiri wa haraka na salama ndani ya Dar es Salaam kwa app.",
        category: "Huduma",
        price: 5000,
        benefits: "Muda wowote, malipo ya simu, dereva waaminifu",
        targetAudience: "Wafanyakazi wa mijini",
        available: true,
      },
    ],
  });

  const campaigns = [
    {
      workspaceId: workspace.id,
      createdById: userId,
      name: "Kampeni ya Uzinduzi",
      description: "Tangazo la kuanza kuuza maziwa ya soya kwenye mitandao.",
      objective: "AWARENESS",
      budget: 150000,
      platforms: ["FACEBOOK", "INSTAGRAM"],
      status: "ACTIVE",
      targetAudience: "Wazazi wenye umri 25-45",
    },
    {
      workspaceId: workspace.id,
      createdById: userId,
      name: "Ofa ya Wikendi",
      description: "Punguzo la wikendi kwa wateja wanaofika mara ya kwanza.",
      objective: "SALES",
      budget: 50000,
      platforms: ["WHATSAPP", "TIKTOK"],
      status: "DRAFT",
    },
  ];
  for (const campaign of campaigns) {
    await prisma.campaign.create({ data: campaign });
  }

  await prisma.notification.create({
    data: {
      workspaceId: workspace.id,
      userId,
      type: "SYSTEM",
      title: "Karibu ADVORA",
      body: "Data ya demo imepakiwa. Anza kwa kujaribu AI Ad Studio!",
      link: "/dashboard/ads",
    },
  });

  console.log("Seed OK: demo@advora.app / Demo1234!");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
