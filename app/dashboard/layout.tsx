import type { ReactNode } from "react";
import { Flame, Trophy } from "lucide-react";
import { auth } from "@/lib/auth";
import { BrandLogo } from "@/components/dashboard/brand-logo";
import { GlobalSearch } from "@/components/dashboard/global-search";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { AccountCard } from "@/components/dashboard/account-card";
import { TabBar } from "@/components/dashboard/tab-bar";
import { MobileNav, SidebarNav } from "@/components/dashboard/sidebar-nav";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { RESUME_TEMPLATES } from "@/lib/builder/templates";
import { buildNotices } from "@/lib/dashboard/notices";
import { SITE } from "@/lib/site";
import {
  getRequestDsaStats,
  getRequestDueRevisions,
  getRequestEntitlements,
  getRequestProblems,
} from "@/services/dashboard.service";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const user = session?.user;

  const [entitlements, due, problems, dsa] = user?.id
    ? await Promise.all([
        getRequestEntitlements(user.id),
        getRequestDueRevisions(user.id),
        getRequestProblems(),
        getRequestDsaStats(user.id),
      ])
    : [null, [], [], null];

  const notices = entitlements
    ? buildNotices({
        isPro: entitlements.isPro,
        proDaysLeft: entitlements.proDaysLeft,
        scanCreditsRemaining: entitlements.scanCreditsRemaining,
        welcomeScanAvailable: entitlements.welcomeScanAvailable,
        dueRevisions: due.length,
      })
    : [];

  const account = (
    <AccountCard
      name={user?.name ?? user?.email ?? "Account"}
      isPro={entitlements?.isPro ?? false}
      proDaysLeft={entitlements?.proDaysLeft ?? 0}
    />
  );
  const chips = dsa
    ? [
        { icon: Flame, value: `${dsa.currentStreak} day${dsa.currentStreak === 1 ? "" : "s"}`, label: "DSA streak", color: "text-orange-500" },
        { icon: Trophy, value: `${dsa.solvedCount} solved`, label: "DSA problems", color: "text-amber-500" },
      ]
    : [];

  return (
    <div className="dashboard flex min-h-full flex-1">
      <aside className="sticky top-0 hidden h-screen w-66 shrink-0 flex-col gap-6 overflow-y-auto bg-sidebar bg-linear-to-b from-sidebar to-[#322381] px-3 py-5 text-sidebar-foreground lg:flex">
        <BrandLogo />
        <div className="relative flex-1">
          <SidebarNav />
        </div>
        <div className="relative">
          <svg aria-hidden viewBox="0 0 260 120" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-3 -top-20 h-28 w-[calc(100%+1.5rem)] text-[#543bc0]/70">
            <path d="M0 70C60 20 150 110 260 10v110H0z" fill="currentColor" />
          </svg>
          <div className="relative">{account}</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2 bg-background px-3 py-3 sm:gap-3 sm:px-8 sm:py-4">
          <div className="lg:hidden">
            <MobileNav brand={<BrandLogo />} footer={account} />
          </div>
          <GlobalSearch problems={problems} templates={RESUME_TEMPLATES.map((t) => t.name)} />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {chips.map((chip) => (
              <div key={chip.label} className="hidden h-11 items-center gap-2.5 rounded-xl border bg-card px-3 xl:flex">
                <chip.icon className={`size-5 ${chip.color}`} aria-hidden />
                <span className="leading-tight">
                  <span className="block text-sm font-bold tabular-nums">{chip.value}</span>
                  <span className="block text-[11px] text-muted-foreground">{chip.label}</span>
                </span>
              </div>
            ))}
            <NotificationBell notices={notices} />
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <UserMenu name={user?.name ?? user?.email ?? "Account"} image={user?.image} />
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
        <footer className="px-4 pb-6 text-xs text-muted-foreground sm:px-8">
          <p className="mx-auto max-w-7xl">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
        </footer>
        <TabBar brand={<BrandLogo />} footer={account} />
      </div>
    </div>
  );
}
