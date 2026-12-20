"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Code2, LayoutDashboard, Menu, Mic, ScanSearch } from "lucide-react";
import { MobileNav } from "@/components/dashboard/sidebar-nav";

const TABS = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "DSA", href: "/dashboard/dsa", icon: Code2 },
  { label: "Resume", href: "/dashboard/ats", icon: ScanSearch },
  { label: "Interview", href: "/dashboard/interview", icon: Mic },
];

// Solving, a running test and a live interview need the whole screen.
const FOCUS_SCREEN = /^\/dashboard\/(dsa|interview|aptitude)\/(?!topics(\/|$))[^/]+$/;

const ITEM =
  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset";

/** The phone's main navigation, within thumb reach. */
export function TabBar({ brand, footer }: { brand: ReactNode; footer: ReactNode }) {
  const pathname = usePathname();
  if (FOCUS_SCREEN.test(pathname)) return null;

  return (
    <>
      {/* Keeps the end of the page clear of the fixed bar. */}
      <div aria-hidden className="h-[calc(4rem+env(safe-area-inset-bottom))] lg:hidden" />
      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="grid grid-cols-5">
          {TABS.map((tab) => {
            const active = tab.href === "/dashboard" ? pathname === tab.href : pathname.startsWith(tab.href);
            return (
              <li key={tab.href}>
                <Link href={tab.href} aria-current={active ? "page" : undefined} className={`${ITEM} ${active ? "text-primary" : "text-muted-foreground"}`}>
                  <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? "bg-accent" : ""}`}>
                    <tab.icon className="size-5" aria-hidden />
                  </span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
          <li>
            <MobileNav
              brand={brand}
              footer={footer}
              trigger={<button type="button" className={`${ITEM} w-full text-muted-foreground`} />}
            >
              <span className="grid h-7 w-12 place-items-center">
                <Menu className="size-5" aria-hidden />
              </span>
              More
            </MobileNav>
          </li>
        </ul>
      </nav>
    </>
  );
}
