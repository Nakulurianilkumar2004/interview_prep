import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { quizzes, quizQuestions } from "@/lib/db/schema";

type Q = {
  topic: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
};

type SeedQuiz = {
  title: string;
  description: string;
  track: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  questions: Q[];
};

const QUIZZES: SeedQuiz[] = [
  {
    title: "Complexity & Core Data Structures",
    description: "Big-O reasoning, sorting, hashing, trees and graphs — the OA staples.",
    track: "DSA & Time Complexity",
    difficulty: "MEDIUM",
    questions: [
      {
        topic: "Complexity",
        question: "What is the time complexity of binary search on a sorted array of n elements?",
        options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
        correctAnswer: "O(log n)",
        explanation:
          "Each step halves the search range: n → n/2 → n/4 … → 1. That takes log₂(n) steps.",
      },
      {
        topic: "Complexity",
        question: "What is the time complexity of: for (int i = 1; i < n; i *= 2) { work(); }",
        options: ["O(n)", "O(n²)", "O(log n)", "O(√n)"],
        correctAnswer: "O(log n)",
        explanation:
          "i doubles each iteration (1, 2, 4, 8 …), so the loop runs about log₂(n) times.",
      },
      {
        topic: "Sorting",
        question: "What is the worst-case time complexity of Quick Sort?",
        options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
        correctAnswer: "O(n²)",
        explanation:
          "If the pivot is always the smallest or largest element (e.g. already-sorted input with a naive pivot), partitions are n-1 and 0, giving n + (n-1) + … = O(n²).",
      },
      {
        topic: "Sorting",
        question: "Which of these sorting algorithms is stable?",
        options: ["Quick Sort", "Heap Sort", "Merge Sort", "Selection Sort"],
        correctAnswer: "Merge Sort",
        explanation:
          "Merge sort preserves the relative order of equal elements when merging. The standard versions of quick, heap and selection sort do not.",
      },
      {
        topic: "Heaps",
        question: "What is the time complexity of building a binary heap from n elements (bottom-up heapify)?",
        options: ["O(n)", "O(n log n)", "O(log n)", "O(n²)"],
        correctAnswer: "O(n)",
        explanation:
          "Most nodes are near the leaves and sift down very little. Summing the work over all levels gives a geometric series that totals O(n).",
      },
      {
        topic: "Hashing",
        question: "What is the average-case time for lookup in a hash table with a good hash function?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correctAnswer: "O(1)",
        explanation:
          "A good hash spreads keys evenly, so each bucket holds O(1) entries on average. Worst case degrades to O(n) with heavy collisions.",
      },
      {
        topic: "Trees",
        question: "Which traversal of a Binary Search Tree visits the keys in sorted order?",
        options: ["Preorder", "Inorder", "Postorder", "Level order"],
        correctAnswer: "Inorder",
        explanation:
          "Inorder visits left subtree, node, right subtree. In a BST everything on the left is smaller and everything on the right is larger, so the visit order is ascending.",
      },
      {
        topic: "Trees",
        question: "What is the auxiliary space of a recursive DFS on a binary tree of height h?",
        options: ["O(1)", "O(h)", "O(n²)", "O(2^h)"],
        correctAnswer: "O(h)",
        explanation:
          "The recursion stack holds one frame per level on the current root-to-node path, which is at most h frames.",
      },
      {
        topic: "Graphs",
        question: "Which data structure is used to implement Breadth-First Search?",
        options: ["Stack", "Queue", "Priority queue", "Set only"],
        correctAnswer: "Queue",
        explanation:
          "BFS explores nodes level by level; a FIFO queue ensures nodes discovered earlier are expanded earlier.",
      },
      {
        topic: "Linked Lists",
        question: "What are the time and space complexities of reversing a singly linked list iteratively?",
        options: ["O(n) time, O(1) space", "O(n) time, O(n) space", "O(n²) time, O(1) space", "O(log n) time, O(1) space"],
        correctAnswer: "O(n) time, O(1) space",
        explanation:
          "One pass flips each node's next pointer using three pointers (prev, curr, next) — no extra data structure is needed.",
      },
    ],
  },
  {
    title: "OS, DBMS & Networks Essentials",
    description: "Deadlocks, normalization, ACID, OSI — the core CS round in one sitting.",
    track: "Core CS: OS / DBMS / CN",
    difficulty: "MEDIUM",
    questions: [
      {
        topic: "Operating Systems",
        question: "Which of the following is NOT one of the four necessary conditions for deadlock?",
        options: ["Mutual exclusion", "Hold and wait", "Circular wait", "Preemption"],
        correctAnswer: "Preemption",
        explanation:
          "The condition is NO preemption — resources cannot be forcibly taken away. Allowing preemption would break deadlock, so 'Preemption' is not a necessary condition.",
      },
      {
        topic: "Operating Systems",
        question: "Which CPU scheduling algorithm can cause starvation of long processes?",
        options: ["First Come First Serve", "Round Robin", "Shortest Job First", "None of these"],
        correctAnswer: "Shortest Job First",
        explanation:
          "If short jobs keep arriving, a long job can wait indefinitely. FCFS and Round Robin guarantee every process eventually runs.",
      },
      {
        topic: "Operating Systems",
        question: "Belady's anomaly (more frames → more page faults) can occur with which page replacement policy?",
        options: ["LRU", "Optimal", "FIFO", "None of these"],
        correctAnswer: "FIFO",
        explanation:
          "FIFO is not a stack algorithm, so increasing frames doesn't guarantee a subset relationship of resident pages. LRU and Optimal are stack algorithms and are immune.",
      },
      {
        topic: "DBMS",
        question: "In ACID properties, what does 'I' stand for?",
        options: ["Integrity", "Isolation", "Indexing", "Idempotence"],
        correctAnswer: "Isolation",
        explanation:
          "Isolation means concurrent transactions don't see each other's intermediate states — the result is as if they ran one after another.",
      },
      {
        topic: "DBMS",
        question: "Which normal form eliminates transitive dependencies?",
        options: ["1NF", "2NF", "3NF", "BCNF only"],
        correctAnswer: "3NF",
        explanation:
          "1NF: atomic values. 2NF: no partial dependency on part of a composite key. 3NF: no non-key attribute depends on another non-key attribute (transitive dependency).",
      },
      {
        topic: "DBMS",
        question: "Can a PRIMARY KEY column contain NULL values?",
        options: [
          "Yes, any number of NULLs",
          "Yes, but only one NULL",
          "No, it must be unique and NOT NULL",
          "Only in composite keys",
        ],
        correctAnswer: "No, it must be unique and NOT NULL",
        explanation:
          "A primary key uniquely identifies each row, so NULL (an unknown value) is never allowed in any of its columns.",
      },
      {
        topic: "Computer Networks",
        question: "Which OSI layer is responsible for routing packets between networks?",
        options: ["Data Link", "Network", "Transport", "Session"],
        correctAnswer: "Network",
        explanation:
          "Layer 3 (Network) handles logical addressing (IP) and routing. Data Link handles frames on one link; Transport handles end-to-end delivery.",
      },
      {
        topic: "Computer Networks",
        question: "Which transport protocol is connectionless?",
        options: ["TCP", "UDP", "Both", "Neither"],
        correctAnswer: "UDP",
        explanation:
          "UDP sends datagrams without a handshake, ordering or retransmission. TCP establishes a connection with a three-way handshake.",
      },
      {
        topic: "Computer Networks",
        question: "What is the default port for HTTPS?",
        options: ["80", "21", "443", "8080"],
        correctAnswer: "443",
        explanation: "HTTP uses 80 and HTTPS uses 443. 21 is FTP and 8080 is a common alternate HTTP port.",
      },
      {
        topic: "Computer Networks",
        question: "Which protocol maps an IP address to a MAC address on a local network?",
        options: ["DNS", "DHCP", "ARP", "ICMP"],
        correctAnswer: "ARP",
        explanation:
          "ARP broadcasts 'who has this IP?' and the owner replies with its MAC. DNS maps names to IPs; DHCP assigns IPs.",
      },
    ],
  },
  {
    title: "Java & Spring Boot Fundamentals",
    description: "Core Java, OOP, collections and Spring — the backend fresher round.",
    track: "Java / Spring",
    difficulty: "MEDIUM",
    questions: [
      {
        topic: "OOP",
        question: "Which keyword prevents a class from being subclassed in Java?",
        options: ["static", "final", "abstract", "private"],
        correctAnswer: "final",
        explanation:
          "A final class cannot be extended (e.g. String). final on a method prevents overriding; on a variable it prevents reassignment.",
      },
      {
        topic: "Java Basics",
        question: "Which of these is NOT a primitive type in Java?",
        options: ["int", "boolean", "char", "String"],
        correctAnswer: "String",
        explanation: "String is a class (reference type). The eight primitives are byte, short, int, long, float, double, char, boolean.",
      },
      {
        topic: "Java Basics",
        question: "For two String objects created with `new`, what does `==` compare?",
        options: ["Their character contents", "Their lengths", "Their references (memory addresses)", "Their hash codes"],
        correctAnswer: "Their references (memory addresses)",
        explanation:
          "== on objects compares references. Use .equals() to compare contents.",
      },
      {
        topic: "Java Basics",
        question: "Which of the following is a checked exception?",
        options: ["NullPointerException", "ArrayIndexOutOfBoundsException", "IOException", "ArithmeticException"],
        correctAnswer: "IOException",
        explanation:
          "Checked exceptions must be caught or declared (throws). IOException is checked; the other three are unchecked RuntimeExceptions.",
      },
      {
        topic: "Collections",
        question: "Does HashMap allow a null key?",
        options: ["No", "Yes, exactly one null key", "Yes, unlimited null keys", "Only in Java 8+"],
        correctAnswer: "Yes, exactly one null key",
        explanation:
          "HashMap permits one null key and many null values. Hashtable and ConcurrentHashMap do not allow null keys.",
      },
      {
        topic: "Collections",
        question: "Random access by index (get(i)) is O(1) on which collection?",
        options: ["LinkedList", "ArrayList", "HashSet", "TreeSet"],
        correctAnswer: "ArrayList",
        explanation:
          "ArrayList is backed by an array, so index access is constant time. LinkedList must walk nodes, which is O(n).",
      },
      {
        topic: "OOP",
        question: "Since Java 8, which statement about interfaces is true?",
        options: [
          "They cannot contain any method bodies",
          "They can have default methods with bodies",
          "They can be instantiated directly",
          "They can have constructors",
        ],
        correctAnswer: "They can have default methods with bodies",
        explanation:
          "Java 8 added default and static methods to interfaces. Interfaces still cannot be instantiated and have no constructors.",
      },
      {
        topic: "Spring",
        question: "Which annotation marks a class as a REST controller in Spring Boot?",
        options: ["@Service", "@Repository", "@RestController", "@Component only"],
        correctAnswer: "@RestController",
        explanation:
          "@RestController = @Controller + @ResponseBody: return values are written straight to the HTTP response body (usually JSON).",
      },
      {
        topic: "Spring",
        question: "What is the default embedded web server in Spring Boot's web starter?",
        options: ["Jetty", "Undertow", "Tomcat", "Netty"],
        correctAnswer: "Tomcat",
        explanation: "spring-boot-starter-web bundles Tomcat. Jetty/Undertow need the Tomcat starter excluded; Netty is used by WebFlux.",
      },
      {
        topic: "Spring",
        question: "What does Dependency Injection in Spring mean?",
        options: [
          "Classes create their own dependencies with new",
          "The IoC container supplies a class's dependencies from outside",
          "Dependencies are downloaded at runtime from Maven",
          "Dependencies are injected only through static fields",
        ],
        correctAnswer: "The IoC container supplies a class's dependencies from outside",
        explanation:
          "Instead of a class constructing collaborators, Spring's container creates beans and injects them (constructor, setter or field), which makes code loosely coupled and testable.",
      },
    ],
  },
  {
    title: "JavaScript & React Essentials",
    description: "Event loop, coercion, hooks and rendering — frontend OA favourites.",
    track: "JavaScript / React",
    difficulty: "MEDIUM",
    questions: [
      {
        topic: "JavaScript",
        question: "What does `typeof null` return?",
        options: ["'null'", "'undefined'", "'object'", "'number'"],
        correctAnswer: "'object'",
        explanation: "A historical quirk of the language: null is reported as 'object'.",
      },
      {
        topic: "JavaScript",
        question: "What is the result of `[] + []` in JavaScript?",
        options: ["[]", "0", "'' (an empty string)", "NaN"],
        correctAnswer: "'' (an empty string)",
        explanation:
          "Both arrays are converted to primitives via toString(), giving '' and ''. '' + '' is ''.",
      },
      {
        topic: "JavaScript",
        question: "In `setTimeout(() => log('A'), 0); Promise.resolve().then(() => log('B'));` what logs first?",
        options: ["A", "B", "They log simultaneously", "It is random"],
        correctAnswer: "B",
        explanation:
          "Promise callbacks are microtasks, which run before the next macrotask (setTimeout) once the current stack clears.",
      },
      {
        topic: "JavaScript",
        question: "Can you call push() on an array declared with const?",
        options: ["No, const arrays are frozen", "Yes, const prevents reassignment, not mutation", "Only in strict mode", "Only if it is empty"],
        correctAnswer: "Yes, const prevents reassignment, not mutation",
        explanation:
          "const binds the variable to the same array reference. The array's contents can still change; only `arr = [...]` is forbidden.",
      },
      {
        topic: "JavaScript",
        question: "What does Array.prototype.map() return?",
        options: ["The same array, mutated", "A new array of transformed elements", "A single accumulated value", "undefined"],
        correctAnswer: "A new array of transformed elements",
        explanation: "map() is non-mutating and always returns a new array of the same length.",
      },
      {
        topic: "React",
        question: "Which hook is used to run side effects such as data fetching after render?",
        options: ["useMemo", "useEffect", "useRef", "useReducer"],
        correctAnswer: "useEffect",
        explanation: "useEffect runs after render and lets you synchronize with external systems; its dependency array controls when it re-runs.",
      },
      {
        topic: "React",
        question: "What is the purpose of the `key` prop when rendering lists?",
        options: [
          "To style list items",
          "To let React identify which items changed, were added or removed",
          "To encrypt item data",
          "To make items focusable",
        ],
        correctAnswer: "To let React identify which items changed, were added or removed",
        explanation:
          "Stable keys let React's reconciliation match elements across renders instead of re-mounting them. Avoid array indices when items can reorder.",
      },
      {
        topic: "React",
        question: "After calling setCount(count + 1), what is `count` in the same render's code?",
        options: ["Already updated", "Still the old value", "undefined", "NaN"],
        correctAnswer: "Still the old value",
        explanation:
          "State is a snapshot per render. The update schedules a re-render, where count will have the new value.",
      },
      {
        topic: "React",
        question: "Props passed to a React component are:",
        options: ["Mutable by the child", "Read-only inside the child", "Always strings", "Stored in the DOM"],
        correctAnswer: "Read-only inside the child",
        explanation: "Data flows down. A child must not modify its props; to change data, call a function the parent passed down.",
      },
      {
        topic: "React",
        question: "What does useMemo do?",
        options: [
          "Caches a computed value between renders until its dependencies change",
          "Stores state that triggers re-renders",
          "Runs code after every render",
          "Creates a mutable ref",
        ],
        correctAnswer: "Caches a computed value between renders until its dependencies change",
        explanation:
          "useMemo skips recomputation when dependencies are unchanged. It is a performance hint, not a semantic guarantee.",
      },
    ],
  },
  {
    title: "SQL & Quantitative Aptitude",
    description: "Queries, joins and the aptitude staples from campus placement tests.",
    track: "SQL & Aptitude",
    difficulty: "MEDIUM",
    questions: [
      {
        topic: "SQL",
        question: "Which clause filters groups produced by GROUP BY?",
        options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"],
        correctAnswer: "HAVING",
        explanation:
          "WHERE filters rows before grouping; HAVING filters groups after aggregation (e.g. HAVING COUNT(*) > 5).",
      },
      {
        topic: "SQL",
        question: "Which join returns all rows from the left table and matching rows from the right (NULL where none)?",
        options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
        correctAnswer: "LEFT JOIN",
        explanation: "LEFT (OUTER) JOIN keeps every left-table row; unmatched right columns come back as NULL.",
      },
      {
        topic: "SQL",
        question: "What is the difference between COUNT(*) and COUNT(column)?",
        options: [
          "No difference",
          "COUNT(column) ignores NULL values in that column",
          "COUNT(*) ignores NULL rows",
          "COUNT(column) counts duplicates twice",
        ],
        correctAnswer: "COUNT(column) ignores NULL values in that column",
        explanation: "COUNT(*) counts rows; COUNT(column) counts only rows where that column is not NULL.",
      },
      {
        topic: "SQL",
        question: "Which query returns the second highest salary from the emp table?",
        options: [
          "SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)",
          "SELECT MIN(salary) FROM emp",
          "SELECT salary FROM emp ORDER BY salary LIMIT 2",
          "SELECT MAX(salary) - 1 FROM emp",
        ],
        correctAnswer: "SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)",
        explanation:
          "The inner query finds the highest salary; the outer query takes the maximum of everything below it, which is the second highest.",
      },
      {
        topic: "SQL",
        question: "Which keyword removes duplicate rows from a SELECT result?",
        options: ["UNIQUE", "DISTINCT", "DIFFERENT", "REMOVE"],
        correctAnswer: "DISTINCT",
        explanation: "SELECT DISTINCT returns only unique rows of the selected columns.",
      },
      {
        topic: "Aptitude",
        question: "A 120 m long train passes a pole in 6 seconds. What is its speed?",
        options: ["20 km/h", "36 km/h", "72 km/h", "120 km/h"],
        correctAnswer: "72 km/h",
        explanation: "Speed = distance / time = 120 / 6 = 20 m/s. Multiply by 18/5 to convert to km/h: 20 × 3.6 = 72 km/h.",
      },
      {
        topic: "Aptitude",
        question: "If 20% of a number is 50, what is the number?",
        options: ["100", "200", "250", "300"],
        correctAnswer: "250",
        explanation: "0.20 × x = 50, so x = 50 / 0.20 = 250.",
      },
      {
        topic: "Aptitude",
        question: "What comes next in the series 2, 6, 12, 20, 30, ?",
        options: ["38", "40", "42", "44"],
        correctAnswer: "42",
        explanation: "The differences are 4, 6, 8, 10, so the next difference is 12: 30 + 12 = 42. (Each term is n × (n+1).)",
      },
      {
        topic: "Aptitude",
        question: "A can finish a job in 10 days and B in 15 days. Working together, how long do they take?",
        options: ["5 days", "6 days", "8 days", "12.5 days"],
        correctAnswer: "6 days",
        explanation: "Combined rate = 1/10 + 1/15 = 3/30 + 2/30 = 5/30 = 1/6 of the job per day, so 6 days.",
      },
      {
        topic: "Aptitude",
        question: "What is the simple interest on ₹5,000 at 8% per annum for 3 years?",
        options: ["₹1,000", "₹1,200", "₹1,500", "₹1,600"],
        correctAnswer: "₹1,200",
        explanation: "SI = P × R × T / 100 = 5000 × 8 × 3 / 100 = 1200.",
      },
    ],
  },
];

export async function seedQuizzes() {
  let created = 0;
  for (const quiz of QUIZZES) {
    // Idempotent by title so re-seeding never wipes users' attempt history.
    const [existing] = await db
      .select({ id: quizzes.id })
      .from(quizzes)
      .where(eq(quizzes.title, quiz.title))
      .limit(1);
    if (existing) continue;

    const [row] = await db
      .insert(quizzes)
      .values({
        title: quiz.title,
        description: quiz.description,
        track: quiz.track,
        difficulty: quiz.difficulty,
        durationMinutes: 20,
      })
      .returning({ id: quizzes.id });

    await db.insert(quizQuestions).values(quiz.questions.map((q) => ({ quizId: row.id, ...q })));
    created++;
  }
  console.log(`Seeded ${created} new quizzes (${QUIZZES.length - created} already existed)`);
}
