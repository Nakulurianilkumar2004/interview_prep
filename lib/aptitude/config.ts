// What kinds of test exist. A kind is a short string stored with each attempt:
//   "quant" | "mixed" | "t-<topic>" | "<company>-<mock number>"
import { APTITUDE_SECTIONS, SECTION_IDS, sectionQuestions, seededRng, shuffle, topicById, topicQuestions, type AptitudeSection, type Question } from "./bank";
import { COMPANY_PACKS, isCompanyId, MOCKS_PER_COMPANY, type CompanyId, type CompanyPack, type Mix } from "@/lib/prep/companies";

export const SECTION_TEST_SIZE = 20;
export const TOPIC_TEST_SIZE = 10;
export const MIXED_MIX: Mix = { quant: 9, reasoning: 8, verbal: 7, cs: 6 };
export const SECONDS_PER_QUESTION = 60;

type Parsed =
  | { type: "section"; section: AptitudeSection }
  | { type: "mixed" }
  | { type: "topic"; topicId: string }
  | { type: "company"; company: CompanyId; mock: number };

export function parseKind(kind: string): Parsed | null {
  if (kind === "mixed") return { type: "mixed" };
  if (Object.hasOwn(APTITUDE_SECTIONS, kind)) return { type: "section", section: kind as AptitudeSection };
  if (kind.startsWith("t-")) return topicById(kind.slice(2)) ? { type: "topic", topicId: kind.slice(2) } : null;
  const [company, number = "1"] = kind.split("-");
  const mock = Number(number);
  return isCompanyId(company) && Number.isInteger(mock) && mock >= 1 && mock <= MOCKS_PER_COMPANY ? { type: "company", company, mock } : null;
}

export function testTitle(kind: string): string {
  const parsed = parseKind(kind);
  if (!parsed) return "Aptitude test";
  if (parsed.type === "company") return `${COMPANY_PACKS[parsed.company].name} mock test ${parsed.mock}`;
  if (parsed.type === "topic") return `${topicById(parsed.topicId)!.name} practice`;
  return parsed.type === "mixed" ? "Mixed test" : `${APTITUDE_SECTIONS[parsed.section]} test`;
}

export const mixTotal = (mix: Mix) => Object.values(mix).reduce((a, b) => a + b, 0);

/** The same seed for the same text, so a numbered mock test always has the same questions. */
function seedFrom(text: string): number {
  let hash = 2166136261;
  for (const c of text) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  return hash >>> 0;
}

/** `seed` varies practice and section tests; numbered mock tests ignore it. */
export function buildTest(kind: string, seed: number): Question[] {
  const parsed = parseKind(kind);
  if (!parsed) return [];
  const rng = seededRng(parsed.type === "company" ? seedFrom(kind) : seed);

  if (parsed.type === "topic") return topicQuestions(rng, topicById(parsed.topicId)!, TOPIC_TEST_SIZE);
  if (parsed.type === "section") return sectionQuestions(rng, parsed.section, SECTION_TEST_SIZE);

  const pack: CompanyPack | null = parsed.type === "company" ? COMPANY_PACKS[parsed.company] : null;
  const mix = pack?.mix ?? MIXED_MIX;
  return SECTION_IDS.flatMap((section) => {
    // Some companies lean on particular computer science topics.
    if (section === "cs" && pack?.csTopics) {
      const perTopic = pack.csTopics.map((id) => topicQuestions(rng, topicById(id)!, mix.cs));
      const pool = perTopic.flatMap((questions, i) => questions.slice(0, Math.ceil(mix.cs / pack.csTopics!.length) + (i === 0 ? 1 : 0)));
      return shuffle(rng, pool).slice(0, mix.cs);
    }
    return sectionQuestions(rng, section, mix[section]);
  });
}
