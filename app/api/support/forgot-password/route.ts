import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({ email: z.string().trim().email().max(160) });

/**
 * Password-reset request (MVP): we never reveal whether the account exists.
 * When email delivery is configured, this becomes a real reset email.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(`forgot-password:${clientIp(req)}`, 5, 60_000).ok) {
      return NextResponse.json({ success: true });
    }
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (parsed.success) {
      const user = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
      if (user) {
        await notify({
          userId: user.id,
          type: "SYSTEM",
          title: "Ombi la kubadilisha nenosiri",
          body: "Kulikuwa na ombi la kubadilisha nenosiri kwa akaunti hii. Kwa MVP hii, wasiliana nasi kwa msaada: 0768799110.",
        });
        await audit({ actorEmail: parsed.data.email, action: "auth.forgot_password", ip: clientIp(req) });
      }
    }
    // Same response regardless of account existence.
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
