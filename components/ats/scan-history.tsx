"use client";

import { History, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ScoreRing } from "@/components/ats/score-ring";
import { cn } from "@/lib/utils";
import type { HistoryItem } from "@/components/ats/types";

function when(iso: string): string {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: days > 300 ? "numeric" : undefined });
}

export function ScanHistory({
  items,
  activeId,
  loadingId,
  onOpen,
}: {
  items: HistoryItem[];
  activeId: string | null;
  loadingId: string | null;
  onOpen: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <Card className="border-dashed bg-transparent shadow-none ring-0 border">
        <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
          <History className="size-6 text-muted-foreground" />
          <p className="text-sm font-medium">No deep scans yet</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Your AI reports are saved here, so you can reopen one any time — free, no credit used.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <ul className="space-y-2">
      {items.map((h) => {
        const score = h.atsScore ?? h.keywordOverlapPercent;
        return (
          <li key={h.id}>
            <button
              type="button"
              onClick={() => onOpen(h.id)}
              disabled={loadingId !== null}
              aria-current={activeId === h.id}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:bg-muted/50 disabled:opacity-60",
                activeId === h.id && "border-primary bg-primary/5",
              )}
            >
              <ScoreRing value={score} size={44} stroke={5} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{h.jdTitle}</p>
                <p className="text-xs text-muted-foreground">
                  {when(h.createdAt)} · {h.atsScore !== null ? "AI score" : "keyword match"}
                </p>
              </div>
              {loadingId === h.id && <Loader2 className="size-4 shrink-0 animate-spin text-primary" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
