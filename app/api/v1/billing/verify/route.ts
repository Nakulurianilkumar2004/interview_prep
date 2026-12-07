import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { verifyPaymentSchema } from "@/validators/billing";
import { verifyAndGrant } from "@/services/billing.service";

// Never unlock premium features from this response alone in the client —
// the webhook is the durable source of truth; this just gives fast feedback.
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = verifyPaymentSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  try {
    const result = await verifyAndGrant(
      session.user.id,
      parsed.data.razorpay_order_id,
      parsed.data.razorpay_payment_id,
      parsed.data.razorpay_signature,
    );
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment verification failed" },
      { status: 400 },
    );
  }
}
