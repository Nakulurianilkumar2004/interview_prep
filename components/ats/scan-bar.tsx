import Link from "next/link";
import { Loader2, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The single primary action. It always says what the student should do next. */
export function ScanBar({
  label,
  hint,
  scanning,
  ready,
  needsPro,
  onPress,
  className,
}: {
  label: string;
  hint: string;
  scanning: boolean;
  /** Both inputs are valid, so pressing runs the scan. */
  ready: boolean;
  needsPro: boolean;
  onPress: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border bg-card/95 p-3 shadow-lg backdrop-blur", className)}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{label}</p>
        <p className="truncate text-xs text-muted-foreground">{hint}</p>
      </div>
      {needsPro && ready ? (
        <Button size="lg" render={<Link href="/dashboard/billing" />}>
          <Zap /> Get Pro
        </Button>
      ) : (
        <Button size="lg" disabled={scanning} onClick={onPress} className="min-w-28">
          {scanning ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {scanning ? "Working" : ready ? "Scan" : "Next"}
        </Button>
      )}
    </div>
  );
}
