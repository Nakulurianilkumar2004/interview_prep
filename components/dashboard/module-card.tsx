import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { TONES, type Tone } from "@/lib/dashboard/tones";

type ModuleCardProps = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  tone: Tone;
  cta: string;
  /** Short live status, e.g. "12 solved". */
  badge?: string;
};

export function ModuleCard({ title, description, href, icon: Icon, tone, cta, badge }: ModuleCardProps) {
  const t = TONES[tone];
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border bg-card p-5 outline-none transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="flex items-start justify-between gap-2">
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${t.tile}`}>
          <Icon className={`size-5 ${t.icon}`} aria-hidden />
        </span>
        {badge && <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{badge}</span>}
      </div>
      <h3 className="mt-4 font-heading text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <span className={`mt-auto pt-4 text-sm font-semibold ${t.icon}`}>
        {cta} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
      </span>
    </Link>
  );
}
