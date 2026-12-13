// Computer science questions carried over from the earlier quiz bank.
import type { Raw } from "./core";

export const LEGACY_CS: Record<string, Raw[]> = {
  "dsa": [
    {
      "text": "What is the time complexity of binary search on a sorted array of n elements?",
      "correct": "O(log n)",
      "wrong": [
        "O(n)",
        "O(n log n)",
        "O(1)"
      ],
      "explanation": "Each step halves the search range: n → n/2 → n/4 … → 1. That takes log₂(n) steps."
    },
    {
      "text": "What is the time complexity of: for (int i = 1; i < n; i *= 2) { work(); }",
      "correct": "O(log n)",
      "wrong": [
        "O(n)",
        "O(n²)",
        "O(√n)"
      ],
      "explanation": "i doubles each iteration (1, 2, 4, 8 …), so the loop runs about log₂(n) times."
    },
    {
      "text": "What is the worst-case time complexity of Quick Sort?",
      "correct": "O(n²)",
      "wrong": [
        "O(n log n)",
        "O(n)",
        "O(log n)"
      ],
      "explanation": "If the pivot is always the smallest or largest element (e.g. already-sorted input with a naive pivot), partitions are n-1 and 0, giving n + (n-1) + … = O(n²)."
    },
    {
      "text": "Which of these sorting algorithms is stable?",
      "correct": "Merge Sort",
      "wrong": [
        "Quick Sort",
        "Heap Sort",
        "Selection Sort"
      ],
      "explanation": "Merge sort preserves the relative order of equal elements when merging. The standard versions of quick, heap and selection sort do not."
    },
    {
      "text": "What is the time complexity of building a binary heap from n elements (bottom-up heapify)?",
      "correct": "O(n)",
      "wrong": [
        "O(n log n)",
        "O(log n)",
        "O(n²)"
      ],
      "explanation": "Most nodes are near the leaves and sift down very little. Summing the work over all levels gives a geometric series that totals O(n)."
    },
    {
      "text": "What is the average-case time for lookup in a hash table with a good hash function?",
      "correct": "O(1)",
      "wrong": [
        "O(log n)",
        "O(n)",
        "O(n log n)"
      ],
      "explanation": "A good hash spreads keys evenly, so each bucket holds O(1) entries on average. Worst case degrades to O(n) with heavy collisions."
    },
    {
      "text": "Which traversal of a Binary Search Tree visits the keys in sorted order?",
      "correct": "Inorder",
      "wrong": [
        "Preorder",
        "Postorder",
        "Level order"
      ],
      "explanation": "Inorder visits left subtree, node, right subtree. In a BST everything on the left is smaller and everything on the right is larger, so the visit order is ascending."
    },
    {
      "text": "What is the auxiliary space of a recursive DFS on a binary tree of height h?",
      "correct": "O(h)",
      "wrong": [
        "O(1)",
        "O(n²)",
        "O(2^h)"
      ],
      "explanation": "The recursion stack holds one frame per level on the current root-to-node path, which is at most h frames."
    },
    {
      "text": "Which data structure is used to implement Breadth-First Search?",
      "correct": "Queue",
      "wrong": [
        "Stack",
        "Priority queue",
        "Set only"
      ],
      "explanation": "BFS explores nodes level by level; a FIFO queue ensures nodes discovered earlier are expanded earlier."
    },
    {
      "text": "What are the time and space complexities of reversing a singly linked list iteratively?",
      "correct": "O(n) time, O(1) space",
      "wrong": [
        "O(n) time, O(n) space",
        "O(n²) time, O(1) space",
        "O(log n) time, O(1) space"
      ],
      "explanation": "One pass flips each node's next pointer using three pointers (prev, curr, next) — no extra data structure is needed."
    }
  ],
  "os": [
    {
      "text": "Which of the following is NOT one of the four necessary conditions for deadlock?",
      "correct": "Preemption",
      "wrong": [
        "Mutual exclusion",
        "Hold and wait",
        "Circular wait"
      ],
      "explanation": "The condition is NO preemption — resources cannot be forcibly taken away. Allowing preemption would break deadlock, so 'Preemption' is not a necessary condition."
    },
    {
      "text": "Which CPU scheduling algorithm can cause starvation of long processes?",
      "correct": "Shortest Job First",
      "wrong": [
        "First Come First Serve",
        "Round Robin",
        "None of these"
      ],
      "explanation": "If short jobs keep arriving, a long job can wait indefinitely. FCFS and Round Robin guarantee every process eventually runs."
    },
    {
      "text": "Belady's anomaly (more frames → more page faults) can occur with which page replacement policy?",
      "correct": "FIFO",
      "wrong": [
        "LRU",
        "Optimal",
        "None of these"
      ],
      "explanation": "FIFO is not a stack algorithm, so increasing frames doesn't guarantee a subset relationship of resident pages. LRU and Optimal are stack algorithms and are immune."
    }
  ],
  "dbms": [
    {
      "text": "In ACID properties, what does 'I' stand for?",
      "correct": "Isolation",
      "wrong": [
        "Integrity",
        "Indexing",
        "Idempotence"
      ],
      "explanation": "Isolation means concurrent transactions don't see each other's intermediate states — the result is as if they ran one after another."
    },
    {
      "text": "Which normal form eliminates transitive dependencies?",
      "correct": "3NF",
      "wrong": [
        "1NF",
        "2NF",
        "BCNF only"
      ],
      "explanation": "1NF: atomic values. 2NF: no partial dependency on part of a composite key. 3NF: no non-key attribute depends on another non-key attribute (transitive dependency)."
    },
    {
      "text": "Can a PRIMARY KEY column contain NULL values?",
      "correct": "No, it must be unique and NOT NULL",
      "wrong": [
        "Yes, any number of NULLs",
        "Yes, but only one NULL",
        "Only in composite keys"
      ],
      "explanation": "A primary key uniquely identifies each row, so NULL (an unknown value) is never allowed in any of its columns."
    }
  ],
  "networks": [
    {
      "text": "Which OSI layer is responsible for routing packets between networks?",
      "correct": "Network",
      "wrong": [
        "Data Link",
        "Transport",
        "Session"
      ],
      "explanation": "Layer 3 (Network) handles logical addressing (IP) and routing. Data Link handles frames on one link; Transport handles end-to-end delivery."
    },
    {
      "text": "Which transport protocol is connectionless?",
      "correct": "UDP",
      "wrong": [
        "TCP",
        "Both",
        "Neither"
      ],
      "explanation": "UDP sends datagrams without a handshake, ordering or retransmission. TCP establishes a connection with a three-way handshake."
    },
    {
      "text": "What is the default port for HTTPS?",
      "correct": "443",
      "wrong": [
        "80",
        "21",
        "8080"
      ],
      "explanation": "HTTP uses 80 and HTTPS uses 443. 21 is FTP and 8080 is a common alternate HTTP port."
    },
    {
      "text": "Which protocol maps an IP address to a MAC address on a local network?",
      "correct": "ARP",
      "wrong": [
        "DNS",
        "DHCP",
        "ICMP"
      ],
      "explanation": "ARP broadcasts 'who has this IP?' and the owner replies with its MAC. DNS maps names to IPs; DHCP assigns IPs."
    }
  ],
  "oop": [
    {
      "text": "Which keyword prevents a class from being subclassed in Java?",
      "correct": "final",
      "wrong": [
        "static",
        "abstract",
        "private"
      ],
      "explanation": "A final class cannot be extended (e.g. String). final on a method prevents overriding; on a variable it prevents reassignment."
    },
    {
      "text": "Since Java 8, which statement about interfaces is true?",
      "correct": "They can have default methods with bodies",
      "wrong": [
        "They cannot contain any method bodies",
        "They can be instantiated directly",
        "They can have constructors"
      ],
      "explanation": "Java 8 added default and static methods to interfaces. Interfaces still cannot be instantiated and have no constructors."
    }
  ],
  "java": [
    {
      "text": "Which of these is NOT a primitive type in Java?",
      "correct": "String",
      "wrong": [
        "int",
        "boolean",
        "char"
      ],
      "explanation": "String is a class (reference type). The eight primitives are byte, short, int, long, float, double, char, boolean."
    },
    {
      "text": "For two String objects created with `new`, what does `==` compare?",
      "correct": "Their references (memory addresses)",
      "wrong": [
        "Their character contents",
        "Their lengths",
        "Their hash codes"
      ],
      "explanation": "== on objects compares references. Use .equals() to compare contents."
    },
    {
      "text": "Which of the following is a checked exception?",
      "correct": "IOException",
      "wrong": [
        "NullPointerException",
        "ArrayIndexOutOfBoundsException",
        "ArithmeticException"
      ],
      "explanation": "Checked exceptions must be caught or declared (throws). IOException is checked; the other three are unchecked RuntimeExceptions."
    },
    {
      "text": "Does HashMap allow a null key?",
      "correct": "Yes, exactly one null key",
      "wrong": [
        "No",
        "Yes, unlimited null keys",
        "Only in Java 8+"
      ],
      "explanation": "HashMap permits one null key and many null values. Hashtable and ConcurrentHashMap do not allow null keys."
    },
    {
      "text": "Random access by index (get(i)) is O(1) on which collection?",
      "correct": "ArrayList",
      "wrong": [
        "LinkedList",
        "HashSet",
        "TreeSet"
      ],
      "explanation": "ArrayList is backed by an array, so index access is constant time. LinkedList must walk nodes, which is O(n)."
    },
    {
      "text": "Which annotation marks a class as a REST controller in Spring Boot?",
      "correct": "@RestController",
      "wrong": [
        "@Service",
        "@Repository",
        "@Component only"
      ],
      "explanation": "@RestController = @Controller + @ResponseBody: return values are written straight to the HTTP response body (usually JSON)."
    },
    {
      "text": "What is the default embedded web server in Spring Boot's web starter?",
      "correct": "Tomcat",
      "wrong": [
        "Jetty",
        "Undertow",
        "Netty"
      ],
      "explanation": "spring-boot-starter-web bundles Tomcat. Jetty/Undertow need the Tomcat starter excluded; Netty is used by WebFlux."
    },
    {
      "text": "What does Dependency Injection in Spring mean?",
      "correct": "The IoC container supplies a class's dependencies from outside",
      "wrong": [
        "Classes create their own dependencies with new",
        "Dependencies are downloaded at runtime from Maven",
        "Dependencies are injected only through static fields"
      ],
      "explanation": "Instead of a class constructing collaborators, Spring's container creates beans and injects them (constructor, setter or field), which makes code loosely coupled and testable."
    }
  ],
  "javascript": [
    {
      "text": "What does `typeof null` return?",
      "correct": "'object'",
      "wrong": [
        "'null'",
        "'undefined'",
        "'number'"
      ],
      "explanation": "A historical quirk of the language: null is reported as 'object'."
    },
    {
      "text": "What is the result of `[] + []` in JavaScript?",
      "correct": "'' (an empty string)",
      "wrong": [
        "[]",
        "0",
        "NaN"
      ],
      "explanation": "Both arrays are converted to primitives via toString(), giving '' and ''. '' + '' is ''."
    },
    {
      "text": "In `setTimeout(() => log('A'), 0); Promise.resolve().then(() => log('B'));` what logs first?",
      "correct": "B",
      "wrong": [
        "A",
        "They log simultaneously",
        "It is random"
      ],
      "explanation": "Promise callbacks are microtasks, which run before the next macrotask (setTimeout) once the current stack clears."
    },
    {
      "text": "Can you call push() on an array declared with const?",
      "correct": "Yes, const prevents reassignment, not mutation",
      "wrong": [
        "No, const arrays are frozen",
        "Only in strict mode",
        "Only if it is empty"
      ],
      "explanation": "const binds the variable to the same array reference. The array's contents can still change; only `arr = [...]` is forbidden."
    },
    {
      "text": "What does Array.prototype.map() return?",
      "correct": "A new array of transformed elements",
      "wrong": [
        "The same array, mutated",
        "A single accumulated value",
        "undefined"
      ],
      "explanation": "map() is non-mutating and always returns a new array of the same length."
    },
    {
      "text": "Which hook is used to run side effects such as data fetching after render?",
      "correct": "useEffect",
      "wrong": [
        "useMemo",
        "useRef",
        "useReducer"
      ],
      "explanation": "useEffect runs after render and lets you synchronize with external systems; its dependency array controls when it re-runs."
    },
    {
      "text": "What is the purpose of the `key` prop when rendering lists?",
      "correct": "To let React identify which items changed, were added or removed",
      "wrong": [
        "To style list items",
        "To encrypt item data",
        "To make items focusable"
      ],
      "explanation": "Stable keys let React's reconciliation match elements across renders instead of re-mounting them. Avoid array indices when items can reorder."
    },
    {
      "text": "After calling setCount(count + 1), what is `count` in the same render's code?",
      "correct": "Still the old value",
      "wrong": [
        "Already updated",
        "undefined",
        "NaN"
      ],
      "explanation": "State is a snapshot per render. The update schedules a re-render, where count will have the new value."
    },
    {
      "text": "Props passed to a React component are:",
      "correct": "Read-only inside the child",
      "wrong": [
        "Mutable by the child",
        "Always strings",
        "Stored in the DOM"
      ],
      "explanation": "Data flows down. A child must not modify its props; to change data, call a function the parent passed down."
    },
    {
      "text": "What does useMemo do?",
      "correct": "Caches a computed value between renders until its dependencies change",
      "wrong": [
        "Stores state that triggers re-renders",
        "Runs code after every render",
        "Creates a mutable ref"
      ],
      "explanation": "useMemo skips recomputation when dependencies are unchanged. It is a performance hint, not a semantic guarantee."
    }
  ],
  "sql": [
    {
      "text": "Which clause filters groups produced by GROUP BY?",
      "correct": "HAVING",
      "wrong": [
        "WHERE",
        "ORDER BY",
        "LIMIT"
      ],
      "explanation": "WHERE filters rows before grouping; HAVING filters groups after aggregation (e.g. HAVING COUNT(*) > 5)."
    },
    {
      "text": "Which join returns all rows from the left table and matching rows from the right (NULL where none)?",
      "correct": "LEFT JOIN",
      "wrong": [
        "INNER JOIN",
        "CROSS JOIN",
        "SELF JOIN"
      ],
      "explanation": "LEFT (OUTER) JOIN keeps every left-table row; unmatched right columns come back as NULL."
    },
    {
      "text": "What is the difference between COUNT(*) and COUNT(column)?",
      "correct": "COUNT(column) ignores NULL values in that column",
      "wrong": [
        "No difference",
        "COUNT(*) ignores NULL rows",
        "COUNT(column) counts duplicates twice"
      ],
      "explanation": "COUNT(*) counts rows; COUNT(column) counts only rows where that column is not NULL."
    },
    {
      "text": "Which query returns the second highest salary from the emp table?",
      "correct": "SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)",
      "wrong": [
        "SELECT MIN(salary) FROM emp",
        "SELECT salary FROM emp ORDER BY salary LIMIT 2",
        "SELECT MAX(salary) - 1 FROM emp"
      ],
      "explanation": "The inner query finds the highest salary; the outer query takes the maximum of everything below it, which is the second highest."
    },
    {
      "text": "Which keyword removes duplicate rows from a SELECT result?",
      "correct": "DISTINCT",
      "wrong": [
        "UNIQUE",
        "DIFFERENT",
        "REMOVE"
      ],
      "explanation": "SELECT DISTINCT returns only unique rows of the selected columns."
    }
  ]
};
