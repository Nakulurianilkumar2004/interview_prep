import { rng } from "./_tree-helpers.mjs";

const gridText = (rows, cols, cell) =>
  rows + " " + cols + "\n" + Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => cell(r, c)).join(" ")).join("\n");

const charGrid = (rows, cols, cell) =>
  rows + " " + cols + "\n" + Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => cell(r, c)).join("")).join("\n");

// A connected simple graph on nodes 1..n: a random spanning chain plus extra edges.
const connectedGraph = (n, extra, seed) => {
  const rand = rng(seed);
  const order = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const seen = new Set();
  const edges = [];
  const add = (a, b) => {
    const key = Math.min(a, b) + "-" + Math.max(a, b);
    if (a === b || seen.has(key)) return;
    seen.add(key);
    edges.push(a + " " + b);
  };
  for (let i = 1; i < n; i++) add(order[i - 1], order[i]);
  for (let e = 0; e < extra; e++) add(1 + Math.floor(rand() * n), 1 + Math.floor(rand() * n));
  return n + " " + edges.length + "\n" + edges.join("\n");
};

export default [
  {
    slug: "clone-graph",
    description:
      "You are given a connected undirected graph whose nodes are labelled 1..n. Build a deep copy of it (new nodes, with the copy's neighbour links pointing at the new nodes), then print the copy as an adjacency list: for each node label from 1 to n, the node's neighbours in ascending order.",
    inputFormat: "Line 1: n and m (nodes and edges). Then m lines 'u v', each an undirected edge between nodes u and v (1-based, no duplicates, no self-loops). The graph is connected.",
    outputFormat: "n lines 'label: neighbours', neighbours ascending and space-separated (just 'label:' if the node has none).",
    constraints: "1 <= n <= 100, connected, simple graph",
    hint: "// input[0] is 'n m'; the next m lines are edges",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const original = Array.from({ length: n + 1 }, () => []);
      for (let i = 1; i <= m; i++) {
        const [u, v] = lines[i].trim().split(/\s+/).map(Number);
        original[u].push(v);
        original[v].push(u);
      }
      // Clone by walking out from node 1, creating each copy once.
      const copy = new Map();
      const make = (label) => {
        if (!copy.has(label)) copy.set(label, { label, neighbors: [] });
        return copy.get(label);
      };
      const queue = [1];
      make(1);
      const visited = new Set([1]);
      for (let h = 0; h < queue.length; h++) {
        const label = queue[h];
        for (const nb of original[label]) {
          make(label).neighbors.push(make(nb));
          if (!visited.has(nb)) {
            visited.add(nb);
            queue.push(nb);
          }
        }
      }
      const out = [];
      for (let label = 1; label <= n; label++) {
        const nbs = copy.get(label).neighbors.map((x) => x.label).sort((a, b) => a - b);
        out.push(label + ":" + (nbs.length ? " " + nbs.join(" ") : ""));
      }
      return out.join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const sets = Array.from({ length: n + 1 }, () => new Set());
      for (let i = 1; i <= m; i++) {
        const [u, v] = lines[i].trim().split(/\s+/).map(Number);
        sets[u].add(v);
        sets[v].add(u);
      }
      const out = [];
      for (let label = 1; label <= n; label++) {
        const nbs = [...sets[label]].sort((a, b) => a - b);
        out.push(label + ":" + (nbs.length ? " " + nbs.join(" ") : ""));
      }
      return out.join("\n");
    },
    inputs: [
      "4 4\n1 2\n1 4\n2 3\n3 4",
      "1 0",
      "2 1\n1 2",
      "3 3\n1 2\n2 3\n1 3",
      "5 4\n1 2\n1 3\n1 4\n1 5",
      "6 5\n1 2\n2 3\n3 4\n4 5\n5 6",
      "5 4\n5 4\n4 3\n3 2\n2 1",
      connectedGraph(60, 40, 3),
      connectedGraph(100, 160, 8),
    ],
  },
  {
    slug: "max-area-of-island",
    description:
      "A grid contains 1s (land) and 0s (water). An island is a group of land cells connected horizontally or vertically (not diagonally). Print the area (number of cells) of the largest island, or 0 if there is no land.",
    inputFormat: "Line 1: rows and cols. Then one line per row with cols space-separated values, each 0 or 1.",
    outputFormat: "A single integer: the largest island area.",
    constraints: "1 <= rows, cols <= 100",
    hint: "// input[0] is 'rows cols'; then rows lines of 0/1 values",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const g = [];
      for (let i = 1; i <= r; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      let best = 0;
      for (let i = 0; i < r; i++) {
        for (let j = 0; j < c; j++) {
          if (g[i][j] !== 1) continue;
          let area = 0;
          const stack = [[i, j]];
          g[i][j] = 0;
          while (stack.length) {
            const [x, y] = stack.pop();
            area++;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < r && ny < c && g[nx][ny] === 1) {
                g[nx][ny] = 0;
                stack.push([nx, ny]);
              }
            }
          }
          best = Math.max(best, area);
        }
      }
      return String(best);
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const g = [];
      for (let i = 1; i <= r; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      // Union-find over land cells.
      const parent = Array.from({ length: r * c }, (_, i) => i);
      const find = (x) => {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]];
          x = parent[x];
        }
        return x;
      };
      for (let i = 0; i < r; i++)
        for (let j = 0; j < c; j++) {
          if (!g[i][j]) continue;
          if (i + 1 < r && g[i + 1][j]) parent[find(i * c + j)] = find((i + 1) * c + j);
          if (j + 1 < c && g[i][j + 1]) parent[find(i * c + j)] = find(i * c + j + 1);
        }
      const size = new Map();
      for (let i = 0; i < r; i++)
        for (let j = 0; j < c; j++) if (g[i][j]) size.set(find(i * c + j), (size.get(find(i * c + j)) || 0) + 1);
      return String(size.size ? Math.max(...size.values()) : 0);
    },
    inputs: [
      "4 5\n1 1 0 0 0\n1 1 0 0 0\n0 0 0 1 1\n0 0 0 1 1",
      "3 3\n1 0 1\n0 1 0\n1 0 1",
      "1 1\n0",
      "1 1\n1",
      "2 3\n0 0 0\n0 0 0",
      "3 4\n1 1 1 1\n1 1 1 1\n1 1 1 1",
      "5 5\n1 0 1 1 1\n1 0 1 0 1\n1 1 1 0 1\n0 0 0 0 1\n1 1 1 1 1",
      gridText(30, 30, (r, c) => ((r * 7 + c * 13 + ((r * c) % 5)) % 10 < 5 ? 1 : 0)),
      gridText(50, 50, (r, c) => ((r * 31 + c * 17 + (r ^ c)) % 11 < 6 ? 1 : 0)),
    ],
  },
  {
    slug: "pacific-atlantic-water-flow",
    description:
      "A rectangular island is described by a grid of heights. The Pacific Ocean touches the top row and the left column; the Atlantic Ocean touches the bottom row and the right column. Rain water on a cell can flow to a neighbouring cell (up, down, left, right) whose height is less than or equal to its own, and water that reaches the edge adjacent to an ocean flows into it. Print every cell from which water can flow to BOTH oceans, sorted by row and then column.",
    inputFormat: "Line 1: rows and cols. Then one line per row with cols space-separated heights.",
    outputFormat: "One line per qualifying cell: 'row col' (0-based), sorted by row then column.",
    constraints: "1 <= rows, cols <= 100, 0 <= height <= 100000",
    hint: "// input[0] is 'rows cols'; then rows lines of heights",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const h = [];
      for (let i = 1; i <= r; i++) h.push(lines[i].trim().split(/\s+/).map(Number));
      // Search uphill from each ocean's coastline; a cell reached from both is a result.
      const reach = (starts) => {
        const seen = Array.from({ length: r }, () => new Array(c).fill(false));
        const stack = [];
        for (const [x, y] of starts) {
          seen[x][y] = true;
          stack.push([x, y]);
        }
        while (stack.length) {
          const [x, y] = stack.pop();
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < r && ny < c && !seen[nx][ny] && h[nx][ny] >= h[x][y]) {
              seen[nx][ny] = true;
              stack.push([nx, ny]);
            }
          }
        }
        return seen;
      };
      const pac = [];
      const atl = [];
      for (let i = 0; i < r; i++) {
        pac.push([i, 0]);
        atl.push([i, c - 1]);
      }
      for (let j = 0; j < c; j++) {
        pac.push([0, j]);
        atl.push([r - 1, j]);
      }
      const p = reach(pac);
      const a = reach(atl);
      const out = [];
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (p[i][j] && a[i][j]) out.push(i + " " + j);
      return out.join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const h = [];
      for (let i = 1; i <= r; i++) h.push(lines[i].trim().split(/\s+/).map(Number));
      // Follow the water downhill from every single cell and see which coasts it can reach.
      const out = [];
      for (let i = 0; i < r; i++) {
        for (let j = 0; j < c; j++) {
          const seen = new Set([i * c + j]);
          const queue = [[i, j]];
          let pac = false;
          let atl = false;
          for (let k = 0; k < queue.length; k++) {
            const [x, y] = queue[k];
            if (x === 0 || y === 0) pac = true;
            if (x === r - 1 || y === c - 1) atl = true;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < r && ny < c && h[nx][ny] <= h[x][y] && !seen.has(nx * c + ny)) {
                seen.add(nx * c + ny);
                queue.push([nx, ny]);
              }
            }
          }
          if (pac && atl) out.push(i + " " + j);
        }
      }
      return out.join("\n");
    },
    inputs: [
      "5 5\n1 2 2 3 5\n3 2 3 4 4\n2 4 5 3 1\n6 7 1 4 5\n5 1 1 2 4",
      "2 2\n2 1\n1 2",
      "1 1\n7",
      "1 4\n1 2 3 4",
      "3 1\n3\n2\n1",
      "3 3\n1 1 1\n1 1 1\n1 1 1",
      "3 3\n10 10 10\n10 1 10\n10 10 10",
      gridText(12, 14, (r, c) => ((r * 37 + c * 53 + r * c) % 17) + 1),
      gridText(22, 22, (r, c) => ((r * 29 + c * 41 + (r ^ (c * 3))) % 23) + 1),
    ],
  },
  {
    slug: "surrounded-regions",
    description:
      "A board contains cells marked X and O. A region is a group of connected O cells (connected horizontally or vertically). Any region that is completely surrounded by X cells, meaning none of its cells lies on the border of the board and it cannot reach the border through other O cells, is captured: all of its O cells become X. Regions touching the border are left alone. Print the board after capturing.",
    inputFormat: "Line 1: rows and cols. Then one line per row: a string of cols characters, each X or O (no spaces).",
    outputFormat: "The resulting board, one line per row.",
    constraints: "1 <= rows, cols <= 100",
    hint: "// input[0] is 'rows cols'; then rows lines like XOXX",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const b = [];
      for (let i = 1; i <= r; i++) b.push([...lines[i].trim()]);
      // Mark every O that connects to the border as safe, then flip the rest.
      const safe = Array.from({ length: r }, () => new Array(c).fill(false));
      const stack = [];
      for (let i = 0; i < r; i++)
        for (let j = 0; j < c; j++)
          if ((i === 0 || j === 0 || i === r - 1 || j === c - 1) && b[i][j] === "O") {
            safe[i][j] = true;
            stack.push([i, j]);
          }
      while (stack.length) {
        const [x, y] = stack.pop();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < r && ny < c && b[nx][ny] === "O" && !safe[nx][ny]) {
            safe[nx][ny] = true;
            stack.push([nx, ny]);
          }
        }
      }
      return b.map((row, i) => row.map((ch, j) => (ch === "O" && !safe[i][j] ? "X" : ch)).join("")).join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const b = [];
      for (let i = 1; i <= r; i++) b.push([...lines[i].trim()]);
      // For every O, search its region and see whether it can touch the border.
      const out = b.map((row) => [...row]);
      for (let i = 0; i < r; i++) {
        for (let j = 0; j < c; j++) {
          if (b[i][j] !== "O") continue;
          const seen = new Set([i * c + j]);
          const queue = [[i, j]];
          let escapes = false;
          for (let k = 0; k < queue.length; k++) {
            const [x, y] = queue[k];
            if (x === 0 || y === 0 || x === r - 1 || y === c - 1) escapes = true;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && ny >= 0 && nx < r && ny < c && b[nx][ny] === "O" && !seen.has(nx * c + ny)) {
                seen.add(nx * c + ny);
                queue.push([nx, ny]);
              }
            }
          }
          if (!escapes) out[i][j] = "X";
        }
      }
      return out.map((row) => row.join("")).join("\n");
    },
    inputs: [
      "4 4\nXXXX\nXOOX\nXXOX\nXOXX",
      "1 1\nX",
      "1 1\nO",
      "3 3\nXXX\nXOX\nXXX",
      "3 3\nOOO\nOXO\nOOO",
      "4 5\nXOXXX\nXOOXX\nXXOXX\nXXXXO",
      "5 5\nXXXXX\nXOOOX\nXOXOX\nXOOOX\nXXXXX",
      charGrid(24, 26, (r, c) => ((r * 11 + c * 7 + ((r * c) % 4)) % 9 < 5 ? "O" : "X")),
      charGrid(40, 40, (r, c) => ((r * 19 + c * 23 + (r ^ c)) % 10 < 6 ? "O" : "X")),
    ],
  },
  {
    slug: "rotting-oranges",
    description:
      "A grid holds 0 (empty), 1 (fresh orange) and 2 (rotten orange). Every minute, each fresh orange that is directly next to (up, down, left or right of) a rotten orange becomes rotten. Print the minimum number of minutes until no fresh orange remains, or -1 if some fresh orange can never rot. If there are no fresh oranges at the start, the answer is 0.",
    inputFormat: "Line 1: rows and cols. Then one line per row with cols space-separated values, each 0, 1 or 2.",
    outputFormat: "A single integer: the minutes needed, or -1.",
    constraints: "1 <= rows, cols <= 100",
    hint: "// input[0] is 'rows cols'; then rows lines of 0/1/2 values",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const g = [];
      for (let i = 1; i <= r; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      // Multi-source breadth-first search from every rotten orange at once.
      let fresh = 0;
      let queue = [];
      for (let i = 0; i < r; i++)
        for (let j = 0; j < c; j++) {
          if (g[i][j] === 1) fresh++;
          else if (g[i][j] === 2) queue.push([i, j]);
        }
      let minutes = 0;
      while (queue.length && fresh > 0) {
        const next = [];
        for (const [x, y] of queue) {
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < r && ny < c && g[nx][ny] === 1) {
              g[nx][ny] = 2;
              fresh--;
              next.push([nx, ny]);
            }
          }
        }
        queue = next;
        minutes++;
      }
      return String(fresh > 0 ? -1 : minutes);
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      let g = [];
      for (let i = 1; i <= r; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      // Simulate whole minutes by rescanning the grid until nothing changes.
      let minutes = 0;
      for (;;) {
        const next = g.map((row) => [...row]);
        let changed = false;
        for (let i = 0; i < r; i++)
          for (let j = 0; j < c; j++) {
            if (g[i][j] !== 1) continue;
            const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[i + dx] && g[i + dx][j + dy] === 2);
            if (near) {
              next[i][j] = 2;
              changed = true;
            }
          }
        if (!changed) break;
        g = next;
        minutes++;
      }
      return String(g.some((row) => row.includes(1)) ? -1 : minutes);
    },
    inputs: [
      "3 3\n2 1 1\n1 1 0\n0 1 1",
      "3 3\n2 1 1\n0 1 1\n1 0 1",
      "1 1\n0",
      "1 2\n0 2",
      "1 1\n1",
      "2 2\n2 2\n2 2",
      "3 3\n1 1 1\n1 2 1\n1 1 1",
      gridText(25, 25, (r, c) => ((r * 5 + c * 11) % 17 === 0 ? 2 : (r * 3 + c * 7) % 9 === 0 ? 0 : 1)),
      gridText(40, 40, (r, c) => (r === 0 && c === 0 ? 2 : (r * 13 + c * 29 + (r ^ c)) % 23 === 0 ? 0 : 1)),
    ],
  },
  {
    slug: "flood-fill",
    description:
      "A grid of integers is an image where each number is a colour. Starting from the pixel at (sr, sc), change that pixel and every pixel connected to it horizontally or vertically that has the same original colour to a new colour. Print the resulting image.",
    inputFormat: "Line 1: rows and cols. Then one line per row with cols space-separated colours. Last line: sr sc newColor.",
    outputFormat: "The resulting image: one line per row, space-separated.",
    constraints: "1 <= rows, cols <= 50, 0 <= colours <= 65535",
    hint: "// input[0] is 'rows cols'; then the rows; the last line is 'sr sc newColor'",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const g = [];
      for (let i = 1; i <= r; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      const [sr, sc, color] = lines[r + 1].trim().split(/\s+/).map(Number);
      const original = g[sr][sc];
      if (original !== color) {
        const stack = [[sr, sc]];
        g[sr][sc] = color;
        while (stack.length) {
          const [x, y] = stack.pop();
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < r && ny < c && g[nx][ny] === original) {
              g[nx][ny] = color;
              stack.push([nx, ny]);
            }
          }
        }
      }
      return g.map((row) => row.join(" ")).join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [r, c] = lines[0].trim().split(/\s+/).map(Number);
      const g = [];
      for (let i = 1; i <= r; i++) g.push(lines[i].trim().split(/\s+/).map(Number));
      const [sr, sc, color] = lines[r + 1].trim().split(/\s+/).map(Number);
      const original = g[sr][sc];
      // Grow the marked region by repeated sweeps until no more neighbours join it.
      const marked = Array.from({ length: r }, () => new Array(c).fill(false));
      marked[sr][sc] = true;
      let changed = true;
      while (changed) {
        changed = false;
        for (let i = 0; i < r; i++)
          for (let j = 0; j < c; j++) {
            if (marked[i][j] || g[i][j] !== original) continue;
            const touches = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => marked[i + dx] && marked[i + dx][j + dy]);
            if (touches) {
              marked[i][j] = true;
              changed = true;
            }
          }
      }
      return g.map((row, i) => row.map((v, j) => (marked[i][j] ? color : v)).join(" ")).join("\n");
    },
    inputs: [
      "3 3\n1 1 1\n1 1 0\n1 0 1\n1 1 2",
      "2 3\n0 0 0\n0 0 0\n0 0 0",
      "1 1\n5\n0 0 9",
      "1 1\n5\n0 0 5",
      "3 3\n1 2 3\n4 5 6\n7 8 9\n1 1 0",
      "3 4\n1 1 2 2\n1 3 2 3\n1 1 1 1\n0 0 7",
      "4 4\n0 0 0 0\n0 1 1 0\n0 1 1 0\n0 0 0 0\n1 1 3",
      gridText(30, 30, (r, c) => ((r >> 2) + (c >> 2)) % 3) + "\n12 12 7",
      gridText(45, 45, (r, c) => ((r * 7 + c * 11) % 13 < 4 ? 1 : 0)) + "\n20 20 5",
    ],
  },
];
