import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { consumeRateLimit } from "@/lib/rate-limit";

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;

export async function POST(req: Request) {
  const pathname = new URL(req.url).pathname;
  const isSignUp = pathname.endsWith("/sign-up/email");
  const isSignIn = pathname.endsWith("/sign-in/email");
  const isPasswordReset = pathname.includes("forget-password") || pathname.includes("reset-password");

  if (isSignUp || isSignIn || isPasswordReset) {
    const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const limit = isSignUp ? 5 : isSignIn ? 10 : 5;
    const windowMs = isSignUp || isPasswordReset ? 60 * 60 * 1000 : 10 * 60 * 1000;
    const result = await consumeRateLimit({ key: `auth:${ip}:${pathname}`, limit, windowMs });
    if (!result.allowed) {
      const retryAfter = Math.max(1, Math.ceil((result.resetAt.getTime() - Date.now()) / 1000));
      return NextResponse.json(
        { message: "Maombi yamezidi. Subiri kidogo kisha ujaribu tena.", code: "RATE_LIMITED" },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }
  }

  return handlers.POST(req);
}
