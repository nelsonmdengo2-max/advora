import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";

const listSchema = z.object({ workspaceId: z.string().min(1).max(128) });

export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const parsed = listSchema.safeParse({ workspaceId: new URL(req.url).searchParams.get("workspaceId") || "" });
    if (!parsed.success) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(parsed.data.workspaceId, user.id);

    const media = await prisma.mediaAsset.findMany({
      where: { workspaceId: parsed.data.workspaceId },
      orderBy: { createdAt: "desc" },
      take: 60,
      select: { id: true, name: true, prompt: true, format: true, createdAt: true },
    });
    return NextResponse.json({ media });
  } catch (error) {
    return toErrorResponse(error);
  }
}
