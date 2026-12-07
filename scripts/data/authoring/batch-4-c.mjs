import { chain, randomTree, serialize } from "./_tree-helpers.mjs";

const TREE_FORMAT =
  "One line: the tree in level-order, values separated by spaces, with the word null for a missing child (children of a null are not listed), for example '3 9 20 null null 15 7'.";

const mirror = (n) => (n ? { v: n.v, l: mirror(n.r), r: mirror(n.l) } : null);

// Sum of the first root-to-leaf path found by always preferring the left child.
const firstLeafSum = (root) => {
  let sum = 0;
  for (let n = root; n; n = n.l || n.r) sum += n.v;
  return sum;
};

export default [
  {
    slug: "binary-tree-maximum-path-sum",
    description:
      "A path in a binary tree is a sequence of nodes where each consecutive pair is connected by a parent-child edge and no node appears twice; it does not have to pass through the root and must contain at least one node. The path sum is the total of the node values along it. Print the largest path sum over all possible paths.",
    inputFormat: TREE_FORMAT,
    outputFormat: "A single integer: the maximum path sum.",
    constraints: "1 <= number of nodes <= 30000, -1000 <= value <= 1000",
    hint: "// input[0] is the tree line: level-order values, 'null' for missing children",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/);
      const root = { v: Number(t[0]), l: null, r: null, gain: 0 };
      const nodes = [root];
      let i = 1;
      for (let h = 0; h < nodes.length && i < t.length; h++) {
        const node = nodes[h];
        if (i < t.length && t[i] !== "null") nodes.push((node.l = { v: Number(t[i]), l: null, r: null, gain: 0 }));
        i++;
        if (i < t.length && t[i] !== "null") nodes.push((node.r = { v: Number(t[i]), l: null, r: null, gain: 0 }));
        i++;
      }
      // Children come after their parent in level order, so sweeping backwards handles children first.
      let best = -Infinity;
      for (let k = nodes.length - 1; k >= 0; k--) {
        const n = nodes[k];
        const left = n.l ? Math.max(0, n.l.gain) : 0;
        const right = n.r ? Math.max(0, n.r.gain) : 0;
        best = Math.max(best, n.v + left + right);
        n.gain = n.v + Math.max(left, right);
      }
      return String(best);
    },
    brute: function brute(input) {
      const toks = input.split("\n")[0].trim().split(/\s+/);
      const val = [Number(toks[0])];
      const adj = [[]];
      const queue = [0];
      let i = 1;
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        const u = queue[h];
        for (let side = 0; side < 2; side++) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              val.push(Number(toks[i]));
              adj.push([u]);
              adj[u].push(val.length - 1);
              queue.push(val.length - 1);
            }
            i++;
          }
        }
      }
      // From every node, explore the whole tree outward and record the sum of the path to each other node.
      let best = -Infinity;
      for (let s = 0; s < val.length; s++) {
        const sum = new Map([[s, val[s]]]);
        const stack = [s];
        while (stack.length) {
          const u = stack.pop();
          best = Math.max(best, sum.get(u));
          for (const w of adj[u]) {
            if (!sum.has(w)) {
              sum.set(w, sum.get(u) + val[w]);
              stack.push(w);
            }
          }
        }
      }
      return String(best);
    },
    inputs: [
      "1 2 3",
      "-10 9 20 null null 15 7",
      "-3",
      "2 -1",
      "-1 -2 -3",
      "5 4 8 11 null 13 4 7 2 null null null 1",
      "1 -2 3",
      "9 6 -3 null null -6 2 null null 2 null -6 -6 -6",
      serialize(randomTree(60, 33, (i, r) => Math.floor(r() * 41) - 25)),
      serialize(randomTree(900, 38, (i, r) => Math.floor(r() * 2001) - 1000)),
    ],
  },
  {
    slug: "serialize-and-deserialize-binary-tree",
    description:
      "Serialization turns a tree into text so it can be stored and rebuilt later. Here the text form is the pre-order traversal (node, then left subtree, then right subtree) in which every missing child is written as #. Read the tree from its level-order input form, then print its pre-order serialization. For example the tree 1 2 3 null null 4 5 becomes '1 2 # # 3 4 # # 5 # #'.",
    inputFormat: TREE_FORMAT,
    outputFormat: "One line: the pre-order serialization, tokens separated by single spaces, with # for each missing child.",
    constraints: "1 <= number of nodes <= 10000, -1000 <= value <= 1000",
    hint: "// input[0] is the tree line: level-order values, 'null' for missing children",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/);
      const root = { v: Number(t[0]), l: null, r: null };
      const nodes = [root];
      let i = 1;
      for (let h = 0; h < nodes.length && i < t.length; h++) {
        const node = nodes[h];
        if (i < t.length && t[i] !== "null") nodes.push((node.l = { v: Number(t[i]), l: null, r: null }));
        i++;
        if (i < t.length && t[i] !== "null") nodes.push((node.r = { v: Number(t[i]), l: null, r: null }));
        i++;
      }
      const out = [];
      const stack = [root];
      while (stack.length) {
        const n = stack.pop();
        if (n === null) out.push("#");
        else {
          out.push(String(n.v));
          stack.push(n.r, n.l); // left is processed first
        }
      }
      return out.join(" ");
    },
    brute: function brute(input) {
      const toks = input.split("\n")[0].trim().split(/\s+/);
      const val = [Number(toks[0])];
      const L = [-1];
      const R = [-1];
      const queue = [0];
      let i = 1;
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        const u = queue[h];
        for (const side of [L, R]) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              val.push(Number(toks[i]));
              L.push(-1);
              R.push(-1);
              side[u] = val.length - 1;
              queue.push(val.length - 1);
            }
            i++;
          }
        }
      }
      const walk = (id) => (id === -1 ? ["#"] : [String(val[id]), ...walk(L[id]), ...walk(R[id])]);
      return walk(0).join(" ");
    },
    inputs: [
      "1 2 3 null null 4 5",
      "1",
      "1 2",
      "1 null 2",
      "-5 -4 -3",
      "1 2 3 4 5 6 7",
      "1 2 null 3 null 4",
      serialize(chain(50, "l", (i) => i - 25)),
      serialize(randomTree(800, 15, (i, r) => Math.floor(r() * 2001) - 1000)),
    ],
  },
  {
    slug: "count-good-nodes-in-binary-tree",
    description:
      "In a binary tree, a node X is called good if no node on the path from the root down to X has a value larger than X's value (the root is always good). Count the good nodes.",
    inputFormat: TREE_FORMAT,
    outputFormat: "A single integer: the number of good nodes.",
    constraints: "1 <= number of nodes <= 100000, -10000 <= value <= 10000",
    hint: "// input[0] is the tree line: level-order values, 'null' for missing children",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/);
      const root = { v: Number(t[0]), l: null, r: null };
      const nodes = [root];
      let i = 1;
      for (let h = 0; h < nodes.length && i < t.length; h++) {
        const node = nodes[h];
        if (i < t.length && t[i] !== "null") nodes.push((node.l = { v: Number(t[i]), l: null, r: null }));
        i++;
        if (i < t.length && t[i] !== "null") nodes.push((node.r = { v: Number(t[i]), l: null, r: null }));
        i++;
      }
      // Carry the largest value seen so far down every path.
      let count = 0;
      const stack = [[root, root.v]];
      while (stack.length) {
        const [n, maxSoFar] = stack.pop();
        if (n.v >= maxSoFar) count++;
        const m = Math.max(maxSoFar, n.v);
        if (n.l) stack.push([n.l, m]);
        if (n.r) stack.push([n.r, m]);
      }
      return String(count);
    },
    brute: function brute(input) {
      const toks = input.split("\n")[0].trim().split(/\s+/);
      const val = [Number(toks[0])];
      const parent = [-1];
      const queue = [0];
      let i = 1;
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        const u = queue[h];
        for (let side = 0; side < 2; side++) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              val.push(Number(toks[i]));
              parent.push(u);
              queue.push(val.length - 1);
            }
            i++;
          }
        }
      }
      // For every node, look up the whole path to the root.
      let count = 0;
      for (let id = 0; id < val.length; id++) {
        let good = true;
        for (let a = parent[id]; a !== -1; a = parent[a]) if (val[a] > val[id]) good = false;
        if (good) count++;
      }
      return String(count);
    },
    inputs: [
      "3 1 4 3 null 1 5",
      "3 3 null 4 2",
      "1",
      "5 4 3 2 1",
      "1 2 3 4 5",
      "2 2 2 2 2 2 2",
      "-1 -2 -3 -1 -4",
      "9 -2 8 null 9 null 10 7",
      serialize(chain(100, "l", (i) => (i * 7) % 31)),
      serialize(randomTree(1500, 27, (i, r) => Math.floor(r() * 200) - 100)),
    ],
  },
  {
    slug: "path-sum",
    description:
      "Given a binary tree and a target sum, decide whether the tree has a root-to-leaf path (a path that starts at the root and ends at a leaf, a node with no children) whose node values add up exactly to the target.",
    inputFormat: "Line 1: the tree in level-order ('null' for missing children). Line 2: the target sum.",
    outputFormat: "true if such a path exists, otherwise false.",
    constraints: "1 <= number of nodes <= 5000, -1000 <= value <= 1000, -10^6 <= target <= 10^6",
    hint: "// input[0] is the tree line, input[1] is the target",
    solve: function solve(input) {
      const [line, tLine] = input.split("\n");
      const t = line.trim().split(/\s+/);
      const target = Number(tLine);
      const root = { v: Number(t[0]), l: null, r: null };
      const nodes = [root];
      let i = 1;
      for (let h = 0; h < nodes.length && i < t.length; h++) {
        const node = nodes[h];
        if (i < t.length && t[i] !== "null") nodes.push((node.l = { v: Number(t[i]), l: null, r: null }));
        i++;
        if (i < t.length && t[i] !== "null") nodes.push((node.r = { v: Number(t[i]), l: null, r: null }));
        i++;
      }
      const stack = [[root, root.v]];
      while (stack.length) {
        const [n, sum] = stack.pop();
        if (!n.l && !n.r && sum === target) return "true";
        if (n.l) stack.push([n.l, sum + n.l.v]);
        if (n.r) stack.push([n.r, sum + n.r.v]);
      }
      return "false";
    },
    brute: function brute(input) {
      const [line, tLine] = input.split("\n");
      const toks = line.trim().split(/\s+/);
      const val = [Number(toks[0])];
      const parent = [-1];
      const hasChild = [false];
      const queue = [0];
      let i = 1;
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        const u = queue[h];
        for (let side = 0; side < 2; side++) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              val.push(Number(toks[i]));
              parent.push(u);
              hasChild.push(false);
              hasChild[u] = true;
              queue.push(val.length - 1);
            }
            i++;
          }
        }
      }
      // For every leaf, add up the values on its way back to the root.
      for (let id = 0; id < val.length; id++) {
        if (hasChild[id]) continue;
        let sum = 0;
        for (let a = id; a !== -1; a = parent[a]) sum += val[a];
        if (sum === Number(tLine)) return "true";
      }
      return "false";
    },
    inputs: [
      "5 4 8 11 null 13 4 7 2 null null null 1\n22",
      "1 2 3\n5",
      "1 2\n1",
      "1\n1",
      "1\n2",
      "-2 null -3\n-5",
      "1 2 3\n3",
      "1 2 3\n4",
      (() => {
        const t = randomTree(1200, 19, (i, r) => Math.floor(r() * 21) - 10);
        return serialize(t) + "\n" + firstLeafSum(t);
      })(),
      (() => {
        const t = randomTree(1200, 19, (i, r) => Math.floor(r() * 21) - 10);
        return serialize(t) + "\n" + (firstLeafSum(t) + 100000);
      })(),
    ],
  },
  {
    slug: "symmetric-tree",
    description:
      "Decide whether a binary tree is symmetric: its left subtree must be a mirror image of its right subtree, meaning the shapes mirror each other and mirrored positions hold equal values.",
    inputFormat: TREE_FORMAT,
    outputFormat: "true if the tree is a mirror of itself around its centre, otherwise false.",
    constraints: "1 <= number of nodes <= 5000, -100 <= value <= 100",
    hint: "// input[0] is the tree line: level-order values, 'null' for missing children",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/);
      const root = { v: Number(t[0]), l: null, r: null };
      const nodes = [root];
      let i = 1;
      for (let h = 0; h < nodes.length && i < t.length; h++) {
        const node = nodes[h];
        if (i < t.length && t[i] !== "null") nodes.push((node.l = { v: Number(t[i]), l: null, r: null }));
        i++;
        if (i < t.length && t[i] !== "null") nodes.push((node.r = { v: Number(t[i]), l: null, r: null }));
        i++;
      }
      const stack = [[root.l, root.r]];
      while (stack.length) {
        const [a, b] = stack.pop();
        if (a === null && b === null) continue;
        if (a === null || b === null || a.v !== b.v) return "false";
        stack.push([a.l, b.r], [a.r, b.l]);
      }
      return "true";
    },
    brute: function brute(input) {
      const toks = input.split("\n")[0].trim().split(/\s+/);
      const val = [Number(toks[0])];
      const L = [-1];
      const R = [-1];
      const queue = [0];
      let i = 1;
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        const u = queue[h];
        for (const side of [L, R]) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              val.push(Number(toks[i]));
              L.push(-1);
              R.push(-1);
              side[u] = val.length - 1;
              queue.push(val.length - 1);
            }
            i++;
          }
        }
      }
      // Text of a subtree read left-first versus right-first; mirror images match exactly.
      const text = (id, leftFirst) => {
        const parts = [];
        const stack = [id];
        while (stack.length) {
          const x = stack.pop();
          if (x === -1) parts.push("#");
          else {
            parts.push("v" + val[x]);
            if (leftFirst) stack.push(R[x], L[x]);
            else stack.push(L[x], R[x]);
          }
        }
        return parts.join(",");
      };
      return text(L[0], true) === text(R[0], false) ? "true" : "false";
    },
    inputs: [
      "1 2 2 3 4 4 3",
      "1 2 2 null 3 null 3",
      "1",
      "1 2 2",
      "1 2 3",
      "1 2 2 2 null 2",
      "1 2 2 null 3 3",
      (() => {
        const half = randomTree(300, 23, (i, r) => Math.floor(r() * 9) + 1);
        return serialize({ v: 1, l: half, r: mirror(half) });
      })(),
      (() => {
        const half = randomTree(300, 23, (i, r) => Math.floor(r() * 9) + 1);
        const other = mirror(half);
        let n = other;
        while (n.l || n.r) n = n.l || n.r;
        n.v += 1;
        return serialize({ v: 1, l: half, r: other });
      })(),
    ],
  },
];
