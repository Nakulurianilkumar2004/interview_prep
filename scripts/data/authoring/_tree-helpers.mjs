// Test-input generators for tree problems. Only used to BUILD the `inputs`
// arrays at authoring time — solve/brute never import this (they must stay
// self-contained).

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Level-order serialization used by the judge: values with "null" for missing
// children (children of null nodes are not listed), trailing nulls dropped.
export function serialize(root) {
  const out = [];
  const queue = [root];
  for (let h = 0; h < queue.length; h++) {
    const node = queue[h];
    if (node === null) {
      out.push("null");
      continue;
    }
    out.push(String(node.v));
    queue.push(node.l, node.r);
  }
  while (out.length && out[out.length - 1] === "null") out.pop();
  return out.join(" ");
}

/** Random-shaped binary tree with n nodes; valueOf(i, rand) gives node i's value. */
export function randomTree(n, seed, valueOf = (i) => i + 1) {
  const rand = rng(seed);
  const nodes = [];
  const open = []; // free child slots as [node, "l" | "r"]
  for (let i = 0; i < n; i++) {
    const node = { v: valueOf(i, rand), l: null, r: null };
    nodes.push(node);
    if (i > 0) {
      const k = Math.floor(rand() * open.length);
      const [parent, side] = open.splice(k, 1)[0];
      parent[side] = node;
    }
    open.push([node, "l"], [node, "r"]);
  }
  return nodes[0];
}

/** Binary search tree built by inserting distinct pseudo-random values. */
export function randomBst(n, seed, spread = 3) {
  const rand = rng(seed);
  const pool = Array.from({ length: n * spread }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const values = pool.slice(0, n);
  let root = null;
  for (const v of values) {
    const node = { v, l: null, r: null };
    if (!root) {
      root = node;
      continue;
    }
    let cur = root;
    for (;;) {
      const side = v < cur.v ? "l" : "r";
      if (!cur[side]) {
        cur[side] = node;
        break;
      }
      cur = cur[side];
    }
  }
  return root;
}

/** A tree that is a single chain going left or right. */
export function chain(n, direction = "r", valueOf = (i) => i + 1) {
  const root = { v: valueOf(0), l: null, r: null };
  let cur = root;
  for (let i = 1; i < n; i++) {
    cur[direction] = { v: valueOf(i), l: null, r: null };
    cur = cur[direction];
  }
  return root;
}

export function allValues(root) {
  const out = [];
  const stack = [root];
  while (stack.length) {
    const n = stack.pop();
    if (!n) continue;
    out.push(n.v);
    stack.push(n.l, n.r);
  }
  return out;
}

export function preorder(root) {
  const out = [];
  const walk = (n) => {
    if (!n) return;
    out.push(n.v);
    walk(n.l);
    walk(n.r);
  };
  walk(root);
  return out;
}

export function inorder(root) {
  const out = [];
  const walk = (n) => {
    if (!n) return;
    walk(n.l);
    out.push(n.v);
    walk(n.r);
  };
  walk(root);
  return out;
}

/** Parse a level-order line (the judge format) into {v,l,r} nodes — for building test inputs only. */
export function parseLine(line) {
  const t = line.trim().split(/\s+/);
  if (t[0] === "null") return null;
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
}
