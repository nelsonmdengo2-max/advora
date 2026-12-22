import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin, toErrorResponse, ApiError } from "@/lib/session";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(`admin-users:${clientIp(req)}`, 30, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const admin = await requireApiAdmin();
    const { id } = await params;
    if (id === admin.id) {
      throw new ApiError(400, "Huwezi kubadilisha hali ya akaunti yako mwenyewe.");
    }
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || (!parsed.data.status && !parsed.data.role)) {
      throw new ApiError(400, "Hakuna mabadiliko sahihi.");
    }

    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true, role: true } });
    if (!target) throw new ApiError(404, "Mtumiaji hayupo.");

    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.role ? { role: parsed.data.role } : {}),
      },
      select: { id: true, name: true, email: true, role: true, status: true },
    });

    // Suspended users lose their sessions immediately.
    if (parsed.data.status === "SUSPENDED") {
      await prisma.session.deleteMany({ where: { userId: id } });
    }

    await audit({
      actorId: admin.id,
      actorEmail: admin.email,
      action: parsed.data.status ? `admin.${parsed.data.status === "SUSPENDED" ? "suspend_user" : "reactivate_user"}` : "admin.change_role",
      entity: "User",
      entityId: id,
      meta: { targetEmail: target.email },
      ip: clientIp(req),
    });

    return NextResponse.json({ user });
  } catch (error) {
    return toErrorResponse(error);
  }
}
