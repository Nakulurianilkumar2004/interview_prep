import type { ResumeDesign } from "./types";
import type { ResumeTemplate } from "./templates";

// Typography numbers shared by the PDF renderer and the on-screen preview, so
// the two stay in step. Units are PDF points (A4 = 595 × 842).
export const PAGE = { width: 595, height: 842 } as const;

export const FONTS = {
  sans: { regular: "Helvetica", bold: "Helvetica-Bold", italic: "Helvetica-Oblique", css: 'Helvetica, Arial, "Liberation Sans", sans-serif' },
  serif: { regular: "Times-Roman", bold: "Times-Bold", italic: "Times-Italic", css: '"Times New Roman", Times, "Liberation Serif", serif' },
  mono: { regular: "Courier", bold: "Courier-Bold", italic: "Courier-Oblique", css: '"Courier New", Courier, "Liberation Mono", monospace' },
} as const;

const BASE_SIZE = { small: 9, medium: 9.8, large: 10.8 } as const;
// Serif faces look smaller at the same point size.
const SERIF_BOOST = 0.6;
// Courier is wide; shrink it so a line holds a similar amount of text.
const MONO_CUT = -0.8;
const SPACING = {
  tight: { padV: 26, padH: 32, section: 7, item: 3, line: 1.25 },
  normal: { padV: 34, padH: 40, section: 11, item: 5, line: 1.35 },
  relaxed: { padV: 42, padH: 48, section: 15, item: 7, line: 1.45 },
} as const;

export function metrics(tpl: ResumeTemplate, d: ResumeDesign) {
  const band = tpl.headerBand === true;
  return {
    font: FONTS[d.font],
    base: BASE_SIZE[d.size] + (d.font === "serif" ? SERIF_BOOST : d.font === "mono" ? MONO_CUT : 0),
    sp: SPACING[d.spacing],
    accent: d.accent,
    band,
    nameScale: tpl.nameScale ?? 2.3,
    entry: tpl.entry ?? "dates-right",
    skills: tpl.entry === "dates-left" ? "grid" : (tpl.skills ?? "lines"),
    bullet: tpl.bullet ?? "•",
    /** Width of the dates / skill-label column, in points. */
    col: 92,
    nameColor: band ? "#ffffff" : tpl.headingStyle === "caps-rule" && !tpl.headerRule ? "#111827" : d.accent,
  };
}
