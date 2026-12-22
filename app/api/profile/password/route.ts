import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireApiUser, toErrorResponse, ApiError } from "@/lib/session";
import { headers } from "next/headers";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";

const schema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Nenosiri jipya liwe na angalau herufi 8.");

    await auth.api.changePassword({
      headers: await headers(),
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: false,
      },
    });

    await audit({
      actorId: user.id,
      actorEmail: user.email,
      action: "auth.change_password",
      ip: clientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ApiError) return toErrorResponse(error);
    // Better Auth throws a generic APIError when the current password is wrong.
    const message = error instanceof Error && /password/i.test(error.message) ? "Nenosiri la sasa si sahihi." : "Imeshindikana kubadilisha nenosiri.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
