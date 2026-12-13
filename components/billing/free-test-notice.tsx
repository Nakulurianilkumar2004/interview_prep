import Link from "next/link";
import { Lock } from "lucide-react";
import { getEntitlements } from "@/lib/billing/entitlements";
import { PRO_PRICE } from "@/lib/billing/limits";

/** Tells a free student where they stand before they press Start on a test. */
export async function FreeTestNotice({ userId }: { userId: string }) {
  const { isPro, freeTestAvailable } = await getEntitlements(userId);
  if (isPro) return null;
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-accent p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2.5 text-sm text-accent-foreground">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
        {freeTestAvailable
          ? "Free plan: you get one mock test, aptitude or company. Choose it well."
          : `You've used your free mock test. Pro opens every test for 30 days at ${PRO_PRICE}.`}
      </p>
      <Link
        href="/dashboard/billing"
        className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Upgrade to Pro
      </Link>
    </div>
  );
}
