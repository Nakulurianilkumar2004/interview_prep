export default [
  {
    slug: "contains-duplicate",
    description: "Given an array of integers, decide whether any value appears at least twice in it.",
    inputFormat: "One line: space-separated integers.",
    outputFormat: "true if some value appears at least twice, otherwise false.",
    constraints: "1 <= n <= 100000, -10^9 <= values <= 10^9",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      return new Set(a).size !== a.length ? "true" : "false";
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] === a[j]) return "true";
      return "false";
    },
    inputs: [
      "1 2 3 1",
      "1 2 3 4",
      "7",
      "5 5",
      "-1 -2 -3 -1",
      "1000000000 -1000000000",
      Array.from({ length: 1500 }, (_, i) => i * 3).join(" "),
      Array.from({ length: 1500 }, (_, i) => (i === 1499 ? 0 : i * 3)).join(" "),
    ],
  },
  {
    slug: "valid-anagram",
    description:
      "Given two lowercase strings s and t, decide whether t is an anagram of s, meaning t uses exactly the same letters as s with the same counts, only possibly in a different order.",
    inputFormat: "Two lines: s, then t.",
    outputFormat: "true if t is an anagram of s, otherwise false.",
    constraints: "1 <= |s|, |t| <= 50000, lowercase letters only",
    hint: "// input[0] is s, input[1] is t",
    solve: function solve(input) {
      const [s, t] = input.split("\n");
      if (s.length !== t.length) return "false";
      const count = new Array(26).fill(0);
      for (let i = 0; i < s.length; i++) {
        count[s.charCodeAt(i) - 97]++;
        count[t.charCodeAt(i) - 97]--;
      }
      return count.every((c) => c === 0) ? "true" : "false";
    },
    brute: function brute(input) {
      const [s, t] = input.split("\n");
      return [...s].sort().join("") === [...t].sort().join("") ? "true" : "false";
    },
    inputs: [
      "anagram\nnagaram",
      "rat\ncar",
      "a\na",
      "a\nb",
      "ab\na",
      "listen\nsilent",
      "aacc\nccac",
      "abcdefghij".repeat(200) + "\n" + "jihgfedcba".repeat(200),
      "abcdefghij".repeat(200) + "\n" + "jihgfedcba".repeat(199) + "jihgfedcbb",
    ],
  },
  {
    slug: "group-anagrams",
    description:
      "Given a list of lowercase words, group together the words that are anagrams of each other. Print each group on its own line with its words sorted alphabetically, and print the groups in alphabetical order of their first word. Repeated words stay in the group once per occurrence.",
    inputFormat: "One line: words separated by single spaces.",
    outputFormat: "One line per group: its words, sorted alphabetically, separated by single spaces. Groups are ordered by their first word.",
    constraints: "1 <= number of words <= 5000, each word has 1 to 20 lowercase letters",
    hint: "// input[0] holds the words",
    solve: function solve(input) {
      const words = input.split("\n")[0].trim().split(/\s+/);
      const groups = new Map();
      for (const w of words) {
        const key = [...w].sort().join("");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(w);
      }
      const lines = [...groups.values()].map((g) => g.sort());
      lines.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
      return lines.map((g) => g.join(" ")).join("\n");
    },
    brute: function brute(input) {
      const words = input.split("\n")[0].trim().split(/\s+/);
      const sig = (w) => [...w].sort().join("");
      const used = new Array(words.length).fill(false);
      const out = [];
      for (let i = 0; i < words.length; i++) {
        if (used[i]) continue;
        const group = [];
        for (let j = i; j < words.length; j++) {
          if (!used[j] && sig(words[j]) === sig(words[i])) {
            used[j] = true;
            group.push(words[j]);
          }
        }
        out.push(group.sort());
      }
      out.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
      return out.map((g) => g.join(" ")).join("\n");
    },
    inputs: [
      "eat tea tan ate nat bat",
      "abc bca cab xyz zyx yxz",
      "a",
      "ab ba ab",
      "a b c",
      "listen silent enlist google gogole inlets banana",
      "aa a aaa aa",
      Array.from({ length: 600 }, (_, i) => String.fromCharCode(97 + (i % 5)) + String.fromCharCode(97 + ((i * 7) % 6)) + String.fromCharCode(97 + ((i * 3) % 4))).join(" "),
    ],
  },
  {
    slug: "product-of-array-except-self",
    description:
      "Given an array of integers, produce a new array of the same length in which each position holds the product of all the other elements (every element except the one at that position).",
    inputFormat: "One line: space-separated integers (at least two).",
    outputFormat: "One line: the resulting products, space-separated.",
    constraints: "2 <= n <= 100000; every answer has absolute value below 10^15",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = a.length;
      const out = new Array(n).fill(1);
      let prefix = 1;
      for (let i = 0; i < n; i++) {
        out[i] = prefix;
        prefix *= a[i];
      }
      let suffix = 1;
      for (let i = n - 1; i >= 0; i--) {
        out[i] *= suffix;
        suffix *= a[i];
      }
      return out.map((x) => (x === 0 ? 0 : x)).join(" ");
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const out = [];
      for (let i = 0; i < a.length; i++) {
        let p = 1;
        for (let j = 0; j < a.length; j++) if (j !== i) p *= a[j];
        out.push(p === 0 ? 0 : p);
      }
      return out.join(" ");
    },
    inputs: [
      "1 2 3 4",
      "-1 1 0 -3 3",
      "2 3",
      "0 0",
      "5 5 5",
      "1 1 1 1 1",
      "0 4 5",
      Array.from({ length: 1500 }, (_, i) => (i % 100 === 0 ? 2 : i % 2 ? 1 : -1)).join(" "),
    ],
  },
  {
    slug: "maximum-subarray",
    description:
      "Given an array of integers containing at least one element, find the contiguous non-empty subarray with the largest sum and output that sum.",
    inputFormat: "One line: space-separated integers.",
    outputFormat: "A single integer: the largest possible subarray sum.",
    constraints: "1 <= n <= 100000, -10^4 <= values <= 10^4",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let best = a[0];
      let cur = a[0];
      for (let i = 1; i < a.length; i++) {
        cur = Math.max(a[i], cur + a[i]);
        best = Math.max(best, cur);
      }
      return String(best);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let best = -Infinity;
      for (let i = 0; i < a.length; i++) {
        let sum = 0;
        for (let j = i; j < a.length; j++) {
          sum += a[j];
          if (sum > best) best = sum;
        }
      }
      return String(best);
    },
    inputs: [
      "-2 1 -3 4 -1 2 1 -5 4",
      "5 4 -1 7 8",
      "1",
      "-1",
      "-3 -2 -1",
      "0 0 0",
      "-5 10 -3 4 -20 6",
      Array.from({ length: 1500 }, (_, i) => ((i * 7919) % 41) - 20).join(" "),
    ],
  },
  {
    slug: "subarray-sum-equals-k",
    description:
      "Given an array of integers and a target k, count the contiguous non-empty subarrays whose elements add up to exactly k. Subarrays are distinguished by their positions, so equal-looking subarrays at different places count separately.",
    inputFormat: "Line 1: space-separated integers (the array). Line 2: the integer k.",
    outputFormat: "A single integer: the number of subarrays with sum k.",
    constraints: "1 <= n <= 20000, -1000 <= values <= 1000, -10^7 <= k <= 10^7",
    hint: "// input[0] is the array line, input[1] is k",
    solve: function solve(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const k = Number(kLine);
      const seen = new Map([[0, 1]]);
      let sum = 0;
      let count = 0;
      for (const x of a) {
        sum += x;
        count += seen.get(sum - k) || 0;
        seen.set(sum, (seen.get(sum) || 0) + 1);
      }
      return String(count);
    },
    brute: function brute(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const k = Number(kLine);
      let count = 0;
      for (let i = 0; i < a.length; i++) {
        let sum = 0;
        for (let j = i; j < a.length; j++) {
          sum += a[j];
          if (sum === k) count++;
        }
      }
      return String(count);
    },
    inputs: [
      "1 1 1\n2",
      "1 2 3\n3",
      "1\n0",
      "0 0 0\n0",
      "-1 -1 1\n0",
      "3 4 7 2 -3 1 4 2\n7",
      "5\n5",
      Array.from({ length: 1500 }, (_, i) => ((i * 31) % 11) - 5).join(" ") + "\n7",
    ],
  },
  {
    slug: "set-matrix-zeroes",
    description:
      "Given a matrix of integers, whenever a cell contains 0, set every cell in its entire row and its entire column to 0. Decide which rows and columns to clear from the original matrix only (zeros created during the process must not trigger further clearing). Print the resulting matrix.",
    inputFormat: "Line 1: rows and cols. Then one line per row with cols space-separated integers.",
    outputFormat: "The resulting matrix: one line per row, values space-separated.",
    constraints: "1 <= rows, cols <= 100, -1000 <= values <= 1000",
    hint: "// input[0] is 'rows cols', then rows lines of numbers follow",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const m = [];
      for (let i = 1; i <= r; i++) m.push(lines[i].trim().split(/\s+/).map(Number));
      const rows = new Set();
      const cols = new Set();
      for (let i = 0; i < r; i++)
        for (let j = 0; j < c; j++)
          if (m[i][j] === 0) {
            rows.add(i);
            cols.add(j);
          }
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (rows.has(i) || cols.has(j)) m[i][j] = 0;
      return m.map((row) => row.join(" ")).join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const orig = [];
      for (let i = 1; i <= r; i++) orig.push(lines[i].trim().split(/\s+/).map(Number));
      // Keep the original untouched and decide each cell by scanning its row and column.
      const out = [];
      for (let i = 0; i < r; i++) {
        const row = [];
        for (let j = 0; j < c; j++) {
          let zero = false;
          for (let k = 0; k < c; k++) if (orig[i][k] === 0) zero = true;
          for (let k = 0; k < r; k++) if (orig[k][j] === 0) zero = true;
          row.push(zero ? 0 : orig[i][j]);
        }
        out.push(row.join(" "));
      }
      return out.join("\n");
    },
    inputs: [
      "3 3\n1 1 1\n1 0 1\n1 1 1",
      "3 4\n0 1 2 0\n3 4 5 2\n1 3 1 5",
      "1 1\n0",
      "1 1\n5",
      "2 2\n1 2\n3 4",
      "2 3\n0 0 0\n1 2 3",
      "3 1\n7\n0\n9",
      Array.from({ length: 30 }, (_, i) => i).reduce(
        (acc, i) => acc + "\n" + Array.from({ length: 30 }, (_, j) => ((i * 7 + j * 3) % 13 === 0 && (i + j) % 4 === 0 ? 0 : i + j + 1)).join(" "),
        "30 30",
      ),
    ],
  },
];
