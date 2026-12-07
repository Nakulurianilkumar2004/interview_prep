import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay/verify";
import {
  recordWebhookEvent,
  markWebhookEventProcessed,
  processWebhookPaymentCaptured,
} from "@/services/billing.service";

export async function POST(request: Request) {
  const signature = request.headers.get("x-razorpay-signature");
  const rawBody = await request.text();

  if (!signature || !verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  const payload = JSON.parse(rawBody) as {
    event: string;
    payload: { payment?: { entity: { id: string; order_id: string } } };
  };

  // Razorpay sends the unique event id in this header (the body has none).
  const eventId = request.headers.get("x-razorpay-event-id");
  if (!eventId) {
    return NextResponse.json({ error: "Missing event id" }, { status: 400 });
  }

  const { alreadyProcessed } = await recordWebhookEvent(eventId, payload.event, payload);
  if (alreadyProcessed) {
    return NextResponse.json({ ok: true, note: "already processed" });
  }

  try {
    if (payload.event === "payment.captured" && payload.payload.payment) {
      const entity = payload.payload.payment.entity;
      await processWebhookPaymentCaptured({
        order_id: entity.order_id,
        payment_id: entity.id,
      });
    }
    await markWebhookEventProcessed(eventId);
  } catch {
    // Leave processed=false so Razorpay's retry of this event id gets a real
    // second attempt instead of short-circuiting on alreadyProcessed.
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
