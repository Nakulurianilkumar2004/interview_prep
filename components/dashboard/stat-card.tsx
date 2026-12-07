import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Sparkline } from "@/components/dashboard/sparkline";
import { TONES, type Tone } from "@/lib/dashboard/tones";

export function StatCard({
  icon: Icon,
  tone,
  value,
  label,
  action,
  corner,
  spark,
}: {
  icon: LucideIcon;
  tone: Tone;
  value: ReactNode;
  label: ReactNode;
  /** Right-aligned control, e.g. an Upgrade button. */
  action?: ReactNode;
  /** Small decoration in the top-right, e.g. a flame. */
  corner?: ReactNode;
  /** Real data for a faint chart along the bottom edge. */
  spark?: { id: string; values: number[]; className: string };
}) {
  const t = TONES[tone];
  return (
    <div className="relative flex min-h-[112px] items-center gap-4 overflow-hidden rounded-2xl border bg-card p-5 shadow-sm">
      <div className={`grid size-12 shrink-0 place-items-center rounded-2xl ${t.tile}`}>
        <Icon className={`size-6 ${t.icon}`} aria-hidden />
      </div>
      <div className="relative z-10 min-w-0 flex-1">
        <p className="truncate text-3xl font-semibold leading-tight tracking-tight tabular-nums">{value}</p>
        <p className="truncate text-sm text-muted-foreground">{label}</p>
      </div>
      {action && <div className="relative z-10 shrink-0">{action}</div>}
      {corner && <div className="absolute right-4 top-3 z-10">{corner}</div>}
      {spark && (
        <Sparkline
          id={spark.id}
          values={spark.values}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full ${spark.className}`}
        />
      )}
    </div>
  );
}
