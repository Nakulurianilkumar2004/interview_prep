import test from "node:test";
import assert from "node:assert/strict";
import { computeStreaks, istDayNumber } from "../lib/dsa/streaks";

// 12:00 IST on a given day offset from a fixed anchor.
const NOW = new Date("2026-06-10T06:30:00Z"); // 12:00 IST, 10 June
const daysAgo = (n: number, hourIst = 12) =>
  new Date(Date.UTC(2026, 5, 10 - n, hourIst - 6, 30 - 0, 0)); // hourIst IST -> UTC

test("no activity means no streak", () => {
  assert.deepEqual(computeStreaks([], NOW), { currentStreak: 0, longestStreak: 0 });
});

test("consecutive days build a streak, several in one day count once", () => {
  const s = computeStreaks([daysAgo(0), daysAgo(0, 15), daysAgo(1), daysAgo(2)], NOW);
  assert.deepEqual(s, { currentStreak: 3, longestStreak: 3 });
});

test("a streak is still alive if the last activity was yesterday", () => {
  assert.equal(computeStreaks([daysAgo(1), daysAgo(2)], NOW).currentStreak, 2);
});

test("a streak is broken after a missed day but the longest is kept", () => {
  const s = computeStreaks([daysAgo(2), daysAgo(3), daysAgo(4), daysAgo(5)], NOW);
  assert.deepEqual(s, { currentStreak: 0, longestStreak: 4 });
});

test("a gap splits runs", () => {
  const s = computeStreaks([daysAgo(0), daysAgo(1), daysAgo(5), daysAgo(6), daysAgo(7)], NOW);
  assert.deepEqual(s, { currentStreak: 2, longestStreak: 3 });
});

test("days roll over at midnight IST, not UTC", () => {
  // 23:30 IST and 00:30 IST the next day are different IST days but could share a UTC day.
  const late = new Date("2026-06-09T18:00:00Z"); // 23:30 IST on 9 June
  const early = new Date("2026-06-09T19:00:00Z"); // 00:30 IST on 10 June
  assert.equal(istDayNumber(early) - istDayNumber(late), 1);
});
