import Link from "next/link";
import { Sparkles, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ScanAccess } from "@/components/ats/types";

/** Tells the student, at a glance, what the AI deep report will cost them. */
export function CreditsPill({ access, proDaysLeft }: { access: ScanAccess; proDaysLeft: number }) {
  if (access.kind === "pro") {
    return (
      <Badge variant="success" className="h-7 gap-1.5 px-3 text-xs tabular-nums">
        <Zap className="size-3.5" />
        {access.left} deep scan{access.left === 1 ? "" : "s"} left
        {proDaysLeft > 0 && <span className="text-success/70">· {proDaysLeft}d</span>}
      </Badge>
    );
  }
  if (access.kind === "welcome") {
    return (
      <Badge variant="secondary" className="h-7 gap-1.5 px-3 text-xs">
        <Sparkles className="size-3.5" /> 1 free deep scan
      </Badge>
    );
  }
  return (
    <Link
      href="/dashboard/billing"
      className="inline-flex h-7 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-3 text-xs font-medium text-primary hover:bg-primary/10"
    >
      <Zap className="size-3.5" /> No deep scans left · Get Pro
    </Link>
  );
}
