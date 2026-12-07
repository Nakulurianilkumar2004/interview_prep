import Link from "next/link";
import { ArrowRight, Rocket } from "lucide-react";

export function PromoCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-4 text-white shadow-lg shadow-indigo-600/25">
      <div className="absolute -right-6 -top-6 size-24 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 left-4 size-20 rounded-full bg-white/10" />
      <div className="relative flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/15">
          <Rocket className="size-6" aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug">Build Your Dream Career</p>
          <p className="mt-1 text-xs text-white/80">Learn. Practice. Apply.</p>
        </div>
      </div>
      <Link
        href="/dashboard/ats"
        className="relative mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
      >
        Get Started <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}
