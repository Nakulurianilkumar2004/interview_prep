import { chain, inorder, preorder, randomBst, randomTree, rng, serialize, allValues } from "./_tree-helpers.mjs";

const TREE_FORMAT =
  "One line: the tree in level-order, values separated by spaces, with the word null for a missing child (children of a null are not listed), for example '3 9 20 null null 15 7'.";

// A random tree whose values are distinct (a shuffled 1..n).
const distinctTree = (n, seed) => {
  const rand = rng(seed + 1000);
  const values = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return randomTree(n, seed, (i) => values[i]);
};

export default [
  {
    slug: "binary-tree-right-side-view",
    description:
      "Imagine standing on the right side of a binary tree looking at it. Print the values of the nodes you can see, ordered from the top level to the bottom: for each level, the rightmost node of that level.",
    inputFormat: TREE_FORMAT,
    outputFormat: "One line: the visible values from top to bottom, space-separated.",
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
      let level = [root];
      while (level.length) {
        out.push(level[level.length - 1].v);
        const next = [];
        for (const n of level) {
          if (n.l) next.push(n.l);
          if (n.r) next.push(n.r);
        }
        level = next;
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
      // Depth-first visiting right children first: the first node seen at each depth is the visible one.
      const seen = [];
      const stack = [[0, 0]];
      while (stack.length) {
        const [id, d] = stack.pop();
        if (seen[d] === undefined) seen[d] = val[id];
        if (L[id] !== -1) stack.push([L[id], d + 1]);
        if (R[id] !== -1) stack.push([R[id], d + 1]);
      }
      return seen.join(" ");
    },
    inputs: [
      "1 2 3 null 5 null 4",
      "1 null 3",
      "1",
      "1 2",
      "1 2 3 4",
      "1 2 3 4 5 6 7",
      "5 3 8 1 4 null 9 null null 2",
      serialize(chain(30, "l")),
      serialize(randomTree(1500, 14, (i, r) => Math.floor(r() * 200) - 100)),
    ],
  },
  {
    slug: "lowest-common-ancestor-of-a-binary-tree",
    description:
      "In a binary tree whose node values are all different, the lowest common ancestor (LCA) of two nodes p and q is the deepest node that has both p and q in its subtree (a node counts as being in its own subtree). Print the value of the LCA. Both p and q are guaranteed to be in the tree.",
    inputFormat: "Line 1: the tree in level-order ('null' for missing children). Line 2: the two values p and q.",
    outputFormat: "A single integer: the value of the lowest common ancestor.",
    constraints: "2 <= number of nodes <= 5000, all values distinct, p != q and both exist",
    hint: "// input[0] is the tree line, input[1] is 'p q'",
    solve: function solve(input) {
      const [line, pq] = input.split("\n");
      const t = line.trim().split(/\s+/);
      const [p, q] = pq.trim().split(/\s+/).map(Number);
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
      // Post-order: a node is the answer when p and q are found in different subtrees (or it is one of them).
      const find = (n) => {
        if (!n) return null;
        if (n.v === p || n.v === q) return n;
        const left = find(n.l);
        const right = find(n.r);
        if (left && right) return n;
        return left || right;
      };
      return String(find(root).v);
    },
    brute: function brute(input) {
      const [line, pq] = input.split("\n");
      const toks = line.trim().split(/\s+/);
      const [p, q] = pq.trim().split(/\s+/).map(Number);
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
      const pathToRoot = (v) => {
        const path = [];
        for (let id = val.indexOf(v); id !== -1; id = parent[id]) path.push(id);
        return path;
      };
      const ancestorsOfP = new Set(pathToRoot(p));
      for (const id of pathToRoot(q)) if (ancestorsOfP.has(id)) return String(val[id]);
      return "-1";
    },
    inputs: [
      "3 5 1 6 2 0 8 null null 7 4\n5 1",
      "3 5 1 6 2 0 8 null null 7 4\n5 4",
      "1 2\n1 2",
      "1 2 3 4 5 6 7\n4 5",
      "1 2 3 4 5 6 7\n4 7",
      "1 2 3 4 5 6 7\n6 3",
      "10 5 15 3 7 null 20\n3 20",
      serialize(chain(100, "l")) + "\n100 42",
      (() => {
        const t = distinctTree(1200, 31);
        return serialize(t) + "\n" + allValues(t)[300] + " " + allValues(t)[900];
      })(),
    ],
  },
  {
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    description:
      "In a binary search tree (every left descendant is smaller than a node and every right descendant is larger), the lowest common ancestor of two nodes p and q is the deepest node that has both in its subtree (a node counts as being in its own subtree). Print the value of the LCA. Both p and q are guaranteed to be in the tree.",
    inputFormat: "Line 1: the BST in level-order ('null' for missing children). Line 2: the two values p and q.",
    outputFormat: "A single integer: the value of the lowest common ancestor.",
    constraints: "2 <= number of nodes <= 5000, all values distinct, p != q and both exist",
    hint: "// input[0] is the tree line, input[1] is 'p q'",
    solve: function solve(input) {
      const [line, pq] = input.split("\n");
      const t = line.trim().split(/\s+/);
      const [p, q] = pq.trim().split(/\s+/).map(Number);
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
      // Walk down from the root: stop where p and q fall on different sides.
      let cur = root;
      while (cur) {
        if (p < cur.v && q < cur.v) cur = cur.l;
        else if (p > cur.v && q > cur.v) cur = cur.r;
        else return String(cur.v);
      }
      return "-1";
    },
    brute: function brute(input) {
      const [line, pq] = input.split("\n");
      const toks = line.trim().split(/\s+/);
      const [p, q] = pq.trim().split(/\s+/).map(Number);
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
      const chainOf = (v) => {
        const c = [];
        for (let id = val.indexOf(v); id !== -1; id = parent[id]) c.unshift(id);
        return c;
      };
      const a = chainOf(p);
      const b = chainOf(q);
      let k = 0;
      while (k < a.length && k < b.length && a[k] === b[k]) k++;
      return String(val[a[k - 1]]);
    },
    inputs: [
      "6 2 8 0 4 7 9 null null 3 5\n2 8",
      "6 2 8 0 4 7 9 null null 3 5\n2 4",
      "2 1\n2 1",
      "5 3 8 1 4 7 9\n1 4",
      "5 3 8 1 4 7 9\n7 9",
      "5 3 8 1 4 7 9\n1 9",
      "10 5 15 3 7 12 20 1\n1 7",
      serialize(randomBst(60, 5)) + "\n" + inorder(randomBst(60, 5))[3] + " " + inorder(randomBst(60, 5))[50],
      (() => {
        const t = randomBst(1500, 9);
        const v = inorder(t);
        return serialize(t) + "\n" + v[100] + " " + v[1400];
      })(),
    ],
  },
  {
    slug: "validate-binary-search-tree",
    description:
      "A binary search tree requires that for every node, all values in its left subtree are strictly smaller than the node's value and all values in its right subtree are strictly larger (so duplicates make a tree invalid). Decide whether the given tree is a valid binary search tree.",
    inputFormat: TREE_FORMAT,
    outputFormat: "true if the tree is a valid BST, otherwise false.",
    constraints: "1 <= number of nodes <= 100000, -2147483648 <= value <= 2147483647",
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
      // Each node must lie strictly between the bounds inherited from its ancestors.
      const stack = [[root, -Infinity, Infinity]];
      while (stack.length) {
        const [n, lo, hi] = stack.pop();
        if (n.v <= lo || n.v >= hi) return "false";
        if (n.l) stack.push([n.l, lo, n.v]);
        if (n.r) stack.push([n.r, n.v, hi]);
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
      // A valid BST reads in strictly increasing order when traversed in-order.
      const seq = [];
      const stack = [];
      let cur = 0;
      while (cur !== -1 || stack.length) {
        while (cur !== -1) {
          stack.push(cur);
          cur = L[cur];
        }
        cur = stack.pop();
        seq.push(val[cur]);
        cur = R[cur];
      }
      for (let k = 1; k < seq.length; k++) if (seq[k] <= seq[k - 1]) return "false";
      return "true";
    },
    inputs: [
      "2 1 3",
      "5 1 4 null null 3 6",
      "1",
      "1 1",
      "2 2 2",
      "5 4 6 null null 3 7",
      "10 5 15 null null 6 20",
      "2147483647",
      serialize(randomBst(1200, 3)),
      (() => {
        const t = randomBst(1200, 3);
        let n = t;
        while (n.l) n = n.l;
        n.l = { v: 99999, l: null, r: null };
        return serialize(t);
      })(),
    ],
  },
  {
    slug: "kth-smallest-element-in-a-bst",
    description:
      "Given a binary search tree and an integer k, print the k-th smallest value stored in the tree (counting from 1).",
    inputFormat: "Line 1: the BST in level-order ('null' for missing children). Line 2: the integer k.",
    outputFormat: "A single integer: the k-th smallest value.",
    constraints: "1 <= k <= number of nodes <= 100000, all values distinct",
    hint: "// input[0] is the tree line, input[1] is k",
    solve: function solve(input) {
      const [line, kLine] = input.split("\n");
      const t = line.trim().split(/\s+/);
      let k = Number(kLine);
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
      // In-order walk that stops after k nodes.
      const stack = [];
      let cur = root;
      while (cur || stack.length) {
        while (cur) {
          stack.push(cur);
          cur = cur.l;
        }
        cur = stack.pop();
        if (--k === 0) return String(cur.v);
        cur = cur.r;
      }
      return "-1";
    },
    brute: function brute(input) {
      const [line, kLine] = input.split("\n");
      const toks = line.trim().split(/\s+/);
      // Every value in the tree, sorted: the answer is simply the k-th of them.
      const all = [];
      const queue = [0];
      let i = 1;
      all.push(Number(toks[0]));
      for (let h = 0; h < queue.length && i < toks.length; h++) {
        for (let side = 0; side < 2; side++) {
          if (i < toks.length) {
            if (toks[i] !== "null") {
              all.push(Number(toks[i]));
              queue.push(all.length - 1);
            }
            i++;
          }
        }
      }
      all.sort((x, y) => x - y);
      return String(all[Number(kLine) - 1]);
    },
    inputs: [
      "3 1 4 null 2\n1",
      "5 3 6 2 4 null null 1\n3",
      "1\n1",
      "2 1\n2",
      "2 null 3\n2",
      "8 4 12 2 6 10 14 1 3 5 7 9 11 13 15\n15",
      "8 4 12 2 6 10 14 1 3 5 7 9 11 13 15\n8",
      serialize(randomBst(1500, 7)) + "\n777",
      serialize(randomBst(1500, 7)) + "\n1",
    ],
  },
  {
    slug: "construct-binary-tree-from-preorder-and-inorder-traversal",
    description:
      "You are given the pre-order and the in-order traversals of a binary tree whose values are all different. Rebuild the tree and print it in level-order form.",
    inputFormat: "Line 1: the pre-order traversal. Line 2: the in-order traversal (space-separated integers).",
    outputFormat:
      "The tree in level-order: values separated by spaces, null for a missing child (children of a null are not listed), trailing nulls omitted.",
    constraints: "1 <= n <= 3000, all values distinct, the two lists describe the same tree",
    hint: "// input[0] is the pre-order line, input[1] is the in-order line",
    solve: function solve(input) {
      const [pre, ino] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      const pos = new Map();
      ino.forEach((v, i) => pos.set(v, i));
      let next = 0;
      const build = (lo, hi) => {
        if (lo > hi) return null;
        const node = { v: pre[next++], l: null, r: null };
        const mid = pos.get(node.v);
        node.l = build(lo, mid - 1);
        node.r = build(mid + 1, hi);
        return node;
      };
      const root = build(0, ino.length - 1);
      const out = [];
      const queue = [root];
      for (let h = 0; h < queue.length; h++) {
        const n = queue[h];
        if (n === null) {
          out.push("null");
          continue;
        }
        out.push(String(n.v));
        queue.push(n.l, n.r);
      }
      while (out.length && out[out.length - 1] === "null") out.pop();
      return out.join(" ");
    },
    brute: function brute(input) {
      const [pre, ino] = input.split("\n").map((l) => l.trim().split(/\s+/).map(Number));
      // Single pass with a stack: a pre-order value is a left child until the stack top matches the in-order cursor.
      const val = [pre[0]];
      const L = [-1];
      const R = [-1];
      const stack = [0];
      let j = 0;
      for (let i = 1; i < pre.length; i++) {
        val.push(pre[i]);
        L.push(-1);
        R.push(-1);
        const id = val.length - 1;
        let top = stack[stack.length - 1];
        if (val[top] !== ino[j]) {
          L[top] = id;
        } else {
          while (stack.length && val[stack[stack.length - 1]] === ino[j]) {
            top = stack.pop();
            j++;
          }
          R[top] = id;
        }
        stack.push(id);
      }
      const out = [];
      const queue = [0];
      for (let h = 0; h < queue.length; h++) {
        const id = queue[h];
        if (id === -1) {
          out.push("null");
          continue;
        }
        out.push(String(val[id]));
        queue.push(L[id], R[id]);
      }
      while (out.length && out[out.length - 1] === "null") out.pop();
      return out.join(" ");
    },
    inputs: [
      "3 9 20 15 7\n9 3 15 20 7",
      "1\n1",
      "1 2\n2 1",
      "1 2\n1 2",
      "1 2 3\n2 1 3",
      "1 2 4 5 3 6 7\n4 2 5 1 6 3 7",
      "5 4 3 2 1\n1 2 3 4 5",
      "1 2 3 4 5\n1 2 3 4 5",
      (() => {
        const t = distinctTree(600, 41);
        return preorder(t).join(" ") + "\n" + inorder(t).join(" ");
      })(),
      (() => {
        const t = distinctTree(1500, 43);
        return preorder(t).join(" ") + "\n" + inorder(t).join(" ");
      })(),
    ],
  },
];
