import { clampScore, scoreBand, type ScoreTone } from "@/lib/ats/score";
import { cn } from "@/lib/utils";

export const TONE_TEXT: Record<ScoreTone, string> = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};
export const TONE_SOFT_BG: Record<ScoreTone, string> = {
  success: "bg-success/10",
  warning: "bg-warning/10",
  destructive: "bg-destructive/10",
};

/** Circular 0–100 gauge, colour-coded by score band. Pure SVG, no chart library. */
export function ScoreRing({
  value,
  size = 128,
  stroke = 10,
  unit = "/100",
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  /** Small text under the number; pass "" to hide. */
  unit?: string;
  className?: string;
}) {
  const v = clampScore(value);
  const band = scoreBand(v);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const big = size >= 96;

  return (
    <div
      role="img"
      aria-label={`Score ${v} out of 100 — ${band.label}`}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`var(--${band.tone})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          style={{ transition: "stroke-dashoffset 700ms ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center leading-none">
        <span className={cn("font-semibold tabular-nums", big ? "text-4xl" : "text-sm")}>{v}</span>
        {big && unit && <span className="mt-1 text-xs text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}
