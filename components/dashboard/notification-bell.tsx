"use client";

import Link from "next/link";
import { Bell, CheckCircle2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TONES } from "@/lib/dashboard/tones";
import type { Notice } from "@/lib/dashboard/notices";

export function NotificationBell({ notices }: { notices: Notice[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Reminders${notices.length ? ` (${notices.length})` : ""}`}
        className="relative grid size-10 place-items-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Bell className="size-5" aria-hidden />
        {notices.length > 0 && (
          <span className="absolute right-1 top-1 grid size-4.5 place-items-center rounded-full bg-rose-500 text-[10px] font-semibold text-white ring-2 ring-background">
            {notices.length}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Reminders</DropdownMenuLabel>
          {notices.length === 0 && (
            <div className="flex items-center gap-2 px-2 py-4 text-sm text-muted-foreground">
              <CheckCircle2 className="size-4 text-success" /> You&apos;re all caught up.
            </div>
          )}
          {notices.map((n) => (
            <DropdownMenuItem key={n.id} render={<Link href={n.href} />} className="items-start gap-3 py-2">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full bg-current ${TONES[n.tone].icon}`} />
              <span className="min-w-0">
                <span className="block text-sm font-medium">{n.title}</span>
                <span className="block text-xs text-muted-foreground">{n.detail}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
