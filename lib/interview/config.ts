export const INTERVIEW_TYPES = {
  hr: "HR round",
  technical: "Technical round",
  behavioural: "Behavioural round",
} as const;

export const INTERVIEW_ROLES = {
  software: "Software Developer",
  frontend: "Frontend Developer",
  backend: "Backend Developer",
  fullstack: "Full Stack Developer",
  java: "Java Developer",
  python: "Python Developer",
  mobile: "Mobile App Developer",
  ai: "AI Engineer",
  ml: "Machine Learning Engineer",
  datascience: "Data Scientist",
  data: "Data Analyst",
  dataengineer: "Data Engineer",
  devops: "DevOps Engineer",
  cloud: "Cloud Engineer",
  security: "Cybersecurity Analyst",
  network: "Network Engineer",
  qa: "QA / Test Engineer",
  support: "IT Support Engineer",
  product: "Product Manager",
  business: "Business Analyst",
  uiux: "UI/UX Designer",
  marketing: "Digital Marketing Executive",
  sales: "Sales Executive",
  hrexec: "HR Executive",
  finance: "Finance Analyst",
  mechanical: "Mechanical Engineer",
  civil: "Civil Engineer",
  electrical: "Electrical Engineer",
  electronics: "Electronics Engineer",
} as const;

/** How the roles are grouped in the "More roles" list. */
export const ROLE_GROUPS: { label: string; roles: (keyof typeof INTERVIEW_ROLES)[] }[] = [
  { label: "Development", roles: ["software", "frontend", "backend", "fullstack", "java", "python", "mobile"] },
  { label: "AI and data", roles: ["ai", "ml", "datascience", "data", "dataengineer"] },
  { label: "Cloud, security and testing", roles: ["devops", "cloud", "security", "network", "qa", "support"] },
  { label: "Product and business", roles: ["product", "business", "uiux", "marketing", "sales", "hrexec", "finance"] },
  { label: "Core engineering", roles: ["mechanical", "civil", "electrical", "electronics"] },
];

/** Roles shown as one-tap buttons; every other role is in the list. */
export const POPULAR_ROLES = ["software", "frontend", "backend", "fullstack", "ai", "data"] as const;

export const ROUND_HINTS: Record<keyof typeof INTERVIEW_TYPES, string> = {
  hr: "Background, motivation and fit",
  technical: "Concepts and projects from your resume",
  behavioural: "Teamwork, conflict, ownership",
};

/** Remembered in the browser: "speak" opens the mic for each question, "type" doesn't. */
export const ANSWER_MODE_KEY = "interview-answer-mode";

export const DIFFICULTIES = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;

export type InterviewType = keyof typeof INTERVIEW_TYPES;
export type InterviewRole = keyof typeof INTERVIEW_ROLES;
export type Difficulty = keyof typeof DIFFICULTIES;

export const MAIN_QUESTIONS = 5;
/** Follow-ups are only considered after these main questions (1 = first), so at most two AI calls. */
export const FOLLOW_UP_AFTER = [2, 4];
export const MAX_FOLLOW_UPS_PER_INTERVIEW = FOLLOW_UP_AFTER.length;
/** Shorter answers get a fixed follow-up, which costs no AI call. */
export const SHORT_ANSWER_WORDS = 15;
export const SHORT_ANSWER_FOLLOW_UP = "Can you expand on that with a specific example from your own work or studies?";
export const MIN_RESUME_CHARS = 200;
export const MAX_RESUME_CHARS = 20_000;
export const MAX_ANSWER_CHARS = 2000;

/** Used for HR and behavioural rounds when no AI model is available. */
export const HR_QUESTIONS = [
  "Tell me about yourself.",
  "Why do you want this role?",
  "What is your biggest strength, and when did it help you?",
  "Tell me about a weakness you are working on.",
  "Describe a time you disagreed with a teammate. What did you do?",
  "Tell me about a time you missed a deadline or failed. What did you learn?",
  "How do you handle pressure when several things are due together?",
  "Where do you see yourself in three years?",
  "Why should we hire you over other freshers?",
  "Describe a project you are proud of and your part in it.",
  "How do you learn something you have never done before?",
  "Do you have any questions for us?",
];

/** One opening question, a random mix, then a closing question. */
export function pickHrQuestions(random: () => number = Math.random): string[] {
  const [opening, ...rest] = HR_QUESTIONS;
  const closing = rest.pop()!;
  const pool = [...rest];
  const picked: string[] = [];
  while (picked.length < MAIN_QUESTIONS - 2) {
    picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  }
  return [opening, ...picked, closing];
}
