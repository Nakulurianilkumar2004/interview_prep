import type { ReactNode } from "react";
import { auth } from "@/lib/auth";
import { BrandLogo } from "@/components/dashboard/brand-logo";
import { GlobalSearch } from "@/components/dashboard/global-search";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { PromoCard } from "@/components/dashboard/promo-card";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { MobileNav, SidebarNav } from "@/components/dashboard/sidebar-nav";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { getEntitlements } from "@/lib/billing/entitlements";
import { buildNotices } from "@/lib/dashboard/notices";
import { SITE } from "@/lib/site";
import { listDueRevisions } from "@/services/dsa.service";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const user = session?.user;

  const [entitlements, due] = user?.id
    ? await Promise.all([getEntitlements(user.id), listDueRevisions(user.id)])
    : [null, []];

  const notices = entitlements
    ? buildNotices({
        isPro: entitlements.isPro,
        proDaysLeft: entitlements.proDaysLeft,
        scanCreditsRemaining: entitlements.scanCreditsRemaining,
        welcomeScanAvailable: entitlements.welcomeScanAvailable,
        dueRevisions: due.length,
      })
    : [];

  return (
    <div className="flex min-h-full flex-1">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col gap-6 overflow-y-auto border-r bg-sidebar px-4 py-5 lg:flex">
        <BrandLogo />
        <div className="flex-1">
          <SidebarNav />
        </div>
        <div className="space-y-4">
          <PromoCard />
          <p className="px-2 text-xs text-muted-foreground">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="lg:hidden">
            <MobileNav />
          </div>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <NotificationBell notices={notices} />
            <ThemeToggle />
            <UserMenu
              name={user?.name ?? user?.email ?? "Account"}
              email={user?.email ?? ""}
              image={user?.image}
            />
            <SignOutButton />
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
