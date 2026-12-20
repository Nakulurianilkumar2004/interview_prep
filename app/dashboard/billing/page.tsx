import { auth } from "@/lib/auth";
import { listActivePlans } from "@/services/billing.service";
import { getEntitlements } from "@/lib/billing/entitlements";
import { PlanPicker } from "@/components/billing/plan-picker";
import { PassStatus } from "@/components/billing/pass-status";
import { PageHeader } from "@/components/dashboard/page-header";

export const metadata = { title: "Billing" };

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [plans, entitlements] = await Promise.all([listActivePlans(), getEntitlements(session.user.id)]);

  // Without Razorpay keys, buying only says that payments are not open yet.
  const paymentsEnabled = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const isTestMode = process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_");

  return (
    <div className="space-y-6">
      <PageHeader plain eyebrow="Preferences" title="Billing">
        Prepaid passes: pay once by UPI, QR or card. No subscription and no auto-renewal.
        {isTestMode && (
          <p className="mt-1">
            Razorpay test mode: use UPI ID <code className="rounded bg-muted px-1">success@razorpay</code>, or card{" "}
            <code className="rounded bg-muted px-1">4100 2800 0000 1007</code> with any future date and CVV.
          </p>
        )}
      </PageHeader>
      <PassStatus entitlements={entitlements} />
      <PlanPicker
        isPro={entitlements.isPro}
        paymentsEnabled={paymentsEnabled}
        plans={plans.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          priceInPaise: p.priceInPaise,
          currency: p.currency,
          durationDays: p.durationDays,
          scanCredits: p.scanCredits,
          interviewCredits: p.interviewCredits,
        }))}
      />
    </div>
  );
}
