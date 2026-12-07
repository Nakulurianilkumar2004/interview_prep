import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { count, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { dsaProblems, dsaTestCases } from "@/lib/db/schema";

// Company tags are a curated, approximate placement-prep signal (companies
// known to ask the problem or its close variants) — not scraped data.
const COMPANY: Record<string, string> = {
  A: "Amazon", G: "Google", M: "Microsoft", F: "Meta", AD: "Adobe", FK: "Flipkart",
  T: "TCS", I: "Infosys", W: "Wipro", Z: "Zoho", GS: "Goldman Sachs", WM: "Walmart",
  O: "Oracle", U: "Uber", AC: "Accenture", C: "Cognizant", AP: "Apple", SW: "Swiggy",
};
const DIFF = { E: "EASY", M: "MEDIUM", H: "HARD" } as const;

// problem-slug | Title | difficulty | company codes
const SHEET: Record<string, string[]> = {
  "Arrays & Hashing": [
    "two-sum|Two Sum|E|A,G,M,AD,T",
    "contains-duplicate|Contains Duplicate|E|A,M,I",
    "valid-anagram|Valid Anagram|E|A,M,W",
    "group-anagrams|Group Anagrams|M|A,G,F,FK",
    "top-k-frequent-elements|Top K Frequent Elements|M|A,F,G",
    "product-of-array-except-self|Product of Array Except Self|M|A,M,F,AD",
    "longest-consecutive-sequence|Longest Consecutive Sequence|M|A,G,GS",
    "best-time-to-buy-and-sell-stock|Best Time to Buy and Sell Stock|E|A,G,M,GS",
    "maximum-subarray|Maximum Subarray|M|A,M,AD,I",
    "merge-intervals|Merge Intervals|M|A,G,F,M",
    "rotate-array|Rotate Array|M|A,M,T",
    "move-zeroes|Move Zeroes|E|A,F,AD",
    "majority-element|Majority Element|E|A,G,Z",
    "subarray-sum-equals-k|Subarray Sum Equals K|M|A,F,G,GS",
    "set-matrix-zeroes|Set Matrix Zeroes|M|A,M,AD",
    "spiral-matrix|Spiral Matrix|M|A,M,Z",
    "rotate-image|Rotate Image|M|A,M,AP",
    "missing-number|Missing Number|E|A,M,C",
    "find-the-duplicate-number|Find the Duplicate Number|M|A,G,M",
    "first-missing-positive|First Missing Positive|H|A,G,M",
    "sort-colors|Sort Colors|M|A,M,F",
    "next-permutation|Next Permutation|M|A,G,M",
  ],
  "Two Pointers": [
    "valid-palindrome|Valid Palindrome|E|A,F,M",
    "two-sum-ii-input-array-is-sorted|Two Sum II - Input Array Is Sorted|M|A,M",
    "3sum|3Sum|M|A,G,F,M",
    "container-with-most-water|Container With Most Water|M|A,G,F,GS",
    "trapping-rain-water|Trapping Rain Water|H|A,G,M,GS,FK",
    "remove-duplicates-from-sorted-array|Remove Duplicates from Sorted Array|E|A,M,I",
    "3sum-closest|3Sum Closest|M|A,M,F",
    "4sum|4Sum|M|A,G,M",
    "remove-element|Remove Element|E|A,M",
    "merge-sorted-array|Merge Sorted Array|E|A,F,M,AD",
    "reverse-string|Reverse String|E|A,AD,W",
    "squares-of-a-sorted-array|Squares of a Sorted Array|E|A,F",
    "backspace-string-compare|Backspace String Compare|E|G,M",
    "partition-labels|Partition Labels|M|A,G,AD",
  ],
  "Sliding Window": [
    "longest-substring-without-repeating-characters|Longest Substring Without Repeating Characters|M|A,G,M,F,FK",
    "longest-repeating-character-replacement|Longest Repeating Character Replacement|M|G,A",
    "minimum-window-substring|Minimum Window Substring|H|A,G,F,M,U",
    "permutation-in-string|Permutation in String|M|M,A",
    "sliding-window-maximum|Sliding Window Maximum|H|A,G,F,GS",
    "minimum-size-subarray-sum|Minimum Size Subarray Sum|M|A,F,M",
    "max-consecutive-ones-iii|Max Consecutive Ones III|M|A,F",
    "fruit-into-baskets|Fruit Into Baskets|M|A,G",
    "find-all-anagrams-in-a-string|Find All Anagrams in a String|M|A,M,AD",
    "maximum-average-subarray-i|Maximum Average Subarray I|E|A,G",
    "subarrays-with-k-different-integers|Subarrays with K Different Integers|H|A,G",
    "substring-with-concatenation-of-all-words|Substring with Concatenation of All Words|H|A,G",
  ],
  "Binary Search": [
    "binary-search|Binary Search|E|A,M,T",
    "search-insert-position|Search Insert Position|E|A,M",
    "search-in-rotated-sorted-array|Search in Rotated Sorted Array|M|A,G,M,F,FK",
    "find-minimum-in-rotated-sorted-array|Find Minimum in Rotated Sorted Array|M|A,M,F",
    "find-first-and-last-position-of-element-in-sorted-array|First and Last Position of Element in Sorted Array|M|A,F,G",
    "koko-eating-bananas|Koko Eating Bananas|M|A,G,F",
    "median-of-two-sorted-arrays|Median of Two Sorted Arrays|H|A,G,M,AP",
    "time-based-key-value-store|Time Based Key-Value Store|M|A,G,U",
    "search-a-2d-matrix|Search a 2D Matrix|M|A,M,AD",
    "sqrtx|Sqrt(x)|E|A,F,AP",
    "find-peak-element|Find Peak Element|M|A,F,G",
    "capacity-to-ship-packages-within-d-days|Capacity to Ship Packages Within D Days|M|A,G,FK",
    "split-array-largest-sum|Split Array Largest Sum|H|A,G,F",
    "single-element-in-a-sorted-array|Single Element in a Sorted Array|M|A,G",
  ],
  "Linked List": [
    "reverse-linked-list|Reverse Linked List|E|A,M,AD,T,I",
    "merge-two-sorted-lists|Merge Two Sorted Lists|E|A,M,AD,F",
    "linked-list-cycle|Linked List Cycle|E|A,M,Z,C",
    "linked-list-cycle-ii|Linked List Cycle II|M|A,M,G",
    "remove-nth-node-from-end-of-list|Remove Nth Node From End of List|M|A,F,M",
    "reorder-list|Reorder List|M|A,F,M",
    "add-two-numbers|Add Two Numbers|M|A,M,AD,FK",
    "copy-list-with-random-pointer|Copy List with Random Pointer|M|A,M,F",
    "lru-cache|LRU Cache|M|A,G,M,FK,U,SW",
    "merge-k-sorted-lists|Merge k Sorted Lists|H|A,G,F,M",
    "middle-of-the-linked-list|Middle of the Linked List|E|A,M,T",
    "palindrome-linked-list|Palindrome Linked List|E|A,M,AD",
    "intersection-of-two-linked-lists|Intersection of Two Linked Lists|E|A,M,Z",
  ],
  "Stacks & Queues": [
    "valid-parentheses|Valid Parentheses|E|A,G,M,F,T,I",
    "min-stack|Min Stack|M|A,G,M,AD",
    "evaluate-reverse-polish-notation|Evaluate Reverse Polish Notation|M|A,G",
    "daily-temperatures|Daily Temperatures|M|A,G,GS",
    "car-fleet|Car Fleet|M|G,A",
    "largest-rectangle-in-histogram|Largest Rectangle in Histogram|H|A,G,M,FK",
    "next-greater-element-i|Next Greater Element I|E|A,AD,Z",
    "implement-queue-using-stacks|Implement Queue using Stacks|E|A,M,W",
    "decode-string|Decode String|M|A,G,F",
    "asteroid-collision|Asteroid Collision|M|A,U",
  ],
  Trees: [
    "maximum-depth-of-binary-tree|Maximum Depth of Binary Tree|E|A,M,AD,T",
    "invert-binary-tree|Invert Binary Tree|E|A,G,AP",
    "same-tree|Same Tree|E|A,M",
    "subtree-of-another-tree|Subtree of Another Tree|E|A,F,M",
    "diameter-of-binary-tree|Diameter of Binary Tree|E|A,F,M",
    "balanced-binary-tree|Balanced Binary Tree|E|A,M,F",
    "binary-tree-level-order-traversal|Binary Tree Level Order Traversal|M|A,M,F,FK",
    "binary-tree-right-side-view|Binary Tree Right Side View|M|A,F,M",
    "lowest-common-ancestor-of-a-binary-tree|Lowest Common Ancestor of a Binary Tree|M|A,F,M,G",
    "lowest-common-ancestor-of-a-binary-search-tree|Lowest Common Ancestor of a BST|M|A,F,M",
    "validate-binary-search-tree|Validate Binary Search Tree|M|A,M,F,AD",
    "kth-smallest-element-in-a-bst|Kth Smallest Element in a BST|M|A,G,F",
    "construct-binary-tree-from-preorder-and-inorder-traversal|Construct Binary Tree from Preorder and Inorder|M|A,M,G",
    "binary-tree-maximum-path-sum|Binary Tree Maximum Path Sum|H|A,G,F,M",
    "serialize-and-deserialize-binary-tree|Serialize and Deserialize Binary Tree|H|A,F,M,G",
    "count-good-nodes-in-binary-tree|Count Good Nodes in Binary Tree|M|M,A",
    "path-sum|Path Sum|E|A,M,Z",
    "symmetric-tree|Symmetric Tree|E|A,M,AD",
    "binary-tree-zigzag-level-order-traversal|Binary Tree Zigzag Level Order Traversal|M|A,M,F",
    "flatten-binary-tree-to-linked-list|Flatten Binary Tree to Linked List|M|A,M,F",
    "binary-tree-inorder-traversal|Binary Tree Inorder Traversal|E|A,M,I",
    "path-sum-ii|Path Sum II|M|A,M",
  ],
  Graphs: [
    "number-of-islands|Number of Islands|M|A,G,M,F,FK,U",
    "clone-graph|Clone Graph|M|A,F,G",
    "max-area-of-island|Max Area of Island|M|A,G,F",
    "pacific-atlantic-water-flow|Pacific Atlantic Water Flow|M|A,G",
    "surrounded-regions|Surrounded Regions|M|A,G",
    "rotting-oranges|Rotting Oranges|M|A,M,FK,WM",
    "course-schedule|Course Schedule|M|A,G,M,F",
    "course-schedule-ii|Course Schedule II|M|A,G,M",
    "redundant-connection|Redundant Connection|M|A,G",
    "word-ladder|Word Ladder|H|A,G,F,M",
    "network-delay-time|Network Delay Time|M|A,G,U",
    "cheapest-flights-within-k-stops|Cheapest Flights Within K Stops|M|A,G,U",
    "is-graph-bipartite|Is Graph Bipartite?|M|A,G",
    "find-the-town-judge|Find the Town Judge|E|A,G",
    "number-of-provinces|Number of Provinces|M|A,G,M",
    "flood-fill|Flood Fill|E|A,G,AP",
    "accounts-merge|Accounts Merge|M|A,F,G",
    "min-cost-to-connect-all-points|Min Cost to Connect All Points|M|A,G",
  ],
  "Dynamic Programming": [
    "climbing-stairs|Climbing Stairs|E|A,G,M,AD,T,I",
    "house-robber|House Robber|M|A,G,M",
    "house-robber-ii|House Robber II|M|A,G,M",
    "longest-palindromic-substring|Longest Palindromic Substring|M|A,G,M,F,Z",
    "palindromic-substrings|Palindromic Substrings|M|A,F,M",
    "decode-ways|Decode Ways|M|A,F,G,M",
    "coin-change|Coin Change|M|A,G,M,GS,FK",
    "maximum-product-subarray|Maximum Product Subarray|M|A,G,M,AD",
    "word-break|Word Break|M|A,G,F,M,U",
    "longest-increasing-subsequence|Longest Increasing Subsequence|M|A,G,M,AP",
    "partition-equal-subset-sum|Partition Equal Subset Sum|M|A,F,G",
    "unique-paths|Unique Paths|M|A,G,M,GS",
    "longest-common-subsequence|Longest Common Subsequence|M|A,G,M,FK",
    "edit-distance|Edit Distance|M|A,G,M,GS",
    "coin-change-ii|Coin Change II|M|A,G,U",
    "target-sum|Target Sum|M|A,F,G",
    "interleaving-string|Interleaving String|M|A,G",
    "min-cost-climbing-stairs|Min Cost Climbing Stairs|E|A,AD",
    "best-time-to-buy-and-sell-stock-with-cooldown|Best Time to Buy and Sell Stock with Cooldown|M|A,G",
    "burst-balloons|Burst Balloons|H|A,G",
    "regular-expression-matching|Regular Expression Matching|H|A,G,F,U",
    "minimum-path-sum|Minimum Path Sum|M|A,G,M",
    "triangle|Triangle|M|A,G,AD",
    "jump-game|Jump Game|M|A,G,M,WM",
    "jump-game-ii|Jump Game II|M|A,G,M",
  ],
};

export async function seedDsaProblems() {
  const rows: (typeof dsaProblems.$inferInsert)[] = [];
  let order = 0;
  for (const [pattern, lines] of Object.entries(SHEET)) {
    for (const line of lines) {
      const [slug, title, diff, codes] = line.split("|");
      rows.push({
        title,
        slug,
        pattern,
        difficulty: DIFF[diff as keyof typeof DIFF],
        companies: codes.split(",").map((c) => COMPANY[c]),
        orderIndex: order++,
      });
    }
  }

  // Upsert so re-seeding refreshes metadata without touching user progress.
  await db
    .insert(dsaProblems)
    .values(rows)
    .onConflictDoUpdate({
      target: dsaProblems.slug,
      set: {
        title: sql`excluded.title`,
        pattern: sql`excluded.pattern`,
        difficulty: sql`excluded.difficulty`,
        companies: sql`excluded.companies`,
        orderIndex: sql`excluded.order_index`,
      },
    });
  console.log(`Seeded ${rows.length} DSA sheet problems`);
}

type JudgeProblem = {
  slug: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  pattern: string;
  description: string;
  constraints: string | null;
  inputFormat: string | null;
  outputFormat: string | null;
  starterCode: string | null;
  solutionExplanation: string | null;
  testCases: { input: string; expectedOutput: string; isHidden: boolean }[];
};

// The original in-platform problems (statements, starter code, test cases),
// solvable in the editor. Where a slug is already on the sheet the statement
// is attached to that entry; the rest are added after the sheet's 150.
async function importJudgeProblems(problems: JudgeProblem[], replaceTests: boolean) {

  const [{ value: existingCount }] = await db.select({ value: count() }).from(dsaProblems);
  let nextOrder = Number(existingCount);
  let attached = 0;
  let added = 0;
  let testCasesInserted = 0;

  for (const p of problems) {
    const statement = {
      description: p.description,
      constraints: p.constraints,
      inputFormat: p.inputFormat,
      outputFormat: p.outputFormat,
      starterCode: p.starterCode,
      solutionExplanation: p.solutionExplanation,
    };

    const [existing] = await db
      .select({ id: dsaProblems.id })
      .from(dsaProblems)
      .where(eq(dsaProblems.slug, p.slug))
      .limit(1);

    let problemId: string;
    if (existing) {
      await db.update(dsaProblems).set(statement).where(eq(dsaProblems.id, existing.id));
      problemId = existing.id;
      attached++;
    } else {
      const [created] = await db
        .insert(dsaProblems)
        .values({
          slug: p.slug,
          title: p.title,
          pattern: p.pattern,
          difficulty: p.difficulty,
          companies: [],
          orderIndex: nextOrder++,
          ...statement,
        })
        .returning({ id: dsaProblems.id });
      problemId = created.id;
      added++;
    }

    // Hand-imported problems load their tests once. Generated problems
    // (verified by scripts/build-problems.mjs) are deterministic, so their
    // tests are replaced on every seed — submissions only store pass counts,
    // never references to test case rows.
    if (replaceTests) await db.delete(dsaTestCases).where(eq(dsaTestCases.problemId, problemId));
    const [{ value: haveTests }] = await db
      .select({ value: count() })
      .from(dsaTestCases)
      .where(eq(dsaTestCases.problemId, problemId));
    if (Number(haveTests) === 0 && p.testCases.length > 0) {
      await db.insert(dsaTestCases).values(p.testCases.map((t) => ({ problemId, ...t })));
      testCasesInserted += p.testCases.length;
    }
  }

  console.log(
    `Judge problems: ${attached} attached to sheet entries, ${added} added, ${testCasesInserted} test cases loaded`,
  );
}

export async function seedJudgeProblems() {
  const dir = join(process.cwd(), "scripts", "data");

  // Every problem comes from scripts/build-problems.mjs: each expected output is
  // produced by a reference solution that an independent brute-force one agrees
  // with (batch-0 re-authors the original 79 statements the same way). Run
  // `node scripts/build-problems.mjs` to (re)generate the file.
  const extraFile = join(dir, "judge-problems-extra.json");
  if (existsSync(extraFile)) {
    const extra = JSON.parse(readFileSync(extraFile, "utf8")) as (Omit<JudgeProblem, "starterCode" | "solutionExplanation"> & {
      hint: string | null;
    })[];
    await importJudgeProblems(
      extra.map(({ hint, ...p }) => ({
        ...p,
        starterCode: STARTER_HEAD + (hint ? `${hint}\n` : ""),
        solutionExplanation: null,
      })),
      true,
    );
  }
}

const STARTER_HEAD =
  "// Read stdin, compute the answer, print it with console.log\n" +
  'const input = require("fs").readFileSync(0, "utf8").split("\\n");\n\n';
