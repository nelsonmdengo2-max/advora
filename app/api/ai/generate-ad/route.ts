import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const requestSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  productName: z.string().trim().min(2).max(120),
  productDescription: z.string().trim().min(5).max(1200),
  audience: z.string().trim().max(300).optional().default("Wateja wanaoweza kununua bidhaa hii"),
  platform: z.enum(["Facebook", "Instagram", "TikTok", "LinkedIn", "WhatsApp", "X"]),
  language: z.enum(["sw", "en"]).default("sw"),
  tone: z.enum(["professional", "friendly", "persuasive", "luxury", "playful"]).default("persuasive"),
  offer: z.string().trim().max(300).optional()
});

const languageNames = { sw: "Kiswahili", en: "English" } as const;
const toneNames = {
  professional: "professional and credible",
  friendly: "warm and friendly",
  persuasive: "persuasive without making false promises",
  luxury: "premium and elegant",
  playful: "playful and energetic"
} as const;

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });
  }

  if (Number(req.headers.get("content-length") || 0) > 32_768) return NextResponse.json({ error: "Ombi ni kubwa mno." }, { status: 413 });

  const rate = await consumeRateLimit({ key: `ai-ad:${session.user.id}`, limit: 10, windowMs: 10 * 60 * 1000 });
  if (!rate.allowed) {
    const retryAfter = Math.max(1, Math.ceil((rate.resetAt.getTime() - Date.now()) / 1000));
    return NextResponse.json(
      { error: "Umefikia kikomo cha maombi ya AI. Jaribu tena baada ya dakika chache." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Taarifa ulizoingiza hazijakamilika au si sahihi.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const membership = await prisma.workspaceMember.findFirst({
    where: { workspaceId: input.workspaceId, userId: session.user.id },
    select: { id: true }
  });
  if (!membership) {
    return NextResponse.json({ error: "Huna ruhusa ya kutumia workspace hii." }, { status: 403 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI haijaunganishwa bado. Msimamizi anahitaji kuweka OPENAI_API_KEY kwenye Vercel." },
      { status: 503 }
    );
  }

  const prompt = [
    "You are ADVORA, a professional advertising copywriter serving businesses in Tanzania and worldwide.",
    `Write in ${languageNames[input.language]}.`,
    `Platform: ${input.platform}. Tone: ${toneNames[input.tone]}.`,
    `Product or service: ${input.productName}.`,
    `Description: ${input.productDescription}.`,
    `Target audience: ${input.audience}.`,
    input.offer ? `Offer: ${input.offer}.` : "",
    "Create: (1) one strong headline, (2) one ready-to-publish ad caption, (3) a clear call to action, (4) five relevant hashtags.",
    "Keep the copy natural for the selected language and platform. Do not invent prices, discounts, guarantees, testimonials, product capabilities, or delivery promises. If a detail is not provided, do not claim it. Avoid misleading or prohibited advertising claims.",
    "Return only valid JSON with keys headline, caption, callToAction, hashtags (array of strings)."
  ].filter(Boolean).join("\n");

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: prompt,
        max_output_tokens: 700
      }),
      signal: AbortSignal.timeout(30000)
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      console.error("ADVORA AI provider error", response.status, errorBody?.error?.code || "unknown");
      return NextResponse.json(
        { error: response.status === 429 ? "AI imefikiwa na kikomo cha matumizi. Jaribu tena baadaye." : "Imeshindikana kutengeneza tangazo kwa sasa." },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const data = await response.json();
    const outputText = data.output_text || data.output?.flatMap((item: { content?: Array<{ type?: string; text?: string }> }) =>
      item.content?.filter((part) => part.type === "output_text").map((part) => part.text) || []
    ).join("\n");

    if (typeof outputText !== "string" || !outputText.trim()) {
      return NextResponse.json({ error: "AI haikurudisha matokeo yanayosomeka. Jaribu tena." }, { status: 502 });
    }

    const cleaned = outputText.trim().replace(/^\`\`\`(?:json)?\s*/i, "").replace(/\s*\`\`\`$/, "");
    let result: unknown;
    try {
      result = JSON.parse(cleaned);
    } catch {
      return NextResponse.json({ error: "Matokeo ya AI hayakuwa katika muundo sahihi. Jaribu tena." }, { status: 502 });
    }

    const outputSchema = z.object({
      headline: z.string().min(1).max(300),
      caption: z.string().min(1).max(4000),
      callToAction: z.string().min(1).max(300),
      hashtags: z.array(z.string().max(80)).max(10)
    });
    const validated = outputSchema.safeParse(result);
    if (!validated.success) {
      return NextResponse.json({ error: "Matokeo ya AI hayajakamilika. Jaribu tena." }, { status: 502 });
    }

    return NextResponse.json({ result: validated.data });
  } catch (error) {
    console.error("ADVORA AI request failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Imeshindikana kuwasiliana na huduma ya AI. Jaribu tena." }, { status: 502 });
  }
}
