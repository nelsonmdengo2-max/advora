import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type SettloEvent = {
  id?: string;
  type?: string;
  data?: { id?: string; merchant_reference?: string };
};

function verifySignature(rawBody: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = new Map(header.split(",").map((part) => {
    const index = part.indexOf("=");
    return index < 0 ? [part, ""] : [part.slice(0, index).trim(), part.slice(index + 1).trim()];
  }));
  const timestamp = parts.get("t") || "";
  const signature = parts.get("v1") || "";
  const timestampNumber = Number(timestamp);
  if (!Number.isFinite(timestampNumber) || Math.abs(Date.now() / 1000 - timestampNumber) >= 300) return false;
  const expected = createHmac("sha256", secret).update(timestamp).update(".").update(rawBody).digest("hex");
  const receivedBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

export async function POST(req: Request) {
  const webhookSecret = process.env.SETTLO_WEBHOOK_SECRET;
  if (!webhookSecret) return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });

  const rawBody = await req.text();
  if (rawBody.length > 64_000) return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  if (!verifySignature(rawBody, req.headers.get("settlo-signature"), webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const eventId = req.headers.get("settlo-event-id");
  if (!eventId || eventId.length > 128) return NextResponse.json({ error: "Missing event id." }, { status: 400 });

  let event: SettloEvent;
  try {
    event = JSON.parse(rawBody) as SettloEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (!event.type || !event.id) return NextResponse.json({ error: "Invalid event." }, { status: 400 });

  try {
    const paymentRecord = event.type.startsWith("payment_intent.") && event.data?.merchant_reference
      ? await prisma.billingPayment.findUnique({ where: { merchantReference: event.data.merchant_reference } })
      : null;

    let currentState: string | undefined;
    let providerPaymentId: string | undefined;
    if (paymentRecord && event.data?.id) {
      const apiKey = process.env.SETTLO_SECRET_KEY;
      if (!apiKey) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
      const providerResponse = await fetch(
        `https://api.settlopay.co.tz/v1/payments/${encodeURIComponent(event.data.id)}`,
        { headers: { Authorization: `Bearer ${apiKey}`, "Settlo-Version": "2026-04-29" }, signal: AbortSignal.timeout(7000) },
      );
      if (!providerResponse.ok) return NextResponse.json({ error: "Could not verify payment state." }, { status: 502 });
      const currentPayment = await providerResponse.json();
      if (currentPayment.merchant_reference !== paymentRecord.merchantReference ||
          currentPayment.amount?.currency !== paymentRecord.currency ||
          Number(currentPayment.amount?.value) !== paymentRecord.amountTzs) {
        return NextResponse.json({ error: "Payment details did not match." }, { status: 400 });
      }
      currentState = currentPayment.state;
      providerPaymentId = currentPayment.id;
    }

    await prisma.$transaction(async (tx) => {
      await tx.paymentWebhookEvent.create({ data: { eventId, eventType: event.type! } });
      if (!paymentRecord || !providerPaymentId ||
          !["SUCCEEDED", "FAILED", "BLOCKED", "EXPIRED", "CANCELLED"].includes(currentState || "")) return;

      const update = await tx.billingPayment.updateMany({
        where: { id: paymentRecord.id, status: "PENDING" },
        data: { status: currentState!, providerPaymentId },
      });

      if (update.count > 0 && currentState === "SUCCEEDED") {
        const periodEnd = new Date();
        periodEnd.setMonth(periodEnd.getMonth() + 1);
        await tx.billingSubscription.upsert({
          where: { workspaceId: paymentRecord.workspaceId },
          create: {
            workspaceId: paymentRecord.workspaceId,
            plan: paymentRecord.plan,
            status: "ACTIVE",
            startedAt: new Date(),
            currentPeriodEnd: periodEnd,
          },
          update: {
            plan: paymentRecord.plan,
            status: "ACTIVE",
            startedAt: new Date(),
            currentPeriodEnd: periodEnd,
          },
        });
      }
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ received: true, duplicate: true });
    }
    console.error("Settlo webhook processing failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
