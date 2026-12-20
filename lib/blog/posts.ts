// Blog articles. To publish a new one, add an entry to the top of POSTS.

export type Post = {
  slug: string;
  title: string;
  summary: string;
  category: "Resume" | "DSA" | "Aptitude" | "Interview";
  /** ISO date, e.g. 2026-12-18. */
  date: string;
  sections: { heading: string; paragraphs?: string[]; points?: string[] }[];
  /** The tool the article leads into. */
  cta: { label: string; href: string };
};

export const POSTS: Post[] = [
  {
    slug: "ats-friendly-resume-for-freshers",
    title: "How to write a resume an ATS can read",
    summary: "A simple checklist for freshers, from layout to the wording of each project bullet.",
    category: "Resume",
    date: "2026-12-18",
    sections: [
      {
        heading: "What an ATS does",
        paragraphs: [
          "Many employers use an applicant tracking system (ATS) to store and search applications. It pulls the text out of your file, so anything it cannot read may never reach a recruiter.",
        ],
      },
      {
        heading: "Keep the layout plain",
        points: [
          "Use one column. Tables and side panels can scramble the reading order.",
          "Export a PDF with selectable text. If you cannot highlight a word, a machine may not read it either.",
          "Use ordinary headings: Education, Skills, Projects, Experience.",
          "Keep your name and contact details in the body of the page, not in the header area.",
          "One page is enough for most freshers.",
        ],
      },
      {
        heading: "Match the job description honestly",
        paragraphs: [
          "Read the job description and note the skills it names. Where you really have them, use the same words. Never add a skill you cannot discuss, because interviewers ask about what you wrote.",
        ],
      },
      {
        heading: "Write bullets that show your work",
        paragraphs: [
          "Say what you did, how you did it and what changed. \"Worked on a library project\" tells the reader little. \"Built a library system in PostgreSQL to track books, members and loans\" tells them what you can do.",
          "Add a number only if you measured it.",
        ],
      },
    ],
    cta: { label: "Check your resume free", href: "/dashboard/ats" },
  },
  {
    slug: "dsa-plan-for-placements",
    title: "A DSA plan you can actually keep",
    summary: "Practise by pattern, revise on a schedule and stop counting solved problems alone.",
    category: "DSA",
    date: "2026-12-18",
    sections: [
      {
        heading: "Learn patterns, not answers",
        paragraphs: [
          "Start with arrays and hashing, then two pointers, sliding window, stacks and binary search. Move on to linked lists, trees, graphs and dynamic programming. Solving several problems of one pattern together helps you recognise it in a new question.",
        ],
      },
      {
        heading: "Use a time limit",
        points: [
          "Read the problem and try it yourself for about 30 minutes.",
          "Stuck? Read only the idea, close it and write the code yourself.",
          "Say your approach and its time complexity out loud. Interviews test that too.",
        ],
      },
      {
        heading: "Revise before you forget",
        paragraphs: [
          "Solve the same problem again after 3, 7 and 15 days. If you can write it without help each time, you have learned it. If not, that is the problem worth your time.",
        ],
      },
      {
        heading: "Small and daily wins",
        paragraphs: ["One problem a day, every day, is easier to keep up than fifteen on a Sunday."],
      },
    ],
    cta: { label: "Start practising", href: "/dashboard/dsa" },
  },
  {
    slug: "how-to-prepare-for-aptitude-tests",
    title: "How to prepare for placement aptitude tests",
    summary: "Speed comes from method. Here is how to build it without cramming.",
    category: "Aptitude",
    date: "2026-12-18",
    sections: [
      {
        heading: "Know the sections",
        paragraphs: [
          "Most campus tests mix quantitative aptitude, logical reasoning and verbal ability, and some add computer science basics. The mix differs between employers and drives, so read your drive notice.",
        ],
      },
      {
        heading: "Fix the basics first",
        points: [
          "Percentages, ratios and averages appear inside many other questions.",
          "Learn common fractions as percentages, such as 1/8 = 12.5%.",
          "For puzzles, draw the arrangement instead of holding it in your head.",
        ],
      },
      {
        heading: "Then practise against the clock",
        paragraphs: [
          "Give yourself about a minute a question. If one is taking too long, mark it and move on. After each test, spend as long on your mistakes as you spent on the test.",
        ],
      },
    ],
    cta: { label: "Take a practice test", href: "/dashboard/aptitude" },
  },
  {
    slug: "hr-and-technical-interview-basics",
    title: "Answering interview questions about your own projects",
    summary: "Prepare short, true stories so you are not inventing an answer in the room.",
    category: "Interview",
    date: "2026-12-18",
    sections: [
      {
        heading: "Start with your resume",
        paragraphs: ["Every line on your resume can become a question. For each project, be ready to answer these."],
        points: [
          "What problem did it solve, and who was it for?",
          "Which part did you build yourself?",
          "Why did you choose that language or database?",
          "What broke, and how did you fix it?",
          "What would you change now?",
        ],
      },
      {
        heading: "Give the answer a shape",
        paragraphs: [
          "For experience questions, use STAR: the Situation, your Task, the Action you took and the Result. Keep it to a minute or two.",
        ],
      },
      {
        heading: "Say it aloud",
        paragraphs: [
          "An answer that sounds fine in your head can fall apart when spoken. Practise out loud, listen for vague words and try again. If you do not know something, say so and explain how you would find out.",
        ],
      },
    ],
    cta: { label: "Try a mock interview", href: "/dashboard/interview" },
  },
];

export const postBySlug = (slug: string) => POSTS.find((post) => post.slug === slug);

export const postDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const readMinutes = (post: Post) =>
  Math.max(
    1,
    Math.ceil(
      post.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.points ?? [])]).join(" ").split(/\s+/).length / 200,
    ),
  );
