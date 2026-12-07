import { rng } from "./_tree-helpers.mjs";

// A DAG on courses 0..n-1: every prerequisite has a smaller number than the course needing it.
const dagText = (n, edges, seed, extraLine = "") => {
  const rand = rng(seed);
  const seen = new Set();
  const list = [];
  while (list.length < edges) {
    const a = 1 + Math.floor(rand() * (n - 1));
    const b = Math.floor(rand() * a);
    if (seen.has(a + "," + b)) continue;
    seen.add(a + "," + b);
    list.push(a + " " + b);
  }
  return n + " " + (list.length + (extraLine ? 1 : 0)) + "\n" + list.join("\n") + (extraLine ? "\n" + extraLine : "");
};

export default [
  {
    slug: "course-schedule",
    description:
      "There are n courses numbered 0 to n-1. Each prerequisite pair 'a b' means you must finish course b before you can take course a. Decide whether it is possible to finish all the courses.",
    inputFormat: "Line 1: n and m. Then m lines 'a b' (b must be taken before a).",
    outputFormat: "true if all courses can be finished, otherwise false.",
    constraints: "1 <= n <= 2000, 0 <= m <= 5000, no duplicate pairs",
    hint: "// input[0] is 'n m'; the next m lines are 'a b' pairs",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const adj = Array.from({ length: n }, () => []);
      const indeg = new Array(n).fill(0);
      for (let i = 1; i <= m; i++) {
        const [a, b] = lines[i].trim().split(/\s+/).map(Number);
        adj[b].push(a);
        indeg[a]++;
      }
      // Repeatedly take courses with no remaining prerequisites.
      const queue = [];
      for (let i = 0; i < n; i++) if (indeg[i] === 0) queue.push(i);
      let taken = 0;
      for (let h = 0; h < queue.length; h++) {
        taken++;
        for (const next of adj[queue[h]]) if (--indeg[next] === 0) queue.push(next);
      }
      return taken === n ? "true" : "false";
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const adj = Array.from({ length: n }, () => []);
      for (let i = 1; i <= m; i++) {
        const [a, b] = lines[i].trim().split(/\s+/).map(Number);
        adj[a].push(b); // a depends on b
      }
      // Depth-first search looking for a cycle (state 1 = on the current path, 2 = fully explored).
      const state = new Array(n).fill(0);
      for (let s = 0; s < n; s++) {
        if (state[s]) continue;
        const stack = [[s, 0]];
        state[s] = 1;
        while (stack.length) {
          const top = stack[stack.length - 1];
          const [u, idx] = top;
          if (idx < adj[u].length) {
            top[1]++;
            const w = adj[u][idx];
            if (state[w] === 1) return "false";
            if (state[w] === 0) {
              state[w] = 1;
              stack.push([w, 0]);
            }
          } else {
            state[u] = 2;
            stack.pop();
          }
        }
      }
      return "true";
    },
    inputs: [
      "2 1\n1 0",
      "2 2\n1 0\n0 1",
      "1 0",
      "4 3\n1 0\n2 1\n3 2",
      "4 4\n1 0\n2 1\n3 2\n1 3",
      "3 3\n0 1\n1 2\n2 0",
      "5 4\n1 0\n2 0\n3 1\n3 2",
      "3 0",
      dagText(600, 1500, 5),
      dagText(600, 1500, 5, "0 599"),
    ],
  },
  {
    slug: "course-schedule-ii",
    description:
      "There are n courses numbered 0 to n-1. Each prerequisite pair 'a b' means course b must be finished before course a. Print an order in which all courses can be taken. Many orders may be valid, so print this one: at every step, take the available course (all its prerequisites done) with the SMALLEST number. If it is impossible to finish all courses, print the word none.",
    inputFormat: "Line 1: n and m. Then m lines 'a b' (b must be taken before a).",
    outputFormat: "One line: the n course numbers in the required order, space-separated, or 'none'.",
    constraints: "1 <= n <= 2000, 0 <= m <= 5000, no duplicate pairs",
    hint: "// input[0] is 'n m'; the next m lines are 'a b' pairs",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const adj = Array.from({ length: n }, () => []);
      const indeg = new Array(n).fill(0);
      for (let i = 1; i <= m; i++) {
        const [a, b] = lines[i].trim().split(/\s+/).map(Number);
        adj[b].push(a);
        indeg[a]++;
      }
      // Min-heap of the courses that are ready to take.
      const heap = [];
      const push = (x) => {
        heap.push(x);
        let i = heap.length - 1;
        while (i > 0 && heap[(i - 1) >> 1] > heap[i]) {
          [heap[(i - 1) >> 1], heap[i]] = [heap[i], heap[(i - 1) >> 1]];
          i = (i - 1) >> 1;
        }
      };
      const pop = () => {
        const top = heap[0];
        const last = heap.pop();
        if (heap.length) {
          heap[0] = last;
          let i = 0;
          for (;;) {
            let s = i;
            const l = 2 * i + 1;
            const r = 2 * i + 2;
            if (l < heap.length && heap[l] < heap[s]) s = l;
            if (r < heap.length && heap[r] < heap[s]) s = r;
            if (s === i) break;
            [heap[s], heap[i]] = [heap[i], heap[s]];
            i = s;
          }
        }
        return top;
      };
      for (let i = 0; i < n; i++) if (indeg[i] === 0) push(i);
      const order = [];
      while (heap.length) {
        const u = pop();
        order.push(u);
        for (const v of adj[u]) if (--indeg[v] === 0) push(v);
      }
      return order.length === n ? order.join(" ") : "none";
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const prereq = Array.from({ length: n }, () => []);
      for (let i = 1; i <= m; i++) {
        const [a, b] = lines[i].trim().split(/\s+/).map(Number);
        prereq[a].push(b);
      }
      // At each step scan from course 0 upward for the first course that is available.
      const done = new Array(n).fill(false);
      const order = [];
      for (let step = 0; step < n; step++) {
        let pick = -1;
        for (let c = 0; c < n && pick === -1; c++) {
          if (!done[c] && prereq[c].every((p) => done[p])) pick = c;
        }
        if (pick === -1) return "none";
        done[pick] = true;
        order.push(pick);
      }
      return order.join(" ");
    },
    inputs: [
      "2 1\n1 0",
      "2 2\n1 0\n0 1",
      "1 0",
      "4 4\n1 0\n2 0\n3 1\n3 2",
      "4 3\n3 2\n2 1\n1 0",
      "4 3\n0 1\n1 2\n2 3",
      "5 0",
      "3 3\n0 1\n1 2\n2 0",
      "6 5\n5 2\n5 0\n4 0\n4 1\n2 3",
      dagText(500, 900, 9),
    ],
  },
  {
    slug: "redundant-connection",
    description:
      "A connected graph with n nodes (labelled 1 to n) was a tree, and then one extra edge was added, so it now has n edges. Find the edge that can be removed so the graph becomes a tree again. If several edges qualify, print the one that appears LAST in the input.",
    inputFormat: "Line 1: n. Then n lines 'u v', each an undirected edge.",
    outputFormat: "Two integers 'u v': the edge to remove, exactly as written in the input.",
    constraints: "3 <= n <= 1000, edges are distinct, the graph is connected and has exactly one cycle",
    hint: "// input[0] is n; the next n lines are edges",
    solve: function solve(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const parent = Array.from({ length: n + 1 }, (_, i) => i);
      const find = (x) => {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]];
          x = parent[x];
        }
        return x;
      };
      // The first edge whose ends are already connected is the last edge of the cycle in input order.
      for (let i = 1; i <= n; i++) {
        const [u, v] = lines[i].trim().split(/\s+/).map(Number);
        const a = find(u);
        const b = find(v);
        if (a === b) return u + " " + v;
        parent[a] = b;
      }
      return "-1 -1";
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const edges = [];
      for (let i = 1; i <= n; i++) edges.push(lines[i].trim().split(/\s+/).map(Number));
      // Try deleting edges from the end; the first deletion that leaves one connected tree wins.
      for (let skip = n - 1; skip >= 0; skip--) {
        const adj = Array.from({ length: n + 1 }, () => []);
        edges.forEach(([u, v], idx) => {
          if (idx !== skip) {
            adj[u].push(v);
            adj[v].push(u);
          }
        });
        const seen = new Set([1]);
        const stack = [1];
        while (stack.length) {
          const x = stack.pop();
          for (const y of adj[x]) if (!seen.has(y)) {
            seen.add(y);
            stack.push(y);
          }
        }
        if (seen.size === n) return edges[skip][0] + " " + edges[skip][1];
      }
      return "-1 -1";
    },
    inputs: [
      "3\n1 2\n1 3\n2 3",
      "5\n1 2\n2 3\n3 4\n1 4\n1 5",
      "4\n1 2\n2 3\n3 1\n3 4",
      "4\n2 1\n3 1\n4 1\n3 4",
      "3\n1 2\n2 3\n3 1",
      "6\n1 2\n2 3\n3 4\n4 5\n5 6\n6 3",
      "5\n3 4\n1 2\n2 4\n3 5\n2 5",
      (() => {
        const n = 400;
        const rand = rng(77);
        const edges = [];
        for (let v = 2; v <= n; v++) edges.push(1 + Math.floor(rand() * (v - 1)) + " " + v);
        edges.splice(Math.floor(edges.length / 2), 0, "17 301");
        return n + "\n" + edges.join("\n");
      })(),
    ],
  },
  {
    slug: "is-graph-bipartite",
    description:
      "An undirected graph is bipartite if its nodes can be split into two groups so that every edge joins a node of one group to a node of the other (no edge has both ends in the same group). The graph may be disconnected. Decide whether it is bipartite.",
    inputFormat: "Line 1: n and m. Then m lines 'u v', undirected edges between nodes numbered 0 to n-1.",
    outputFormat: "true if the graph is bipartite, otherwise false.",
    constraints: "1 <= n <= 1000, 0 <= m <= 5000, no self-loops or duplicate edges",
    hint: "// input[0] is 'n m'; the next m lines are edges",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const adj = Array.from({ length: n }, () => []);
      for (let i = 1; i <= m; i++) {
        const [u, v] = lines[i].trim().split(/\s+/).map(Number);
        adj[u].push(v);
        adj[v].push(u);
      }
      const color = new Array(n).fill(-1);
      for (let s = 0; s < n; s++) {
        if (color[s] !== -1) continue;
        color[s] = 0;
        const queue = [s];
        for (let h = 0; h < queue.length; h++) {
          const u = queue[h];
          for (const v of adj[u]) {
            if (color[v] === -1) {
              color[v] = 1 - color[u];
              queue.push(v);
            } else if (color[v] === color[u]) return "false";
          }
        }
      }
      return "true";
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const adj = Array.from({ length: n }, () => []);
      for (let i = 1; i <= m; i++) {
        const [u, v] = lines[i].trim().split(/\s+/).map(Number);
        adj[u].push(v);
        adj[v].push(u);
      }
      // All neighbours of one node must share a group, so merge them; a node merged with its own neighbour means an odd cycle.
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x) => {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]];
          x = parent[x];
        }
        return x;
      };
      for (let u = 0; u < n; u++) for (let k = 1; k < adj[u].length; k++) parent[find(adj[u][k])] = find(adj[u][0]);
      for (let u = 0; u < n; u++) for (const v of adj[u]) if (find(u) === find(v)) return "false";
      return "true";
    },
    inputs: [
      "4 4\n0 1\n1 2\n2 3\n3 0",
      "3 3\n0 1\n1 2\n2 0",
      "3 0",
      "1 0",
      "5 4\n0 1\n1 2\n2 3\n3 4",
      "6 6\n0 1\n1 2\n2 0\n3 4\n4 5\n5 3",
      "6 5\n0 1\n2 3\n4 5\n1 2\n3 4",
      "7 7\n0 1\n1 2\n2 3\n3 4\n4 5\n5 6\n6 0",
      (() => {
        const rand = rng(21);
        const edges = new Set();
        while (edges.size < 900) {
          const u = Math.floor(rand() * 250) * 2;
          const v = Math.floor(rand() * 250) * 2 + 1;
          edges.add(u + " " + v);
        }
        return "500 " + edges.size + "\n" + [...edges].join("\n");
      })(),
      (() => {
        const rand = rng(21);
        const edges = new Set();
        while (edges.size < 900) {
          const u = Math.floor(rand() * 250) * 2;
          const v = Math.floor(rand() * 250) * 2 + 1;
          edges.add(u + " " + v);
        }
        edges.add("0 2");
        edges.add("2 4");
        edges.add("0 4");
        return "500 " + edges.size + "\n" + [...edges].join("\n");
      })(),
    ],
  },
  {
    slug: "find-the-town-judge",
    description:
      "A town has n people labelled 1 to n. Rumour says one of them is the town judge. If the judge exists, then (1) the judge trusts nobody, and (2) everybody else trusts the judge. Exactly one person can satisfy both. You are given trust pairs 'a b' meaning a trusts b. Print the label of the judge, or -1 if there is no judge.",
    inputFormat: "Line 1: n and m. Then m lines 'a b' (person a trusts person b).",
    outputFormat: "A single integer: the judge's label, or -1.",
    constraints: "1 <= n <= 1000, 0 <= m <= 10000, all pairs distinct, a != b",
    hint: "// input[0] is 'n m'; the next m lines are 'a b' pairs",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const trusts = new Array(n + 1).fill(0);
      const trusted = new Array(n + 1).fill(0);
      for (let i = 1; i <= m; i++) {
        const [a, b] = lines[i].trim().split(/\s+/).map(Number);
        trusts[a]++;
        trusted[b]++;
      }
      for (let p = 1; p <= n; p++) if (trusts[p] === 0 && trusted[p] === n - 1) return String(p);
      return "-1";
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const pairs = [];
      for (let i = 1; i <= m; i++) pairs.push(lines[i].trim().split(/\s+/).map(Number));
      // Test every candidate against the two rules directly.
      for (let p = 1; p <= n; p++) {
        if (pairs.some(([a]) => a === p)) continue;
        let everyoneTrusts = true;
        for (let q = 1; q <= n; q++) if (q !== p && !pairs.some(([a, b]) => a === q && b === p)) everyoneTrusts = false;
        if (everyoneTrusts) return String(p);
      }
      return "-1";
    },
    inputs: [
      "2 1\n1 2",
      "3 2\n1 3\n2 3",
      "3 3\n1 3\n2 3\n3 1",
      "1 0",
      "3 2\n1 2\n2 3",
      "4 5\n1 3\n1 4\n2 3\n2 4\n4 3",
      "2 0",
      "4 3\n1 4\n2 4\n3 4",
      (() => {
        const n = 600;
        const rand = rng(5);
        const edges = new Set();
        for (let p = 1; p <= n; p++) if (p !== 377) edges.add(p + " 377");
        while (edges.size < 1800) {
          const a = 1 + Math.floor(rand() * n);
          const b = 1 + Math.floor(rand() * n);
          if (a !== b && a !== 377) edges.add(a + " " + b);
        }
        return n + " " + edges.size + "\n" + [...edges].join("\n");
      })(),
      (() => {
        const n = 600;
        const edges = [];
        for (let p = 1; p <= n; p++) if (p !== 377 && p !== 200) edges.push(p + " 377");
        return n + " " + edges.length + "\n" + edges.join("\n");
      })(),
    ],
  },
  {
    slug: "number-of-provinces",
    description:
      "There are n cities. You are given an n x n matrix where entry (i, j) is 1 if city i and city j are directly connected and 0 otherwise (the matrix is symmetric and every city is connected to itself). A province is a group of cities connected directly or indirectly through other cities, with no connection to cities outside the group. Print the number of provinces.",
    inputFormat: "Line 1: n. Then n lines, each with n space-separated values (0 or 1).",
    outputFormat: "A single integer: the number of provinces.",
    constraints: "1 <= n <= 90, matrix entries are 0 or 1, matrix[i][i] = 1, matrix[i][j] = matrix[j][i]",
    hint: "// input[0] is n; then n lines of 0/1 values",
    solve: function solve(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const g = [];
      for (let i = 1; i <= n; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      const seen = new Array(n).fill(false);
      let provinces = 0;
      for (let s = 0; s < n; s++) {
        if (seen[s]) continue;
        provinces++;
        const stack = [s];
        seen[s] = true;
        while (stack.length) {
          const u = stack.pop();
          for (let v = 0; v < n; v++) {
            if (g[u][v] === 1 && !seen[v]) {
              seen[v] = true;
              stack.push(v);
            }
          }
        }
      }
      return String(provinces);
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const g = [];
      for (let i = 1; i <= n; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      // Union-find: every connected pair is merged, then count the distinct roots.
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x) => {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]];
          x = parent[x];
        }
        return x;
      };
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (g[i][j] === 1) parent[find(i)] = find(j);
      return String(new Set(parent.map((_, i) => find(i))).size);
    },
    inputs: [
      "3\n1 1 0\n1 1 0\n0 0 1",
      "3\n1 0 0\n0 1 0\n0 0 1",
      "1\n1",
      "2\n1 1\n1 1",
      "4\n1 1 0 0\n1 1 1 0\n0 1 1 0\n0 0 0 1",
      "5\n1 0 0 0 1\n0 1 0 1 0\n0 0 1 0 0\n0 1 0 1 0\n1 0 0 0 1",
      "4\n1 0 1 0\n0 1 0 1\n1 0 1 0\n0 1 0 1",
      (() => {
        const n = 80;
        const g = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) if (i % 9 === j % 9 && (i + j) % 4 === 0) g[i][j] = g[j][i] = 1;
        return n + "\n" + g.map((row) => row.join(" ")).join("\n");
      })(),
      (() => {
        const n = 80;
        const g = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
        for (let i = 0; i + 1 < n; i++) if (i % 11 !== 10) g[i][i + 1] = g[i + 1][i] = 1;
        return n + "\n" + g.map((row) => row.join(" ")).join("\n");
      })(),
    ],
  },
];
