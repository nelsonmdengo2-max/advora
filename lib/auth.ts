import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is required");
}

const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
]
  .filter((value): value is string => Boolean(value))
  .map((value) => value.startsWith("http") ? value : `https://${value}`);

const trustedOrigins = Array.from(new Set([
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_APP_URL,
  ...vercelOrigins
].filter((value): value is string => Boolean(value))));

export const auth = betterAuth({
  appName: "ADVORA",
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || vercelOrigins[0],
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true
  },
  user: {
    additionalFields: {
      locale: { type: "string", required: false, defaultValue: "sw", input: true }
    }
  },
  session: { cookieCache: { enabled: true, maxAge: 300 } },
  trustedOrigins,
  plugins: [nextCookies()]
});
