export default [
  {
    slug: "valid-palindrome",
    description:
      "Decide whether a phrase is a palindrome once you ignore everything that is not a letter or a digit and ignore letter case. A phrase that contains no letters or digits at all counts as a palindrome.",
    inputFormat: "One line: the phrase (may contain spaces and punctuation).",
    outputFormat: "true if the cleaned phrase reads the same forwards and backwards, otherwise false.",
    constraints: "1 <= length <= 200000, printable ASCII characters",
    hint: "// input[0] is the whole phrase",
    solve: function solve(input) {
      const s = input.split("\n")[0];
      const isAlnum = (c) => /[a-z0-9]/i.test(c);
      let i = 0;
      let j = s.length - 1;
      while (i < j) {
        while (i < j && !isAlnum(s[i])) i++;
        while (i < j && !isAlnum(s[j])) j--;
        if (s[i].toLowerCase() !== s[j].toLowerCase()) return "false";
        i++;
        j--;
      }
      return "true";
    },
    brute: function brute(input) {
      const s = input.split("\n")[0];
      const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, "");
      return cleaned === [...cleaned].reverse().join("") ? "true" : "false";
    },
    inputs: [
      "A man, a plan, a canal: Panama",
      "race a car",
      ".,",
      "0P",
      "ab_a",
      "Madam, I'm Adam",
      "No 'x' in Nixon",
      "abcdefg",
      "Was it a car or a cat I saw? ".repeat(1) + "!!!",
      "ab".repeat(3000) + "ba".repeat(3000),
      "ab".repeat(3000) + "bb".repeat(3000),
    ].slice(0, 10),
  },
  {
    slug: "two-sum-ii-input-array-is-sorted",
    description:
      "Given an array of integers sorted in non-decreasing order and a target, find two different positions whose values add up to the target and print them as 1-based indices. If several pairs work, print the pair whose first index is smallest and, among those, the one whose second index is smallest. A valid pair is guaranteed to exist.",
    inputFormat: "Line 1: space-separated integers (sorted). Line 2: the target.",
    outputFormat: "Two integers separated by a space: the 1-based indices i < j.",
    constraints: "2 <= n <= 100000, -10^9 <= values, target <= 10^9, at least one valid pair",
    hint: "// input[0] is the array line, input[1] is the target",
    solve: function solve(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const target = Number(t);
      for (let i = 0; i < a.length; i++) {
        // Lower-bound search for the partner value to the right of i.
        let lo = i + 1;
        let hi = a.length;
        const need = target - a[i];
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid] < need) lo = mid + 1;
          else hi = mid;
        }
        if (lo < a.length && a[lo] === need) return i + 1 + " " + (lo + 1);
      }
      return "0 0";
    },
    brute: function brute(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const target = Number(t);
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === target) return i + 1 + " " + (j + 1);
      return "0 0";
    },
    inputs: [
      "2 7 11 15\n9",
      "2 3 4\n6",
      "-1 0\n-1",
      "1 2 3 4 4 9 56 90\n8",
      "5 25 75\n100",
      "1 1 1 1\n2",
      "-10 -5 0 5 10 15\n5",
      "3 3 4 4\n7",
      Array.from({ length: 1500 }, (_, i) => i * 3).join(" ") + "\n2400",
    ],
  },
  {
    slug: "3sum",
    description:
      "Given an array of integers, find every distinct triplet of values (a, b, c) with a + b + c = 0. A triplet is described by its values, so the same set of values is reported only once even if it can be formed from different positions. Print each triplet with its values in ascending order, and print the triplets in ascending lexicographic order (compare first values, then second, then third). If there is no such triplet print the word none.",
    inputFormat: "One line: space-separated integers.",
    outputFormat: "One triplet per line as 'a b c' (ascending), in lexicographic order, or 'none'.",
    constraints: "3 <= n <= 3000, -10^5 <= values <= 10^5",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number).sort((x, y) => x - y);
      const out = [];
      for (let i = 0; i < a.length - 2; i++) {
        if (i > 0 && a[i] === a[i - 1]) continue;
        let l = i + 1;
        let r = a.length - 1;
        while (l < r) {
          const s = a[i] + a[l] + a[r];
          if (s === 0) {
            out.push(a[i] + " " + a[l] + " " + a[r]);
            l++;
            r--;
            while (l < r && a[l] === a[l - 1]) l++;
            while (l < r && a[r] === a[r + 1]) r--;
          } else if (s < 0) l++;
          else r--;
        }
      }
      return out.length ? out.join("\n") : "none";
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const found = new Map();
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++)
          for (let k = j + 1; k < a.length; k++)
            if (a[i] + a[j] + a[k] === 0) {
              const t = [a[i], a[j], a[k]].sort((x, y) => x - y);
              found.set(t.join(" "), t);
            }
      const triples = [...found.values()].sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
      return triples.length ? triples.map((t) => t.join(" ")).join("\n") : "none";
    },
    inputs: [
      "-1 0 1 2 -1 -4",
      "0 1 1",
      "0 0 0",
      "0 0 0 0",
      "-2 0 1 1 2",
      "1 2 3",
      "-4 -2 -2 -2 0 1 2 2 2 3 3 4 4 6 6",
      "3 -1 -7 4 -4 2 2 -2 1 5 -5 0",
      Array.from({ length: 110 }, (_, i) => ((i * 53) % 61) - 30).join(" "),
    ],
  },
  {
    slug: "remove-duplicates-from-sorted-array",
    description:
      "Given an array sorted in non-decreasing order, remove the duplicate values so that each distinct value appears exactly once, keeping the original order. Print how many distinct values there are, followed by the cleaned array.",
    inputFormat: "One line: space-separated integers, sorted in non-decreasing order.",
    outputFormat: "Line 1: the number of distinct values k. Line 2: the k distinct values, space-separated.",
    constraints: "1 <= n <= 100000, -10^9 <= values <= 10^9",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let k = 1;
      for (let i = 1; i < a.length; i++) {
        if (a[i] !== a[k - 1]) {
          a[k] = a[i];
          k++;
        }
      }
      return k + "\n" + a.slice(0, k).join(" ");
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const unique = [];
      for (const x of a) if (!unique.includes(x)) unique.push(x);
      return unique.length + "\n" + unique.join(" ");
    },
    inputs: [
      "1 1 2",
      "0 0 1 1 1 2 2 3 3 4",
      "5",
      "7 7 7 7",
      "-3 -3 -1 0 0 4",
      "1 2 3 4 5",
      "-5 -5 -5 2 2 9 9 9 9 10",
      Array.from({ length: 1500 }, (_, i) => Math.floor(i / 3) - 100).join(" "),
    ],
  },
  {
    slug: "3sum-closest",
    description:
      "Given an array of integers and a target, choose three different positions so that the sum of their values is as close as possible to the target, and print that sum. If two different sums are equally close to the target, print the smaller one.",
    inputFormat: "Line 1: space-separated integers. Line 2: the target.",
    outputFormat: "A single integer: the closest achievable three-element sum.",
    constraints: "3 <= n <= 1000, -1000 <= values <= 1000, -10^4 <= target <= 10^4",
    hint: "// input[0] is the array line, input[1] is the target",
    solve: function solve(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number).sort((x, y) => x - y);
      const target = Number(t);
      let best = null;
      const consider = (s) => {
        if (
          best === null ||
          Math.abs(s - target) < Math.abs(best - target) ||
          (Math.abs(s - target) === Math.abs(best - target) && s < best)
        )
          best = s;
      };
      for (let i = 0; i < a.length - 2; i++) {
        let l = i + 1;
        let r = a.length - 1;
        while (l < r) {
          const s = a[i] + a[l] + a[r];
          consider(s);
          if (s < target) l++;
          else if (s > target) r--;
          else return String(s);
        }
      }
      return String(best);
    },
    brute: function brute(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const target = Number(t);
      let best = null;
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++)
          for (let k = j + 1; k < a.length; k++) {
            const s = a[i] + a[j] + a[k];
            const d = Math.abs(s - target);
            if (best === null || d < best.d || (d === best.d && s < best.s)) best = { s, d };
          }
      return String(best.s);
    },
    inputs: [
      "-1 2 1 -4\n1",
      "0 0 0\n1",
      "1 1 1 0\n-100",
      "1 2 3\n100",
      "-5 -3 4 8\n0",
      "10 20 30 40\n55",
      "1 1 -1 -1 3\n-1",
      "2 4 6 8\n9",
      Array.from({ length: 120 }, (_, i) => ((i * 97) % 401) - 200).join(" ") + "\n17",
    ],
  },
  {
    slug: "4sum",
    description:
      "Given an array of integers and a target, find every distinct quadruplet of values (a, b, c, d) that adds up to the target. A quadruplet is described by its values, so the same set of values is reported once. Print each quadruplet with its values in ascending order, and print the quadruplets in ascending lexicographic order. If there are none, print the word none.",
    inputFormat: "Line 1: space-separated integers. Line 2: the target.",
    outputFormat: "One quadruplet per line as 'a b c d' (ascending), in lexicographic order, or 'none'.",
    constraints: "4 <= n <= 200, -10^9 <= values, target <= 10^9",
    hint: "// input[0] is the array line, input[1] is the target",
    solve: function solve(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number).sort((x, y) => x - y);
      const target = Number(t);
      const out = [];
      for (let i = 0; i < a.length - 3; i++) {
        if (i > 0 && a[i] === a[i - 1]) continue;
        for (let j = i + 1; j < a.length - 2; j++) {
          if (j > i + 1 && a[j] === a[j - 1]) continue;
          let l = j + 1;
          let r = a.length - 1;
          while (l < r) {
            const s = a[i] + a[j] + a[l] + a[r];
            if (s === target) {
              out.push([a[i], a[j], a[l], a[r]].join(" "));
              l++;
              r--;
              while (l < r && a[l] === a[l - 1]) l++;
              while (l < r && a[r] === a[r + 1]) r--;
            } else if (s < target) l++;
            else r--;
          }
        }
      }
      return out.length ? out.join("\n") : "none";
    },
    brute: function brute(input) {
      const [line, t] = input.split("\n");
      const a = line.trim().split(/\s+/).map(Number);
      const target = Number(t);
      const found = new Map();
      for (let i = 0; i < a.length; i++)
        for (let j = i + 1; j < a.length; j++)
          for (let k = j + 1; k < a.length; k++)
            for (let m = k + 1; m < a.length; m++)
              if (a[i] + a[j] + a[k] + a[m] === target) {
                const q = [a[i], a[j], a[k], a[m]].sort((x, y) => x - y);
                found.set(q.join(" "), q);
              }
      const quads = [...found.values()].sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3]);
      return quads.length ? quads.map((q) => q.join(" ")).join("\n") : "none";
    },
    inputs: [
      "1 0 -1 0 -2 2\n0",
      "2 2 2 2 2\n8",
      "1 2 3 4\n100",
      "0 0 0 0\n0",
      "-3 -1 0 2 4 5\n2",
      "1000000000 1000000000 1000000000 1000000000\n4000000000",
      "-2 -1 -1 1 1 2 2\n0",
      "5 5 5 5 5 5\n20",
      Array.from({ length: 36 }, (_, i) => ((i * 13) % 17) - 8).join(" ") + "\n3",
    ],
  },
];
