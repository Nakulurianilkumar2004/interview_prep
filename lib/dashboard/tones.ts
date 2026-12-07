// Colour pairs for the soft icon tiles on the dashboard. Full class names are
// written out so Tailwind can see them.
export type Tone = "blue" | "green" | "violet" | "amber" | "teal" | "rose" | "indigo" | "orange";

export const TONES: Record<Tone, { tile: string; icon: string }> = {
  blue: { tile: "bg-blue-100 dark:bg-blue-500/15", icon: "text-blue-600 dark:text-blue-300" },
  green: { tile: "bg-emerald-100 dark:bg-emerald-500/15", icon: "text-emerald-600 dark:text-emerald-300" },
  violet: { tile: "bg-violet-100 dark:bg-violet-500/15", icon: "text-violet-600 dark:text-violet-300" },
  amber: { tile: "bg-amber-100 dark:bg-amber-500/15", icon: "text-amber-600 dark:text-amber-300" },
  teal: { tile: "bg-teal-100 dark:bg-teal-500/15", icon: "text-teal-600 dark:text-teal-300" },
  rose: { tile: "bg-rose-100 dark:bg-rose-500/15", icon: "text-rose-600 dark:text-rose-300" },
  indigo: { tile: "bg-indigo-100 dark:bg-indigo-500/15", icon: "text-indigo-600 dark:text-indigo-300" },
  orange: { tile: "bg-orange-100 dark:bg-orange-500/15", icon: "text-orange-600 dark:text-orange-300" },
};

export const MODULE_TONES: Record<string, Tone> = {
  "/dashboard/ats": "blue",
  "/dashboard/jobs": "green",
  "/dashboard/tracker": "violet",
  "/dashboard/quizzes": "amber",
  "/dashboard/dsa": "teal",
  "/dashboard/builder": "rose",
  "/dashboard/toolkit": "green",
  "/dashboard/settings": "indigo",
  "/dashboard/billing": "orange",
};
