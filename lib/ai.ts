/**
 * ADVORA AI provider abstraction.
 *
 * Text generation:
 *   - If OPENAI_API_KEY is configured, use the OpenAI Responses API.
 *   - Otherwise fall back to the built-in AI provider (no key required).
 *
 * Image generation:
 *   - Uses the built-in AI provider (OpenAI Images can be added later).
 *
 * All providers are server-side only.
 */

import { z } from "zod";

// ─────────────────────────────────────────────────────── shared schemas

export const adCopySchema = z.object({
  headline: z.string().min(1).max(300),
  caption: z.string().min(1).max(4000),
  callToAction: z.string().min(1).max(300),
  hashtags: z.array(z.string().max(80)).max(10),
});

export type AdCopyResult = z.infer<typeof adCopySchema>;

export const imageSizes = ["1024x1024", "768x1344", "864x1152", "1344x768", "1152x864", "1440x720", "720x1440"] as const;
export type ImageSize = (typeof imageSizes)[number];

export interface AdCopyInput {
  productName: string;
  productDescription: string;
  audience?: string;
  platform: string;
  language: "sw" | "en";
  tone: string;
  offer?: string;
}

export interface ImproveInput {
  action: "rewrite" | "shorten" | "expand" | "translate" | "grammar" | "tone";
  text: string;
  language: "sw" | "en";
  tone?: string;
}

const languageNames = { sw: "Kiswahili", en: "English" } as const;

const toneNames: Record<string, string> = {
  professional: "professional and credible",
  friendly: "warm and friendly",
  persuasive: "persuasive without making false promises",
  luxury: "premium and elegant",
  playful: "playful and energetic",
  creative: "creative and original",
};

// ─────────────────────────────────────────────────────── prompt builders

function buildAdCopyPrompt(input: AdCopyInput) {
  return [
    "You are ADVORA, a professional advertising copywriter serving businesses in Tanzania and worldwide.",
    `Write in ${languageNames[input.language]}.`,
    `Platform: ${input.platform}. Tone: ${toneNames[input.tone] ?? "persuasive and credible"}.`,
    `Product or service: ${input.productName}.`,
    `Description: ${input.productDescription}.`,
    `Target audience: ${input.audience || "Wateja wanaoweza kununua bidhaa hii"}.`,
    input.offer ? `Offer: ${input.offer}.` : "",
    "Create: (1) one strong headline, (2) one ready-to-publish ad caption, (3) a clear call to action, (4) five relevant hashtags.",
    "Keep the copy natural for the selected language and platform. Do not invent prices, discounts, guarantees, testimonials, product capabilities, or delivery promises. If a detail is not provided, do not claim it. Avoid misleading or prohibited advertising claims.",
    'Return only valid JSON with keys headline, caption, callToAction, hashtags (array of strings).',
  ]
    .filter(Boolean)
    .join("\n");
}

function buildImprovePrompt(input: ImproveInput) {
  const instructions: Record<ImproveInput["action"], string> = {
    rewrite: "Rewrite the text so it is fresh, clear and effective while keeping the same meaning.",
    shorten: "Shorten the text so it is punchy and concise while keeping the key message.",
    expand: "Expand the text with more persuasive detail while keeping it natural and honest.",
    translate: "Translate the text accurately and naturally into the target language.",
    grammar: "Correct grammar, spelling and punctuation without changing the meaning.",
    tone: `Rewrite the text in a ${toneNames[input.tone ?? "professional"]} tone, keeping the same meaning.`,
  };
  const target = input.action === "translate" ? (input.language === "sw" ? "Kiswahili" : "English") : languageNames[input.language];
  return [
    "You are ADVORA, a professional advertising copy editor.",
    `Target language: ${target}.`,
    instructions[input.action],
    "Keep it suitable for social media advertising. Do not invent facts, prices or promises.",
    "Return only valid JSON with a single key \"text\" containing the final result.",
    "---",
    input.text,
  ].join("\n");
}

// ─────────────────────────────────────────────────────── provider: OpenAI

async function openaiText(prompt: string, maxTokens: number): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY!;
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: prompt,
      max_output_tokens: maxTokens,
    }),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    console.error("ADVORA OpenAI error", response.status, body?.error?.code || "unknown");
    throw Object.assign(new Error("openai_failed"), { code: response.status === 429 ? "RATE_LIMIT" : "PROVIDER_FAILED" });
  }
  const data = await response.json();
  const text =
    data.output_text ||
    data.output?.flatMap((item: { content?: Array<{ type?: string; text?: string }> }) =>
      item.content?.filter((part) => part.type === "output_text").map((part) => part.text) || []
    ).join("\n");
  if (typeof text !== "string" || !text.trim()) throw Object.assign(new Error("empty_output"), { code: "PROVIDER_FAILED" });
  return text;
}

// ─────────────────────────────────────────────────────── provider: built-in

async function builtinText(prompt: string): Promise<string> {
  const { default: ZAI } = await import("z-ai-web-dev-sdk");
  const zai = await ZAI.create();
  const completion = await zai.chat.completions.create({
    messages: [
      { role: "assistant", content: "You are ADVORA, a professional advertising copywriter and editor. Follow the user's instructions exactly and return only what is requested." },
      { role: "user", content: prompt },
    ],
    thinking: { type: "disabled" },
  });
  const text = completion.choices[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw Object.assign(new Error("empty_output"), { code: "PROVIDER_FAILED" });
  return text;
}

// ─────────────────────────────────────────────────────── JSON helpers

function parseJsonFromText(raw: string): unknown {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    // Some models wrap JSON in prose; grab the outermost object heuristically.
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        /* fallthrough */
      }
    }
    throw Object.assign(new Error("invalid_json"), { code: "PROVIDER_FAILED" });
  }
}

function textProvider(): "openai" | "builtin" {
  return process.env.OPENAI_API_KEY ? "openai" : "builtin";
}

async function providerText(prompt: string, maxTokens: number): Promise<string> {
  if (textProvider() === "openai") return openaiText(prompt, maxTokens);
  return builtinText(prompt);
}

// ─────────────────────────────────────────────────────── public API

export async function generateAdCopy(input: AdCopyInput): Promise<AdCopyResult> {
  const raw = await providerText(buildAdCopyPrompt(input), 900);
  const parsed = adCopySchema.safeParse(parseJsonFromText(raw));
  if (!parsed.success) {
    throw Object.assign(new Error("invalid_output"), { code: "PROVIDER_FAILED" });
  }
  return parsed.data;
}

export async function improveContent(input: ImproveInput): Promise<{ text: string }> {
  const schema = z.object({ text: z.string().min(1).max(8000) });
  const raw = await providerText(buildImprovePrompt(input), 1200);
  const parsed = schema.safeParse(parseJsonFromText(raw));
  if (!parsed.success) {
    throw Object.assign(new Error("invalid_output"), { code: "PROVIDER_FAILED" });
  }
  return parsed.data;
}

export interface AdImageInput {
  prompt: string;
  size: ImageSize;
}

/** Detect the actual image MIME type from base64 magic bytes. */
function detectImageMime(base64: string) {
  if (base64.startsWith("iVBORw0KGgo")) return "image/png";
  if (base64.startsWith("/9j/")) return "image/jpeg";
  if (base64.startsWith("R0lGOD")) return "image/gif";
  if (base64.startsWith("UklGR")) return "image/webp";
  return "image/png";
}

/** Generate an advertising image; always uses the built-in provider. */
export async function generateAdImage(input: AdImageInput): Promise<{ base64: string; mimeType: string }> {
  const { default: ZAI } = await import("z-ai-web-dev-sdk");
  const zai = await ZAI.create();
  const response = await zai.images.generations.create({
    prompt: input.prompt,
    size: input.size,
  });
  const base64 = response.data?.[0]?.base64;
  if (!base64) throw Object.assign(new Error("empty_output"), { code: "PROVIDER_FAILED" });
  return { base64, mimeType: detectImageMime(base64) };
}

export function aiProviderName() {
  return textProvider() === "openai" ? "openai" : "builtin";
}

/** Human-readable model identifier for credit metering. */
export function aiModelName() {
  return textProvider() === "openai" ? process.env.OPENAI_MODEL || "gpt-4.1-mini" : "glm-builtin";
}

// ─────────────────────────────────────────────── intelligence & agent

export interface ResearchSummaryInput {
  competitorName: string;
  industry?: string | null;
  platform?: string | null;
  handle?: string | null;
  notes?: string | null;
  language: "sw" | "en";
}

const researchLanguageNames = { sw: "Kiswahili", en: "English" } as const;

export async function generateResearchSummary(input: ResearchSummaryInput): Promise<string> {
  const prompt = [
    "You are ADVORA Intelligence, a marketing research analyst.",
    `Write the analysis in ${researchLanguageNames[input.language]}.`,
    `Analyse this competitor's public marketing presence: ${input.competitorName}.`,
    input.industry ? `Industry: ${input.industry}.` : "",
    input.platform ? `Main platform: ${input.platform}${input.handle ? ` (handle: ${input.handle})` : ""}.` : "",
    input.notes ? `User observations: ${input.notes}.` : "",
    "Produce a concise structured brief with these sections (as plain text headings):",
    "1. Nafasi ya soko / Positioning — how the competitor appears to position itself.",
    "2. Utunzi wa ujumbe / Messaging patterns — themes visible from public activity.",
    "3. Mbinu za matangazo / Ad approach — formats and offers typically used in the industry.",
    "4. Fursa / Opportunities — gaps ADVORA's user could exploit.",
    "5. Hatua zinazopendekezwa / Recommended next steps — 3 concrete actions.",
    "Base every statement on the information given and general industry knowledge.",
    "Do not invent specific numbers, follower counts, sales figures or performance data.",
    "Do not claim to have accessed private or real-time data. Keep it under 450 words.",
  ]
    .filter(Boolean)
    .join("\n");
  return (await providerText(prompt, 1400)).trim();
}

export interface AgentMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Conversational ADVORA Agent. `context` is workspace data already resolved by
 * the caller (products, campaigns, usage) so the model answers with real data.
 */
export async function agentChat(systemPrompt: string, messages: AgentMessage[]): Promise<string> {
  if (textProvider() === "openai") {
    const apiKey = process.env.OPENAI_API_KEY!;
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [{ role: "system", content: systemPrompt }, ...messages.slice(-12)],
        max_output_tokens: 1200,
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw Object.assign(new Error("openai_failed"), { code: "PROVIDER_FAILED" });
    const data = await response.json();
    const text = data.output_text || "";
    if (!text.trim()) throw Object.assign(new Error("empty_output"), { code: "PROVIDER_FAILED" });
    return text;
  }
  const { default: ZAI } = await import("z-ai-web-dev-sdk");
  const zai = await ZAI.create();
  const completion = await zai.chat.completions.create({
    messages: [
      { role: "assistant", content: systemPrompt },
      ...messages.slice(-12),
    ],
    thinking: { type: "disabled" },
  });
  const text = completion.choices[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw Object.assign(new Error("empty_output"), { code: "PROVIDER_FAILED" });
  return text;
}
