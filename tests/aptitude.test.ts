import { test } from "node:test";
import assert from "node:assert/strict";
import { seededRng, sectionQuestions, SECTION_IDS, TOPICS, topicByName, topicQuestions, type Question } from "../lib/aptitude/bank";
import { buildTest, mixTotal, parseKind, TOPIC_TEST_SIZE } from "../lib/aptitude/config";
import { grade } from "../lib/aptitude/grade";
import { COMPANY_IDS, COMPANY_PACKS, MOCKS_PER_COMPANY } from "../lib/prep/companies";

const identity = (q: Question) => `${q.text}|${q.options[q.answer]}`;

function check(q: Question, where: string) {
  const detail = `${where}: ${q.topic}: ${q.text} ${JSON.stringify(q.options)}`;
  assert.equal(q.options.length, 4, detail);
  assert.equal(new Set(q.options).size, 4, detail);
  assert.ok(q.answer >= 0 && q.answer < 4, detail);
  assert.ok(q.explanation, detail);
  // Computer science answers may legitimately say NaN or undefined.
  if (q.section !== "cs") for (const s of [q.text, ...q.options]) assert.doesNotMatch(s, /NaN|undefined|Infinity|\d\.\d{3,}/, detail);
}

test("every written question has four different options", () => {
  for (const topic of TOPICS) {
    for (const item of topic.items ?? []) {
      assert.equal(new Set([item.correct, ...item.wrong]).size, 4, `${topic.name}: ${item.text} ${JSON.stringify(item.wrong)}`);
      assert.ok(item.text && item.correct && item.explanation, `${topic.name}: ${item.text}`);
    }
  }
});

test("every topic can fill a practice set, with valid questions", () => {
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length);
  for (const topic of TOPICS) {
    assert.ok(topic.id.length <= 18, topic.id);
    const want = topic.items ? Math.min(topic.items.length, TOPIC_TEST_SIZE) : TOPIC_TEST_SIZE;
    assert.ok(want >= 6, `${topic.name} has too few questions`);
    for (let seed = 1; seed <= 150; seed++) {
      const questions = topicQuestions(seededRng(seed), topic, TOPIC_TEST_SIZE);
      assert.equal(questions.length, want, `${topic.name} seed ${seed}`);
      assert.equal(new Set(questions.map(identity)).size, want, `repeat in ${topic.name} seed ${seed}`);
      questions.forEach((q) => check(q, `seed ${seed}`));
    }
  }
});

test("section, mixed and company tests are full size", () => {
  const kinds = ["mixed", ...SECTION_IDS, ...COMPANY_IDS.flatMap((c) => Array.from({ length: MOCKS_PER_COMPANY }, (_, i) => `${c}-${i + 1}`))];
  for (const kind of kinds) {
    const parsed = parseKind(kind)!;
    const size = parsed.type === "company" ? mixTotal(COMPANY_PACKS[parsed.company].mix) : parsed.type === "mixed" ? 30 : 20;
    for (let seed = 1; seed <= 20; seed++) {
      const questions = buildTest(kind, seed);
      assert.equal(questions.length, size, `${kind} seed ${seed}`);
      assert.equal(new Set(questions.map(identity)).size, size, `repeat in ${kind} seed ${seed}`);
      questions.forEach((q) => check(q, kind));
    }
  }
});

test("a numbered mock never changes, and the five are different", () => {
  assert.deepEqual(buildTest("tcs-1", 1), buildTest("tcs-1", 999));
  assert.notDeepEqual(buildTest("tcs-1", 1), buildTest("tcs-2", 1));
  assert.notDeepEqual(buildTest("mixed", 1), buildTest("mixed", 2));
  assert.equal(parseKind("tcs-9"), null);
  assert.equal(parseKind("t-nope"), null);
  assert.equal(parseKind("constructor"), null);
});

/** Recomputes answers from the question's own wording, independently of the generator. */
function solve(text: string): number | undefined {
  const n = (text.match(/\d+(\.\d+)?/g) ?? []).map(Number);
  if (/^What is \d+% of/.test(text)) return (n[0] * n[1]) / 100;
  if (text.startsWith("A student scored")) return (n[0] / n[1]) * 100;
  if (text.startsWith("A town of")) return n[0] * (1 + n[1] / 100) ** 2;
  if (text.startsWith("An item bought")) return ((n[1] - n[0]) / n[0]) * 100;
  if (text.startsWith("A table costing")) return n[0] * (1 - n[1] / 100);
  if (text.startsWith("Successive discounts")) return 100 - (100 - n[0]) * (1 - n[1] / 100);
  if (text.includes("discount a jacket")) return n[1] / (1 - n[0] / 100);
  if (text.startsWith("Find the simple interest")) return (n[0] * n[1] * n[2]) / 100;
  if (text.startsWith("What is the compound interest")) return n[0] * (1 + n[1] / 100) ** 2 - n[0];
  if (text.startsWith("What is the difference between compound")) return n[0] * (n[1] / 100) ** 2;
  if (text.startsWith("A sum earns")) return (n[0] * 100) / (n[2] * n[1]);
  if (text.startsWith("A can finish")) return 1 / (1 / n[0] + 1 / n[1]);
  if (text.startsWith("A and B together")) return 1 / (1 / n[0] - 1 / n[1]);
  if (text.startsWith("A pipe fills")) return 1 / (1 / n[0] - 1 / n[1]);
  if (text.includes("workers finish a task")) return (n[0] * n[1]) / n[2];
  if (text.startsWith("How far does a vehicle")) return ((n[0] * 5) / 18) * n[1];
  if (text.includes("pass a pole")) return n[0] / ((n[1] * 5) / 18);
  if (text.includes("crosses a platform")) return ((n[1] * 5) / 18) * n[2] - n[0];
  if (text.startsWith("A car goes")) return (2 * n[0] * n[1]) / (n[0] + n[1]);
  if (text.startsWith("Two trains")) return (n[0] + n[1]) / (((n[2] + n[3]) * 5) / 18);
  if (text.includes("speed in still water?")) return (n[0] + n[1]) / 2;
  if (text.includes("speed of the stream?")) return (n[0] - n[1]) / 2;
  if (text.startsWith("A boat's speed")) return n[2] / (n[0] - n[1]);
  if (text.includes("is split between")) return (n[0] * n[2]) / (n[1] + n[2]);
  if (text.includes("chocolates are shared")) return (n[0] * n[3]) / (n[1] + n[2] + n[3]);
  if (text.startsWith("The ages of two people")) return (n[2] * n[0]) / (n[0] + n[1]);
  if (text.includes("How much water must be added")) return (n[0] * n[1]) / n[2] - n[0];
  if (text.includes("litre mixture has milk")) return (n[0] * n[2]) / (n[1] + n[2]);
  if (text.startsWith("The average of") && text.includes("consecutive")) return n[1] + (n[0] - 1) / 2;
  if (text.startsWith("The average of")) return n[2] * (n[0] + 1) - n[1] * n[0];
  if (text.startsWith("The average weight")) return n[2] + n[0] * n[1];
  if (text.startsWith("A father is")) return n[0] - 2 * n[1];
  if (text.startsWith("The HCF")) return (n[0] * n[1]) / n[2];
  if (text.startsWith("What is the unit digit")) return Number(BigInt(n[0]) ** BigInt(n[1]) % BigInt(10));
  if (text.startsWith("How many multiples")) return Math.floor(n[2] / n[0]);
  if (text.startsWith("What is the sum of the first")) return (n[0] * (n[0] + 1)) / 2;
  if (text.includes("shakes hands") || text.includes("handshakes")) return (n[0] * (n[0] - 1)) / 2;
  if (text.includes("What was the total for the week")) return n.reduce((a, b) => a + b, 0);
  if (text.includes("What was the average per day")) return n.reduce((a, b) => a + b, 0) / 5;
  if (text.includes("best and worst day")) return Math.max(...n) - Math.min(...n);
  if (text.startsWith("Revenue was")) return ((n[2] - n[0]) / n[0]) * 100;
  if (text.includes("then turns") && text.includes("walks")) return Math.hypot(n[0], n[1]);
  if (text.startsWith("In a row") && text.includes("from the right")) return n[0] + n[1] - 1;
  if (text.startsWith("In a class of")) return n[0] - n[1] + 1;
  if (text.includes("places to the right of")) return n[0] + n[1];
  if (text.startsWith("Ravi walks")) return n[0] - n[2];
  return undefined;
}

test("numeric answers match an independent calculation", () => {
  const checked = new Set<string>();
  for (let seed = 1; seed <= 1500; seed++) {
    const rng = seededRng(seed);
    for (const q of [...sectionQuestions(rng, "quant", 13), ...sectionQuestions(rng, "reasoning", 11)]) {
      // The solver reads generated wording only; written puzzles are checked above.
      if (topicByName(q.topic)?.items) continue;
      const expected = solve(q.text);
      if (expected === undefined) continue;
      const got = Number(q.options[q.answer].replace(/[^\d.]/g, ""));
      assert.ok(Math.abs(got - expected) < 1e-6, `${q.text} → ${q.options[q.answer]}, expected ${expected}`);
      checked.add(q.text.replace(/\d+(\.\d+)?/g, "#"));
    }
  }
  assert.ok(checked.size > 40, `only ${checked.size} question forms checked`);
});

test("grading counts correct answers and ignores skipped ones", () => {
  const questions = buildTest("mixed", 7);
  const answers = questions.map((q, i) => (i === 0 ? null : i === 1 ? (q.answer + 1) % 4 : q.answer));
  const result = grade(questions, answers);
  assert.equal(result.score, questions.length - 2);
  assert.equal(Object.values(result.sections).reduce((a, s) => a + s.total, 0), questions.length);
});

test("company packs point at real topics and have no repeated problems", () => {
  const ids = new Set(TOPICS.map((t) => t.id));
  for (const pack of Object.values(COMPANY_PACKS)) {
    assert.equal(new Set(pack.practice).size, pack.practice.length, pack.name);
    for (const id of [...pack.focus, ...("csTopics" in pack ? pack.csTopics : [])]) assert.ok(ids.has(id), `${pack.name}: ${id}`);
  }
});
