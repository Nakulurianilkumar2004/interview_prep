import { auth } from "@/lib/auth";
import { getDsaStats, listDueRevisions, listSheet, listUserBadges } from "@/services/dsa.service";
import { DsaSheet } from "@/components/dsa/dsa-sheet";

export const metadata = { title: "DSA Practice" };

export default async function DsaPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const [problems, stats, due, badges] = await Promise.all([
    listSheet(userId),
    getDsaStats(userId),
    listDueRevisions(userId),
    listUserBadges(userId),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">DSA Practice</h1>
        <p className="text-sm text-muted-foreground">
          Placement problems grouped by pattern and tagged with the companies that ask them. Solve each one
          in the built-in editor in JavaScript or Python, then queue it for spaced revision.
        </p>
      </div>
      <DsaSheet
        problems={problems}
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
