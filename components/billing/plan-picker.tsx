"use client";

import Script from "next/script";
import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE } from "@/lib/site";

export type PassPlan = {
  id: string;
  name: string;
  slug: string;
  priceInPaise: number;
  currency: string;
  durationDays: number;
  scanCredits: number;
};

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
  }
}

export function PlanPicker({ plans, isPro }: { plans: PassPlan[]; isPro: boolean }) {
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);

  async function handleBuy(plan: PassPlan) {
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
          toast.success("Pass activated — scan credits added");
          window.location.reload();
        },
        modal: { ondismiss: () => setLoadingSlug(null) },
        theme: { color: "#0f172a" },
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {plans.map((plan) => {
          const best = plan.durationDays >= 90;
          const perDay = (plan.priceInPaise / 100 / plan.durationDays).toFixed(1);
          return (
            <Card key={plan.id} className={best ? "border-primary" : undefined}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {best && <Badge>Best value</Badge>}
                </div>
                <CardDescription>
                  <span className="text-3xl font-bold text-foreground">
                    ₹{(plan.priceInPaise / 100).toFixed(0)}
                  </span>{" "}
                  · one-time · ₹{perDay}/day
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-1.5 text-sm">
                  {[
                    `${plan.durationDays} days of Pro access`,
                    `${plan.scanCredits} AI ATS scans`,
                    "Unlimited quizzes + full explanations",
                    "All 14 resume templates",
                    "Full HR & referral template pack",
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <Check className="size-4 text-success" /> {line}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  onClick={() => handleBuy(plan)}
                  disabled={loadingSlug !== null}
                >
                  {loadingSlug === plan.slug
                    ? "Starting checkout..."
                    : isPro
                      ? `Extend +${plan.durationDays} days`
                      : "Buy pass"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        No auto-renewal. Buying while a pass is active stacks the days and scans on top.
      </p>
    </>
  );
}
