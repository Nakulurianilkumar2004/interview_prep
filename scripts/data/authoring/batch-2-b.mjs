export default [
  {
    slug: "remove-element",
    description:
      "Given an array and a value, remove every occurrence of that value while keeping the remaining elements in their original order. Print how many elements remain, followed by the remaining elements.",
    inputFormat: "Line 1: space-separated integers. Line 2: the value to remove.",
    outputFormat: "Line 1: the number of remaining elements k. Line 2: those k elements in original order (an empty line if k is 0).",
    constraints: "1 <= n <= 100000, 0 <= values <= 100",
    hint: "// input[0] is the array line, input[1] is the value to remove",
    solve: function solve(input) {
      const [line, v] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const val = Number(v);
      let k = 0;
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== val) {
          a[k] = a[i];
          k++;
        }
      }
      return k + "\n" + a.slice(0, k).join(" ");
    },
    brute: function brute(input) {
      const [line, v] = input.split("\n");
      const kept = line
        .trim()
        .split(/\s+/)
        .map(Number)
        .filter((x) => x !== Number(v));
      return kept.length + "\n" + kept.join(" ");
    },
    inputs: [
      "3 2 2 3\n3",
      "0 1 2 2 3 0 4 2\n2",
      "1\n1",
      "1\n2",
      "4 4 4\n4",
      "1 2 3 4 5\n9",
      "5 1 5 2 5 3 5\n5",
      Array.from({ length: 1500 }, (_, i) => (i * 7) % 10).join(" ") + "\n3",
    ],
  },
  {
    slug: "merge-sorted-array",
    description:
      "Given two arrays that are each sorted in non-decreasing order, merge them into a single sorted array containing all the elements of both (duplicates are kept), and print it.",
    inputFormat: "Line 1: the first sorted array. Line 2: the second sorted array (both non-empty, space-separated integers).",
    outputFormat: "One line: the merged sorted array, space-separated.",
    constraints: "1 <= length of each array <= 50000, -10^9 <= values <= 10^9",
    hint: "// input[0] and input[1] are the two arrays",
    solve: function solve(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const out = [];
      let i = 0;
      let j = 0;
      while (i < a.length || j < b.length) {
        if (j >= b.length || (i < a.length && a[i] <= b[j])) out.push(a[i++]);
        else out.push(b[j++]);
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      return [...a, ...b].sort((x, y) => x - y).join(" ");
    },
    inputs: [
      "1 2 3\n2 5 6",
      "1\n2",
      "2\n1",
      "-5 0 5\n-5 0 5",
      "4 5 6\n1 2 3",
      "1 2 3\n4 5 6",
      "7 7 7\n7 7",
      Array.from({ length: 900 }, (_, i) => i * 2 - 300).join(" ") + "\n" + Array.from({ length: 700 }, (_, i) => i * 3 - 500).join(" "),
    ],
  },
  {
    slug: "squares-of-a-sorted-array",
    description:
      "Given an array of integers sorted in non-decreasing order (it may contain negative numbers), print the squares of its elements, also sorted in non-decreasing order.",
    inputFormat: "One line: space-separated integers, sorted in non-decreasing order.",
    outputFormat: "One line: the sorted squares, space-separated.",
    constraints: "1 <= n <= 100000, -10^4 <= values <= 10^4",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const out = new Array(a.length);
      let l = 0;
      let r = a.length - 1;
      for (let k = a.length - 1; k >= 0; k--) {
        if (Math.abs(a[l]) > Math.abs(a[r])) {
          out[k] = a[l] * a[l];
          l++;
        } else {
          out[k] = a[r] * a[r];
          r--;
        }
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      return a
        .map((x) => x * x)
        .sort((x, y) => x - y)
        .join(" ");
    },
    inputs: [
      "-4 -1 0 3 10",
      "-7 -3 2 3 11",
      "5",
      "-5",
      "0 0 0",
      "-3 -2 -1",
      "1 2 3 4",
      "-2 -2 2 2",
      Array.from({ length: 1500 }, (_, i) => i * 13 - 9000).join(" "),
    ],
  },
  {
    slug: "backspace-string-compare",
    description:
      "Two strings are typed into text editors, where the character # means a backspace that deletes the previous character (if any) and typing # on empty text does nothing. Decide whether the two editors end up showing the same text.",
    inputFormat: "Two lines: s, then t (each made of lowercase letters and #).",
    outputFormat: "true if both strings produce the same final text, otherwise false.",
    constraints: "1 <= |s|, |t| <= 200000",
    hint: "// input[0] is s, input[1] is t",
    solve: function solve(input) {
      const [s, t] = input.split("\n");
      // Walk both strings from the end, skipping characters that were backspaced away.
      const next = (str, idx) => {
        let skip = 0;
        while (idx >= 0) {
          if (str[idx] === "#") skip++;
          else if (skip > 0) skip--;
          else break;
          idx--;
        }
        return idx;
      };
      let i = s.length - 1;
      let j = t.length - 1;
      while (true) {
        i = next(s, i);
        j = next(t, j);
        if (i < 0 || j < 0) return i < 0 && j < 0 ? "true" : "false";
        if (s[i] !== t[j]) return "false";
        i--;
        j--;
      }
    },
    brute: function brute(input) {
      const [s, t] = input.split("\n");
      const build = (str) => {
        const out = [];
        for (const c of str) {
          if (c === "#") out.pop();
          else out.push(c);
        }
        return out.join("");
      };
      return build(s) === build(t) ? "true" : "false";
    },
    inputs: [
      "ab#c\nad#c",
      "ab##\nc#d#",
      "a#c\nb",
      "a##c\n#a#c",
      "bxj##tw\nbxo#j##tw",
      "y#fo##f\ny#f#o##f",
      "abc\nabd",
      "a#\nb#",
      "xy#z".repeat(500) + "\n" + "xz".repeat(500),
      "ab#".repeat(500) + "c\n" + "a".repeat(500) + "d",
    ],
  },
  {
    slug: "partition-labels",
    description:
      "Split a lowercase string into as many consecutive parts as possible so that every letter appears in at most one part. Print the length of each part, in order.",
    inputFormat: "One line: the string.",
    outputFormat: "One line: the part lengths, space-separated.",
    constraints: "1 <= |s| <= 500, lowercase letters",
    hint: "// input[0] is the string",
    solve: function solve(input) {
      const s = input.split("\n")[0];
      const last = {};
      for (let i = 0; i < s.length; i++) last[s[i]] = i;
      const out = [];
      let start = 0;
      let end = 0;
      for (let i = 0; i < s.length; i++) {
        end = Math.max(end, last[s[i]]);
        if (i === end) {
          out.push(i - start + 1);
          start = i + 1;
        }
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const s = input.split("\n")[0];
      // Each letter spans [first, last]; overlapping spans must share a part.
      const spans = new Map();
      for (let i = 0; i < s.length; i++) {
        if (!spans.has(s[i])) spans.set(s[i], [i, i]);
        else spans.get(s[i])[1] = i;
      }
      const sorted = [...spans.values()].sort((x, y) => x[0] - y[0]);
      const merged = [];
      for (const [a, b] of sorted) {
        const top = merged[merged.length - 1];
        if (top && a <= top[1]) top[1] = Math.max(top[1], b);
        else merged.push([a, b]);
      }
      return merged.map(([a, b]) => b - a + 1).join(" ");
    },
    inputs: [
      "ababcbacadefegdehijhklij",
      "eccbbbbdec",
      "a",
      "abc",
      "aabbcc",
      "abab",
      "caedbdedda",
      (() => {
        let s = "";
        for (let g = 0; g < 8; g++) {
          const letters = String.fromCharCode(97 + g * 3) + String.fromCharCode(98 + g * 3) + String.fromCharCode(99 + g * 3);
          for (let i = 0; i < 40 + g * 5; i++) s += letters[(i * 7 + g) % 3];
        }
        return s;
      })(),
    ],
  },
];
