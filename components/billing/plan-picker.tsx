"use client";

import Script from "next/script";
import { useState } from "react";
import { toast } from "sonner";
import { PRO_FEATURES } from "@/lib/billing/passes";
import { PlanCard, planButton } from "@/components/billing/plan-card";
import { SITE } from "@/lib/site";

export type PassPlan = {
  id: string;
  name: string;
  slug: string;
  priceInPaise: number;
  currency: string;
  durationDays: number;
  scanCredits: number;
  interviewCredits: number;
};

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
  }
}

export function PlanPicker({ plans, isPro, paymentsEnabled }: { plans: PassPlan[]; isPro: boolean; paymentsEnabled: boolean }) {
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);

  async function handleBuy(plan: PassPlan) {
    if (!paymentsEnabled) {
      toast.info("Payments are not open yet. You have not been charged.");
      return;
    }
    setLoadingSlug(plan.slug);
    try {
      const res = await fetch("/api/v1/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug: plan.slug }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not start checkout");
        setLoadingSlug(null);
        return;
      }

      const razorpay = new window.Razorpay({
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        order_id: data.order.id,
        name: SITE.name,
        description: plan.name,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/v1/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            toast.error(verifyData.error ?? "Payment verification failed");
            setLoadingSlug(null);
            return;
          }
          toast.success("Pro is active");
          window.location.reload();
        },
        modal: { ondismiss: () => setLoadingSlug(null) },
        theme: { color: "#4a2bb0" },
      });
      razorpay.on("payment.failed", () => {
        toast.error("Payment failed — you were not charged. Please try again.");
        setLoadingSlug(null);
      });
      razorpay.open();
    } catch {
      toast.error("Could not start checkout");
      setLoadingSlug(null);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="grid max-w-md gap-5 pt-2">
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            name={plan.name}
            price={`₹${(plan.priceInPaise / 100).toFixed(0)}`}
            note={`one-time · ₹${(plan.priceInPaise / 100 / plan.durationDays).toFixed(1)}/day`}
            features={[`${plan.durationDays} days of Pro access`, ...PRO_FEATURES]}
          >
            <button
              type="button"
              className={`${planButton} bg-primary text-primary-foreground`}
              onClick={() => handleBuy(plan)}
              disabled={loadingSlug !== null}
            >
              {loadingSlug === plan.slug ? "Starting checkout..." : isPro ? `Extend +${plan.durationDays} days` : "Buy pass"}
            </button>
          </PlanCard>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        No auto-renewal. After 30 days, buy again to continue. Buying while a pass is active adds days, scans and
        interviews on top.
      </p>
    </>
  );
}
