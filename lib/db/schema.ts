import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  pgEnum,
  jsonb,
  real,
  unique,
  index,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────────────────────────────────
// Auth & profile
// ─────────────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", ["STUDENT", "ADMIN"]);
// "github" is no longer offered as a sign-in method; the value stays in the
// enum so the schema push never has to rewrite existing user rows.
export const authProviderEnum = pgEnum("auth_provider", ["credentials", "github", "google"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  avatarUrl: text("avatar_url"),
  // Null for accounts that only ever signed in with Google.
  passwordHash: text("password_hash"),
  authProvider: authProviderEnum("auth_provider").notNull().default("credentials"),
  role: userRoleEnum("role").notNull().default("STUDENT"),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const studentProfiles = pgTable("student_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  // Public "proof-of-prep" portfolio slug: /u/<username>
  username: varchar("username", { length: 40 }).unique(),
  isPublic: boolean("is_public").notNull().default(false),
  // Separate opt-in: the builder resume contains phone/email, so sharing it
  // on the public page must be a deliberate choice.
  showResume: boolean("show_resume").notNull().default(false),
  headline: varchar("headline", { length: 255 }),
  bio: text("bio"),
  phone: varchar("phone", { length: 32 }),
  location: varchar("location", { length: 255 }),
  college: varchar("college", { length: 255 }),
  degree: varchar("degree", { length: 255 }),
  graduationYear: integer("graduation_year"),
  githubUsername: varchar("github_username", { length: 255 }),
  leetcodeUsername: varchar("leetcode_username", { length: 255 }),
  linkedinUrl: text("linkedin_url"),
  portfolioUrl: text("portfolio_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─────────────────────────────────────────────────────────────────────────
// Billing — prepaid passes
// ─────────────────────────────────────────────────────────────────────────

export const paymentStatusEnum = pgEnum("payment_status", [
  "CREATED",
  "CAPTURED",
  "FAILED",
  "REFUNDED",
]);

export const plans = pgTable("plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  priceInPaise: integer("price_in_paise").notNull(),
  durationDays: integer("duration_days").notNull(),
  scanCredits: integer("scan_credits").notNull(),
  interviewCredits: integer("interview_credits").notNull().default(0),
  currency: varchar("currency", { length: 10 }).notNull().default("INR"),
  isActive: boolean("is_active").notNull().default(true),
});

// One aggregate row per user. Pro = pro_expires_at > now() (lazy expiry, no
// cron). Credits are spendable only while Pro is active, and whatever is left
// lapses when the pass ends.
export const userEntitlements = pgTable("user_entitlements", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  proExpiresAt: timestamp("pro_expires_at", { withTimezone: true }),
  scanCreditsRemaining: integer("scan_credits_remaining").notNull().default(0),
  welcomeScanUsed: boolean("welcome_scan_used").notNull().default(false),
  interviewCreditsRemaining: integer("interview_credits_remaining").notNull().default(0),
  freeTestUsed: boolean("free_test_used").notNull().default(false),
  freeTemplateId: varchar("free_template_id", { length: 50 }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // The plan the order was created for, recorded server-side at checkout —
  // grant reads this rather than trusting client/webhook-supplied data.
  planId: uuid("plan_id")
    .notNull()
    .references(() => plans.id, { onDelete: "restrict" }),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 255 }),
  razorpayOrderId: varchar("razorpay_order_id", { length: 255 }).notNull().unique(),
  amountInPaise: integer("amount_in_paise").notNull(),
  currency: varchar("currency", { length: 10 }).notNull().default("INR"),
  // CREATED → CAPTURED is the exactly-once grant marker.
  status: paymentStatusEnum("status").notNull().default("CREATED"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const paymentEvents = pgTable("payment_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: varchar("event_id", { length: 255 }).notNull().unique(),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  processed: boolean("processed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Telemetry only — never a limit source. Monetized limiting lives in
// user_entitlements; lib/ai/limits.ts keeps a flat anti-runaway ceiling.
export const aiUsage = pgTable("ai_usage", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  feature: varchar("feature", { length: 100 }).notNull(),
  provider: varchar("provider", { length: 50 }).notNull().default("openrouter"),
  model: varchar("model", { length: 100 }).notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  estimatedCost: real("estimated_cost").notNull().default(0),
  requestId: varchar("request_id", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("ai_usage_user_created_idx").on(t.userId, t.createdAt)]);

// Fixed-window request counters (login attempts, code runs, uploads, ...).
// One row per "limiter:identifier"; see lib/ratelimit.ts.
export const rateLimits = pgTable("rate_limits", {
  key: varchar("key", { length: 255 }).primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
  count: integer("count").notNull().default(0),
}, (t) => [index("rate_limits_window_idx").on(t.windowStart)]);

// ─────────────────────────────────────────────────────────────────────────
// ATS Resume Analyzer — the paid AI feature
// ─────────────────────────────────────────────────────────────────────────

export const atsCreditSourceEnum = pgEnum("ats_credit_source", ["WELCOME", "PASS"]);

export const atsScans = pgTable(
  "ats_scans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // sha256(normalized resume text + "\0" + normalized JD text). A repeat
    // scan of the same pair is served from this row at zero token cost.
    comboHash: varchar("combo_hash", { length: 64 }).notNull(),
    resumeText: text("resume_text").notNull(),
    jdText: text("jd_text").notNull(),
    localCheckJson: jsonb("local_check_json").$type<Record<string, unknown>>().notNull(),
    aiReportJson: jsonb("ai_report_json").$type<Record<string, unknown>>(),
    model: varchar("model", { length: 100 }),
    creditSource: atsCreditSourceEnum("credit_source").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.userId, table.comboHash)],
);

// ─────────────────────────────────────────────────────────────────────────
// Quiz Arena
// ─────────────────────────────────────────────────────────────────────────

export const difficultyEnum = pgEnum("difficulty", ["EASY", "MEDIUM", "HARD"]);

export const quizzes = pgTable("quizzes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  // Placement track, e.g. "DSA & Time Complexity", "Core CS: OS/DBMS/CN".
  track: varchar("track", { length: 100 }).notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(20),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  quizId: uuid("quiz_id")
    .notNull()
    .references(() => quizzes.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  // Topic within the track, for the per-topic accuracy breakdown.
  topic: varchar("topic", { length: 100 }).notNull().default("General"),
  options: jsonb("options").$type<string[]>().notNull(),
  correctAnswer: varchar("correct_answer", { length: 500 }).notNull(),
  explanation: text("explanation"),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  quizId: uuid("quiz_id")
    .notNull()
    .references(() => quizzes.id, { onDelete: "cascade" }),
  score: integer("score").notNull().default(0),
  totalQuestions: integer("total_questions").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const quizAnswers = pgTable("quiz_answers", {
  id: uuid("id").primaryKey().defaultRandom(),
  attemptId: uuid("attempt_id")
    .notNull()
    .references(() => quizAttempts.id, { onDelete: "cascade" }),
  questionId: uuid("question_id")
    .notNull()
    .references(() => quizQuestions.id, { onDelete: "cascade" }),
  selectedAnswer: varchar("selected_answer", { length: 500 }),
  isCorrect: boolean("is_correct").notNull().default(false),
});

// ─────────────────────────────────────────────────────────────────────────
// DSA 150 sheet + spaced repetition
// ─────────────────────────────────────────────────────────────────────────

export const dsaSheetStatusEnum = pgEnum("dsa_sheet_status", [
  "NOT_STARTED",
  "SOLVED",
  "REVISION",
]);
export const revisionIntervalEnum = pgEnum("revision_interval", ["D3", "D7", "D15"]);

export const submissionStatusEnum = pgEnum("submission_status", [
  "PENDING",
  "ACCEPTED",
  "WRONG_ANSWER",
  "RUNTIME_ERROR",
  "COMPILE_ERROR",
  "TIME_LIMIT_EXCEEDED",
]);

export const dsaProblems = pgTable("dsa_problems", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  // Pattern group, e.g. "Arrays", "Two Pointers", "Sliding Window".
  pattern: varchar("pattern", { length: 100 }).notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  companies: jsonb("companies").$type<string[]>().notNull().default([]),
  orderIndex: integer("order_index").notNull().default(0),
  // Statement + judge fields. A problem is solvable in-platform exactly when
  // it has a description and at least one test case; sheet entries without
  // them are practice-elsewhere links.
  description: text("description"),
  constraints: text("constraints"),
  inputFormat: text("input_format"),
  outputFormat: text("output_format"),
  starterCode: text("starter_code"),
  solutionExplanation: text("solution_explanation"),
});

export const dsaTestCases = pgTable("dsa_test_cases", {
  id: uuid("id").primaryKey().defaultRandom(),
  problemId: uuid("problem_id")
    .notNull()
    .references(() => dsaProblems.id, { onDelete: "cascade" }),
  input: text("input").notNull(),
  expectedOutput: text("expected_output").notNull(),
  // Hidden cases: the input is sent to the browser runner but the expected
  // output never leaves the server.
  isHidden: boolean("is_hidden").notNull().default(false),
}, (t) => [index("dsa_test_cases_problem_idx").on(t.problemId)]);

export const dsaSubmissions = pgTable("dsa_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  problemId: uuid("problem_id")
    .notNull()
    .references(() => dsaProblems.id, { onDelete: "cascade" }),
  language: varchar("language", { length: 50 }).notNull(),
  code: text("code").notNull(),
  status: submissionStatusEnum("status").notNull().default("PENDING"),
  runtimeMs: integer("runtime_ms"),
  testCasesPassed: integer("test_cases_passed").notNull().default(0),
  totalTestCases: integer("total_test_cases").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("dsa_submissions_user_problem_idx").on(t.userId, t.problemId, t.createdAt.desc())]);

export const dsaProgress = pgTable(
  "dsa_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => dsaProblems.id, { onDelete: "cascade" }),
    status: dsaSheetStatusEnum("status").notNull().default("NOT_STARTED"),
    notes: text("notes"),
    revisionInterval: revisionIntervalEnum("revision_interval"),
    revisitAt: timestamp("revisit_at", { withTimezone: true }),
    solvedAt: timestamp("solved_at", { withTimezone: true }),
  },
  (table) => [unique().on(table.userId, table.problemId)],
);

export const dsaBadgeTypeEnum = pgEnum("dsa_badge_type", [
  "FIRST_SOLVE",
  "EASY_10",
  "MEDIUM_10",
  "HARD_10",
  "TOPIC_MASTER",
  "STREAK_3",
  "STREAK_7",
  "STREAK_30",
]);

export const dsaBadges = pgTable(
  "dsa_badges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeType: dsaBadgeTypeEnum("badge_type").notNull(),
    // Only set for TOPIC_MASTER (which topic was mastered) — '' (not null)
    // for every other badge type, so the unique constraint below actually
    // prevents duplicates. Postgres treats NULL as distinct from NULL in a
    // unique constraint, which would silently let duplicates through for
    // every non-topic badge if this were nullable instead.
    topic: varchar("topic", { length: 100 }).notNull().default(""),
    awardedAt: timestamp("awarded_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.userId, table.badgeType, table.topic)],
);

// ─────────────────────────────────────────────────────────────────────────
// Jobs — multi-source feed + kanban tracker
// ─────────────────────────────────────────────────────────────────────────

export const jobSourceEnum = pgEnum("job_source", [
  "ADZUNA",
  "JOOBLE",
  "ARBEITNOW",
  "REMOTIVE",
]);

export const jobApplicationStatusEnum = pgEnum("job_application_status", [
  "SAVED",
  "APPLIED",
  "OA",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
]);

// Postings are synced into Postgres by the 12-hour cron (all four sources)
// and served DB-first — users never trigger upstream API calls.
export const jobPostings = pgTable(
  "job_postings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    source: jobSourceEnum("source").notNull(),
    externalId: varchar("external_id", { length: 255 }).notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    company: varchar("company", { length: 255 }),
    location: varchar("location", { length: 255 }),
    // Best-effort text-match heuristic, never an authoritative flag.
    remote: boolean("remote"),
    employmentType: varchar("employment_type", { length: 50 }),
    category: varchar("category", { length: 100 }),
    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),
    url: text("url"),
    description: text("description"),
    datePosted: timestamp("date_posted", { withTimezone: true }),
    raw: jsonb("raw").$type<Record<string, unknown>>().notNull(),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique().on(table.source, table.externalId),
    index("job_postings_date_posted_idx").on(table.datePosted),
  ],
);

export const jobApplications = pgTable(
  "job_applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    jobPostingId: uuid("job_posting_id")
      .notNull()
      .references(() => jobPostings.id, { onDelete: "cascade" }),
    status: jobApplicationStatusEnum("status").notNull().default("SAVED"),
    notes: text("notes"),
    // JD snapshot stored with the application so the kanban card keeps its
    // JD even after the posting is pruned from the feed.
    jdText: text("jd_text"),
    appliedAt: timestamp("applied_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.userId, table.jobPostingId)],
);

// ─────────────────────────────────────────────────────────────────────────
// Resume PDF Builder
// ─────────────────────────────────────────────────────────────────────────

export const resumeDocuments = pgTable("resume_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull().default("My resume"),
  templateId: varchar("template_id", { length: 50 }).notNull().default("classic"),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─────────────────────────────────────────────────────────────────────────
// Mock interview — one row per session. Audio is never stored.
// ─────────────────────────────────────────────────────────────────────────

export const interviewSessions = pgTable(
  "interview_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 20 }).notNull(),
    role: varchar("role", { length: 50 }).notNull(),
    difficulty: varchar("difficulty", { length: 20 }).notNull(),
    turns: jsonb("turns").$type<{ question: string; answer: string | null; followUp: boolean }[]>().notNull(),
    // How many turns have been answered; also guards against double submits.
    answered: integer("answered").notNull().default(0),
    report: jsonb("report").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("interview_sessions_user_idx").on(t.userId, t.createdAt)],
);

// ─────────────────────────────────────────────────────────────────────────
// Aptitude tests — one row per attempt. The questions are stored so a review
// still matches after the question bank changes.
// ─────────────────────────────────────────────────────────────────────────

export const aptitudeAttempts = pgTable(
  "aptitude_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 20 }).notNull(),
    questions: jsonb("questions").$type<
      { section: "quant" | "reasoning" | "verbal" | "cs"; topic: string; text: string; options: string[]; answer: number; explanation: string }[]
    >().notNull(),
    answers: jsonb("answers").$type<(number | null)[]>(),
    score: integer("score"),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [index("aptitude_attempts_user_idx").on(t.userId, t.createdAt)],
);

// ─────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type StudentProfile = typeof studentProfiles.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type UserEntitlement = typeof userEntitlements.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type AtsScan = typeof atsScans.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type DsaProblem = typeof dsaProblems.$inferSelect;
export type DsaProgress = typeof dsaProgress.$inferSelect;
export type DsaTestCase = typeof dsaTestCases.$inferSelect;
export type DsaSubmission = typeof dsaSubmissions.$inferSelect;
export type DsaBadge = typeof dsaBadges.$inferSelect;
export type JobPosting = typeof jobPostings.$inferSelect;
export type JobApplication = typeof jobApplications.$inferSelect;
export type ResumeDocument = typeof resumeDocuments.$inferSelect;
export type InterviewSession = typeof interviewSessions.$inferSelect;
