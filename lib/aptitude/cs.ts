// Computer science questions for written tests and technical rounds.
import { fromLines, type Raw, type Topic } from "./core";
import { LEGACY_CS } from "./cs-legacy";

const OOP = fromLines([
  "Which OOP idea means hiding data behind methods?~Encapsulation~Inheritance~Polymorphism~Recursion~Encapsulation keeps fields private and exposes methods.",
  "Method overloading is resolved at~compile time~run time~link time~load time~The compiler picks the method from the argument types.",
  "Method overriding is an example of~run-time polymorphism~compile-time polymorphism~encapsulation~data hiding~The object's actual type decides which method runs.",
  "An abstract class~cannot be instantiated directly~must have only abstract methods~cannot have fields~cannot be inherited~It may have both abstract and concrete methods.",
  "Which relationship does “has-a” describe?~Composition~Inheritance~Overloading~Abstraction~A car has an engine.",
  "A constructor~has the same name as the class and no return type~must return void~can only be private~is inherited like a method~That is how constructors are declared in Java and C++.",
  "Which access modifier gives the narrowest visibility in Java?~private~protected~public~default~Private members are visible only inside the class.",
  "The diamond problem arises from~multiple inheritance~single inheritance~interfaces without methods~private constructors~Two parents may provide the same member.",
]);

const DBMS = fromLines([
  "A foreign key is used to~link a row to a row in another table~speed up every query~encrypt a column~remove duplicates~It enforces referential integrity.",
  "Which command removes all rows but keeps the table structure, and is usually fastest?~TRUNCATE~DROP~DELETE with WHERE~ALTER~TRUNCATE empties the table without dropping it.",
  "2NF requires 1NF and~no partial dependency on part of a composite key~no transitive dependency~no foreign keys~only one candidate key~Partial dependencies are removed in 2NF.",
  "An index mainly improves~the speed of reads~the speed of inserts~data security~normalisation~Writes become slightly slower because the index must be updated.",
  "Which property means a transaction happens fully or not at all?~Atomicity~Consistency~Isolation~Durability~Atomicity is “all or nothing”.",
  "A view is~a stored query that behaves like a table~a physical copy of a table~a type of index~a backup~It usually stores no data of its own.",
  "Which join returns only matching rows from both tables?~INNER JOIN~LEFT JOIN~FULL OUTER JOIN~CROSS JOIN~Non-matching rows are dropped.",
  "A candidate key is~a minimal set of columns that identifies a row~any column with an index~the same as a foreign key~a column that allows duplicates~One candidate key is chosen as the primary key.",
  "A “dirty read” means reading~data another transaction has not committed~data from a backup~an empty table~data twice~Stronger isolation levels prevent it.",
]);

const SQL = fromLines([
  "Which clause filters rows before grouping?~WHERE~HAVING~ORDER BY~LIMIT~WHERE applies to rows; HAVING applies to groups.",
  "What does COUNT(DISTINCT city) return?~The number of different non-null cities~The number of rows~The number of null cities~The longest city name~DISTINCT removes duplicates first.",
  "Which operator matches a pattern?~LIKE~IN~BETWEEN~EXISTS~For example, name LIKE 'A%'.",
  "How do you check for a missing value?~column IS NULL~column = NULL~column == NULL~NULL(column)~Comparing with = NULL is never true.",
  "Which function gives each row a position, leaving gaps after ties?~RANK()~DENSE_RANK()~ROW_NUMBER()~COUNT()~DENSE_RANK leaves no gaps; ROW_NUMBER never ties.",
  "UNION differs from UNION ALL because UNION~removes duplicate rows~keeps duplicates~joins on keys~sorts in descending order~UNION ALL keeps every row.",
  "Which statement changes existing rows?~UPDATE~ALTER~INSERT~CREATE~ALTER changes the table's structure.",
]);

const OS = fromLines([
  "A thread differs from a process because threads of one process~share the same memory space~each have separate memory~cannot run at the same time~have no stack~Each thread still has its own stack and registers.",
  "Thrashing happens when~the system spends most time swapping pages~the CPU overheats~a disk is full~two processes exit together~There is too little memory for the active pages.",
  "A semaphore is used for~synchronising access to shared resources~compiling code~allocating disk blocks~converting addresses~It controls how many may enter a critical section.",
  "Virtual memory lets a program~use more address space than physical RAM~run without a CPU~avoid using the disk~skip system calls~Pages not in RAM live on disk.",
  "Which scheduling algorithm gives each process a fixed time slice?~Round Robin~FCFS~Shortest Job First~Priority without preemption~The slice is called the quantum.",
  "A deadlock is~processes waiting on each other forever~a process using all CPU~a full memory~a crashed kernel~Each holds a resource another needs.",
  "Context switching is~saving one process state and loading another~moving files between disks~restarting the system~compiling at run time~It has a small overhead.",
  "Paging mainly removes which problem?~External fragmentation~Internal fragmentation~Deadlock~Starvation~Fixed-size frames can be placed anywhere.",
]);

const NETWORKS = fromLines([
  "Which device forwards packets between different networks?~Router~Hub~Repeater~Switch at layer 2 only~Routers work with IP addresses.",
  "DNS translates~domain names into IP addresses~IP addresses into passwords~files into packets~MAC addresses into ports~It is the internet's directory.",
  "TCP sets up a connection using a~three-way handshake~two-way handshake~broadcast~token ring~SYN, SYN-ACK, ACK.",
  "Which HTTP status code means “not found”?~404~200~301~500~500 means a server error.",
  "An IPv4 address has how many bits?~32~16~64~128~IPv6 uses 128 bits.",
  "Which protocol is used to send email between servers?~SMTP~POP3~FTP~DHCP~POP3 and IMAP are used to fetch mail.",
  "DHCP is responsible for~assigning IP addresses automatically~encrypting traffic~routing between continents~resolving names~A device asks for an address when it joins.",
  "HTTPS adds what to HTTP?~Encryption using TLS~A new URL format~Compression only~Faster routing~TLS protects data in transit.",
]);

const DSA = fromLines([
  "Which structure follows last in, first out?~Stack~Queue~Linked list~Heap~The last item pushed is popped first.",
  "What is the worst-case search time in an unbalanced binary search tree?~O(n)~O(log n)~O(1)~O(n log n)~It can become a straight chain.",
  "Which algorithm finds shortest paths with non-negative edge weights?~Dijkstra~Kruskal~DFS~Binary search~Kruskal builds a spanning tree.",
  "Dynamic programming helps when a problem has~overlapping subproblems and optimal substructure~no repeated work~only sorted input~random choices~Results are stored and reused.",
  "What is the time complexity of merge sort?~O(n log n)~O(n²)~O(n)~O(log n)~It divides in halves and merges in linear time.",
  "Which structure gives the smallest element fastest?~Min-heap~Stack~Hash table~Queue~The minimum is at the root.",
]);

const C_OUTPUT = fromLines([
  "What does this C code print?\nint x = 5;\nprintf(\"%d\", x++);\nprintf(\" %d\", x);~5 6~6 6~5 5~6 7~x++ gives the old value, then increases x.",
  "What does this C code print?\nint a = 7, b = 2;\nprintf(\"%d\", a / b);~3~3.5~4~2~Both are integers, so the fraction is dropped.",
  "What does this C code print?\nprintf(\"%d\", 10 % 3);~1~3~0~10~The remainder of 10 ÷ 3 is 1.",
  "What does this C code print?\nint i, s = 0;\nfor (i = 1; i <= 4; i++) s += i;\nprintf(\"%d\", s);~10~4~6~15~1 + 2 + 3 + 4 = 10.",
  "What does this C code print?\nint a[] = {10, 20, 30};\nint *p = a;\nprintf(\"%d\", *(p + 2));~30~10~20~12~p + 2 points to the third element.",
  "What does this C code print?\nchar s[] = \"hello\";\nprintf(\"%d\", (int)sizeof(s));~6~5~4~8~The array holds 5 letters and the terminating zero.",
  "What does this C code print?\nint x = 0;\nif (x = 5) printf(\"yes\"); else printf(\"no\");~yes~no~Nothing~Compile error~x = 5 assigns 5, which is true.",
  "What does this C code print?\nvoid f(int n) { n = 100; }\nint main() { int n = 1; f(n); printf(\"%d\", n); }~1~100~0~101~C passes the value, so the original is unchanged.",
  "What does this C code print?\nint i = 0;\nwhile (i < 10) { if (i == 3) break; i++; }\nprintf(\"%d\", i);~3~10~4~2~The loop stops when i is 3.",
  "What does this C code print?\nint f(int n) { return n <= 1 ? 1 : n * f(n - 1); }\nint main() { printf(\"%d\", f(4)); }~24~10~4~120~4 × 3 × 2 × 1 = 24.",
  "What does this C code print?\nint x = 2;\nswitch (x) { case 2: printf(\"B\"); case 3: printf(\"C\"); break; default: printf(\"D\"); }~BC~B~C~BCD~Without break, execution falls into the next case.",
  "What does this C code print?\nstatic int count() { static int c = 0; return ++c; }\nint main() { count(); count(); printf(\"%d\", count()); }~3~1~0~2~A static local keeps its value between calls.",
]);

const PSEUDOCODE = fromLines([
  "What is printed?\ns = 0\nfor i = 1 to 5\n  if i is even: s = s + i\nprint s~6~9~15~4~Only 2 and 4 are added.",
  "What is printed?\nn = 1234, r = 0\nwhile n > 0\n  r = r * 10 + n mod 10\n  n = n div 10\nprint r~4321~1234~10~432~The loop reverses the digits.",
  "What is printed?\nn = 472, s = 0\nwhile n > 0\n  s = s + n mod 10\n  n = n div 10\nprint s~13~472~12~56~4 + 7 + 2 = 13.",
  "What is printed?\nx = 10, y = 3\nwhile x >= y\n  x = x - y\nprint x~1~3~0~7~This finds 10 mod 3.",
  "What is printed?\na = 5, b = 8\na = a + b\nb = a - b\na = a - b\nprint a, b~8 5~5 8~13 5~3 5~The three steps swap the values.",
  "What is printed?\nc = 0\nfor i = 1 to 3\n  for j = 1 to i\n    c = c + 1\nprint c~6~9~3~5~The inner loop runs 1 + 2 + 3 times.",
  "What is printed?\nfunction f(n)\n  if n == 0: return 0\n  return n + f(n - 2)\nprint f(8)~20~36~16~8~8 + 6 + 4 + 2 = 20.",
  "What is printed?\narr = [3, 9, 2, 7]\nm = arr[0]\nfor v in arr\n  if v > m: m = v\nprint m~9~3~7~21~It finds the largest value.",
  "What is printed?\ni = 1\nwhile i < 100\n  i = i * 3\nprint i~243~99~81~100~1, 3, 9, 27, 81, 243.",
  "What is printed?\nx = 0\nfor i = 10 down to 1 step 3\n  x = x + i\nprint x~22~55~18~21~i takes 10, 7, 4, 1.",
]);

const JAVA = fromLines([
  "Which keyword is used to inherit a class in Java?~extends~implements~inherits~super~“implements” is for interfaces.",
  "What is the default value of an int field in Java?~0~null~1~undefined~Local variables, unlike fields, have no default.",
  "Which collection does not allow duplicate elements?~HashSet~ArrayList~LinkedList~Vector~A set holds unique values.",
  "Java strings are~immutable~mutable~primitive~stored only on the stack~Changing a string creates a new one.",
  "The finally block~runs whether or not an exception is thrown~runs only on errors~runs only on success~replaces catch~It is used for clean-up.",
  "Which part of Java runs bytecode?~JVM~JDK compiler~Javadoc~JAR~The compiler produces bytecode; the JVM executes it.",
]);

const JAVASCRIPT = fromLines([
  "Which keyword declares a block-scoped variable that can be reassigned?~let~var~const~static~var is function-scoped; const cannot be reassigned.",
  "What does === compare?~Value and type~Value only~References only for numbers~Type only~== converts types first.",
  "A closure is~a function that remembers variables from where it was defined~a way to end a loop~a private class~an error handler~The inner function keeps access to the outer scope.",
  "What does await do?~Pauses the async function until the promise settles~Blocks the whole browser~Creates a new thread~Cancels a promise~Other code keeps running meanwhile.",
]);

const topic = (id: string, name: string, items: Raw[], notes: string[]): Topic => ({
  id,
  name,
  section: "cs",
  items: [...items, ...(LEGACY_CS[id] ?? [])],
  notes,
});

export const CS_TOPICS: Topic[] = [
  topic("oop", "Object-oriented programming", OOP, ["Four pillars: encapsulation, abstraction, inheritance, polymorphism.", "Overloading is decided at compile time, overriding at run time."]),
  topic("dbms", "DBMS", DBMS, ["ACID: atomicity, consistency, isolation, durability.", "1NF atomic values, 2NF no partial dependency, 3NF no transitive dependency."]),
  topic("sql", "SQL", SQL, ["WHERE filters rows; HAVING filters groups.", "Use IS NULL, never = NULL."]),
  topic("os", "Operating systems", OS, ["Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait.", "Threads share memory; processes do not."]),
  topic("networks", "Computer networks", NETWORKS, ["OSI: Physical, Data link, Network, Transport, Session, Presentation, Application.", "TCP is reliable and connection-based; UDP is not."]),
  topic("dsa", "Data structures and algorithms", DSA, ["Know the time cost of each operation, not just the name.", "Binary search and balanced trees are O(log n)."]),
  topic("coutput", "C output prediction", C_OUTPUT, ["Trace line by line and write down each variable.", "Watch post-increment, integer division and missing break."]),
  topic("pseudo", "Pseudocode", PSEUDOCODE, ["Make a small table of the variables for each loop pass."]),
  topic("java", "Java", JAVA, ["Strings are immutable; compare them with equals()."]),
  topic("javascript", "JavaScript and React", JAVASCRIPT, ["Know closures, the event loop, and state in React."]),
];
