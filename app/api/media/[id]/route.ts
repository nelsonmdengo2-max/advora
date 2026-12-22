import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";

// Serve generated images to workspace members only.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const asset = await prisma.mediaAsset.findUnique({ where: { id }, select: { data: true, mimeType: true, workspaceId: true, prompt: true } });
    if (!asset || !asset.data) throw new ApiError(404, "Picha haipo.");
    await requireMembership(asset.workspaceId, user.id);

    const buffer = Buffer.from(asset.data, "base64");
    // Sniff the real type from magic bytes (provider may return JPEG/PNG/WebP).
    let mimeType = asset.mimeType || "image/png";
    const head = asset.data.slice(0, 12);
    if (head.startsWith("iVBORw0KGgo")) mimeType = "image/png";
    else if (head.startsWith("/9j/")) mimeType = "image/jpeg";
    else if (head.startsWith("UklGR")) mimeType = "image/webp";

    const url = new URL(req.url);
    const download = url.searchParams.get("download") === "1";
    const extension = mimeType.includes("png") ? "png" : mimeType.includes("webp") ? "webp" : "jpg";

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(buffer.length),
        "Cache-Control": "private, max-age=86400",
        ...(download ? { "Content-Disposition": `attachment; filename="advora-${id.slice(-8)}.${extension}"` } : {}),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const asset = await prisma.mediaAsset.findUnique({ where: { id }, select: { workspaceId: true } });
    if (!asset) throw new ApiError(404, "Picha haipo.");
    await requireMembership(asset.workspaceId, user.id);
    await prisma.mediaAsset.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
