import type { ReactNode } from "react";
import { auth } from "@/lib/auth";
import { BrandLogo } from "@/components/dashboard/brand-logo";
import { GlobalSearch } from "@/components/dashboard/global-search";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { PromoCard } from "@/components/dashboard/promo-card";
import { MobileNav, SidebarNav } from "@/components/dashboard/sidebar-nav";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { getEntitlements } from "@/lib/billing/entitlements";
import { RESUME_TEMPLATES } from "@/lib/builder/templates";
import { buildNotices } from "@/lib/dashboard/notices";
import { SITE } from "@/lib/site";
import { listSearchableProblems } from "@/services/dashboard.service";
import { listDueRevisions } from "@/services/dsa.service";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const user = session?.user;

  const [entitlements, due, problems] = user?.id
    ? await Promise.all([getEntitlements(user.id), listDueRevisions(user.id), listSearchableProblems()])
    : [null, [], []];

  const notices = entitlements
    ? buildNotices({
        isPro: entitlements.isPro,
        proDaysLeft: entitlements.proDaysLeft,
        scanCreditsRemaining: entitlements.scanCreditsRemaining,
        welcomeScanAvailable: entitlements.welcomeScanAvailable,
        dueRevisions: due.length,
      })
    : [];

  const promo = <PromoCard isPro={entitlements?.isPro ?? false} proDaysLeft={entitlements?.proDaysLeft ?? 0} />;

  return (
    <div className="dashboard flex min-h-full flex-1">
      <aside className="sticky top-0 hidden h-screen w-58 shrink-0 flex-col gap-6 overflow-y-auto border-r bg-sidebar px-3 py-5 lg:flex">
        <BrandLogo />
        <div className="flex-1">
          <SidebarNav />
        </div>
        {promo}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b bg-card px-3 py-3 sm:gap-3 sm:px-8 sm:py-4">
          <div className="lg:hidden">
            <MobileNav brand={<BrandLogo />} footer={promo} />
          </div>
          <GlobalSearch problems={problems} templates={RESUME_TEMPLATES.map((t) => t.name)} />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <NotificationBell notices={notices} />
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <UserMenu name={user?.name ?? user?.email ?? "Account"} image={user?.image} />
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
        <footer className="px-4 pb-6 text-xs text-muted-foreground sm:px-8">
          <p className="mx-auto max-w-6xl">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
