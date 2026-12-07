import { P, r, arr, distinct, word, graph, rng, ri } from "./_orig.mjs";

const edgesDag = (seed, n, e) => {
  const g = rng(seed), seen = new Set(), out = [];
  while (out.length < e) {
    const a = ri(g, 0, n - 1), b = ri(g, 0, n - 1);
    if (a <= b || seen.has(a + "-" + b)) continue;
    seen.add(a + "-" + b);
    out.push(a + " " + b); // course a needs b (a > b) -> acyclic
  }
  return [n + " " + e, ...out].join("\n");
};

export default [
  P("01-knapsack",
    r`const w=N(L[0]),v=N(L[1]),W=Number(L[2]);const dp=new Array(W+1).fill(0);for(let i=0;i<w.length;i++)for(let c=W;c>=w[i];c--)dp[c]=Math.max(dp[c],dp[c-w[i]]+v[i]);return String(dp[W]);`,
    r`const w=N(L[0]),v=N(L[1]),W=Number(L[2]);const n=w.length;let best=0;for(let m=0;m<(1<<n);m++){let ws=0,vs=0;for(let i=0;i<n;i++)if((m>>i)&1){ws+=w[i];vs+=v[i];}if(ws<=W&&vs>best)best=vs;}return String(best);`,
    ["5 6\n10 20\n4", "10 20 30\n60 100 120\n50", "3 4 5\n1 2 3\n2", arr(1, 14, 1, 30) + "\n" + arr(2, 14, 1, 60) + "\n70", "7\n9\n7"]),

  P("anagram-check",
    r`return String([...L[0]].sort().join("")===[...L[1]].sort().join(""));`,
    r`const c={};for(const ch of L[0])c[ch]=(c[ch]||0)+1;for(const ch of L[1])c[ch]=(c[ch]||0)-1;return String(Object.values(c).every(v=>v===0));`,
    ["listen\nsilent", "abc\nabd", "aab\nabb", "anagram\nnagaram", "rat\ncar", "zzz\nzzz"]),

  P("best-time-to-buy-and-sell-stock",
    r`let min=Infinity,best=0;for(const p of N(L[0])){min=Math.min(min,p);best=Math.max(best,p-min);}return String(best);`,
    r`const a=N(L[0]);let best=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)best=Math.max(best,a[j]-a[i]);return String(best);`,
    ["7 1 5 3 6 4", "7 6 4 3 1", "2 4 1", "3", arr(3, 300, 1, 1000), "1 2 3 4 5 100"]),

  P("bfs-traversal-order",
    r`const [n,e]=N(L[0]);const adj=Array.from({length:n},()=>[]);for(let i=1;i<=e;i++){const [u,v]=N(L[i]);adj[u].push(v);adj[v].push(u);}adj.forEach(a=>a.sort((x,y)=>x-y));const seen=new Array(n).fill(false),order=[0],q=[0];seen[0]=true;while(q.length){const u=q.shift();for(const v of adj[u])if(!seen[v]){seen[v]=true;order.push(v);q.push(v);}}return order.join(" ");`,
    r`const [n,e]=N(L[0]);const m=Array.from({length:n},()=>new Array(n).fill(0));for(let i=1;i<=e;i++){const [u,v]=N(L[i]);m[u][v]=m[v][u]=1;}const order=[0];const vis=new Set([0]);for(let i=0;i<order.length;i++){for(let j=0;j<n;j++)if(m[order[i]][j]&&!vis.has(j)){vis.add(j);order.push(j);}}return order.join(" ");`,
    [graph(11, 8, 10), graph(12, 6, 3), "5 0", graph(13, 12, 20), "4 3\n0 3\n3 2\n2 1"]),

  P("binary-search",
    r`const a=N(L[0]),t=Number(L[1]);let lo=0,hi=a.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(a[m]===t)return String(m);if(a[m]<t)lo=m+1;else hi=m-1;}return "-1";`,
    r`const a=N(L[0]),t=Number(L[1]);return String(a.indexOf(t));`,
    ["1 3 5 7 9 11\n11", "5\n5", "5\n4", "-8 -3 0 4 9\n-3", "2 4 6 8 10 12 14\n13", distinct(5, 200, -500, 500).sort((x, y) => x - y).join(" ") + "\n" + 0]),

  P("binary-tree-level-sums",
    r`const a=N(L[0]);const out=[];let s=0,sz=1;while(s<a.length){out.push(a.slice(s,s+sz).reduce((x,y)=>x+y,0));s+=sz;sz*=2;}return out.join("\n");`,
    r`const a=N(L[0]);const sums={};for(let i=0;i<a.length;i++){let d=0;while(Math.pow(2,d+1)-1<=i)d++;sums[d]=(sums[d]||0)+a[i];}return Object.keys(sums).map(Number).sort((x,y)=>x-y).map(k=>sums[k]).join("\n");`,
    [arr(21, 15, -9, 9), arr(22, 10, 1, 20), "-5 3", arr(23, 63, -50, 50), "7 -7 7 -7 7 -7 7 -7"]),

  P("bst-height-sequential-insertions",
    r`const a=N(L[0]);const l=[],rt=[],dep=[0];let h=0;const v=[a[0]];l.push(-1);rt.push(-1);for(let i=1;i<a.length;i++){let c=0;for(;;){const go=a[i]<v[c]?l:rt;if(go[c]===-1){v.push(a[i]);l.push(-1);rt.push(-1);go[c]=v.length-1;dep.push(dep[c]+1);h=Math.max(h,dep[c]+1);break;}c=go[c];}}return String(h);`,
    r`const a=N(L[0]);const ins=(t,x)=>{if(!t)return{v:x,l:null,r:null};if(x<t.v)t.l=ins(t.l,x);else t.r=ins(t.r,x);return t};const hh=(t)=>t?1+Math.max(hh(t.l),hh(t.r)):-1;let root=null;for(const x of a)root=ins(root,x);return String(hh(root));`,
    ["1 2 3 4 5", "5 3 8 1 4 7 9", "10 5 15 3 7 12 20 1", distinct(31, 60, -300, 300).join(" "), distinct(32, 12, 1, 100).sort((x, y) => x - y).join(" ")]),

  P("ceiling-in-bst",
    r`const a=N(L[0]),x=Number(L[1]);let best=null;for(const v of a)if(v>=x&&(best===null||v<best))best=v;return String(best===null?-1:best);`,
    r`const a=N(L[0]),x=Number(L[1]);const ins=(t,k)=>{if(!t)return{v:k,l:null,r:null};if(k<t.v)t.l=ins(t.l,k);else t.r=ins(t.r,k);return t};let root=null;for(const k of a)root=ins(root,k);let res=-1,c=root;while(c){if(c.v===x){res=x;break;}if(c.v>x){res=c.v;c=c.l;}else c=c.r;}return String(res);`,
    ["5 3 8 1 4\n6", "5 3 8 1 4\n9", "5 3 8 1 4\n5", "10\n3", "10 5 15 2 7 12 20\n13", distinct(41, 80, 0, 400).join(" ") + "\n150"]),

  P("climbing-stairs",
    r`let a=1n,b=1n;const n=Number(L[0]);for(let i=1;i<n;i++){[a,b]=[b,a+b];}return String(n<=1?1n:b);`,
    r`const f=(n)=>n<=1?1n:f(n-1)+f(n-2);return String(f(Number(L[0])));`,
    ["1", "4", "10", "20", "25", "12"]),

  P("connect-ropes-minimum-cost",
    r`const h=N(L[0]).sort((a,b)=>a-b);let cost=0;while(h.length>1){const a=h.shift(),b=h.shift();cost+=a+b;let i=0;while(i<h.length&&h[i]<a+b)i++;h.splice(i,0,a+b);}return String(cost);`,
    r`const best=(a)=>{if(a.length===1)return 0;let m=Infinity;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const rest=a.filter((_,k)=>k!==i&&k!==j);rest.push(a[i]+a[j]);m=Math.min(m,a[i]+a[j]+best(rest));}return m};return String(best(N(L[0])));`,
    ["4 3 2 6", "1 2 3 4 5", "10", "5 5 5 5", "1 1 1 1 1 1 1", "20 4 8 2", "9 1 7 3 5"]),

  P("connected-components",
    r`const [n,e]=N(L[0]);const p=Array.from({length:n},(_,i)=>i);const f=(x)=>{while(p[x]!==x){p[x]=p[p[x]];x=p[x];}return x};let c=n;for(let i=1;i<=e;i++){const [u,v]=N(L[i]);const a=f(u),b=f(v);if(a!==b){p[a]=b;c--;}}return String(c);`,
    r`const [n,e]=N(L[0]);const adj=Array.from({length:n},()=>[]);for(let i=1;i<=e;i++){const [u,v]=N(L[i]);adj[u].push(v);adj[v].push(u);}const seen=new Array(n).fill(false);let c=0;for(let s=0;s<n;s++){if(seen[s])continue;c++;const st=[s];seen[s]=true;while(st.length){const u=st.pop();for(const v of adj[u])if(!seen[v]){seen[v]=true;st.push(v);}}}return String(c);`,
    [graph(51, 10, 4), graph(52, 10, 14), "6 0", graph(53, 30, 20), "1 0", graph(54, 15, 7)]),

  P("container-with-most-water",
    r`const h=N(L[0]);let i=0,j=h.length-1,best=0;while(i<j){best=Math.max(best,Math.min(h[i],h[j])*(j-i));if(h[i]<h[j])i++;else j--;}return String(best);`,
    r`const h=N(L[0]);let best=0;for(let i=0;i<h.length;i++)for(let j=i+1;j<h.length;j++)best=Math.max(best,Math.min(h[i],h[j])*(j-i));return String(best);`,
    ["1 8 6 2 5 4 8 3 7", "1 1", "4 3 2 1 4", arr(61, 200, 0, 100), "0 0 0 5 0", "9 1 1 1 9", "2 3 10 5 7 8 9"]),

  P("count-inversions",
    r`const a=N(L[0]);const ms=(x)=>{if(x.length<2)return[x,0];const m=x.length>>1;const [l,cl]=ms(x.slice(0,m)),[rr,cr]=ms(x.slice(m));let i=0,j=0,c=cl+cr;const o=[];while(i<l.length||j<rr.length){if(j>=rr.length||(i<l.length&&l[i]<=rr[j]))o.push(l[i++]);else{c+=l.length-i;o.push(rr[j++]);}}return[o,c]};return String(ms(a)[1]);`,
    r`const a=N(L[0]);let c=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]>a[j])c++;return String(c);`,
    ["2 4 1 3 5", "1 2 3 4 5", "5 4 3 2 1", "3 3 3", arr(71, 300, -50, 50), "1"]),

  P("count-leaf-nodes",
    r`const n=N(L[0]).length;return String(n-Math.floor(n/2));`,
    r`const a=N(L[0]);let c=0;for(let i=0;i<a.length;i++)if(2*i+1>=a.length)c++;return String(c);`,
    ["1", "1 2", "1 2 3 4", arr(81, 40, 1, 9), arr(82, 100, 1, 9), "1 2 3 4 5 6 7 8"]),

  P("count-set-bits",
    r`let n=BigInt(L[0]),c=0;while(n>0n){c+=Number(n&1n);n>>=1n;}return String(c);`,
    r`return String(BigInt(L[0]).toString(2).split("1").length-1);`,
    ["0", "1023", "1000000000", "123456789", "536870912", "1073741823"]),

  P("count-subsets-sum-k",
    r`const a=N(L[0]),k=Number(L[1]);const dp=new Array(k+1).fill(0);dp[0]=1;for(const x of a)for(let s=k;s>=x;s--)dp[s]+=dp[s-x];return String(dp[k]);`,
    r`const a=N(L[0]),k=Number(L[1]);let c=0;for(let m=0;m<(1<<a.length);m++){let s=0;for(let i=0;i<a.length;i++)if((m>>i)&1)s+=a[i];if(s===k)c++;}return String(c);`,
    ["2 3 5 6 8 10\n10", "1 1 1 1\n2", "0 0 1\n1", "5\n5", "3 34 4 12 5 2\n9", arr(91, 14, 0, 9) + "\n20"]),

  P("count-vowels",
    r`return String((L[0].match(/[aeiou]/gi)||[]).length);`,
    r`let c=0;for(const ch of L[0].toLowerCase())if("aeiou".includes(ch))c++;return String(c);`,
    ["Hello World", "rhythm", "AEIOUaeiou", "Programming Is Fun", "bcdfg aeb"]),

  P("count-zero-sum-triplets",
    r`const a=N(L[0]);const cnt=new Map();let t=0;for(let j=0;j<a.length;j++){for(let k=j+1;k<a.length;k++)t+=cnt.get(-(a[j]+a[k]))||0;cnt.set(a[j],(cnt.get(a[j])||0)+1);}return String(t);`,
    r`const a=N(L[0]);let t=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++)if(a[i]+a[j]+a[k]===0)t++;return String(t);`,
    ["0 -1 2 -3 1", "0 0 0 0", "1 2 3", "-1 0 1 2 -1 -4", arr(101, 60, -10, 10), "5"]),

  P("course-schedule-feasibility",
    r`const [n,p]=N(L[0]);const adj=Array.from({length:n},()=>[]),deg=new Array(n).fill(0);for(let i=1;i<=p;i++){const [a,b]=N(L[i]);adj[b].push(a);deg[a]++;}const q=[];for(let i=0;i<n;i++)if(deg[i]===0)q.push(i);let done=0;while(q.length){const u=q.pop();done++;for(const v of adj[u])if(--deg[v]===0)q.push(v);}return String(done===n);`,
    r`const [n,p]=N(L[0]);const adj=Array.from({length:n},()=>[]);for(let i=1;i<=p;i++){const [a,b]=N(L[i]);adj[a].push(b);}const st=new Array(n).fill(0);let cyc=false;const dfs=(u)=>{st[u]=1;for(const v of adj[u]){if(st[v]===1)cyc=true;else if(st[v]===0)dfs(v);}st[u]=2};for(let i=0;i<n;i++)if(st[i]===0)dfs(i);return String(!cyc);`,
    [edgesDag(111, 8, 9), "3 3\n0 1\n1 2\n2 0", "4 0", "2 2\n0 1\n1 0", edgesDag(112, 12, 20), "5 5\n1 0\n2 1\n3 2\n4 3\n0 4"]),

  P("detect-cycle-undirected-graph",
    r`const [n,e]=N(L[0]);const p=Array.from({length:n},(_,i)=>i);const f=(x)=>{while(p[x]!==x){p[x]=p[p[x]];x=p[x];}return x};for(let i=1;i<=e;i++){const [u,v]=N(L[i]);const a=f(u),b=f(v);if(a===b)return "true";p[a]=b;}return "false";`,
    r`const [n,e]=N(L[0]);const adj=Array.from({length:n},()=>[]);for(let i=1;i<=e;i++){const [u,v]=N(L[i]);adj[u].push(v);adj[v].push(u);}const seen=new Array(n).fill(false);let cyc=false;const dfs=(u,par)=>{seen[u]=true;for(const v of adj[u]){if(!seen[v])dfs(v,u);else if(v!==par)cyc=true;}};for(let s=0;s<n;s++)if(!seen[s])dfs(s,-1);return String(cyc);`,
    [graph(121, 8, 5), graph(122, 8, 10), "1 0", graph(123, 20, 12), graph(124, 20, 22), "5 4\n0 1\n1 2\n2 3\n3 4"]),
];
