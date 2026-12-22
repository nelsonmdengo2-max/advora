import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const payloadSchema = z.object({
  headline: z.string().max(300).optional(),
  caption: z.string().max(4000).optional(),
  callToAction: z.string().max(300).optional(),
  hashtags: z.array(z.string().max(80)).max(10).optional(),
  text: z.string().max(8000).optional(),
});

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  kind: z.enum(["AD_COPY", "HEADLINE", "CAPTION", "DESCRIPTION", "SLOGAN", "SALES_COPY"]),
  platform: z.string().trim().max(30).nullable().optional(),
  language: z.enum(["sw", "en"]).default("sw"),
  tone: z.string().trim().max(30).nullable().optional(),
  productName: z.string().trim().max(120).nullable().optional(),
  campaignId: z.string().trim().max(128).nullable().optional(),
  payload: payloadSchema,
});

export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);

    const items = await prisma.adContent.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ items });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`library-create:${clientIp(req)}`, 30, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa za kuhifadhi hazikamilika.");

    const input = parsed.data;
    await requireMembership(input.workspaceId, user.id);

    const item = await prisma.adContent.create({
      data: {
        workspaceId: input.workspaceId,
        kind: input.kind,
        platform: input.platform ?? null,
        language: input.language,
        tone: input.tone ?? null,
        productName: input.productName ?? null,
        campaignId: input.campaignId ?? null,
        payload: input.payload,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
