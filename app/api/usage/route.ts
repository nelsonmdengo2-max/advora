import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { getCreditsUsed, getUsage } from "@/lib/usage";

const querySchema = z.object({ workspaceId: z.string().min(1).max(128) });

export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const parsed = querySchema.safeParse({ workspaceId: new URL(req.url).searchParams.get("workspaceId") || "" });
    if (!parsed.success) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(parsed.data.workspaceId, user.id);

    const workspace = await (await import("@/lib/prisma")).prisma.workspace.findUnique({
      where: { id: parsed.data.workspaceId },
      select: { plan: true },
    });
    const [usage, credits] = await Promise.all([
      getUsage(parsed.data.workspaceId, workspace?.plan ?? "FREE", ["AI_TEXT", "AI_IMAGE", "AI_VIDEO", "AI_AGENT"]),
      getCreditsUsed(parsed.data.workspaceId),
    ]);

    return NextResponse.json({
      aiText: usage.find((u) => u.kind === "AI_TEXT"),
      aiImage: usage.find((u) => u.kind === "AI_IMAGE"),
      aiVideo: usage.find((u) => u.kind === "AI_VIDEO"),
      aiAgent: usage.find((u) => u.kind === "AI_AGENT"),
      credits,
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
