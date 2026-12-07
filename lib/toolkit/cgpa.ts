export type UniversityId = "JNTUH" | "VTU" | "ANNA" | "MUMBAI" | "SPPU" | "GENERIC_10";

type Formula = {
  id: UniversityId;
  name: string;
  /** Human-readable formula shown next to the result. */
  formulaText: string;
  convert: (cgpa: number) => number;
};

// Widely used conversion formulas. Universities occasionally revise these and
// recruiters sometimes insist on the official certificate value, so the UI
// always shows the formula and tells students to confirm with their college.
export const UNIVERSITIES: Formula[] = [
  {
    id: "JNTUH",
    name: "JNTUH",
    formulaText: "% = (CGPA − 0.75) × 10",
    convert: (c) => (c - 0.75) * 10,
  },
  {
    id: "VTU",
    name: "VTU",
    formulaText: "% = (CGPA − 0.75) × 10",
    convert: (c) => (c - 0.75) * 10,
  },
  {
    id: "ANNA",
    name: "Anna University",
    formulaText: "% = CGPA × 10",
    convert: (c) => c * 10,
  },
  {
    id: "MUMBAI",
    name: "Mumbai University",
    formulaText: "% = 7.1 × CGPA + 11",
    convert: (c) => 7.1 * c + 11,
  },
  {
    id: "SPPU",
    name: "SPPU (Pune)",
    formulaText: "% = 7.1 × CGPA + 12",
    convert: (c) => 7.1 * c + 12,
  },
  {
    id: "GENERIC_10",
    name: "Other (generic 10-point)",
    formulaText: "% = CGPA × 9.5",
    convert: (c) => c * 9.5,
  },
];

export const PERCENT_CUTOFFS = [60, 65] as const;
export const CGPA_CUTOFF = 7.5;

export type CutoffCheck = { label: string; passed: boolean };

export function convertCgpa(universityId: UniversityId, cgpa: number) {
  const uni = UNIVERSITIES.find((u) => u.id === universityId)!;
  const raw = uni.convert(cgpa);
  const percentage = Math.max(0, Math.min(100, Math.round(raw * 100) / 100));
  const checks: CutoffCheck[] = [
    ...PERCENT_CUTOFFS.map((c) => ({ label: `${c}% cutoff`, passed: percentage >= c })),
    { label: `${CGPA_CUTOFF} CGPA cutoff`, passed: cgpa >= CGPA_CUTOFF },
  ];
  return { percentage, formulaText: uni.formulaText, checks };
}
