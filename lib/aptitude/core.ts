// Shared types and helpers for the question bank.
export const APTITUDE_SECTIONS = {
  quant: "Quantitative",
  reasoning: "Logical reasoning",
  verbal: "Verbal ability",
  cs: "Computer science",
} as const;
export type AptitudeSection = keyof typeof APTITUDE_SECTIONS;

export type Question = {
  section: AptitudeSection;
  topic: string;
  text: string;
  options: string[];
  /** Index into options. Never sent to the browser before the test is submitted. */
  answer: number;
  explanation: string;
};

export type Rng = () => number;
export type Raw = { text: string; correct: string; wrong: string[]; explanation: string };

/** A topic either generates questions or draws from a written list. */
export type Topic = {
  id: string;
  name: string;
  section: AptitudeSection;
  /** Formulas and tips shown before practice. */
  notes: string[];
  make?: ((r: Rng) => Raw)[];
  items?: Raw[];
};

/** mulberry32: small, fast and repeatable for a given seed. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const int = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
export const pick = <T>(r: Rng, items: readonly T[]) => items[Math.floor(r() * items.length)];
export function shuffle<T>(r: Rng, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Three distinct wrong numbers close to the right one. */
export function near(r: Rng, value: number, suffix = "", prefix = ""): { correct: string; wrong: string[] } {
  const step = Math.max(1, Math.round(Math.abs(value) * 0.1));
  const wrong = new Set<number>();
  for (const k of shuffle(r, [-3, -2, -1, 1, 2, 3, 4])) {
    const v = value + k * step;
    if (v > 0 || value <= 0) wrong.add(v);
    if (wrong.size === 3) break;
  }
  for (let k = 5; wrong.size < 3; k++) wrong.add(value + k * step);
  const show = (n: number) => `${prefix}${n}${suffix}`;
  return { correct: show(value), wrong: [...wrong].map(show) };
}

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const fraction = (n: number, d: number) => (n === d ? "1" : `${n / gcd(n, d)}/${d / gcd(n, d)}`);

/** Three wrong fractions that differ in value from the right one. */
export function fractionChoices(r: Rng, n: number, d: number): { correct: string; wrong: string[] } {
  const correct = fraction(n, d);
  const candidates = [
    fraction(d - n, d),
    fraction(n + 1, d),
    fraction(n, d + 1),
    fraction(Math.max(1, n - 1), d),
    fraction(n, d * 2),
    fraction(n + 2, d + 3),
    fraction(1, d),
  ];
  return { correct, wrong: shuffle(r, [...new Set(candidates)].filter((c) => c !== correct && c !== "1" && !c.startsWith("0/"))).slice(0, 3) };
}

/** "question~correct~wrong~wrong~wrong~explanation" */
export const fromLines = (lines: string[]): Raw[] =>
  lines.map((line) => {
    const [text, correct, a, b, c, explanation] = line.split("~");
    return { text, correct, wrong: [a, b, c], explanation };
  });
