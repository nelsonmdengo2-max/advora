import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const schema = z.object({
  workspaceId: z.string().min(1).max(128),
  plan: z.enum(["STARTER", "BUSINESS"]),
  customerPhone: z.string().trim().max(32).optional(),
});

const planPrices: Record<"STARTER" | "BUSINESS", string> = {
  STARTER: "ADVORA_STARTER_MONTHLY_TZS",
  BUSINESS: "ADVORA_BUSINESS_MONTHLY_TZS",
};

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Taarifa za malipo si sahihi." }, { status: 400 });

  const { workspaceId, plan, customerPhone } = parsed.data;
  const membership = await prisma.workspaceMember.findFirst({
    where: { workspaceId, userId: session.user.id, role: { in: ["OWNER", "ADMIN"] } },
    select: { id: true, workspaceId: true },
  });
  if (!membership) return NextResponse.json({ error: "Ni mmiliki au msimamizi pekee anayeweza kubadili mpango." }, { status: 403 });

  const secret = process.env.SETTLO_SECRET_KEY;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL;
  const amount = Number(process.env[planPrices[plan]]);
  if (!secret || !baseUrl || !Number.isSafeInteger(amount) || amount < 100) {
    return NextResponse.json({ error: "Malipo hayajaandaliwa kikamilifu. Wasiliana na msimamizi." }, { status: 503 });
  }

  const merchantReference = `advora_${randomUUID().replace(/-/g, "")}`;
  const idempotencyKey = `checkout_${merchantReference}`;
  const payload = {
    amount: { value: amount, currency: "TZS" },
    merchant_reference: merchantReference,
    description: `ADVORA ${plan} monthly subscription`,
    customer_email: session.user.email,
    customer_name: session.user.name,
    ...(customerPhone ? { customer_phone: customerPhone } : {}),
    return_url: new URL("/dashboard/billing?payment=return", baseUrl).toString(),
    cancel_url: new URL("/dashboard/billing?payment=cancelled", baseUrl).toString(),
    metadata: { workspace_id: workspaceId, user_id: session.user.id, plan, billing_period: "monthly" },
  };

  try {
    const response = await fetch("https://api.settlopay.co.tz/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
        "Settlo-Version": "2026-04-29",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || typeof result.id !== "string" || typeof result.url !== "string") {
      console.error("Settlo checkout creation failed", response.status, result?.code || "invalid_response");
      return NextResponse.json({ error: "Imeshindikana kuanzisha malipo. Jaribu tena baadaye." }, { status: 502 });
    }

    await prisma.billingPayment.create({
      data: {
        userId: session.user.id,
        workspaceId,
        plan,
        providerSessionId: result.id,
        merchantReference,
        checkoutUrl: result.url,
        amountTzs: amount,
        status: "PENDING",
      },
    });

    return NextResponse.json({ checkoutUrl: result.url, paymentId: result.id });
  } catch (error) {
    console.error("Settlo checkout request error", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Huduma ya malipo haipatikani kwa sasa." }, { status: 502 });
  }
}
