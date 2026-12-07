import { auth } from "@/lib/auth";
import { listActivePlans } from "@/services/billing.service";
import { getEntitlements } from "@/lib/billing/entitlements";
import { PlanPicker } from "@/components/billing/plan-picker";
import { PassStatus } from "@/components/billing/pass-status";

export const metadata = { title: "Billing" };

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [plans, entitlements] = await Promise.all([
    listActivePlans(),
    getEntitlements(session.user.id),
  ]);

  const isTestMode = process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
        <p className="text-muted-foreground">
          Prepaid passes — pay once via UPI, QR or card. No subscription, no auto-renewal.
        </p>
        {isTestMode && (
          <p className="mt-1 text-sm text-muted-foreground">
            Razorpay test mode: use card{" "}
            <code className="rounded bg-muted px-1">4111 1111 1111 1111</code> with any future
            date and CVV.
          </p>
        )}
      </div>
      <PassStatus entitlements={entitlements} />
      <PlanPicker
        isPro={entitlements.isPro}
        plans={plans.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          priceInPaise: p.priceInPaise,
          currency: p.currency,
          durationDays: p.durationDays,
          scanCredits: p.scanCredits,
        }))}
      />
    </div>
  );
}
