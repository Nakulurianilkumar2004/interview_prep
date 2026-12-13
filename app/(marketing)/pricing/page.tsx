import Link from "next/link";
import { PlanCard, planButton } from "@/components/billing/plan-card";
import { FREE_FEATURES, PASSES, PRO_FEATURES } from "@/lib/billing/passes";

export const metadata = {
  title: "Pricing",
  description: "Pro is ₹49 for 30 days. Pay once via UPI, QR or card — no auto-renewal.",
};

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-16">
      <div className="text-center">
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Simple prepaid pricing</h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Pay once through Razorpay (UPI, QR or card). No auto-renewal, no recurring charges. Prices are in Indian
          Rupees and include applicable taxes.
        </p>
      </div>

      <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-2">
        <PlanCard name="Free" price="₹0" note="forever" features={FREE_FEATURES}>
          <Link href="/register" className={`${planButton} border bg-background`}>
            Start free
          </Link>
        </PlanCard>

        {PASSES.map((pass) => (
          <PlanCard
            key={pass.slug}
            name={pass.name}
            price={`₹${pass.priceInPaise / 100}`}
            note={`one-time · ${pass.durationDays} days`}
            features={[`${pass.durationDays} days of Pro access`, ...PRO_FEATURES]}
          >
            <Link href="/dashboard/billing" className={`${planButton} bg-primary text-primary-foreground`}>
              Get this pass
            </Link>
          </PlanCard>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        A pass lasts 30 days; unused scans and interviews end with it. Buying again while it is active adds days,
        scans and interviews on top. See our{" "}
        <Link href="/refund-policy" className="underline">
          refund policy
        </Link>
        .
      </p>
    </main>
  );
}
