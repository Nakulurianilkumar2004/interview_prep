export default [
  {
    slug: "sqrtx",
    description:
      "Given a non-negative integer x, print the integer square root of x: the largest integer r such that r * r <= x. (That is the square root rounded down.)",
    inputFormat: "One line: the integer x.",
    outputFormat: "A single integer: floor(sqrt(x)).",
    constraints: "0 <= x <= 2147483647",
    hint: "// input[0] is x",
    solve: function solve(input) {
      const x = Number(input.split("\n")[0]);
      let lo = 0;
      let hi = 46341;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (mid * mid <= x) lo = mid;
        else hi = mid - 1;
      }
      return String(lo);
    },
    brute: function brute(input) {
      const x = Number(input.split("\n")[0]);
      let r = 0;
      while ((r + 1) * (r + 1) <= x) r++;
      return String(r);
    },
    inputs: ["4", "8", "0", "1", "15", "16", "99980001", "2147395599", "2147483647"],
  },
  {
    slug: "find-peak-element",
    description:
      "A peak is an element strictly greater than both of its neighbours; the positions just outside the array count as negative infinity, so the first and last elements only need to beat their single neighbour. In the given array, no two adjacent elements are equal. Print the smallest index that is a peak.",
    inputFormat: "One line: space-separated integers, no two adjacent equal.",
    outputFormat: "A single integer: the smallest index of a peak.",
    constraints: "1 <= n <= 100000, no two adjacent values are equal",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      // The first position where the sequence stops rising is the first peak.
      for (let i = 0; i < a.length - 1; i++) if (a[i] > a[i + 1]) return String(i);
      return String(a.length - 1);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      for (let i = 0; i < a.length; i++) {
        const left = i === 0 ? -Infinity : a[i - 1];
        const right = i === a.length - 1 ? -Infinity : a[i + 1];
        if (a[i] > left && a[i] > right) return String(i);
      }
      return "-1";
    },
    inputs: [
      "1 2 3 1",
      "1 2 1 3 5 6 4",
      "5",
      "1 2",
      "2 1",
      "1 2 3 4 5",
      "5 4 3 2 1",
      "3 4 3 2 1 5 7 6",
      Array.from({ length: 1500 }, (_, i) => (i < 900 ? i : 1800 - i)).join(" "),
    ],
  },
  {
    slug: "capacity-to-ship-packages-within-d-days",
    description:
      "Packages must be shipped in the given order, one ship load per day, and a load can hold any consecutive run of packages whose total weight does not exceed the ship's capacity. Find the smallest ship capacity that gets all packages shipped within the given number of days.",
    inputFormat: "Line 1: space-separated package weights. Line 2: the number of days.",
    outputFormat: "A single integer: the minimum ship capacity.",
    constraints: "1 <= number of packages <= 50000, 1 <= days <= number of packages, 1 <= weight <= 500",
    hint: "// input[0] is the weights line, input[1] is the number of days",
    solve: function solve(input) {
      const [line, dLine] = input.split("\n");
      const w = line.trim().split(/\s+/).map(Number);
      const days = Number(dLine);
      let lo = Math.max(...w);
      let hi = w.reduce((x, y) => x + y, 0);
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        let used = 1;
        let load = 0;
        for (const x of w) {
          if (load + x > mid) {
            used++;
            load = 0;
          }
          load += x;
        }
        if (used <= days) hi = mid;
        else lo = mid + 1;
      }
      return String(lo);
    },
    brute: function brute(input) {
      const [line, dLine] = input.split("\n");
      const w = line.trim().split(/\s+/).map(Number);
      const days = Number(dLine);
      // Test capacities one by one starting from the heaviest single package.
      for (let cap = Math.max(...w); ; cap++) {
        let used = 1;
        let load = 0;
        for (const x of w) {
          if (load + x > cap) {
            used++;
            load = 0;
          }
          load += x;
        }
        if (used <= days) return String(cap);
      }
    },
    inputs: [
      "1 2 3 4 5 6 7 8 9 10\n5",
      "3 2 2 4 1 4\n3",
      "1 2 3 1 1\n4",
      "10\n1",
      "5 5 5 5\n4",
      "5 5 5 5\n1",
      "7 2 5 10 8\n2",
      Array.from({ length: 1200 }, (_, i) => ((i * 53) % 90) + 1).join(" ") + "\n17",
    ],
  },
  {
    slug: "split-array-largest-sum",
    description:
      "Split an array of non-negative integers into exactly m non-empty contiguous pieces so that the largest piece sum is as small as possible, and print that smallest possible largest sum.",
    inputFormat: "Line 1: space-separated non-negative integers. Line 2: the integer m.",
    outputFormat: "A single integer: the minimized largest piece sum.",
    constraints: "1 <= n <= 1000, 1 <= m <= n, 0 <= values <= 10^6",
    hint: "// input[0] is the array line, input[1] is m",
    solve: function solve(input) {
      const [line, mLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const m = Number(mLine);
      let lo = Math.max(...a);
      let hi = a.reduce((x, y) => x + y, 0);
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        let pieces = 1;
        let sum = 0;
        for (const x of a) {
          if (sum + x > mid) {
            pieces++;
            sum = 0;
          }
          sum += x;
        }
        if (pieces <= m) hi = mid;
        else lo = mid + 1;
      }
      return String(lo);
    },
    brute: function brute(input) {
      const [line, mLine] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const m = Number(mLine);
      const n = a.length;
      const prefix = [0];
      for (const x of a) prefix.push(prefix[prefix.length - 1] + x);
      // dp[j][i] = best largest sum when the first i elements are cut into j pieces.
      let prev = new Array(n + 1).fill(Infinity);
      prev[0] = 0;
      for (let j = 1; j <= m; j++) {
        const cur = new Array(n + 1).fill(Infinity);
        for (let i = j; i <= n; i++) {
          for (let k = j - 1; k < i; k++) {
            const cost = Math.max(prev[k], prefix[i] - prefix[k]);
            if (cost < cur[i]) cur[i] = cost;
          }
        }
        prev = cur;
      }
      return String(prev[n]);
    },
    inputs: [
      "7 2 5 10 8\n2",
      "1 2 3 4 5\n2",
      "1 4 4\n3",
      "5\n1",
      "0 0 0\n2",
      "10 5 13 4 8 4 5 11 14 9 16 10 20 8\n8",
      "1 2 3 4 5 6 7 8 9\n9",
      "100 1 1 1 100\n2",
      Array.from({ length: 150 }, (_, i) => ((i * 97) % 500) + 1).join(" ") + "\n7",
    ],
  },
  {
    slug: "single-element-in-a-sorted-array",
    description:
      "In a sorted array every value appears exactly twice, except for one value that appears exactly once. Find and print that single value.",
    inputFormat: "One line: space-separated integers, sorted in non-decreasing order (odd count).",
    outputFormat: "A single integer: the value that appears once.",
    constraints: "1 <= n <= 100000 (n is odd), 0 <= values <= 10^5",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let lo = 0;
      let hi = a.length - 1;
      while (lo < hi) {
        let mid = (lo + hi) >> 1;
        if (mid % 2 === 1) mid--; // always compare at the start of a would-be pair
        if (a[mid] === a[mid + 1]) lo = mid + 2;
        else hi = mid;
      }
      return String(a[lo]);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const count = new Map();
      for (const x of a) count.set(x, (count.get(x) || 0) + 1);
      for (const [value, c] of count) if (c === 1) return String(value);
      return "-1";
    },
    inputs: [
      "1 1 2 3 3 4 4 8 8",
      "3 3 7 7 10 11 11",
      "5",
      "1 1 2",
      "0 1 1",
      "2 2 3 3 4",
      "1 2 2 3 3",
      (() => {
        const arr = [];
        for (let v = 0; v < 749; v++) {
          arr.push(v * 2, v * 2);
          if (v === 400) arr.push(801); // odd, so it can't collide with the even pairs; sorts into the middle
        }
        return arr.sort((x, y) => x - y).join(" ");
      })(),
    ],
  },
];
