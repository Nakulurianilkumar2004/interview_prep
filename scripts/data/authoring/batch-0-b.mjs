import { P, r, arr, distinct, word, graph, rng, ri } from "./_orig.mjs";

const sortedWithDups = (seed, n, hi) => arr(seed, n, 0, hi).split(" ").map(Number).sort((a, b) => a - b).join(" ");
const majority = (seed, n, val) => {
  const g = rng(seed);
  const a = Array.from({ length: n }, (_, i) => (i < Math.floor(n / 2) + 1 ? val : ri(g, -5, 5)));
  for (let i = a.length - 1; i > 0; i--) { const j = ri(g, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a.join(" ");
};
const rotated = (seed, n, k) => {
  const a = distinct(seed, n, -100, 100).sort((x, y) => x - y);
  return [...a.slice(k), ...a.slice(0, k)].join(" ");
};
const jobs = (seed, n, maxD, maxP) => {
  const g = rng(seed);
  return [n, ...Array.from({ length: n }, () => ri(g, 1, maxD) + " " + ri(g, 1, maxP))].join("\n");
};

export default [
  P("dfs-traversal-order",
    r`const [n,e]=N(L[0]);const adj=Array.from({length:n},()=>[]);for(let i=1;i<=e;i++){const [u,v]=N(L[i]);adj[u].push(v);adj[v].push(u);}adj.forEach(a=>a.sort((x,y)=>x-y));const seen=new Array(n).fill(false),order=[];const dfs=(u)=>{seen[u]=true;order.push(u);for(const v of adj[u])if(!seen[v])dfs(v);};dfs(0);return order.join(" ");`,
    r`const [n,e]=N(L[0]);const adj=Array.from({length:n},()=>[]);for(let i=1;i<=e;i++){const [u,v]=N(L[i]);adj[u].push(v);adj[v].push(u);}adj.forEach(a=>a.sort((x,y)=>y-x));const seen=new Array(n).fill(false),order=[],st=[0];while(st.length){const u=st.pop();if(seen[u])continue;seen[u]=true;order.push(u);for(const v of adj[u])if(!seen[v])st.push(v);}return order.join(" ");`,
    [graph(201, 8, 10), graph(202, 6, 3), "5 0", graph(203, 14, 22), "4 3\n0 3\n3 2\n2 1"]),

  P("diameter-of-binary-tree",
    r`const a=N(L[0]),n=a.length;const h=(i)=>i>=n?0:1+Math.max(h(2*i+1),h(2*i+2));let best=0;for(let i=0;i<n;i++)best=Math.max(best,h(2*i+1)+h(2*i+2));return String(best);`,
    r`const n=N(L[0]).length;const adj=Array.from({length:n},()=>[]);for(let i=1;i<n;i++){const p=(i-1)>>1;adj[i].push(p);adj[p].push(i);}let best=0;for(let s=0;s<n;s++){const d=new Array(n).fill(-1);d[s]=0;const q=[s];while(q.length){const u=q.shift();for(const v of adj[u])if(d[v]<0){d[v]=d[u]+1;q.push(v);}}best=Math.max(best,...d);}return String(best);`,
    ["1", "1 2", "1 2 3 4 5", arr(211, 31, 1, 9), arr(212, 10, 1, 9), arr(213, 50, 1, 9)]),

  P("evaluate-postfix-expression",
    r`const st=[];for(const t of L[0].trim().split(/\s+/)){if(["+","-","*","/"].includes(t)){const b=st.pop(),a=st.pop();st.push(t==="+"?a+b:t==="-"?a-b:t==="*"?a*b:Math.trunc(a/b));}else st.push(Number(t));}return String(st[0]);`,
    r`const tk=L[0].trim().split(/\s+/);while(tk.length>1){let k=0;while(!["+","-","*","/"].includes(tk[k]))k++;const a=Number(tk[k-2]),b=Number(tk[k-1]),o=tk[k];const v=o==="+"?a+b:o==="-"?a-b:o==="*"?a*b:Math.trunc(a/b);tk.splice(k-2,3,String(v));}return String(Number(tk[0]));`,
    ["3 4 + 2 *", "5 1 2 + 4 * + 3 -", "7 2 /", "-7 2 /", "2 3 4 * +", "100 5 / 2 /", "42"]),

  P("factorial",
    r`let f=1n;for(let i=2n;i<=BigInt(L[0]);i++)f*=i;return String(f);`,
    r`const f=(n)=>n<=1n?1n:n*f(n-1n);return String(f(BigInt(L[0])));`,
    ["1", "12", "7", "3", "11", "6"]),

  P("fibonacci-number",
    r`const n=Number(L[0]);let a=0n,b=1n;for(let i=0;i<n;i++){[a,b]=[b,a+b];}return String(a);`,
    r`const fd=(n)=>{if(n===0)return[0n,1n];const [a,b]=fd(Math.floor(n/2));const c=a*(2n*b-a),d=a*a+b*b;return n%2?[d,c+d]:[c,d];};return String(fd(Number(L[0]))[0]);`,
    ["1", "2", "20", "30", "40", "15"]),

  P("find-minimum-rotated-sorted-array",
    r`const a=N(L[0]);let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi)>>1;if(a[m]>a[hi])lo=m+1;else hi=m;}return String(a[lo]);`,
    r`return String(Math.min(...N(L[0])));`,
    [rotated(221, 9, 3), rotated(222, 1, 0), rotated(223, 2, 1), rotated(224, 50, 17), rotated(225, 12, 0), "4 5 6 7 0 1 2"]),

  P("first-and-last-occurrence",
    r`const a=N(L[0]),t=Number(L[1]);const lb=(x)=>{let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<x)lo=m+1;else hi=m;}return lo};const f=lb(t),l=lb(t+1)-1;return f<a.length&&a[f]===t?f+" "+l:"-1 -1";`,
    r`const a=N(L[0]),t=Number(L[1]);let f=-1,l=-1;for(let i=0;i<a.length;i++)if(a[i]===t){if(f<0)f=i;l=i;}return f+" "+l;`,
    ["1 2 2 2 3\n2", "5 7 7 8 8 10\n8", "1 2 3\n4", "2 2 2 2\n2", "1\n1", sortedWithDups(231, 60, 12) + "\n6"]),

  P("fizzbuzz",
    r`const n=Number(L[0]);const o=[];for(let i=1;i<=n;i++)o.push(i%15===0?"FizzBuzz":i%3===0?"Fizz":i%5===0?"Buzz":String(i));return o.join("\n");`,
    r`return Array.from({length:Number(L[0])},(_,k)=>{const i=k+1;let s="";if(i%3===0)s+="Fizz";if(i%5===0)s+="Buzz";return s||String(i);}).join("\n");`,
    ["1", "3", "5", "15", "30", "100"]),

  P("gcd-of-two-numbers",
    r`let [a,b]=N(L[0]);while(b){[a,b]=[b,a%b];}return String(a);`,
    r`const [a,b]=N(L[0]);for(let d=Math.min(a,b);d>=1;d--)if(a%d===0&&b%d===0)return String(d);`,
    ["1 1", "48 36", "1000000 999999", "270 192", "7 49", "123456 7890"]),

  P("height-of-binary-tree",
    r`const n=N(L[0]).length;let h=0;while(Math.pow(2,h+1)-1<n)h++;return String(h);`,
    r`let i=N(L[0]).length-1,d=0;while(i>0){i=(i-1)>>1;d++;}return String(d);`,
    ["1", "1 2", "1 2 3", arr(241, 8, 1, 9), arr(242, 15, 1, 9), arr(243, 100, 1, 9)]),

  P("house-robber",
    r`let a=0,b=0;for(const x of N(L[0])){[a,b]=[b,Math.max(b,a+x)];}return String(b);`,
    r`const a=N(L[0]);let best=0;for(let m=0;m<(1<<a.length);m++){if(m&(m>>1))continue;let s=0;for(let i=0;i<a.length;i++)if((m>>i)&1)s+=a[i];best=Math.max(best,s);}return String(best);`,
    ["2 7 9 3 1", "1 2 3 1", "5", "0 0 0", arr(251, 15, 0, 50), "10 1 1 10", "3 100 4"]),

  P("integer-square-root",
    r`const n=Number(L[0]);let s=Math.floor(Math.sqrt(n));while(s*s>n)s--;while((s+1)*(s+1)<=n)s++;return String(s);`,
    r`const n=BigInt(L[0]);let lo=0n,hi=n+1n;while(hi-lo>1n){const m=(lo+hi)/2n;if(m*m<=n)lo=m;else hi=m;}return String(lo);`,
    ["1", "15", "16", "99", "2000000000", "1999999999", "46340"]),

  P("job-sequencing-maximize-profit",
    r`const n=Number(L[0]);const js=[];for(let i=1;i<=n;i++){const [d,p]=N(L[i]);js.push([d,p]);}js.sort((a,b)=>b[1]-a[1]);const slot=new Array(n+2).fill(false);let tot=0;for(const [d,p] of js){for(let t=Math.min(d,n);t>=1;t--)if(!slot[t]){slot[t]=true;tot+=p;break;}}return String(tot);`,
    r`const n=Number(L[0]);const js=[];for(let i=1;i<=n;i++)js.push(N(L[i]));let best=0;for(let m=0;m<(1<<n);m++){const ch=[];let s=0;for(let i=0;i<n;i++)if((m>>i)&1){ch.push(js[i]);s+=js[i][1];}ch.sort((a,b)=>a[0]-b[0]);if(ch.every((j,k)=>k+1<=j[0])&&s>best)best=s;}return String(best);`,
    [jobs(261, 6, 4, 90), jobs(262, 8, 3, 50), jobs(263, 10, 10, 100), jobs(264, 12, 5, 99), jobs(265, 7, 7, 30)]),

  P("josephus-problem",
    r`const n=Number(L[0]),k=Number(L[1]);let s=0;for(let i=2;i<=n;i++)s=(s+k)%i;return String(s);`,
    r`const n=Number(L[0]),k=Number(L[1]);const c=Array.from({length:n},(_,i)=>i);let p=0;while(c.length>1){p=(p+k-1)%c.length;c.splice(p,1);}return String(c[0]);`,
    ["10\n1", "10\n2", "41\n3", "6\n7", "100\n17", "50\n50", "2\n1"]),

  P("kth-largest-element",
    r`const a=N(L[0]),k=Number(L[1]);return String(a.sort((x,y)=>y-x)[k-1]);`,
    r`const a=N(L[0]),k=Number(L[1]);let v;for(let i=0;i<k;i++){let mi=0;for(let j=1;j<a.length;j++)if(a[j]>a[mi])mi=j;v=a[mi];a.splice(mi,1);}return String(v);`,
    [arr(271, 20, -30, 30) + "\n5", "4 4 4 4\n3", "9 1 8 2\n4", arr(272, 100, 0, 1000) + "\n50", "7\n1", "5 6\n1"]),

  P("largest-rectangle-histogram",
    r`const h=N(L[0]);h.push(0);const st=[];let best=0;for(let i=0;i<h.length;i++){while(st.length&&h[st[st.length-1]]>=h[i]){const t=h[st.pop()];const left=st.length?st[st.length-1]:-1;best=Math.max(best,t*(i-left-1));}st.push(i);}return String(best);`,
    r`const h=N(L[0]);let best=0;for(let i=0;i<h.length;i++){let mn=Infinity;for(let j=i;j<h.length;j++){mn=Math.min(mn,h[j]);best=Math.max(best,mn*(j-i+1));}}return String(best);`,
    ["2 1 5 6 2 3", "2 4", "1", "0 0 0", arr(281, 100, 0, 50), "6 2 5 4 5 1 6", "3 3 3 3"]),

  P("lca-in-bst",
    r`const a=N(L[0]);const [p,q]=N(L[1]);const lo=Math.min(p,q),hi=Math.max(p,q);const ins=(t,x)=>{if(!t)return{v:x,l:null,r:null};if(x<t.v)t.l=ins(t.l,x);else t.r=ins(t.r,x);return t};let root=null;for(const x of a)root=ins(root,x);let c=root;while(c){if(hi<c.v)c=c.l;else if(lo>c.v)c=c.r;else return String(c.v);}return "-1";`,
    r`const a=N(L[0]);const [p,q]=N(L[1]);const path=(x)=>{const out=[];for(let i=0;;i++){}};const par=new Map();const val=a;const ins=(t,x,pr)=>{if(!t){par.set(x,pr);return{v:x,l:null,r:null};}if(x<t.v)t.l=ins(t.l,x,t.v);else t.r=ins(t.r,x,t.v);return t};let root=null;for(const x of a)root=ins(root,x,null);const anc=(x)=>{const s=[];let c=x;while(c!==null&&c!==undefined){s.push(c);c=par.get(c);}return s};const A=anc(p),B=new Set(anc(q));for(const x of A)if(B.has(x))return String(x);return "-1";`,
    ["5 3 8 1 4 7 9\n1 4", "5 3 8 1 4 7 9\n7 9", "5 3 8 1 4 7 9\n3 8", "6 2 8 0 4 7 9 3 5\n2 4", "10 5 15\n10 15", "10 5\n5 5", distinct(291, 60, 0, 500).join(" ") + "\n" + distinct(291, 60, 0, 500)[7] + " " + distinct(291, 60, 0, 500)[33]]),

  P("longest-common-prefix",
    r`const n=Number(L[0]);const s=L.slice(1,1+n);let i=0;while(i<s[0].length&&s.every(x=>x[i]===s[0][i]))i++;return s[0].slice(0,i);`,
    r`const n=Number(L[0]);const s=L.slice(1,1+n);let p=s[0];while(!s.every(x=>x.startsWith(p)))p=p.slice(0,-1);return p;`,
    ["3\nflower\nflow\nflight", "2\ndog\ndot", "1\nsolo", "3\nabc\nabc\nabc", "4\ninterview\ninternet\nintern\ninterval", "2\nxabc\nxabd"],
    { replace: { 1: "2\ndog\ndot" } }),

  P("longest-common-subsequence",
    r`const a=L[0],b=L[1];const dp=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);return String(dp[a.length][b.length]);`,
    r`const a=L[0],b=L[1];const f=(i,j)=>i===a.length||j===b.length?0:a[i]===b[j]?1+f(i+1,j+1):Math.max(f(i+1,j),f(i,j+1));return String(f(0,0));`,
    ["AGGTAB\nGXTXAYB", "abcdef\nbdf", "aaaa\naa", "abcd\nefgh", "xyz\nzyx", "abab\nbaba", "horse\nros"]),

  P("longest-consecutive-sequence",
    r`const s=new Set(N(L[0]));let best=0;for(const x of s){if(s.has(x-1))continue;let y=x;while(s.has(y+1))y++;best=Math.max(best,y-x+1);}return String(best);`,
    r`const a=[...new Set(N(L[0]))].sort((x,y)=>x-y);let best=1,run=1;for(let i=1;i<a.length;i++){run=a[i]===a[i-1]+1?run+1:1;best=Math.max(best,run);}return String(best);`,
    ["100 4 200 1 3 2", "0 3 7 2 5 8 4 6 0 1", "5", "1 1 1", arr(301, 60, -20, 20), "-3 -2 -1 10 11", "9 1 4 7 3 -1 0 5 8 -1 6"]),

  P("longest-increasing-subsequence",
    r`const t=[];for(const x of N(L[0])){let lo=0,hi=t.length;while(lo<hi){const m=(lo+hi)>>1;if(t[m]<x)lo=m+1;else hi=m;}t[lo]=x;}return String(t.length);`,
    r`const a=N(L[0]);const dp=a.map(()=>1);for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)if(a[j]<a[i])dp[i]=Math.max(dp[i],dp[j]+1);return String(Math.max(...dp));`,
    ["10 9 2 5 3 7 101 18", "0 1 0 3 2 3", "7 7 7 7", "1", arr(311, 200, -100, 100), "5 4 3 2 1"]),

  P("longest-palindromic-substring",
    r`const s=L[0];let bs=0,bl=0;for(let c=0;c<2*s.length-1;c++){let l=c>>1,r=l+(c&1);while(l>=0&&r<s.length&&s[l]===s[r]){l--;r++;}if(r-l-1>bl){bl=r-l-1;bs=l+1;}}return s.slice(bs,bs+bl);`,
    r`const s=L[0];let best="";for(let i=0;i<s.length;i++)for(let j=i;j<s.length;j++){const t=s.slice(i,j+1);if(t.length>best.length&&t===[...t].reverse().join(""))best=t;}return best;`,
    ["babad", "cbbd", "a", "abcde", "forgeeksskeegfor", "aaaa", "abacdfgdcaba", "xabax yzzy"]),

  P("longest-substring-without-repeating",
    r`const s=L[0];const last=new Map();let st=0,best=0;for(let i=0;i<s.length;i++){if(last.has(s[i])&&last.get(s[i])>=st)st=last.get(s[i])+1;last.set(s[i],i);best=Math.max(best,i-st+1);}return String(best);`,
    r`const s=L[0];let best=0;for(let i=0;i<s.length;i++){const seen=new Set();for(let j=i;j<s.length;j++){if(seen.has(s[j]))break;seen.add(s[j]);best=Math.max(best,j-i+1);}}return String(best);`,
    ["abcabcbb", "bbbbb", "pwwkew", "a", "abcdef", word(321, 200, "abcdefgh"), "dvdf", "tmmzuxt"]),

  P("majority-element",
    r`let c=null,n=0;for(const x of N(L[0])){if(n===0){c=x;n=1;}else n+=x===c?1:-1;}return String(c);`,
    r`const m=new Map();for(const x of N(L[0]))m.set(x,(m.get(x)||0)+1);let best=null,bc=0;for(const [k,v] of m)if(v>bc){bc=v;best=k;}return String(best);`,
    [majority(331, 9, 3), majority(332, 25, -2), "1", majority(333, 101, 7), "2 2 1 1 1 2 2", "6 6 6 6 6 6 6"]),
];
