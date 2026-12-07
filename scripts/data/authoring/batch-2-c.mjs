export default [
  {
    slug: "longest-substring-without-repeating-characters",
    description:
      "Given a string, find the length of the longest substring (a contiguous run of characters) in which no character appears more than once.",
    inputFormat: "One line: the string (letters, digits and symbols, no spaces).",
    outputFormat: "A single integer: the length of the longest substring without repeated characters.",
    constraints: "1 <= |s| <= 100000",
    hint: "// input[0] is the string",
    solve: function solve(input) {
      const s = input.split("\n")[0];
      const lastSeen = new Map();
      let start = 0;
      let best = 0;
      for (let i = 0; i < s.length; i++) {
        if (lastSeen.has(s[i]) && lastSeen.get(s[i]) >= start) start = lastSeen.get(s[i]) + 1;
        lastSeen.set(s[i], i);
        best = Math.max(best, i - start + 1);
      }
      return String(best);
    },
    brute: function brute(input) {
      const s = input.split("\n")[0];
      let best = 0;
      for (let i = 0; i < s.length; i++) {
        const seen = new Set();
        for (let j = i; j < s.length; j++) {
          if (seen.has(s[j])) break;
          seen.add(s[j]);
          best = Math.max(best, j - i + 1);
        }
      }
      return String(best);
    },
    inputs: [
      "abcabcbb",
      "bbbbb",
      "pwwkew",
      "a",
      "au",
      "dvdf",
      "abba",
      "tmmzuxt",
      "abcdefghijklmnopqrstuvwxyz".repeat(40) + "abc",
      Array.from({ length: 1500 }, (_, i) => String.fromCharCode(97 + ((i * i + 3 * i) % 17))).join(""),
    ],
  },
  {
    slug: "longest-repeating-character-replacement",
    description:
      "You are given a string of uppercase letters and an integer k. You may replace up to k characters with any other uppercase letters. After doing so, what is the length of the longest substring made of a single repeated letter?",
    inputFormat: "Line 1: the string. Line 2: the integer k.",
    outputFormat: "A single integer: the length of the longest such substring.",
    constraints: "1 <= |s| <= 100000, 0 <= k <= |s|, uppercase letters only",
    hint: "// input[0] is the string, input[1] is k",
    solve: function solve(input) {
      const [s, kLine] = input.split("\n");
      const k = Number(kLine);
      const count = new Array(26).fill(0);
      let left = 0;
      let maxFreq = 0;
      let best = 0;
      for (let right = 0; right < s.length; right++) {
        const c = s.charCodeAt(right) - 65;
        count[c]++;
        maxFreq = Math.max(maxFreq, count[c]);
        while (right - left + 1 - maxFreq > k) {
          count[s.charCodeAt(left) - 65]--;
          left++;
        }
        best = Math.max(best, right - left + 1);
      }
      return String(best);
    },
    brute: function brute(input) {
      const [s, kLine] = input.split("\n");
      const k = Number(kLine);
      let best = 0;
      for (let i = 0; i < s.length; i++) {
        const count = new Array(26).fill(0);
        let top = 0;
        for (let j = i; j < s.length; j++) {
          const c = s.charCodeAt(j) - 65;
          count[c]++;
          top = Math.max(top, count[c]);
          if (j - i + 1 - top <= k) best = Math.max(best, j - i + 1);
        }
      }
      return String(best);
    },
    inputs: [
      "ABAB\n2",
      "AABABBA\n1",
      "A\n0",
      "ABCDE\n0",
      "ABCDE\n5",
      "AAAA\n2",
      "ABBB\n2",
      "AABBBCCCCDD\n3",
      Array.from({ length: 1500 }, (_, i) => String.fromCharCode(65 + ((i * 7 + (i >> 4)) % 5))).join("") + "\n40",
    ],
  },
  {
    slug: "minimum-window-substring",
    description:
      "Given a string s and a string t, find the shortest substring of s that contains every character of t, counting repeats (if t has two 'a's the window needs at least two 'a's). If several windows have the shortest length, print the leftmost one. If no window exists print the word none.",
    inputFormat: "Two lines: s, then t.",
    outputFormat: "The shortest (leftmost on ties) window of s, or 'none'.",
    constraints: "1 <= |s|, |t| <= 100000, letters (upper and lower case are different)",
    hint: "// input[0] is s, input[1] is t",
    solve: function solve(input) {
      const [s, t] = input.split("\n");
      const need = new Map();
      for (const c of t) need.set(c, (need.get(c) || 0) + 1);
      let missing = t.length;
      let left = 0;
      let bestStart = -1;
      let bestLen = Infinity;
      for (let right = 0; right < s.length; right++) {
        if ((need.get(s[right]) || 0) > 0) missing--;
        need.set(s[right], (need.get(s[right]) || 0) - 1);
        while (missing === 0) {
          if (right - left + 1 < bestLen) {
            bestLen = right - left + 1;
            bestStart = left;
          }
          need.set(s[left], need.get(s[left]) + 1);
          if (need.get(s[left]) > 0) missing++;
          left++;
        }
      }
      return bestStart === -1 ? "none" : s.slice(bestStart, bestStart + bestLen);
    },
    brute: function brute(input) {
      const [s, t] = input.split("\n");
      const need = {};
      for (const c of t) need[c] = (need[c] || 0) + 1;
      const covers = (sub) => {
        const have = {};
        for (const c of sub) have[c] = (have[c] || 0) + 1;
        for (const c in need) if ((have[c] || 0) < need[c]) return false;
        return true;
      };
      // Try every length from short to long, leftmost start first.
      for (let len = t.length; len <= s.length; len++)
        for (let i = 0; i + len <= s.length; i++) if (covers(s.slice(i, i + len))) return s.slice(i, i + len);
      return "none";
    },
    inputs: [
      "ADOBECODEBANC\nABC",
      "a\na",
      "a\naa",
      "abc\nd",
      "ab\nb",
      "aaflslflsldkalskaaa\naaa",
      "xyzzyx\nzzx",
      "bbaa\naba",
      Array.from({ length: 280 }, (_, i) => String.fromCharCode(97 + ((i * 11 + (i >> 3)) % 9))).join("") + "\nabcdefghi",
    ],
  },
  {
    slug: "permutation-in-string",
    description:
      "Given two lowercase strings s1 and s2, decide whether s2 contains a substring that is a rearrangement (permutation) of s1, that is, a substring with exactly the same letters and counts as s1.",
    inputFormat: "Two lines: s1, then s2.",
    outputFormat: "true if some substring of s2 is a permutation of s1, otherwise false.",
    constraints: "1 <= |s1|, |s2| <= 100000, lowercase letters",
    hint: "// input[0] is s1, input[1] is s2",
    solve: function solve(input) {
      const [a, b] = input.split("\n");
      if (a.length > b.length) return "false";
      const need = new Array(26).fill(0);
      const have = new Array(26).fill(0);
      for (let i = 0; i < a.length; i++) {
        need[a.charCodeAt(i) - 97]++;
        have[b.charCodeAt(i) - 97]++;
      }
      const same = () => need.every((v, i) => v === have[i]);
      if (same()) return "true";
      for (let i = a.length; i < b.length; i++) {
        have[b.charCodeAt(i) - 97]++;
        have[b.charCodeAt(i - a.length) - 97]--;
        if (same()) return "true";
      }
      return "false";
    },
    brute: function brute(input) {
      const [a, b] = input.split("\n");
      const key = [...a].sort().join("");
      for (let i = 0; i + a.length <= b.length; i++) {
        if ([...b.slice(i, i + a.length)].sort().join("") === key) return "true";
      }
      return "false";
    },
    inputs: [
      "ab\neidbaooo",
      "ab\neidboaoo",
      "a\na",
      "a\nb",
      "abc\nab",
      "adc\ndcda",
      "hello\nooolleoooleh",
      "abcde\n" + "x".repeat(300) + "edcba" + "x".repeat(300),
      "abcde\n" + "x".repeat(300) + "edcbx" + "x".repeat(300),
    ],
  },
  {
    slug: "minimum-size-subarray-sum",
    description:
      "Given an array of positive integers and a target, find the length of the shortest contiguous subarray whose sum is at least the target. If no subarray reaches the target, print 0.",
    inputFormat: "Line 1: the target. Line 2: space-separated positive integers.",
    outputFormat: "A single integer: the minimal length, or 0 if impossible.",
    constraints: "1 <= n <= 100000, 1 <= values <= 10^4, 1 <= target <= 10^9",
    hint: "// input[0] is the target, input[1] is the array line",
    solve: function solve(input) {
      const [tLine, line] = input.split("\n");
      const target = Number(tLine);
      const a = line.trim().split(/\s+/).map(Number);
      let left = 0;
      let sum = 0;
      let best = Infinity;
      for (let right = 0; right < a.length; right++) {
        sum += a[right];
        while (sum >= target) {
          best = Math.min(best, right - left + 1);
          sum -= a[left++];
        }
      }
      return String(best === Infinity ? 0 : best);
    },
    brute: function brute(input) {
      const [tLine, line] = input.split("\n");
      const target = Number(tLine);
      const a = line.trim().split(/\s+/).map(Number);
      let best = 0;
      for (let i = 0; i < a.length; i++) {
        let sum = 0;
        for (let j = i; j < a.length; j++) {
          sum += a[j];
          if (sum >= target) {
            if (best === 0 || j - i + 1 < best) best = j - i + 1;
            break;
          }
        }
      }
      return String(best);
    },
    inputs: [
      "7\n2 3 1 2 4 3",
      "4\n1 4 4",
      "11\n1 1 1 1 1 1 1 1",
      "5\n5",
      "6\n5",
      "15\n1 2 3 4 5",
      "100\n50 50",
      "213\n12 28 83 4 25 26 25 2 25 25 25 12",
      "3000\n" + Array.from({ length: 1500 }, (_, i) => ((i * 31) % 17) + 1).join(" "),
    ],
  },
  {
    slug: "max-consecutive-ones-iii",
    description:
      "Given an array of 0s and 1s and an integer k, you may flip at most k zeros into ones. Find the length of the longest run of consecutive ones you can obtain.",
    inputFormat: "Line 1: space-separated 0s and 1s. Line 2: the integer k.",
    outputFormat: "A single integer: the longest possible run of ones.",
    constraints: "1 <= n <= 100000, 0 <= k <= n",
    hint: "// input[0] is the array line, input[1] is k",
    solve: function solve(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      let k = Number(kLine);
      let left = 0;
      let best = 0;
      for (let right = 0; right < a.length; right++) {
        if (a[right] === 0) k--;
        while (k < 0) {
          if (a[left] === 0) k++;
          left++;
        }
        best = Math.max(best, right - left + 1);
      }
      return String(best);
    },
    brute: function brute(input) {
      const [line, kLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const k = Number(kLine);
      let best = 0;
      for (let i = 0; i < a.length; i++) {
        let zeros = 0;
        for (let j = i; j < a.length; j++) {
          if (a[j] === 0) zeros++;
          if (zeros > k) break;
          best = Math.max(best, j - i + 1);
        }
      }
      return String(best);
    },
    inputs: [
      "1 1 1 0 0 0 1 1 1 1 0\n2",
      "0 0 1 1 0 0 1 1 1 0 1 1 0 0 0 1 1 1 1\n3",
      "0\n0",
      "0\n1",
      "1 1 1\n0",
      "0 0 0 0\n2",
      "1 0 1 0 1 0 1\n1",
      Array.from({ length: 1500 }, (_, i) => ((i * 7) % 5 === 0 || i % 11 === 3 ? 0 : 1)).join(" ") + "\n25",
    ],
  },
];
