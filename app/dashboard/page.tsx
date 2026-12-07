import Link from "next/link";
import { after } from "next/server";
import { CalendarDays, CheckCircle2, Flame, Star } from "lucide-react";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { HeroBanner } from "@/components/dashboard/hero-banner";
import { ModuleCard } from "@/components/dashboard/module-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { getEntitlements } from "@/lib/billing/entitlements";
import { MODULE_TONES } from "@/lib/dashboard/tones";
import { NAV_ITEMS } from "@/lib/nav";
import {
  getDsaActivity,
  getJobFeedStatus,
  getTrackedApplicationsCount,
} from "@/services/dashboard.service";
import { getDsaStats, listDueRevisions } from "@/services/dsa.service";
import { refreshJobFeedIfStale } from "@/services/job-sync-scheduler";
import { getOwnProfile } from "@/services/portfolio.service";
import { getFreeQuizzesLeftToday } from "@/services/quiz.service";

export const metadata = { title: "Dashboard" };


function feedBadge(total: number, latest: Date | null): string | undefined {
  if (total === 0 || !latest) return undefined;
  const hours = (Date.now() - latest.getTime()) / (60 * 60 * 1000);
  if (hours < 24) return "Updated";
  return `Synced ${Math.floor(hours / 24)}d ago`;
}

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const [entitlements, dsa, due, activity, feed, tracked, quizzesLeft, profile] = await Promise.all([
    getEntitlements(userId),
    getDsaStats(userId),
    listDueRevisions(userId),
    getDsaActivity(userId, 14),
    getJobFeedStatus(),
    getTrackedApplicationsCount(userId),
    getFreeQuizzesLeftToday(userId),
    getOwnProfile(userId),
  ]);

  // If the job feed is more than 12 hours old, refresh it after this response is sent.
  after(refreshJobFeedIfStale);

  const firstName = session?.user?.name?.split(/\s+/)[0];

  // One short, truthful status chip per module.
  const badges: Record<string, string | undefined> = {
    "/dashboard/ats": entitlements.isPro
      ? `${entitlements.scanCreditsRemaining} scans left`
      : entitlements.welcomeScanAvailable
        ? "1 free scan"
        : undefined,
    "/dashboard/jobs": feedBadge(feed.total, feed.latest),
    "/dashboard/tracker": tracked > 0 ? `${tracked} tracked` : undefined,
    "/dashboard/quizzes": quizzesLeft === null ? "Unlimited" : `${quizzesLeft} left today`,
    "/dashboard/dsa": dsa.solvedCount > 0 ? `${dsa.solvedCount} solved` : undefined,
    "/dashboard/builder": "14 templates",
    "/dashboard/settings": profile?.isPublic ? "Public" : undefined,
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <HeroBanner name={firstName} />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={CalendarDays}
          tone="violet"
          value={`${dsa.currentStreak} ${dsa.currentStreak === 1 ? "day" : "days"}`}
          label="DSA streak"
          corner={<Flame className="size-5 text-orange-500" aria-hidden />}
          spark={{ id: "spark-streak", values: activity, className: "text-violet-500/70" }}
        />
        <StatCard
          icon={CheckCircle2}
          tone="green"
          value={due.length}
          label={due.length === 1 ? "Problem due for revision" : "Problems due for revision"}
        />
        <StatCard
          icon={Star}
          tone="blue"
          value={<span className="text-2xl">{entitlements.isPro ? "Pro Plan" : "Free Plan"}</span>}
          label={
            entitlements.isPro
              ? `${entitlements.proDaysLeft} days left · ${entitlements.scanCreditsRemaining} AI scans`
              : entitlements.welcomeScanAvailable
                ? "1 free AI resume scan available"
                : "Welcome scan used"
          }
          action={
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-primary/40 px-4 text-primary"
              render={<Link href="/dashboard/billing" />}
            >
              {entitlements.isPro ? "Extend" : "Upgrade"}
            </Button>
          }
        />
      </div>

      <section id="tools" className="scroll-mt-24 space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Your tools</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {NAV_ITEMS.filter((i) => i.card).map((item) => (
            <ModuleCard
              key={item.href}
              title={item.title}
              description={item.description}
              href={item.href}
              icon={item.icon}
              tone={MODULE_TONES[item.href] ?? "indigo"}
              badge={badges[item.href]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
