import Link from "next/link";
import { ArrowRight } from "lucide-react";

const IST = "Asia/Kolkata";

function greeting(now: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: IST }).format(now));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export function HeroBanner({
  name,
  streak,
  problemHref,
  now = new Date(),
}: {
  name?: string | null;
  streak: number;
  problemHref: string;
  now?: Date;
}) {
  const date = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: IST }).format(now);

  return (
    <section className="relative overflow-hidden rounded-2xl bg-[#1e1b4b] p-6 text-white sm:p-8 dark:ring-1 dark:ring-white/10">
      <svg aria-hidden viewBox="0 0 260 260" className="pointer-events-none absolute -right-12 -top-12 size-64 text-indigo-400/30 sm:-right-6 sm:-top-8 sm:size-72">
        {[56, 92, 128].map((r) => (
          <circle key={r} cx="130" cy="130" r={r} fill="none" stroke="currentColor" />
        ))}
      </svg>
      <div className="relative">
        <p className="text-sm font-medium text-indigo-200">{date}</p>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight break-words sm:text-4xl">
          {greeting(now)}
          {name ? `, ${name}` : ""}
        </h1>
        <p className="mt-3 max-w-lg leading-relaxed text-indigo-100/90">
          {streak > 0
            ? `You're on a ${streak}-day streak. Solve one more problem today to keep it going.`
            : "Your streak starts today. Solve one problem, scan your resume, and you're already ahead of yesterday."}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href={problemHref}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#1e1b4b] outline-none transition-colors hover:bg-indigo-50 focus-visible:ring-3 focus-visible:ring-indigo-300"
          >
            Solve today&apos;s problem <ArrowRight className="size-4" aria-hidden />
          </Link>
          <a
            href="#tools"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-indigo-400/60 px-5 text-sm font-semibold text-indigo-100 outline-none transition-colors hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-indigo-300"
          >
            Explore all tools
          </a>
        </div>
      </div>
    </section>
  );
}
