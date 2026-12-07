export default [
  {
    slug: "copy-list-with-random-pointer",
    description:
      "Each node of a linked list holds a value, a next pointer, and a random pointer that may point to any node in the list or to nothing. Build a deep copy of the list (brand-new nodes, with the copy's random pointers pointing at nodes of the copy), then print the copy: for every node in order, its value and the VALUE of the node its random pointer targets, or the word null if it has none.",
    inputFormat:
      "Line 1: n, the number of nodes. Then n lines 'value randomIndex', where randomIndex is the 0-based index of the node that node's random pointer targets, or -1 for none.",
    outputFormat: "n lines: 'value randomValue' for each node of the copy, where randomValue is a value or the word null.",
    constraints: "1 <= n <= 1000, -10000 <= value <= 10000, -1 <= randomIndex < n",
    hint: "// input[0] is n; each next line is 'value randomIndex'",
    solve: function solve(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      // Create the new nodes first, then wire the random pointers between them.
      const copies = [];
      const randoms = [];
      for (let i = 1; i <= n; i++) {
        const [v, r] = lines[i].trim().split(/\s+/).map(Number);
        copies.push({ val: v, random: null });
        randoms.push(r);
      }
      for (let i = 0; i < n; i++) copies[i].random = randoms[i] === -1 ? null : copies[randoms[i]];
      return copies.map((node) => node.val + " " + (node.random === null ? "null" : node.random.val)).join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const vals = [];
      const rnd = [];
      for (let i = 1; i <= n; i++) {
        const [v, r] = lines[i].trim().split(/\s+/).map(Number);
        vals.push(v);
        rnd.push(r);
      }
      const out = [];
      for (let i = 0; i < n; i++) out.push(vals[i] + " " + (rnd[i] === -1 ? "null" : vals[rnd[i]]));
      return out.join("\n");
    },
    inputs: [
      "5\n7 -1\n13 0\n11 4\n10 2\n1 0",
      "2\n1 1\n2 1",
      "1\n5 -1",
      "1\n9 0",
      "3\n3 -1\n3 -1\n3 -1",
      "4\n-1 3\n-2 2\n-3 1\n-4 0",
      "3\n1 2\n2 0\n3 1",
      "600\n" + Array.from({ length: 600 }, (_, i) => ((i * 37) % 2001) - 1000 + " " + (i % 7 === 0 ? -1 : (i * 13) % 600)).join("\n"),
    ],
  },
  {
    slug: "lru-cache",
    description:
      "Simulate a Least Recently Used cache with a fixed capacity. 'put key value' stores the value (updating it if the key exists) and marks the key as most recently used; if the cache then holds more keys than its capacity, the least recently used key is evicted. 'get key' prints the key's value and marks it most recently used, or prints -1 if the key is not in the cache.",
    inputFormat: "Line 1: the capacity. Line 2: q, the number of operations. Then q lines, each 'put key value' or 'get key' (integers).",
    outputFormat: "One line per 'get', in order: the value or -1.",
    constraints: "1 <= capacity <= 3000, 1 <= q <= 20000, 0 <= key, value <= 10^5",
    hint: "// input[0] is the capacity, input[1] is q; each following line is one operation",
    solve: function solve(input) {
      const lines = input.split("\n");
      const cap = Number(lines[0]);
      const q = Number(lines[1]);
      const cache = new Map(); // insertion order = recency order (oldest first)
      const out = [];
      for (let i = 2; i < 2 + q; i++) {
        const p = lines[i].trim().split(/\s+/);
        const key = Number(p[1]);
        if (p[0] === "get") {
          if (!cache.has(key)) out.push(-1);
          else {
            const v = cache.get(key);
            cache.delete(key);
            cache.set(key, v);
            out.push(v);
          }
        } else {
          cache.delete(key);
          cache.set(key, Number(p[2]));
          if (cache.size > cap) cache.delete(cache.keys().next().value);
        }
      }
      return out.join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const cap = Number(lines[0]);
      const q = Number(lines[1]);
      // Every entry remembers the step at which it was last used.
      const entries = [];
      const out = [];
      for (let i = 2; i < 2 + q; i++) {
        const p = lines[i].trim().split(/\s+/);
        const key = Number(p[1]);
        const found = entries.find((e) => e.key === key);
        if (p[0] === "get") {
          if (!found) out.push(-1);
          else {
            found.used = i;
            out.push(found.value);
          }
        } else if (found) {
          found.value = Number(p[2]);
          found.used = i;
        } else {
          entries.push({ key, value: Number(p[2]), used: i });
          if (entries.length > cap) {
            let oldest = 0;
            for (let k = 1; k < entries.length; k++) if (entries[k].used < entries[oldest].used) oldest = k;
            entries.splice(oldest, 1);
          }
        }
      }
      return out.join("\n");
    },
    inputs: [
      "2\n9\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4",
      "1\n5\nput 2 1\nget 2\nput 3 2\nget 2\nget 3",
      "2\n6\nput 2 1\nput 2 2\nget 2\nput 1 1\nput 4 1\nget 2",
      "3\n8\nput 1 10\nput 2 20\nput 3 30\nget 1\nput 4 40\nget 2\nget 3\nget 4",
      "2\n3\nget 5\nput 5 1\nget 5",
      "2\n7\nput 1 1\nput 2 2\nput 1 100\nput 3 3\nget 1\nget 2\nget 3",
      (() => {
        const ops = [];
        for (let i = 0; i < 1500; i++) {
          const key = (i * 7 + (i >> 3)) % 40;
          ops.push(i % 3 === 0 ? "put " + key + " " + ((i * 11) % 1000) : "get " + key);
        }
        return "10\n" + ops.length + "\n" + ops.join("\n");
      })(),
    ],
  },
  {
    slug: "merge-k-sorted-lists",
    description:
      "You are given k linked lists, each sorted in non-decreasing order. Merge them into one sorted list and print its values from head to tail.",
    inputFormat: "Line 1: k. Then k lines, each the values of one sorted list (non-empty, space-separated integers).",
    outputFormat: "One line: all values in sorted order, space-separated.",
    constraints: "1 <= k <= 1000, total number of values <= 100000, -10^4 <= values <= 10^4",
    hint: "// input[0] is k; lines 1..k are the lists",
    solve: function solve(input) {
      const lines = input.split("\n");
      const k = Number(lines[0]);
      let lists = [];
      for (let i = 1; i <= k; i++) lists.push(lines[i].trim().split(/\s+/).map(Number));
      const merge = (a, b) => {
        const out = [];
        let i = 0;
        let j = 0;
        while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
        while (i < a.length) out.push(a[i++]);
        while (j < b.length) out.push(b[j++]);
        return out;
      };
      // Merge in rounds, pairing neighbouring lists.
      while (lists.length > 1) {
        const next = [];
        for (let i = 0; i < lists.length; i += 2) next.push(i + 1 < lists.length ? merge(lists[i], lists[i + 1]) : lists[i]);
        lists = next;
      }
      return lists[0].join(" ");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const k = Number(lines[0]);
      const all = [];
      for (let i = 1; i <= k; i++) all.push(...lines[i].trim().split(/\s+/).map(Number));
      return all.sort((x, y) => x - y).join(" ");
    },
    inputs: [
      "3\n1 4 5\n1 3 4\n2 6",
      "1\n5 6 7",
      "2\n1\n1",
      "4\n-5 0 5\n-4 1\n9\n-10 -9 20 21",
      "3\n2 2 2\n2 2\n2",
      "5\n1\n2\n3\n4\n5",
      "5\n5\n4\n3\n2\n1",
      "40\n" + Array.from({ length: 40 }, (_, i) => Array.from({ length: 25 }, (_, j) => j * 41 + i * 3 - 500).join(" ")).join("\n"),
    ],
  },
  {
    slug: "middle-of-the-linked-list",
    description:
      "Given a singly linked list, find its middle node and print the values from that node to the end of the list. If the list has two middle nodes (an even number of nodes), use the second one.",
    inputFormat: "One line: the node values, head to tail (space-separated).",
    outputFormat: "One line: the values from the middle node to the tail, space-separated.",
    constraints: "1 <= n <= 100, 1 <= values <= 100",
    hint: "// input[0] is the values line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/);
      let slow = 0;
      let fast = 0;
      while (fast < a.length && fast + 1 < a.length) {
        slow++;
        fast += 2;
      }
      return a.slice(slow).join(" ");
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/);
      return a.slice(Math.floor(a.length / 2)).join(" ");
    },
    inputs: [
      "1 2 3 4 5",
      "1 2 3 4 5 6",
      "1",
      "1 2",
      "10 20 30",
      "7 7 7 7",
      "5 4 3 2 1 0 9 8",
      Array.from({ length: 99 }, (_, i) => (i % 100) + 1).join(" "),
      Array.from({ length: 100 }, (_, i) => (i % 100) + 1).join(" "),
    ],
  },
  {
    slug: "palindrome-linked-list",
    description:
      "Given the values of a singly linked list from head to tail, decide whether the list reads the same forwards and backwards.",
    inputFormat: "One line: the node values, head to tail (space-separated).",
    outputFormat: "true if the list is a palindrome, otherwise false.",
    constraints: "1 <= n <= 100000, 0 <= values <= 9",
    hint: "// input[0] is the values line",
    solve: function solve(input) {
      const a = input.split("\n")[0].trim().split(/\s+/);
      // Compare the first half with the reversed second half.
      const half = Math.floor(a.length / 2);
      const second = a.slice(a.length - half).reverse();
      for (let i = 0; i < half; i++) if (a[i] !== second[i]) return "false";
      return "true";
    },
    brute: function brute(input) {
      const a = input.split("\n")[0].trim().split(/\s+/);
      return a.join(",") === [...a].reverse().join(",") ? "true" : "false";
    },
    inputs: [
      "1 2 2 1",
      "1 2",
      "1",
      "1 2 1",
      "1 2 3 2 1",
      "1 2 3 4 2 1",
      "9 9 9 9",
      Array.from({ length: 1500 }, (_, i) => Math.min(i, 1499 - i) % 10).join(" "),
      Array.from({ length: 1500 }, (_, i) => (i === 1000 ? 7 : Math.min(i, 1499 - i) % 10)).join(" "),
    ],
  },
  {
    slug: "intersection-of-two-linked-lists",
    description:
      "Two singly linked lists may merge: from some node onward they can share the very same nodes. Every node has a unique id. Each list is given as the sequence of node ids from head to tail; a shared node appears with the same id in both lists, and once the lists merge they stay merged to the end. Print the id of the first node where the lists meet, or -1 if they never share a node.",
    inputFormat: "Line 1: the node ids of list A, head to tail. Line 2: the node ids of list B (space-separated integers).",
    outputFormat: "A single integer: the id of the intersection node, or -1.",
    constraints: "1 <= length of each list <= 100000, node ids are distinct unless the node is shared",
    hint: "// input[0] is list A, input[1] is list B",
    solve: function solve(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      // Align the two lists by their remaining length, then walk them together.
      let i = Math.max(0, a.length - b.length);
      let j = Math.max(0, b.length - a.length);
      while (i < a.length && j < b.length) {
        if (a[i] === b[j]) return String(a[i]);
        i++;
        j++;
      }
      return "-1";
    },
    brute: function brute(input) {
      const [a, b] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const inA = new Set(a);
      for (const id of b) if (inA.has(id)) return String(id);
      return "-1";
    },
    inputs: [
      "41 42 8 9 10\n51 52 53 8 9 10",
      "1 2 3\n4 5 6",
      "1 2 3\n1 2 3",
      "7\n7",
      "1 2 9\n3 9",
      "1 2 3 4 5\n8 9",
      "5 6\n1 2 3 4 5 6",
      "20 21 30 31 32\n40 41 42 43 44 45 30 31 32",
      (() => {
        const tail = Array.from({ length: 700 }, (_, i) => 100000 + i);
        const a = [...Array.from({ length: 400 }, (_, i) => i), ...tail];
        const b = [...Array.from({ length: 600 }, (_, i) => 5000 + i), ...tail];
        return a.join(" ") + "\n" + b.join(" ");
      })(),
    ],
  },
];
