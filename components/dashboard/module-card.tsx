import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { TONES, type Tone } from "@/lib/dashboard/tones";

type ModuleCardProps = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  tone: Tone;
  /** Short live status, e.g. "12 solved". */
  badge?: string;
};

export function ModuleCard({ title, description, href, icon: Icon, tone, badge }: ModuleCardProps) {
  const t = TONES[tone];
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm outline-none transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className={`grid size-14 shrink-0 place-items-center rounded-2xl ${t.tile}`}>
        <Icon className={`size-7 ${t.icon}`} aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          {badge && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{description}</p>
      </div>
      <span className="grid size-9 shrink-0 place-items-center rounded-full border bg-background text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <ArrowRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}
