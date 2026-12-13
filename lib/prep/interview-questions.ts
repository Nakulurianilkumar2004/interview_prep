// Practice interview questions with what a good answer covers. Written by us
// from common fresher topics — not a record of what any company asked.
const q = (question: string, pointers: string) => ({ question, pointers });

const INTRO = q("Tell me about yourself.", "Under a minute: your course, one or two projects, the skills you used, and what you want to do next. Do not recite your whole resume.");
const PROJECT = q("Explain your final-year project.", "The problem, who it is for, your own part, the tools, one difficulty and how you solved it, and what you would improve.");
const OOPS = q("Explain the four pillars of OOP with examples.", "Encapsulation, abstraction, inheritance, polymorphism. Give one real example for each, ideally from your own code.");
const OVERLOAD = q("Overloading versus overriding?", "Overloading: same name, different parameters, chosen at compile time. Overriding: child redefines a parent method, chosen at run time.");
const NORMAL = q("What is normalisation? Explain 1NF, 2NF and 3NF.", "Removing repeated data. 1NF atomic values, 2NF no partial dependency, 3NF no transitive dependency. Use a small table as the example.");
const JOINS = q("What kinds of SQL join do you know?", "Inner, left, right, full and cross. Say which rows each keeps.");
const SECOND = q("Write a query for the second highest salary.", "SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp). Mention DENSE_RANK for the nth highest.");
const PROCESS = q("What is the difference between a process and a thread?", "Separate memory versus shared memory, cost of creation and switching, and why shared memory needs synchronisation.");
const DEADLOCK = q("What is a deadlock and how do you prevent it?", "The four conditions: mutual exclusion, hold and wait, no preemption, circular wait. Breaking any one prevents it, for example by ordering locks.");
const URL = q("What happens when you type a web address and press Enter?", "DNS lookup, TCP connection, TLS, HTTP request, server response, then the browser renders the page.");
const ARRAY_LIST = q("Array or linked list: when would you use each?", "Arrays give O(1) access by index; linked lists give cheap insertion at a known node. Mention memory and cache behaviour.");
const REVERSE = q("How would you reverse a linked list?", "Keep previous, current and next pointers and walk once: O(n) time, O(1) space.");
const PUZZLE = q("You have 8 identical-looking balls, one slightly heavier. Find it with a balance in two weighings.", "Weigh 3 against 3. If equal, weigh the other 2; if not, weigh 2 of the heavy 3. Say your reasoning aloud.");
const WHY = (company: string) => q(`Why do you want to join ${company}?`, "Something specific you learnt about the company and role, linked to a skill or goal of yours. Avoid “it is a big company”.");
const RELOCATE = q("Are you willing to relocate or work in shifts?", "Answer honestly. If yes, say so plainly; if there is a limit, state it politely.");
const STRENGTH = q("What are your strengths and weaknesses?", "One strength with proof. One real weakness and what you are doing about it.");
const CONFLICT = q("Tell me about a disagreement in a team and what you did.", "Situation, your action, the result. Show that you listened and do not blame anyone.");
const FIVE = q("Where do you see yourself in five years?", "A direction rather than a title: what you want to be good at and how this role helps.");
const C_POINTER = q("What is a pointer, and what is a dangling pointer?", "A variable holding an address. Dangling: it still points to memory that was freed or has gone out of scope.");
const MALLOC = q("Difference between malloc and calloc?", "calloc takes a count and size and zeroes the memory; malloc takes a size and leaves it uninitialised. Both need free.");
const DESIGN = q("How would you design a parking lot system?", "List the objects (lot, slot, vehicle, ticket), their data and the main operations. Ask about vehicle types and pricing first.");
const BUG = q("How do you find a bug you cannot see?", "Reproduce it, narrow the input, read the error, add logs or use a debugger, fix the cause and test again.");
const CLOUD = q("What is cloud computing?", "Renting computing, storage and services over the internet. Name IaaS, PaaS and SaaS with an example of each.");
const AGILE = q("What do you know about Agile?", "Work in short cycles with working software and regular feedback. Mention sprints and stand-ups.");

export const COMPANY_QUESTIONS = {
  tcs: [INTRO, PROJECT, OOPS, OVERLOAD, NORMAL, SECOND, JOINS, ARRAY_LIST, WHY("TCS"), RELOCATE, STRENGTH, FIVE],
  infosys: [INTRO, PROJECT, OOPS, PROCESS, DEADLOCK, NORMAL, URL, PUZZLE, REVERSE, WHY("Infosys"), CONFLICT, STRENGTH],
  wipro: [INTRO, PROJECT, OOPS, ARRAY_LIST, JOINS, OVERLOAD, BUG, WHY("Wipro"), RELOCATE, STRENGTH, FIVE, CONFLICT],
  accenture: [INTRO, PROJECT, CLOUD, AGILE, OOPS, JOINS, URL, BUG, CONFLICT, WHY("Accenture"), STRENGTH, RELOCATE],
  cognizant: [INTRO, PROJECT, OOPS, JOINS, SECOND, NORMAL, BUG, OVERLOAD, WHY("Cognizant"), CONFLICT, FIVE, RELOCATE],
  capgemini: [INTRO, PROJECT, OOPS, OVERLOAD, NORMAL, ARRAY_LIST, AGILE, PUZZLE, WHY("Capgemini"), CONFLICT, STRENGTH, FIVE],
  hcltech: [INTRO, PROJECT, OOPS, PROCESS, DEADLOCK, URL, NORMAL, REVERSE, C_POINTER, WHY("HCLTech"), RELOCATE, STRENGTH],
  zoho: [INTRO, PROJECT, C_POINTER, MALLOC, ARRAY_LIST, REVERSE, DESIGN, BUG, OOPS, PUZZLE, WHY("Zoho"), FIVE],
};
