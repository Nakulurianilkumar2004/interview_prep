// Faithful yes/no versions of five dynamic-programming problems.
export default [
  {
    slug: "word-break",
    description:
      "Given a lowercase string s and a dictionary of words, decide whether s can be split into a sequence of one or more dictionary words placed one after another with nothing left over. A dictionary word may be used any number of times.",
    inputFormat: "Line 1: the string s. Line 2: the dictionary words separated by single spaces.",
    outputFormat: "true if s can be segmented into dictionary words, otherwise false.",
    constraints: "1 <= |s| <= 300, 1 <= number of words <= 100, each word has 1 to 20 lowercase letters",
    hint: "// input[0] is s, input[1] holds the dictionary words",
    solve: function solve(input) {
      const [s, w] = input.split("\n");
      const words = new Set(w.trim().split(/\s+/));
      const dp = new Array(s.length + 1).fill(false);
      dp[0] = true;
      for (let i = 1; i <= s.length; i++)
        for (let j = 0; j < i && !dp[i]; j++) if (dp[j] && words.has(s.slice(j, i))) dp[i] = true;
      return dp[s.length] ? "true" : "false";
    },
    brute: function brute(input) {
      const [s, w] = input.split("\n");
      const words = w.trim().split(/\s+/);
      // Breadth-first search over the cut positions that can be reached.
      const seen = new Set([0]);
      const queue = [0];
      while (queue.length) {
        const pos = queue.shift();
        for (const word of words) {
          if (s.startsWith(word, pos)) {
            const next = pos + word.length;
            if (!seen.has(next)) {
              seen.add(next);
              queue.push(next);
            }
          }
        }
      }
      return seen.has(s.length) ? "true" : "false";
    },
    inputs: [
      "leetcode\nleet code",
      "catsandog\ncats dog sand and cat",
      "a\na",
      "aaaaaaa\naaaa aaa",
      "abcd\na abc b cd",
      "cars\ncar ca rs",
      "applepenapple\napple pen",
      "ab".repeat(100) + "\nab a b",
      "a".repeat(250) + "b\na aa aaa",
    ],
  },
  {
    slug: "partition-equal-subset-sum",
    description:
      "Given an array of positive integers, decide whether its elements can be split into two groups with exactly the same sum. Every element must go into exactly one of the two groups.",
    inputFormat: "One line: space-separated positive integers.",
    outputFormat: "true if such a split exists, otherwise false.",
    constraints: "1 <= n <= 200, 1 <= values <= 100",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const total = a.reduce((x, y) => x + y, 0);
      if (total % 2) return "false";
      const half = total / 2;
      const can = new Array(half + 1).fill(false);
      can[0] = true;
      for (const x of a) for (let s = half; s >= x; s--) if (can[s - x]) can[s] = true;
      return can[half] ? "true" : "false";
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const total = a.reduce((x, y) => x + y, 0);
      if (total % 2) return "false";
      // Grow the set of reachable subset sums one element at a time.
      let sums = new Set([0]);
      for (const x of a) {
        const next = new Set(sums);
        for (const s of sums) next.add(s + x);
        sums = next;
      }
      return sums.has(total / 2) ? "true" : "false";
    },
    inputs: [
      "1 5 11 5",
      "1 2 3 5",
      "2",
      "1 1",
      "3 3 3 4 5",
      "100 100 100 100 99",
      "7 7 7 7 7 7",
      "1 2 5",
      Array.from({ length: 120 }, (_, i) => ((i * 37) % 50) + 1).join(" "),
      Array.from({ length: 100 }, () => 2).join(" ") + " 1",
    ],
  },
  {
    slug: "interleaving-string",
    description:
      "Given three strings a, b and c, decide whether c can be formed by interleaving a and b: c must use every character of a and every character of b exactly once, keeping the characters of each original string in their original order, while mixing the two sequences together in any way.",
    inputFormat: "Three lines: a, then b, then c (each a non-empty lowercase string).",
    outputFormat: "true if c is an interleaving of a and b, otherwise false.",
    constraints: "1 <= |a|, |b| <= 100, 1 <= |c| <= 200",
    hint: "// input[0] is a, input[1] is b, input[2] is c",
    solve: function solve(input) {
      const [a, b, c] = input.split("\n");
      if (a.length + b.length !== c.length) return "false";
      const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(false));
      dp[0][0] = true;
      for (let i = 0; i <= a.length; i++) {
        for (let j = 0; j <= b.length; j++) {
          if (i > 0 && dp[i - 1][j] && a[i - 1] === c[i + j - 1]) dp[i][j] = true;
          if (j > 0 && dp[i][j - 1] && b[j - 1] === c[i + j - 1]) dp[i][j] = true;
        }
      }
      return dp[a.length][b.length] ? "true" : "false";
    },
    brute: function brute(input) {
      const [a, b, c] = input.split("\n");
      if (a.length + b.length !== c.length) return "false";
      // Breadth-first search over (characters taken from a, characters taken from b).
      let frontier = new Set(["0,0"]);
      for (let k = 0; k < c.length; k++) {
        const next = new Set();
        for (const state of frontier) {
          const [i, j] = state.split(",").map(Number);
          if (i < a.length && a[i] === c[k]) next.add(i + 1 + "," + j);
          if (j < b.length && b[j] === c[k]) next.add(i + "," + (j + 1));
        }
        frontier = next;
        if (frontier.size === 0) return "false";
      }
      return frontier.has(a.length + "," + b.length) ? "true" : "false";
    },
    inputs: [
      "aabcc\ndbbca\naadbbcbcac",
      "aabcc\ndbbca\naadbbbaccc",
      "a\nb\nab",
      "a\nb\nba",
      "a\nb\nabc",
      "ab\nc\nbac",
      "ab\nab\nabab",
      "ab\nc\nacb",
      "x".repeat(100) + "\n" + "y".repeat(100) + "\n" + "xy".repeat(100),
      "x".repeat(100) + "\n" + "y".repeat(100) + "\n" + "yx".repeat(50) + "xy".repeat(49) + "yy",
    ],
  },
  {
    slug: "regular-expression-matching",
    description:
      "Decide whether a lowercase text matches a whole pattern. In the pattern, '.' matches any single character and '*' means zero or more copies of the character just before it (that character is a letter or '.'). The match must cover the entire text, not just part of it.",
    inputFormat: "Line 1: the text (lowercase letters). Line 2: the pattern (lowercase letters, '.' and '*').",
    outputFormat: "true if the pattern matches the whole text, otherwise false.",
    constraints: "1 <= |text| <= 300, 1 <= |pattern| <= 300; every '*' follows a letter or '.'",
    hint: "// input[0] is the text, input[1] is the pattern",
    solve: function solve(input) {
      const [s, p] = input.split("\n");
      const dp = Array.from({ length: s.length + 1 }, () => new Array(p.length + 1).fill(false));
      dp[0][0] = true;
      for (let j = 2; j <= p.length; j++) if (p[j - 1] === "*") dp[0][j] = dp[0][j - 2];
      for (let i = 1; i <= s.length; i++) {
        for (let j = 1; j <= p.length; j++) {
          if (p[j - 1] === "*") {
            dp[i][j] = dp[i][j - 2] || ((p[j - 2] === "." || p[j - 2] === s[i - 1]) && dp[i - 1][j]);
          } else {
            dp[i][j] = (p[j - 1] === "." || p[j - 1] === s[i - 1]) && dp[i - 1][j - 1];
          }
        }
      }
      return dp[s.length][p.length] ? "true" : "false";
    },
    brute: function brute(input) {
      const [s, p] = input.split("\n");
      // Simulate the pattern as a set of automaton states instead of using a table.
      const tokens = [];
      for (let i = 0; i < p.length; i++) {
        if (p[i + 1] === "*") {
          tokens.push({ c: p[i], star: true });
          i++;
        } else {
          tokens.push({ c: p[i], star: false });
        }
      }
      const close = (set) => {
        let changed = true;
        while (changed) {
          changed = false;
          for (const i of [...set]) {
            if (i < tokens.length && tokens[i].star && !set.has(i + 1)) {
              set.add(i + 1);
              changed = true;
            }
          }
        }
        return set;
      };
      let cur = close(new Set([0]));
      for (const ch of s) {
        const next = new Set();
        for (const i of cur) {
          if (i < tokens.length && (tokens[i].c === "." || tokens[i].c === ch)) next.add(tokens[i].star ? i : i + 1);
        }
        cur = close(next);
      }
      return cur.has(tokens.length) ? "true" : "false";
    },
    inputs: [
      "aa\na",
      "aa\na*",
      "ab\n.*",
      "aab\nc*a*b",
      "mississippi\nmis*is*p*.",
      "ab\n.*c",
      "a\nab*",
      "aaa\nab*a*c*a",
      "a".repeat(200) + "\na*a*a*a*a*",
      "a".repeat(200) + "\na*a*a*a*b",
    ],
  },
  {
    slug: "jump-game",
    description:
      "You are given an array where each entry is the maximum number of positions you can jump forward from that index (you may jump any distance from 0 up to that value). Starting at index 0, decide whether you can reach the last index.",
    inputFormat: "One line: space-separated non-negative integers.",
    outputFormat: "true if the last index is reachable, otherwise false.",
    constraints: "1 <= n <= 10000, 0 <= values <= 100000",
    hint: "// input[0] is the array line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let reach = 0;
      for (let i = 0; i < a.length; i++) {
        if (i > reach) return "false";
        reach = Math.max(reach, i + a[i]);
      }
      return "true";
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      // Mark every index reachable from an already reachable one.
      const ok = new Array(a.length).fill(false);
      ok[0] = true;
      for (let i = 0; i < a.length; i++) {
        if (!ok[i]) continue;
        for (let j = i + 1; j <= Math.min(a.length - 1, i + a[i]); j++) ok[j] = true;
      }
      return ok[a.length - 1] ? "true" : "false";
    },
    inputs: [
      "2 3 1 1 4",
      "3 2 1 0 4",
      "0",
      "0 1",
      "1 0 1",
      "2 0 0",
      "5 0 0 0 0 0",
      "4 0 0 0 0 1",
      Array.from({ length: 1500 }, () => 1).join(" "),
      Array.from({ length: 1500 }, (_, i) => (i === 700 ? 0 : i < 700 ? 1 : 3)).join(" "),
    ],
  },
];
