export default [
  {
    slug: "merge-two-sorted-lists",
    description:
      "Two singly linked lists are each sorted in non-decreasing order. Merge them into one sorted list by splicing their nodes together, and print the values of the merged list from head to tail. Equal values from the first list come before equal values from the second.",
    inputFormat: "Line 1: the values of the first list, head to tail. Line 2: the values of the second list (both non-empty, space-separated integers).",
    outputFormat: "One line: the merged list's values, space-separated.",
    constraints: "1 <= length of each list <= 50000, -10^9 <= values <= 10^9, both lists sorted",
    hint: "// input[0] and input[1] are the two lists, head first",
    solve: function solve(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const out = [];
      let i = 0;
      let j = 0;
      while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
      while (i < a.length) out.push(a[i++]);
      while (j < b.length) out.push(b[j++]);
      return out.join(" ");
    },
    brute: function brute(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const tagged = [...a.map((v, i) => [v, 0, i]), ...b.map((v, i) => [v, 1, i])];
      tagged.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
      return tagged.map((t) => t[0]).join(" ");
    },
    inputs: [
      "1 2 4\n1 3 4",
      "0\n0",
      "5\n1 2 3",
      "1 2 3\n4 5 6",
      "4 5 6\n1 2 3",
      "-5 -3 0 7\n-4 -3 2 8 9",
      "2 2 2\n2 2",
      Array.from({ length: 800 }, (_, i) => i * 3 - 400).join(" ") + "\n" + Array.from({ length: 900 }, (_, i) => i * 2 - 300).join(" "),
    ],
  },
  {
    slug: "linked-list-cycle",
    description:
      "A singly linked list may loop back on itself: its last node can point to an earlier node instead of ending. You are given the values in order and the position (0-based) of the node the tail connects back to, or -1 if the tail ends the list. Decide whether the list contains a cycle.",
    inputFormat: "Line 1: the node values, head to tail (space-separated). Line 2: pos, the index the tail links to, or -1.",
    outputFormat: "true if the list has a cycle, otherwise false.",
    constraints: "1 <= n <= 100000, -1 <= pos < n",
    hint: "// input[0] is the values line, input[1] is pos",
    solve: function solve(input) {
      const [line, p] = input.split("\n");
      const n = line.trim().split(/\s+/).length;
      const pos = Number(p);
      // next[i] is the index of the node after i; -1 means the list ends.
      const next = (i) => (i === n - 1 ? pos : i + 1);
      let slow = 0;
      let fast = 0;
      while (fast !== -1 && next(fast) !== -1) {
        slow = next(slow);
        fast = next(next(fast));
        if (slow === fast) return "true";
      }
      return "false";
    },
    brute: function brute(input) {
      const [line, p] = input.split("\n");
      const n = line.trim().split(/\s+/).length;
      const pos = Number(p);
      const seen = new Set();
      let cur = 0;
      while (cur !== -1) {
        if (seen.has(cur)) return "true";
        seen.add(cur);
        cur = cur === n - 1 ? pos : cur + 1;
      }
      return "false";
    },
    inputs: [
      "3 2 0 -4\n1",
      "1 2\n0",
      "1\n-1",
      "1\n0",
      "1 2 3 4 5\n-1",
      "1 2 3 4 5\n4",
      "1 2 3 4 5 6 7 8\n3",
      Array.from({ length: 1500 }, (_, i) => i).join(" ") + "\n-1",
      Array.from({ length: 1500 }, (_, i) => i).join(" ") + "\n1000",
    ],
  },
  {
    slug: "linked-list-cycle-ii",
    description:
      "A singly linked list may loop back on itself: its last node can point to an earlier node instead of ending. You are given the values in order and the position (0-based) the tail connects back to, or -1 for no loop. If the list has a cycle, print the index of the node where the cycle begins (the first node you would enter the loop at when walking from the head). Otherwise print -1.",
    inputFormat: "Line 1: the node values, head to tail (space-separated). Line 2: pos, the index the tail links to, or -1.",
    outputFormat: "A single integer: the index of the node where the cycle begins, or -1.",
    constraints: "1 <= n <= 100000, -1 <= pos < n",
    hint: "// input[0] is the values line, input[1] is pos",
    solve: function solve(input) {
      const [line, p] = input.split("\n");
      const n = line.trim().split(/\s+/).length;
      const pos = Number(p);
      const next = (i) => (i === -1 ? -1 : i === n - 1 ? pos : i + 1);
      let slow = 0;
      let fast = 0;
      while (fast !== -1 && next(fast) !== -1) {
        slow = next(slow);
        fast = next(next(fast));
        if (slow === fast) {
          let entry = 0;
          while (entry !== slow) {
            entry = next(entry);
            slow = next(slow);
          }
          return String(entry);
        }
      }
      return "-1";
    },
    brute: function brute(input) {
      const [line, p] = input.split("\n");
      const n = line.trim().split(/\s+/).length;
      const pos = Number(p);
      const seen = new Set();
      let cur = 0;
      while (cur !== -1) {
        if (seen.has(cur)) return String(cur);
        seen.add(cur);
        cur = cur === n - 1 ? pos : cur + 1;
      }
      return "-1";
    },
    inputs: [
      "3 2 0 -4\n1",
      "1 2\n0",
      "1\n-1",
      "1\n0",
      "1 2 3 4 5\n-1",
      "1 2 3 4 5\n4",
      "1 2 3 4 5 6 7 8\n3",
      "1 2 3 4 5 6 7 8 9 10\n7",
      Array.from({ length: 1500 }, (_, i) => i).join(" ") + "\n-1",
      Array.from({ length: 1500 }, (_, i) => i).join(" ") + "\n1000",
    ].slice(0, 10),
  },
  {
    slug: "remove-nth-node-from-end-of-list",
    description:
      "Given a singly linked list and an integer n, remove the n-th node counting from the end of the list (n = 1 means the last node), then print the remaining values from head to tail. If no nodes remain, print the word empty.",
    inputFormat: "Line 1: the node values, head to tail (space-separated). Line 2: the integer n.",
    outputFormat: "One line: the remaining values, space-separated, or 'empty'.",
    constraints: "1 <= length <= 100000, 1 <= n <= length",
    hint: "// input[0] is the values line, input[1] is n",
    solve: function solve(input) {
      const [line, nLine] = input.split("\n");
      const a = line.trim().split(/\s+/);
      const n = Number(nLine);
      // Two runners kept n nodes apart; the leader reaching the end places the follower before the target.
      const dummyIndex = -1;
      let lead = dummyIndex;
      let follow = dummyIndex;
      for (let i = 0; i < n; i++) lead++;
      while (lead < a.length - 1) {
        lead++;
        follow++;
      }
      const removeAt = follow + 1;
      const out = a.filter((_, i) => i !== removeAt);
      return out.length ? out.join(" ") : "empty";
    },
    brute: function brute(input) {
      const [line, nLine] = input.split("\n");
      const a = line.trim().split(/\s+/);
      const out = [...a];
      out.splice(a.length - Number(nLine), 1);
      return out.length ? out.join(" ") : "empty";
    },
    inputs: [
      "1 2 3 4 5\n2",
      "1\n1",
      "1 2\n1",
      "1 2\n2",
      "7 8 9\n3",
      "7 8 9\n1",
      "10 20 30 40 50 60\n4",
      Array.from({ length: 1500 }, (_, i) => i * 2).join(" ") + "\n731",
    ],
  },
  {
    slug: "reorder-list",
    description:
      "Rearrange a singly linked list L0 -> L1 -> ... -> Ln-1 -> Ln into the order L0 -> Ln -> L1 -> Ln-1 -> L2 -> Ln-2 -> ... (alternating between the front and the back, working inwards). Print the values of the rearranged list from head to tail.",
    inputFormat: "One line: the node values, head to tail (space-separated).",
    outputFormat: "One line: the reordered values, space-separated.",
    constraints: "1 <= n <= 50000, -1000 <= values <= 1000",
    hint: "// input[0] is the values line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/);
      const out = [];
      let i = 0;
      let j = a.length - 1;
      let front = true;
      while (i <= j) {
        out.push(front ? a[i++] : a[j--]);
        front = !front;
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/);
      const half = Math.ceil(a.length / 2);
      const first = a.slice(0, half);
      const second = a.slice(half).reverse();
      const out = [];
      for (let i = 0; i < first.length; i++) {
        out.push(first[i]);
        if (i < second.length) out.push(second[i]);
      }
      return out.join(" ");
    },
    inputs: [
      "1 2 3 4",
      "1 2 3 4 5",
      "1",
      "1 2",
      "1 2 3",
      "9 8 7 6 5 4 3 2 1 0",
      "5 5 5 5",
      Array.from({ length: 1500 }, (_, i) => (i * 7) % 1000).join(" "),
    ],
  },
  {
    slug: "add-two-numbers",
    description:
      "Two non-negative integers are stored as linked lists of digits in reverse order (the head holds the ones digit, the next node the tens digit, and so on). Add the two numbers and print the sum in the same reversed-digit form, from the ones digit up.",
    inputFormat: "Line 1: the digits of the first number, ones digit first (space-separated). Line 2: the second number the same way.",
    outputFormat: "One line: the digits of the sum, ones digit first, space-separated (no unnecessary leading zeros at the high end).",
    constraints: "1 <= digits per number <= 100, every digit 0-9, no leading zeros except the number 0 itself",
    hint: "// input[0] and input[1] are the two digit lists, ones digit first",
    solve: function solve(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const out = [];
      let carry = 0;
      for (let i = 0; i < Math.max(a.length, b.length) || carry; i++) {
        const sum = (a[i] || 0) + (b[i] || 0) + carry;
        out.push(sum % 10);
        carry = Math.floor(sum / 10);
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/));
      const toBig = (digits) => BigInt([...digits].reverse().join(""));
      const sum = (toBig(a) + toBig(b)).toString();
      return [...sum].reverse().join(" ");
    },
    inputs: [
      "2 4 3\n5 6 4",
      "0\n0",
      "9 9 9 9 9 9 9\n9 9 9 9",
      "1\n9 9",
      "5\n5",
      "1 8\n0",
      "9 9\n1",
      Array.from({ length: 90 }, (_, i) => (i * 7) % 10).join(" ").replace(/ 0$/, " 3") + "\n" + Array.from({ length: 70 }, (_, i) => (i * 3 + 1) % 10).join(" "),
    ],
  },
];
