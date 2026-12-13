// Company prep packs. Rounds are summarised from public preparation guides
// (checked December 2026) and change between drives, so the page tells students
// to confirm with their own drive notice. Problem lists, mock tests and
// interview questions are our own practice material — NOT a company's papers.
import { COMPANY_QUESTIONS } from "./interview-questions";

export type Mix = { quant: number; reasoning: number; verbal: number; cs: number };

export type CompanyPack = {
  name: string;
  summary: string;
  rounds: { name: string; detail: string; tip: string }[];
  /** Added to the mock-interview prompt. */
  interviewFocus: string;
  /** Sections and question counts in this company's mock tests. */
  mix: Mix;
  /** Limits the computer science part of the mock to these topics. */
  csTopics?: string[];
  /** Topic ids worth practising first. */
  focus: string[];
  practice: string[];
  questions: { question: string; pointers: string }[];
};

export const MOCKS_PER_COMPANY = 5;

export const COMPANY_PACKS = {
  tcs: {
    name: "TCS",
    summary: "An aptitude-heavy national test (NQT), then technical and HR interviews.",
    rounds: [
      { name: "Foundation test", detail: "Numerical, verbal and reasoning ability, each timed separately.", tip: "Guides report no negative marking and no going back, so never leave a question blank." },
      { name: "Advanced test", detail: "Harder aptitude and reasoning, plus coding questions.", tip: "Practise arrays, strings and number programs until you can write them without help." },
      { name: "Technical interview", detail: "Programming basics, DBMS, OOP and your project.", tip: "Be ready to draw your project's tables and explain one bug you fixed." },
      { name: "HR interview", detail: "Background, relocation, shifts and why TCS.", tip: "Answer honestly and give a short example for each strength you claim." },
    ],
    interviewFocus:
      "Fresher interview in the style of a large Indian IT services company: programming fundamentals, OOP, DBMS basics, the candidate's final-year project, willingness to learn and relocate.",
    mix: { quant: 10, reasoning: 8, verbal: 8, cs: 4 },
    focus: ["percent", "work", "speed", "series", "blood", "errors", "blanks", "dbms"],
    practice: ["sum-of-array", "palindrome-check", "anagram-check", "gcd-of-two-numbers", "factorial", "fizzbuzz", "count-vowels", "fibonacci-number", "count-set-bits", "power-of-two-check", "missing-number", "move-zeroes", "reverse-words-in-a-string", "majority-element", "remove-duplicates-from-sorted-array", "binary-search", "search-insert-position", "valid-parentheses", "two-sum", "maximum-subarray", "rotate-array", "best-time-to-buy-and-sell-stock", "matrix-transpose", "next-greater-element"],
    questions: COMPANY_QUESTIONS.tcs,
  },
  infosys: {
    name: "Infosys",
    summary: "An online aptitude test, extra coding for specialist tracks, then interviews.",
    rounds: [
      { name: "Online test", detail: "Logical reasoning, quantitative and verbal sections. The exact split varies by drive.", tip: "Reasoning puzzles take the longest, so practise them against the clock." },
      { name: "Coding", detail: "An extra section for the specialist programmer tracks.", tip: "Work up to medium problems on strings, stacks and dynamic programming." },
      { name: "Technical interview", detail: "Computer science fundamentals and your project.", tip: "Revise OOP, DBMS and operating system basics with an example for each." },
      { name: "HR interview", detail: "Motivation, flexibility and communication.", tip: "Know what the role involves and say why it interests you." },
    ],
    interviewFocus:
      "Fresher interview in the style of a large Indian IT services company: core computer science concepts (OOP, DBMS, operating systems, networks), a simple logic puzzle described aloud, the candidate's project.",
    mix: { quant: 8, reasoning: 10, verbal: 8, cs: 4 },
    focus: ["syllogism", "seating", "coding", "data", "reading", "jumbles", "oop", "os"],
    practice: ["contains-duplicate", "valid-anagram", "longest-common-prefix", "run-length-encoding", "matrix-transpose", "merge-sorted-arrays", "majority-element", "valid-parentheses", "binary-search", "climbing-stairs", "coin-change-minimum-coins", "number-of-islands", "move-zeroes", "implement-queue-using-stacks", "min-stack", "next-greater-element-i", "merge-two-sorted-lists", "reverse-linked-list", "house-robber", "maximum-subarray", "longest-palindromic-substring", "group-anagrams", "coin-change", "unique-paths"],
    questions: COMPANY_QUESTIONS.infosys,
  },
  wipro: {
    name: "Wipro",
    summary: "An aptitude test (some drives add an essay or coding), then technical and HR interviews.",
    rounds: [
      { name: "Online test", detail: "Quantitative, logical and verbal questions.", tip: "Sources disagree on the length, so practise finishing about one question a minute." },
      { name: "Essay or coding", detail: "Some drives add a written essay, some add coding.", tip: "Practise a 200-word essay with a clear opening, two points and a close." },
      { name: "Technical interview", detail: "Programming basics and your project.", tip: "Pick one language and know it well." },
      { name: "HR interview", detail: "Background, goals and relocation.", tip: "Keep your introduction under a minute." },
    ],
    interviewFocus:
      "Fresher interview in the style of a large Indian IT services company: one programming language, basic data structures, the candidate's project, communication and willingness to relocate.",
    mix: { quant: 9, reasoning: 9, verbal: 9, cs: 3 },
    focus: ["percent", "profit", "average", "series", "direction", "errors", "synonyms", "correct"],
    practice: ["sum-of-array", "palindrome-check", "count-vowels", "fizzbuzz", "factorial", "gcd-of-two-numbers", "reverse-string", "move-zeroes", "contains-duplicate", "single-number", "missing-number", "majority-element", "valid-anagram", "two-sum", "binary-search", "integer-square-root", "squares-of-a-sorted-array", "merge-sorted-array", "valid-palindrome", "best-time-to-buy-and-sell-stock"],
    questions: COMPANY_QUESTIONS.wipro,
  },
  accenture: {
    name: "Accenture",
    summary: "Cognitive and technical assessment, coding, a communication check, then interview.",
    rounds: [
      { name: "Cognitive and technical test", detail: "English, reasoning, problem solving and computer basics.", tip: "Pseudocode and computer fundamentals are worth practising as much as aptitude." },
      { name: "Coding test", detail: "A short coding round after you clear the first test.", tip: "Read the whole problem, including edge cases, before typing." },
      { name: "Communication check", detail: "Spoken English. Reports say it usually does not eliminate.", tip: "Speak slowly in full sentences; use the mock interview's Speak mode." },
      { name: "Interview", detail: "Your project, basics and HR questions.", tip: "Practise explaining your project to someone who does not code." },
    ],
    interviewFocus:
      "Fresher interview in the style of a global consulting and IT services company: clear communication, teamwork, adaptability, cloud and software basics, explaining the candidate's project to a non-technical person.",
    mix: { quant: 6, reasoning: 9, verbal: 8, cs: 7 },
    csTopics: ["pseudo", "networks", "oop", "dbms"],
    focus: ["pseudo", "networks", "analogy", "letters", "idioms", "reading", "data", "coding"],
    practice: ["sum-of-array", "move-zeroes", "majority-element", "rotate-array", "reverse-string", "remove-duplicates-from-sorted-array", "max-sum-subarray-size-k", "count-set-bits", "single-number", "fibonacci-number", "best-time-to-buy-and-sell-stock", "intersection-of-two-linked-lists", "palindrome-linked-list", "middle-of-the-linked-list", "two-sum", "valid-anagram", "next-greater-element-i", "minimum-size-subarray-sum", "longest-common-prefix", "maximum-average-subarray-i"],
    questions: COMPANY_QUESTIONS.accenture,
  },
  cognizant: {
    name: "Cognizant",
    summary: "Aptitude and coding assessment, communication round, then technical and HR interviews.",
    rounds: [
      { name: "Aptitude test", detail: "Quantitative, logical and verbal ability.", tip: "Time yourself on whole sections, not single questions." },
      { name: "Coding or code fixing", detail: "Writing or debugging short programs, depending on the track.", tip: "Practise finding off-by-one errors and missing conditions." },
      { name: "Communication", detail: "A spoken English assessment in some drives.", tip: "Read a paragraph aloud daily." },
      { name: "Interview", detail: "Technical basics, your project and HR.", tip: "Be ready to write a simple SQL query." },
    ],
    interviewFocus:
      "Fresher interview in the style of a large IT services company: one programming language in depth, SQL basics, debugging approach, the candidate's project.",
    mix: { quant: 9, reasoning: 9, verbal: 8, cs: 4 },
    focus: ["ratio", "interest", "ranking", "clocks", "blanks", "jumbles", "sql", "java"],
    practice: ["two-sum", "valid-palindrome", "merge-sorted-array", "squares-of-a-sorted-array", "search-insert-position", "next-greater-element-i", "remove-adjacent-duplicates", "reverse-linked-list", "maximum-depth-of-binary-tree", "power-of-two-check", "integer-square-root", "maximum-average-subarray-i", "linked-list-cycle", "merge-two-sorted-lists", "same-tree", "invert-binary-tree", "evaluate-postfix-expression", "backspace-string-compare", "remove-element", "first-and-last-occurrence"],
    questions: COMPANY_QUESTIONS.cognizant,
  },
  capgemini: {
    name: "Capgemini",
    summary: "Pseudocode, aptitude, game-based and English sections, then interviews.",
    rounds: [
      { name: "Pseudocode test", detail: "Tracing loops, conditions and output.", tip: "Draw a variable table for every loop; guessing is where marks go." },
      { name: "Aptitude and English", detail: "Quantitative aptitude and English communication.", tip: "Brush up percentages, ratios and grammar first." },
      { name: "Game-based aptitude", detail: "Short games testing memory, planning and logic.", tip: "Read each game's rule screen carefully before the timer starts." },
      { name: "Interview", detail: "Technical and HR; some tracks add a coding round.", tip: "Revise OOP and DBMS with one example each." },
    ],
    interviewFocus:
      "Fresher interview in the style of a global IT services company: tracing logic aloud, OOP and DBMS basics, teamwork, the candidate's project.",
    mix: { quant: 8, reasoning: 6, verbal: 6, cs: 10 },
    csTopics: ["pseudo", "oop", "dbms"],
    focus: ["pseudo", "percent", "ratio", "series", "analogy", "seating", "oop", "dbms"],
    practice: ["fizzbuzz", "factorial", "sum-of-array", "count-vowels", "gcd-of-two-numbers", "palindrome-check", "fibonacci-number", "reverse-string", "move-zeroes", "binary-search", "single-number", "two-sum", "valid-parentheses", "merge-sorted-arrays", "climbing-stairs", "sqrtx", "height-of-binary-tree", "count-leaf-nodes", "bfs-traversal-order", "spiral-matrix"],
    questions: COMPANY_QUESTIONS.capgemini,
  },
  hcltech: {
    name: "HCLTech",
    summary: "An online test with aptitude and technical questions, then technical and HR interviews.",
    rounds: [
      { name: "Online test", detail: "Quantitative, reasoning, verbal and technical aptitude, including code output.", tip: "Give DBMS, operating systems and code-output questions real practice." },
      { name: "Technical interview", detail: "Data structures, OOP, DBMS, OS, networking and your project.", tip: "Prepare to write a short program on paper." },
      { name: "HR interview", detail: "Background, location and shift flexibility.", tip: "Ask one sensible question about the team at the end." },
    ],
    interviewFocus:
      "Fresher interview in the style of a large IT services company: core computer science (data structures, OOP, DBMS, operating systems, networks), code tracing, the candidate's projects and internships.",
    mix: { quant: 8, reasoning: 8, verbal: 6, cs: 8 },
    csTopics: ["coutput", "dbms", "os", "networks"],
    focus: ["coutput", "os", "dbms", "networks", "work", "numbers", "coding", "errors"],
    practice: ["valid-anagram", "two-sum", "binary-search", "merge-sorted-arrays", "reverse-linked-list", "middle-of-linked-list", "linked-list-cycle", "valid-parentheses", "implement-queue-using-stacks", "maximum-depth-of-binary-tree", "binary-tree-inorder-traversal", "lowest-common-ancestor-of-a-binary-search-tree", "dfs-traversal-order", "connected-components", "kth-largest-element", "majority-element", "rotate-array", "count-set-bits", "gcd-of-two-numbers", "longest-common-prefix"],
    questions: COMPANY_QUESTIONS.hcltech,
  },
  zoho: {
    name: "Zoho",
    summary: "Programming-first: basic C questions, then harder coding rounds and interviews.",
    rounds: [
      { name: "Written round", detail: "Aptitude and predicting the output of C programs.", tip: "Practise pointers, arrays, loops and recursion by tracing on paper." },
      { name: "Basic programming", detail: "Several small programs written from scratch.", tip: "Practise patterns, strings and matrices without library shortcuts." },
      { name: "Advanced programming", detail: "One or two larger design-and-code problems. Many candidates drop here.", tip: "Build small systems such as a library or parking lot with menus." },
      { name: "Interview", detail: "Your code and projects, then HR.", tip: "Explain every choice in your advanced-round code." },
    ],
    interviewFocus:
      "Fresher interview at a product company that values raw programming skill: how the candidate would approach a small system, data structure choices, memory and pointers, walking through their own code.",
    mix: { quant: 8, reasoning: 8, verbal: 2, cs: 12 },
    csTopics: ["coutput", "dsa", "oop"],
    focus: ["coutput", "dsa", "series", "letters", "numbers", "permcomb", "pseudo", "oop"],
    practice: ["run-length-encoding", "palindrome-check", "reverse-words-in-a-string", "matrix-transpose", "spiral-matrix", "rotate-image", "set-matrix-zeroes", "next-permutation", "longest-substring-without-repeating-characters", "group-anagrams", "merge-intervals", "decode-string", "min-stack", "sort-colors", "3sum", "container-with-most-water", "subarray-sum-equals-k", "lru-cache", "n-queens-count", "josephus-problem", "trapping-rain-water", "first-missing-positive"],
    questions: COMPANY_QUESTIONS.zoho,
  },
} satisfies Record<string, CompanyPack>;

export type CompanyId = keyof typeof COMPANY_PACKS;
export const COMPANY_IDS = Object.keys(COMPANY_PACKS) as [CompanyId, ...CompanyId[]];

export const isCompanyId = (value: unknown): value is CompanyId =>
  typeof value === "string" && Object.hasOwn(COMPANY_PACKS, value);
