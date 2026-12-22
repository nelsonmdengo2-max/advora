import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { assertQuota, recordCredits } from "@/lib/usage";
import { generateResearchSummary, aiProviderName, aiModelName } from "@/lib/ai";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const researchSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  competitorId: z.string().trim().min(1).max(128),
  language: z.enum(["sw", "en"]).optional().default("sw"),
});

/**
 * AI research brief for one tracked competitor. Public-source analysis only:
 * the model never browses the web, so the brief is framed as an observation
 * based on the user's notes and general industry knowledge.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`intelligence-research:${clientIp(req)}`, 12, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = researchSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Chagua mdindani kwanza.");

    const { workspaceId, competitorId, language } = parsed.data;
    await requireMembership(workspaceId, user.id);
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { plan: true, name: true },
    });
    const competitor = await prisma.competitor.findFirst({ where: { id: competitorId, workspaceId } });
    if (!competitor) throw new ApiError(404, "Mdindani hajapatikana kwenye workspace hii.");

    await assertQuota(workspaceId, workspace?.plan ?? "FREE", "AI_TEXT");

    const summary = await generateResearchSummary({
      competitorName: competitor.name,
      industry: competitor.industry,
      platform: competitor.platform,
      handle: competitor.handle,
      notes: competitor.notes,
      language,
    });

    const updated = await prisma.competitor.update({
      where: { id: competitor.id },
      data: { researchSummary: summary, researchAt: new Date() },
    });
    await recordCredits({ workspaceId, userId: user.id, kind: "AI_TEXT", task: "research_summary", provider: aiProviderName(), model: aiModelName(), meta: { competitorId } });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "intelligence.research.run",
      entity: "Competitor",
      entityId: competitor.id,
      ip: clientIp(req),
    });
    await notify({
      workspaceId,
      userId: user.id,
      type: "AI",
      title: "Utafiti umekamilika",
      body: `Uchambuzi wa ${competitor.name} uko tayari.`,
      link: "/dashboard/intelligence",
    });

    return NextResponse.json({ competitor: updated });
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
