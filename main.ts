import{mkdirSync as a,readdirSync as b,readFileSync as c,writeFileSync as d}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const D={e:'#DIV/0!'},V={e:'#VALUE!'},R={e:'#REF!'},M={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const E=v=>v&&typeof v=='object'&&'e'in v;
const fin=x=>Number.isFinite(x)?x:U;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v=='number'||E(v))return v;if(v==null)return 0;if(typeof v=='boolean')return+v;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:V;};
const T=v=>{if(typeof v=='string'||E(v))return v;if(v==null)return'';if(typeof v=='boolean')return v?'TRUE':'FALSE';return String(Number(v.toPrecision(15)));};
const B=v=>{if(typeof v=='boolean'||E(v))return v;if(v==null)return false;if(typeof v=='number')return!!v;return{TRUE:true,FALSE:false}[v.toUpperCase()]??V;};
const rank=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{const x=rank(a),y=rank(b);if(x!=y)return x<y?-1:1;if(x==1){const s=a.toLowerCase(),t=b.toLowerCase();return s<t?-1:s>t?1:0;}return a<b?-1:a>b?1:0;};
const nz=(a,b)=>a==null?(typeof b=='number'?0:typeof b=='string'?'':false):a;
const D0=Date.UTC(1899,11,30);
const cv=n=>new Date(D0+n*864e5).toISOString().slice(0,10).split('-').map(Number);
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src,rc){
const ts=[];let m,i=0;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]==v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=[4,ts[i++][5],a,nx()];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return[0,+t[1]];
if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const a=t[3].replaceAll('$','').split(':'),p=at(a[0]),q=a[1]?at(a[1]):p;const r=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];rc.push(r);return[1,r,!a[1]];}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const args=[];if(!op(')'))for(;;){args.push(cmp());if(!op(','))break;i++;}i++;return[5,w,args];}return[0,w=='TRUE'?true:w=='FALSE'?false:M];}
const e=cmp();i++;return e;
};
const un=()=>(op('-')||op('+')?[2,ts[i++][5],un()]:prim());
const pct=()=>{let a=un();while(op('%')){i++;a=[3,a];}return a;};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'<>=<><=');
return cmp();
}
function K(text){
const Y=new Map(),G=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref,rects:[]};if(s[0]=='='){x.ast=parse(s.slice(1),x.rects);G.push(x);}else x.v=s[0]==="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:s==+s?+s:s;Y.set(r*32+c,x);}
for(const f of G){const out=new Set();for(const q of f.rects)for(const g of G)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])out.add(g);f.deps=[...out];}
const circ=new Set();
for(const f of G){const s=new Set([f]),q=[f];while(q.length)for(const u of q.pop().deps)if(u===f)circ.add(f);else if(!s.has(u)){s.add(u);q.push(u);}}
const rect=n=>n[0]==1?n[1]:null;
const get=(c,r)=>{const x=Y.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(circ.has(x))return C;if(x.v===undefined)x.v=ev(x.ast)??0;return x.v;};
const cellsOf=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const nums=args=>{const o=[];for(const a of args){const q=rect(a);if(q)for(const v of cellsOf(q)){if(E(v))return v;typeof v=='number'&&o.push(v);}else{const v=N(ev(a));if(E(v))return v;o.push(v);}}return o;};
const ag=(a,f)=>{const x=nums(a);return E(x)?x:f(x);};
const W=n=>{const v=N(ev(n));return E(v)?v:Math.trunc(v);};
const cnt=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||E(x)||rank(x)!=rank(v))continue;const o=ord(x,v);if(t==0){if(o==0)return k;}else if(o*t<=0)f=k;else break;}return f;};
const side=(a,l)=>{if(!cnt(a,1,2))return V;const t=T(ev(a[0]));if(E(t))return t;const n=a[1]?W(a[1]):1;if(E(n))return n;if(n<0)return V;return l?t.slice(0,n):t.slice(t.length-n);};
const part=(a,k)=>{if(!cnt(a,1,1))return V;let n=N(ev(a[0]));if(E(n))return n;n=Math.floor(n);return n<61||n>2958465?U:cv(n)[k];};
const F={
SUM:a=>ag(a,x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>ag(a,x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of cellsOf(q))if(typeof v=='number')n++;}else{const v=ev(x);if(v!=null&&!E(N(v)))n++;}}return n;},
IF:a=>{if(!cnt(a,2,3))return V;const c=B(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false;},
VLOOKUP:a=>{if(!cnt(a,3,4))return V;const v=ev(a[0]);if(v==null||E(v))return v??A;const q=rect(a[1]);if(!q)return V;const col=W(a[2]);if(E(col))return col;const ap=a[3]?B(ev(a[3])):true;if(E(ap))return ap;if(col<1)return V;if(col>q[2]-q[0]+1)return R;const k=look(v,cellsOf([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?A:get(q[0]+col-1,q[1]+k);},
INDEX:a=>{if(!cnt(a,2,3))return V;const q=rect(a[0]);if(!q)return V;let row=W(a[1]);if(E(row))return row;let col=1;if(a[2]){col=W(a[2]);if(E(col))return col;}else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)return V;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return R;return get(q[0]+col-1,q[1]+row-1);},
MATCH:a=>{if(!cnt(a,2,3))return V;const v=ev(a[0]);if(v==null||E(v))return v??A;const q=rect(a[1]);if(!q)return V;let t=1;if(a[2]){t=W(a[2]);if(E(t))return t;t=Math.sign(t);}if(q[1]!=q[3]&&q[0]!=q[2])return A;const k=look(v,cellsOf(q),t);return k<0?A:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cellsOf(q):[ev(x)]){const t=T(v);if(E(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return V;const t=T(ev(a[0]));return E(t)?t:t.length;},
DATE:a=>{if(!cnt(a,3,3))return V;const p=a.map(W),e=p.find(E);if(e)return e;const[y,m,d]=p;if(y<1900||y>9999)return U;const mo=y*12+m-1,yy=Math.floor(mo/12);const s=(Date.UTC(yy,mo-yy*12,1)-D0)/864e5+d-1;return s<61||s>2958465?U:s;},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function ev(n){return H[n[0]](n);}
const H=[n=>n[1],n=>n[2]?get(n[1][0],n[1][1]):V,n=>{const v=ev(n[2]);if(n[1]=='+')return v;const x=N(v);return E(x)?x:-x||0;},n=>{const x=N(ev(n[1]));return E(x)?x:x/100;},n=>bin(n[1],ev(n[2]),ev(n[3])),n=>F[n[1]]?F[n[1]](n[2]):M];
function bin(op,a,b){
if(op=='&')return((s,t)=>E(s)?s:E(t)?t:s+t)(T(a),T(b));
if('<>=<><='.includes(op)){if(E(a))return a;if(E(b))return b;a=nz(a,b);b=nz(b,a);const o=ord(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}
const x=N(a);if(E(x))return x;const y=N(b);if(E(y))return y;
if(op=='/')return y==0?D:fin(x/y);
if(op=='^'){if(x==0&&y==0)return U;if(x==0&&y<0)return D;const p=x**y;return p!=p?U:fin(p);}
return fin({'+':x+y,'-':x-y,'*':x*y}[op]);
}
return G.map(f=>{const v=get(f.c,f.r);return f.ref+'\t'+(E(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v==null?'0':v+'')+'\n';}).join('');
}
for(const id of b(I)){a(O+'/'+id,{recursive:true});d(O+'/'+id+'/values.txt',K(c(I+'/'+id+'/workbook.txt','utf8')));}
