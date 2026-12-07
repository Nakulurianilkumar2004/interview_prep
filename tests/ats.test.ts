import test from "node:test";
import assert from "node:assert/strict";
import { hasPhoneNumber, runPrecheck } from "../lib/ats/precheck";
import { extractSkills } from "../lib/ats/skills";
import { clampScore, jdTitle, scoreBand } from "../lib/ats/score";
import { filterFabricatedBullets } from "../lib/ats/guardrails";

const GOOD_RESUME = `
Asha Rao  asha.rao@example.com  +91 98765 43210
github.com/asharao  linkedin.com/in/asharao
Education
B.Tech Computer Science, 2020 - 2024, CGPA 8.4
Skills
Java, Python, React, Node.js, SQL, MongoDB, Docker, Git, REST API
Projects
Built a REST API with Node.js and MongoDB serving 200 users. Deployed with Docker.
Experience
Intern at Acme, 2023 - 2024. Wrote React components and SQL queries.
${"Improved developer tooling and reliability across several services. ".repeat(45)}
`;

test("phone detection accepts Indian and international numbers", () => {
  for (const ok of ["9876543210", "+91 98765 43210", "+91-9876543210", "98765 43210", "+1 415 555 2671"]) {
    assert.ok(hasPhoneNumber(ok), ok);
  }
});

test("year ranges and short digit runs are not phone numbers", () => {
  for (const bad of ["2019 - 2023", "B.Tech 2020 - 2024, CGPA 8.45", "Roll no 12345", "2021 2022 2023 2024", "Score 95 98 99"]) {
    assert.ok(!hasPhoneNumber(bad), bad);
  }
});

test("a complete resume passes the format checks", () => {
  const p = runPrecheck(GOOD_RESUME, "We need Java, React, SQL and Docker experience.");
  for (const id of ["sections", "contact", "links", "selectable_text"]) {
    assert.ok(p.checks.find((c) => c.id === id)?.passed, id);
  }
  assert.equal(p.keywordOverlapPercent, 100);
  assert.ok(p.localScore >= 80, String(p.localScore));
});

test("section headings accept the synonyms students use", () => {
  const r = "Academic background\nTechnical Skills\nAcademic Projects\nInternships\n" + "word ".repeat(100);
  assert.ok(runPrecheck(r, "").checks.find((c) => c.id === "sections")?.passed);
});

test("a JD with no recognizable skills is skipped, not failed or scored", () => {
  const p = runPrecheck(GOOD_RESUME, "We are a friendly team that values communication and curiosity above all.");
  const k = p.checks.find((c) => c.id === "keyword_overlap")!;
  assert.equal(k.skipped, true);
  assert.equal(k.passed, false);
  assert.equal(p.keywordOverlapPercent, 0);
  // Skipping must not drag the score down: only the format checks decide it.
  assert.ok(p.localScore >= 80, String(p.localScore));
});

test("no JD at all is also skipped", () => {
  const k = runPrecheck(GOOD_RESUME, "").checks.find((c) => c.id === "keyword_overlap")!;
  assert.equal(k.skipped, true);
  assert.match(k.detail, /Add a job description/);
});

test("missing keywords are reported", () => {
  const p = runPrecheck(GOOD_RESUME, "Required: Kubernetes, Terraform, Java and AWS.");
  assert.deepEqual(p.matchedKeywords, ["Java"]);
  assert.deepEqual(new Set(p.missingKeywords), new Set(["Kubernetes", "Terraform", "AWS"]));
  assert.equal(p.keywordOverlapPercent, 25);
  assert.equal(p.jdSkillCount, 4);
});

test("a thin resume fails text integrity and word count", () => {
  const p = runPrecheck("Short resume with Java.", "Java developer");
  assert.ok(!p.checks.find((c) => c.id === "selectable_text")!.passed);
  assert.ok(!p.checks.find((c) => c.id === "word_count")!.passed);
});

test("skill matching is whole-word (no 'java' inside 'javascript')", () => {
  assert.deepEqual(extractSkills("Strong JavaScript skills"), ["JavaScript"]);
  assert.ok(extractSkills("I know Java and C++.").includes("Java"));
  assert.ok(extractSkills("c++ developer").includes("C++"));
  assert.ok(!extractSkills("html markup").includes("Machine Learning"), "'ml' must not match inside html");
  assert.ok(extractSkills("Node.js, Next.js and React").includes("Next.js"));
});

test("skill matching works at the very start of the text", () => {
  assert.ok(extractSkills("python is great").includes("Python"));
});

test("score bands", () => {
  assert.equal(scoreBand(0).key, "low");
  assert.equal(scoreBand(39).key, "low");
  assert.equal(scoreBand(40).key, "fair");
  assert.equal(scoreBand(59).tone, "warning");
  assert.equal(scoreBand(60).key, "good");
  assert.equal(scoreBand(79).key, "good");
  assert.equal(scoreBand(80).key, "excellent");
  assert.equal(scoreBand(100).tone, "success");
  assert.equal(scoreBand(Number.NaN).key, "low");
  assert.equal(clampScore(140), 100);
  assert.equal(clampScore(-5), 0);
});

test("job title helper", () => {
  assert.equal(jdTitle("\n\n  Software Engineer Intern  \nAcme"), "Software Engineer Intern");
  assert.equal(jdTitle(""), "Job description");
  assert.ok(jdTitle("x".repeat(200)).length <= 80);
});

test("guardrail rejects bullets that invent numbers", () => {
  const resume = "Built an API used by 200 users, cut load time by 30%.";
  const { accepted, rejectedCount } = filterFabricatedBullets(resume, [
    { rewritten: "Built an API serving 200 users and cut load time by 30%." },
    { rewritten: "Built an API serving 5000 users." },
    { rewritten: "Built a fast API for many users." },
  ]);
  assert.equal(accepted.length, 2);
  assert.equal(rejectedCount, 1);
});
