// Batch 6: dynamic programming.
// Deterministic pseudo-random helper used only to build the large inputs.
const rng = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
const randInt = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const randArr = (r, n, lo, hi) => Array.from({ length: n }, () => randInt(r, lo, hi));
const randStr = (r, n, alpha) => Array.from({ length: n }, () => alpha[randInt(r, 0, alpha.length - 1)]).join("");

export default [
  {
    slug: "house-robber-ii",
    description:
      "Houses are arranged in a circle, and house i holds a given amount of money. You may rob any set of houses as long as no two neighbouring houses are both robbed; because the street is circular, the first and the last house are neighbours too. Find the largest total amount you can rob.",
    inputFormat: "A single line of n space-separated non-negative integers: the money in each house, in circular order.",
    outputFormat: "A single integer: the maximum total amount.",
    constraints: "1 <= n <= 100, 0 <= money <= 1000",
    hint: "// a single house is just its own value; otherwise solve two linear problems",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = a.length;
      if (n === 1) return String(a[0]);
      const lin = (lo, hi) => {
        let take = 0, skip = 0;
        for (let i = lo; i <= hi; i++) {
          const nt = skip + a[i];
          skip = Math.max(skip, take);
          take = nt;
        }
        return Math.max(take, skip);
      };
      return String(Math.max(lin(0, n - 2), lin(1, n - 1)));
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = a.length;
      const memo = new Map();
      // i: index, prev: previous taken?, first: first taken?
      const go = (i, prev, first) => {
        if (i === n) return 0;
        const key = i * 4 + (prev ? 2 : 0) + (first ? 1 : 0);
        if (memo.has(key)) return memo.get(key);
        let best = go(i + 1, false, first);
        const lastBlocked = i === n - 1 && first && n > 1;
        if (!prev && !lastBlocked) best = Math.max(best, a[i] + go(i + 1, true, i === 0 ? true : first));
        memo.set(key, best);
        return best;
      };
      return String(go(0, false, false));
    },
    inputs: [
      "2 3 2",
      "1 2 3 1",
      "5",
      "4 9",
      "0 0 0 0",
      "10 1 1 10",
      "7 7 7 7 7 7 7",
      "1 100 1 1 100 1",
      randArr(rng(11), 100, 0, 1000).join(" "),
    ],
  },
  {
    slug: "palindromic-substrings",
    description:
      "Given a lowercase string, count how many of its substrings are palindromes. Substrings are counted by their position (start and end index), so equal substrings occurring at different places are counted separately.",
    inputFormat: "A single line containing the string s.",
    outputFormat: "A single integer: the number of palindromic substrings.",
    constraints: "1 <= |s| <= 1000, lowercase letters only",
    hint: "// expand around each of the 2n-1 centres",
    solve: function solve(input) {
      const s = input.split("\n")[0].trim();
      const n = s.length;
      let c = 0;
      for (let ctr = 0; ctr < 2 * n - 1; ctr++) {
        let l = ctr >> 1, r = l + (ctr & 1);
        while (l >= 0 && r < n && s[l] === s[r]) {
          c++;
          l--;
          r++;
        }
      }
      return String(c);
    },
    brute: function brute(input) {
      const s = input.split("\n")[0].trim();
      const n = s.length;
      let c = 0;
      for (let i = 0; i < n; i++)
        for (let j = i; j < n; j++) {
          let ok = true;
          for (let a = i, b = j; a < b; a++, b--) if (s[a] !== s[b]) { ok = false; break; }
          if (ok) c++;
        }
      return String(c);
    },
    inputs: [
      "abc",
      "aaa",
      "a",
      "ab",
      "abba",
      "racecar",
      "abcdefg",
      "aaaaaaaaaaaaaaaaaaaa",
      randStr(rng(5), 600, "ab"),
    ],
  },
  {
    slug: "decode-ways",
    description:
      "A message of digits was produced by replacing letters with numbers: 'A' -> 1, 'B' -> 2, ..., 'Z' -> 26. Given the digit string, count the number of different ways to split it into groups so that every group is a valid code (no leading zeros, value between 1 and 26). If no valid split exists, the answer is 0.",
    inputFormat: "A single line containing the digit string s.",
    outputFormat: "A single integer: the number of valid decodings.",
    constraints: "1 <= |s| <= 60, digits 0-9 only (the string may start with 0)",
    hint: "// ways[i] depends on one-digit and two-digit endings",
    solve: function solve(input) {
      const s = input.split("\n")[0].trim();
      const n = s.length;
      const dp = new Array(n + 1).fill(0);
      dp[0] = 1;
      for (let i = 1; i <= n; i++) {
        if (s[i - 1] !== "0") dp[i] += dp[i - 1];
        if (i >= 2) {
          const v = Number(s.slice(i - 2, i));
          if (s[i - 2] !== "0" && v >= 10 && v <= 26) dp[i] += dp[i - 2];
        }
      }
      return String(dp[n]);
    },
    brute: function brute(input) {
      const s = input.split("\n")[0].trim();
      const n = s.length;
      const memo = new Map();
      const go = (i) => {
        if (i === n) return 1;
        if (memo.has(i)) return memo.get(i);
        let r = 0;
        if (s[i] !== "0") {
          r += go(i + 1);
          if (i + 1 < n && Number(s[i] + s[i + 1]) <= 26) r += go(i + 2);
        }
        memo.set(i, r);
        return r;
      };
      return String(go(0));
    },
    inputs: [
      "12",
      "226",
      "0",
      "06",
      "10",
      "27",
      "2101",
      "1111111111",
      "100",
      "11111111111111111111111111111111111111111111111111111111111",
    ],
  },
  {
    slug: "coin-change",
    description:
      "You have coins of several denominations, each available in unlimited supply. Determine the smallest number of coins whose values add up exactly to the target amount. If the amount cannot be formed at all, report -1. An amount of 0 needs 0 coins.",
    inputFormat: "Line 1: two integers n and amount. Line 2: n space-separated positive integers, the coin denominations.",
    outputFormat: "A single integer: the fewest coins needed, or -1 if impossible.",
    constraints: "1 <= n <= 12, 1 <= coin <= 1000, 0 <= amount <= 5000",
    hint: "// dp[x] = 1 + min(dp[x - c]) over coins c",
    solve: function solve(input) {
      const L = input.split("\n");
      const amount = Number(L[0].trim().split(/\s+/)[1]);
      const coins = L[1].trim().split(/\s+/).map(Number);
      const dp = new Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (let x = 1; x <= amount; x++)
        for (const c of coins) if (c <= x && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1;
      return String(dp[amount] === Infinity ? -1 : dp[amount]);
    },
    brute: function brute(input) {
      const L = input.split("\n");
      const amount = Number(L[0].trim().split(/\s+/)[1]);
      const coins = L[1].trim().split(/\s+/).map(Number);
      const memo = new Map();
      const go = (rem) => {
        if (rem === 0) return 0;
        if (memo.has(rem)) return memo.get(rem);
        let best = Infinity;
        for (const c of coins) if (c <= rem) best = Math.min(best, 1 + go(rem - c));
        memo.set(rem, best);
        return best;
      };
      const r = go(amount);
      return String(r === Infinity ? -1 : r);
    },
    inputs: [
      "3 11\n1 2 5",
      "1 3\n2",
      "1 0\n7",
      "2 7\n2 4",
      "3 6249\n186 419 83",
      "4 100\n1 5 10 25",
      "3 30\n25 10 1",
      "3 63\n1 21 37",
      "5 4999\n7 13 101 250 999",
    ],
  },
  {
    slug: "maximum-product-subarray",
    description:
      "Given an array of integers, find the contiguous non-empty subarray whose elements have the largest product, and output that product. Zeros and negative numbers may appear; the answer is guaranteed to be below 10^15 in absolute value.",
    inputFormat: "A single line of n space-separated integers.",
    outputFormat: "A single integer: the largest product of any contiguous subarray.",
    constraints: "1 <= n <= 500, -10 <= value <= 10, the answer fits in 10^15",
    hint: "// track both the largest and the smallest product ending at each index",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map((x) => BigInt(x));
      let mx = a[0], mn = a[0], best = a[0];
      for (let i = 1; i < a.length; i++) {
        const x = a[i];
        const c = [x, mx * x, mn * x];
        mx = c.reduce((p, q) => (q > p ? q : p));
        mn = c.reduce((p, q) => (q < p ? q : p));
        if (mx > best) best = mx;
      }
      return best.toString();
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map((x) => BigInt(x));
      let best = a[0];
      for (let i = 0; i < a.length; i++) {
        let p = 1n;
        for (let j = i; j < a.length; j++) {
          p *= a[j];
          if (p > best) best = p;
        }
      }
      return best.toString();
    },
    inputs: [
      "2 3 -2 4",
      "-2 0 -1",
      "-3",
      "0 0 0",
      "-2 -3 -4",
      "2 -5 -2 -4 3",
      "1 1 1 1",
      "-1 -1 -1 -1 -1",
      "0 2 0 3 0 -1 4",
      randArr(rng(21), 400, -1, 1).map((x, i) => (i % 97 === 0 ? 2 : x)).join(" "),
    ],
  },
  {
    slug: "unique-paths",
    description:
      "A robot stands at the top-left cell of an m by n grid and wants to reach the bottom-right cell. In one move it can step either one cell down or one cell right. Count the distinct routes, and print the count modulo 1000000007.",
    inputFormat: "A single line with two integers m (rows) and n (columns).",
    outputFormat: "A single integer: the number of routes modulo 1000000007.",
    constraints: "1 <= m, n <= 1000",
    hint: "// paths[r][c] = paths[r-1][c] + paths[r][c-1]",
    solve: function solve(input) {
      const [m, n] = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const MOD = 1000000007;
      const row = new Array(n).fill(1);
      for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) row[c] = (row[c] + row[c - 1]) % MOD;
      return String(row[n - 1]);
    },
    brute: function brute(input) {
      const [m, n] = input.split("\n")[0].trim().split(/\s+/).map(Number);
      // closed form C(m+n-2, m-1) with exact big integers
      const k = Math.min(m - 1, n - 1);
      const tot = m + n - 2;
      let res = 1n;
      for (let i = 1; i <= k; i++) res = (res * BigInt(tot - k + i)) / BigInt(i);
      return (res % 1000000007n).toString();
    },
    inputs: ["3 7", "3 2", "1 1", "1 10", "10 1", "10 10", "18 18", "100 100", "300 500", "1000 1000"],
  },
  {
    slug: "edit-distance",
    description:
      "Given two lowercase words, find the minimum number of single-character operations needed to turn the first word into the second. The allowed operations are inserting one character, deleting one character, and replacing one character with another.",
    inputFormat: "Line 1: the first word. Line 2: the second word.",
    outputFormat: "A single integer: the minimum number of operations.",
    constraints: "1 <= length of each word <= 300, lowercase letters only",
    hint: "// dp over prefixes (i, j)",
    solve: function solve(input) {
      const L = input.split("\n");
      const a = L[0].trim(), b = L[1].trim();
      const n = a.length, m = b.length;
      let prev = Array.from({ length: m + 1 }, (_, j) => j);
      for (let i = 1; i <= n; i++) {
        const cur = [i];
        for (let j = 1; j <= m; j++) {
          cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        prev = cur;
      }
      return String(prev[m]);
    },
    brute: function brute(input) {
      const L = input.split("\n");
      const a = L[0].trim(), b = L[1].trim();
      const memo = new Map();
      // distance between suffixes a[i..] and b[j..]
      const go = (i, j) => {
        if (i === a.length) return b.length - j;
        if (j === b.length) return a.length - i;
        const key = i * 1000 + j;
        if (memo.has(key)) return memo.get(key);
        let r;
        if (a[i] === b[j]) r = go(i + 1, j + 1);
        else r = 1 + Math.min(go(i + 1, j), go(i, j + 1), go(i + 1, j + 1));
        memo.set(key, r);
        return r;
      };
      return String(go(0, 0));
    },
    inputs: [
      "horse\nros",
      "intention\nexecution",
      "a\na",
      "a\nb",
      "abc\nabc",
      "abcdef\nf",
      "kitten\nsitting",
      "aaaa\nbbbbbb",
      randStr(rng(9), 250, "abc") + "\n" + randStr(rng(10), 280, "abc"),
    ],
  },
  {
    slug: "coin-change-ii",
    description:
      "You have coins of several distinct denominations, each in unlimited supply. Count the number of different combinations of coins that sum to exactly the given amount. Two combinations are the same if they use each denomination the same number of times, regardless of order. Print the count modulo 1000000007. The amount 0 has exactly one combination (use no coins).",
    inputFormat: "Line 1: the integer amount. Line 2: space-separated distinct positive integers, the denominations.",
    outputFormat: "A single integer: the number of combinations modulo 1000000007.",
    constraints: "0 <= amount <= 3000, 1 <= number of coins <= 12, 1 <= coin <= 1000",
    hint: "// loop over coins on the outside so each combination is counted once",
    solve: function solve(input) {
      const L = input.split("\n");
      const amount = Number(L[0].trim());
      const coins = L[1].trim().split(/\s+/).map(Number);
      const MOD = 1000000007;
      const dp = new Array(amount + 1).fill(0);
      dp[0] = 1;
      for (const c of coins) for (let x = c; x <= amount; x++) dp[x] = (dp[x] + dp[x - c]) % MOD;
      return String(dp[amount]);
    },
    brute: function brute(input) {
      const L = input.split("\n");
      const amount = Number(L[0].trim());
      const coins = L[1].trim().split(/\s+/).map(Number);
      const MOD = 1000000007;
      const memo = new Map();
      // ways using coins[i..] to make rem
      const go = (i, rem) => {
        if (rem === 0) return 1;
        if (i === coins.length) return 0;
        const key = i * 4000 + rem;
        if (memo.has(key)) return memo.get(key);
        let r = go(i + 1, rem);
        if (coins[i] <= rem) r = (r + go(i, rem - coins[i])) % MOD;
        memo.set(key, r);
        return r;
      };
      return String(go(0, amount));
    },
    inputs: [
      "5\n1 2 5",
      "3\n2",
      "10\n10",
      "0\n7",
      "7\n3 5",
      "100\n1 5 10 25 50",
      "500\n3 7 11 13",
      "1000\n1 2 5 10 20 50 100",
      "3000\n1 2 3 5 7 11 13 17 19 23 29 31",
    ],
  },
  {
    slug: "target-sum",
    description:
      "Given non-negative integers, place either a plus or a minus sign in front of every number and evaluate the resulting expression. Count how many different sign assignments make the expression equal to the target value. Assignments are distinguished by position, so two zeros contribute separate choices.",
    inputFormat: "Line 1: space-separated non-negative integers. Line 2: the integer target.",
    outputFormat: "A single integer: the number of sign assignments that reach the target.",
    constraints: "1 <= n <= 20, 0 <= value <= 1000, -20000 <= target <= 20000",
    hint: "// equivalent to counting subsets with sum (total + target) / 2",
    solve: function solve(input) {
      const L = input.split("\n");
      const a = L[0].trim().split(/\s+/).map(Number);
      const t = Number(L[1].trim());
      let m = new Map([[0, 1]]);
      for (const x of a) {
        const nm = new Map();
        for (const [s, c] of m) {
          nm.set(s + x, (nm.get(s + x) || 0) + c);
          nm.set(s - x, (nm.get(s - x) || 0) + c);
        }
        m = nm;
      }
      return String(m.get(t) || 0);
    },
    brute: function brute(input) {
      const L = input.split("\n");
      const a = L[0].trim().split(/\s+/).map(Number);
      const t = Number(L[1].trim());
      const go = (i, s) => {
        if (i === a.length) return s === t ? 1 : 0;
        return go(i + 1, s + a[i]) + go(i + 1, s - a[i]);
      };
      return String(go(0, 0));
    },
    inputs: [
      "1 1 1 1 1\n3",
      "1\n1",
      "1\n2",
      "0 0 0 0\n0",
      "5 5 5 5\n0",
      "7 9 3 8 0 2 4 8 3 9\n0",
      "1 2 3 4 5\n-15",
      "100 200 300\n50",
      "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1\n1",
      randArr(rng(41), 20, 0, 50).join(" ") + "\n10",
    ],
  },
  {
    slug: "min-cost-climbing-stairs",
    description:
      "A staircase has n steps and stepping on step i costs a given amount. You may start on step 0 or step 1, and from any step you can climb one or two steps upward. You reach the top once you move past the last step. Find the minimum total cost you must pay (each step you land on is paid once).",
    inputFormat: "A single line of n space-separated non-negative integers: the cost of each step.",
    outputFormat: "A single integer: the minimum total cost to reach the top.",
    constraints: "2 <= n <= 1000, 0 <= cost <= 999",
    hint: "// best[i] = cost[i] + min(best[i-1], best[i-2])",
    solve: function solve(input) {
      const c = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let a = c[0], b = c[1];
      for (let i = 2; i < c.length; i++) {
        const t = c[i] + Math.min(a, b);
        a = b;
        b = t;
      }
      return String(Math.min(a, b));
    },
    brute: function brute(input) {
      const c = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = c.length;
      const memo = new Map();
      // cheapest cost to finish when standing on step i (cost of i not yet paid)
      const go = (i) => {
        if (i >= n) return 0;
        if (memo.has(i)) return memo.get(i);
        const r = c[i] + Math.min(go(i + 1), go(i + 2));
        memo.set(i, r);
        return r;
      };
      return String(Math.min(go(0), go(1)));
    },
    inputs: [
      "10 15 20",
      "1 100 1 1 1 100 1 1 100 1",
      "5 5",
      "0 0 0",
      "9 1",
      "1 2 3 4 5 6",
      "0 999 0 999 0",
      randArr(rng(51), 800, 0, 999).join(" "),
    ],
  },
  {
    slug: "best-time-to-buy-and-sell-stock-with-cooldown",
    description:
      "Given the price of a stock on each day, you may complete as many buy/sell transactions as you like, holding at most one share at a time (sell before buying again). After you sell, you cannot buy on the very next day; one day of cooldown is required. Find the maximum total profit.",
    inputFormat: "A single line of n space-separated non-negative integers: the daily prices.",
    outputFormat: "A single integer: the maximum profit (0 if no profitable trade exists).",
    constraints: "1 <= n <= 1000, 0 <= price <= 1000",
    hint: "// three states: holding, just sold, resting",
    solve: function solve(input) {
      const p = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let hold = -Infinity, sold = 0, rest = 0;
      for (const x of p) {
        const prevSold = sold;
        sold = hold + x;
        hold = Math.max(hold, rest - x);
        rest = Math.max(rest, prevSold);
      }
      return String(Math.max(sold, rest));
    },
    brute: function brute(input) {
      const p = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = p.length;
      const memo = new Map();
      const go = (i, holding) => {
        if (i >= n) return 0;
        const key = i * 2 + (holding ? 1 : 0);
        if (memo.has(key)) return memo.get(key);
        let r;
        if (holding) r = Math.max(go(i + 1, true), p[i] + go(i + 2, false));
        else r = Math.max(go(i + 1, false), -p[i] + go(i + 1, true));
        memo.set(key, r);
        return r;
      };
      return String(go(0, false));
    },
    inputs: [
      "1 2 3 0 2",
      "1",
      "5 4 3 2 1",
      "1 2",
      "2 1 4",
      "3 3 3 3",
      "1 2 4",
      "6 1 6 4 3 0 2",
      randArr(rng(61), 900, 0, 1000).join(" "),
    ],
  },
  {
    slug: "burst-balloons",
    description:
      "There are n balloons in a row, each painted with a number. Bursting a balloon earns coins equal to its number times the numbers of its current left and right neighbours; a missing neighbour (beyond either end) counts as the number 1. After a balloon bursts its neighbours become adjacent. Burst all balloons in the best possible order and report the maximum total coins.",
    inputFormat: "A single line of n space-separated non-negative integers: the balloon numbers.",
    outputFormat: "A single integer: the maximum total coins.",
    constraints: "1 <= n <= 100, 0 <= number <= 100",
    hint: "// think about which balloon is burst LAST inside an interval",
    solve: function solve(input) {
      const nums = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const v = [1, ...nums, 1];
      const n = v.length;
      const dp = Array.from({ length: n }, () => new Array(n).fill(0));
      for (let len = 2; len < n; len++)
        for (let l = 0; l + len < n; l++) {
          const r = l + len;
          let best = 0;
          for (let k = l + 1; k < r; k++) best = Math.max(best, dp[l][k] + dp[k][r] + v[l] * v[k] * v[r]);
          dp[l][r] = best;
        }
      return String(dp[0][n - 1]);
    },
    brute: function brute(input) {
      const nums = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = nums.length;
      if (n <= 8) {
        // try every burst order
        const go = (arr) => {
          if (arr.length === 0) return 0;
          let best = 0;
          for (let i = 0; i < arr.length; i++) {
            const l = i > 0 ? arr[i - 1] : 1;
            const r = i + 1 < arr.length ? arr[i + 1] : 1;
            const rest = arr.slice(0, i).concat(arr.slice(i + 1));
            best = Math.max(best, l * arr[i] * r + go(rest));
          }
          return best;
        };
        return String(go(nums));
      }
      const v = [1, ...nums, 1];
      const memo = new Map();
      // best for open interval (l, r): last balloon burst is k
      const f = (l, r) => {
        if (r - l < 2) return 0;
        const key = l * 200 + r;
        if (memo.has(key)) return memo.get(key);
        let best = 0;
        for (let k = l + 1; k < r; k++) best = Math.max(best, v[l] * v[k] * v[r] + f(l, k) + f(k, r));
        memo.set(key, best);
        return best;
      };
      return String(f(0, v.length - 1));
    },
    inputs: [
      "3 1 5 8",
      "1 5",
      "7",
      "0 0 0",
      "2 2 2 2 2",
      "9 76 64 21",
      "1 2 3 4 5 6 7",
      "100 1 100 1 100 1 100 1",
      "35 16 83 87 84 59 48 41 20 54 99",
      randArr(rng(71), 100, 0, 100).join(" "),
    ],
  },
  {
    slug: "minimum-path-sum",
    description:
      "You are given a grid of non-negative integers. Starting at the top-left cell, walk to the bottom-right cell moving only right or down, collecting the value of every cell you visit (including the first and last). Find the smallest possible total.",
    inputFormat: "Line 1: two integers m and n (rows and columns). Then m lines, each with n space-separated integers.",
    outputFormat: "A single integer: the minimum path sum.",
    constraints: "1 <= m, n <= 60, 0 <= cell <= 99",
    hint: "// best[r][c] = grid[r][c] + min(best from above, best from left)",
    solve: function solve(input) {
      const L = input.split("\n");
      const [m, n] = L[0].trim().split(/\s+/).map(Number);
      const g = [];
      for (let i = 0; i < m; i++) g.push(L[1 + i].trim().split(/\s+/).map(Number));
      const dp = Array.from({ length: m }, () => new Array(n).fill(0));
      for (let r = 0; r < m; r++)
        for (let c = 0; c < n; c++) {
          let best = 0;
          if (r > 0 && c > 0) best = Math.min(dp[r - 1][c], dp[r][c - 1]);
          else if (r > 0) best = dp[r - 1][c];
          else if (c > 0) best = dp[r][c - 1];
          dp[r][c] = g[r][c] + best;
        }
      return String(dp[m - 1][n - 1]);
    },
    brute: function brute(input) {
      const L = input.split("\n");
      const [m, n] = L[0].trim().split(/\s+/).map(Number);
      const g = [];
      for (let i = 0; i < m; i++) g.push(L[1 + i].trim().split(/\s+/).map(Number));
      const memo = new Map();
      // cheapest way from (r, c) to the bottom-right corner
      const go = (r, c) => {
        if (r === m - 1 && c === n - 1) return g[r][c];
        const key = r * 100 + c;
        if (memo.has(key)) return memo.get(key);
        let best = Infinity;
        if (r + 1 < m) best = Math.min(best, go(r + 1, c));
        if (c + 1 < n) best = Math.min(best, go(r, c + 1));
        const res = g[r][c] + best;
        memo.set(key, res);
        return res;
      };
      return String(go(0, 0));
    },
    inputs: [
      "3 3\n1 3 1\n1 5 1\n4 2 1",
      "2 3\n1 2 3\n4 5 6",
      "1 1\n7",
      "1 5\n1 2 3 4 5",
      "4 1\n3\n0\n2\n9",
      "2 2\n0 0\n0 0",
      "3 4\n5 9 6 1\n8 1 2 7\n3 4 9 2",
      (() => {
        const r = rng(81);
        return "60 60\n" + Array.from({ length: 60 }, () => randArr(r, 60, 0, 99).join(" ")).join("\n");
      })(),
    ],
  },
  {
    slug: "triangle",
    description:
      "A triangle of integers is given, where row i (0-indexed) has i + 1 numbers. Start at the single number in the top row and move down one row at a time; from position j in a row you may step to position j or j + 1 in the next row. Find the smallest possible sum of the numbers along such a path from top to bottom.",
    inputFormat: "Line 1: the number of rows n. Then n lines; line i (1-based) holds i space-separated integers.",
    outputFormat: "A single integer: the minimum top-to-bottom path sum.",
    constraints: "1 <= n <= 100, -100 <= value <= 100",
    hint: "// work from the bottom row upward",
    solve: function solve(input) {
      const L = input.split("\n");
      const n = Number(L[0].trim());
      const rows = [];
      for (let i = 0; i < n; i++) rows.push(L[1 + i].trim().split(/\s+/).map(Number));
      const dp = rows[n - 1].slice();
      for (let i = n - 2; i >= 0; i--)
        for (let j = 0; j <= i; j++) dp[j] = rows[i][j] + Math.min(dp[j], dp[j + 1]);
      return String(dp[0]);
    },
    brute: function brute(input) {
      const L = input.split("\n");
      const n = Number(L[0].trim());
      const rows = [];
      for (let i = 0; i < n; i++) rows.push(L[1 + i].trim().split(/\s+/).map(Number));
      const memo = new Map();
      const go = (i, j) => {
        if (i === n - 1) return rows[i][j];
        const key = i * 200 + j;
        if (memo.has(key)) return memo.get(key);
        const r = rows[i][j] + Math.min(go(i + 1, j), go(i + 1, j + 1));
        memo.set(key, r);
        return r;
      };
      return String(go(0, 0));
    },
    inputs: [
      "4\n2\n3 4\n6 5 7\n4 1 8 3",
      "1\n-10",
      "2\n1\n2 3",
      "3\n0\n0 0\n0 0 0",
      "3\n-1\n-2 -3\n-1 -5 -2",
      "4\n1\n100 -100\n100 100 -100\n-100 100 100 100",
      "5\n5\n4 6\n3 7 1\n9 2 8 4\n6 6 6 6 6",
      (() => {
        const r = rng(91);
        return "100\n" + Array.from({ length: 100 }, (_, i) => randArr(r, i + 1, -100, 100).join(" ")).join("\n");
      })(),
    ],
  },
  {
    slug: "jump-game-ii",
    description:
      "You are given an array where entry i is the maximum number of positions you can jump forward from index i (any distance from 1 up to that value). Starting at index 0, find the minimum number of jumps needed to land on the last index. The input is guaranteed to allow reaching the last index. If there is only one element, the answer is 0.",
    inputFormat: "A single line of n space-separated non-negative integers: the maximum jump lengths.",
    outputFormat: "A single integer: the minimum number of jumps.",
    constraints: "1 <= n <= 2000, 0 <= value <= 1000, the last index is always reachable",
    hint: "// greedy by ranges: each jump extends the frontier as far as possible",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let jumps = 0, curEnd = 0, far = 0;
      for (let i = 0; i < a.length - 1; i++) {
        far = Math.max(far, i + a[i]);
        if (i === curEnd) {
          jumps++;
          curEnd = far;
        }
      }
      return String(jumps);
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const n = a.length;
      const dp = new Array(n).fill(Infinity);
      dp[0] = 0;
      for (let i = 1; i < n; i++)
        for (let j = 0; j < i; j++) if (j + a[j] >= i && dp[j] + 1 < dp[i]) dp[i] = dp[j] + 1;
      return String(dp[n - 1]);
    },
    inputs: [
      "2 3 1 1 4",
      "2 3 0 1 4",
      "0",
      "1 1 1 1",
      "5 1 1 1 1",
      "1 2 3",
      "10 0 0 0 0 0 0 0 0 0 0",
      "3 4 3 2 5 4 3",
      Array.from({ length: 1800 }, (_, i) => 1 + ((i * 37) % 11)).join(" "),
    ],
  },
  {
    slug: "coin-change-minimum-coins",
    description:
      "A cashier must hand back an exact sum using coins of the available denominations, with as many coins of each kind as needed. Compute the least number of coins that make exactly that sum. If no combination of the given denominations can produce the sum, print -1. A sum of 0 needs 0 coins.",
    inputFormat: "Line 1: space-separated positive integers, the coin denominations. Line 2: the integer sum to make.",
    outputFormat: "A single integer: the minimum coin count, or -1 if the sum cannot be made.",
    constraints: "1 <= number of denominations <= 12, 1 <= coin <= 1000, 0 <= sum <= 5000",
    hint: "// best[x] = 1 + min(best[x - c]) over every denomination c <= x",
    solve: function solve(input) {
      const L = input.split("\n");
      const coins = L[0].trim().split(/\s+/).map(Number);
      const sum = Number(L[1].trim());
      const best = new Array(sum + 1).fill(-1);
      best[0] = 0;
      for (let x = 1; x <= sum; x++) {
        let b = -1;
        for (const c of coins) {
          if (c <= x && best[x - c] >= 0 && (b < 0 || best[x - c] + 1 < b)) b = best[x - c] + 1;
        }
        best[x] = b;
      }
      return String(best[sum]);
    },
    brute: function brute(input) {
      const L = input.split("\n");
      const coins = L[0].trim().split(/\s+/).map(Number);
      const sum = Number(L[1].trim());
      // breadth-first search over remaining amounts: level = coins used
      const seen = new Set([sum]);
      let frontier = [sum];
      let depth = 0;
      while (frontier.length) {
        if (frontier.includes(0)) return String(depth);
        const next = [];
        for (const r of frontier)
          for (const c of coins) {
            const q = r - c;
            if (q >= 0 && !seen.has(q)) {
              seen.add(q);
              next.push(q);
            }
          }
        frontier = next;
        depth++;
      }
      return "-1";
    },
    inputs: [
      "1 2 5\n11",
      "2\n3",
      "7\n0",
      "5 10\n25",
      "4 6\n9",
      "1 5 10 25\n99",
      "9 6 5 1\n11",
      "3\n3000",
      "186 419 83 408\n6249",
      "7 13 101 250 999 31\n4999",
    ],
  },
];
