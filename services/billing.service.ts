import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { plans, payments, paymentEvents } from "@/lib/db/schema";
import { getRazorpayClient } from "@/lib/razorpay/client";
import { verifyPaymentSignature } from "@/lib/razorpay/verify";

export async function listActivePlans() {
  return db.select().from(plans).where(eq(plans.isActive, true));
}

export async function createCheckoutOrder(userId: string, planSlug: string) {
  const [plan] = await db.select().from(plans).where(eq(plans.slug, planSlug)).limit(1);
  if (!plan || !plan.isActive) throw new Error("Plan not found");
  if (plan.priceInPaise <= 0) throw new Error("This plan does not require checkout");

  const razorpay = getRazorpayClient();
  const order = await razorpay.orders.create({
    amount: plan.priceInPaise,
    currency: plan.currency,
    // userId is recorded for dashboard forensics only — the grant never
    // trusts notes; it reads the payments row stored below.
    notes: { userId },
  });

  await db.insert(payments).values({
    userId,
    planId: plan.id,
    razorpayOrderId: order.id,
    amountInPaise: plan.priceInPaise,
    currency: plan.currency,
    status: "CREATED",
  });

  return { order, keyId: process.env.RAZORPAY_KEY_ID, plan };
}

/**
 * Exactly-once pass grant, shared by /verify and the payment.captured
 * webhook — whichever arrives first wins; the other matches zero rows.
 *
 * The neon-http driver has no multi-statement transactions, so claim + grant
 * run as ONE SQL statement: the row-level lock taken by the UPDATE on
 * payments (status CREATED → CAPTURED) is the linearization point, and the
 * entitlement upsert only sees rows the claim actually returned.
 *
 * Stacking: an active pass is extended (GREATEST(expiry, now()) + duration)
 * and credits are added on top; an expired pass restarts from now with fresh
 * credits. A pass also uses up the free welcome scan, so it gives exactly the
 * number of scans it advertises.
 */
export async function grantPassForOrder(razorpayOrderId: string, razorpayPaymentId?: string) {
  const result = await db.execute(sql`
    WITH claimed AS (
      UPDATE payments
      SET status = 'CAPTURED',
          razorpay_payment_id = COALESCE(${razorpayPaymentId ?? null}, razorpay_payment_id)
      WHERE razorpay_order_id = ${razorpayOrderId} AND status = 'CREATED'
      RETURNING user_id, plan_id
    ), pass AS (
      SELECT c.user_id, p.duration_days, p.scan_credits, p.interview_credits
      FROM claimed c JOIN plans p ON p.id = c.plan_id
    )
    INSERT INTO user_entitlements
      (user_id, pro_expires_at, scan_credits_remaining, interview_credits_remaining, welcome_scan_used)
    SELECT user_id, now() + make_interval(days => duration_days), scan_credits, interview_credits, true FROM pass
    ON CONFLICT (user_id) DO UPDATE SET
      pro_expires_at = GREATEST(COALESCE(user_entitlements.pro_expires_at, now()), now())
                       + (EXCLUDED.pro_expires_at - now()),
      scan_credits_remaining = EXCLUDED.scan_credits_remaining
        + CASE WHEN user_entitlements.pro_expires_at > now() THEN user_entitlements.scan_credits_remaining ELSE 0 END,
      interview_credits_remaining = EXCLUDED.interview_credits_remaining
        + CASE WHEN user_entitlements.pro_expires_at > now() THEN user_entitlements.interview_credits_remaining ELSE 0 END,
      welcome_scan_used = true,
      updated_at = now()
    RETURNING user_id
  `);
  return { granted: result.rows.length > 0 };
}

// The plan actually paid for is looked up from the payments row recorded
// server-side at checkout, so a valid signature for order X can only ever
// grant order X's pass.
export async function verifyAndGrant(
  userId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
) {
  const isValid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  if (!isValid) throw new Error("Payment signature verification failed");

  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.razorpayOrderId, razorpayOrderId))
    .limit(1);
  if (!payment) throw new Error("Payment order not found");
  if (payment.userId !== userId) throw new Error("Payment order does not belong to this user");

  const { granted } = await grantPassForOrder(razorpayOrderId, razorpayPaymentId);
  // granted=false means the webhook got there first — still a success.
  return { success: true, granted };
}

// Defense-in-depth for when a client never calls /verify (browser closed
// mid-flow, network drop). Only order_id/payment id are read from the
// payload; the stored payments row is the source of truth for user and plan.
export async function processWebhookPaymentCaptured(payload: {
  order_id: string;
  payment_id?: string;
}) {
  // Unknown order (not ours) → no-op; webhook returns 200.
  await grantPassForOrder(payload.order_id, payload.payment_id);
}

// Inserts the event as unprocessed first; the caller marks it processed via
// markWebhookEventProcessed only after handling succeeds, so a failed
// attempt leaves it processed=false and Razorpay's retry of the same event
// id gets a real second attempt instead of being silently swallowed.
export async function recordWebhookEvent(
  eventId: string,
  eventType: string,
  payload: Record<string, unknown>,
) {
  const [existing] = await db
    .select({ id: paymentEvents.id, processed: paymentEvents.processed })
    .from(paymentEvents)
    .where(eq(paymentEvents.eventId, eventId))
    .limit(1);
  if (existing) return { alreadyProcessed: existing.processed };

  await db.insert(paymentEvents).values({ eventId, eventType, payload, processed: false });
  return { alreadyProcessed: false };
}

export async function markWebhookEventProcessed(eventId: string) {
  await db.update(paymentEvents).set({ processed: true }).where(eq(paymentEvents.eventId, eventId));
}
