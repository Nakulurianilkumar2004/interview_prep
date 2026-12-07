export default [
  {
    slug: "search-in-rotated-sorted-array",
    description:
      "A sorted array of distinct integers was rotated at an unknown pivot (for example 0 1 2 4 5 6 7 became 4 5 6 7 0 1 2). Given the rotated array and a target value, print the index of the target, or -1 if it is not present.",
    inputFormat: "Line 1: space-separated distinct integers (the rotated array). Line 2: the target.",
    outputFormat: "A single integer: the 0-based index of the target, or -1.",
    constraints: "1 <= n <= 100000, all values distinct, -10^9 <= values <= 10^9",
    hint: "// input[0] is the array line, input[1] is the target",
    solve: function solve(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const target = Number(t);
      let lo = 0;
      let hi = a.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (a[mid] === target) return String(mid);
        if (a[lo] <= a[mid]) {
          if (a[lo] <= target && target < a[mid]) hi = mid - 1;
          else lo = mid + 1;
        } else if (a[mid] < target && target <= a[hi]) lo = mid + 1;
        else hi = mid - 1;
      }
      return "-1";
    },
    brute: function brute(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      return String(a.indexOf(Number(t)));
    },
    inputs: [
      "4 5 6 7 0 1 2\n0",
      "4 5 6 7 0 1 2\n3",
      "1\n0",
      "1\n1",
      "3 1\n1",
      "5 1 3\n5",
      "6 7 8 1 2 3 4 5\n8",
      "2 3 4 5 6 7 8 9 1\n1",
      (() => {
        const base = Array.from({ length: 1500 }, (_, i) => i * 2 - 700);
        const rot = [...base.slice(900), ...base.slice(0, 900)];
        return rot.join(" ") + "\n" + base[321];
      })(),
    ],
  },
  {
    slug: "find-minimum-in-rotated-sorted-array",
    description:
      "A sorted array of distinct integers was rotated at an unknown pivot (it may also be rotated a full turn, leaving it unchanged). Given the rotated array, print its smallest element.",
    inputFormat: "One line: space-separated distinct integers.",
    outputFormat: "A single integer: the minimum value.",
    constraints: "1 <= n <= 100000, all values distinct",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let lo = 0;
      let hi = a.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (a[mid] > a[hi]) lo = mid + 1;
        else hi = mid;
      }
      return String(a[lo]);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let best = a[0];
      for (const x of a) if (x < best) best = x;
      return String(best);
    },
    inputs: [
      "3 4 5 1 2",
      "4 5 6 7 0 1 2",
      "11 13 15 17",
      "1",
      "2 1",
      "5 6 7 8 9 1",
      "-3 -2 -1 -9 -8 -7 -6 -5 -4",
      (() => {
        const base = Array.from({ length: 1500 }, (_, i) => i * 3 - 100);
        return [...base.slice(1100), ...base.slice(0, 1100)].join(" ");
      })(),
    ],
  },
  {
    slug: "find-first-and-last-position-of-element-in-sorted-array",
    description:
      "Given an array sorted in non-decreasing order and a target value, find the first and the last index at which the target occurs. If the target does not occur, report -1 for both.",
    inputFormat: "Line 1: space-separated integers (sorted). Line 2: the target.",
    outputFormat: "Two integers separated by a space: the first index and the last index, or '-1 -1'.",
    constraints: "1 <= n <= 100000, -10^9 <= values <= 10^9",
    hint: "// input[0] is the array line, input[1] is the target",
    solve: function solve(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const target = Number(t);
      const bound = (strict) => {
        let lo = 0;
        let hi = a.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid] < target || (strict && a[mid] === target)) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      };
      const first = bound(false);
      if (first === a.length || a[first] !== target) return "-1 -1";
      return first + " " + (bound(true) - 1);
    },
    brute: function brute(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const target = Number(t);
      let first = -1;
      let last = -1;
      for (let i = 0; i < a.length; i++) {
        if (a[i] === target) {
          if (first === -1) first = i;
          last = i;
        }
      }
      return first + " " + last;
    },
    inputs: [
      "5 7 7 8 8 10\n8",
      "5 7 7 8 8 10\n6",
      "1\n1",
      "2 2\n2",
      "1 2 3\n4",
      "1 2 3\n0",
      "1 1 1 2 2 3 3 3 3\n3",
      Array.from({ length: 1500 }, (_, i) => Math.floor(i / 7)).join(" ") + "\n100",
    ],
  },
  {
    slug: "koko-eating-bananas",
    description:
      "There are several piles of bananas and h hours before the guards return. Each hour you pick one pile and eat up to k bananas from it; if the pile has fewer than k, you finish it and eat nothing more that hour. Find the smallest integer eating speed k that lets you finish every pile within h hours.",
    inputFormat: "Line 1: space-separated pile sizes. Line 2: the integer h.",
    outputFormat: "A single integer: the minimum eating speed k.",
    constraints: "1 <= number of piles <= 10000, piles.length <= h <= 10^9, 1 <= pile size <= 10^9",
    hint: "// input[0] is the piles line, input[1] is h",
    solve: function solve(input) {
      const [line, hLine] = input.split("\n");
      const piles = line.trim().split(/\s+/).map(Number);
      const h = Number(hLine);
      let lo = 1;
      let hi = Math.max(...piles);
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        let hours = 0;
        for (const p of piles) hours += Math.ceil(p / mid);
        if (hours <= h) hi = mid;
        else lo = mid + 1;
      }
      return String(lo);
    },
    brute: function brute(input) {
      const [line, hLine] = input.split("\n");
      const piles = line.trim().split(/\s+/).map(Number);
      const h = Number(hLine);
      // Try speeds one by one, smallest first.
      for (let k = 1; ; k++) {
        let hours = 0;
        for (const p of piles) hours += Math.ceil(p / k);
        if (hours <= h) return String(k);
      }
    },
    inputs: [
      "3 6 7 11\n8",
      "30 11 23 4 20\n5",
      "30 11 23 4 20\n6",
      "1\n1",
      "5\n5",
      "100\n3",
      "9 9 9 9\n4",
      "400 250 700 90 5\n9",
      Array.from({ length: 800 }, (_, i) => ((i * 37) % 900) + 1).join(" ") + "\n1000",
    ],
  },
  {
    slug: "median-of-two-sorted-arrays",
    description:
      "Given two sorted arrays, imagine merging them into one sorted sequence and find its median: the middle element if the total count is odd, or the average of the two middle elements if it is even. To avoid decimals, print TWICE the median (so for an even count, print the sum of the two middle elements; for an odd count, print the middle element doubled).",
    inputFormat: "Line 1: the first sorted array. Line 2: the second sorted array (both non-empty, space-separated integers).",
    outputFormat: "A single integer: twice the median.",
    constraints: "1 <= length of each array <= 50000, -10^6 <= values <= 10^6",
    hint: "// input[0] and input[1] are the two arrays",
    solve: function solve(input) {
      let [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      if (a.length > b.length) [a, b] = [b, a];
      const total = a.length + b.length;
      const half = Math.floor((total + 1) / 2);
      let lo = 0;
      let hi = a.length;
      while (lo <= hi) {
        const i = (lo + hi) >> 1;
        const j = half - i;
        const aLeft = i === 0 ? -Infinity : a[i - 1];
        const aRight = i === a.length ? Infinity : a[i];
        const bLeft = j === 0 ? -Infinity : b[j - 1];
        const bRight = j === b.length ? Infinity : b[j];
        if (aLeft <= bRight && bLeft <= aRight) {
          const leftMax = Math.max(aLeft, bLeft);
          if (total % 2) return String(leftMax * 2);
          return String(leftMax + Math.min(aRight, bRight));
        }
        if (aLeft > bRight) hi = i - 1;
        else lo = i + 1;
      }
      return "0";
    },
    brute: function brute(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const merged = [...a, ...b].sort((x, y) => x - y);
      const n = merged.length;
      return String(n % 2 ? merged[(n - 1) / 2] * 2 : merged[n / 2 - 1] + merged[n / 2]);
    },
    inputs: [
      "1 3\n2",
      "1 2\n3 4",
      "0 0\n0 0",
      "1\n1",
      "5\n-5",
      "1 2 3 4 5\n6 7 8 9 10 11",
      "-10 -5 0\n3 4 8 20",
      "2 2 2\n2 2",
      Array.from({ length: 900 }, (_, i) => i * 3).join(" ") + "\n" + Array.from({ length: 1300 }, (_, i) => i * 2 - 50).join(" "),
    ],
  },
  {
    slug: "time-based-key-value-store",
    description:
      "Build a store that remembers values over time. Each 'set key value timestamp' stores a value for a key at a timestamp (for a given key, timestamps in set operations only increase). Each 'get key timestamp' asks for the value that key had at that moment: the value stored with the largest timestamp that is less than or equal to the requested one. If there is none, the answer is a single dash.",
    inputFormat:
      "Line 1: q, the number of operations. Then q lines, each either 'set key value timestamp' or 'get key timestamp' (keys and values are lowercase words, timestamps are integers).",
    outputFormat: "One line per 'get' operation, in order: the value, or '-' if there is none.",
    constraints: "1 <= q <= 20000, 1 <= timestamp <= 10^7",
    hint: "// input[0] is q; each following line is one operation",
    solve: function solve(input) {
      const lines = input.split("\n");
      const q = Number(lines[0]);
      const store = new Map();
      const out = [];
      for (let i = 1; i <= q; i++) {
        const parts = lines[i].trim().split(/\s+/);
        if (parts[0] === "set") {
          if (!store.has(parts[1])) store.set(parts[1], []);
          store.get(parts[1]).push([Number(parts[3]), parts[2]]);
        } else {
          const list = store.get(parts[1]) || [];
          const t = Number(parts[2]);
          let lo = 0;
          let hi = list.length - 1;
          let ans = "-";
          while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (list[mid][0] <= t) {
              ans = list[mid][1];
              lo = mid + 1;
            } else hi = mid - 1;
          }
          out.push(ans);
        }
      }
      return out.join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const q = Number(lines[0]);
      const history = [];
      const out = [];
      for (let i = 1; i <= q; i++) {
        const parts = lines[i].trim().split(/\s+/);
        if (parts[0] === "set") {
          history.push({ key: parts[1], value: parts[2], time: Number(parts[3]) });
        } else {
          let best = null;
          for (const h of history) {
            if (h.key === parts[1] && h.time <= Number(parts[2]) && (best === null || h.time > best.time)) best = h;
          }
          out.push(best ? best.value : "-");
        }
      }
      return out.join("\n");
    },
    inputs: [
      "6\nset foo bar 1\nget foo 1\nget foo 3\nset foo bar2 4\nget foo 4\nget foo 5",
      "4\nget a 5\nset a x 10\nget a 9\nget a 10",
      "3\nset k v 5\nget k 1\nget k 5",
      "7\nset a one 1\nset b two 2\nset a three 3\nget a 2\nget b 100\nget c 1\nget a 3",
      "5\nset z first 1\nset z second 2\nset z third 3\nget z 2\nget z 0",
      (() => {
        const ops = [];
        let t = 1;
        for (let i = 0; i < 700; i++) {
          const key = "k" + (i % 7);
          ops.push("set " + key + " v" + i + " " + t);
          t += 1 + (i % 3);
          if (i % 2) ops.push("get " + key + " " + Math.max(1, t - 2 - (i % 5)));
        }
        return ops.length + "\n" + ops.join("\n");
      })(),
    ],
  },
  {
    slug: "search-a-2d-matrix",
    description:
      "A matrix has the property that every row is sorted in ascending order and the first number of each row is larger than the last number of the previous row. Given the matrix and a target, decide whether the target appears in it.",
    inputFormat: "Line 1: rows and cols. Then one line per row. Then one final line: the target.",
    outputFormat: "true if the target is in the matrix, otherwise false.",
    constraints: "1 <= rows, cols <= 100, -10^4 <= values, target <= 10^4",
    hint: "// input[0] is 'rows cols'; the last line is the target",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const m = [];
      for (let i = 1; i <= r; i++) m.push(lines[i].trim().split(/\s+/).map(Number));
      const target = Number(lines[r + 1]);
      // The whole matrix reads as one sorted list of r*c numbers.
      let lo = 0;
      let hi = r * c - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const v = m[Math.floor(mid / c)][mid % c];
        if (v === target) return "true";
        if (v < target) lo = mid + 1;
        else hi = mid - 1;
      }
      return "false";
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r] = lines[0].trim().split(/\s+/).map(Number);
      const target = Number(lines[r + 1]);
      for (let i = 1; i <= r; i++) if (lines[i].trim().split(/\s+/).map(Number).includes(target)) return "true";
      return "false";
    },
    inputs: [
      "3 4\n1 3 5 7\n10 11 16 20\n23 30 34 60\n3",
      "3 4\n1 3 5 7\n10 11 16 20\n23 30 34 60\n13",
      "1 1\n5\n5",
      "1 1\n5\n6",
      "1 3\n1 2 3\n0",
      "3 1\n1\n4\n9\n4",
      "2 2\n-5 -3\n0 8\n8",
      "2 2\n-5 -3\n0 8\n9",
      "60 50\n" + Array.from({ length: 60 }, (_, i) => Array.from({ length: 50 }, (_, j) => (i * 50 + j) * 3 - 2000).join(" ")).join("\n") + "\n1000",
    ],
  },
];
