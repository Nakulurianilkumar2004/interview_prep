import { P, r, arr, distinct, word, rng, ri, grid } from "./_orig.mjs";

const sortedArr = (seed, n, lo, hi, dup = true) =>
  (dup ? arr(seed, n, lo, hi).split(" ").map(Number) : distinct(seed, n, lo, hi)).sort((a, b) => a - b).join(" ");
const intervals = (seed, n, span) => {
  const g = rng(seed);
  return [n, ...Array.from({ length: n }, () => { const a = ri(g, 0, span); return a + " " + (a + ri(g, 1, Math.max(2, span >> 2))); })].join("\n");
};
// All arrival/departure times distinct, so "touching" never decides a verdict.
const trains = (seed, n) => {
  const g = rng(seed), used = new Set();
  const pick = (lo, hi) => { let v; do v = ri(g, lo, hi); while (used.has(v)); used.add(v); return v; };
  const ar = [], de = [];
  for (let i = 0; i < n; i++) { const a = pick(0, 1000); ar.push(a); de.push(pick(a + 1, a + 400)); }
  return [n, ar.join(" "), de.join(" ")].join("\n");
};
const smallGrid = (seed, R, C, hi) => grid(seed, R, C, (g) => ri(g, 0, hi));
const landGrid = (seed, R, C, p) => grid(seed, R, C, (g) => (g() < p ? 1 : 0));
const mountain = (seed, up, down) => {
  const u = distinct(seed, up + 1, 0, 400).sort((a, b) => a - b);
  const peak = u.pop() + 1;
  const d = distinct(seed + 1, down, -200, u[0] ?? 0).filter((x) => x < peak).sort((a, b) => b - a);
  return [...u, peak, ...d].join(" ");
};

export default [
  P("matrix-transpose",
    r`const [R,C]=N(L[0]);const m=[];for(let i=1;i<=R;i++)m.push(N(L[i]));const out=[];for(let j=0;j<C;j++){const row=[];for(let i=0;i<R;i++)row.push(m[i][j]);out.push(row.join(" "));}return out.join("\n");`,
    r`const [R,C]=N(L[0]);const flat=[];for(let i=1;i<=R;i++)flat.push(...N(L[i]));const out=[];for(let j=0;j<C;j++){out.push(Array.from({length:R},(_,i)=>flat[i*C+j]).join(" "));}return out.join("\n");`,
    [smallGrid(401, 3, 4, 9), smallGrid(402, 1, 5, 9), smallGrid(403, 5, 1, 9), smallGrid(404, 6, 6, 50), "2 2\n1 2\n3 4"]),

  P("max-non-overlapping-intervals",
    r`const n=Number(L[0]);const a=[];for(let i=1;i<=n;i++)a.push(N(L[i]));a.sort((x,y)=>x[1]-y[1]||x[0]-y[0]);let end=-Infinity,c=0;for(const [s,e] of a)if(s>=end){c++;end=e;}return String(c);`,
    r`const n=Number(L[0]);const a=[];for(let i=1;i<=n;i++)a.push(N(L[i]));let best=0;for(let m=0;m<(1<<n);m++){const ch=[];for(let i=0;i<n;i++)if((m>>i)&1)ch.push(a[i]);ch.sort((x,y)=>x[0]-y[0]);let ok=true;for(let i=1;i<ch.length;i++)if(ch[i][0]<ch[i-1][1])ok=false;if(ok&&ch.length>best)best=ch.length;}return String(best);`,
    [intervals(411, 8, 20), intervals(412, 10, 40), intervals(413, 12, 15), "1\n5 9", intervals(414, 9, 100), "4\n1 5\n1 5\n1 5\n1 5"]),

  P("max-subarray-sum",
    r`let cur=-Infinity,best=-Infinity;for(const x of N(L[0])){cur=Math.max(x,cur+x);best=Math.max(best,cur);}return String(best);`,
    r`const a=N(L[0]);let best=-Infinity;for(let i=0;i<a.length;i++){let s=0;for(let j=i;j<a.length;j++){s+=a[j];best=Math.max(best,s);}}return String(best);`,
    ["-2 1 -3 4 -1 2 1 -5 4", "-3 -1 -2", "5", "1 2 3 4", arr(421, 200, -20, 20), "-1 -1 5 -1 -1 5 -1"]),

  P("max-sum-subarray-size-k",
    r`const a=N(L[0]),k=Number(L[1]);let s=0;for(let i=0;i<k;i++)s+=a[i];let best=s;for(let i=k;i<a.length;i++){s+=a[i]-a[i-k];best=Math.max(best,s);}return String(best);`,
    r`const a=N(L[0]),k=Number(L[1]);let best=-Infinity;for(let i=0;i+k<=a.length;i++){let s=0;for(let j=i;j<i+k;j++)s+=a[j];best=Math.max(best,s);}return String(best);`,
    ["2 1 5 1 3 2\n3", "5\n1", "1 2 3\n3", arr(431, 100, -50, 50) + "\n7", "-1 -2 -3 -4\n2", "4 4 4 4 4\n5"]),

  P("merge-intervals",
    r`const n=Number(L[0]);const a=[];for(let i=1;i<=n;i++)a.push(N(L[i]));a.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);const out=[];for(const [s,e] of a){if(out.length&&s<=out[out.length-1][1])out[out.length-1][1]=Math.max(out[out.length-1][1],e);else out.push([s,e]);}return out.map(x=>x.join(" ")).join("\n");`,
    r`const n=Number(L[0]);const a=[];for(let i=1;i<=n;i++)a.push(N(L[i]));let lo=Infinity,hi=-Infinity;for(const [s,e] of a){lo=Math.min(lo,s);hi=Math.max(hi,e);}const cov=new Array(2*(hi-lo)+2).fill(false);for(const [s,e] of a)for(let x=2*(s-lo);x<=2*(e-lo);x++)cov[x]=true;const out=[];let i=0;while(i<cov.length){if(!cov[i]){i++;continue;}let j=i;while(j+1<cov.length&&cov[j+1])j++;out.push((i/2+lo)+" "+(j/2+lo));i=j+1;}return out.join("\n");`,
    [intervals(441, 6, 30), intervals(442, 10, 60), "3\n1 2\n3 4\n5 6", "3\n1 10\n2 3\n4 5", "4\n6 8\n1 3\n2 4\n9 10", intervals(443, 12, 200)]),

  P("merge-sorted-arrays",
    r`const a=N(L[0]),b=N(L[1]);const o=[];let i=0,j=0;while(i<a.length||j<b.length){if(j>=b.length||(i<a.length&&a[i]<=b[j]))o.push(a[i++]);else o.push(b[j++]);}return o.join(" ");`,
    r`return [...N(L[0]),...N(L[1])].sort((x,y)=>x-y).join(" ");`,
    ["1 3 5\n2 4 6", "1\n1", "-5 0 5\n-4 4", sortedArr(451, 30, -50, 50) + "\n" + sortedArr(452, 40, -50, 50), "1 2 3\n10 20", "7 8 9\n1 2 3"]),

  P("middle-of-linked-list",
    r`const a=N(L[0]);return String(a[Math.floor(a.length/2)]);`,
    r`const a=N(L[0]);let s=0,f=0;while(f<a.length&&f+1<a.length){s++;f+=2;}return String(a[s]);`,
    ["1", "1 2", "1 2 3 4 5", "1 2 3 4 5 6", arr(461, 99, 0, 99), arr(462, 100, 0, 99)]),

  P("minimum-path-sum-grid",
    r`const [R,C]=N(L[0]);const g=[];for(let i=1;i<=R;i++)g.push(N(L[i]));for(let i=0;i<R;i++)for(let j=0;j<C;j++){if(i===0&&j===0)continue;const up=i>0?g[i-1][j]:Infinity,lf=j>0?g[i][j-1]:Infinity;g[i][j]+=Math.min(up,lf);}return String(g[R-1][C-1]);`,
    r`const [R,C]=N(L[0]);const g=[];for(let i=1;i<=R;i++)g.push(N(L[i]));const f=(i,j)=>{if(i===R-1&&j===C-1)return g[i][j];let b=Infinity;if(i+1<R)b=Math.min(b,f(i+1,j));if(j+1<C)b=Math.min(b,f(i,j+1));return g[i][j]+b;};return String(f(0,0));`,
    [smallGrid(471, 3, 3, 9), smallGrid(472, 1, 6, 9), smallGrid(473, 6, 1, 9), smallGrid(474, 5, 5, 20), smallGrid(475, 4, 6, 30)]),

  P("minimum-platforms-needed",
    r`const n=Number(L[0]);const a=N(L[1]).sort((x,y)=>x-y),d=N(L[2]).sort((x,y)=>x-y);let i=0,j=0,cur=0,best=0;while(i<n){if(a[i]<d[j]){cur++;i++;best=Math.max(best,cur);}else{cur--;j++;}}return String(best);`,
    r`const n=Number(L[0]);const a=N(L[1]),d=N(L[2]);let best=0;for(let i=0;i<n;i++){let c=0;for(let j=0;j<n;j++)if(a[j]<=a[i]&&a[i]<d[j])c++;best=Math.max(best,c);}return String(best);`,
    [trains(481, 6), trains(482, 10), trains(483, 1), trains(484, 15), "3\n100 200 300\n150 250 350"]),

  P("missing-number",
    r`const a=N(L[0]),n=a.length;return String(n*(n+1)/2-a.reduce((x,y)=>x+y,0));`,
    r`const a=N(L[0]).sort((x,y)=>x-y);for(let i=0;i<=a.length;i++)if(a[i]!==i)return String(i);`,
    ["3 0 1", "0 1", "1", "9 6 4 2 3 5 7 0 1", "0", (() => { const g = rng(491); const a = Array.from({ length: 101 }, (_, i) => i); a.splice(ri(g, 0, 100), 1); for (let i = a.length - 1; i > 0; i--) { const j = ri(g, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a.join(" "); })()]),

  P("move-zeroes",
    r`const a=N(L[0]);return [...a.filter(x=>x!==0),...a.filter(x=>x===0)].join(" ");`,
    r`const a=N(L[0]);let w=0;for(let i=0;i<a.length;i++)if(a[i]!==0){const t=a[w];a[w]=a[i];a[i]=t;w++;}return a.join(" ");`,
    ["0 1 0 3 12", "0 0 1", "1 2 3", "0", arr(501, 60, -3, 3), "5 0 0 0 5"]),

  P("n-queens-count",
    r`const n=Number(L[0]);let c=0;const cols=new Set(),d1=new Set(),d2=new Set();const go=(r)=>{if(r===n){c++;return;}for(let x=0;x<n;x++){if(cols.has(x)||d1.has(r-x)||d2.has(r+x))continue;cols.add(x);d1.add(r-x);d2.add(r+x);go(r+1);cols.delete(x);d1.delete(r-x);d2.delete(r+x);}};go(0);return String(c);`,
    r`const n=Number(L[0]);const all=(1<<n)-1;const go=(cl,l,r)=>{if(cl===all)return 1;let avail=all&~(cl|l|r),t=0;while(avail){const bit=avail&-avail;avail-=bit;t+=go(cl|bit,((l|bit)<<1)&all,(r|bit)>>1);}return t;};return String(go(0,0,0));`,
    ["2", "3", "5", "6", "7", "4"]),

  P("next-greater-element",
    r`const a=N(L[0]);const res=new Array(a.length).fill(-1),st=[];for(let i=0;i<a.length;i++){while(st.length&&a[st[st.length-1]]<a[i])res[st.pop()]=a[i];st.push(i);}return res.join(" ");`,
    r`const a=N(L[0]);return a.map((x,i)=>{for(let j=i+1;j<a.length;j++)if(a[j]>x)return a[j];return -1;}).join(" ");`,
    ["4 5 2 25", "13 7 6 12", "1 2 3 4", "4 3 2 1", "7", arr(511, 80, -30, 30), "2 2 2 3"]),

  P("number-of-islands",
    r`const [R,C]=N(L[0]);const g=[];for(let i=1;i<=R;i++)g.push(N(L[i]));let c=0;const dfs=(i,j)=>{if(i<0||j<0||i>=R||j>=C||g[i][j]!==1)return;g[i][j]=2;dfs(i+1,j);dfs(i-1,j);dfs(i,j+1);dfs(i,j-1);};for(let i=0;i<R;i++)for(let j=0;j<C;j++)if(g[i][j]===1){c++;dfs(i,j);}return String(c);`,
    r`const [R,C]=N(L[0]);const g=[];for(let i=1;i<=R;i++)g.push(N(L[i]));const p=new Array(R*C).fill(0).map((_,i)=>i);const f=(x)=>{while(p[x]!==x){p[x]=p[p[x]];x=p[x];}return x};for(let i=0;i<R;i++)for(let j=0;j<C;j++){if(!g[i][j])continue;if(i+1<R&&g[i+1][j])p[f(i*C+j)]=f((i+1)*C+j);if(j+1<C&&g[i][j+1])p[f(i*C+j)]=f(i*C+j+1);}const roots=new Set();for(let i=0;i<R;i++)for(let j=0;j<C;j++)if(g[i][j])roots.add(f(i*C+j));return String(roots.size);`,
    [landGrid(521, 5, 5, 0.4), landGrid(522, 6, 8, 0.5), landGrid(523, 1, 6, 0.5), landGrid(524, 8, 8, 0.3), "2 2\n0 0\n0 0", "3 3\n1 0 1\n0 1 0\n1 0 1"]),

  P("palindrome-check",
    r`const s=L[0];return String(s===[...s].reverse().join(""));`,
    r`const s=L[0];for(let i=0;i<s.length>>1;i++)if(s[i]!==s[s.length-1-i])return "false";return "true";`,
    ["abba", "abca", "madam", "ab", "z", "level", "abcdefedcbaa"]),

  P("peak-index-mountain-array",
    r`const a=N(L[0]);let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<a[m+1])lo=m+1;else hi=m;}return String(lo);`,
    r`const a=N(L[0]);return String(a.indexOf(Math.max(...a)));`,
    ["0 2 1 0", "1 3 5 4 2", "0 10 5 2", "3 4 5 1", "1 2 3 4 5 4", mountain(531, 30, 25), mountain(532, 5, 40)]),

  P("permutations",
    r`const a=N(L[0]).sort((x,y)=>x-y);const out=[];const used=new Array(a.length).fill(false),cur=[];const go=()=>{if(cur.length===a.length){out.push(cur.join(" "));return;}for(let i=0;i<a.length;i++){if(used[i])continue;used[i]=true;cur.push(a[i]);go();cur.pop();used[i]=false;}};go();return out.join("\n");`,
    r`const a=N(L[0]).sort((x,y)=>x-y);const out=[a.join(" ")];const nx=(p)=>{let i=p.length-2;while(i>=0&&p[i]>=p[i+1])i--;if(i<0)return false;let j=p.length-1;while(p[j]<=p[i])j--;[p[i],p[j]]=[p[j],p[i]];let l=i+1,r=p.length-1;while(l<r){[p[l],p[r]]=[p[r],p[l]];l++;r--;}return true;};while(nx(a))out.push(a.join(" "));return out.join("\n");`,
    ["3 1 2", "5 -1 0 4", "7 3", "1 2 3 4", "9 8 7 6 5", "-2 0 2"]),

  P("power-of-two-check",
    r`const n=BigInt(L[0]);return String(n>0n&&(n&(n-1n))===0n);`,
    r`let n=BigInt(L[0]);if(n<1n)return "false";while(n%2n===0n)n/=2n;return String(n===1n);`,
    ["2", "3", "1024", "1000", "536870912", "6", "4"]),

  P("remove-adjacent-duplicates",
    r`const st=[];for(const ch of L[0]){if(st.length&&st[st.length-1]===ch)st.pop();else st.push(ch);}return st.join("");`,
    r`let s=L[0];for(;;){let t=s.replace(/([a-z])\1/,"");if(t===s)return s;s=t;}`,
    ["abbaca", "azxxzy", "abc", "abccbaq", "aabbccd", word(541, 80, "ab"), "aaabccddd", "abbc"],
    { replace: { 2: "aaaaaaaab" } }),

  P("remove-nth-from-end",
    r`const a=N(L[0]),n=Number(L[1]);a.splice(a.length-n,1);return a.join(" ");`,
    r`const a=N(L[0]),n=Number(L[1]);const out=[];for(let i=0;i<a.length;i++)if(a.length-i!==n)out.push(a[i]);return out.join(" ");`,
    ["1 2 3 4 5\n5", "1 2\n2", "10 20 30\n1", arr(551, 50, 1, 99) + "\n25", "7 8\n1", "4 5 6 7\n3"],
    { replace: { 1: "1 2\n2" } }),

  P("reverse-linked-list",
    r`return N(L[0]).reverse().join(" ");`,
    r`const a=N(L[0]);const out=[];for(let i=a.length-1;i>=0;i--)out.push(a[i]);return out.join(" ");`,
    ["1 2 3 4 5", "1", "1 2", "-1 0 1", arr(561, 70, -9, 9), "5 5 5"]),

  P("reverse-string",
    r`return [...L[0]].reverse().join("");`,
    r`let o="";for(let i=L[0].length-1;i>=0;i--)o+=L[0][i];return o;`,
    ["hello", "a", "abcdef", "racecar", "OpenAI2024", word(571, 60, "abcxyz")]),

  P("reverse-words-in-a-string",
    r`return L[0].trim().split(/\s+/).reverse().join(" ");`,
    r`const s=L[0];const w=[];let cur="";for(const ch of s){if(ch===" "){if(cur)w.push(cur);cur="";}else cur+=ch;}if(cur)w.push(cur);const out=[];for(let i=w.length-1;i>=0;i--)out.push(w[i]);return out.join(" ");`,
    ["hello world", "  leading and trailing  ", "one", "a   b   c", "keep   it   simple   please", "x y"]),

  P("root-to-leaf-path-sum",
    r`const a=N(L[0]),t=Number(L[1]);const go=(i,s)=>{if(i>=a.length)return false;s+=a[i];const l=2*i+1,r=2*i+2;if(l>=a.length)return s===t;return go(l,s)||go(r,s);};return String(go(0,0));`,
    r`const a=N(L[0]),t=Number(L[1]);for(let i=0;i<a.length;i++){if(2*i+1<a.length)continue;let s=0,c=i;for(;;){s+=a[c];if(c===0)break;c=(c-1)>>1;}if(s===t)return "true";}return "false";`,
    ["5 4 8 11 -1 13 4 7 2\n22", "1 2 3\n5", "1 2 3\n4", "1\n1", "1\n2", "10 5 -3 3 2 -1 11\n18", arr(581, 31, -5, 9) + "\n10"]),

  P("rotate-array",
    r`const a=N(L[0]);const k=Number(L[1])%a.length;return [...a.slice(a.length-k),...a.slice(0,a.length-k)].join(" ");`,
    r`const a=N(L[0]);const k=Number(L[1])%a.length;for(let s=0;s<k;s++)a.unshift(a.pop());return a.join(" ");`,
    ["1 2 3 4 5 6 7\n3", "1 2 3\n3", "1 2 3\n0", "1\n99", "1 2 3 4\n6", arr(591, 40, -9, 9) + "\n17"]),

  P("run-length-encoding",
    r`const s=L[0];let o="";for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j]===s[i])j++;o+=s[i]+(j-i);i=j;}return o;`,
    r`return L[0].replace(/(.)\1*/g,(m,c)=>c+m.length);`,
    ["aaabbc", "abc", "zzzzzzzzzzzz", "aabbaa", "a", "xxyyyzzzz", word(601, 60, "ab")]),

  P("search-insert-position",
    r`const a=N(L[0]),t=Number(L[1]);let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<t)lo=m+1;else hi=m;}return String(lo);`,
    r`const a=N(L[0]),t=Number(L[1]);let i=0;while(i<a.length&&a[i]<t)i++;return String(i);`,
    ["1 3 5 6\n5", "1 3 5 6\n2", "1 3 5 6\n7", "1 3 5 6\n0", "4\n9", sortedArr(611, 80, -100, 100, false) + "\n17"]),

  P("single-number",
    r`let x=0;for(const v of N(L[0]))x^=v;return String(x);`,
    r`const m=new Map();for(const v of N(L[0]))m.set(v,(m.get(v)||0)+1);for(const [k,c] of m)if(c===1)return String(k);`,
    ["2 2 1", "4 1 2 1 2", "7", "5 5 9 9 3", "11 22 11 33 22", "1 2 3 1 2"]),

  P("sliding-window-maximum",
    r`const a=N(L[0]),k=Number(L[1]);const dq=[],out=[];for(let i=0;i<a.length;i++){while(dq.length&&dq[0]<=i-k)dq.shift();while(dq.length&&a[dq[dq.length-1]]<=a[i])dq.pop();dq.push(i);if(i>=k-1)out.push(a[dq[0]]);}return out.join(" ");`,
    r`const a=N(L[0]),k=Number(L[1]);const out=[];for(let i=0;i+k<=a.length;i++)out.push(Math.max(...a.slice(i,i+k)));return out.join(" ");`,
    ["1 3 -1 -3 5 3 6 7\n3", "1\n1", "9 8 7 6\n2", "1 2 3 4 5\n5", arr(621, 80, -20, 20) + "\n6", "4 4 4\n2"]),

  P("sum-of-all-node-values",
    r`return String(N(L[0]).reduce((x,y)=>x+y,0));`,
    r`const a=N(L[0]);let s=0;for(let i=0;i<a.length;i++)s+=a[i];return String(s);`,
    ["1", "1 2 3", "-5 5", arr(631, 50, -9, 9), "10 20 30 40 50 60 70", "100"]),

  P("sum-of-array",
    r`return String(N(L[0]).reduce((x,y)=>x+y,0));`,
    r`let s=0;for(const x of L[0].split(" ")){if(x!=="")s+=parseInt(x,10);}return String(s);`,
    ["1 2 3 4 5", "-1 -2 -3", "10", "0 0 0", arr(641, 200, -1000, 1000), "999999 1"]),

  P("top-k-frequent-elements",
    r`const a=N(L[0]),k=Number(L[1]);const m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);return [...m.entries()].sort((p,q)=>q[1]-p[1]||p[0]-q[0]).slice(0,k).map(e=>e[0]).join(" ");`,
    r`const a=N(L[0]),k=Number(L[1]);const vals=[...new Set(a)];const cnt=(v)=>a.filter(x=>x===v).length;const out=[];while(out.length<k){let b=null;for(const v of vals){if(out.includes(v))continue;if(b===null||cnt(v)>cnt(b)||(cnt(v)===cnt(b)&&v<b))b=v;}out.push(b);}return out.join(" ");`,
    ["1 1 1 2 2 3\n2", "5 5 6 6 7 7\n3", "9\n1", "3 3 3 1 1 2\n1", arr(651, 120, 0, 12) + "\n4", "-1 -1 2 2 -3\n2"]),

  P("trapping-rain-water",
    r`const h=N(L[0]);let i=0,j=h.length-1,lm=0,rm=0,w=0;while(i<j){if(h[i]<h[j]){lm=Math.max(lm,h[i]);w+=lm-h[i];i++;}else{rm=Math.max(rm,h[j]);w+=rm-h[j];j--;}}return String(w);`,
    r`const h=N(L[0]);let w=0;for(let i=0;i<h.length;i++){let l=0,r=0;for(let a=0;a<=i;a++)l=Math.max(l,h[a]);for(let b=i;b<h.length;b++)r=Math.max(r,h[b]);w+=Math.min(l,r)-h[i];}return String(w);`,
    ["0 1 0 2 1 0 1 3 2 1 2 1", "4 2 0 3 2 5", "3 0 3", "1 2 3", "5", arr(661, 120, 0, 12)]),

  P("two-sum",
    r`const a=N(L[0]),t=Number(L[1]);const m=new Map();for(let i=0;i<a.length;i++){if(m.has(t-a[i]))return m.get(t-a[i])+" "+i;m.set(a[i],i);}return "";`,
    r`const a=N(L[0]),t=Number(L[1]);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]+a[j]===t)return i+" "+j;return "";`,
    ["2 7 11 15\n9", "3 2 4\n6", "3 3\n6", "-3 4 3 90\n0", "1 5 9 14 20\n34", (() => { const a = distinct(671, 100, -500, 500); return a.join(" ") + "\n" + (a[10] + a[77]); })()]),

  P("valid-parentheses",
    r`const st=[],pair={")":"(","]":"[","}":"{"};for(const ch of L[0]){if(ch==="("||ch==="["||ch==="{")st.push(ch);else{if(st.pop()!==pair[ch])return "false";}}return String(st.length===0);`,
    r`let s=L[0];for(;;){const t=s.replace("()","").replace("[]","").replace("{}","");if(t===s)break;s=t;}return String(s==="");`,
    ["()", "()[]{}", "(]", "([)]", "{[]}", "(((", "((()))[{}]", "}{", "([{}])(("]),
];
