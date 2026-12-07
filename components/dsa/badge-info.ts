export type DsaBadgeType =
  | "FIRST_SOLVE"
  | "EASY_10"
  | "MEDIUM_10"
  | "HARD_10"
  | "TOPIC_MASTER"
  | "STREAK_3"
  | "STREAK_7"
  | "STREAK_30";

export const DSA_BADGE_INFO: Record<DsaBadgeType, { emoji: string; label: string }> = {
  FIRST_SOLVE: { emoji: "🎉", label: "First Solve" },
  EASY_10: { emoji: "🟢", label: "10 Easy Solved" },
  MEDIUM_10: { emoji: "🟡", label: "10 Medium Solved" },
  HARD_10: { emoji: "🔴", label: "10 Hard Solved" },
  TOPIC_MASTER: { emoji: "🏆", label: "Topic Master" },
  STREAK_3: { emoji: "🔥", label: "3-Day Streak" },
  STREAK_7: { emoji: "🔥", label: "7-Day Streak" },
  STREAK_30: { emoji: "🔥", label: "30-Day Streak" },
};

export function formatBadgeLabel(badgeType: DsaBadgeType, topic: string): string {
  if (badgeType === "TOPIC_MASTER" && topic) return `Topic Master: ${topic}`;
  return DSA_BADGE_INFO[badgeType].label;
}
