import { rng } from "./_tree-helpers.mjs";

export default [
  {
    slug: "word-ladder",
    description:
      "You are given a begin word, an end word and a dictionary of words that all have the same length. In one step you may change exactly one letter of the current word, and the new word must be in the dictionary. Print the number of words in the shortest sequence that starts with the begin word and ends with the end word (counting both), or 0 if no such sequence exists. The begin word does not need to be in the dictionary, but the end word must be.",
    inputFormat: "Line 1: beginWord and endWord separated by a space. Line 2: the dictionary words separated by spaces.",
    outputFormat: "A single integer: the length of the shortest transformation sequence, or 0.",
    constraints: "1 <= word length <= 10, 1 <= dictionary size <= 3000, lowercase letters, begin != end",
    hint: "// input[0] is 'beginWord endWord', input[1] is the dictionary",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [begin, end] = lines[0].trim().split(/\s+/);
      const dict = new Set(lines[1].trim().split(/\s+/));
      if (!dict.has(end)) return "0";
      // Group words by "pattern with one wildcard" so neighbours are found without comparing every pair.
      const buckets = new Map();
      const all = [begin, ...dict];
      for (const w of all) {
        for (let i = 0; i < w.length; i++) {
          const key = w.slice(0, i) + "*" + w.slice(i + 1);
          if (!buckets.has(key)) buckets.set(key, []);
          buckets.get(key).push(w);
        }
      }
      const dist = new Map([[begin, 1]]);
      const queue = [begin];
      for (let h = 0; h < queue.length; h++) {
        const w = queue[h];
        if (w === end) return String(dist.get(w));
        for (let i = 0; i < w.length; i++) {
          for (const nb of buckets.get(w.slice(0, i) + "*" + w.slice(i + 1))) {
            if (!dist.has(nb)) {
              dist.set(nb, dist.get(w) + 1);
              queue.push(nb);
            }
          }
        }
      }
      return "0";
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [begin, end] = lines[0].trim().split(/\s+/);
      const words = [...new Set(lines[1].trim().split(/\s+/))];
      if (!words.includes(end)) return "0";
      const differByOne = (a, b) => {
        let diff = 0;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && ++diff > 1) return false;
        return diff === 1;
      };
      // Layer by layer, compare the current words against every dictionary word.
      let frontier = [begin];
      const used = new Set([begin]);
      for (let steps = 1; frontier.length; steps++) {
        if (frontier.includes(end)) return String(steps);
        const next = [];
        for (const w of frontier)
          for (const cand of words) if (!used.has(cand) && differByOne(w, cand)) {
            used.add(cand);
            next.push(cand);
          }
        frontier = next;
      }
      return "0";
    },
    inputs: [
      "hit cog\nhot dot dog lot log cog",
      "hit cog\nhot dot dog lot log",
      "a c\na b c",
      "hot dog\nhot dog",
      "cat dog\ncot cog dog cat",
      "red tax\nted tex red tad tax tex",
      "lead gold\nload goad gold lead lood",
      (() => {
        const rand = rng(14);
        const words = new Set();
        // 5 letters over 4 positions gives only 625 distinct words, so ask for fewer than that.
        while (words.size < 450) words.add(Array.from({ length: 4 }, () => "abcde"[Math.floor(rand() * 5)]).join(""));
        return "aaaa eeee\n" + [...words, "eeee"].join(" ");
      })(),
      (() => {
        const words = [];
        for (let i = 0; i < 26; i++) words.push("a".repeat(5) .slice(0, 4) + String.fromCharCode(97 + i));
        return "bbbba zzzzz\n" + words.join(" ") + " zzzzz";
      })(),
    ],
  },
  {
    slug: "network-delay-time",
    description:
      "A network has n nodes numbered 1 to n and directed links 'u v w': a signal sent from u arrives at v after w time units. A signal starts at node k at time 0 and spreads along the links. Print how long it takes until all n nodes have received it (the largest of the shortest travel times), or -1 if some node can never be reached.",
    inputFormat: "Line 1: n, m and k. Then m lines 'u v w'.",
    outputFormat: "A single integer: the time for all nodes to receive the signal, or -1.",
    constraints: "1 <= n <= 300, 0 <= m <= 3000, 1 <= w <= 100",
    hint: "// input[0] is 'n m k'; the next m lines are 'u v w'",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [n, m, k] = lines[0].trim().split(/\s+/).map(Number);
      const adj = Array.from({ length: n + 1 }, () => []);
      for (let i = 1; i <= m; i++) {
        const [u, v, w] = lines[i].trim().split(/\s+/).map(Number);
        adj[u].push([v, w]);
      }
      // Dijkstra with a linear scan for the closest unfinished node.
      const dist = new Array(n + 1).fill(Infinity);
      const done = new Array(n + 1).fill(false);
      dist[k] = 0;
      for (let round = 0; round < n; round++) {
        let u = -1;
        for (let x = 1; x <= n; x++) if (!done[x] && (u === -1 || dist[x] < dist[u])) u = x;
        if (u === -1 || dist[u] === Infinity) break;
        done[u] = true;
        for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
      }
      let worst = 0;
      for (let x = 1; x <= n; x++) worst = Math.max(worst, dist[x]);
      return String(worst === Infinity ? -1 : worst);
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [n, m, k] = lines[0].trim().split(/\s+/).map(Number);
      const edges = [];
      for (let i = 1; i <= m; i++) edges.push(lines[i].trim().split(/\s+/).map(Number));
      // Bellman-Ford: relax every link up to n times.
      const dist = new Array(n + 1).fill(Infinity);
      dist[k] = 0;
      for (let pass = 0; pass < n; pass++) {
        let changed = false;
        for (const [u, v, w] of edges) {
          if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            changed = true;
          }
        }
        if (!changed) break;
      }
      let worst = 0;
      for (let x = 1; x <= n; x++) worst = Math.max(worst, dist[x]);
      return String(worst === Infinity ? -1 : worst);
    },
    inputs: [
      "4 3 2\n2 1 1\n2 3 1\n3 4 1",
      "2 1 1\n1 2 1",
      "2 1 2\n1 2 1",
      "1 0 1",
      "3 3 1\n1 2 5\n2 3 5\n1 3 20",
      "4 4 1\n1 2 1\n1 3 4\n2 3 1\n3 4 1",
      "3 2 1\n1 2 1\n3 2 1",
      "5 7 3\n3 1 2\n3 2 7\n1 4 3\n2 4 1\n4 5 9\n5 3 1\n2 5 10",
      (() => {
        const rand = rng(31);
        const n = 120;
        const edges = [];
        for (let i = 1; i < n; i++) edges.push(i + " " + (i + 1) + " " + (1 + Math.floor(rand() * 20)));
        for (let e = 0; e < 600; e++) {
          const a = 1 + Math.floor(rand() * n);
          const b = 1 + Math.floor(rand() * n);
          if (a !== b) edges.push(a + " " + b + " " + (1 + Math.floor(rand() * 60)));
        }
        return n + " " + edges.length + " 1\n" + edges.join("\n");
      })(),
    ],
  },
  {
    slug: "cheapest-flights-within-k-stops",
    description:
      "There are n cities numbered 0 to n-1 and one-way flights 'from to price'. Find the cheapest total price to travel from the source city to the destination city using at most k stops, where a stop is an intermediate city between them (so at most k + 1 flights). Print the price, or -1 if there is no such route.",
    inputFormat: "Line 1: n and m. Then m lines 'from to price'. Last line: src dst k.",
    outputFormat: "A single integer: the cheapest price, or -1.",
    constraints: "2 <= n <= 100, 0 <= m <= 2000, 1 <= price <= 10000, 0 <= k <= n",
    hint: "// input[0] is 'n m'; then m flights; the last line is 'src dst k'",
    solve: function solve(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const flights = [];
      for (let i = 1; i <= m; i++) flights.push(lines[i].trim().split(/\s+/).map(Number));
      const [src, dst, k] = lines[m + 1].trim().split(/\s+/).map(Number);
      // Bellman-Ford limited to k + 1 flights: each round extends every best route by one flight.
      let best = new Array(n).fill(Infinity);
      best[src] = 0;
      for (let round = 0; round <= k; round++) {
        const next = [...best];
        for (const [u, v, p] of flights) if (best[u] + p < next[v]) next[v] = best[u] + p;
        best = next;
      }
      return String(best[dst] === Infinity ? -1 : best[dst]);
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const [n, m] = lines[0].trim().split(/\s+/).map(Number);
      const adj = Array.from({ length: n }, () => []);
      for (let i = 1; i <= m; i++) {
        const [u, v, p] = lines[i].trim().split(/\s+/).map(Number);
        adj[u].push([v, p]);
      }
      const [src, dst, k] = lines[m + 1].trim().split(/\s+/).map(Number);
      // Dijkstra over states (city, flights used so far), always expanding the cheapest unfinished state.
      const maxFlights = k + 1;
      const cost = Array.from({ length: n }, () => new Array(maxFlights + 1).fill(Infinity));
      const done = Array.from({ length: n }, () => new Array(maxFlights + 1).fill(false));
      cost[src][0] = 0;
      for (;;) {
        let bu = -1;
        let bj = -1;
        let bc = Infinity;
        for (let u = 0; u < n; u++)
          for (let j = 0; j <= maxFlights; j++) if (!done[u][j] && cost[u][j] < bc) {
            bc = cost[u][j];
            bu = u;
            bj = j;
          }
        if (bu === -1) break;
        done[bu][bj] = true;
        if (bj === maxFlights) continue;
        for (const [v, p] of adj[bu]) if (bc + p < cost[v][bj + 1]) cost[v][bj + 1] = bc + p;
      }
      const answer = Math.min(...cost[dst]);
      return String(answer === Infinity ? -1 : answer);
    },
    inputs: [
      "4 5\n0 1 100\n1 2 100\n2 0 100\n1 3 600\n2 3 200\n0 3 1",
      "3 3\n0 1 100\n1 2 100\n0 2 500\n0 2 1",
      "3 3\n0 1 100\n1 2 100\n0 2 500\n0 2 0",
      "2 0\n0 1 5",
      "2 1\n0 1 7\n0 1 0",
      "4 4\n0 1 1\n1 2 1\n2 3 1\n0 3 10\n0 3 1",
      "4 4\n0 1 1\n1 2 1\n2 3 1\n0 3 10\n0 3 2",
      "5 6\n0 1 5\n1 2 5\n2 3 5\n3 4 5\n0 4 100\n1 4 50\n0 4 2",
      (() => {
        const rand = rng(53);
        const n = 60;
        const flights = [];
        for (let e = 0; e < 700; e++) {
          const a = Math.floor(rand() * n);
          const b = Math.floor(rand() * n);
          if (a !== b) flights.push(a + " " + b + " " + (50 + Math.floor(rand() * 900)));
        }
        return n + " " + flights.length + "\n" + flights.join("\n") + "\n0 59 3";
      })(),
    ],
  },
  {
    slug: "accounts-merge",
    description:
      "Each line describes an account: a person's name followed by the email addresses on that account. Two accounts belong to the same person if they share at least one email address (directly or through a chain of accounts); people with the same name are not necessarily the same person. Merge the accounts. For each merged account print the name followed by its distinct emails in ascending alphabetical order. Print the merged accounts ordered by the first (smallest) email of each.",
    inputFormat: "Line 1: n, the number of accounts. Then n lines: 'name email1 email2 ...' (single spaces, lowercase).",
    outputFormat: "One line per merged account: 'name email1 email2 ...' with emails sorted, accounts ordered by their first email.",
    constraints: "1 <= n <= 1000, each account has 1 to 10 emails; the accounts that share emails always carry the same name",
    hint: "// input[0] is n; each next line is 'name email email ...'",
    solve: function solve(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x) => {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]];
          x = parent[x];
        }
        return x;
      };
      const owner = new Map();
      const names = [];
      const emails = [];
      for (let i = 0; i < n; i++) {
        const [name, ...list] = lines[i + 1].trim().split(/\s+/);
        names.push(name);
        emails.push(list);
        for (const e of list) {
          if (owner.has(e)) parent[find(i)] = find(owner.get(e));
          else owner.set(e, i);
        }
      }
      const groups = new Map();
      for (let i = 0; i < n; i++) {
        const root = find(i);
        if (!groups.has(root)) groups.set(root, new Set());
        for (const e of emails[i]) groups.get(root).add(e);
      }
      const out = [];
      for (const [root, set] of groups) out.push([...set].sort());
      const rows = [];
      for (const [root, set] of groups) {
        const sorted = [...set].sort();
        rows.push({ first: sorted[0], text: names[root] + " " + sorted.join(" ") });
      }
      rows.sort((a, b) => (a.first < b.first ? -1 : a.first > b.first ? 1 : 0));
      return rows.map((r) => r.text).join("\n");
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      // Keep merging any two groups that share an email until nothing overlaps.
      let groups = [];
      for (let i = 1; i <= n; i++) {
        const [name, ...list] = lines[i].trim().split(/\s+/);
        groups.push({ name, set: new Set(list) });
      }
      let merged = true;
      while (merged) {
        merged = false;
        outer: for (let i = 0; i < groups.length; i++) {
          for (let j = i + 1; j < groups.length; j++) {
            if ([...groups[i].set].some((e) => groups[j].set.has(e))) {
              for (const e of groups[j].set) groups[i].set.add(e);
              groups.splice(j, 1);
              merged = true;
              break outer;
            }
          }
        }
      }
      const rows = groups.map((g) => {
        const sorted = [...g.set].sort();
        return { first: sorted[0], text: g.name + " " + sorted.join(" ") };
      });
      rows.sort((a, b) => (a.first < b.first ? -1 : a.first > b.first ? 1 : 0));
      return rows.map((r) => r.text).join("\n");
    },
    inputs: [
      "4\njohn johnsmith@mail.com john_newyork@mail.com\njohn johnsmith@mail.com john00@mail.com\nmary mary@mail.com\njohn johnnybravo@mail.com",
      "1\nann ann@x.com",
      "2\nbob a@x.com\nbob b@x.com",
      "2\nbob a@x.com b@x.com\nbob b@x.com a@x.com",
      "3\nsam s1@x.com\nsam s2@x.com\nsam s1@x.com s2@x.com",
      "5\nal a1@m a2@m\nbo b1@m\nal a2@m a3@m\nbo b1@m b2@m\ncy c1@m",
      "3\neve z@m\neve y@m z@m\nfay a@m",
      (() => {
        const rand = rng(61);
        const rows = [];
        for (let i = 0; i < 150; i++) {
          const person = Math.floor(rand() * 40);
          const k = 1 + Math.floor(rand() * 3);
          const em = Array.from({ length: k }, () => "u" + person + "e" + Math.floor(rand() * 4) + "@m");
          rows.push("p" + person + " " + [...new Set(em)].join(" "));
        }
        return rows.length + "\n" + rows.join("\n");
      })(),
    ],
  },
  {
    slug: "min-cost-to-connect-all-points",
    description:
      "Points are placed on a 2D plane. The cost of connecting two points (x1, y1) and (x2, y2) with a cable is the Manhattan distance |x1 - x2| + |y1 - y2|. Find the minimum total cost of cables needed so that every point is connected to every other point, directly or through other points, using the fewest cables possible (exactly n - 1).",
    inputFormat: "Line 1: n. Then n lines 'x y'.",
    outputFormat: "A single integer: the minimum total cost.",
    constraints: "1 <= n <= 400, -10^6 <= x, y <= 10^6, all points distinct",
    hint: "// input[0] is n; the next n lines are 'x y'",
    solve: function solve(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const pts = [];
      for (let i = 1; i <= n; i++) pts.push(lines[i].trim().split(/\s+/).map(Number));
      // Prim's algorithm: grow the connected set one cheapest point at a time.
      const dist = new Array(n).fill(Infinity);
      const inTree = new Array(n).fill(false);
      dist[0] = 0;
      let total = 0;
      for (let round = 0; round < n; round++) {
        let u = -1;
        for (let i = 0; i < n; i++) if (!inTree[i] && (u === -1 || dist[i] < dist[u])) u = i;
        inTree[u] = true;
        total += dist[u];
        for (let v = 0; v < n; v++) {
          if (!inTree[v]) {
            const d = Math.abs(pts[u][0] - pts[v][0]) + Math.abs(pts[u][1] - pts[v][1]);
            if (d < dist[v]) dist[v] = d;
          }
        }
      }
      return String(total);
    },
    brute: function brute(input) {
      const lines = input.split("\n");
      const n = Number(lines[0]);
      const pts = [];
      for (let i = 1; i <= n; i++) pts.push(lines[i].trim().split(/\s+/).map(Number));
      // Kruskal's algorithm: sort every possible cable and add the cheapest ones that join separate groups.
      const edges = [];
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) edges.push([Math.abs(pts[i][0] - pts[j][0]) + Math.abs(pts[i][1] - pts[j][1]), i, j]);
      edges.sort((a, b) => a[0] - b[0]);
      const parent = Array.from({ length: n }, (_, i) => i);
      const find = (x) => {
        while (parent[x] !== x) {
          parent[x] = parent[parent[x]];
          x = parent[x];
        }
        return x;
      };
      let total = 0;
      for (const [d, i, j] of edges) {
        const a = find(i);
        const b = find(j);
        if (a !== b) {
          parent[a] = b;
          total += d;
        }
      }
      return String(total);
    },
    inputs: [
      "5\n0 0\n2 2\n3 10\n5 2\n7 0",
      "5\n3 12\n-2 5\n-4 1\n-3 -3\n8 7",
      "1\n0 0",
      "2\n0 0\n5 5",
      "3\n0 0\n0 1\n0 2",
      "4\n0 0\n10 0\n0 10\n10 10",
      "4\n-1000000 -1000000\n1000000 1000000\n-1000000 1000000\n1000000 -1000000",
      "6\n1 1\n3 1\n5 1\n1 4\n3 4\n5 4",
      (() => {
        const rand = rng(97);
        const seen = new Set();
        while (seen.size < 300) seen.add(Math.floor(rand() * 4000) - 2000 + " " + (Math.floor(rand() * 4000) - 2000));
        return seen.size + "\n" + [...seen].join("\n");
      })(),
    ],
  },
];
