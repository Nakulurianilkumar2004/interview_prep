"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NAV_ITEMS } from "@/lib/nav";

function isActive(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

const GROUPS = [
  { title: "Workspace", items: NAV_ITEMS.filter((i) => i.section !== "account") },
  { title: "Account", items: NAV_ITEMS.filter((i) => i.section === "account") },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="space-y-5">
      {GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{group.title}</p>
          {group.items.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 ${
                  active
                    ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                    : "font-medium text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                }`}
              >
                <item.icon className="size-[18px] shrink-0" aria-hidden />
                {item.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/** The sidebar as a slide-in drawer on small screens. */
export function MobileNav({ brand, footer }: { brand: ReactNode; footer: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="icon-lg" aria-label="Open menu" />}>
        <Menu className="size-4" />
      </DialogTrigger>
      <DialogContent className="top-0 left-0 flex h-dvh max-h-dvh w-72 max-w-[85vw] translate-x-0 translate-y-0 flex-col gap-5 rounded-none border-y-0 border-l-0 bg-sidebar p-4">
        <DialogTitle className="sr-only">Menu</DialogTitle>
        {/* Closes the drawer when the logo or the upgrade link is followed. */}
        <div onClick={() => setOpen(false)} className="pr-8">
          {brand}
        </div>
        <SidebarNav onNavigate={() => setOpen(false)} />
        <div className="mt-auto space-y-3">
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <Sun className="size-4 dark:hidden" />
            <Moon className="hidden size-4 dark:block" />
            Toggle dark mode
          </Button>
          <div onClick={() => setOpen(false)}>{footer}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
