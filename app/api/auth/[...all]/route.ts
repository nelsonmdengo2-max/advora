import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const handlers = toNextJsHandler(auth);

// Throttle auth mutations (sign-in, sign-up, sign-out, password changes) per IP.
export async function POST(req: Request) {
  const limit = rateLimit(`auth:${clientIp(req)}`, 30, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { message: "Ombi nyingi za uthibitisho. Subiri kidogo." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }
  return handlers.POST(req);
}

export const GET = handlers.GET;
