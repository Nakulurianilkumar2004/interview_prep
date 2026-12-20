// Violet is the product tone; blue, green and orange are the overview accents. Full class names are
// written out so Tailwind can see them.
export type Tone = "blue" | "green" | "violet" | "amber" | "teal" | "rose" | "indigo" | "orange";

const BRAND = { tile: "bg-[#efedfc] dark:bg-white/10", icon: "text-[#4b3cc4] dark:text-violet-300" };

export const TONES: Record<Tone, { tile: string; icon: string }> = {
  blue: { tile: "bg-[#e6efff] dark:bg-white/10", icon: "text-[#2563eb] dark:text-violet-200" },
  green: { tile: "bg-[#e3f6ea] dark:bg-white/10", icon: "text-[#15803d] dark:text-violet-200" },
  violet: { tile: "bg-[#efedfc] dark:bg-white/10", icon: "text-[#5b4bd6] dark:text-violet-200" },
  amber: BRAND,
  teal: BRAND,
  rose: BRAND,
  indigo: BRAND,
  orange: { tile: "bg-[#fff0e4] dark:bg-white/10", icon: "text-[#c2410c] dark:text-violet-200" },
};

export const MODULE_TONES: Record<string, Tone> = {
  "/dashboard/ats": "indigo",
  "/dashboard/dsa": "green",
  "/dashboard/builder": "rose",
  "/dashboard/interview": "violet",
  "/dashboard/aptitude": "amber",
  "/dashboard/companies": "teal",
  "/dashboard/billing": "orange",
};
