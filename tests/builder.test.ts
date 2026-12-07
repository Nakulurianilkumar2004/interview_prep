import test from "node:test";
import assert from "node:assert/strict";
import { resumeToText, scoreResume } from "../lib/builder/score";
import {
  RESUME_TEMPLATES,
  defaultDesign,
  designForLegacy,
  getTemplate,
  matchRolePreset,
  normalizeDesign,
  tint,
} from "../lib/builder/templates";
import { EMPTY_RESUME, SECTION_KEYS, type ResumeData } from "../lib/builder/types";
import { saveResumeSchema } from "../validators/builder";

const FULL: ResumeData = {
  contact: { name: "Anil Kumar", email: "anil.k@example.com", phone: "+91 98765 43210", location: "Hyderabad", linkedin: "linkedin.com/in/anil", github: "github.com/anil" },
  summary: "Final-year CS student who builds full-stack web apps with React, Node.js and SQL, looking for a backend internship.",
  education: [{ school: "JNTU Hyderabad", degree: "B.Tech Computer Science", period: "2022 – 2026", score: "CGPA: 8.4" }],
  skills: [
    { label: "Languages", items: "Java, Python, JavaScript, SQL" },
    { label: "Frameworks", items: "React, Node.js, Spring Boot, Express" },
    { label: "Tools", items: "Git, Docker, AWS, PostgreSQL" },
  ],
  projects: [
    { name: "Task Manager", link: "github.com/anil/tasks", tech: "React, Node.js, PostgreSQL", bullets: [
      "Built a full-stack task manager with React and Node.js used by 40 classmates",
      "Reduced page load time by 35% by adding server-side caching and pagination",
      "Designed a REST API with 12 endpoints and JWT authentication",
    ] },
    { name: "Expense Tracker", link: "github.com/anil/expenses", tech: "Java, Spring Boot, MySQL", bullets: [
      "Developed a Spring Boot service that categorises 500+ transactions automatically",
      "Wrote 30 unit tests with JUnit, reaching 85% line coverage",
      "Deployed the app on AWS EC2 using Docker and a GitHub Actions pipeline",
    ] },
  ],
  experience: [{ company: "Acme Labs", role: "Software Intern", period: "May 2025 – Jul 2025", bullets: [
    "Implemented 6 REST endpoints for an internal reporting tool used by 3 teams",
    "Optimized slow SQL queries, cutting report generation time from 12s to 4s",
    "Collaborated with 4 engineers in code reviews and daily standups",
  ] }],
  certifications: ["AWS Cloud Practitioner", "Oracle Java SE 11 Associate"],
};
const design = defaultDesign("latex-classic");

test("a complete resume scores 70 or more with no job description", () => {
  assert.ok(scoreResume(FULL, design).score >= 70);
});

test("an empty resume scores low, and a filled one scores strictly higher", () => {
  const empty = scoreResume(EMPTY_RESUME, design).score;
  assert.ok(empty < 40, `empty scored ${empty}`);
  assert.ok(scoreResume(FULL, design).score > empty + 40);
});

test("missing job description never lowers the score; a poor match does", () => {
  const none = scoreResume(FULL, design, "");
  const kw = none.checks.find((c) => c.id === "keywords");
  assert.equal(kw?.skipped, true);
  const poor = scoreResume(FULL, design, "We need Kubernetes, Kafka, Redis, Terraform, Go and Rust experience.");
  assert.ok(poor.score < none.score);
  assert.ok(poor.missingKeywords.length > 0);
});

test("hiding a section removes it from the score and the extracted text", () => {
  const hidden = { ...design, hidden: ["projects" as const] };
  assert.ok(!resumeToText(FULL, hidden).includes("Task Manager"));
  assert.ok(scoreResume(FULL, hidden).score < scoreResume(FULL, design).score);
});

test("weak bullets lose points for verbs and numbers", () => {
  const weak: ResumeData = {
    ...FULL,
    projects: [{ name: "App", link: "", tech: "", bullets: ["Responsible for the app", "Worked on the backend and helped the team"] }],
    experience: [],
  };
  const r = scoreResume(weak, design);
  assert.equal(r.checks.find((c) => c.id === "verbs")?.passed, false);
  assert.equal(r.checks.find((c) => c.id === "quantified")?.passed, false);
});

test("extracted text keeps standard section headings in the chosen order", () => {
  const text = resumeToText(FULL, { order: ["skills", "education", "projects", "experience", "certifications", "summary"], hidden: [] });
  assert.ok(text.indexOf("SKILLS") < text.indexOf("EDUCATION"));
  assert.ok(text.indexOf("EDUCATION") < text.indexOf("PROJECTS"));
});

test("template ids are unique and there are free and pro options", () => {
  const ids = RESUME_TEMPLATES.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(RESUME_TEMPLATES.filter((t) => t.free).length >= 2);
  assert.ok(RESUME_TEMPLATES.length >= 8);
});

test("old template ids still open, keeping their section order", () => {
  const { templateId, design: d } = designForLegacy("sde-fresher");
  assert.equal(getTemplate(templateId).id, templateId);
  assert.equal(matchRolePreset(d.order), "sde");
  assert.equal(designForLegacy("unknown-id").templateId, RESUME_TEMPLATES[0].id);
});

test("normalizeDesign repairs bad stored data", () => {
  const d = normalizeDesign({ accent: "red", font: "comic" as never, order: ["skills", "skills", "nope" as never], hidden: ["x" as never] }, "modern-sans");
  assert.match(d.accent, /^#[0-9a-f]{6}$/i);
  assert.equal(d.font, "sans");
  assert.deepEqual([...d.order].sort(), [...SECTION_KEYS].sort());
  assert.equal(d.order[0], "skills");
  assert.deepEqual(d.hidden, []);
});

test("save schema accepts a real payload and rejects a bad accent", () => {
  const ok = saveResumeSchema.safeParse({ templateId: "modern-sans", data: FULL, design });
  assert.equal(ok.success, true);
  assert.equal(saveResumeSchema.safeParse({ templateId: "modern-sans", data: FULL, design: { ...design, accent: "blue" } }).success, false);
  assert.equal(saveResumeSchema.safeParse({ templateId: "nope", data: FULL }).success, false);
});

test("tint lightens toward white", () => {
  assert.equal(tint("#000000", 1), "#ffffff");
  assert.equal(tint("#000000", 0), "#000000");
});

test("a thin resume (one project, two bullets) does not reach the 70 target", () => {
  const thin: ResumeData = { ...FULL, summary: "", certifications: [], experience: [], skills: [{ label: "Languages", items: "Java, SQL" }], projects: [FULL.projects[0]] };
  thin.projects = [{ ...FULL.projects[0], bullets: FULL.projects[0].bullets.slice(0, 2) }];
  const r = scoreResume(thin, design).score;
  assert.ok(r < 70, `thin resume scored ${r}`);
});

test("every template differs structurally, not just in colour", () => {
  const sig = (t: (typeof RESUME_TEMPLATES)[number]) =>
    [t.font, t.headingStyle, t.nameAlign, t.entry ?? "", t.skills ?? "", t.bullet ?? "", t.split, t.sideLabel, t.headerBand, t.headerRule, t.nameCaps, t.nameTwoTone].join("|");
  const sigs = RESUME_TEMPLATES.map(sig);
  assert.equal(new Set(sigs).size, sigs.length, "two templates share the same structure");
  assert.ok(RESUME_TEMPLATES.length >= 14);
});

import { fixSymbols, unsupportedCharacters } from "../lib/builder/charset";
import { LIMITS } from "../lib/builder/limits";
import { parseStoredResume, prefillResume } from "../lib/builder/stored";
import { resumeDataSchema } from "../validators/builder";

test("a resume filled to every editor limit is accepted by the save schema, one more is not", () => {
  const full: ResumeData = {
    contact: { name: "x".repeat(LIMITS.short), email: "e", phone: "1".repeat(LIMITS.phone), location: "l", linkedin: "u".repeat(LIMITS.url), github: "g" },
    summary: "s".repeat(LIMITS.summary),
    education: Array.from({ length: LIMITS.education }, () => ({ school: "s", degree: "d", period: "p".repeat(LIMITS.period), score: "9" })),
    skills: Array.from({ length: LIMITS.skillRows }, () => ({ label: "l".repeat(LIMITS.skillLabel), items: "i".repeat(LIMITS.skillItems) })),
    projects: Array.from({ length: LIMITS.projects }, () => ({ name: "n", link: "l", tech: "t".repeat(LIMITS.tech), bullets: Array.from({ length: LIMITS.bullets }, () => "b".repeat(LIMITS.bullet)) })),
    experience: Array.from({ length: LIMITS.experience }, () => ({ company: "c", role: "r", period: "p", bullets: ["b"] })),
    certifications: Array.from({ length: LIMITS.certifications }, () => "c".repeat(LIMITS.certification)),
  };
  assert.equal(resumeDataSchema.safeParse(full).success, true);
  assert.ok(JSON.stringify(full).length < 100_000, "a maxed-out resume must fit under the body cap");
  assert.equal(resumeDataSchema.safeParse({ ...full, summary: "s".repeat(LIMITS.summary + 1) }).success, false);
  assert.equal(resumeDataSchema.safeParse({ ...full, certifications: [...full.certifications, "x"] }).success, false);
});

test("characters the PDF fonts cannot draw are found, and look-alikes are fixed", () => {
  const withBad: ResumeData = { ...FULL, summary: "Built apps → shipped ✓ 日本語 and “quotes” – dashes é" };
  const bad = unsupportedCharacters(withBad);
  assert.ok(bad.includes("→") && bad.includes("✓") && bad.includes("日"));
  assert.ok(!bad.includes("“") && !bad.includes("–") && !bad.includes("é"), "smart quotes, dashes and accents are fine");
  assert.equal(fixSymbols("a → b ✓ c"), "a -> b  c");
  assert.deepEqual(unsupportedCharacters(FULL), []);
});

test("stored resumes: new, legacy and corrupted rows all load safely", () => {
  const empty = parseStoredResume(null);
  assert.equal(empty.templateId, "latex-classic");
  assert.equal(empty.data.education.length, 1);

  const legacy = parseStoredResume({ templateId: "sde-fresher", data: { ...FULL } as never });
  assert.equal(legacy.templateId, "developer");
  assert.equal(legacy.design.order[0], "summary");
  assert.equal(legacy.design.order[1], "skills");

  const modern = parseStoredResume({ templateId: "moderncv", data: { ...FULL, design: { accent: "#be123c", font: "mono", order: ["skills"], hidden: ["summary"] } } as never });
  assert.equal(modern.design.accent, "#be123c");
  assert.equal(modern.design.font, "mono");
  assert.equal(modern.design.order.length, 6);
  assert.equal("design" in modern.data, false, "design settings must not leak into the content");

  const broken = parseStoredResume({ templateId: "nope", data: { projects: "oops", contact: null } as never });
  assert.ok(Array.isArray(broken.data.projects));
  assert.equal(broken.data.contact.name, "");
});

test("profile details prefill a new resume", () => {
  const r = prefillResume({ name: " Anil ", email: "a@b.co", phone: "98765 43210", college: "JNTU", degree: "B.Tech CSE", graduationYear: 2026, githubUsername: "@anil", linkedinUrl: "https://www.linkedin.com/in/anil/" });
  assert.equal(r.contact.name, "Anil");
  assert.equal(r.contact.github, "github.com/anil");
  assert.equal(r.contact.linkedin, "linkedin.com/in/anil");
  assert.equal(r.education[0].school, "JNTU");
  assert.equal(r.education[0].period, "Expected 2026");
  assert.equal(prefillResume({}).contact.github, "");
});
