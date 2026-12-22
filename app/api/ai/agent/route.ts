import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { assertQuota, recordCredits } from "@/lib/usage";
import { agentChat, aiProviderName, aiModelName, type AgentMessage } from "@/lib/ai";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const agentSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(4000),
      })
    )
    .min(1)
    .max(24),
  language: z.enum(["sw", "en"]).optional().default("sw"),
});

const SYSTEM_RULES = [
  "You are the ADVORA Agent — a practical marketing assistant for Tanzanian and global businesses.",
  "You help users plan campaigns, write ad copy, pick platforms, schedule content and read their workspace data.",
  "You receive the user's real workspace data (products, campaigns, social posts, usage) inside <workspace> tags. Use it concretely.",
  "Rules: never invent metrics, prices, guarantees or performance numbers. Never promise to spend ad money — paid campaigns need explicit user approval.",
  "Keep answers short, structured and actionable (bullets, numbered steps). Suggest the right ADVORA page when useful.",
  "Respond in the language the user writes in.",
];

function summariseWorkspace(data: {
  workspaceName: string;
  plan: string;
  products: { name: string; category: string | null; price: string | null; targetAudience: string | null }[];
  campaigns: { name: string; objective: string; status: string; budget: number | null; platforms: string[] }[];
  posts: { platform: string; status: string; scheduledAt: Date | null }[];
  competitors: { name: string; industry: string | null }[];
  usage: { kind: string; count: number }[];
}) {
  const lines = [
    `<workspace name="${data.workspaceName}" plan="${data.plan}">`,
    `Products (${data.products.length}):`,
    ...data.products.slice(0, 10).map((p) => `- ${p.name}${p.category ? ` [${p.category}]` : ""}${p.price ? ` price:${p.price}` : ""}${p.targetAudience ? ` audience:${p.targetAudience}` : ""}`),
    `Campaigns (${data.campaigns.length}):`,
    ...data.campaigns.slice(0, 10).map((c) => `- ${c.name} obj:${c.objective} status:${c.status}${c.budget ? ` budget:${c.budget}` : ""} platforms:${c.platforms.join("+") || "none"}`),
    `Recent social posts (${data.posts.length}):`,
    ...data.posts.slice(0, 8).map((p) => `- ${p.platform} ${p.status}${p.scheduledAt ? ` at ${p.scheduledAt.toISOString()}` : ""}`),
    `Tracked competitors (${data.competitors.length}):`,
    ...data.competitors.slice(0, 6).map((c) => `- ${c.name}${c.industry ? ` (${c.industry})` : ""}`),
    `AI usage this period: ${data.usage.map((u) => `${u.kind}=${u.count}`).join(", ") || "none"}.`,
    "</workspace>",
  ];
  return lines.join("\n");
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`ai-agent:${clientIp(req)}`, 20, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = agentSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Ujumbe wa agent si sahihi.");

    const { workspaceId, messages, language } = parsed.data;
    await requireMembership(workspaceId, user.id);
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { plan: true, name: true },
    });
    await assertQuota(workspaceId, workspace?.plan ?? "FREE", "AI_AGENT");

    const [productRows, campaignRows, posts, competitors, usage] = await Promise.all([
      prisma.product.findMany({
        where: { workspaceId, available: true },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { name: true, category: true, price: true, targetAudience: true },
      }),
      prisma.campaign.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { name: true, objective: true, status: true, budget: true, platforms: true },
      }),
      prisma.socialPost.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: { platform: true, status: true, scheduledAt: true },
      }),
      prisma.competitor.findMany({
        where: { workspaceId },
        take: 6,
        select: { name: true, industry: true },
      }),
      prisma.usageRecord.findMany({
        where: { workspaceId },
        select: { kind: true, count: true },
        orderBy: { period: "desc" },
        take: 4,
      }),
    ]);

    const systemPrompt = [
      ...SYSTEM_RULES,
      summariseWorkspace({
        workspaceName: workspace?.name || "Workspace",
        plan: workspace?.plan || "FREE",
        products: productRows.map((p) => ({ name: p.name, category: p.category, price: p.price ? String(p.price) : null, targetAudience: p.targetAudience })),
        campaigns: campaignRows.map((c) => ({ name: c.name, objective: c.objective, status: c.status, budget: c.budget ? Number(c.budget) : null, platforms: c.platforms })),
        posts,
        competitors,
        usage: usage.map((u) => ({ kind: u.kind, count: u.count })),
      }),
    ].join("\n");

    const answer = await agentChat(systemPrompt, messages as AgentMessage[]);
    await recordCredits({ workspaceId, userId: user.id, kind: "AI_AGENT", task: "agent_chat", provider: aiProviderName(), model: aiModelName(), meta: { messages: messages.length } });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "ai.agent.chat",
      entity: "Agent",
      ip: clientIp(req),
    });

    return NextResponse.json({ answer });
  } catch (error) {
    if (error instanceof Error && (error as { code?: string }).code === "QUOTA_EXCEEDED") {
      return NextResponse.json({ error: "Ukomo wa AI umefika kwenye mpango wako huu. Boresha mpango ili kuendelea." }, { status: 402 });
    }
    if (error instanceof Error && (error as { code?: string }).code === "PROVIDER_FAILED") {
      return NextResponse.json({ error: "Mtoa huduma wa AI ameshindikana kwa sasa. Jaribu tena baada ya kidogo." }, { status: 502 });
    }
    return toErrorResponse(error);
  }
}
