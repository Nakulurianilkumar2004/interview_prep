"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];

/** Picks the window the performance cards cover. */
export function RangeSelect({ days }: { days: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Select
      items={RANGES}
      value={String(days)}
      onValueChange={(value) =>
        value && start(() => router.replace(value === "7" ? "/dashboard" : `/dashboard?range=${value}`, { scroll: false }))
      }
    >
      <SelectTrigger aria-label="Time range" aria-busy={pending} className="bg-card font-medium">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {RANGES.map((r) => (
          <SelectItem key={r.value} value={r.value}>
            {r.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
