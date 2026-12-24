// Das echte Tal von Vohwinkel bis Remscheid. Gebäude und Gelände: Geobasis NRW (LoD2, DGM1), Straßen und Orte: OpenStreetMap.
// Alles wird rund um den Spieler nachgeladen, es gibt keine Ladepausen.
import {stadtStoff,bodenStoff} from './stoffe.js'
import {T,scene,renderer,texture,mat,flat,mesh,group,box,cyl,rod,plane,bake,clamp,PI,TAU,sin,cos} from './world.js'
export const MINX=-7104,MINZ=-3552,WX=15360,WZ=16128,SIZE=192
const STEP=6,NX=WX/STEP+1,NZ=WZ/STEP+1,TX=WX/SIZE,TZ=WZ/SIZE,TN=TX*TZ,CELL=24,CX=WX/CELL
let seed=90210
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const hyp=Math.hypot,none=[],now=()=>performance.now()
export const view={stufe:2,near:470,mid:1250,props:430,far:3000,res:1024,budget:3}
export const licht={value:.85},strom={an:true}
const holen=async n=>{let r=await fetch(n);if(!r.ok)throw Error(n+' fehlt');return new Response(r.body.pipeThrough(new DecompressionStream('gzip')))}
const [K,HB,BB]=await Promise.all([holen('karte.gz').then(r=>r.json()),holen('haus.gz').then(r=>r.arrayBuffer()),holen('boden.gz').then(r=>r.arrayBuffer())])
const hidx=new Uint32Array(HB,0,TN+1),HD=new Uint16Array(HB,(TN+1)*4)

// ---------- Gelände, 6-m-Raster ----------
const N=new Float32Array(NX*NZ);{let u=new Uint16Array(BB);for(let i=0;i<N.length;i++)N[i]=u[i]/50-100}
const D=N.slice()
function sample(G,x,z){
let u=clamp((x-MINX)/STEP,0,NX-1.001),v=clamp((z-MINZ)/STEP,0,NZ-1.001),i=u|0,j=v|0,k=i+j*NX
u-=i;v-=j
return u+v<1?G[k]+u*(G[k+1]-G[k])+v*(G[k+NX]-G[k]):G[k+NX+1]+(1-u)*(G[k+NX]-G[k+NX+1])+(1-v)*(G[k+1]-G[k+NX+1])}
export const height=(x,z)=>sample(D,x,z),natural=(x,z)=>sample(N,x,z)
function resample(line,step){
let out=[],s=0,next=0
for(let i=0;i+1<line.length;i++){let [ax,az]=line[i],[bx,bz]=line[i+1],l=hyp(bx-ax,bz-az)
while(next<=s+l&&l){let t=(next-s)/l;out.push({x:ax+(bx-ax)*t,z:az+(bz-az)*t,s:next});next+=step}
s+=l}
out.forEach((p,i)=>{let a=out[Math.max(0,i-1)],b=out[Math.min(out.length-1,i+1)],l=hyp(b.x-a.x,b.z-a.z)||1;p.ux=(b.x-a.x)/l;p.uz=(b.z-a.z)/l})
return out}
export const river=[]
for(let line of K.rivers){let r=resample(line,6),level=1e9;if(r.length<5)continue
for(let p of r){level=Math.min(level,natural(p.x,p.z)-.15);p.y=level}
r[0].first=true;river.push(...r)}
const wet=new Map(),cid=(x,z)=>Math.floor((x-MINX)/CELL)+Math.floor((z-MINZ)/CELL)*CX
{let near=new Map()
for(let p of river){for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){let k=cid(p.x+i*CELL,p.z+j*CELL),l=wet.get(k);l?l.push(p):wet.set(k,[p])}
for(let i=Math.floor((p.x-20-MINX)/STEP);i<=(p.x+20-MINX)/STEP;i++)for(let j=Math.floor((p.z-20-MINZ)/STEP);j<=(p.z+20-MINZ)/STEP;j++){
if(i<0||j<0||i>=NX||j>=NZ)continue
let k=i+j*NX,d=hyp(MINX+i*STEP-p.x,MINZ+j*STEP-p.z),o=near.get(k);if(!o||d<o[0])near.set(k,[d,p.y])}}
for(let [k,[d,y]] of near){let t=clamp((d-10)/8,0,1);t=t*t*(3-2*t);D[k]=Math.min(D[k],(y-2.6)*(1-t)+N[k]*t)}}
export function riverAt(x,z,m=12){let best=null,d=m;for(let p of wet.get(cid(x,z))||none){let n=hyp(p.x-x,p.z-z);if(n<d){d=n;best=p}}return best}

// ---------- Raster ----------
function put(map,o,x0,z0,x1,z1){for(let i=Math.floor((x0-MINX)/CELL);i<=Math.floor((x1-MINX)/CELL);i++)for(let j=Math.floor((z0-MINZ)/CELL);j<=Math.floor((z1-MINZ)/CELL);j++){let id=i+j*CX,l=map.get(id);l?l.push(o):map.set(id,[o])}}
const tid=(x,z)=>clamp(Math.floor((x-MINX)/SIZE),0,TX-1)+TX*clamp(Math.floor((z-MINZ)/SIZE),0,TZ-1)
const tiles=Array.from({length:TN},(_,k)=>({k,x:MINX+k%TX*SIZE,z:MINZ+Math.floor(k/TX)*SIZE,rs:[],as:[],ts:[],ps:[],ds:[],hs:null,cells:null,ready:false,land:null,lod:0,near:null,res:0,walls:null,wood:null,props:null,obst:[]}))
const spread=(x0,z0,x1,z1,f)=>{let a=clamp(Math.floor((x0-MINX)/SIZE),0,TX-1),b=clamp(Math.floor((x1-MINX)/SIZE),0,TX-1),c=clamp(Math.floor((z0-MINZ)/SIZE),0,TZ-1),d=clamp(Math.floor((z1-MINZ)/SIZE),0,TZ-1);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)f(tiles[i+j*TX])}
// ---------- Straßen ----------
// Arten: 0 Weg, 1 Wohnstraße, 2 Hauptstraße, 3 Autobahn, 4 Treppe, 5 Bahnbrücke
export const roads=K.roads.map(([w,kind,one,bridge,name,pts,gang,stufen,deck],id)=>({id,w,kind,one,bridge:bridge&&deck?1:0,name,pts,gang,stufen,deck:deck?.[0]&&deck[0].length===3&&typeof deck[0][0]==='number'?deck:deck?.[0]}))
const nodeId=new Map(),nodeUse=[],nodePos=[]
for(let r of roads){r.pts.forEach((p,i)=>{if(i){let a=r.pts[i-1];spread(Math.min(a[0],p[0])-14,Math.min(a[1],p[1])-14,Math.max(a[0],p[0])+14,Math.max(a[1],p[1])+14,t=>{if(t.rs.at(-1)!==r)t.rs.push(r)})}})
if(r.kind>=1&&r.kind<=3)r.n=r.pts.map((p,i)=>{let k=p[0]*131072*10+p[1],n=nodeId.get(k);if(n===undefined){nodeId.set(k,n=nodeUse.length);nodeUse.push([]);nodePos.push(p)}nodeUse[n].push([r,i]);return n})}
export const joints=(r,i)=>r.n?nodeUse[r.n[i]]:none
K.areas.forEach(a=>{let xs=a[2].map(q=>q[0]),zs=a[2].map(q=>q[1]),o={k:a[0],n:a[1],p:a[2],x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};spread(o.x0-3,o.z0-3,o.x1+3,o.z1+3,t=>t.as.push(o))})
for(let t of tiles)t.as.sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))
for(let p of K.trees)tiles[tid(...p)].ts.push(p)
for(let l of K.rows)for(let p of resample(l,8))tiles[tid(p.x,p.z)].ts.push([p.x,p.z])
export const poi=K.poi
for(let p of poi)tiles[tid(p[1],p[2])].ps.push(p)
export const roadsNear=(x,z)=>tiles[tid(x,z)].rs
function segDist(s,x,z){let dx=s.bx-s.ax,dz=s.bz-s.az,t=clamp(((x-s.ax)*dx+(z-s.az)*dz)/(dx*dx+dz*dz||1),0,1);return [hyp(s.ax+dx*t-x,s.az+dz*t-z),t]}
export function roadAt(x,z,min=0,named=false){
prep(x,z);let best=null,d=1e9;for(let s of tiles[tid(x,z)].cells.get(cid(x,z))||none){if(s.r.kind<min||s.r.kind===5||min&&s.r.kind===4||named&&!s.r.name)continue;let n=segDist(s,x,z)[0]-s.r.w/2;if(n<d){d=n;best=s}}
return best&&{s:best,r:best.r,d}}
/** Kürzester Fahrweg im Straßennetz (A*). Liefert {pts,length} oder null. */
const gs=new Float32Array(nodeUse.length),gp=new Int32Array(nodeUse.length),gm=new Uint32Array(nodeUse.length);let gen=0
export function route(a,b){
let snap=p=>{let m=0,d=1e9;for(let i=0;i<nodePos.length;i++){let q=nodePos[i],n=Math.abs(q[0]-p.x)+Math.abs(q[1]-p.z);if(n<d){d=n;m=i}}return m}
let s=snap(a),e=snap(b),E=nodePos[e],h=i=>hyp(nodePos[i][0]-E[0],nodePos[i][1]-E[1]),heap=[[h(s),s]];gen+=2;gs[s]=0;gp[s]=-1;gm[s]=gen
let push=o=>{let i=heap.push(o)-1;while(i){let j=i-1>>1;if(heap[j][0]<=o[0])break;heap[i]=heap[j];i=j}heap[i]=o}
let pop=()=>{let top=heap[0],o=heap.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=o[0])break;heap[i]=heap[c];i=c}heap[i]=o}return top}
while(heap.length){let q=pop()[1];if(gm[q]===gen+1)continue;gm[q]=gen+1
if(q===e){let pts=[],l=gs[e];while(q>=0){pts.push(nodePos[q]);q=gp[q]}return {pts:pts.reverse(),length:l}}
for(let [r,i] of nodeUse[q])for(let d of [1,-1]){let m=r.n[i+d];if(m===undefined||r.one&&r.one!==d||gm[m]===gen+1)continue;let l=gs[q]+hyp(nodePos[m][0]-nodePos[q][0],nodePos[m][1]-nodePos[q][1])*(r.kind===3?.75:r.kind===2?.92:1.1);if(gm[m]!==gen||l<gs[m]){gm[m]=gen;gs[m]=l;gp[m]=q;push([l+h(m)*.75,m])}}}
return null}
const crosses=(a,b,c,d)=>{let f=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return f(a,b,c)*f(a,b,d)<0&&f(c,d,a)*f(c,d,b)<0}

// ---------- Brücken und Treppen: begehbare Platten über dem Gelände ----------
const decks=new Map()
function slab(r,line,w){r.line=line;r.half=w
for(let i=1;i<line.length;i++){let p=line[i-1],q=line[i],m=w+1;put(decks,{r,ax:p.x,az:p.z,bx:q.x,bz:q.z,ya:p.y,yb:q.y,w},Math.min(p.x,q.x)-m,Math.min(p.z,q.z)-m,Math.max(p.x,q.x)+m,Math.max(p.z,q.z)+m)}
let m=line[line.length>>1];tiles[tid(m.x,m.z)].ds.push(r)}
const dirs=l=>{l.forEach((p,i)=>{let a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],n=hyp(b.x-a.x,b.z-a.z)||1;p.ux=(b.x-a.x)/n;p.uz=(b.z-a.z)/n});return l}
for(let r of roads){
if(r.bridge)slab(r,dirs(r.deck.map(([x,z,y])=>({x,z,y:y+.07}))),r.w/2+(r.kind===5?.4:r.w>4?1.5:.3))
else if(r.kind===4){let l=resample(r.pts,2);let e=r.pts.at(-1),n=l.at(-1);if(hyp(e[0]-n.x,e[1]-n.z)>.3)l.push({x:e[0],z:e[1],s:n.s+hyp(e[0]-n.x,e[1]-n.z)});if(l.length<2)continue
let a=height(l[0].x,l[0].z),b=height(l.at(-1).x,l.at(-1).z),L=l.at(-1).s||1;for(let p of dirs(l))p.y=Math.max(a+(b-a)*p.s/L,height(p.x,p.z))+.1;slab(r,l,Math.max(.9,r.w/2))}}
export function deckAt(x,z,y=1e9){let h=-1e9;for(let s of decks.get(cid(x,z))||none){let [d,t]=segDist(s,x,z);if(d<=s.w){let q=s.ya+(s.yb-s.ya)*t;if(y>q-1.6&&q>h)h=q}}return h}
export function ground(x,z,y=1e9){let h=height(x,z),d=deckAt(x,z,y);return d>h?d:h}
/** Höhe auf einer bestimmten Straße: Brücken oben, alles andere auf dem Boden. */
export const level=(r,x,z)=>{if(!r.line)return height(x,z);let best=1e9,y=0;for(let i=1;i<r.line.length;i++){let p=r.line[i-1],q=r.line[i],[d,t]=segDist({ax:p.x,az:p.z,bx:q.x,bz:q.z},x,z);if(d<best){best=d;y=p.y+(q.y-p.y)*t}}return y}
/** Unterseite der nächsten Platte über einem Punkt (für die Kamera). */
export function roofDeck(x,z,y){let h=1e9;for(let s of decks.get(cid(x,z))||none){let [d,t]=segDist(s,x,z);if(d<=s.w){let q=s.ya+(s.yb-s.ya)*t-1;if(q>y&&q<h)h=q}}return h}

// ---------- Häuser: werden je Kachel erst bei Bedarf aus haus.gz gelesen ----------
const hash=new Map(),GATE=4.6
export let gateCount=0
const count=TN&&hidx[TN]
function readHouses(t){
t.hs=[];t.cells=new Map();let o=hidx[t.k],end=hidx[t.k+1],ox=t.x-1000,oz=t.z-1000
while(o<end){let len=HD[o],n=HD[o+7],p=[],q=o+8;for(let i=0;i<n;i++,q+=2)p.push([HD[q]/20+ox,HD[q+1]/20+oz])
let area=0;p.forEach((a,i)=>{let b=p[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]});if(area<0)p.reverse()
let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let [x,z] of p){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
let b={s:HD[o+1],shop:HD[o+2],hi:HD[o+3]/20-100,lo:HD[o+4]/20-100,top:HD[o+5]/20-100,eave:HD[o+6]/20-100,p,x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,area:Math.abs(area)/2,at:q,ox,oz,roofs:null,id:o}
b.h=b.top-b.hi;if(b.s===4&&(b.h<17||b.area<260)&&b.area<4000){let q=(b.x0*7+b.z0*3|0)&7;b.s=b.h>8?[0,3,1,3,0,1,3,4][q]:b.area>500?6:[3,2,1,3,6,3,1,2][q]}t.hs.push(b);put(hash,b,x0-2,z0-2,x1+2,z1+2);o+=len}
for(let r of t.rs)for(let i=1;i<r.pts.length;i++){let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],m=r.w/2+2;if(Math.max(ax,bx)+m<t.x||Math.min(ax,bx)-m>t.x+SIZE||Math.max(az,bz)+m<t.z||Math.min(az,bz)-m>t.z+SIZE)continue
put(t.cells,{r,ax,az,bx,bz},Math.max(t.x,Math.min(ax,bx)-m),Math.max(t.z,Math.min(az,bz)-m),Math.min(t.x+SIZE-.01,Math.max(ax,bx)+m),Math.min(t.z+SIZE-.01,Math.max(az,bz)+m))}
gates(t)}
// Tordurchfahrten: Wo eine Fahrbahn oder ein Durchgang durch eine Hauswand führt, bekommt sie eine Öffnung.
function quer(t){// Bauteile, die auf einer Autobahn oder Brückenfahrbahn stehen, gehören nicht in den Weg
let weg=new Set();for(let b of t.hs){if(b.area>2500)continue;let near=new Set();for(let x=b.x0;x<b.x1+CELL;x+=CELL)for(let z=b.z0;z<b.z1+CELL;z+=CELL)for(let s of t.cells.get(cid(Math.min(x,b.x1),Math.min(z,b.z1)))||none)if(s.r.kind<4&&s.r.kind>0&&(s.r.gang?b.h<5&&!s.r.bridge:s.r.kind===3||s.r.bridge))near.add(s)
aussen:for(let s of near){let l=hyp(s.bx-s.ax,s.bz-s.az)||1,ux=(s.bx-s.ax)/l,uz=(s.bz-s.az)/l,w=s.r.w/2-.6;for(let d=0;d<=l;d+=2.5)for(let o of [0,-w,w]){let x=s.ax+ux*d-uz*o,z=s.az+uz*d+ux*o;if(!contains(b,x,z))continue;let y=level(s.r,x,z);if(b.top>y+.3&&b.lo<y+4.5){weg.add(b);break aussen}}}}
if(!weg.size)return;t.hs=t.hs.filter(b=>!weg.has(b));for(let b of weg)for(let x=b.x0-2;x<b.x1+2+CELL;x+=CELL)for(let z=b.z0-2;z<b.z1+2+CELL;z+=CELL){let l=hash.get(cid(Math.min(x,b.x1+2),Math.min(z,b.z1+2))),i=l?l.indexOf(b):-1;if(i>=0)l.splice(i,1)}}
function gates(t){quer(t);for(let b of t.hs){if(b.h<5||b.s===6&&b.h<6)continue
let near=new Set();for(let x=b.x0;x<b.x1+CELL;x+=CELL)for(let z=b.z0;z<b.z1+CELL;z+=CELL)for(let s of t.cells.get(cid(Math.min(x,b.x1),Math.min(z,b.z1)))||none)if((s.r.gang||s.r.kind===1||s.r.kind===2||s.r.kind===0&&s.r.w>3.3)&&!s.r.bridge)near.add(s)
for(let s of near)b.p.forEach((a,i)=>{let c=b.p[(i+1)%b.p.length];if(!crosses(a,c,[s.ax,s.az],[s.bx,s.bz]))return
let ex=c[0]-a[0],ez=c[1]-a[1],l=hyp(ex,ez),sx=s.bx-s.ax,sz=s.bz-s.az,k=ex*sz-ez*sx,u=((s.ax-a[0])*sz-(s.az-a[1])*sx)/k,slant=Math.max(.35,Math.abs(k)/(l*hyp(sx,sz))),w=(Math.min(s.r.w,7)/2+.7)/slant
b.gate??=[];if(!b.gate.length)gateCount++;b.gate.push({s,x:a[0]+ex*u,z:a[1]+ez*u,ux:ex/l,uz:ez/l,w})})
if(b.gate){b.lanes=[...new Set(b.gate.map(g=>g.s))];for(let g of [...b.lanes])for(let z of [0,1]){let x=z?g.bx:g.ax,y=z?g.bz:g.az;for(let q of t.cells.get(cid(x,y))||none)if(q.r.kind<3&&(q.ax===x&&q.az===y||q.bx===x&&q.bz===y)&&!b.lanes.includes(q))b.lanes.push(q)}}}}
/** Stellt sicher, dass Häuser und Wege rund um einen Punkt gelesen sind. */
function* prepS(t){if(t.ready)return;let i=t.k%TX,j=Math.floor(t.k/TX);for(let b=Math.max(0,j-1);b<=Math.min(TZ-1,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(TX-1,i+1);a++){let q=tiles[a+b*TX];if(!q.hs){readHouses(q);yield}}t.ready=true}
export function prep(x,z){let t=tiles[tid(x,z)];if(t.ready)return;let i=t.k%TX,j=Math.floor(t.k/TX);for(let b=Math.max(0,j-1);b<=Math.min(TZ-1,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(TX-1,i+1);a++){let q=tiles[a+b*TX];if(!q.hs)readHouses(q)}t.ready=true}
function polys(b,f){// f(art,punkte): 0 Wand, 1 Dach
let q=b.at;for(let k=0;k<2;k++){let n=HD[q++];for(let i=0;i<n;i++){let m=HD[q++],p=[];for(let j=0;j<m;j++,q+=3)p.push([HD[q]/20+b.ox,HD[q+2]/20-100,HD[q+1]/20+b.oz]);f(k,p)}}}
function newell(p){let a=0,b=0,c=0;for(let i=0;i<p.length;i++){let u=p[i],v=p[(i+1)%p.length];a+=(u[1]-v[1])*(u[2]+v[2]);b+=(u[2]-v[2])*(u[0]+v[0]);c+=(u[0]-v[0])*(u[1]+v[1])}let l=hyp(a,b,c)||1;return [a/l,b/l,c/l]}
function lane(b,x,z){let best=null,d=1e9;for(let s of b.lanes){let [n,t]=segDist(s,x,z);n-=s.r.w/2+.6;if(n<d){d=n;best={s,t}}}return best&&{...best,d}}
const contains=(b,x,z)=>{if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)return false;let c=false,p=b.p;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
export function roofY(b,x,z){
if(!b.roofs){b.roofs=[];polys(b,(k,p)=>{if(!k)return;let n=newell(p);if(n[1]<.08)return;let f={p:p.map(q=>[q[0],q[2]]),n,o:p[0],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};for(let q of p){f.x0=Math.min(f.x0,q[0]);f.x1=Math.max(f.x1,q[0]);f.z0=Math.min(f.z0,q[2]);f.z1=Math.max(f.z1,q[2])}b.roofs.push(f)})}
let y=-1e9;for(let f of b.roofs)if(contains(f,x,z))y=Math.max(y,f.o[1]-(f.n[0]*(x-f.o[0])+f.n[2]*(z-f.o[2]))/f.n[1]);return y>-1e8?Math.min(y,b.top):b.eave}
export function houseAt(x,z,y){prep(x,z);let best=null;for(let b of hash.get(cid(x,z))||none)if(contains(b,x,z)){if(b.gate&&(y===undefined||y<height(x,z)+GATE)&&lane(b,x,z).d<=.2)continue;if(!best||b.top>best.top)best=b}return best}
/** Höhe des Bodens unter einem Punkt; Dächer zählen, wenn man darüber ist. */
export function floor(x,z,y){let g=ground(x,z,y+1);prep(x,z);for(let b of hash.get(cid(x,z))||none)if(y>=b.eave-1.5&&contains(b,x,z)){let t=roofY(b,x,z);if(y>=t-1&&t>g)g=t}return g}
/** Drückt einen Kreis aus Häusern heraus. */
export function collide(o,r,y){
prep(o.x,o.z);let hit=false,d0=deckAt(o.x,o.z,y+1),up=d0>height(o.x,o.z)+2.5
for(let n=0;n<2;n++)for(let b of hash.get(cid(o.x,o.z))||none){
if(o.x<b.x0-r||o.x>b.x1+r||o.z<b.z0-r||o.z>b.z1+r||y>=b.eave-.6&&y>=roofY(b,o.x,o.z)-1||y>=b.top-.6)continue
if(up&&b.lo>d0-1)continue
if(b.gate&&y<ground(o.x,o.z)+GATE-1.5){let l=lane(b,o.x,o.z),room=l.s.r.w/2+.6-Math.min(r,l.s.r.w/2)*.8;if(l.d<=0&&!contains(b,o.x,o.z))continue
if(l.d<2&&contains(b,o.x,o.z)){let qx=l.s.ax+(l.s.bx-l.s.ax)*l.t,qz=l.s.az+(l.s.bz-l.s.az)*l.t,d=hyp(o.x-qx,o.z-qz);if(d>room){o.x=qx+(o.x-qx)*room/d;o.z=qz+(o.z-qz)*room/d;hit=true}continue}}
let best=1e9,px=0,pz=0,p=b.p
for(let i=0,j=p.length-1;i<p.length;j=i++){let ax=p[j][0],az=p[j][1],dx=p[i][0]-ax,dz=p[i][1]-az,t=clamp(((o.x-ax)*dx+(o.z-az)*dz)/(dx*dx+dz*dz||1),0,1),qx=ax+dx*t,qz=az+dz*t,d=hyp(o.x-qx,o.z-qz);if(d<best){best=d;px=qx;pz=qz}}
let inside=contains(b,o.x,o.z)
if(!inside&&best>=r)continue
let k=(inside?-(best+r):r-best)/(best||1e-6),nx=o.x-px,nz=o.z-pz
o.x+=nx*k;o.z+=nz*k;hit=true}
let ox=o.x,oz=o.z;o.x=clamp(o.x,MINX+25,MINX+WX-25);o.z=clamp(o.z,MINZ+25,MINZ+WZ-25)
return hit||ox!==o.x||oz!==o.z}
/** Freie Sicht zwischen zwei Punkten? Liefert den Anteil bis zum ersten Hindernis. */
export function ray(a,b,pad=0,step=1.5){
let l=hyp(b.x-a.x,b.y-a.y,b.z-a.z),n=Math.ceil(l/step),up=a.y>height(a.x,a.z)
for(let i=1;i<=n;i++){let t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t
if(y<height(x,z)+pad)return (i-1)/n
for(let s of decks.get(cid(x,z))||none){let y0=a.y+(b.y-a.y)*(i-1)/n,[d,k]=segDist(s,x,z);if(d<=s.w){let q=s.ya+(s.yb-s.ya)*k;if((y0-q)*(y-q)<0||Math.abs(y-q+.4)<.4+pad*.5&&y0>q+.2!==y>q+.2)return (i-1)/n}}
prep(x,z);for(let h of hash.get(cid(x,z))||none)if(y<h.top+pad&&contains(h,x,z)&&!(h.gate&&y<height(x,z)+GATE&&lane(h,x,z).d<=.2)&&y<roofY(h,x,z)+pad)return (i-1)/n}
return 1}
export function safe(x,z,min=0){// nächster freier Punkt auf einem Weg
x=clamp(x,MINX+40,MINX+WX-40);z=clamp(z,MINZ+40,MINZ+WZ-40);let best=null,d=1e9,i0=Math.floor((x-MINX)/SIZE),j0=Math.floor((z-MINZ)/SIZE)
for(let R=0;R<TX;R++){if(best&&d<(R-1)*SIZE)break
for(let j=j0-R;j<=j0+R;j++)for(let i=i0-R;i<=i0+R;i++){if(Math.max(Math.abs(i-i0),Math.abs(j-j0))!==R||i<0||j<0||i>=TX||j>=TZ)continue
for(let r of tiles[i+j*TX].rs){if(r.kind<min||r.kind>2||r.bridge||r.gang)continue;for(let k=0;k<r.pts.length;k++){let [a,b]=r.pts[k],n=hyp(a-x,b-z);if(n<d&&a>MINX+30&&a<MINX+WX-30&&b>MINZ+30&&b<MINZ+WZ-30&&!houseAt(a,b)&&!riverAt(a,b,16)&&deckAt(a,b)<-1e8){d=n;let q=r.pts[k+1]||r.pts[k-1],s=r.pts[k+1]?1:-1;best={x:a,z:b,angle:Math.atan2((q[0]-a)*s,-(q[1]-b)*s),r,i:k}}}}}}
return best}

// ---------- Bodentextur ----------
const path=(c,l)=>{c.beginPath();for(let [a,b] of l)c.lineTo(a,b)}
const aCol=['','#a39a8b','#667f3f','','#4c5f33','#40737e','#5c8a4a','#b59f74','#8c857b']
function paintGround(...a){for(let _ of malen(...a));}
function* malen(c,rs,as,hs,fine){let zahl=0
c.lineJoin=c.lineCap='round'
for(let {k,p} of as)if(k!==1&&k!==3){if(++zahl%30===0)yield;path(c,p);c.fillStyle=aCol[k];c.fill();if(fine&&k===6){c.strokeStyle='#e8efe0aa';c.lineWidth=.14;c.stroke()}}
yield;for(let b of hs){if(++zahl%60===0)yield;path(c,b.p);c.closePath();c.strokeStyle='#8d877b';c.lineWidth=b.area>60&&b.h>11?13:b.area>60?5:2;c.stroke()}
yield;for(let b of hs){path(c,b.p);c.fillStyle='#5b5650';c.fill()}
yield;for(let {k,p} of as){if(++zahl%30===0)yield;if(k===1){path(c,p);c.fillStyle='#a39a8b';c.fill();if(fine){c.save();c.clip();c.strokeStyle='#0000001c';c.lineWidth=.06;for(let q=Math.floor(p[0][0]/2)*2-120;q<p[0][0]+120;q+=2){c.beginPath();c.moveTo(q,p[0][1]-120);c.lineTo(q,p[0][1]+120);c.stroke()}c.restore()}}
if(k===3){path(c,p);c.strokeStyle='#6d625a';c.lineWidth=4;c.stroke();if(fine){c.strokeStyle='#40383a';c.lineWidth=2.4;c.setLineDash([.3,.4]);c.lineCap='butt';c.stroke();c.setLineDash([]);c.lineCap='round';for(let w of [1.7,1.35]){c.strokeStyle=w>1.5?'#a8a3a4':'#5d5350';c.lineWidth=w;c.stroke()}}}}
rs=rs.filter(r=>!r.bridge&&r.kind<5)// Brücken sind eigene Platten und werden NICHT auf den Boden gemalt
for(let r of rs)if(r.kind===1||r.kind===2){path(c,r.pts);c.strokeStyle='#8b8580';c.lineWidth=r.w+5;c.stroke();if(fine){c.strokeStyle='#aaa39a';c.lineWidth=r.w+4.6;c.stroke();c.strokeStyle='#d2cabc';c.lineWidth=r.w+.4;c.stroke()}}
yield;for(let q=0;q<4;q++)for(let r of rs){if(++zahl%60===0)yield;if((q===0?0:q)!==(r.kind===4?0:r.kind))continue
path(c,r.pts);c.strokeStyle=r.kind===4?'#8f877c':r.kind===0?r.w<2.5?'#a9987c':r.w>4.5?'#a89d8c':'#77726d':['','#55555a','#4c4c52','#47474e'][r.kind];c.lineWidth=r.w;c.stroke()}
for(let r of rs)if(r.kind>=2&&r.kind<4&&r.w>=7){path(c,r.pts);c.lineCap='butt';c.strokeStyle='#ded9cb';c.lineWidth=fine?.16:.4;c.setLineDash([3,5]);c.stroke();c.setLineDash([]);if(fine&&r.kind===3){c.lineWidth=r.w-1;c.stroke();c.strokeStyle='#47474e';c.lineWidth=r.w-1.35;c.stroke();c.strokeStyle='#ded9cb';c.lineWidth=.16;c.setLineDash([6,12]);c.stroke();c.setLineDash([])}c.lineCap='round'}}
let farMap
export let mapCanvas
export const mapScale=.25
const mapRoad=['#5d6170','#858a9c','#c2c1bd','#e9b965','#5d6170','#77788a']
function drawMap(...a){for(let _ of kartieren(...a));}
function* kartieren(c,rs,as,hs,s,ri){let zahl=0
c.lineJoin=c.lineCap='round'
for(let {k,p} of as)if(k!==3&&k!==8){if(++zahl%60===0)yield;path(c,p);c.fillStyle=['','#4a4f5c','#355440','','#2a4a36','#2f6f8f','#3b6147','#4d5645'][k];c.fill()}
c.fillStyle='#424657';for(let b of hs){if(++zahl%120===0)yield;path(c,b.p||b);c.fill()}
c.strokeStyle='#3a88ab';c.lineWidth=22;for(let l of ri){path(c,l);c.stroke()}
for(let q of [0,1,2,3])for(let r of rs)if((r.kind===4?0:r.kind)===q){if(++zahl%120===0)yield;path(c,r.pts);c.strokeStyle=mapRoad[r.kind];c.lineWidth=q?Math.max(q>1?s*2.2:s,r.w):Math.max(1.4,s*.3);if(!q&&s>2)continue;c.stroke()}
c.strokeStyle='#5fe3d0';c.lineWidth=Math.max(4,s*2);path(c,K.rail);c.stroke()}
// Kleine scharfe Karte rund um den Spieler (1 Pixel = 1 m) fürs Radar
let lokal={x:1e9,z:1e9,c:null},kommt=null
const leer=()=>Object.assign(document.createElement('canvas'),{width:1536,height:1536})
function* umgebung(l){let {x,z}=l,c=l.c.getContext('2d');c.setTransform(1,0,0,1,768-x,768-z);c.fillStyle='#28352f';c.fillRect(x-768,z-768,1536,1536)
let rs=new Set(),as=new Set(),hs=[],ts=[];spread(x-768,z-768,x+768,z+768,t=>ts.push(t));for(let t of ts){if(!t.hs){readHouses(t);yield}t.rs.forEach(r=>rs.add(r));t.as.forEach(a=>as.add(a));for(let b of t.hs)if(b.area>40)hs.push(b)}yield;yield* kartieren(c,rs,as,hs,1,K.rivers)}
export function localMap(x,z){let d=hyp(x-lokal.x,z-lokal.z);if(d<150)return lokal
if(!kommt||hyp(x-kommt.x,z-kommt.z)>400){kommt={x,z,c:lokal.alt||leer()};kommt.g=umgebung(kommt)}
let t=now(),e;do e=kommt.g.next();while(!e.done&&(d>620||now()-t<1.5));if(e.done){kommt.alt=lokal.c;lokal=kommt;kommt=null}return lokal}

// ---------- Materialien ----------
let city
export const lampen=flat(0xffdc9a)

// ---------- Geometriesammler mit wachsenden Puffern ----------
const puffer=()=>({n:0,k:0,max:6000,mi:12000,p:new Float32Array(18000),q:new Int8Array(24000),u:new Float32Array(12000),c:new Uint8Array(24000),l:new Uint8Array(24000),i:new Uint32Array(12000)}),lager=[]
class Batch{constructor(){this.b=lager.pop()||puffer();this.b.n=this.b.k=0}
need(v,i){let b=this.b;if(b.n+v>b.max){while(b.n+v>b.max)b.max*=2;for(let [k,w,A] of [['p',3,Float32Array],['q',4,Int8Array],['u',2,Float32Array],['c',4,Uint8Array],['l',4,Uint8Array]]){let a=new A(b.max*w);a.set(b[k]);b[k]=a}}
if(b.k+i>b.mi){while(b.k+i>b.mi)b.mi*=2;let a=new Uint32Array(b.mi);a.set(b.i);b.i=a}}
v(x,y,z,n,u,v,c,l,f=1){let b=this.b,i=b.n++,j=i*4;b.p[i*3]=x;b.p[i*3+1]=y;b.p[i*3+2]=z;b.q[j]=n[0]*127;b.q[j+1]=n[1]*127;b.q[j+2]=n[2]*127;b.u[i*2]=u;b.u[i*2+1]=v;b.c[j]=Math.min(255,c[0]*f*255);b.c[j+1]=Math.min(255,c[1]*f*255);b.c[j+2]=Math.min(255,c[2]*f*255);b.l[j]=l;return i}
t(a,b,c){let q=this.b;q.i[q.k++]=a;q.i[q.k++]=b;q.i[q.k++]=c}
quad(a,b,c,d,col,l=14,uv=null){this.need(4,6);let n=norm3(a,b,c),q=[a,b,c,d].map((p,i)=>this.v(p[0],p[1],p[2],n,uv?uv[i*2]:.1,uv?uv[i*2+1]:.1,col,l));this.t(q[0],q[1],q[2]);this.t(q[0],q[2],q[3])}
both(a,b,c,d,col){this.quad(a,b,c,d,col);this.quad(d,c,b,a,col)}
stamp(g,x,y,z,rot=0,s=1,sy=s,tint=null,sz=s){let p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color?.array,o=this.b.n,C=cos(rot),S=sin(rot),w=[1,1,1];this.need(p.length/3,g.index.count)
for(let k=0;k<p.length;k+=3){let a=p[k]*s,b=p[k+2]*sz;if(c){w[0]=c[k];w[1]=c[k+1];w[2]=c[k+2];if(tint&&w[0]>.9&&w[1]<.1)w=[...tint]}this.v(x+a*C+b*S,y+p[k+1]*sy,z+b*C-a*S,[n[k]*C+n[k+2]*S,n[k+1],n[k+2]*C-n[k]*S],.1,.1,w,14)}
let q=this.b,I=g.index.array;for(let k=0;k<I.length;k++)q.i[q.k++]=I[k]+o}
build(par,m){let b=this.b,g=null,o=null;if(b.k){g=new T.BufferGeometry();let A=(k,a,w,z)=>g.setAttribute(k,new T.BufferAttribute(a.slice(0,b.n*w),w,z));A('position',b.p,3);A('normal',b.q,4,true);A('uv',b.u,2);A('color',b.c,4,true);A('lage',b.l,4);g.attributes.color.itemSize=4
let c=new Uint8Array(b.n*4);c.set(b.c.subarray(0,b.n*4));g.setAttribute('color',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(c,4),3,0,true))
g.setIndex(new T.BufferAttribute(b.n<65536?new Uint16Array(b.i.subarray(0,b.k)):b.i.slice(0,b.k),1));o=mesh(par,g,m,0,0,0);o.userData.city=true;o.matrixAutoUpdate=false;o.updateMatrix()}
lager.push(b);this.b=null;return o}}
const norm3=(a,b,c)=>{let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],n=[y*w-z*v,z*u-x*w,x*v-y*u],l=hyp(...n)||1;return n.map(q=>q/l)}
const roofCols=[[.42,.2,.15],[.33,.19,.16],[.2,.21,.25],[.25,.25,.28],[.5,.26,.18]],tints=[[1,.97,.9],[.93,.82,.68],[.98,.9,.75],[.8,.86,.86],[1,.86,.76],[.88,.93,.82],[.96,.96,1]]
function clip(p,axis,val,more){let out=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],x=more?a[axis]-val:val-a[axis],y=more?b[axis]-val:val-b[axis];if(x>=0)out.push(a);if(x>=0!==y>=0){let t=x/(x-y);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out}
// Dreiecke eines ebenen Vielecks; konvexe Formen direkt als Fächer
function tris(p){let n=p.length,pos=0,neg=0;for(let i=0;i<n;i++){let a=p[i],b=p[(i+1)%n],c=p[(i+2)%n],k=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);k>1e-4?pos++:k<-1e-4&&neg++}
if(!pos||!neg){let o=[];for(let i=2;i<n;i++)o.push([0,i-1,i]);return o}
return T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[])}
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function raise(b,B){
let j=Math.abs(b.p[0][0]*13+b.p[0][1]*7|0),tint=b.s===1||b.s===2?[.82+j%5*.05,.82+j%5*.045,.82+j%5*.04]:tints[j%7],fl=b.h/Math.max(1,Math.round(b.h/3.3)),off=j%4/4,rc=b.s===2?roofCols[2]:roofCols[j%5],best=null,ba=6
polys(b,(k,p)=>{let n=newell(p)
if(!k||n[1]<.08){if(Math.abs(n[1])>.5)return
let h=hyp(n[0],n[2])||1,ux=n[2]/h,uz=-n[0]/h,s0=1e9,s1=-1e9,y0=1e9;for(let q of p){let s=q[0]*ux+q[2]*uz;if(s<s0)s0=s;if(s>s1)s1=s;if(q[1]<y0)y0=q[1]}
let l=s1-s0;if(l<.05)return
let low=y0<b.lo+2,o=p[0],bx=o[0]-(o[0]*ux+o[2]*uz)*ux+s0*ux,bz=o[2]-(o[0]*ux+o[2]*uz)*uz+s0*uz,P=p.map(q=>[q[0]*ux+q[2]*uz-s0,low&&q[1]<y0+.06?q[1]-1.4:q[1]]),list=[P]
if(b.gate&&low)for(let g of b.gate){let dx=g.x-bx,dz=g.z-bz,s=dx*ux+dz*uz;if(Math.abs(dx*uz-dz*ux)>.4||s<-g.w||s>l+g.w)continue;let a=s-g.w,e=s+g.w,y=height(g.x,g.z)+GATE
list=list.flatMap(q=>[clip(q,0,a,false),clip(q,0,e,true),clip(clip(clip(q,0,a,true),0,e,false),1,y,true)]).filter(q=>q.length>2)}
let win=Math.max(1,Math.round(l/2.5))/4/l,plain=k===1||l<1.5,laden=b.shop&&low&&l>3.2?b.hi+3.5:0,sw=laden?Math.max(1,Math.round(l/6)):0,si=(b.shop-1+(b.shop>15?0:0))%15
let emit=(q,shop)=>{if(q.length<3)return;B.need(q.length,q.length*3);let i0=B.b.n
for(let [s,y] of q){let u,v,L=b.s;if(shop){L=8+(si/3|0);u=((si%3)+clamp(s/l*sw%1.00001,0,1))/3;v=clamp((y-b.hi)/3.5,.001,.999)}else if(plain){u=.012;v=.005}else{u=off+s*win;v=b.s===7?(y-b.hi)/b.h*.98/3+1/3:b.s===6?clamp((y-b.hi)/Math.max(3,b.h),0,1)/3:(y-b.hi)/fl/3}
B.v(bx+ux*s,y,bz+uz*s,n,u,v,shop?[1,1,1]:tint,L,y<b.hi+.4&&!shop?.7:1)}
for(let [a,c,d] of tris(q))turn(q[a],q[c],q[d])>0?B.t(i0+a,i0+c,i0+d):B.t(i0+a,i0+d,i0+c)}
for(let q of list){if(laden){emit(clip(q,1,laden,true));let u=clip(q,1,laden,false);for(let i=0;i<sw;i++)emit(clip(clip(u,0,i*l/sw+1e-3,true),0,(i+1)*l/sw-1e-3,false),true)}else emit(q)}
return}
let P=p.map(q=>[q[0],q[2]]),f=n[1]>.985,h=hyp(n[0],n[2])||1,ux=n[2]/h,uz=-n[0]/h,i0=B.b.n;B.need(p.length,p.length*3)
for(let q of p)B.v(q[0],q[1],q[2],n,f?q[0]/6:(q[0]*ux+q[2]*uz)/3,f?q[2]/6:q[1]/Math.max(.25,h)/3,f?[.4,.39,.4]:rc,f?14:13)
for(let [a,c,d] of tris(P))turn(P[a],P[c],P[d])<0?B.t(i0+a,i0+c,i0+d):B.t(i0+a,i0+d,i0+c)
if(!f&&n[1]<.95){let a=0;P.forEach((q,i)=>{let r=P[(i+1)%P.length];a+=q[0]*r[1]-r[0]*q[1]});a=Math.abs(a)/2;if(a>ba){ba=a;best=[P.reduce((s,q)=>s+q[0],0)/P.length,P.reduce((s,q)=>s+q[1],0)/P.length]}}})
if(best&&b.h>6&&b.s<7&&b.s!==6&&contains(b,...best)){let y=roofY(b,...best);B.stamp(cube,best[0],y+.5,best[1],j%3,.75,2.2,[.4,.2,.16])}
if(b.area>420&&b.s>=4&&b.s<6)for(let k=0;k<Math.min(5,b.area/400);k++){let x=b.x0+rnd()*(b.x1-b.x0),z=b.z0+rnd()*(b.z1-b.z0);if(contains(b,x,z))B.stamp(cube,x,roofY(b,x,z)+.7,z,0,1.6+rnd()*2.4,1.6,[.55,.57,.6])}}
let cube,trees=[],lampG,lampGlow,carG,blob,moebel={}
function colored(g,col){g=g.index?g:(()=>{let i=[];for(let k=0;k<g.attributes.position.count;k++)i.push(k);g.setIndex(i);return g})();let a=[];for(let k=0;k<g.attributes.position.count;k++)a.push(...col);g.setAttribute('color',new T.Float32BufferAttribute(a,3));return g}
function template(fill){let g=group(scene);fill(g);bake(g);scene.remove(g);return g.children.map(o=>o.geometry)}
function templates(){
cube=colored(new T.BoxGeometry(),[1,0,0])
for(let k=0;k<5;k++)trees.push(template(g=>{
let tall=k===4;cyl(g,0x594636,0,tall?1.2:1.7,0,.2,tall?2.4:3.4,5,.6)
let cs=[[0x4d6a2f,0x5f7d38],[0x3f6035,0x527343],[0x6d7f35,0x82903f],[0x87702f,0x9c7f35],[0x274a34,0x31573c]][k]
if(tall)for(let j=0;j<3;j++)cyl(g,cs[j%2],0,3+j*2,0,1.9-j*.5,3,7,.12)
else for(let [x,y,z,s,c] of [[0,4.6,0,1.9,0],[.9,3.9,.5,1.25,1],[-.8,4.1,-.6,1.35,1]]){let q=new T.IcosahedronGeometry(s,1),p=q.attributes.position;for(let i=0;i<p.count;i++){let n=1+.16*sin(p.getX(i)*5.1+p.getY(i)*7.3+p.getZ(i)*4.7+k);p.setXYZ(i,p.getX(i)*n,p.getY(i)*n*.92,p.getZ(i)*n)}q.computeVertexNormals();mesh(g,q,cs[c],x,y,z)}})[0])
let l=template(g=>{cyl(g,0x34363f,0,3,0,.07,6,5);box(g,0x34363f,.5,6,0,1.1,.09,.12)});lampG=l[0]
lampGlow=new T.BoxGeometry(.7,.09,.24);lampGlow.translate(.85,5.94,0)
carG=template(g=>{let c=0xff0000;box(g,c,0,.62,0,1.78,.5,4.2);box(g,0x20242f,0,1.08,.15,1.5,.5,2.2);box(g,c,0,1.35,.15,1.46,.07,1.9);box(g,0x17171c,0,.36,0,1.7,.2,4.24);for(let s of [-1,1]){box(g,0xf4ead0,s*.6,.7,-2.11,.36,.16,.04);box(g,0xa02020,s*.6,.72,2.11,.36,.16,.04);for(let k of [-1,1])cyl(g,0x15151a,s*.82,.33,k*1.32,.33,.22,10).rotation.z=PI/2}})[0]
blob=[[.25,.36,.17],[.2,.31,.18],[.31,.38,.18],[.14,.27,.18]].map((c,i)=>colored(i===3?new T.ConeGeometry(.7,2,5):new T.IcosahedronGeometry(1,0),c))
moebel.bench=template(g=>{for(let s of [-1,1])box(g,0x3b4046,s*.7,.22,0,.08,.44,.45);for(let k=0;k<3;k++)box(g,0x8a5f38,0,.46,-.16+k*.16,1.8,.05,.12);for(let k=0;k<2;k++)box(g,0x8a5f38,0,.68+k*.18,.26,1.8,.12,.04)})[0]
moebel.waste_basket=template(g=>{cyl(g,0x3c5a48,0,.5,0,.22,.8,8);cyl(g,0x22262a,0,.92,0,.24,.06,8)})[0]
moebel.post_box=template(g=>{box(g,0xf2c21c,0,.95,0,.6,.8,.4);box(g,0x33363c,0,.3,0,.12,.6,.12);box(g,0x222222,0,1.15,-.21,.4,.05,.02)})[0]
moebel.recycling=template(g=>{for(let k=0;k<3;k++)box(g,[0x3a6b45,0x8a5a2f,0xd8d8d2][k],-1.7+k*1.7,.85,0,1.5,1.7,1.3)})[0]
moebel.traffic_signals=template(g=>{cyl(g,0x3a3d44,0,1.6,0,.07,3.2,6);box(g,0x1c1e24,0,2.9,0,.3,.9,.26);box(g,0xff3a2a,0,3.17,-.14,.17,.17,.02);box(g,0x4a3a10,0,2.9,-.14,.17,.17,.02);box(g,0x35e06a,0,2.63,-.14,.17,.17,.02)})[0]
moebel.bus_stop=template(g=>{cyl(g,0x9aa2a8,1.9,1.4,-.6,.05,2.8,6);cyl(g,0x1d7a3e,1.9,2.75,-.6,.33,.06,14).rotation.x=PI/2;box(g,0x2f3b44,0,2.35,.3,3.4,.1,1.5);for(let s of [-1,1])box(g,0x9fc4cf,s*1.65,1.2,.3,.05,2.2,1.4);box(g,0xa9cdd6,0,1.25,1,3.2,1.9,.05);box(g,0x6d4a2e,0,.5,.75,2.4,.07,.4)})[0]
moebel.fountain=template(g=>{cyl(g,0x9c948a,0,.3,0,2.4,.6,18);cyl(g,0x4d8b99,0,.62,0,2.1,.04,18);cyl(g,0x9c948a,0,1,0,.35,1.4,10)})[0]
moebel.memorial=moebel.artwork=moebel.monument=template(g=>{box(g,0x8d867c,0,.5,0,1.5,1,1.5);cyl(g,0x4f6b5c,0,1.9,0,.4,1.9,8,.6);oval2(g)})[0]}
function oval2(g){mesh(g,new T.IcosahedronGeometry(.34,1),0x4f6b5c,0,3.05,0)}

// ---------- Kacheln ----------
const parked=new Map()
export const parkedNear=(x,z)=>parked.get(cid(x,z))||none
let farMat
function terrain(t,fine){
let st=fine?1:4,q=SIZE/STEP/st,v=[],n=[],u=[],idx=[],i0=(t.x-MINX)/STEP,j0=(t.z-MINZ)/STEP,h=(i,j)=>D[clamp(i0+i,0,NX-1)+clamp(j0+j,0,NZ-1)*NX]
let add=(i,j,dy)=>{let x=t.x+i*st*STEP,z=t.z+j*st*STEP,a=h(i*st-1,j*st)-h(i*st+1,j*st),b=h(i*st,j*st-1)-h(i*st,j*st+1),l=hyp(a,12,b);v.push(x,h(i*st,j*st)-dy,z);n.push(a/l,12/l,b/l);u.push((x-MINX)/WX,1-(z-MINZ)/WZ);return v.length/3-1}
for(let j=0;j<=q;j++)for(let i=0;i<=q;i++){add(i,j,0);if(i<q&&j<q){let k=i+j*(q+1);idx.push(k,k+q+1,k+1,k+q+1,k+q+2,k+1)}}
for(let [f,r] of [[i=>[i,0],1],[i=>[i,q],0],[i=>[0,i],0],[i=>[q,i],1]])for(let i=0;i<q;i++){let [a,b]=f(i),[c,d]=f(i+1),A=a+b*(q+1),C=c+d*(q+1),E=add(a,b,5),F=add(c,d,5);r?idx.push(A,C,E,C,F,E):idx.push(A,E,C,C,E,F)}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx)
if(t.land){t.land.geometry.dispose();t.land.geometry=g}else{t.land=mesh(scene,g,farMat,0,0,0);t.land.castShadow=false;t.land.userData.city=true;t.land.matrixAutoUpdate=false;t.land.updateMatrix()}
t.lod=fine?2:1}
function* paint(t,R){
let s=R/SIZE,fine=R>300,hs=new Set(),ts=[];spread(t.x-20,t.z-20,t.x+SIZE+20,t.z+SIZE+20,q=>ts.push(q));for(let q of ts){if(!q.hs){readHouses(q);yield}for(let b of q.hs)if(b.x1>t.x-8&&b.x0<t.x+SIZE+8&&b.z1>t.z-8&&b.z0<t.z+SIZE+8)hs.add(b)}
let e=malflaeche(R),c=e.getContext('2d',{willReadFrequently:true});c.setTransform(s,0,0,s,-t.x*s,-t.z*s);c.fillStyle='#74804f';c.fillRect(t.x,t.z,SIZE,SIZE)
for(let i=0;i<(fine?160:60);i++){c.fillStyle=['#5f704022','#8c8f5a22','#6d6a4a22'][i%3];c.beginPath();c.arc(t.x+rnd()*SIZE,t.z+rnd()*SIZE,2+rnd()*12,0,TAU);c.fill()}
yield;yield* malen(c,t.rs,t.as,hs,fine);yield
// In Streifen zur Grafikkarte: ein Stück je Scheibe, sonst ruckelt es
let map=new T.FramebufferTexture(R,R),ziel=map,gl=renderer.getContext();map.magFilter=T.LinearFilter;map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipmapLinearFilter;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.anisotropy=fine?8:2
renderer.initTexture(map);let id=renderer.properties.get(map).__webglTexture,h=Math.max(64,R/16)
for(let y=0;y<R;y+=h){let d=c.getImageData(0,y,R,h).data;renderer.state.bindTexture(gl.TEXTURE_2D,id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texSubImage2D(gl.TEXTURE_2D,0,0,R-y-h,R,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer));yield}
renderer.state.bindTexture(gl.TEXTURE_2D,id);gl.generateMipmap(gl.TEXTURE_2D);renderer.state.unbindTexture()
map.repeat.set(WX/SIZE,WZ/SIZE);map.offset.set(-(t.x-MINX)/SIZE,-(WZ-(t.z-MINZ)-SIZE)/SIZE)
let alt=t.near;t.near=bodenStoff(mat(map),{stufe:view.stufe});t.near.userData.ziel=ziel;t.res=R;if(alt)frei(alt);t.land.material=t.near;yield 1}
const flaechen={},malflaeche=R=>flaechen[R]??=Object.assign(document.createElement('canvas'),{width:R,height:R}),frei=m=>{m.userData.ziel.dispose();m.dispose()}
const off=(p,o,y)=>[p.x-p.uz*o,p.y+y,p.z+p.ux*o]
function bridge(B,r){let l=r.line,w=r.half,rail=r.kind===5,c=r.kind===3?[.34,.34,.36]:r.kind>=1&&!rail?[.4,.4,.43]:rail?[.38,.34,.3]:[.62,.58,.52],since=0
for(let i=1;i<l.length;i++){let p=l[i-1],q=l[i],d=hyp(q.x-p.x,q.z-p.z),a=(p.s2??0),e=q.s2=a+d,up=(o1,o2,y,col,L=14)=>B.quad(off(p,o2,y),off(q,o2,y),off(q,o1,y),off(p,o1,y),col,L,[o2/8,a/8,o2/8,e/8,o1/8,e/8,o1/8,a/8])
if(d<.01)continue
up(-w,w,0,c,15);B.quad(off(p,-w,-.9),off(q,-w,-.9),off(q,w,-.9),off(p,w,-.9),[.4,.38,.35])
for(let s of [-1,1]){B.both(off(p,s*w,-.95),off(q,s*w,-.95),off(q,s*w,.22),off(p,s*w,.22),[.6,.57,.52])
if(r.kind===3)B.both(off(p,s*(w-.2),0),off(q,s*(w-.2),0),off(q,s*(w-.2),.85),off(p,s*(w-.2),.85),[.7,.71,.72])
else{for(let y of rail?[1]:[.55,1])B.both(off(p,s*w,y-.05),off(q,s*w,y-.05),off(q,s*w,y+.03),off(p,s*w,y+.03),[.2,.35,.33]);let P=off(p,s*w,.6);B.stamp(cube,P[0],P[1],P[2],0,.07,.85,[.2,.35,.33])}
if((r.kind===1||r.kind===2)&&w>3.2)up(Math.min(s*(w-1.5),s*w),Math.max(s*(w-1.5),s*w),.05,[.72,.69,.63])
if(rail)up(s*.75-.05,s*.75+.05,.14,[.7,.7,.72])}
if(r.kind>=2&&!rail&&r.w>=7&&i%2)up(-.08,.08,.03,[.93,.92,.86])
since+=d;let m=height(q.x,q.z);if(since>22&&!r.steel&&q.y-m>4.2&&w>1.2&&i<l.length-2){let R=roadAt(q.x,q.z);if((!R||R.d>1||R.r.bridge)&&!riverAt(q.x,q.z,11)){since=0;let H=q.y-m;for(let s of w>4?[-.55,.55]:[0]){let P=off(q,s*w,0);B.stamp(cube,P[0],m+H/2-.6,P[2],-Math.atan2(q.uz,q.ux),1.1,H,[.6,.57,.53],Math.min(2.2,w*.6))}}}}}
function stairs(B,r){let l=r.line,w=r.half,c=[.76,.72,.64],k=[.58,.54,.48]
for(let i=1;i<l.length;i++){let p=l[i-1],q=l[i],dy=q.y-p.y,n=clamp(Math.round(Math.abs(dy)/.17),1,14)
for(let e=0;e<n;e++){let A=e/n,E=(e+1)/n,y=p.y+dy*(dy>0?E:A),yb=y-Math.abs(dy)/n,a={x:p.x+(q.x-p.x)*A,z:p.z+(q.z-p.z)*A,ux:p.ux,uz:p.uz,y},b={x:p.x+(q.x-p.x)*E,z:p.z+(q.z-p.z)*E,ux:q.ux,uz:q.uz,y}
B.quad(off(a,w,0),off(b,w,0),off(b,-w,0),off(a,-w,0),c)
let f=dy>0?a:b,g=y-yb;if(g>.02)dy>0?B.quad(off(f,w,0),off(f,-w,0),off(f,-w,-g),off(f,w,-g),k):B.quad(off(f,-w,0),off(f,w,0),off(f,w,-g),off(f,-w,-g),k)
B.both(off(a,w,-1.1),off(b,w,-1.1),off(b,w,0),off(a,w,0),k);B.both(off(a,-w,-1.1),off(b,-w,-1.1),off(b,-w,0),off(a,-w,0),k)}
if(r.w>1.4){let o=w-.08;B.both(off(p,o,.92),off(q,o,.92),off(q,o,1),off(p,o,1),[.25,.28,.3]);if(i%2){let P=off(p,o,.5);B.stamp(cube,P[0],P[1],P[2],0,.05,1,[.25,.28,.3])}}}}
function* walls(t){yield* prepS(t);let g=t.walls=group(scene),B=new Batch(),n=0;for(let b of t.hs){raise(b,B);if(++n%5===0)yield}for(let r of t.ds)if(r.bridge){bridge(B,r);yield}B.build(g,city);yield 1
let W=new Batch(),old=seed;seed=t.k*7919+13;wald(t,60,(x,z)=>{let k=rnd()<.2?3:rnd()*3|0,s=3.6+rnd()*3;W.stamp(blob[k],x,height(x,z)+(k===3?s*1.1:s*.75),z,rnd()*6,s,s*(.9+rnd()*.5))});seed=old;t.wood=W.build(g,city);if(t.wood)t.wood.castShadow=false}
function wald(t,n,f){let fs=t.as.filter(a=>a.k===4);if(fs.length)for(let i=0;i<n;i++){let x=t.x+rnd()*SIZE,z=t.z+rnd()*SIZE;if(fs.some(a=>contains(a,x,z))&&!t.rs.some(r=>r.kind&&r.kind<4&&!r.bridge&&r.pts.some((p,i)=>i&&segDist({ax:r.pts[i-1][0],az:r.pts[i-1][1],bx:p[0],bz:p[1]},x,z)[0]<r.w/2+4)))f(x,z)}}
function* props(t){yield* prepS(t);
let B=new Batch(),G=new Batch(),g=group(scene),local=seed;seed=(t.x*73856093^t.z*19349663)>>>0
let free=(x,z,m)=>{let r=roadAt(x,z);return !(r&&r.d<m)&&!houseAt(x,z)&&!riverAt(x,z,14)},own=(x,z)=>x>=t.x&&x<t.x+SIZE&&z>=t.z&&z<t.z+SIZE
let plant=(x,z,k,s)=>B.stamp(trees[k],x,height(x,z)-.1,z,rnd()*6,s,s*(.85+rnd()*.4))
for(let [x,z] of t.ts)if(!houseAt(x,z))plant(x,z,rnd()*4|0,1+rnd()*.7)
yield
let dicht=view.props>300?1:.5
wald(t,230*dicht,(x,z)=>{if(free(x,z,.8))plant(x,z,rnd()<.25?4:rnd()*4|0,1.2+rnd()*1.3)})
for(let a of t.as)if(a.k===2)for(let i=0;i<Math.min(24,(a.x1-a.x0)*(a.z1-a.z0)/500)*dicht;i++){let x=a.x0+rnd()*(a.x1-a.x0),z=a.z0+rnd()*(a.z1-a.z0);if(own(x,z)&&contains(a,x,z)&&free(x,z,1.6))plant(x,z,rnd()<.12?4:rnd()*4|0,.8+rnd()*.9)}
yield
let voll=t.as.some(a=>a.k===8||a.k===6)?14:34;for(let i=0;i<voll*dicht;i++){let x=t.x+rnd()*SIZE,z=t.z+rnd()*SIZE;if(free(x,z,3.2)&&!t.as.some(a=>(a.k===6||a.k===8||a.k===1||a.k===5)&&contains(a,x,z)))plant(x,z,rnd()*4|0,.55+rnd()*.6)}
yield
for(let [k,x,z,name] of t.ps){let m=moebel[k];if(!m)continue;let r=roadAt(x,z),a=rnd()*TAU;if(r){let s=r.s,dx=s.bx-s.ax,dz=s.bz-s.az,l=hyp(dx,dz)||1,e=(x-s.ax)*-dz+(z-s.az)*dx>0?1:-1;a=Math.atan2(-dx,-dz)+(e>0?-PI/2:PI/2);if(r.d<.6&&k!=='bench'){let o=r.r.w/2+1.1,q=segDist(s,x,z)[1];x=s.ax+dx*q-dz/l*e*o;z=s.az+dz*q+dx/l*e*o}}
if(!houseAt(x,z))B.stamp(m,x,height(x,z),z,a)}
yield
for(let r of t.ds)if(r.kind===4){stairs(B,r);yield}
for(let r of t.rs){yield;if(r.kind!==1&&r.kind!==2||r.bridge)continue
let d=0;for(let i=1;i<r.pts.length;i++){let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],l=hyp(bx-ax,bz-az)||1,ux=(bx-ax)/l,uz=(bz-az)/l,rot=Math.atan2(-ux,-uz)
if(Math.max(ax,bx)>t.x-9&&Math.min(ax,bx)<t.x+SIZE+9&&Math.max(az,bz)>t.z-9&&Math.min(az,bz)<t.z+SIZE+9)
for(let q=7-d%7;q<l;q+=7){let s=Math.round((d+q)/7),x=ax+ux*q,z=az+uz*q,e=s%2?1:-1,o=r.w/2+1.1,px=x-uz*e*o,pz=z+ux*e*o;if(!own(px,pz))continue
let near=roadAt(px,pz);if(!near||near.r!==r||houseAt(px,pz)||deckAt(px,pz)>-1e8)continue
if(s%5===0){B.stamp(lampG,px,height(px,pz),pz,rot+(e>0?PI:0));G.stamp(lampGlow,px,height(px,pz),pz,rot+(e>0?PI:0))}
else if(s%5===2&&rnd()<.35)plant(px,pz,rnd()*4|0,.62+rnd()*.4)
else if(r.kind===1&&rnd()<.42&&q>6&&q<l-6){let w=r.w/2+.5;px=x-uz*e*w;pz=z+ux*e*w;let y=height(px,pz);if(houseAt(px-uz*e*1.1,pz+ux*e*1.1))continue
B.stamp(carG,px,y,pz,rot+(rnd()<.5?PI:0),1,1,[[.62,.62,.65],[.1,.1,.12],[.5,.08,.08],[.1,.18,.38],[.85,.85,.83],[.12,.28,.22]][rnd()*6|0])
let k=cid(px,pz),ob={x:px,z:pz,ux,uz},a=parked.get(k);a?a.push(ob):parked.set(k,[ob]);t.obst.push([k,ob])}}
d+=l}}
seed=local;B.build(g,city);let b=G.build(g,lampen);if(b)b.castShadow=false
t.props=g;if(t.wood)t.wood.visible=false}
const weg=g=>{g.children.forEach(o=>o.geometry.dispose());scene.remove(g)}
function drop(t){weg(t.props);t.props=null;if(t.wood)t.wood.visible=true;for(let [k,o] of t.obst)parked.set(k,parked.get(k).filter(q=>q!==o));t.obst=[]}
function blank(t){if(t.near){frei(t.near);t.near=null;t.res=0}if(t.land)t.land.material=farMat}
const aktiv=new Set(),bahn=[];let lauf=null
/** Lädt rund um einen Punkt nach. all = Umkreis sofort fertigstellen (nach Schnellreisen). Liefert die Zahl offener Aufträge. */
export function stream(x,z,all=0){
let t0=now(),open=0,R=Math.ceil(view.far/SIZE)+1,i0=Math.floor((x-MINX)/SIZE),j0=Math.floor((z-MINZ)/SIZE),jobs=[]
let dist=t=>hyp(Math.max(0,Math.abs(t.x+96-x)-96),Math.max(0,Math.abs(t.z+96-z)-96))
for(let t of aktiv){let d=dist(t);if(d>view.far+260){if(t.props)drop(t);if(t.walls){weg(t.walls);t.walls=t.wood=null}blank(t);if(t.land){t.land.geometry.dispose();scene.remove(t.land);t.land=null;t.lod=0}aktiv.delete(t)}
else{if(t.props&&d>view.props+140)drop(t);if(t.near&&d>view.mid+260)blank(t)}}
for(let o of bahn)o.g.visible=hyp(o.x-x,o.z-z)<Math.min(2600,view.far)
for(let j=Math.max(0,j0-R);j<=Math.min(TZ-1,j0+R);j++)for(let i=Math.max(0,i0-R);i<=Math.min(TX-1,i0+R);i++){let t=tiles[i+j*TX],d=dist(t);if(d>view.far)continue
let fine=d<900,want=d<view.near?view.res:d<view.mid?256:0
if(t.lod<(fine?2:1))jobs.push([d*.3-900,0,t,fine])
if(!t.walls)jobs.push([d-250,1,t])
if(d<view.props&&!t.props)jobs.push([d+30,3,t])
if(want>t.res||want===256&&t.res>256&&d>view.near+140)jobs.push([want>256?d:d*.7+200,2,t,want])}
jobs.sort((a,b)=>a[0]-b[0])
let zeit=()=>now()-t0>(all?60:view.budget)
// Ein Auftrag läuft in Scheiben über mehrere Bilder; yield 1 = teurer Schritt, danach Pause bis zum nächsten Bild
let weiter=()=>{for(;;){let alt=seed;seed=lauf.seed;let e=lauf.g.next();lauf.seed=seed;seed=alt;if(e.done){lauf=null;return true}if(!all&&(e.value&&view.budget<30||zeit()))return false}}
if(lauf){if(!aktiv.has(lauf.t))lauf=null;else if(!weiter())return jobs.length}
for(let [p,k,t,w] of jobs){if(all?dist(t)>all&&zeit():zeit())break
if(k===2&&t.res>=w||k===1&&t.walls||k===3&&t.props)continue
aktiv.add(t);if(k===0){terrain(t,w);open++;continue}
if(!t.land)terrain(t,k===2?dist(t)<900:false);lauf={t,seed,g:k===1?walls(t):k===2?paint(t,w):props(t)};if(!weiter())break;open++}
return jobs.length-open}
// ---------- Schwebebahn ----------
export const rail=resample(K.rail,4),railLength=rail.at(-1).s
{let h=rail.map(p=>natural(p.x,p.z)+13.6);for(let n=0;n<60;n++)h=h.map((v,i)=>((h[i-1]??v)+v*2+(h[i+1]??v))/4);rail.forEach((p,i)=>p.y=h[i])}
export function onRail(s,side=0){s=clamp(s,0,railLength-.01);let i=Math.min(rail.length-2,s/4|0),t=s/4-i,a=rail[i],b=rail[i+1],ux=a.ux+(b.ux-a.ux)*t,uz=a.uz+(b.uz-a.uz)*t;return {x:a.x+(b.x-a.x)*t-uz*side,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t+ux*side,ux,uz}}
if(!K.stations.some(s=>/Hauptbahnhof/.test(s[0])))K.stations.push(['Hauptbahnhof',98,1343])
export const stations=K.stations.map(([name,x,z])=>{let best=rail.reduce((a,b)=>hyp(b.x-x,b.z-z)<hyp(a.x-x,a.z-z)?b:a);return {name,s:best.s}}).sort((a,b)=>a.s-b.s)
const steel=0x6fa295,steel2=0x54857b
function structure(){
let i=0
while(i<rail.length-1){let g=group(scene),end=Math.min(rail.length-1,i+32),mitte=rail[i];bahn.push({g,x:mitte.x,z:mitte.z})
for(;i<end;i++){let a=onRail(i*4),b=onRail(i*4+4);
for(let s of [-1,1]){let o=s*2,p=onRail(i*4,o),q=onRail(i*4+4,o),P=y=>[p.x,p.y+y,p.z],Q=y=>[q.x,q.y+y,q.z]
rod(g,steel,P(0),Q(0),.2,4);rod(g,steel2,P(1.5),Q(1.5),.15,4);rod(g,steel,i%2?P(0):P(1.5),i%2?Q(1.5):Q(0),.1,4);rod(g,0x3d4146,P(-.35),Q(-.35),.08,4)}
if(i%2===0){let p=onRail(i*4,-2),q=onRail(i*4,2);rod(g,steel2,[p.x,p.y+.1,p.z],[q.x,q.y+.1,q.z],.1,4)}
if(i%8===4){let l=onRail(i*4,-5.4),r=onRail(i*4,5.4);rod(g,steel,[l.x,l.y+1.9,l.z],[r.x,r.y+1.9,r.z],.38,6)
for(let s of [-1,1]){let t=onRail(i*4,s*5.2),f=onRail(i*4,s*11.5),y=Math.min(height(f.x,f.z),natural(f.x,f.z))
for(let k of [-1.6,1.6])rod(g,steel,[f.x+a.ux*k,y-1,f.z+a.uz*k],[t.x+a.ux*k*.3,t.y+1.8,t.z+a.uz*k*.3],.34,6,.7)
box(g,0x8a8178,f.x,y,f.z,2.6,1.5,2.6)}}}
bake(g);g.children.forEach(o=>o.userData.city=true)}
for(let st of stations){let p=onRail(st.s),g=group(scene,p.x,p.y,p.z);bahn.push({g,x:p.x,z:p.z});g.rotation.y=Math.atan2(-p.uz,p.ux)
let y=-4.55,gy=ground(p.x,p.z)-p.y
for(let s of [-1,1]){box(g,0x9b958c,0,y,s*6,34,.5,4.4);box(g,0xe8c23f,0,y+.27,s*3.95,34,.06,.3);box(g,0x365d66,0,.2,s*6.6,36,.3,5.6);box(g,flat(0xffe2a6),0,-.02,s*5.6,32,.08,.25)
for(let x=-15;x<=15;x+=6){box(g,0x46666a,x,y/2,s*8,.25,-y,.25);box(g,0x8f887e,x,(y+gy)/2-1,s*7.4,.7,y-gy+2,.7)}
for(let x=-14;x<=14;x+=7)box(g,0x9fc4cf,x,y+1.5,s*8.05,6,2.4,.07)
let q=plane(g,flat(0xffffff,texture(1024,128,c=>{c.fillStyle='#0f4f8a';c.fillRect(0,0,1024,128);c.fillStyle='#fff';c.textAlign='center';c.font='bold 84px sans-serif';c.fillText(st.name,512,94,980)})),0,-1.05,s*8.35,14,1.75);if(s<0)q.rotation.y=PI}
bake(g);g.children.forEach(o=>o.userData.city=true)}}
let wagon
export function createTrain(label='WSW'){
if(!wagon){wagon=group(scene);let m=wagon
box(m,0x2a9fd0,0,-2.9,0,7.6,2.5,2.2);box(m,0x1d6f9e,0,-4.16,0,7.3,.25,2.1);box(m,0x1b2b3d,0,-2.55,0,7.64,1.3,2.24);box(m,0xe9eef0,0,-1.62,0,7.5,.22,2.2)
for(let s of [-1,1]){box(m,flat(0xffe7b8),0,-1.98,s*1.13,7,.09,.02);for(let x of [-2.2,2.2]){box(m,0xdfe8ec,x,-3,s*1.13,1.3,2.15,.03);box(m,0x26394c,x,-2.75,s*1.15,1,1.4,.03)}
box(m,0x2f3339,s*2.4,-.9,0,.5,1.4,.35);cyl(m,0x222,s*2.4,-.22,0,.34,.2,12).rotation.x=PI/2}
bake(m);scene.remove(m)}
let g=group(scene),parts=[-8,0,8].map(o=>{let w=wagon.clone();g.add(w);return {w,o}})
for(let e of [-1,1]){let p=parts[e<0?0:2].w,f=group(p,e*3.83,0,0);box(f,0x14202c,0,-2.5,0,.08,1.3,1.9);for(let s of [-1,1])box(f,flat(e>0?0xfff2cc:0xff4a3a),e*.03,-3.75,s*.75,.06,.2,.4);bake(f)}
return {g,place(s,side,dir){for(let {w,o} of parts){let p=onRail(s+o,side);w.position.set(p.x,p.y-.35,p.z);w.rotation.y=Math.atan2(-p.uz*dir,p.ux*dir)}}}}
let waterMat
function water(){
let v=[],n=[],u=[],idx=[]
river.forEach((p,i)=>{for(let s of [-1,1]){v.push(p.x-p.uz*13.5*s,p.y,p.z+p.ux*13.5*s);n.push(0,1,0);u.push(s*.5+.5,p.s/26)}if(i&&!p.first){let k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}})
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx)
let map=texture(256,512,(c,w,h)=>{c.fillStyle='#4c7f86';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=i%3?'#a9d8d238':'#1d454f48';c.fillRect(rnd()*w,rnd()*h,1+rnd()*3,6+rnd()*34)}},true)
waterMat=new T.MeshPhongMaterial({map,side:T.DoubleSide,specular:0xffb070,shininess:46});let m=mesh(scene,g,waterMat,0,0,0);m.castShadow=false;m.userData.city=true}
// Müngstener Brücke: der große Stahlbogen unter der Bahnstrecke
function muengsten(){let r=roads.filter(r=>r.kind===5&&r.line&&r.pts[0][1]>11000&&hyp(r.pts[0][0]+950,r.pts[0][1]-11900)<700).sort((a,b)=>b.line.length-a.line.length)[0];if(!r)return
for(let q of roads)if(q.kind===5&&q.line&&q.pts.some(p=>hyp(p[0]+950,p[1]-11930)<260))q.steel=true
let l=r.line,low=l.reduce((a,b)=>height(b.x,b.z)-b.y<height(a.x,a.z)-a.y?b:a),i0=l.indexOf(low),g=group(scene),col=0x6b5a4c,S=85,at=[]
let len=[0];for(let i=1;i<l.length;i++)len[i]=len[i-1]+hyp(l[i].x-l[i-1].x,l[i].z-l[i-1].z)
let arch=u=>low.y-5-(low.y-height(low.x,low.z)-30)*u*u
l.forEach((p,i)=>{let u=(len[i]-len[i0])/S,h=height(p.x,p.z),in_=Math.abs(u)<1,y=in_?arch(u):h;at.push({p,u,y,in_})})
for(let i=2;i<at.length;i+=2){let a=at[i-2],b=at[i];for(let s of [-3.4,3.4]){let P=(q,y)=>[q.p.x-q.p.uz*s,y,q.p.z+q.p.ux*s];if(a.in_&&b.in_){rod(g,col,P(a,a.y),P(b,b.y),.8,5);rod(g,col,P(a,a.y-6),P(b,b.y-6),.6,5);rod(g,col,P(a,a.y),P(b,b.y-6),.3,4)}
if(i%4===0&&b.p.y-b.y>7)rod(g,col,P(b,b.y),P(b,b.p.y-1),.45,5);rod(g,col,P(a,a.p.y-4.2),P(b,b.p.y-4.2),.35,4);rod(g,col,P(a,i%4?a.p.y-4.2:a.p.y-1),P(b,i%4?b.p.y-1:b.p.y-4.2),.2,4)}}
bake(g);g.children.forEach(o=>o.userData.city=true)}
function fernsicht(){// grobes Gelände der ganzen Karte und Höhen dahinter
let v=[],u=[],idx=[],q=12,a=(NX-1)/16,b=(NZ-1)/16
for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){let m=1e9;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)m=Math.min(m,D[clamp(i*16+x*8,0,NX-1)+clamp(j*16+y*8,0,NZ-1)*NX]);v.push(MINX+i*96,m-9,MINZ+j*96);u.push(i/a,1-j/b);if(i<a&&j<b){let k=i+j*(a+1);idx.push(k,k+a+1,k+1,k+a+1,k+a+2,k+1)}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();let m=mesh(scene,g,farMat,0,0,0);m.castShadow=m.receiveShadow=false;m.userData.city=true
v=[];idx=[];q=70;let S=30000,mx=MINX+WX/2,mz=MINZ+WZ/2
for(let j=0;j<=q;j++)for(let i=0;i<=q;i++){let x=mx+(i/q-.5)*S,z=mz+(j/q-.5)*S,cx=clamp(x,MINX,MINX+WX),cz=clamp(z,MINZ,MINZ+WZ),d=hyp(x-cx,z-cz)
v.push(x,d?natural(cx,cz)*Math.max(.5,1-d/6000)+Math.min(1,d/1500)*(20+30*sin(x*.0011+z*.0007)+20*sin(z*.0019-x*.0006))-14:-140,z)
if(i<q&&j<q){let k=i+j*(q+1);idx.push(k,k+q+1,k+1,k+q+1,k+q+2,k+1)}}
g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();m=mesh(scene,g,0x5d6e4a,0,0,0);m.castShadow=false;m.userData.city=true}
const breathe=()=>new Promise(r=>setTimeout(r))
function footprints(c,min){let n=0;c.beginPath();for(let t of tiles){let o=hidx[t.k],end=hidx[t.k+1],ox=t.x-1000,oz=t.z-1000;while(o<end){let m=HD[o+7];if(m*0+Math.abs(HD[o+8]-HD[o+12])+Math.abs(HD[o+9]-HD[o+13])>min){c.moveTo(HD[o+8]/20+ox,HD[o+9]/20+oz);for(let i=1;i<m;i++)c.lineTo(HD[o+8+i*2]/20+ox,HD[o+9+i*2]/20+oz);c.closePath();if(++n%400===0){c.fill();c.beginPath()}}o+=HD[o]}}c.fill()}
export async function build(progress,x=0,z=0){
progress(.05,'Farben mischen');await breathe();city=await stadtStoff({licht,stufe:view.stufe});templates()
progress(.12,'Karte zeichnen');await breathe()
let as=new Set();for(let t of tiles)for(let a of t.as)as.add(a);as=[...as].sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))
let ganz=draw=>texture(WX*mapScale,WZ*mapScale,c=>{c.scale(mapScale,mapScale);c.translate(-MINX,-MINZ);draw(c)})
farMap=ganz(c=>{c.fillStyle='#74804f';c.fillRect(MINX,MINZ,WX,WZ);paintGround(c,roads,as,[],false);c.fillStyle='#6a6058';footprints(c,0)});farMap.anisotropy=4;farMat=mat(farMap)
await breathe();mapCanvas=ganz(c=>{c.fillStyle='#28352f';c.fillRect(MINX,MINZ,WX,WZ);drawMap(c,roads,as,[],5,K.rivers);c.fillStyle='#56596b88';footprints(c,120)}).image
progress(.3,'Schwebebahn aufhängen');await breathe();structure();water();fernsicht();muengsten()
let first=0;for(;;){let b=view.budget;view.budget=40;let n=stream(x,z);view.budget=b;first=Math.max(first,n);if(!n)break;progress(.4+.58*(1-n/first),'Häuser bauen');await breathe()}}
export function animateWater(t){if(waterMat)waterMat.map.offset.y=t*.045}
export const label=K.names
export const stand=K.stand
export const stats=()=>({aktiv:aktiv.size,haeuser:count})
