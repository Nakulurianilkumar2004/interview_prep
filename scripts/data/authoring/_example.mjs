// TEMPLATE — copy the conventions below. This file is not a real batch.
//
// Rules every problem must follow:
//  * Programs read ALL of stdin and print the answer; there is no function signature.
//  * `solve` and `brute` are plain self-contained functions: they receive the whole
//    stdin as one string and RETURN the exact stdout text. No require(), no outer
//    variables, no helper functions defined outside (define helpers INSIDE the function).
//  * `brute` must use a genuinely different, simple approach (e.g. O(n^2) / exhaustive).
//  * The answer must be UNIQUE and canonical. If several answers are valid (order of
//    results, which pair, etc.) the statement must define one canonical form (e.g.
//    "print the triplets sorted ascending, one per line") and solve/brute must produce it.
//  * Print integers, booleans as `true`/`false`, strings as-is. Never print floats.
//  * `inputs`: 6–10 strings. The first two are shown to students as examples (make them
//    small and illustrative); the rest are hidden: include edge cases (empty-ish, single
//    element, duplicates, negatives, all-equal), a typical case, and one larger case
//    generated in code (keep each input under 20,000 characters).

export default [
  {
    slug: "example-two-sum-count",
    description:
      "Given an array of integers and a target, count the pairs of positions (i, j) with i < j whose values add up to the target.",
    inputFormat: "Line 1: space-separated integers (the array). Line 2: the integer target.",
    outputFormat: "A single integer: the number of such pairs.",
    constraints: "1 <= n <= 2000, -10^6 <= values <= 10^6",
    hint: "// input[0] is the array line, input[1] is the target",

    solve: function solve(input) {
      const [a, t] = input.split("\n");
      const arr = a.trim().split(/\s+/).map(Number);
      const target = Number(t);
      const seen = new Map();
      let count = 0;
      for (const x of arr) {
        count += seen.get(target - x) || 0;
        seen.set(x, (seen.get(x) || 0) + 1);
      }
      return String(count);
    },

    brute: function brute(input) {
      const [a, t] = input.split("\n");
      const arr = a.trim().split(/\s+/).map(Number);
      const target = Number(t);
      let count = 0;
      for (let i = 0; i < arr.length; i++)
        for (let j = i + 1; j < arr.length; j++) if (arr[i] + arr[j] === target) count++;
      return String(count);
    },

    inputs: [
      "1 2 3 4 3\n6",
      "2 2 2 2\n4",
      "5\n5",
      "-1 -2 3 4 -3\n1",
      "0 0 0\n0",
      "1 5 7 -1 5\n6",
      Array.from({ length: 1500 }, (_, i) => ((i * 7919) % 201) - 100).join(" ") + "\n10",
    ],
  },
];
