import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FREE_FEATURES, PASSES, PRO_FEATURES } from "@/lib/billing/passes";

export const metadata = {
  title: "Pricing",
  description: "Prepaid Pro passes from ₹79. Pay once via UPI, QR or card — no subscription.",
};

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {items.map((i) => (
        <li key={i} className="flex items-start gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-success" /> {i}
        </li>
      ))}
    </ul>
  );
}

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-16">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Simple prepaid pricing</h1>
        <p className="text-muted-foreground">
          Pay once through Razorpay (UPI, QR or card). No auto-renewal, no recurring charges.
          Prices are in Indian Rupees and include applicable taxes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>
              <span className="text-3xl font-bold text-foreground">₹0</span> forever
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <List items={FREE_FEATURES} />
            <Button variant="outline" className="w-full" render={<Link href="/register" />}>
              Start free
            </Button>
          </CardContent>
        </Card>

        {PASSES.map((pass) => (
          <Card key={pass.slug} className={pass.durationDays >= 90 ? "border-primary" : undefined}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{pass.name}</CardTitle>
                {pass.durationDays >= 90 && <Badge>Best value</Badge>}
              </div>
              <CardDescription>
                <span className="text-3xl font-bold text-foreground">
                  ₹{pass.priceInPaise / 100}
                </span>{" "}
                one-time · {pass.durationDays} days
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" />
                  {pass.durationDays} days of Pro access
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" />
                  {pass.scanCredits} AI ATS scans
                </li>
              </ul>
              <List items={PRO_FEATURES.slice(1)} />
              <Button className="w-full" render={<Link href="/dashboard/billing" />}>
                Get this pass
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Buying a second pass while one is active adds its days and scans on top. See our{" "}
        <Link href="/refund-policy" className="underline">
          refund policy
        </Link>
        .
      </p>
    </main>
  );
}
