import { chain, randomTree, serialize } from "./_tree-helpers.mjs";

const TREE_FORMAT =
  "One line: the tree in level-order, values separated by spaces, with the word null for a missing child (children of a null are not listed), for example '3 9 20 null null 15 7'.";

const firstLeafSum = (root) => {
  let sum = 0;
  for (let n = root; n; n = n.l || n.r) sum += n.v;
  return sum;
};

export default [
  {
    slug: "binary-tree-zigzag-level-order-traversal",
    description:
      "Traverse a binary tree level by level in a zigzag pattern: the first level (the root) is read from left to right, the second level from right to left, the third from left to right again, and so on, alternating. Print each level on its own line.",
    inputFormat: TREE_FORMAT,
    outputFormat: "One line per level: that level's values in zigzag order, space-separated.",
    constraints: "1 <= number of nodes <= 100000, -100 <= value <= 100",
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
      let leftToRight = true;
      while (level.length) {
        const values = level.map((n) => n.v);
        rows.push((leftToRight ? values : values.reverse()).join(" "));
        leftToRight = !leftToRight;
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
      // Collect each depth left to right first, then flip every odd depth.
      const rows = [];
      const stack = [[0, 0]];
      while (stack.length) {
        const [id, d] = stack.pop();
        (rows[d] = rows[d] || []).push(val[id]);
        if (R[id] !== -1) stack.push([R[id], d + 1]);
        if (L[id] !== -1) stack.push([L[id], d + 1]);
      }
      return rows.map((r, d) => (d % 2 ? [...r].reverse() : r).join(" ")).join("\n");
    },
    inputs: [
      "3 9 20 null null 15 7",
      "1",
      "1 2 3 4 5 6 7",
      "1 2 3 4 null null 5",
      "1 null 2 null 3 null 4",
      "1 2 null 3 null 4 null 5",
      "10 5 15 3 7 12 18 1 4 6 8",
      serialize(chain(20, "l")),
      serialize(randomTree(600, 29, (i, r) => Math.floor(r() * 200) - 100)),
    ],
  },
  {
    slug: "flatten-binary-tree-to-linked-list",
    description:
      "Flatten a binary tree into a 'linked list' in place: every node's left pointer becomes null and its right pointer points to the next node in the pre-order traversal (node, then left subtree, then right subtree) of the original tree. Print the values you get by starting at the root and following right pointers to the end.",
    inputFormat: TREE_FORMAT,
    outputFormat: "One line: the values along the flattened list, from the root, space-separated.",
    constraints: "1 <= number of nodes <= 100000, -100 <= value <= 100",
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
      // The flattened order is the pre-order of the original tree.
      const out = [];
      const stack = [root];
      while (stack.length) {
        const n = stack.pop();
        out.push(n.v);
        if (n.r) stack.push(n.r);
        if (n.l) stack.push(n.l);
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
      // Really rewire the pointers: move each left subtree to the right, hanging the old right subtree under its last node.
      let cur = 0;
      while (cur !== -1) {
        if (L[cur] !== -1) {
          let tail = L[cur];
          while (R[tail] !== -1) tail = R[tail];
          R[tail] = R[cur];
          R[cur] = L[cur];
          L[cur] = -1;
        }
        cur = R[cur];
      }
      const out = [];
      for (let id = 0; id !== -1; id = R[id]) out.push(val[id]);
      return out.join(" ");
    },
    inputs: [
      "1 2 5 3 4 null 6",
      "0",
      "1 2",
      "1 null 2",
      "1 2 3 4 5 6 7",
      "5 3 8 1 4 7 9",
      "1 2 null 3 null 4",
      serialize(chain(40, "l")),
      serialize(randomTree(1500, 6, (i, r) => Math.floor(r() * 200) - 100)),
    ],
  },
  {
    slug: "binary-tree-inorder-traversal",
    description:
      "Print the in-order traversal of a binary tree: for every node, first the whole left subtree, then the node itself, then the whole right subtree.",
    inputFormat: TREE_FORMAT,
    outputFormat: "One line: the node values in in-order, space-separated.",
    constraints: "1 <= number of nodes <= 100000, -100 <= value <= 100",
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
      const stack = [];
      let cur = root;
      while (cur || stack.length) {
        while (cur) {
          stack.push(cur);
          cur = cur.l;
        }
        cur = stack.pop();
        out.push(cur.v);
        cur = cur.r;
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
      const out = [];
      const walk = (id) => {
        if (id === -1) return;
        walk(L[id]);
        out.push(val[id]);
        walk(R[id]);
      };
      walk(0);
      return out.join(" ");
    },
    inputs: [
      "1 null 2 3",
      "1",
      "1 2",
      "1 null 2",
      "4 2 6 1 3 5 7",
      "3 1 2",
      "5 4 6 3 null null 7 2",
      serialize(chain(60, "l", (i) => i - 30)),
      serialize(randomTree(1400, 16, (i, r) => Math.floor(r() * 200) - 100)),
    ],
  },
  {
    slug: "path-sum-ii",
    description:
      "Given a binary tree and a target sum, find every root-to-leaf path (a path from the root down to a node with no children) whose values add up to the target. Print each such path on its own line, listing the values from the root downward. Print the paths in the order their leaves appear from left to right. If no path works, print the word none.",
    inputFormat: "Line 1: the tree in level-order ('null' for missing children). Line 2: the target sum.",
    outputFormat: "One line per matching path (values from root to leaf, space-separated), leaves ordered left to right, or 'none'.",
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
      const out = [];
      const stack = [[root, [root.v], root.v]];
      while (stack.length) {
        const [n, path, sum] = stack.pop();
        if (!n.l && !n.r) {
          if (sum === target) out.push(path.join(" "));
          continue;
        }
        // Push right first so the left subtree is explored first.
        if (n.r) stack.push([n.r, [...path, n.r.v], sum + n.r.v]);
        if (n.l) stack.push([n.l, [...path, n.l.v], sum + n.l.v]);
      }
      return out.length ? out.join("\n") : "none";
    },
    brute: function brute(input) {
      const [line, tLine] = input.split("\n");
      const toks = line.trim().split(/\s+/);
      const target = Number(tLine);
      const val = [Number(toks[0])];
      const L = [-1];
      const R = [-1];
      const parent = [-1];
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
              parent.push(u);
              side[u] = val.length - 1;
              queue.push(val.length - 1);
            }
            i++;
          }
        }
      }
      // Leaves in left-to-right order come from an in-order style walk; rebuild each path by climbing to the root.
      const leaves = [];
      const walk = (id) => {
        if (id === -1) return;
        if (L[id] === -1 && R[id] === -1) leaves.push(id);
        walk(L[id]);
        walk(R[id]);
      };
      walk(0);
      const out = [];
      for (const leaf of leaves) {
        const path = [];
        for (let a = leaf; a !== -1; a = parent[a]) path.unshift(val[a]);
        if (path.reduce((x, y) => x + y, 0) === target) out.push(path.join(" "));
      }
      return out.length ? out.join("\n") : "none";
    },
    inputs: [
      "5 4 8 11 null 13 4 7 2 null null 5 1\n22",
      "1 2 3\n5",
      "1 2\n0",
      "1 2 3\n10",
      "1\n1",
      "1 2 3 4 5 6 7\n7",
      "1 2 2 3 null null 3\n6",
      "0 1 1 2 1 2 1\n3",
      (() => {
        const t = randomTree(900, 12, (i, r) => Math.floor(r() * 7) - 3);
        return serialize(t) + "\n" + firstLeafSum(t);
      })(),
      (() => {
        const t = randomTree(900, 12, (i, r) => Math.floor(r() * 7) - 3);
        return serialize(t) + "\n" + (firstLeafSum(t) + 1000);
      })(),
    ],
  },
];
