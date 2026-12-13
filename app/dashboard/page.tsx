import Link from "next/link";
import { ArrowRight, Flame, RotateCcw, ScanSearch } from "lucide-react";
import { auth } from "@/lib/auth";
import { GetStarted } from "@/components/dashboard/get-started";
import { HeroBanner } from "@/components/dashboard/hero-banner";
import { ModuleCard } from "@/components/dashboard/module-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { getEntitlements } from "@/lib/billing/entitlements";
import { RESUME_TEMPLATES } from "@/lib/builder/templates";
import { MODULE_TONES } from "@/lib/dashboard/tones";
import { NAV_ITEMS } from "@/lib/nav";
import { getDsaWeek, getNextProblemSlug, getStartedSteps } from "@/services/dashboard.service";
import { getDsaStats, listDueRevisions } from "@/services/dsa.service";

export const metadata = { title: "Dashboard" };

const CTA: Record<string, string> = {
  "/dashboard/ats": "Scan my resume",
  "/dashboard/dsa": "Start practising",
  "/dashboard/builder": "Build a resume",
  "/dashboard/interview": "Start an interview",
  "/dashboard/aptitude": "Take a test",
  "/dashboard/companies": "Pick a company",
};

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const plan = getEntitlements(userId);
  const [entitlements, dsa, due, week, nextSlug, steps] = await Promise.all([
    plan,
    getDsaStats(userId),
    listDueRevisions(userId),
    getDsaWeek(userId),
    plan.then((p) => getNextProblemSlug(userId, p.isPro)),
    getStartedSteps(userId),
  ]);

  const firstName = session?.user?.name?.split(/\s+/)[0];
  const { isPro, scanCreditsRemaining, welcomeScanAvailable, proDaysLeft } = entitlements;
  const scansLeft = isPro ? scanCreditsRemaining : welcomeScanAvailable ? 1 : 0;

  // One short, truthful status chip per module.
  const badges: Record<string, string | undefined> = {
    "/dashboard/ats": isPro ? `${scanCreditsRemaining} scans left` : welcomeScanAvailable ? "1 free scan" : undefined,
    "/dashboard/dsa": dsa.solvedCount > 0 ? `${dsa.solvedCount} solved` : undefined,
    "/dashboard/builder": `${RESUME_TEMPLATES.length} templates`,
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <HeroBanner name={firstName} streak={dsa.currentStreak} problemHref={nextSlug ? `/dashboard/dsa/${nextSlug}` : "/dashboard/dsa"} />
        <GetStarted
          steps={[
            { label: "Scan your resume with ATS Analyzer", href: "/dashboard/ats", done: steps.scanned },
            { label: "Solve your first DSA problem", href: "/dashboard/dsa", done: dsa.solvedCount > 0 },
            { label: "Build a resume from a template", href: "/dashboard/builder", done: steps.builtResume },
            { label: "Try one mock interview question", href: "/dashboard/interview", done: steps.interviewed },
          ]}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        <StatCard label="DSA streak" value={dsa.currentStreak} unit={dsa.currentStreak === 1 ? "day" : "days"} icon={Flame} tone="orange">
          <ul className="flex gap-1.5" aria-label="This week">
            {week.map((day, i) => (
              <li key={i} className="flex-1 text-center text-[11px]">
                <span className={`block h-1.5 rounded-full ${day.active ? "bg-orange-500" : day.today ? "bg-orange-300" : "bg-muted"}`} />
                <span aria-hidden>{day.label}</span>
                <span className="sr-only">{day.active ? "solved" : "not solved"}</span>
              </li>
            ))}
          </ul>
        </StatCard>

        <StatCard label="Due for revision" value={due.length} unit={due.length === 1 ? "problem" : "problems"} icon={RotateCcw} tone="green">
          {due.length > 0 ? (
            <Link href="/dashboard/dsa" className="font-semibold text-primary hover:underline">
              Revise now →
            </Link>
          ) : (
            "Solved problems come back here on a spaced-repetition schedule."
          )}
        </StatCard>

        <StatCard label="AI resume scans" value={scansLeft} unit={isPro || scansLeft === 0 ? "left" : "free left"} icon={ScanSearch}>
          {scansLeft > 0 ? "Run it against a real job description for the best bullets." : "Get a Pro pass for more scans."}
        </StatCard>

        <StatCard
          label="Current plan"
          value={isPro ? "Pro" : "Free"}
          corner={<span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{isPro ? `${proDaysLeft} days left` : "Free"}</span>}
        >
          <Link href="/dashboard/billing" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
            {isPro ? "Extend your pass" : "See Pro benefits"} <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </StatCard>
      </div>

      <section id="tools" className="scroll-mt-24 space-y-4 pt-3">
        <h2 className="font-heading text-xl font-semibold">Your tools</h2>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {NAV_ITEMS.filter((i) => i.card).map((item) => (
            <ModuleCard
              key={item.href}
              title={item.title}
              description={item.description}
              href={item.href}
              icon={item.icon}
              tone={MODULE_TONES[item.href] ?? "indigo"}
              cta={CTA[item.href] ?? "Open"}
              badge={badges[item.href]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
