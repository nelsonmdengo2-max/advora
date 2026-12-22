import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(300).nullable().optional(),
  industry: z.string().trim().max(80).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  website: z.string().trim().max(200).nullable().optional(),
});

const MANAGER_ROLES = new Set(["OWNER", "ADMIN", "MANAGER"]);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`workspace-update:${clientIp(req)}`, 30, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const { id } = await params;
    const membership = await requireMembership(id, user.id);
    if (!MANAGER_ROLES.has(membership.role)) {
      throw new ApiError(403, "Huna ruhusa ya kubadilisha mipangilio ya workspace.");
    }

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || Object.keys(parsed.data).length === 0) {
      throw new ApiError(400, "Hakuna taarifa sahihi za kusasisha.");
    }

    const data = parsed.data;
    const workspace = await prisma.workspace.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.industry !== undefined ? { industry: data.industry } : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.website !== undefined ? { website: data.website } : {}),
      },
      select: { id: true, name: true },
    });

    await audit({
      workspaceId: id,
      actorId: user.id,
      actorEmail: user.email,
      action: "workspace.update",
      entity: "Workspace",
      entityId: id,
      ip: clientIp(req),
    });

    return NextResponse.json({ workspace });
  } catch (error) {
    return toErrorResponse(error);
  }
}
