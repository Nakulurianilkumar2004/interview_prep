import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { TONES, type Tone } from "@/lib/dashboard/tones";

export function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  tone = "indigo",
  corner,
  children,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  icon?: LucideIcon;
  tone?: Tone;
  /** Replaces the icon tile, e.g. a plan pill. */
  corner?: ReactNode;
  children?: ReactNode;
}) {
  const t = TONES[tone];
  return (
    <div className="flex min-w-0 flex-col rounded-2xl border bg-card p-4 sm:p-5">
      <div className="flex min-h-9 items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {corner ??
          (Icon && (
            <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${t.tile}`}>
              <Icon className={`size-4.5 ${t.icon}`} aria-hidden />
            </span>
          ))}
      </div>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="font-heading text-3xl font-bold tabular-nums">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </p>
      {children && <div className="mt-auto pt-3 text-xs text-muted-foreground sm:text-sm">{children}</div>}
    </div>
  );
}
