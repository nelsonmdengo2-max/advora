import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const item = await prisma.adContent.findUnique({ where: { id }, select: { workspaceId: true } });
    if (!item) throw new ApiError(404, "Maudhui hayapo.");
    await requireMembership(item.workspaceId, user.id);
    await prisma.adContent.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
