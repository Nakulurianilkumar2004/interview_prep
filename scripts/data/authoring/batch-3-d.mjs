export default [
  {
    slug: "next-greater-element-i",
    description:
      "You are given two arrays of distinct integers, nums1 and nums2, where every value of nums1 also appears in nums2. For each value x of nums1, look at where x sits in nums2 and find the first larger value to its right in nums2. Print that value, or -1 if there is none.",
    inputFormat: "Line 1: nums1 (space-separated). Line 2: nums2 (space-separated).",
    outputFormat: "One line: the answers for nums1 in order, space-separated.",
    constraints: "1 <= |nums1| <= |nums2| <= 100000, all values distinct, 0 <= values <= 10^4 (nums2 has at most 10001 values)",
    hint: "// input[0] is nums1, input[1] is nums2",
    solve: function solve(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const next = new Map();
      const stack = [];
      for (const x of b) {
        while (stack.length && stack[stack.length - 1] < x) next.set(stack.pop(), x);
        stack.push(x);
      }
      return a.map((x) => (next.has(x) ? next.get(x) : -1)).join(" ");
    },
    brute: function brute(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      return a
        .map((x) => {
          for (let i = b.indexOf(x) + 1; i < b.length; i++) if (b[i] > x) return b[i];
          return -1;
        })
        .join(" ");
    },
    inputs: [
      "4 1 2\n1 3 4 2",
      "2 4\n1 2 3 4",
      "1\n1",
      "1 2 3\n3 2 1",
      "5 9 1\n5 4 9 8 1 7",
      "3\n1 2 3 4 5 6 3",
      "6 5 4\n6 5 4 7",
      (() => {
        const n = 1500;
        const perm = Array.from({ length: n }, (_, i) => (i * 7) % 1499 + 1).filter((v, i, a) => a.indexOf(v) === i);
        const subset = perm.filter((_, i) => i % 3 === 0).reverse();
        return subset.join(" ") + "\n" + perm.join(" ");
      })(),
    ],
  },
  {
    slug: "implement-queue-using-stacks",
    description:
      "Simulate a first-in-first-out queue. 'push x' adds x to the back; 'pop' removes the front element and prints it; 'peek' prints the front element without removing it; 'empty' prints true if the queue has no elements and false otherwise. A pop or peek is only applied to a non-empty queue.",
    inputFormat: "Line 1: q, the number of operations. Then q lines, each one of: 'push x', 'pop', 'peek', 'empty'.",
    outputFormat: "One line per 'pop', 'peek' or 'empty' operation, in order: the value, or true/false.",
    constraints: "1 <= q <= 30000, 1 <= x <= 10^9",
    hint: "// input[0] is q; each following line is one operation",
    solve: function solve(input) {
      const lines = input.split("\n");
      const q = Number(lines[0]);
      const inbox = [];
      const outbox = [];
      const shift = () => {
        if (!outbox.length) while (inbox.length) outbox.push(inbox.pop());
      };
      const out = [];
      for (let i = 1; i <= q; i++) {
        const p = lines[i].trim().split(/\s+/);
        if (p[0] === "push") inbox.push(Number(p[1]));
        else if (p[0] === "pop") {
          shift();
          out.push(outbox.pop());
        } else if (p[0] === "peek") {
          shift();
          out.push(outbox[outbox.length - 1]);
        } else out.push(inbox.length === 0 && outbox.length === 0 ? "true" : "false");
      }
      return out.join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const q = Number(lines[0]);
      const queue = [];
      const out = [];
      for (let i = 1; i <= q; i++) {
        const p = lines[i].trim().split(/\s+/);
        if (p[0] === "push") queue.push(Number(p[1]));
        else if (p[0] === "pop") out.push(queue.shift());
        else if (p[0] === "peek") out.push(queue[0]);
        else out.push(queue.length === 0 ? "true" : "false");
      }
      return out.join("\n");
    },
    inputs: [
      "6\npush 1\npush 2\npeek\npop\nempty\npop",
      "3\nempty\npush 5\nempty",
      "7\npush 1\npush 2\npush 3\npop\npush 4\npop\npeek",
      "5\npush 9\npop\nempty\npush 8\npeek",
      "4\npush 7\npush 7\npop\npop",
      (() => {
        const ops = [];
        let size = 0;
        for (let i = 0; i < 1200; i++) {
          const r = (i * 7919) % 10;
          if (r < 5 || size === 0) {
            ops.push("push " + (((i * 104729) % 1000) + 1));
            size++;
          } else if (r < 7) {
            ops.push("pop");
            size--;
          } else ops.push(r === 7 ? "peek" : "empty");
        }
        return ops.length + "\n" + ops.join("\n");
      })(),
    ],
  },
  {
    slug: "decode-string",
    description:
      "A string is encoded with the rule k[text], which means the text inside the brackets is repeated exactly k times. Encodings can be nested, and plain letters may sit anywhere between them. Decode the string and print the result. The input is always valid and digits only appear as repeat counts.",
    inputFormat: "One line: the encoded string (lowercase letters, digits, [ and ]).",
    outputFormat: "One line: the decoded string.",
    constraints: "1 <= |s| <= 200, repeat counts are between 1 and 300, the decoded length is at most 100000",
    hint: "// input[0] is the encoded string",
    solve: function solve(input) {
      const s = input.split("\n")[0];
      const counts = [];
      const parts = [];
      let cur = "";
      let num = 0;
      for (const c of s) {
        if (c >= "0" && c <= "9") num = num * 10 + Number(c);
        else if (c === "[") {
          counts.push(num);
          parts.push(cur);
          num = 0;
          cur = "";
        } else if (c === "]") {
          cur = parts.pop() + cur.repeat(counts.pop());
        } else cur += c;
      }
      return cur;
    },
    brute: function brute(input) {
      let s = input.split("\n")[0];
      // Expand the innermost bracket group (one with no brackets inside) until none are left.
      const innermost = /(\d+)\[([a-z]*)\]/;
      while (innermost.test(s)) s = s.replace(innermost, (_, k, t) => t.repeat(Number(k)));
      return s;
    },
    inputs: [
      "3[a]2[bc]",
      "3[a2[c]]",
      "2[abc]3[cd]ef",
      "abc3[cd]xyz",
      "a",
      "10[a]",
      "2[2[2[a]]]",
      "1[x]",
      "3[z]2[2[y]pq4[2[jk]e1[f]]]ef",
      "20[ab3[c]d]5[e2[f]]",
    ],
  },
  {
    slug: "asteroid-collision",
    description:
      "Asteroids move along a line. The absolute value of each number is the asteroid's size and its sign is its direction (positive moves right, negative moves left); all move at the same speed. When two asteroids meet, the smaller one explodes, and if they are the same size both explode. Asteroids moving in the same direction never meet. Print the asteroids that remain, in their original order, or the word empty if none remain.",
    inputFormat: "One line: space-separated non-zero integers.",
    outputFormat: "One line: the surviving asteroids, space-separated, or 'empty'.",
    constraints: "1 <= n <= 100000, -1000 <= value <= 1000, value != 0",
    hint: "// input[0] is the asteroids line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      const stack = [];
      for (const x of a) {
        let alive = true;
        while (alive && x < 0 && stack.length && stack[stack.length - 1] > 0) {
          const top = stack[stack.length - 1];
          if (top < -x) stack.pop();
          else if (top === -x) {
            stack.pop();
            alive = false;
          } else alive = false;
        }
        if (alive) stack.push(x);
      }
      return stack.length ? stack.join(" ") : "empty";
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/).map(Number);
      // Keep resolving the first right-moving asteroid that is directly followed by a left-moving one.
      for (;;) {
        let i = 0;
        while (i < a.length - 1 && !(a[i] > 0 && a[i + 1] < 0)) i++;
        if (i >= a.length - 1) break;
        if (a[i] > -a[i + 1]) a.splice(i + 1, 1);
        else if (a[i] < -a[i + 1]) a.splice(i, 1);
        else a.splice(i, 2);
      }
      return a.length ? a.join(" ") : "empty";
    },
    inputs: [
      "5 10 -5",
      "8 -8",
      "10 2 -5",
      "-2 -1 1 2",
      "1 -2 -2 -2",
      "5",
      "-5",
      "1 1 -1 -1",
      "3 5 -6 2 -1 4",
      Array.from({ length: 1500 }, (_, i) => ((i * 7919) % 41) * ((i * 31) % 3 === 0 ? -1 : 1) + ((i * 7919) % 41 === 0 ? 1 : 0)).join(" "),
    ],
  },
];
