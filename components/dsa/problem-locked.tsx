import Link from "next/link";
import { Lock } from "lucide-react";
import { FREE_DSA_SLUGS, PRO_PRICE } from "@/lib/billing/limits";

export function ProblemLocked({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border bg-card p-6 text-center sm:p-10">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-accent text-primary">
        <Lock className="size-5" aria-hidden />
      </span>
      <h1 className="font-heading text-2xl font-bold">{title} is on Pro</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        The free plan has {FREE_DSA_SLUGS.length} problems. Pro opens the whole DSA sheet for 30 days at {PRO_PRICE}.
      </p>
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/dashboard/billing" className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          Upgrade to Pro
        </Link>
        <Link href="/dashboard/dsa" className="inline-flex h-11 items-center justify-center rounded-xl border px-5 text-sm font-semibold hover:bg-muted">
          Back to the sheet
        </Link>
      </div>
    </div>
  );
}
