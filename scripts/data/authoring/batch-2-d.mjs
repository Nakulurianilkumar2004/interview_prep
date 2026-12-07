export default [
  {
    slug: "fruit-into-baskets",
    description:
      "Trees stand in a row and the array gives the fruit type of each tree. You carry two baskets, each holding only one type of fruit (but any amount of it). You choose a starting tree and then pick exactly one fruit from every tree moving to the right until you meet a tree whose fruit fits neither basket. Find the largest number of fruits you can collect, which is the length of the longest contiguous stretch containing at most two different types.",
    inputFormat: "One line: space-separated integers (the fruit types).",
    outputFormat: "A single integer: the longest stretch with at most two distinct types.",
    constraints: "1 <= n <= 100000, 0 <= type < n",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const count = new Map();
      let left = 0;
      let best = 0;
      for (let right = 0; right < a.length; right++) {
        count.set(a[right], (count.get(a[right]) || 0) + 1);
        while (count.size > 2) {
          count.set(a[left], count.get(a[left]) - 1);
          if (count.get(a[left]) === 0) count.delete(a[left]);
          left++;
        }
        best = Math.max(best, right - left + 1);
      }
      return String(best);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let best = 0;
      for (let i = 0; i < a.length; i++) {
        const kinds = new Set();
        for (let j = i; j < a.length; j++) {
          kinds.add(a[j]);
          if (kinds.size > 2) break;
          best = Math.max(best, j - i + 1);
        }
      }
      return String(best);
    },
    inputs: [
      "1 2 1",
      "0 1 2 2",
      "1 2 3 2 2",
      "3 3 3 1 2 1 1 2 3 3 4",
      "5",
      "1 2 3 4 5",
      "4 4 4 4",
      "0 1 0 1 0 1 2 0 1 0",
      Array.from({ length: 1500 }, (_, i) => ((i >> 3) % 5 === 0 ? 7 : (i >> 2) % 3)).join(" "),
    ],
  },
  {
    slug: "find-all-anagrams-in-a-string",
    description:
      "Given two lowercase strings s and p, find every position in s where an anagram of p (a rearrangement using exactly the same letters and counts) starts. Print the starting indices in increasing order, or the word none if there are no such positions.",
    inputFormat: "Two lines: s, then p.",
    outputFormat: "One line: the 0-based starting indices in increasing order, space-separated, or 'none'.",
    constraints: "1 <= |s|, |p| <= 100000, lowercase letters",
    hint: "// input[0] is s, input[1] is p",
    solve: function solve(input) {
      const [s, p] = input.split("\n");
      if (p.length > s.length) return "none";
      const need = new Array(26).fill(0);
      const have = new Array(26).fill(0);
      for (const c of p) need[c.charCodeAt(0) - 97]++;
      const out = [];
      for (let i = 0; i < s.length; i++) {
        have[s.charCodeAt(i) - 97]++;
        if (i >= p.length) have[s.charCodeAt(i - p.length) - 97]--;
        if (i >= p.length - 1 && need.every((v, k) => v === have[k])) out.push(i - p.length + 1);
      }
      return out.length ? out.join(" ") : "none";
    },
    brute: function brute(input) {
      const [s, p] = input.split("\n");
      const key = [...p].sort().join("");
      const out = [];
      for (let i = 0; i + p.length <= s.length; i++) {
        if ([...s.slice(i, i + p.length)].sort().join("") === key) out.push(i);
      }
      return out.length ? out.join(" ") : "none";
    },
    inputs: [
      "cbaebabacd\nabc",
      "abab\nab",
      "a\nb",
      "a\na",
      "abc\nabcd",
      "aaaaaaa\naa",
      "baa\naa",
      "abcdefabc\ncab",
      Array.from({ length: 1500 }, (_, i) => String.fromCharCode(97 + ((i * i + i) % 4))).join("") + "\nabcd",
    ],
  },
  {
    slug: "maximum-average-subarray-i",
    description:
      "Given an array of integers and a window size k, consider every contiguous run of exactly k elements. The best average is the largest average among them. To avoid decimal output, print the largest SUM of k consecutive elements; dividing it by k gives the best average.",
    inputFormat: "Line 1: space-separated integers. Line 2: the integer k.",
    outputFormat: "A single integer: the maximum sum of any k consecutive elements.",
    constraints: "1 <= k <= n <= 100000, -10^4 <= values <= 10^4",
    hint: "// input[0] is the array line, input[1] is k",
    solve: function solve(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const k = Number(kLine);
      let sum = 0;
      for (let i = 0; i < k; i++) sum += a[i];
      let best = sum;
      for (let i = k; i < a.length; i++) {
        sum += a[i] - a[i - k];
        best = Math.max(best, sum);
      }
      return String(best);
    },
    brute: function brute(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const k = Number(kLine);
      let best = -Infinity;
      for (let i = 0; i + k <= a.length; i++) {
        let sum = 0;
        for (let j = i; j < i + k; j++) sum += a[j];
        best = Math.max(best, sum);
      }
      return String(best);
    },
    inputs: [
      "1 12 -5 -6 50 3\n4",
      "5\n1",
      "-1 -2 -3\n2",
      "0 0 0 0\n3",
      "7 7 7\n3",
      "1 2 3 4 5\n1",
      "-10 20 -30 40 -50\n2",
      Array.from({ length: 1500 }, (_, i) => ((i * 7919) % 201) - 100).join(" ") + "\n60",
    ],
  },
  {
    slug: "subarrays-with-k-different-integers",
    description:
      "Given an array of positive integers and an integer k, count the contiguous subarrays that contain exactly k different values. Subarrays are distinguished by their positions.",
    inputFormat: "Line 1: space-separated positive integers. Line 2: the integer k.",
    outputFormat: "A single integer: the number of subarrays with exactly k distinct values.",
    constraints: "1 <= n <= 20000, 1 <= values <= n, 1 <= k <= n",
    hint: "// input[0] is the array line, input[1] is k",
    solve: function solve(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const k = Number(kLine);
      // Subarrays with at most k distinct values, minus those with at most k - 1.
      const atMost = (limit) => {
        if (limit === 0) return 0;
        const count = new Map();
        let left = 0;
        let total = 0;
        for (let right = 0; right < a.length; right++) {
          count.set(a[right], (count.get(a[right]) || 0) + 1);
          while (count.size > limit) {
            count.set(a[left], count.get(a[left]) - 1);
            if (count.get(a[left]) === 0) count.delete(a[left]);
            left++;
          }
          total += right - left + 1;
        }
        return total;
      };
      return String(atMost(k) - atMost(k - 1));
    },
    brute: function brute(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const k = Number(kLine);
      let total = 0;
      for (let i = 0; i < a.length; i++) {
        const seen = new Set();
        for (let j = i; j < a.length; j++) {
          seen.add(a[j]);
          if (seen.size === k) total++;
          else if (seen.size > k) break;
        }
      }
      return String(total);
    },
    inputs: [
      "1 2 1 2 3\n2",
      "1 2 1 3 4\n3",
      "1\n1",
      "1 1 1 1\n1",
      "1 2 3\n3",
      "1 2 3\n4",
      "2 1 1 1 2\n1",
      "1 2 1 2 1 2 3 4 3 4\n2",
      Array.from({ length: 1500 }, (_, i) => ((i * 5 + (i >> 5)) % 9) + 1).join(" ") + "\n4",
    ],
  },
  {
    slug: "substring-with-concatenation-of-all-words",
    description:
      "You are given a string s and a list of words that all have the same length. A concatenated substring of s is a substring made of every listed word exactly once (if a word is listed twice it must appear twice), joined together in any order with nothing in between. Print every index where such a substring starts, in increasing order, or the word none if there are none.",
    inputFormat: "Line 1: the string s. Line 2: the words separated by single spaces (all the same length).",
    outputFormat: "One line: the starting indices in increasing order, space-separated, or 'none'.",
    constraints: "1 <= |s| <= 10000, 1 <= number of words <= 5000, 1 <= word length <= 30, lowercase letters",
    hint: "// input[0] is s, input[1] holds the words",
    solve: function solve(input) {
      const [s, w] = input.split("\n");
      const words = w.trim().split(/\s+/);
      const len = words[0].length;
      const total = len * words.length;
      const need = new Map();
      for (const x of words) need.set(x, (need.get(x) || 0) + 1);
      const out = new Set();
      for (let offset = 0; offset < len; offset++) {
        const have = new Map();
        let left = offset;
        let matched = 0;
        for (let right = offset; right + len <= s.length; right += len) {
          const word = s.slice(right, right + len);
          if (!need.has(word)) {
            have.clear();
            matched = 0;
            left = right + len;
            continue;
          }
          have.set(word, (have.get(word) || 0) + 1);
          matched++;
          while (have.get(word) > need.get(word)) {
            const old = s.slice(left, left + len);
            have.set(old, have.get(old) - 1);
            matched--;
            left += len;
          }
          if (matched === words.length) out.add(left);
        }
      }
      const result = [...out].sort((x, y) => x - y);
      return result.length ? result.join(" ") : "none";
    },
    brute: function brute(input) {
      const [s, w] = input.split("\n");
      const words = w.trim().split(/\s+/);
      const len = words[0].length;
      const total = len * words.length;
      const key = [...words].sort().join(",");
      const out = [];
      for (let i = 0; i + total <= s.length; i++) {
        const pieces = [];
        for (let j = 0; j < words.length; j++) pieces.push(s.slice(i + j * len, i + (j + 1) * len));
        if (pieces.sort().join(",") === key) out.push(i);
      }
      return out.length ? out.join(" ") : "none";
    },
    inputs: [
      "barfoothefoobarman\nfoo bar",
      "wordgoodgoodgoodbestword\nword good best word",
      "barfoofoobarthefoobarman\nbar foo the",
      "a\na",
      "aaaaaa\naa aa",
      "abcdef\nab cd ef",
      "lingmindraboofooowingdingbarrwingmonkeypoundcake\nfooo barr wing ding wing",
      "xyz\nabc",
      Array.from({ length: 300 }, (_, i) => ["foo", "bar", "baz", "qux"][(i * 7 + (i >> 2)) % 4]).join("") + "\nfoo bar baz",
    ],
  },
];
