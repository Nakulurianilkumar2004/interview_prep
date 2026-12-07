import type { ResumeData } from "./types";

/** Shown in template previews until the student has written enough of their own. */
export const SAMPLE_RESUME: ResumeData = {
  contact: { name: "Your Name", email: "you@example.com", phone: "+91 98765 43210", location: "Hyderabad, TS", linkedin: "linkedin.com/in/yourname", github: "github.com/yourname" },
  summary: "Final-year CS student who builds full-stack web apps with React, Node.js and SQL, looking for a backend internship.",
  education: [{ school: "JNTU Hyderabad", degree: "B.Tech Computer Science", period: "2022 – 2026", score: "CGPA: 8.4" }],
  skills: [
    { label: "Languages", items: "Java, Python, JavaScript, SQL" },
    { label: "Frameworks", items: "React, Node.js, Spring Boot" },
    { label: "Tools", items: "Git, Docker, AWS, PostgreSQL" },
  ],
  projects: [
    { name: "Task Manager", link: "github.com/you/tasks", tech: "React, Node.js, PostgreSQL", bullets: ["Built a full-stack task manager used by 40 classmates", "Reduced page load time by 35% with caching and pagination", "Designed a REST API with 12 endpoints and JWT auth"] },
    { name: "Expense Tracker", link: "github.com/you/expenses", tech: "Java, Spring Boot, MySQL", bullets: ["Developed a service that categorises 500+ transactions", "Wrote 30 JUnit tests, reaching 85% line coverage"] },
  ],
  experience: [{ company: "Acme Labs", role: "Software Intern", period: "May 2025 – Jul 2025", bullets: ["Implemented 6 REST endpoints used by 3 internal teams", "Cut report generation time from 12s to 4s by optimizing SQL"] }],
  certifications: ["AWS Cloud Practitioner"],
};

/** True once the student has typed enough that previewing their own content is more useful than the sample. */
export function hasOwnContent(d: ResumeData): boolean {
  return d.contact.name.trim().length > 1 && (d.education.some((e) => e.school.trim()) || d.projects.some((p) => p.name.trim()) || d.experience.some((e) => e.company.trim()));
}
