export default [
  {
    slug: "spiral-matrix",
    description:
      "Given a matrix, list all of its elements in spiral order: start at the top-left cell, go right along the top row, then down the right column, then left along the bottom row, then up the left column, and keep spiralling inward until every cell has been listed once.",
    inputFormat: "Line 1: rows and cols. Then one line per row with cols space-separated integers.",
    outputFormat: "One line: the elements in spiral order, space-separated.",
    constraints: "1 <= rows, cols <= 100, -1000 <= values <= 1000",
    hint: "// input[0] is 'rows cols', then rows lines of numbers follow",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const m = [];
      for (let i = 1; i <= r; i++) m.push(lines[i].trim().split(/\s+/).map(Number));
      const out = [];
      let top = 0;
      let bottom = r - 1;
      let left = 0;
      let right = c - 1;
      while (top <= bottom && left <= right) {
        for (let j = left; j <= right; j++) out.push(m[top][j]);
        top++;
        for (let i = top; i <= bottom; i++) out.push(m[i][right]);
        right--;
        if (top <= bottom) {
          for (let j = right; j >= left; j--) out.push(m[bottom][j]);
          bottom--;
        }
        if (left <= right) {
          for (let i = bottom; i >= top; i--) out.push(m[i][left]);
          left++;
        }
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const m = [];
      for (let i = 1; i <= r; i++) m.push(lines[i].trim().split(/\s+/).map(Number));
      // Walk cell by cell, turning right whenever the next cell is off-grid or already visited.
      const seen = Array.from({ length: r }, () => new Array(c).fill(false));
      const dr = [0, 1, 0, -1];
      const dc = [1, 0, -1, 0];
      let i = 0;
      let j = 0;
      let d = 0;
      const out = [];
      for (let step = 0; step < r * c; step++) {
        out.push(m[i][j]);
        seen[i][j] = true;
        let ni = i + dr[d];
        let nj = j + dc[d];
        if (ni < 0 || nj < 0 || ni >= r || nj >= c || seen[ni][nj]) {
          d = (d + 1) % 4;
          ni = i + dr[d];
          nj = j + dc[d];
        }
        i = ni;
        j = nj;
      }
      return out.join(" ");
    },
    inputs: [
      "3 3\n1 2 3\n4 5 6\n7 8 9",
      "3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12",
      "1 1\n5",
      "1 4\n1 2 3 4",
      "4 1\n1\n2\n3\n4",
      "2 2\n1 2\n3 4",
      "5 3\n1 2 3\n4 5 6\n7 8 9\n10 11 12\n13 14 15",
      Array.from({ length: 40 }, (_, i) => i).reduce(
        (acc, i) => acc + "\n" + Array.from({ length: 35 }, (_, j) => i * 35 + j).join(" "),
        "40 35",
      ),
    ],
  },
  {
    slug: "rotate-image",
    description:
      "Given a square n by n matrix, rotate it 90 degrees clockwise (the first row becomes the last column, the second row becomes the second-to-last column, and so on) and print the rotated matrix.",
    inputFormat: "Line 1: n. Then n lines with n space-separated integers each.",
    outputFormat: "The rotated matrix: n lines of n space-separated integers.",
    constraints: "1 <= n <= 100, -1000 <= values <= 1000",
    hint: "// input[0] is n, then n lines of numbers follow",
    solve: function solve(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const m = [];
      for (let i = 1; i <= n; i++) m.push(lines[i].trim().split(/\s+/).map(Number));
      // Transpose, then reverse every row.
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) [m[i][j], m[j][i]] = [m[j][i], m[i][j]];
      for (const row of m) row.reverse();
      return m.map((row) => row.join(" ")).join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const m = [];
      for (let i = 1; i <= n; i++) m.push(lines[i].trim().split(/\s+/).map(Number));
      const out = Array.from({ length: n }, () => new Array(n));
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out[j][n - 1 - i] = m[i][j];
      return out.map((row) => row.join(" ")).join("\n");
    },
    inputs: [
      "3\n1 2 3\n4 5 6\n7 8 9",
      "4\n5 1 9 11\n2 4 8 10\n13 3 6 7\n15 14 12 16",
      "1\n7",
      "2\n1 2\n3 4",
      "3\n-1 0 1\n2 -2 3\n0 0 5",
      "5\n" + Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => i * 5 + j).join(" ")).join("\n"),
      "40\n" + Array.from({ length: 40 }, (_, i) => Array.from({ length: 40 }, (_, j) => (i * 40 + j) % 97).join(" ")).join("\n"),
    ],
  },
  {
    slug: "find-the-duplicate-number",
    description:
      "An array holds n + 1 integers, each between 1 and n inclusive, so at least one value must repeat. Exactly one value is the repeated one (it may appear more than twice). Find and print that value.",
    inputFormat: "One line: n + 1 space-separated integers.",
    outputFormat: "A single integer: the repeated value.",
    constraints: "1 <= n <= 100000, every value is in [1, n], exactly one value is repeated",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      // Treat a[i] as a pointer from index i to index a[i] and find the cycle entrance.
      let slow = a[0];
      let fast = a[a[0]];
      while (slow !== fast) {
        slow = a[slow];
        fast = a[a[fast]];
      }
      slow = 0;
      while (slow !== fast) {
        slow = a[slow];
        fast = a[fast];
      }
      return String(slow);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const sorted = [...a].sort((x, y) => x - y);
      for (let i = 1; i < sorted.length; i++) if (sorted[i] === sorted[i - 1]) return String(sorted[i]);
      return "-1";
    },
    inputs: [
      "1 3 4 2 2",
      "3 1 3 4 2",
      "1 1",
      "2 2 2 2 2",
      "1 4 4 2 4",
      "2 5 9 6 9 3 8 9 7 1",
      "1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 20",
      (() => {
        const n = 1500;
        const arr = Array.from({ length: n }, (_, i) => i + 1);
        arr.push(777);
        for (let i = arr.length - 1; i > 0; i--) {
          const j = (i * 7919) % (i + 1);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr.join(" ");
      })(),
    ],
  },
  {
    slug: "first-missing-positive",
    description:
      "Given an unsorted array of integers (which may include zero, negatives and repeated values), find the smallest positive integer that does not appear in it.",
    inputFormat: "One line: space-separated integers.",
    outputFormat: "A single integer: the smallest missing positive integer.",
    constraints: "1 <= n <= 100000, -10^9 <= values <= 10^9",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = a.length;
      // Cyclic placement: try to put value v at index v - 1.
      for (let i = 0; i < n; i++) {
        while (a[i] > 0 && a[i] <= n && a[a[i] - 1] !== a[i]) {
          const t = a[a[i] - 1];
          a[a[i] - 1] = a[i];
          a[i] = t;
        }
      }
      for (let i = 0; i < n; i++) if (a[i] !== i + 1) return String(i + 1);
      return String(n + 1);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const have = new Set(a);
      let x = 1;
      while (have.has(x)) x++;
      return String(x);
    },
    inputs: [
      "1 2 0",
      "3 4 -1 1",
      "7 8 9 11 12",
      "1",
      "2",
      "1 2 3 4 5",
      "-5 -3 0",
      "1 1 1 2 2 4",
      (() => {
        const arr = Array.from({ length: 1500 }, (_, i) => i + 1).filter((v) => v !== 700);
        for (let i = arr.length - 1; i > 0; i--) {
          const j = (i * 104729) % (i + 1);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr.join(" ");
      })(),
    ],
  },
  {
    slug: "sort-colors",
    description:
      "An array contains only the values 0, 1 and 2 (think of them as three colours). Rearrange it so all the 0s come first, then all the 1s, then all the 2s, and print the result.",
    inputFormat: "One line: space-separated values, each 0, 1 or 2.",
    outputFormat: "One line: the sorted array, space-separated.",
    constraints: "1 <= n <= 100000, each value is 0, 1 or 2",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      // One pass with three regions: [0..low) zeros, [low..i) ones, (high..end] twos.
      let low = 0;
      let i = 0;
      let high = a.length - 1;
      while (i <= high) {
        if (a[i] === 0) {
          [a[i], a[low]] = [a[low], a[i]];
          low++;
          i++;
        } else if (a[i] === 2) {
          [a[i], a[high]] = [a[high], a[i]];
          high--;
        } else {
          i++;
        }
      }
      return a.join(" ");
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const count = [0, 0, 0];
      for (const x of a) count[x]++;
      return [...Array(count[0]).fill(0), ...Array(count[1]).fill(1), ...Array(count[2]).fill(2)].join(" ");
    },
    inputs: [
      "2 0 2 1 1 0",
      "2 0 1",
      "0",
      "1 1 1",
      "2 2 2 0 0",
      "1 0",
      "2 1 0 2 1 0 2 1 0",
      Array.from({ length: 1500 }, (_, i) => (i * 7 + (i % 5)) % 3).join(" "),
    ],
  },
  {
    slug: "next-permutation",
    description:
      "Given an arrangement of numbers, print the next arrangement in lexicographic (dictionary) order, comparing element by element. If the given arrangement is already the largest possible one, print the smallest arrangement instead, which is the numbers in ascending order. Repeated values are allowed.",
    inputFormat: "One line: space-separated integers.",
    outputFormat: "One line: the next arrangement, space-separated.",
    constraints: "1 <= n <= 5000, 0 <= values <= 1000",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let i = a.length - 2;
      while (i >= 0 && a[i] >= a[i + 1]) i--;
      if (i >= 0) {
        let j = a.length - 1;
        while (a[j] <= a[i]) j--;
        [a[i], a[j]] = [a[j], a[i]];
      }
      let l = i + 1;
      let r = a.length - 1;
      while (l < r) {
        [a[l], a[r]] = [a[r], a[l]];
        l++;
        r--;
      }
      return a.join(" ");
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      // Find the rightmost position that can be increased using the sorted suffix.
      for (let i = a.length - 2; i >= 0; i--) {
        const suffix = a.slice(i + 1).sort((x, y) => x - y);
        const k = suffix.findIndex((v) => v > a[i]);
        if (k !== -1) {
          const pick = suffix.splice(k, 1)[0];
          // The displaced element rejoins the tail, which then goes in ascending order.
          const rest = [...suffix, a[i]].sort((x, y) => x - y);
          return [...a.slice(0, i), pick, ...rest].join(" ");
        }
      }
      return [...a].sort((x, y) => x - y).join(" ");
    },
    inputs: [
      "1 2 3",
      "3 2 1",
      "1 1 5",
      "1",
      "1 3 2",
      "2 3 1",
      "1 5 1",
      "5 4 7 5 3 2",
      Array.from({ length: 1500 }, (_, i) => (i * 37 + 11) % 101).join(" "),
    ],
  },
];
