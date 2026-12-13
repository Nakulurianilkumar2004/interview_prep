import Link from "next/link";
import { PRO_PRICE } from "@/lib/billing/limits";

/** The plan summary at the bottom of the sidebar. */
export function PromoCard({ isPro, proDaysLeft }: { isPro: boolean; proDaysLeft: number }) {
  return (
    <div className="rounded-2xl border bg-background p-4">
      <p className="text-sm font-semibold">{isPro ? "You're on Pro" : "You're on the Free plan"}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {isPro
          ? `${proDaysLeft} day${proDaysLeft === 1 ? "" : "s"} left on your pass.`
          : `Full DSA sheet, mock interviews and every test for ${PRO_PRICE} a month.`}
      </p>
      <Link
        href="/dashboard/billing"
        className="mt-3 flex h-10 items-center justify-center rounded-xl bg-foreground text-sm font-semibold text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {isPro ? "Manage plan" : "Upgrade to Pro"}
      </Link>
    </div>
  );
}
