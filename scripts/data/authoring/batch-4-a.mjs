import { chain, randomTree, serialize } from "./_tree-helpers.mjs";

const TREE_FORMAT =
  "One line: the tree in level-order, values separated by spaces, with the word null for a missing child (children of a null are not listed), for example '3 9 20 null null 15 7'.";

export default [
  {
    slug: "maximum-depth-of-binary-tree",
    description:
      "Given a binary tree, print its maximum depth: the number of nodes on the longest path that starts at the root and ends at a leaf.",
    inputFormat: TREE_FORMAT,
    outputFormat: "A single integer: the maximum depth.",
    constraints: "1 <= number of nodes <= 100000, -100 <= value <= 100",
    hint: "// input[0] is the tree line: level-order values, 'null' for missing children",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/);
      const queue = [];
      const root = { l: null, r: null };
      queue.push(root);
      let i = 1;
      for (let h = 0; h < queue.length && i < t.length; h++) {
        const node = queue[h];
        if (i < t.length && t[i] !== "null") queue.push((node.l = { l: null, r: null }));
        i++;
        if (i < t.length && t[i] !== "null") queue.push((node.r = { l: null, r: null }));
        i++;
      }
      // Level by level: the number of levels is the depth.
      let level = [root];
      let depth = 0;
      while (level.length) {
        depth++;
        const next = [];
        for (const n of level) {
          if (n.l) next.push(n.l);
          if (n.r) next.push(n.r);
        }
        level = next;
      }
      return String(depth);
    },
    brute: function brute(input) {
      const toks = input.split("\n")[0].trim().split(/\s+/);
      // depth[id] = depth of node id; the answer is the largest.
      const depth = [1];
      const queue = [0];
      let i = 1;
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        const u = queue[h];
        for (let side = 0; side < 2; side++) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              depth.push(depth[u] + 1);
              queue.push(depth.length - 1);
            }
            i++;
          }
        }
      }
      return String(Math.max(...depth));
    },
    inputs: [
      "3 9 20 null null 15 7",
      "1 null 2",
      "1",
      "1 2 3 4 5 6 7",
      "1 2 null 3 null 4",
      serialize(chain(40, "l")),
      serialize(randomTree(300, 11)),
      serialize(chain(1200, "r")),
      serialize(randomTree(1500, 5)),
    ],
  },
  {
    slug: "invert-binary-tree",
    description:
      "Invert a binary tree by swapping the left and right children of every node (a mirror image of the tree), and print the inverted tree in level-order form.",
    inputFormat: TREE_FORMAT,
    outputFormat:
      "The inverted tree in the same level-order form (values separated by spaces, null for missing children, trailing nulls omitted).",
    constraints: "1 <= number of nodes <= 100000, -100 <= value <= 100",
    hint: "// input[0] is the tree line: level-order values, 'null' for missing children",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/);
      const root = { v: Number(t[0]), l: null, r: null };
      const queue = [root];
      let i = 1;
      for (let h = 0; h < queue.length && i < t.length; h++) {
        const node = queue[h];
        if (i < t.length && t[i] !== "null") queue.push((node.l = { v: Number(t[i]), l: null, r: null }));
        i++;
        if (i < t.length && t[i] !== "null") queue.push((node.r = { v: Number(t[i]), l: null, r: null }));
        i++;
      }
      // Swap the children of every node.
      for (const node of queue) [node.l, node.r] = [node.r, node.l];
      const out = [];
      const q = [root];
      for (let h = 0; h < q.length; h++) {
        const n = q[h];
        if (n === null) {
          out.push("null");
          continue;
        }
        out.push(String(n.v));
        q.push(n.l, n.r);
      }
      while (out.length && out[out.length - 1] === "null") out.pop();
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
      // The mirror image is the original tree read with right children before left ones.
      const out = [];
      const q = [0];
      for (let h = 0; h < q.length; h++) {
        const id = q[h];
        if (id === -1) {
          out.push("null");
          continue;
        }
        out.push(String(val[id]));
        q.push(R[id], L[id]);
      }
      while (out.length && out[out.length - 1] === "null") out.pop();
      return out.join(" ");
    },
    inputs: [
      "4 2 7 1 3 6 9",
      "2 1 3",
      "1",
      "1 2",
      "1 null 2",
      "1 2 3 null 4 5 null null 6",
      serialize(chain(60, "l")),
      serialize(randomTree(400, 21, (i, r) => Math.floor(r() * 200) - 100)),
      serialize(randomTree(1500, 3)),
    ],
  },
  {
    slug: "same-tree",
    description:
      "Given two binary trees, decide whether they are identical: the same shape, and the same value in every corresponding node.",
    inputFormat: "Line 1: the first tree. Line 2: the second tree. Each in level-order with 'null' for missing children (children of a null are not listed).",
    outputFormat: "true if the two trees are identical, otherwise false.",
    constraints: "1 <= number of nodes in each tree <= 100000, -10000 <= value <= 10000",
    hint: "// input[0] is the first tree line, input[1] is the second",
    solve: function solve(input) {
      const build = (line) => {
        const t = line.trim().split(/\s+/);
        const root = { v: Number(t[0]), l: null, r: null };
        const queue = [root];
        let i = 1;
        for (let h = 0; h < queue.length && i < t.length; h++) {
          const node = queue[h];
          if (i < t.length && t[i] !== "null") queue.push((node.l = { v: Number(t[i]), l: null, r: null }));
          i++;
          if (i < t.length && t[i] !== "null") queue.push((node.r = { v: Number(t[i]), l: null, r: null }));
          i++;
        }
        return root;
      };
      const [a, b] = input.split("\n").map(build);
      const stack = [[a, b]];
      while (stack.length) {
        const [x, y] = stack.pop();
        if (x === null && y === null) continue;
        if (x === null || y === null || x.v !== y.v) return "false";
        stack.push([x.l, y.l], [x.r, y.r]);
      }
      return "true";
    },
    brute: function brute(input) {
      // Canonical text for a tree: pre-order with an explicit marker for every missing child.
      const canon = (line) => {
        const toks = line.trim().split(/\s+/);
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
        const parts = [];
        const stack = [0];
        while (stack.length) {
          const id = stack.pop();
          if (id === -1) parts.push("#");
          else {
            parts.push("v" + val[id]);
            stack.push(R[id], L[id]);
          }
        }
        return parts.join(",");
      };
      const [a, b] = input.split("\n");
      return canon(a) === canon(b) ? "true" : "false";
    },
    inputs: [
      "1 2 3\n1 2 3",
      "1 2\n1 null 2",
      "1 2 1\n1 1 2",
      "1\n1",
      "1\n2",
      "1 2 null\n1 2",
      "5 4 7 3 null 2 null -1 null 9\n5 4 7 3 null 2 null -1 null 9",
      "5 4 7 3 null 2 null -1 null 9\n5 4 7 3 null 2 null -1 null 8",
      serialize(randomTree(1000, 8)) + "\n" + serialize(randomTree(1000, 8)),
      serialize(randomTree(1000, 8)) + "\n" + serialize(randomTree(1000, 9)),
    ],
  },
  {
    slug: "subtree-of-another-tree",
    description:
      "Given two binary trees, root and sub, decide whether sub appears inside root as a subtree: some node of root, together with ALL of its descendants, forms a tree identical to sub (same shape and values).",
    inputFormat: "Line 1: the tree root. Line 2: the tree sub. Each in level-order with 'null' for missing children.",
    outputFormat: "true if sub is a subtree of root, otherwise false.",
    constraints: "1 <= nodes in root <= 5000, 1 <= nodes in sub <= 1000, -10000 <= value <= 10000",
    hint: "// input[0] is root's tree line, input[1] is sub's tree line",
    solve: function solve(input) {
      const build = (line) => {
        const t = line.trim().split(/\s+/);
        const root = { v: Number(t[0]), l: null, r: null };
        const queue = [root];
        let i = 1;
        for (let h = 0; h < queue.length && i < t.length; h++) {
          const node = queue[h];
          if (i < t.length && t[i] !== "null") queue.push((node.l = { v: Number(t[i]), l: null, r: null }));
          i++;
          if (i < t.length && t[i] !== "null") queue.push((node.r = { v: Number(t[i]), l: null, r: null }));
          i++;
        }
        return { root, nodes: queue };
      };
      const [A, B] = input.split("\n").map(build);
      const same = (x, y) => {
        const stack = [[x, y]];
        while (stack.length) {
          const [p, q] = stack.pop();
          if (p === null && q === null) continue;
          if (p === null || q === null || p.v !== q.v) return false;
          stack.push([p.l, q.l], [p.r, q.r]);
        }
        return true;
      };
      for (const node of A.nodes) if (node.v === B.root.v && same(node, B.root)) return "true";
      return "false";
    },
    brute: function brute(input) {
      // Serialise both trees as text with markers for missing children and look for the pattern.
      const text = (line) => {
        const toks = line.trim().split(/\s+/);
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
        const parts = [];
        const stack = [0];
        while (stack.length) {
          const id = stack.pop();
          if (id === -1) parts.push("#");
          else {
            parts.push("(" + val[id] + ")");
            stack.push(R[id], L[id]);
          }
        }
        return "," + parts.join(",") + ",";
      };
      const [a, b] = input.split("\n");
      return text(a).includes(text(b)) ? "true" : "false";
    },
    inputs: [
      "3 4 5 1 2\n4 1 2",
      "3 4 5 1 2 null null null null 0\n4 1 2",
      "1\n1",
      "1 1\n1",
      "1 2 3\n3",
      "1 2 3\n2 null 4",
      "2 1 3 null 4\n1 null 4",
      "1 2 3 4 5\n2 4 5",
      serialize(randomTree(2000, 2, (i, r) => Math.floor(r() * 3) + 1)) + "\n" + "1 2 3",
      (() => {
        const big = randomTree(1500, 6);
        return serialize(big) + "\n" + serialize(big.l || big);
      })(),
    ],
  },
  {
    slug: "balanced-binary-tree",
    description:
      "A binary tree is height-balanced if, for every node, the heights of its left and right subtrees differ by at most 1. Decide whether the given tree is height-balanced.",
    inputFormat: TREE_FORMAT,
    outputFormat: "true if the tree is height-balanced, otherwise false.",
    constraints: "1 <= number of nodes <= 5000, -10000 <= value <= 10000",
    hint: "// input[0] is the tree line: level-order values, 'null' for missing children",
    solve: function solve(input) {
      const t = input.split("\n")[0].trim().split(/\s+/);
      const root = { l: null, r: null, h: 0 };
      const nodes = [root];
      let i = 1;
      for (let h = 0; h < nodes.length && i < t.length; h++) {
        const node = nodes[h];
        if (i < t.length && t[i] !== "null") nodes.push((node.l = { l: null, r: null, h: 0 }));
        i++;
        if (i < t.length && t[i] !== "null") nodes.push((node.r = { l: null, r: null, h: 0 }));
        i++;
      }
      // Children come after parents in level order, so a reverse sweep sees every child first.
      for (let k = nodes.length - 1; k >= 0; k--) {
        const n = nodes[k];
        const lh = n.l ? n.l.h : 0;
        const rh = n.r ? n.r.h : 0;
        if (Math.abs(lh - rh) > 1) return "false";
        n.h = Math.max(lh, rh) + 1;
      }
      return "true";
    },
    brute: function brute(input) {
      const toks = input.split("\n")[0].trim().split(/\s+/);
      const L = [-1];
      const R = [-1];
      const queue = [0];
      let i = 1;
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        const u = queue[h];
        for (const side of [L, R]) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              L.push(-1);
              R.push(-1);
              side[u] = L.length - 1;
              queue.push(L.length - 1);
            }
            i++;
          }
        }
      }
      // Recompute the height of both subtrees from scratch at every node.
      const height = (id) => {
        if (id === -1) return 0;
        let depth = 0;
        let level = [id];
        while (level.length) {
          depth++;
          const next = [];
          for (const x of level) {
            if (L[x] !== -1) next.push(L[x]);
            if (R[x] !== -1) next.push(R[x]);
          }
          level = next;
        }
        return depth;
      };
      for (let id = 0; id < L.length; id++) if (Math.abs(height(L[id]) - height(R[id])) > 1) return "false";
      return "true";
    },
    inputs: [
      "3 9 20 null null 15 7",
      "1 2 2 3 3 null null 4 4",
      "1",
      "1 2",
      "1 2 3",
      "1 2 null 3",
      "1 null 2 null 3",
      "1 2 3 4 5 6 7 8",
      serialize(chain(30, "l")),
      serialize(randomTree(700, 17)),
    ],
  },
  {
    slug: "binary-tree-level-order-traversal",
    description:
      "Traverse a binary tree level by level, from left to right within each level, and print the values of each level on its own line.",
    inputFormat: TREE_FORMAT,
    outputFormat: "One line per level: that level's values from left to right, space-separated.",
    constraints: "1 <= number of nodes <= 100000, -1000 <= value <= 1000",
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
      const rows = [];
      let level = [root];
      while (level.length) {
        rows.push(level.map((n) => n.v).join(" "));
        const next = [];
        for (const n of level) {
          if (n.l) next.push(n.l);
          if (n.r) next.push(n.r);
        }
        level = next;
      }
      return rows.join("\n");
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
      // Depth-first, remembering the depth of every node, left subtree before right.
      const rows = [];
      const stack = [[0, 0]];
      while (stack.length) {
        const [id, d] = stack.pop();
        (rows[d] = rows[d] || []).push(val[id]);
        if (R[id] !== -1) stack.push([R[id], d + 1]);
        if (L[id] !== -1) stack.push([L[id], d + 1]);
      }
      return rows.map((r) => r.join(" ")).join("\n");
    },
    inputs: [
      "3 9 20 null null 15 7",
      "1",
      "1 2 3 4 5 6 7",
      "1 null 2 null 3",
      "1 2 null 3 null 4",
      "5 -1 8 null 2 7 9",
      serialize(chain(25, "l")),
      serialize(randomTree(500, 4, (i, r) => Math.floor(r() * 2000) - 1000)),
      serialize(randomTree(1500, 12)),
    ],
  },
];
