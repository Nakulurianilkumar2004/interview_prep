export type TemplateFields = {
  name: string;
  college: string;
  company: string;
  role: string;
  jobId: string;
  projectLink: string;
};

export const FIELD_LABELS: Record<keyof TemplateFields, string> = {
  name: "Your name",
  college: "College",
  company: "Company",
  role: "Role",
  jobId: "Job ID",
  projectLink: "Project link",
};

export type Template = {
  id: string;
  title: string;
  kind: "EMAIL" | "LINKEDIN";
  subject?: string;
  body: string;
};

/** Fills {{placeholders}}; any field left blank stays visible as {{field}}. */
export function renderTemplate(text: string, values: Partial<TemplateFields>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => {
    const value = values[key as keyof TemplateFields]?.trim();
    return value ? value : match;
  });
}

// ── Free core templates ──────────────────────────────────────────────────

export const CORE_TEMPLATES: Template[] = [
  {
    id: "cold-email-recruiter",
    title: "Cold email to a recruiter",
    kind: "EMAIL",
    subject: "{{role}} application — {{name}}, {{college}}",
    body: `Hi [Recruiter name],

I'm {{name}}, a final-year student at {{college}}, and I'm very interested in the {{role}} opening at {{company}} (Job ID: {{jobId}}).

Over the last year I've built projects that match what this role needs — for example, {{projectLink}}. I've attached my resume and would love the chance to discuss how I can contribute.

Would you be open to a quick chat, or could you point me to the right person to speak with?

Thank you for your time,
{{name}}
{{college}}`,
  },
  {
    id: "linkedin-referral-request",
    title: "LinkedIn referral request",
    kind: "LINKEDIN",
    body: `Hi [Name], I'm {{name}} from {{college}}. I came across the {{role}} opening at {{company}} (Job ID: {{jobId}}) and it's a great fit for my skills — one of my recent projects: {{projectLink}}.

If you're comfortable, would you be able to refer me? I'm happy to share my resume and a short note you can forward. Totally understand if not — thanks for reading!`,
  },
  {
    id: "follow-up-email",
    title: "Follow-up after applying",
    kind: "EMAIL",
    subject: "Following up — {{role}} application ({{jobId}})",
    body: `Hi [Recruiter name],

I applied for the {{role}} position at {{company}} (Job ID: {{jobId}}) last week and wanted to follow up. I remain very interested, and I'd be glad to share anything that helps — including {{projectLink}}.

Thank you for considering my application.

Best regards,
{{name}}
{{college}}`,
  },
  {
    id: "thank-you-after-interview",
    title: "Thank-you after an interview",
    kind: "EMAIL",
    subject: "Thank you — {{role}} interview",
    body: `Hi [Interviewer name],

Thank you for taking the time to speak with me about the {{role}} role at {{company}}. I enjoyed learning about [something specific from the conversation] and it made me even more excited about the opportunity.

Please let me know if I can share anything further. I look forward to hearing from you.

Best regards,
{{name}}`,
  },
];

// ── Pro: company-specific referral pack ──────────────────────────────────

export const COMPANY_TEMPLATES: Template[] = [
  {
    id: "referral-amazon",
    title: "Referral request — Amazon",
    kind: "LINKEDIN",
    body: `Hi [Name], I'm {{name}} from {{college}}. I'm applying for {{role}} at {{company}} (Job ID: {{jobId}}). Amazon's Leadership Principles — especially Ownership and Bias for Action — match how I work: I shipped {{projectLink}} end to end on my own. Would you be open to referring me? Happy to send my resume.`,
  },
  {
    id: "referral-microsoft",
    title: "Referral request — Microsoft",
    kind: "LINKEDIN",
    body: `Hi [Name], I'm {{name}} ({{college}}). I'm interested in the {{role}} role at {{company}} (Job ID: {{jobId}}). I try to work with a growth mindset — learning in public and iterating on feedback, e.g. {{projectLink}}. If you think I'd be a fit, would you consider referring me?`,
  },
  {
    id: "referral-google",
    title: "Referral request — Google",
    kind: "LINKEDIN",
    body: `Hi [Name], I'm {{name}} from {{college}}. I'm applying for {{role}} at {{company}} (Job ID: {{jobId}}). I enjoy solving problems from first principles and collaborating across teams — {{projectLink}} is a recent example. Would you be willing to refer me? I can share my resume and a short summary.`,
  },
  {
    id: "referral-service-companies",
    title: "Referral request — service-based companies (TCS, Infosys, Wipro, Cognizant, Accenture)",
    kind: "EMAIL",
    subject: "Referral request — {{role}} at {{company}} ({{jobId}})",
    body: `Hi [Name],

I'm {{name}}, a student at {{college}}, applying for {{role}} at {{company}} (Job ID: {{jobId}}). I'm a quick learner who is comfortable working in teams and adapting to client requirements — for example, {{projectLink}}.

If you're able to refer me, I'd be grateful. I've attached my resume.

Thank you,
{{name}}`,
  },
  {
    id: "referral-product-startups",
    title: "Referral request — product companies & startups (Flipkart, Swiggy, Zoho…)",
    kind: "LINKEDIN",
    body: `Hi [Name], I'm {{name}} from {{college}}. I love what {{company}} is building and I'm applying for {{role}} (Job ID: {{jobId}}). I like owning problems end to end — here's something I built: {{projectLink}}. Would you be open to referring me or pointing me to the hiring manager?`,
  },
];

// ── HR / behavioural questions with STAR scaffolds ───────────────────────

export type StarCategory =
  | "About you"
  | "Teamwork"
  | "Leadership"
  | "Conflict"
  | "Failure & learning"
  | "Pressure & deadlines"
  | "Initiative"
  | "Motivation & fit";

export type StarQuestion = {
  id: number;
  category: StarCategory;
  question: string;
  /** What the interviewer is really testing — and how to angle the answer. */
  tip: string;
};

// Answer scaffold per category. Always built from the student's own real
// experience — the scaffold gives structure, never a story to memorize.
export const STAR_SCAFFOLD: Record<StarCategory, string> = {
  "About you":
    "Present (what you study/build now) → Past (one proof point, e.g. a project or result) → Future (why this role). Keep it under 90 seconds.",
  Teamwork:
    "S: Project/team size and goal. T: Your specific responsibility. A: What YOU did to help the team (not 'we'). R: Outcome with a number or a concrete result.",
  Leadership:
    "S: A situation with no clear owner. T: What needed to happen. A: How you organised, delegated or unblocked people. R: What the team achieved and what you learned.",
  Conflict:
    "S: A real disagreement (keep it professional). T: What was at stake. A: How you listened, found common ground, and decided. R: The outcome and the relationship afterwards.",
  "Failure & learning":
    "S: Something that went wrong. T: Your part in it — own it. A: What you did to fix it and what you changed. R: The improved result and the lesson you apply now.",
  "Pressure & deadlines":
    "S: A tight deadline or heavy workload. T: What had to be delivered. A: How you prioritised, cut scope and communicated. R: What shipped and when.",
  Initiative:
    "S: A gap or problem nobody was handling. T: Why you decided to act. A: What you built or started on your own. R: The measurable impact.",
  "Motivation & fit":
    "Be specific to the company and role: one thing you admire, one skill you bring, one thing you want to grow into. Avoid generic praise.",
};

const Q = (
  id: number,
  category: StarCategory,
  question: string,
  tip: string,
): StarQuestion => ({ id, category, question, tip });

export const STAR_QUESTIONS: StarQuestion[] = [
  Q(1, "About you", "Tell me about yourself.", "Tests communication and focus. Present → past → future; end on why this role."),
  Q(2, "About you", "Walk me through your resume.", "Don't read it out. Pick 2–3 highlights that match the role."),
  Q(3, "About you", "What are your strengths?", "Name 2 strengths and back each with a short real example."),
  Q(4, "About you", "What are your weaknesses?", "Pick a real, non-critical weakness and show what you're doing about it."),
  Q(5, "About you", "Where do you see yourself in five years?", "Show ambition tied to growth in this company, not job-hopping."),
  Q(6, "About you", "What are you most proud of?", "Choose something you built or improved; quantify it."),
  Q(7, "About you", "Describe yourself in three words.", "Choose traits you can prove with a story if asked 'why?'."),
  Q(8, "About you", "How would your friends or professors describe you?", "Use feedback you've actually received."),
  Q(9, "Teamwork", "Tell me about a time you worked in a team to achieve a goal.", "They want collaboration and your specific contribution."),
  Q(10, "Teamwork", "Describe a time a teammate wasn't pulling their weight.", "Show empathy and problem-solving, not blame."),
  Q(11, "Teamwork", "Tell me about a time you helped a struggling teammate.", "Highlights support and team-first thinking."),
  Q(12, "Teamwork", "How do you handle working with someone whose style differs from yours?", "Show adaptability and respect."),
  Q(13, "Teamwork", "Give an example of a successful group project and your role in it.", "Be specific about your part, not just the team result."),
  Q(14, "Leadership", "Tell me about a time you led a project or a team.", "Leadership doesn't need a title — show ownership and guidance."),
  Q(15, "Leadership", "Describe a time you motivated others.", "Show how you encouraged people, not just assigned work."),
  Q(16, "Leadership", "Tell me about a time you had to make a tough decision.", "Explain your reasoning and the trade-offs."),
  Q(17, "Leadership", "How do you delegate tasks?", "Show you match tasks to strengths and still stay accountable."),
  Q(18, "Leadership", "Tell me about a time you took ownership of something that wasn't your job.", "Strong ownership signal — popular at product companies."),
  Q(19, "Conflict", "Tell me about a disagreement with a teammate and how you resolved it.", "Stay professional; focus on resolution."),
  Q(20, "Conflict", "Describe a time you disagreed with a senior or professor.", "Show respectful, evidence-based pushback."),
  Q(21, "Conflict", "How do you handle criticism?", "Give an example of feedback you acted on."),
  Q(22, "Conflict", "Tell me about a time you had to persuade someone.", "Show listening first, then data or a clear argument."),
  Q(23, "Failure & learning", "Tell me about a time you failed.", "Own it, then spend most of the answer on what changed."),
  Q(24, "Failure & learning", "Describe a mistake you made and how you fixed it.", "Choose a real but recoverable mistake."),
  Q(25, "Failure & learning", "What is the biggest challenge you've faced in college?", "Show resilience and the specific steps you took."),
  Q(26, "Failure & learning", "Tell me about a project that didn't go as planned.", "Focus on adapting and what you'd do differently."),
  Q(27, "Failure & learning", "Describe a time you received negative feedback.", "Show growth mindset with an action you took."),
  Q(28, "Failure & learning", "What did you learn from your lowest semester or result?", "Honest reflection plus a concrete recovery plan."),
  Q(29, "Pressure & deadlines", "Tell me about a time you worked under a tight deadline.", "Show prioritisation and communication."),
  Q(30, "Pressure & deadlines", "How do you handle stress and pressure?", "Give a habit or technique plus a real example."),
  Q(31, "Pressure & deadlines", "How do you prioritise when you have multiple tasks?", "Describe a framework (urgent/important) and apply it to a story."),
  Q(32, "Pressure & deadlines", "Describe a time you had to juggle multiple projects or exams.", "Show planning and time management."),
  Q(33, "Pressure & deadlines", "Tell me about a time you had to learn something quickly.", "Show a fast, structured learning approach and the result."),
  Q(34, "Initiative", "Tell me about a time you went above and beyond.", "Show extra effort that created real value."),
  Q(35, "Initiative", "Describe a project you started on your own.", "Great for fresher resumes — explain why you started and what you built."),
  Q(36, "Initiative", "Tell me about a time you identified and solved a problem proactively.", "Show you notice problems before being told."),
  Q(37, "Initiative", "Tell me about a time you were creative or innovative.", "Show a new approach and its impact."),
  Q(38, "Initiative", "Describe a time you took a risk.", "Show calculated risk-taking and what you learned."),
  Q(39, "Initiative", "Tell me about a time you improved a process.", "Quantify the improvement (time saved, errors reduced)."),
  Q(40, "Motivation & fit", "Why do you want to work for our company?", "Research one specific product, value or project; avoid generic praise."),
  Q(41, "Motivation & fit", "Why should we hire you?", "Match 2–3 of your skills directly to the job description."),
  Q(42, "Motivation & fit", "Why did you choose your branch or field?", "Show genuine interest and a consistent story."),
  Q(43, "Motivation & fit", "Why are you interested in this role?", "Connect the role's work to what you've already done."),
  Q(44, "Motivation & fit", "Are you willing to relocate or work in shifts?", "Be honest; show flexibility without over-promising."),
  Q(45, "Motivation & fit", "What are your salary expectations?", "Research the band; for freshers, say you're open to the company's standard offer."),
  Q(46, "Motivation & fit", "Do you have any other offers or interviews?", "Be honest but don't make it a bargaining chip."),
  Q(47, "Motivation & fit", "What do you know about our company?", "Cover products, recent news, and culture in 3–4 sentences."),
  Q(48, "Motivation & fit", "What motivates you?", "Tie motivation to learning, impact or craft — back it with an example."),
  Q(49, "Motivation & fit", "How do you keep your skills up to date?", "Name real habits: courses, projects, open source, practice."),
  Q(50, "Motivation & fit", "Do you have any questions for us?", "Always ask 2: about the team's work and about growth for freshers."),
];

export const FREE_STAR_QUESTION_COUNT = 5;
