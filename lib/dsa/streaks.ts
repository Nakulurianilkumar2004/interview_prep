// Streak maths, kept pure (no database) so it can be unit-tested. Days are
// counted in IST because that is where the students are.
const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = (5.5 * DAY_MS) / 24;

export function istDayNumber(date: Date): number {
  return Math.floor((date.getTime() + IST_OFFSET_MS) / DAY_MS);
}

export function computeStreaks(
  activity: Date[],
  now: Date = new Date(),
): { currentStreak: number; longestStreak: number } {
  const days = [...new Set(activity.map(istDayNumber))].sort((a, b) => b - a);
  if (days.length === 0) return { currentStreak: 0, longestStreak: 0 };

  // A streak is still "alive" if the latest activity was today or yesterday.
  const today = istDayNumber(now);
  let currentStreak = 0;
  if (days[0] >= today - 1) {
    currentStreak = 1;
    for (let i = 1; i < days.length && days[i - 1] - days[i] === 1; i++) currentStreak++;
  }

  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = days[i - 1] - days[i] === 1 ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
  }
  return { currentStreak, longestStreak };
}
