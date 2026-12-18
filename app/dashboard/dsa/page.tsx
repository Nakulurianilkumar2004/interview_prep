import { auth } from "@/lib/auth";
import { getDsaStats, listDueRevisions, listSheet, listUserBadges } from "@/services/dsa.service";
import { DsaSheet } from "@/components/dsa/dsa-sheet";
import { PageHeader } from "@/components/dashboard/page-header";
import { isPro } from "@/lib/billing/entitlements";
import { canOpenProblem } from "@/lib/billing/limits";

export const metadata = { title: "DSA Practice" };

export default async function DsaPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const [problems, stats, due, badges, pro] = await Promise.all([
    listSheet(userId),
    getDsaStats(userId),
    listDueRevisions(userId),
    listUserBadges(userId),
    isPro(userId),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Practice" title="DSA Practice">
          Placement problems grouped by pattern and tagged with the companies that ask them. Solve each one
          in the built-in editor in JavaScript or Python, then queue it for spaced revision.
      </PageHeader>
      <DsaSheet
        problems={problems.map((p) => ({ ...p, locked: !canOpenProblem(p.slug, pro) }))}
        stats={{
          solvedCount: stats.solvedCount,
          currentStreak: stats.currentStreak,
          longestStreak: stats.longestStreak,
        }}
        dueRevisions={due.map((d) => ({
          id: d.id,
          slug: d.slug,
          title: d.title,
          pattern: d.pattern,
        }))}
        badges={badges.map((b) => ({ badgeType: b.badgeType, topic: b.topic }))}
      />
    </div>
  );
}
