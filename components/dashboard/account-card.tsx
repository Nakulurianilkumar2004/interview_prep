import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PRO_PRICE } from "@/lib/billing/limits";

/** Who is signed in and on which plan, at the bottom of the sidebar. */
export function AccountCard({ name, isPro, proDaysLeft }: { name: string; isPro: boolean; proDaysLeft: number }) {
  return (
    <Link
      href="/dashboard/billing"
      className="flex items-center gap-3 rounded-xl bg-[#1d1450] p-3 outline-none transition-colors hover:bg-[#170f42] focus-visible:ring-3 focus-visible:ring-sidebar-ring"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-200 text-sm font-bold text-violet-950" aria-hidden>
        {name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{name}</span>
        <span className="block text-xs text-sidebar-foreground/75">
          {isPro ? `Pro · ${proDaysLeft} day${proDaysLeft === 1 ? "" : "s"} left` : `Free · Pro is ${PRO_PRICE}`}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0" aria-hidden />
    </Link>
  );
}
