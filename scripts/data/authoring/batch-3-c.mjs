export default [
  {
    slug: "min-stack",
    description:
      "Simulate a stack that can report its smallest element at any time. 'push x' puts x on top; 'pop' removes the top element; 'top' prints the top element; 'getMin' prints the smallest element currently in the stack. Every pop, top and getMin is applied to a non-empty stack.",
    inputFormat: "Line 1: q, the number of operations. Then q lines, each one of: 'push x', 'pop', 'top', 'getMin'.",
    outputFormat: "One line per 'top' or 'getMin' operation, in order: the answer.",
    constraints: "1 <= q <= 30000, -10^9 <= x <= 10^9",
    hint: "// input[0] is q; each following line is one operation",
    solve: function solve(input) {
      const lines = input.split("\n");
      const q = Number(lines[0]);
      const stack = [];
      const mins = []; // mins[i] is the smallest value among stack[0..i]
      const out = [];
      for (let i = 1; i <= q; i++) {
        const p = lines[i].trim().split(/\s+/);
        if (p[0] === "push") {
          const x = Number(p[1]);
          stack.push(x);
          mins.push(mins.length ? Math.min(mins[mins.length - 1], x) : x);
        } else if (p[0] === "pop") {
          stack.pop();
          mins.pop();
        } else if (p[0] === "top") out.push(stack[stack.length - 1]);
        else out.push(mins[mins.length - 1]);
      }
      return out.join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const q = Number(lines[0]);
      const stack = [];
      const out = [];
      for (let i = 1; i <= q; i++) {
        const p = lines[i].trim().split(/\s+/);
        if (p[0] === "push") stack.push(Number(p[1]));
        else if (p[0] === "pop") stack.length--;
        else if (p[0] === "top") out.push(stack[stack.length - 1]);
        else {
          let m = stack[0];
          for (const v of stack) if (v < m) m = v;
          out.push(m);
        }
      }
      return out.join("\n");
    },
    inputs: [
      "7\npush -2\npush 0\npush -3\ngetMin\npop\ntop\ngetMin",
      "4\npush 5\ntop\ngetMin\npop",
      "6\npush 1\npush 1\npush 1\ngetMin\npop\ngetMin",
      "8\npush 3\npush 7\ngetMin\npush 2\ngetMin\npop\npop\ngetMin",
      "5\npush -1000000000\npush 1000000000\ngetMin\ntop\ngetMin",
      (() => {
        const ops = [];
        let size = 0;
        for (let i = 0; i < 1200; i++) {
          const r = (i * 7919) % 10;
          if (r < 5 || size === 0) {
            ops.push("push " + (((i * 104729) % 2001) - 1000));
            size++;
          } else if (r < 7) {
            ops.push("pop");
            size--;
          } else ops.push(r === 7 ? "top" : "getMin");
        }
        return ops.length + "\n" + ops.join("\n");
      })(),
    ],
  },
  {
    slug: "evaluate-reverse-polish-notation",
    description:
      "Evaluate an arithmetic expression written in Reverse Polish Notation (postfix): each operator applies to the two values just before it. The operators are +, -, *, and /, where division of integers truncates toward zero (7 / -2 is -3). The expression is always valid and never divides by zero.",
    inputFormat: "One line: the tokens separated by single spaces (integers and the operators + - * /).",
    outputFormat: "A single integer: the value of the expression.",
    constraints: "1 <= number of tokens <= 10000; every intermediate value fits in a signed 32-bit integer",
    hint: "// input[0] is the token line",
    solve: function solve(input) {
      const tokens = input.split("\n")[0].trim().split(/\s+/);
      const stack = [];
      for (const t of tokens) {
        if (t === "+" || t === "-" || t === "*" || t === "/") {
          const b = stack.pop();
          const a = stack.pop();
          if (t === "+") stack.push(a + b);
          else if (t === "-") stack.push(a - b);
          else if (t === "*") stack.push(a * b);
          else stack.push(Math.trunc(a / b));
        } else stack.push(Number(t));
      }
      return String(stack[0] === 0 ? 0 : stack[0]);
    },
    brute: function brute(input) {
      const tokens = input.split("\n")[0].trim().split(/\s+/);
      const isOp = (t) => t === "+" || t === "-" || t === "*" || t === "/";
      // Repeatedly find the first operator and replace "a b op" with its result.
      while (tokens.length > 1) {
        const k = tokens.findIndex(isOp);
        const a = Number(tokens[k - 2]);
        const b = Number(tokens[k - 1]);
        const op = tokens[k];
        const r = op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : Math.trunc(a / b);
        tokens.splice(k - 2, 3, String(r === 0 ? 0 : r));
      }
      return String(Number(tokens[0]) === 0 ? 0 : Number(tokens[0]));
    },
    inputs: [
      "2 1 + 3 *",
      "4 13 5 / +",
      "10 6 9 3 + -11 * / * 17 + 5 +",
      "3",
      "7 -2 /",
      "-7 2 /",
      "5 1 2 + 4 * + 3 -",
      "0 5 *",
      "-3 -4 *",
      "1 " + Array.from({ length: 700 }, (_, i) => (i % 5) + 1 + " " + (i % 2 ? "+" : "-")).join(" "),
    ],
  },
  {
    slug: "daily-temperatures",
    description:
      "Given the temperature on each day, produce for every day the number of days you must wait until a strictly warmer day. If no warmer day ever comes, the answer for that day is 0.",
    inputFormat: "One line: space-separated integer temperatures.",
    outputFormat: "One line: the waiting times, space-separated.",
    constraints: "1 <= n <= 100000, 30 <= temperature <= 100",
    hint: "// input[0] is the temperatures line",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const out = new Array(t.length).fill(0);
      const stack = []; // indices of days still waiting for a warmer day
      for (let i = 0; i < t.length; i++) {
        while (stack.length && t[stack[stack.length - 1]] < t[i]) {
          const j = stack.pop();
          out[j] = i - j;
        }
        stack.push(i);
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const t = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const out = [];
      for (let i = 0; i < t.length; i++) {
        let wait = 0;
        for (let j = i + 1; j < t.length; j++) {
          if (t[j] > t[i]) {
            wait = j - i;
            break;
          }
        }
        out.push(wait);
      }
      return out.join(" ");
    },
    inputs: [
      "73 74 75 71 69 72 76 73",
      "30 40 50 60",
      "30 60 90",
      "50",
      "80 70 60 50",
      "70 70 70",
      "55 38 53 81 61 93 97 32 43 78",
      Array.from({ length: 1500 }, (_, i) => 30 + ((i * 37 + (i >> 3)) % 71)).join(" "),
    ],
  },
  {
    slug: "car-fleet",
    description:
      "Several cars drive toward the same target along a one-lane road. Each car starts at a distinct position and has its own constant speed. A car cannot pass another: if a faster car catches up to a slower one ahead of it, it slows down and they travel together as a fleet at the slower speed. A single car also counts as a fleet. Count how many fleets arrive at the target.",
    inputFormat: "Line 1: the target position. Line 2: the starting positions. Line 3: the speeds (same order as the positions).",
    outputFormat: "A single integer: the number of fleets that reach the target.",
    constraints: "1 <= n <= 100000, 0 <= position < target <= 10^6, positions distinct, 1 <= speed <= 10^6",
    hint: "// input[0] is the target, input[1] the positions, input[2] the speeds",
    solve: function solve(input) {
      const lines = input.split("\n");
      const target = Number(lines[0]);
      const pos = lines[1].trim().split(/\s+/).map(Number);
      const spd = lines[2].trim().split(/\s+/).map(Number);
      const cars = pos.map((p, i) => ({ d: target - p, s: spd[i] })).sort((x, y) => x.d - y.d); // nearest to the target first
      // Walking away from the target, a car forms a new fleet only if it arrives strictly later than everyone ahead.
      let fleets = 0;
      let slowest = null;
      for (const c of cars) {
        if (slowest === null || c.d * slowest.s > slowest.d * c.s) {
          fleets++;
          slowest = c;
        }
      }
      return String(fleets);
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const target = Number(lines[0]);
      const pos = lines[1].trim().split(/\s+/).map(Number);
      const spd = lines[2].trim().split(/\s+/).map(Number);
      const n = pos.length;
      // A car's effective arrival time is the latest solo arrival among all cars at or ahead of it.
      const later = (i, j) => (target - pos[i]) * spd[j] > (target - pos[j]) * spd[i]; // i arrives later than j
      const effective = [];
      for (let i = 0; i < n; i++) {
        let worst = i;
        for (let j = 0; j < n; j++) if (pos[j] >= pos[i] && later(j, worst)) worst = j;
        effective.push(worst);
      }
      const reps = [];
      for (const w of effective) {
        const same = reps.some((r) => (target - pos[r]) * spd[w] === (target - pos[w]) * spd[r]);
        if (!same) reps.push(w);
      }
      return String(reps.length);
    },
    inputs: [
      "12\n10 8 0 5 3\n2 4 1 1 3",
      "10\n3\n3",
      "100\n0 2 4\n4 2 1",
      "10\n6 8\n3 2",
      "20\n5 10 15\n1 1 1",
      "10\n0 4 2\n2 1 3",
      "13\n10 2 5 7 4 6 11\n7 5 2 5 1 7 7",
      (() => {
        const n = 900;
        const pos = Array.from({ length: n }, (_, i) => i * 3 + (i % 3));
        const spd = Array.from({ length: n }, (_, i) => ((i * 37) % 23) + 1);
        return "5000\n" + pos.join(" ") + "\n" + spd.join(" ");
      })(),
    ],
  },
  {
    slug: "largest-rectangle-in-histogram",
    description:
      "A histogram is made of adjacent bars of width 1 with the given heights. Find the area of the largest rectangle that fits entirely inside the histogram (it spans a run of consecutive bars and its height is limited by the shortest of them).",
    inputFormat: "One line: the bar heights, space-separated non-negative integers.",
    outputFormat: "A single integer: the largest rectangle area.",
    constraints: "1 <= n <= 100000, 0 <= height <= 10^4",
    hint: "// input[0] is the heights line",
    solve: function solve(input) {
      const h = input.split("\n")[0].trim().split(/\s+/).map(Number);
      h.push(0); // sentinel flushes the stack at the end
      const stack = [];
      let best = 0;
      for (let i = 0; i < h.length; i++) {
        while (stack.length && h[stack[stack.length - 1]] >= h[i]) {
          const height = h[stack.pop()];
          const left = stack.length ? stack[stack.length - 1] : -1;
          best = Math.max(best, height * (i - left - 1));
        }
        stack.push(i);
      }
      return String(best);
    },
    brute: function brute(input) {
      const h = input.split("\n")[0].trim().split(/\s+/).map(Number);
      let best = 0;
      for (let i = 0; i < h.length; i++) {
        let lowest = Infinity;
        for (let j = i; j < h.length; j++) {
          lowest = Math.min(lowest, h[j]);
          best = Math.max(best, lowest * (j - i + 1));
        }
      }
      return String(best);
    },
    inputs: [
      "2 1 5 6 2 3",
      "2 4",
      "5",
      "0",
      "1 1 1 1",
      "6 5 4 3 2 1",
      "1 2 3 4 5 6",
      "2 1 2",
      "0 9 0 9",
      Array.from({ length: 1500 }, (_, i) => ((i * 7919) % 97) + (i % 50 === 0 ? 0 : 3)).join(" "),
    ],
  },
];
