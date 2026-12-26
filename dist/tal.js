// Das echte Tal von Vohwinkel bis Remscheid. Gebäude und Gelände: Geobasis NRW (LoD2, DGM1), Straßen und Orte: OpenStreetMap.
// Alles wird rund um den Spieler nachgeladen, es gibt keine Ladepausen.
import {stadtStoff,bodenStoff,wasserStoff,ruhig} from './stoffe.js'
import {lampenKachel} from './licht.js'
import {Pflanzung,rodung} from './pflanzen.js'
import {Parkplatz,raeumen,parkWeg as wagenWeg} from './autos.js'
import hausfront from './hausfront.js'
import {buche} from './messer.js'
import {Becken,beckenVorrat} from './becken.js'
import {malwerkStart,malwerkFrei,malwerkVoll,malwerkOffen,malauftrag,malabbruch,malhochladen,karteBauen} from './malwerk.js'
import hofbau from './hofbau.js'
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

// Ausgeglichene Straßenhöhen: werk/bau_strassen.js rechnet sie vor (Kopf, Brückenpunkte, Platten, dann Geländeänderungen in cm)
const SH=import.meta.url.includes('?roh')?null:await holen('strassen.gz').then(r=>r.arrayBuffer()).then(b=>new Int16Array(b)),SB=SH?SH.length-NX*NZ:0
if(SH)for(let i=0;i<D.length;i++)if(SH[SB+i])D[i]+=SH[SB+i]/100

// ---------- Raster ----------
function put(map,o,x0,z0,x1,z1){for(let i=Math.floor((x0-MINX)/CELL);i<=Math.floor((x1-MINX)/CELL);i++)for(let j=Math.floor((z0-MINZ)/CELL);j<=Math.floor((z1-MINZ)/CELL);j++){let id=i+j*CX,l=map.get(id);l?l.push(o):map.set(id,[o])}}
const tid=(x,z)=>clamp(Math.floor((x-MINX)/SIZE),0,TX-1)+TX*clamp(Math.floor((z-MINZ)/SIZE),0,TZ-1)
const tiles=Array.from({length:TN},(_,k)=>({k,x:MINX+k%TX*SIZE,z:MINZ+Math.floor(k/TX)*SIZE,rs:[],as:[],ts:[],ps:[],ds:[],hs:null,cells:null,ready:false,land:null,lod:0,near:null,res:0,malt:0,walls:null,wood:null,props:null,obst:[]}))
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
export function route(a,b,gegen=false){// null = nur erlaubte Richtungen, gegen: Einbahnstraßen notfalls falsch herum, sonst führt aus Sackgassen wie am Hauptbahnhof kein Weg
let snap=p=>{let m=0,d=1e9;for(let i=0;i<nodePos.length;i++){let q=nodePos[i],n=Math.abs(q[0]-p.x)+Math.abs(q[1]-p.z);if(n<d){d=n;m=i}}return m}
let s=snap(a),e=snap(b),E=nodePos[e],h=i=>hyp(nodePos[i][0]-E[0],nodePos[i][1]-E[1]),heap=[[h(s),s]];gen+=2;gs[s]=0;gp[s]=-1;gm[s]=gen
let push=o=>{let i=heap.push(o)-1;while(i){let j=i-1>>1;if(heap[j][0]<=o[0])break;heap[i]=heap[j];i=j}heap[i]=o}
let pop=()=>{let top=heap[0],o=heap.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=o[0])break;heap[i]=heap[c];i=c}heap[i]=o}return top}
while(heap.length){let q=pop()[1];if(gm[q]===gen+1)continue;gm[q]=gen+1
if(q===e){let pts=[],l=gs[e];while(q>=0){pts.push(nodePos[q]);q=gp[q]}if(gegen){l=0;for(let i=1;i<pts.length;i++)l+=hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])}return {pts:pts.reverse(),length:l}}
for(let [r,i] of nodeUse[q])for(let d of [1,-1]){let m=r.n[i+d];if(m===undefined||r.one&&r.one!==d&&!gegen||gm[m]===gen+1)continue;let l=gs[q]+hyp(nodePos[m][0]-nodePos[q][0],nodePos[m][1]-nodePos[q][1])*(r.kind===3?.75:r.kind===2?.92:1.1)*(r.one&&r.one!==d?12:1);if(gm[m]!==gen||l<gs[m]){gm[m]=gen;gs[m]=l;gp[m]=q;push([l+h(m)*.75,m])}}}
return gegen===false?route(a,b,true):null}
const crosses=(a,b,c,d)=>{let f=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return f(a,b,c)*f(a,b,d)<0&&f(c,d,a)*f(c,d,b)<0}

// ---------- Brücken und Treppen: begehbare Platten über dem Gelände ----------
const decks=new Map()
if(SH){let i=4;for(let r of roads)if(r.bridge)r.deck=r.deck.map(([x,z])=>[x,z,SH[i++]/100-.04])}// -.04: Platte liegt 3 cm über der Straße
function slab(r,line,w){r.line=line;r.half=w
for(let i=1;i<line.length;i++){let p=line[i-1],q=line[i],m=w+1;put(decks,{r,ax:p.x,az:p.z,bx:q.x,bz:q.z,ya:p.y,yb:q.y,w,ende:(i===1?1:0)|(i===line.length-1?2:0)},Math.min(p.x,q.x)-m,Math.min(p.z,q.z)-m,Math.max(p.x,q.x)+m,Math.max(p.z,q.z)+m)}
let m=line[line.length>>1];tiles[tid(m.x,m.z)].ds.push(r)}
const dirs=l=>{l.forEach((p,i)=>{let a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],n=hyp(b.x-a.x,b.z-a.z)||1;p.ux=(b.x-a.x)/n;p.uz=(b.z-a.z)/n});return l}
for(let r of roads){
if(r.bridge)slab(r,dirs(r.deck.map(([x,z,y])=>({x,z,y:y+.07}))),r.w/2+(r.kind===5?.4:r.w>4?1.5:.3))
else if(r.kind===4){let l=resample(r.pts,2);let e=r.pts.at(-1),n=l.at(-1);if(hyp(e[0]-n.x,e[1]-n.z)>.3)l.push({x:e[0],z:e[1],s:n.s+hyp(e[0]-n.x,e[1]-n.z)});if(l.length<2)continue
let a=height(l[0].x,l[0].z),b=height(l.at(-1).x,l.at(-1).z),L=l.at(-1).s||1;for(let p of dirs(l))p.y=Math.max(a+(b-a)*p.s/L,height(p.x,p.z))+.1;slab(r,l,Math.max(.9,r.w/2))}}
// Hangstraßen: Fahrbahnplatte mit Stützmauer, wo zwei Straßen verschieden hoch dicht nebeneinander liegen
if(SH){let i=4+SH[0];for(let n=SH[1];n--;){let r=roads[SH[i]+SH[i+1]*32768],l=[],k=SH[i+2];i+=3;for(;k--;i+=5)l.push({x:SH[i]+SH[i+1]/100,z:SH[i+2]+SH[i+3]/100,y:SH[i+4]/100+.03});r.pl=1;slab({kind:r.kind,w:r.w,name:r.name,von:r,platte:1},dirs(l),r.w/2+.4)}}
export function deckAt(x,z,y=1e9){let h=-1e9,r=null,n=0,q=0;for(let s of decks.get(cid(x,z))||none){if(s.st&&y>1e8)continue;let [d,t]=plattDist(s,x,z);if(d>s.w||s.ende&&ueber(s,x,z,d,t))continue
let k=s.r||s;if(k!==r){if(r&&y>q-1.6&&q>h)h=q;r=k;n=1e9}if(d<n){n=d;q=s.ya+(s.yb-s.ya)*t}}// je Platte zählt das nächste Stück, sonst entstehen Stufen
return r&&y>q-1.6&&q>h?q:h}
// Platten hören am Brückenende gerade auf, statt unsichtbar rund weiterzulaufen
const ueber=(s,x,z,d,t)=>{if(!(t===0&&s.ende&1||t===1&&s.ende&2))return false;let l=hyp(s.bx-s.ax,s.bz-s.az)||1,a=((x-s.ax)*(s.bx-s.ax)+(z-s.az)*(s.bz-s.az))/l;return t===0?a<-.25:a>l+.25}
export function ground(x,z,y=1e9){let h=height(x,z),d=deckAt(x,z,y);return d>h?d:h}
/** Höhe auf einer bestimmten Straße: Brücken oben, alles andere auf dem Boden. */
export const level=(r,x,z)=>{if(!r.line){let h=height(x,z),n=1e9;if(r.pl)for(let s of decks.get(cid(x,z))||none)if(s.r?.von===r){let [d,t]=segDist(s,x,z);if(d<=s.w&&d<n){n=d;h=s.ya+(s.yb-s.ya)*t}}return h}let best=1e9,y=0;for(let i=1;i<r.line.length;i++){let p=r.line[i-1],q=r.line[i],[d,t]=segDist({ax:p.x,az:p.z,bx:q.x,bz:q.z},x,z);if(d<best){best=d;y=p.y+(q.y-p.y)*t}}return y}
/** Unterseite der nächsten Platte über einem Punkt (für die Kamera). */
export function roofDeck(x,z,y){let h=1e9;for(let s of decks.get(cid(x,z))||none){let [d,t]=plattDist(s,x,z);if(d<=s.w){let q=s.ya+(s.yb-s.ya)*t-1;if(q>y&&q<h)h=q}}return h}

// ---------- Häuser: werden je Kachel erst bei Bedarf aus haus.gz gelesen ----------
const hash=new Map(),GATE=4.6
// Tankstellen, Werkstätten, Waschstraßen: siehe hofbau.js
export const hof=hofbau({height,cid,put,contains:(b,x,z)=>contains(b,x,z)})
export let gateCount=0
const count=TN&&hidx[TN]
// Lesen geht in Scheiben (lesen/lese) oder, wenn sofort jemand die Häuser braucht, in einem Zug (readHouses). t.da = fertig
function readHouses(t){if(t.da||t.liest)return;let g=t.lese??=lesen(t);t.liest=true;while(!g.next().done);t.liest=false;t.da=true;t.lese=null}
function* lese(t){while(!t.da){let g=t.lese??=lesen(t);t.liest=true;let e=g.next();t.liest=false;if(e.done){t.da=true;t.lese=null}yield}}
function* lesen(t){let zahl=0
t.hs=[];t.cells=new Map();let o=hidx[t.k],end=hidx[t.k+1],ox=t.x-1000,oz=t.z-1000
while(o<end){if(++zahl%60===0)yield;let len=HD[o],n=HD[o+7],p=[],q=o+8;for(let i=0;i<n;i++,q+=2)p.push([HD[q]/20+ox,HD[q+1]/20+oz])
let area=0;p.forEach((a,i)=>{let b=p[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]});if(area<0)p.reverse()
let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let [x,z] of p){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}
let b={s:HD[o+1],shop:HD[o+2],hi:HD[o+3]/20-100,lo:HD[o+4]/20-100,top:HD[o+5]/20-100,eave:HD[o+6]/20-100,p,x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,area:Math.abs(area)/2,at:q,ox,oz,roofs:null,id:o}
b.h=b.top-b.hi;if(b.s===4&&(b.h<17||b.area<260)&&b.area<4000){let q=(b.x0*7+b.z0*3|0)&7;b.s=b.h>8?[0,3,1,3,0,1,3,4][q]:b.area>500?6:[3,2,1,3,6,3,1,2][q]}t.hs.push(b);put(hash,b,x0-2,z0-2,x1+2,z1+2);o+=len}
yield;for(let r of t.rs)for(let i=1;i<r.pts.length;i++){let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],m=r.w/2+2;if(Math.max(ax,bx)+m<t.x||Math.min(ax,bx)-m>t.x+SIZE||Math.max(az,bz)+m<t.z||Math.min(az,bz)-m>t.z+SIZE)continue
put(t.cells,{r,ax,az,bx,bz},Math.max(t.x,Math.min(ax,bx)-m),Math.max(t.z,Math.min(az,bz)-m),Math.min(t.x+SIZE-.01,Math.max(ax,bx)+m),Math.min(t.z+SIZE-.01,Math.max(az,bz)+m))}
yield;yield* gates(t);yield;yield* bahnfrei(t)}
// Tordurchfahrten: Wo eine Fahrbahn oder ein Durchgang durch eine Hauswand führt, bekommt sie eine Öffnung.
// Nichts, was man als Haus erkennt: flacher als 1,2 m über dem Gelände, winzig oder zweimal an derselben Stelle
function rest(b){let g=0;for(let [x,z] of b.p)g+=height(x,z);if(b.area<3||b.top-g/b.p.length<1.2)return true
for(let q of hash.get(cid(b.cx,b.cz))||none)if(q!==b&&(q.top>b.top||q.top===b.top&&q.id<b.id)&&Math.abs(q.x0-b.x0)+Math.abs(q.x1-b.x1)+Math.abs(q.z0-b.z0)+Math.abs(q.z1-b.z1)<1.2)return true;return false}
function* quer(t){let zahl=0;// Bauteile, die auf einer Autobahn oder Brückenfahrbahn stehen, gehören nicht in den Weg
let weg=new Set();for(let b of t.hs){if(++zahl%30===0)yield;let klein=b.h<5&&b.area<700;if(rest(b)||hof.hausWeg(b)){weg.add(b);continue}if(b.area>2500)continue;let near=new Set();for(let x=b.x0;x<b.x1+CELL;x+=CELL)for(let z=b.z0;z<b.z1+CELL;z+=CELL)for(let s of t.cells.get(cid(Math.min(x,b.x1),Math.min(z,b.z1)))||none)if(s.r.kind<4&&s.r.kind>0&&(klein&&!s.r.gang||(s.r.gang?b.h<5&&!s.r.bridge:s.r.kind===3||s.r.bridge)))near.add(s)
aussen:for(let s of near){let l=hyp(s.bx-s.ax,s.bz-s.az)||1,ux=(s.bx-s.ax)/l,uz=(s.bz-s.az)/l,w=s.r.w/2-.6;for(let d=0;d<=l;d+=2.5)for(let o of [0,-w,w]){let x=s.ax+ux*d-uz*o,z=s.az+uz*d+ux*o;if(!contains(b,x,z))continue;let y=level(s.r,x,z);if(b.top>y+.3&&b.lo<y+4.5){weg.add(b);break aussen}}}}
if(!weg.size)return;t.hs=t.hs.filter(b=>!weg.has(b));for(let b of weg)for(let x=b.x0-2;x<b.x1+2+CELL;x+=CELL)for(let z=b.z0-2;z<b.z1+2+CELL;z+=CELL){let l=hash.get(cid(Math.min(x,b.x1+2),Math.min(z,b.z1+2))),i=l?l.indexOf(b):-1;if(i>=0)l.splice(i,1)}}
function* gates(t){yield* quer(t);yield;let zahl=0;for(let b of t.hs){if(++zahl%30===0)yield;if(b.h<5&&b.area<700||b.h<2.5||b.s===6&&b.h<6&&b.area<700)continue
let near=new Set();for(let x=b.x0;x<b.x1+CELL;x+=CELL)for(let z=b.z0;z<b.z1+CELL;z+=CELL)for(let s of t.cells.get(cid(Math.min(x,b.x1),Math.min(z,b.z1)))||none)if((s.r.gang||s.r.kind===1||s.r.kind===2||s.r.kind===0&&s.r.w>3.3)&&!s.r.bridge)near.add(s)
for(let s of near)b.p.forEach((a,i)=>{let c=b.p[(i+1)%b.p.length];if(!crosses(a,c,[s.ax,s.az],[s.bx,s.bz]))return
let ex=c[0]-a[0],ez=c[1]-a[1],l=hyp(ex,ez),sx=s.bx-s.ax,sz=s.bz-s.az,k=ex*sz-ez*sx,u=((s.ax-a[0])*sz-(s.az-a[1])*sx)/k,slant=Math.max(.35,Math.abs(k)/(l*hyp(sx,sz))),w=(Math.min(s.r.w,7)/2+.7)/slant
b.gate??=[];if(!b.gate.length)gateCount++;b.gate.push({s,x:a[0]+ex*u,z:a[1]+ez*u,ux:ex/l,uz:ez/l,w})})
if(b.gate){b.lanes=[...new Set(b.gate.map(g=>g.s))];for(let g of [...b.lanes])for(let z of [0,1]){let x=z?g.bx:g.ax,y=z?g.bz:g.az;for(let q of t.cells.get(cid(x,y))||none)if(q.r.kind<3&&(q.ax===x&&q.az===y||q.bx===x&&q.bz===y)&&!b.lanes.includes(q))b.lanes.push(q)}}}}
/** Stellt sicher, dass Häuser und Wege rund um einen Punkt gelesen sind. */
function* prepS(t){if(t.ready)return;let i=t.k%TX,j=Math.floor(t.k/TX);for(let b=Math.max(0,j-1);b<=Math.min(TZ-1,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(TX-1,i+1);a++){let q=tiles[a+b*TX];if(!q.da)yield* lese(q)}t.ready=true}
export function prep(x,z){let t=tiles[tid(x,z)];if(t.ready)return;let i=t.k%TX,j=Math.floor(t.k/TX);for(let b=Math.max(0,j-1);b<=Math.min(TZ-1,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(TX-1,i+1);a++){let q=tiles[a+b*TX];if(!q.da)readHouses(q)}t.ready=true}
function polys(b,f){// f(art,punkte): 0 Wand, 1 Dach
let q=b.at;for(let k=0;k<2;k++){let n=HD[q++];for(let i=0;i<n;i++){let m=HD[q++],p=[];for(let j=0;j<m;j++,q+=3)p.push([HD[q]/20+b.ox,HD[q+2]/20-100,HD[q+1]/20+b.oz]);f(k,p)}}}
function newell(p){let a=0,b=0,c=0;for(let i=0;i<p.length;i++){let u=p[i],v=p[(i+1)%p.length];a+=(u[1]-v[1])*(u[2]+v[2]);b+=(u[2]-v[2])*(u[0]+v[0]);c+=(u[0]-v[0])*(u[1]+v[1])}let l=hyp(a,b,c)||1;return [a/l,b/l,c/l]}
function lane(b,x,z){let best=null,d=1e9;for(let s of b.lanes){let [n,t]=segDist(s,x,z);n-=s.r.w/2+.6;if(n<d){d=n;best={s,t}}}return best&&{...best,d}}
const contains=(b,x,z)=>{if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)return false;let c=false,p=b.p;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
export function roofY(b,x,z){
if(!b.roofs){b.roofs=[];polys(b,(k,p)=>{if(!k)return;let n=newell(p);if(n[1]<.08)return;let f={p:p.map(q=>[q[0],q[2]]),n,o:p[0],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};for(let q of p){f.x0=Math.min(f.x0,q[0]);f.x1=Math.max(f.x1,q[0]);f.z0=Math.min(f.z0,q[2]);f.z1=Math.max(f.z1,q[2])}b.roofs.push(f)})}
let y=-1e9;for(let f of b.roofs)if(contains(f,x,z))y=Math.max(y,f.o[1]-(f.n[0]*(x-f.o[0])+f.n[2]*(z-f.o[2]))/f.n[1]);return y>-1e8?Math.min(y,b.top):b.eave}
export function houseAt(x,z,y){prep(x,z);let best=null;for(let b of hash.get(cid(x,z))||none)if(contains(b,x,z)){if(b.gate&&(y===undefined||y<height(x,z)+GATE)&&lane(b,x,z).d<=.2)continue;if(!best||b.top>best.top)best=b}return best}
export const haeuserBei=(x,z)=>{prep(x,z);return hash.get(cid(x,z))||none},imHaus=(b,x,z)=>contains(b,x,z)
// Haustüren, Läden, Garagentore: siehe hausfront.js
export const {plan,waende,inWand,vorTuer,ladenTuer,raumTuer,HOCH}=hausfront({height,riverAt,deckAt,prep,polys,newell,contains,segDist,hof,haeuser:(x,z)=>hash.get(cid(x,z))||none,wege:(x,z)=>tiles[tid(x,z)].cells?.get(cid(x,z))||none,plaetze:(x,z)=>tiles[tid(x,z)].as.some(a=>a.k===1&&contains(a,x,z))})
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
if(anKante(o,r,y))hit=true
let ox=o.x,oz=o.z;o.x=clamp(o.x,MINX+25,MINX+WX-25);o.z=clamp(o.z,MINZ+25,MINZ+WZ-25)
return hit||ox!==o.x||oz!==o.z}
/** Freie Sicht zwischen zwei Punkten? Liefert den Anteil bis zum ersten Hindernis. */
export function ray(a,b,pad=0,step=1.5){
let l=hyp(b.x-a.x,b.y-a.y,b.z-a.z),n=Math.ceil(l/step),up=a.y>height(a.x,a.z)
for(let i=1;i<=n;i++){let t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t
if(y<height(x,z)+pad)return (i-1)/n
for(let s of decks.get(cid(x,z))||none){let y0=a.y+(b.y-a.y)*(i-1)/n,[d,k]=plattDist(s,x,z);if(d<=s.w){let q=s.ya+(s.yb-s.ya)*k;if((y0-q)*(y-q)<0||Math.abs(y-q+.4)<.4+pad*.5&&y0>q+.2!==y>q+.2)return (i-1)/n}}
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
if(fine){c.strokeStyle='#6f6e69';for(let r of rs)if(r.kind===3){path(c,r.pts);c.lineWidth=r.w+3;c.stroke()}}// Randstreifen der Autobahn
for(let r of rs)if(r.kind===1||r.kind===2){path(c,r.pts);c.strokeStyle='#8b8580';c.lineWidth=r.w+5;c.stroke();if(fine){c.strokeStyle='#aaa39a';c.lineWidth=r.w+4.6;c.stroke();c.strokeStyle='#d2cabc';c.lineWidth=r.w+.4;c.stroke()}}
yield;for(let q=0;q<4;q++)for(let r of rs){if(++zahl%60===0)yield;if((q===0?0:q)!==(r.kind===4?0:r.kind))continue
path(c,r.pts);c.strokeStyle=r.kind===4?'#8f877c':r.kind===0?r.w<2.5?'#a9987c':r.w>4.5?'#a89d8c':'#77726d':['','#55555a','#4c4c52','#47474e'][r.kind];c.lineWidth=r.w;c.stroke()}
yield;yield* markieren(c,rs,fine)}
// ---------- Fahrbahnmarkierung ----------
// Kreuzungen: Punkte mit mindestens drei Armen. g = halbe Breite der querenden Straße
function knoten(r){if(r.kn)return r.kn;let l=[0];for(let i=1;i<r.pts.length;i++)l[i]=l[i-1]+hyp(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]);let o=[];if(r.n)r.pts.forEach((p,i)=>{let J=nodeUse[r.n[i]],arme=0,g=0,k=0;if(J.length<2)return;for(let [q,j] of J){arme+=j&&j<q.pts.length-1?2:1;if(q!==r){g=Math.max(g,q.w/2);k=Math.max(k,q.kind)}}if(arme>2)o.push({i,s:l[i],g,k,x:p[0],z:p[1]})});o.l=l;return r.kn=o}
function stelleAuf(r,s){let l=knoten(r).l,i=1;while(i<l.length-1&&l[i]<s)i++;let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],d=l[i]-l[i-1]||1,t=(s-l[i-1])/d;return {x:ax+(bx-ax)*t,z:az+(bz-az)*t,ux:(bx-ax)/d,uz:(bz-az)/d,i}}
function stueck(r,a,b){let l=knoten(r).l,p=stelleAuf(r,a),q=stelleAuf(r,b),o=[[p.x,p.z]];for(let i=p.i;i<q.i;i++)if(l[i]>a+.05&&l[i]<b-.05)o.push(r.pts[i]);o.push([q.x,q.z]);return o}
function* markieren(c,rs,fine){let weiss='#ded9cb',zahl=0,quer=(p,a,b,w,dash)=>{c.lineWidth=w;c.setLineDash(dash||none);c.beginPath();c.moveTo(p.x-p.uz*a,p.z+p.ux*a);c.lineTo(p.x-p.uz*b,p.z+p.ux*b);c.stroke()}
if(fine){// Randlinien der Autobahn, aber nicht quer über Stadtstraßen
let andere=[];for(let r of rs)if(r.kind===2)for(let i=1;i<r.pts.length;i++)andere.push({ax:r.pts[i-1][0],az:r.pts[i-1][1],bx:r.pts[i][0],bz:r.pts[i][1],m:r.w/2+1.2})
let zuege=[];for(let r of rs)if(r.kind===3){let l=[],q=andere.length?resample(r.pts,3).map(p=>[p.x,p.z]):r.pts;if(andere.length)q.push(r.pts.at(-1));for(let p of q)if(andere.some(s=>segDist(s,p[0],p[1])[0]<s.m)){if(l.length>1)zuege.push([l,r.w]);l=[]}else l.push(p);if(l.length>1)zuege.push([l,r.w])}
c.lineCap='butt';c.strokeStyle=weiss;for(let [l,w] of zuege){path(c,l);c.lineWidth=w-.9;c.stroke()}c.strokeStyle='#47474e';for(let [l,w] of zuege){path(c,l);c.lineWidth=w-1.3;c.stroke()}yield}
c.lineCap='butt';c.strokeStyle=weiss
for(let r of rs)if(r.kind>0&&r.kind<4){if(++zahl%40===0)yield;let K=knoten(r),L=K.l.at(-1)
// Mittellinie: endet vor jeder Kreuzung
if(r.kind>1&&r.w>=6.4){c.lineWidth=fine?r.kind===3?.16:.14:.4;let von=0,bis=[...K.map(k=>[k.s-k.g-(r.kind===3?0:fine?6:1),k.s+k.g+(r.kind===3?0:fine?6:1)]),[L,L]];for(let [a,b] of bis){if(a-von>(fine?5:9)){path(c,stueck(r,von,a));let spur=r.w>=12.5?[-r.w/4,0,r.w/4]:[0];c.setLineDash(r.kind===3?[6,12]:[3,5]);if(spur.length>1&&fine){let q=stueck(r,von,a);for(let o of spur){c.beginPath();for(let i=0;i<q.length;i++){let u=q[Math.max(0,i-1)],v=q[Math.min(q.length-1,i+1)],l=hyp(v[0]-u[0],v[1]-u[1])||1;c.lineTo(q[i][0]-(v[1]-u[1])/l*o,q[i][1]+(v[0]-u[0])/l*o)}c.setLineDash(o||r.one?[3,5]:none);c.stroke()}}else c.stroke()}von=Math.max(von,b)}c.setLineDash(none)}
if(!fine||r.kind===3||r.w<4.4)continue
for(let n=0;n<K.length;n++){let k=K[n];if(k.k<2||k.k>2)continue
for(let dir of [1,-1]){// dir 1: Ankunft in Punktrichtung
let frei=dir>0?k.s-(n?K[n-1].s+K[n-1].g:0):(n<K.length-1?K[n+1].s-K[n+1].g:L)-k.s;if(frei<k.g+13)continue
let ein=!r.one||r.one===dir,p=d=>stelleAuf(r,k.s-dir*d),a=r.one?-r.w/2+.35:.12,b=r.w/2-.35
if(r.kind===1){if(ein)quer(p(k.g+.7),dir*a,dir*b,.25,[.5,.25]);continue}
let zebra=((k.x*3+k.z*5|0)%5+5)%5<2,w=r.w/2-.3
if(zebra)quer(p(k.g+3.6),-w,w,3,[.5,.5]);else for(let d of [2.2,5])quer(p(k.g+d),-w,w,.13,[.5,.25])
if(ein)quer(p(k.g+6.2),dir*a,dir*b,.45)}}}
c.setLineDash(none);c.lineCap='round'}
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
let rs=new Set(),as=new Set(),hs=[],ts=[];spread(x-768,z-768,x+768,z+768,t=>ts.push(t));for(let t of ts){if(!t.da)yield* lese(t);t.rs.forEach(r=>rs.add(r));t.as.forEach(a=>as.add(a));for(let b of t.hs)if(b.area>40)hs.push(b)}yield;yield* kartieren(c,rs,as,hs,1,K.rivers)}
export function localMap(x,z){let dx=x-lokal.x,dz=z-lokal.z,d=hyp(dx,dz);if(d<250)return lokal
if(!kommt||hyp(x-kommt.x,z-kommt.z)>700){let f=d<1200?200/d:0;kommt={x:x+dx*f,z:z+dz*f,c:kommt?.c||lokal.alt||leer()};kommt.g=umgebung(kommt)}// Mitte etwas voraus in Fahrtrichtung
let t=now(),e;do e=kommt.g.next();while(!e.done&&(!lokal.c||now()-t<1));if(e.done){kommt.alt=lokal.c;lokal=kommt;kommt=null}buche('Laden · Radarkarte',t);return lokal}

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
stamp(g,x,y,z,rot=0,s=1,sy=s,tint=null,sz=s,L=14){let p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color?.array,o=this.b.n,C=cos(rot),S=sin(rot);this.need(p.length/3,g.index.count);WS[0]=WS[1]=WS[2]=1
for(let k=0;k<p.length;k+=3){let a=p[k]*s,b=p[k+2]*sz;if(c){let e=tint&&c[k]>.9&&c[k+1]<.1?tint:null;WS[0]=e?e[0]:c[k];WS[1]=e?e[1]:c[k+1];WS[2]=e?e[2]:c[k+2]}NS[0]=n[k]*C+n[k+2]*S;NS[1]=n[k+1];NS[2]=n[k+2]*C-n[k]*S;this.v(x+a*C+b*S,y+p[k+1]*sy,z+b*C-a*S,NS,.1,.1,WS,L)}
let q=this.b,I=g.index.array;for(let k=0;k<I.length;k++)q.i[q.k++]=I[k]+o}
/** Legt alles in den gemeinsamen Speicher (Generator, liefert den Eintrag) */
*lege(bk){let b=this.b,o=null,p=b.p;if(b.k){let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let i=0,e=b.n*3;i<e;i+=3){let x=p[i],y=p[i+1],z=p[i+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
o=yield* bk.lege(b.n,b.k,(a,e,F,U,I)=>{let {p,q,u,c,l}=b;for(let i=a,f=0;i<e;i++,f+=8){let j=i*4,k=i*3,w=f*4+20;F[f]=p[k];F[f+1]=p[k+1];F[f+2]=p[k+2];F[f+3]=u[i*2];F[f+4]=u[i*2+1];I[w]=q[j];I[w+1]=q[j+1];I[w+2]=q[j+2];I[w+3]=0;U[w+4]=c[j];U[w+5]=c[j+1];U[w+6]=c[j+2];U[w+7]=255;U[w+8]=l[j];U[w+9]=U[w+10]=U[w+11]=0}},b.i,x0,y0,z0,x1,y1,z1)}
lager.push(b);this.b=null;return o}}
const WS=[1,1,1],NS=[0,0,0]
const norm3=(a,b,c)=>{let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],n=[y*w-z*v,z*u-x*w,x*v-y*u],l=hyp(...n)||1;return n.map(q=>q/l)}
const roofCols=[[.42,.2,.15],[.33,.19,.16],[.2,.21,.25],[.25,.25,.28],[.5,.26,.18]],tints=[[1,.97,.9],[.93,.82,.68],[.98,.9,.75],[.8,.86,.86],[1,.86,.76],[.88,.93,.82],[.96,.96,1]]
function clip(p,axis,val,more){let out=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],x=more?a[axis]-val:val-a[axis],y=more?b[axis]-val:val-b[axis];if(x>=0)out.push(a);if(x>=0!==y>=0){let t=x/(x-y);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out}
// Dreiecke eines ebenen Vielecks; konvexe Formen direkt als Fächer
function tris(p){let n=p.length,pos=0,neg=0;for(let i=0;i<n;i++){let a=p[i],b=p[(i+1)%n],c=p[(i+2)%n],k=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);k>1e-4?pos++:k<-1e-4&&neg++}
if(!pos||!neg){let o=[];for(let i=2;i<n;i++)o.push([0,i-1,i]);return o}
return T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[])}
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function raise(b,B){
let j=Math.abs(b.p[0][0]*13+b.p[0][1]*7|0),tint=b.s===1||b.s===2?[.82+j%5*.05,.82+j%5*.045,.82+j%5*.04]:tints[j%7],fl=b.h/Math.max(1,Math.round(b.h/3.3)),off=j%4/4,rc=b.s===2?roofCols[2]:roofCols[j%5],best=null,ba=6,pl=plan(b),nr=-1
let zeile=y=>{let f=(y-b.hi)/fl;f=(f-Math.floor(f))*fl;return f<=.6||f>=2.65?y:y-f+fl}// nächste Höhe, die kein Fenster durchschneidet
polys(b,(k,p)=>{nr++;let n=newell(p)
if(!k||n[1]<.08){if(Math.abs(n[1])>.5)return
let h=hyp(n[0],n[2])||1,ux=n[2]/h,uz=-n[0]/h,s0=1e9,s1=-1e9,y0=1e9;for(let q of p){let s=q[0]*ux+q[2]*uz;if(s<s0)s0=s;if(s>s1)s1=s;if(q[1]<y0)y0=q[1]}
let l=s1-s0;if(l<.05)return
let low=y0<pl.fuss+2,o=p[0],O=o[0]*ux+o[2]*uz,bx=o[0]+(s0-O)*ux,bz=o[2]+(s0-O)*uz
if(l>1.6){let x=bx+ux*l/2,z=bz+uz*l/2,d=.2/h;if(contains(b,x+n[0]*d,z+n[2]*d)&&!contains(b,x-n[0]*d,z-n[2]*d)){bx+=ux*l;bz+=uz*l;ux=-ux;uz=-uz;n=n.map(q=>-q)}}// Wand zeigte nach innen
let gu=1e9,go=-1e9;if(low)for(let i=0,m=Math.ceil(l/5);i<=m;i++){let y=height(bx+ux*l*i/m+n[0]*.2,bz+uz*l*i/m+n[2]*.2);if(y<gu)gu=y;if(y>go)go=y}
let P=p.map(q=>[(q[0]-bx)*ux+(q[2]-bz)*uz,low&&q[1]<y0+.06?Math.min(q[1],gu)-.8:q[1]]),list=[P]
if(b.gate&&low)for(let g of b.gate){let dx=g.x-bx,dz=g.z-bz,s=dx*ux+dz*uz;if(Math.abs(dx*uz-dz*ux)>.4||s<-g.w||s>l+g.w)continue;let a=s-g.w,e=s+g.w,y=height(g.x,g.z)+GATE
list=list.flatMap(q=>[clip(q,0,a,false),clip(q,0,e,true),clip(clip(clip(q,0,a,true),0,e,false),1,y,true)]).filter(q=>q.length>2)}
let win=Math.max(1,Math.round(l/2.5))/4/l,tor=pl.tore?pl.tore.get(nr):b.hi,plain=k===1||l<1.5||tor===undefined,si=(b.shop-1+(b.shop>15?0:0))%15
let unten=low?b.s===6?tor??-1e9:b.s===7?b.hi:b.hi+fl*Math.ceil((go-.55-b.hi)/fl):-1e9// darunter Sockel ohne Fenster
let emit=(q,art,w)=>{if(q.length<3)return;B.need(q.length,q.length*3);let i0=B.b.n// art 0 Fassade, 1 Laden, 2 glatte Wand, 3 Sockel
for(let [s,y] of q){let u,v,L=b.s;if(art===1){L=8+(si/3|0);u=((si%3)+clamp((s-w.a)/(w.e-w.a),.001,.999))/3;v=clamp((y-w.y)/3.5,.001,.999)}else if(plain||art){u=.012;v=L===6?.5:.005}else{u=off+s*win;v=b.s===7?(y-b.hi)/b.h*.98/3+1/3:b.s===6?clamp((y-tor)/Math.max(3,b.top-tor),0,1)/3:(y-b.hi)/fl/3}
B.v(bx+ux*s,y,bz+uz*s,n,u,v,art===1?[1,1,1]:art===3?[.6,.58,.55]:tint,L,art!==1&&y<gu+.4?.7:1)}
for(let [a,c,d] of tris(q))turn(q[a],q[c],q[d])>0?B.t(i0+a,i0+c,i0+d):B.t(i0+a,i0+d,i0+c)}
let stanz=(a,e,lo,hi,art,w)=>{list=list.flatMap(q=>{let m=clip(clip(q,0,a,true),0,e,false);emit(clip(clip(m,1,lo,true),1,hi,false),art,w);return [clip(q,0,a,false),clip(q,0,e,true),clip(m,1,lo,false),clip(m,1,hi,true)].filter(q=>q.length>2)})}
if(low&&!k){for(let w of pl.laeden)if(w.w===nr){stanz(w.a,w.e,w.y,w.y+3.5,1,w);stanz(w.a,w.e,-1e9,w.y,3);let y=zeile(w.y+3.5);if(y>w.y+3.5)stanz(w.a,w.e,w.y+3.5,y,2)}
let d=pl.tuer;if(d&&!d.laden&&d.w===nr)stanz(d.s-d.breit/2,d.s+d.breit/2,-1e9,zeile(d.y+HOCH-.15),2)
let w=pl.rolltor;if(w&&w.w===nr)stanz(w.s-2.75,w.s+2.75,-1e9,zeile(w.y+4.85),2)}
for(let q of list){if(low&&!plain&&unten>gu+(b.s===6?.1:.5)){emit(clip(q,1,unten,true),0);emit(clip(q,1,unten,false),3)}else emit(q,0)}
return}
let P=p.map(q=>[q[0],q[2]]),f=n[1]>.985,h=hyp(n[0],n[2])||1,ux=n[2]/h,uz=-n[0]/h,i0=B.b.n;B.need(p.length,p.length*3)
for(let q of p)B.v(q[0],q[1],q[2],n,f?q[0]/6:(q[0]*ux+q[2]*uz)/3,f?q[2]/6:q[1]/Math.max(.25,h)/3,f?[.4,.39,.4]:rc,f?14:13)
for(let [a,c,d] of tris(P))turn(P[a],P[c],P[d])<0?B.t(i0+a,i0+c,i0+d):B.t(i0+a,i0+d,i0+c)
if(!f&&n[1]<.95){let a=0;P.forEach((q,i)=>{let r=P[(i+1)%P.length];a+=q[0]*r[1]-r[0]*q[1]});a=Math.abs(a)/2;if(a>ba){ba=a;best=[P.reduce((s,q)=>s+q[0],0)/P.length,P.reduce((s,q)=>s+q[1],0)/P.length]}}})
if(best&&b.h>6&&b.s<7&&b.s!==6&&contains(b,...best)){let y=roofY(b,...best);B.stamp(cube,best[0],y+.5,best[1],j%3,.75,2.2,[.4,.2,.16])}
if(b.area>420&&b.s>=4&&b.s<6)for(let k=0;k<Math.min(5,b.area/400);k++){let x=b.x0+rnd()*(b.x1-b.x0),z=b.z0+rnd()*(b.z1-b.z0);if(contains(b,x,z))B.stamp(cube,x,roofY(b,x,z)+.7,z,0,1.6+rnd()*2.4,1.6,[.55,.57,.6])}}
let cube,rohr,stufe,haustuer,trees=[],lampG,lampGlow,carG,blob,moebel={}
function colored(g,col){g=g.index?g:(()=>{let i=[];for(let k=0;k<g.attributes.position.count;k++)i.push(k);g.setIndex(i);return g})();let a=[];for(let k=0;k<g.attributes.position.count;k++)a.push(...col);g.setAttribute('color',new T.Float32BufferAttribute(a,3));return g}
function template(fill){let g=group(scene);fill(g);bake(g);scene.remove(g);return g.children.map(o=>o.geometry)}
function templates(){
cube=colored(new T.BoxGeometry(),[1,0,0]);rohr=colored(new T.CylinderGeometry(1,1,1,12),[1,0,0])
let ohne=g=>{let n=g.attributes.normal,a=[...g.index.array],o=[];for(let i=0;i<a.length;i+=3)if(n.getZ(a[i])<.9&&n.getY(a[i])>-.9)o.push(a[i],a[i+1],a[i+2]);g.setIndex(o);return g}// Rück- und Unterseiten, die man nie sieht
stufe=ohne(cube.clone())
haustuer=template(g=>{let r=0xd8d0c0;for(let s of [-1,1])box(g,r,s*.61,1.31,-.05,.14,2.62,.12);box(g,r,0,2.6,-.06,1.42,.16,.16);box(g,r,0,2.1,-.04,1.1,.08,.1);let v=(c,x,y,z,w,h)=>{plane(g,c,x,y,z,w,h).rotation.y=PI};// flache Teile nur von vorn, das spart Dreiecke
v(0xff0000,0,1.03,-.06,1.08,2.06);v(0xffdc9a,0,2.33,-.05,1.08,.4);v(0xff0000,0,.5,-.075,.74,.62);v(0x26303a,0,1.42,-.07,.62,.86);for(let s of [-1,0,1])v(0xff0000,s*.33,1.42,-.08,.055,.92);v(0xc9b27a,.43,1.02,-.09,.05,.26);v(0x3a3d42,.61,1.35,-.115,.09,.16)})[0];ohne(haustuer)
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
/** Geparkten Wagen wegnehmen (klauen.js) */
export const parkWeg=o=>{let k=cid(o.x,o.z);parked.set(k,(parked.get(k)||[]).filter(q=>q!==o));wagenWeg(o.wa)}
let farMat
let bLand,bStadt,bWald,bLicht// gemeinsame Speicher, siehe becken.js
const LP=new Float32Array(4200),LN=new Float32Array(4200),LU=new Float32Array(2800),LI=[]
function terrain(t,fine){
let st=fine?1:4,q=SIZE/STEP/st,n=0,y0=1e9,y1=-1e9,i0=(t.x-MINX)/STEP,j0=(t.z-MINZ)/STEP,h=(i,j)=>D[clamp(i0+i,0,NX-1)+clamp(j0+j,0,NZ-1)*NX];LI.length=0
let add=(i,j,dy)=>{let x=t.x+i*st*STEP,y=h(i*st,j*st)-dy,z=t.z+j*st*STEP,a=h(i*st-1,j*st)-h(i*st+1,j*st),b=h(i*st,j*st-1)-h(i*st,j*st+1),l=Math.sqrt(a*a+144+b*b),k=n*3;LP[k]=x;LP[k+1]=y;LP[k+2]=z;LN[k]=a/l;LN[k+1]=12/l;LN[k+2]=b/l;LU[n*2]=(x-MINX)/WX;LU[n*2+1]=1-(z-MINZ)/WZ;if(y<y0)y0=y;if(y>y1)y1=y;return n++}
for(let j=0;j<=q;j++)for(let i=0;i<=q;i++){add(i,j,0);if(i<q&&j<q){let k=i+j*(q+1);LI.push(k,k+q+1,k+1,k+q+1,k+q+2,k+1)}}
for(let [f,r] of [[i=>[i,0],1],[i=>[i,q],0],[i=>[0,i],0],[i=>[q,i],1]])for(let i=0;i<q;i++){let [a,b]=f(i),[c,d]=f(i+1),A=a+b*(q+1),C=c+d*(q+1),E=add(a,b,5),F=add(c,d,5);r?LI.push(A,C,E,C,F,E):LI.push(A,E,C,C,E,F)}
let alt=t.grund;t.grund=bLand.jetzt(n,LI.length,(a,e,F,U,I,J)=>{for(let i=a,f=0;i<e;i++,f+=8){let k=i*3,w=f*2+10;F[f]=LP[k];F[f+1]=LP[k+1];F[f+2]=LP[k+2];F[f+3]=LU[i*2];F[f+4]=LU[i*2+1];J[w]=LN[k]*32767;J[w+1]=LN[k+1]*32767;J[w+2]=LN[k+2]*32767;J[w+3]=J[w+4]=J[w+5]=0}},LI,t.x,y0,t.z,t.x+SIZE,y1,t.z+SIZE)
t.lod=fine?2:1;flur(t);bLand.weg(alt)}
/** Kacheln mit eigener Bodentextur brauchen ein eigenes Netz, alle anderen kommen gemeinsam aus dem Speicher */
function flur(t){if(t.near){bLand.zeige(t.grund,false);t.land=bLand.netz(t.grund,t.near,t.land)}else{bLand.zeige(t.grund);if(t.land){bLand.netzWeg(t.land);t.land=null}}}
function* paint(t,R,sofort){
let s=R/SIZE,fine=R>300,hs=new Set(),ts=[],kreise=[];spread(t.x-20,t.z-20,t.x+SIZE+20,t.z+SIZE+20,q=>ts.push(q));for(let q of ts){if(!q.da)yield* lese(q);for(let b of q.hs)if(b.x1>t.x-8&&b.x0<t.x+SIZE+8&&b.z1>t.z-8&&b.z0<t.z+SIZE+8)hs.add(b)}
for(let i=0;i<(fine?160:60);i++)kreise.push(t.x+rnd()*SIZE,t.z+rnd()*SIZE,2+rnd()*12)
if(!sofort&&malwerkFrei()){malabbruch(t);let zahl=0;for(let r of t.rs)if(!r.kn){knoten(r);if(++zahl%20===0)yield}yield;malauftrag(t,R,SIZE,hs,kreise,knoten,bemalt,c=>hof.malen(c,t.x,t.z,SIZE,fine));return}
malabbruch(t);let e=malflaeche(R),c=e.getContext('2d',{willReadFrequently:true});c.setTransform(s,0,0,s,-t.x*s,-t.z*s);c.fillStyle='#74804f';c.fillRect(t.x,t.z,SIZE,SIZE)
for(let i=0;i*3<kreise.length;i++){c.fillStyle=['#5f704022','#8c8f5a22','#6d6a4a22'][i%3];c.beginPath();c.arc(kreise[i*3],kreise[i*3+1],kreise[i*3+2],0,TAU);c.fill()}
// Der Browser malt erst, wenn jemand Bildpunkte liest: darum nach jedem Abschnitt einen lesen, sonst kommt alles auf einmal
yield;for(let _ of malen(c,t.rs,t.as,hs,fine)){c.getImageData(0,0,1,1);yield}hof.malen(c,t.x,t.z,SIZE,fine);yield
// In Streifen zur Grafikkarte: ein Stück je Scheibe, sonst ruckelt es
let map=karteBauen(R),gl=renderer.getContext();t.halb=map
renderer.initTexture(map);let id=renderer.properties.get(map).__webglTexture,h=Math.max(64,R/16)
for(let y=0;y<R;y+=h){let d=c.getImageData(0,y,R,h).data;renderer.state.bindTexture(gl.TEXTURE_2D,id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texSubImage2D(gl.TEXTURE_2D,0,0,R-y-h,R,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer));yield}
renderer.state.bindTexture(gl.TEXTURE_2D,id);gl.generateMipmap(gl.TEXTURE_2D);renderer.state.unbindTexture();t.halb=null
bemalt(t,R,map);yield 1}
function bemalt(t,R,map){if(!t.grund){map.dispose();return}
map.repeat.set(WX/SIZE,WZ/SIZE);map.offset.set(-(t.x-MINX)/SIZE,-(WZ-(t.z-MINZ)-SIZE)/SIZE)
let alt=t.near;let m=bodenAlt.pop();if(m)m.map=map;else m=bodenStoff(mat(map),{stufe:view.stufe});t.near=m;m.userData.ziel=map;t.res=R;flur(t);if(alt)frei(alt)}
const malerText=()=>`const TAU=${TAU},hyp=Math.hypot,none=[],clamp=${clamp},path=${path},aCol=${JSON.stringify(aCol)};`+[segDist,resample,stelleAuf,stueck,markieren,malen].join('\n')
const flaechen={},malflaeche=R=>flaechen[R]??=Object.assign(document.createElement('canvas'),{width:R,height:R}),bodenAlt=[],frei=m=>{m.userData.ziel.dispose();m.map=m.userData.ziel=null;bodenAlt.push(m)}// Stoffe wiederverwenden, neue kosten Rechenzeit
const off=(p,o,y)=>[p.x-p.uz*o,p.y+y,p.z+p.ux*o]
// Belag wie die gemalten Straßen (lineare Farbwerte)
const belag=r=>r.kind===3?[.066,.066,.08]:r.kind===2?[.076,.076,.088]:r.kind===1?[.094,.094,.106]:r.w<2.5?[.4,.32,.21]:[.19,.175,.155]
function bridge(B,r){let l=r.line,w=r.half,rail=r.kind===5,c=rail?[.38,.34,.3]:belag(r),since=0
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
function hangplatte(B,r){let l=r.line,w=r.half,c=belag(r),a=0
for(let i=1;i<l.length;i++){let p=l[i-1],q=l[i],e=a+hyp(q.x-p.x,q.z-p.z),up=(o1,o2,y,col,L=14)=>B.quad(off(p,o2,y),off(q,o2,y),off(q,o1,y),off(p,o1,y),col,L,[o2/8,a/8,o2/8,e/8,o1/8,e/8,o1/8,a/8])
up(-w,w,0,c,15)
for(let s of [-1,1]){let T=p=>{let P=off(p,s*w,0);return Math.min(P[1]-.1,height(P[0],P[2])-.4)-p.y},t0=T(p),t1=T(q);B.both(off(p,s*w,t0),off(q,s*w,t1),off(q,s*w,.02),off(p,s*w,.02),[.55,.53,.5])
if(t0<-1.1&&t1<-1.1){let P=off(p,s*(w-.1),.35);B.both(off(p,s*(w-.1),.5),off(q,s*(w-.1),.5),off(q,s*(w-.1),.72),off(p,s*(w-.1),.72),[.66,.68,.69]);B.stamp(cube,P[0],P[1],P[2],0,.09,.7,[.5,.52,.53])}}
if(r.kind>=2&&r.w>=6.5&&i%2)up(-.08,.08,.02,[.93,.92,.86])
a=e}}
function stairs(B,r){let l=r.line,w=r.half,c=[.76,.72,.64],k=[.58,.54,.48]
for(let i=1;i<l.length;i++){let p=l[i-1],q=l[i],dy=q.y-p.y,n=clamp(Math.round(Math.abs(dy)/.17),1,14)
for(let e=0;e<n;e++){let A=e/n,E=(e+1)/n,y=p.y+dy*(dy>0?E:A),yb=y-Math.abs(dy)/n,a={x:p.x+(q.x-p.x)*A,z:p.z+(q.z-p.z)*A,ux:p.ux,uz:p.uz,y},b={x:p.x+(q.x-p.x)*E,z:p.z+(q.z-p.z)*E,ux:q.ux,uz:q.uz,y}
B.quad(off(a,w,0),off(b,w,0),off(b,-w,0),off(a,-w,0),c)
let f=dy>0?a:b,g=y-yb;if(g>.02)dy>0?B.quad(off(f,w,0),off(f,-w,0),off(f,-w,-g),off(f,w,-g),k):B.quad(off(f,-w,0),off(f,w,0),off(f,w,-g),off(f,-w,-g),k)
B.both(off(a,w,-1.1),off(b,w,-1.1),off(b,w,0),off(a,w,0),k);B.both(off(a,-w,-1.1),off(b,-w,-1.1),off(b,-w,0),off(a,-w,0),k)}
if(r.w>1.4){let o=w-.08;B.both(off(p,o,.92),off(q,o,.92),off(q,o,1),off(p,o,1),[.25,.28,.3]);if(i%2){let P=off(p,o,.5);B.stamp(cube,P[0],P[1],P[2],0,.05,1,[.25,.28,.3])}}}}
function* walls(t){yield* prepS(t);let g=t.walls={e:null},B=new Batch(),n=0;for(let b of t.hs){raise(b,B);if(++n%5===0)yield}for(let r of t.ds)if(r.bridge){bridge(B,r);yield}else if(r.platte){hangplatte(B,r);yield}g.e=yield* B.lege(bStadt);yield 1
let W=new Batch(),old=seed;seed=t.k*7919+13;wald(t,60,(x,z)=>{let k=rnd()<.2?3:rnd()*3|0,s=3.6+rnd()*3;if(baumFrei(x,z,s*2,s))W.stamp(blob[k],x,height(x,z)+(k===3?s*1.1:s*.75),z,rnd()*6,s,s*(.9+rnd()*.5),null,s,16)});seed=old;t.wood=yield* W.lege(bWald);if(t.props)bWald.zeige(t.wood,false)}
function wald(t,n,f){let fs=t.as.filter(a=>a.k===4);if(fs.length)for(let i=0;i<n;i++){let x=t.x+rnd()*SIZE,z=t.z+rnd()*SIZE;if(fs.some(a=>contains(a,x,z))&&!t.rs.some(r=>r.kind&&r.kind<4&&!r.bridge&&r.pts.some((p,i)=>i&&segDist({ax:r.pts[i-1][0],az:r.pts[i-1][1],bx:p[0],bz:p[1]},x,z)[0]<r.w/2+4)))f(x,z)}}
// Randsteine nur in der Nähe: flache Kante neben der Fahrbahn, abgesenkt (= weggelassen) an Kreuzungen, Einfahrten und Übergängen
function* randstein(B,t){let zahl=0,grau=[.63,.61,.57],frei=(x,z,r)=>{for(let s of t.cells.get(cid(x,z))||none)if(s.r!==r&&s.r.kind<5&&(s.r.kind||s.r.w>2.2)&&segDist(s,x,z)[0]<s.r.w/2+.45)return false;return true}
for(let r of t.rs){if(r.kind!==1&&r.kind!==2||r.bridge||r.w<4.4)continue;let K=knoten(r),l=K.l,h=r.w/2+.02
for(let i=1;i<r.pts.length;i++){let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],d=l[i]-l[i-1];if(d<.3||Math.max(ax,bx)<t.x-12||Math.min(ax,bx)>t.x+SIZE+12||Math.max(az,bz)<t.z-12||Math.min(az,bz)>t.z+SIZE+12)continue
if(++zahl%24===0)yield;let ux=(bx-ax)/d,uz=(bz-az)/d,n=Math.max(1,Math.round(d/3))
for(let s of [-1,1]){let P=null;for(let q=0;q<=n;q++){let e=d*q/n,x=ax+ux*e-uz*h*s,z=az+uz*e+ux*h*s,ok=x>=t.x&&x<t.x+SIZE&&z>=t.z&&z<t.z+SIZE&&frei(x,z,r)&&!hof.imHof(x,z,.2)&&!K.some(k=>k.k===2&&r.kind===2&&Math.abs(l[i-1]+e-k.s)<k.g+5.6),p=ok&&{x,z,y:level(r,x,z)}
if(p&&P){let o=.2*s,T=q=>[q.x,q.y+.085,q.z],U=q=>[q.x,q.y-.06,q.z],R=q=>[q.x-uz*o,q.y+.075,q.z+ux*o];if(s>0){B.quad(R(P),R(p),T(p),T(P),grau);B.quad(T(P),T(p),U(p),U(P),grau)}else{B.quad(T(P),T(p),R(p),R(P),grau);B.quad(U(P),U(p),T(p),T(P),grau)}}
P=p}}}}}
function* props(t){yield* prepS(t);
let B=new Batch(),G=new Batch(),local=seed,lat=[],baeume=new Pflanzung(),autos=new Parkplatz();seed=(t.x*73856093^t.z*19349663)>>>0
let free=(x,z,m)=>{let r=roadAt(x,z);return !(r&&r.d<m)&&!houseAt(x,z)&&!riverAt(x,z,14)},own=(x,z)=>x>=t.x&&x<t.x+SIZE&&z>=t.z&&z<t.z+SIZE
let plant=(x,z,k,s)=>vorTuer(x,z)||baumFrei(x,z,7*s,2*s)&&baeume.setze(k,x,height(x,z)-.1,z,rnd()*6,s,s*(.85+rnd()*.4))
for(let [x,z] of t.ts)if(!houseAt(x,z))plant(x,z,rnd()*4|0,1+rnd()*.7)
yield
let dicht=view.props>300?1:.5
wald(t,230*dicht,(x,z)=>{if(free(x,z,.8))plant(x,z,rnd()<.25?4:rnd()*4|0,1.2+rnd()*1.3)})
for(let a of t.as)if(a.k===2)for(let i=0;i<Math.min(24,(a.x1-a.x0)*(a.z1-a.z0)/500)*dicht;i++){let x=a.x0+rnd()*(a.x1-a.x0),z=a.z0+rnd()*(a.z1-a.z0);if(own(x,z)&&contains(a,x,z)&&free(x,z,1.6))plant(x,z,rnd()<.12?4:rnd()*4|0,.8+rnd()*.9)}
yield
let voll=t.as.some(a=>a.k===8||a.k===6)?14:34;for(let i=0;i<voll*dicht;i++){let x=t.x+rnd()*SIZE,z=t.z+rnd()*SIZE;if(free(x,z,3.2)&&!t.as.some(a=>(a.k===6||a.k===8||a.k===1||a.k===5)&&contains(a,x,z)))plant(x,z,rnd()*4|0,.55+rnd()*.6)}
yield
for(let [k,x,z,name] of t.ps){let m=moebel[k];if(!m)continue;let r=roadAt(x,z),a=rnd()*TAU;if(r){let s=r.s,dx=s.bx-s.ax,dz=s.bz-s.az,l=hyp(dx,dz)||1,e=(x-s.ax)*-dz+(z-s.az)*dx>0?1:-1;a=Math.atan2(-dx,-dz)+(e>0?-PI/2:PI/2);if(r.d<.6&&k!=='bench'){let o=r.r.w/2+1.1,q=segDist(s,x,z)[1];x=s.ax+dx*q-dz/l*e*o;z=s.az+dz*q+dx/l*e*o}}
if(!houseAt(x,z)&&!amSteg(x,z)&&!vorTuer(x,z,2))B.stamp(m,x,height(x,z),z,a)}
yield
for(let r of t.ds)if(r.kind===4){stairs(B,r);yield}
yield* randstein(B,t);yield
for(let r of t.rs){yield;if(r.kind!==1&&r.kind!==2||r.bridge)continue
let d=0;for(let i=1;i<r.pts.length;i++){let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],l=hyp(bx-ax,bz-az)||1,ux=(bx-ax)/l,uz=(bz-az)/l,rot=Math.atan2(-ux,-uz)
if(Math.max(ax,bx)>t.x-9&&Math.min(ax,bx)<t.x+SIZE+9&&Math.max(az,bz)>t.z-9&&Math.min(az,bz)<t.z+SIZE+9)
for(let q=7-d%7;q<l;q+=7){let s=Math.round((d+q)/7),x=ax+ux*q,z=az+uz*q,e=s%2?1:-1,o=r.w/2+1.1,px=x-uz*e*o,pz=z+ux*e*o;if(!own(px,pz))continue
let near=roadAt(px,pz);if(!near||near.r!==r||houseAt(px,pz)||deckAt(px,pz)>-1e8||amSteg(px,pz,1.2)||vorTuer(px,pz,1.3))continue
if(s%5===0){B.stamp(lampG,px,height(px,pz),pz,rot+(e>0?PI:0));G.stamp(lampGlow,px,height(px,pz),pz,rot+(e>0?PI:0));{let a=rot+(e>0?PI:0);lat.push(px+.85*cos(a),height(px,pz)+5.9,pz-.85*sin(a))}}
else if(s%5===2&&rnd()<.35)plant(px,pz,rnd()*4|0,.62+rnd()*.4)
else if(r.kind===1&&rnd()<.42&&q>6&&q<l-6){let w=r.w/2+.5;px=x-uz*e*w;pz=z+ux*e*w;let y=height(px,pz);if(houseAt(px-uz*e*1.1,pz+ux*e*1.1)||vorTuer(px,pz,2.4))continue;let wa
{let a=rot+(rnd()<.5?PI:0),s=sin(a),c=cos(a),v=height(px-s*1.36,pz-c*1.36),h=height(px+s*1.36,pz+c*1.36),re=height(px+c*.8,pz-s*.8),li=height(px-c*.8,pz+s*.8);wa=autos.setze(px,Math.max((v+h)/2,y-.05),pz,a,rnd(),Math.atan2(v-h,2.72),Math.atan2(re-li,1.6))}
let k=cid(px,pz),ob={x:px,z:pz,ux,uz,wa},a=parked.get(k);a?a.push(ob):parked.set(k,[ob]);t.obst.push([k,ob])}}
d+=l}}
for(let b of t.hs)eingang(B,b);yield
let g=t.gruppe=group(scene);g.visible=false;hof.bauen(t,SIZE,B,G,g,lat,autos,{cube,rohr});yield
seed=local;yield;t.teile=[];t.teile.push(yield* B.lege(bStadt));t.teile.push(yield* G.lege(bLicht));yield
lampenKachel(t.k,lat);t.baeume=baeume.bauen(g,t.x+SIZE/2,t.z+SIZE/2);t.autos=autos.bauen(g,t.x+SIZE/2,t.z+SIZE/2);g.visible=true;t.props=g;bWald.zeige(t.wood,false)}
// Haustür mit Rahmen, Oberlicht, Vordach und Stufen
const holz=[[.2,.27,.21],[.33,.17,.1],[.16,.2,.29],[.42,.13,.11],[.27,.2,.15],[.78,.76,.7],[.12,.13,.15]]
function eingang(B,b){let d=plan(b).tuer;if(!d||d.laden&&d.ab<.2)return
let j=Math.abs(b.p[0][0]*11+b.p[0][1]*5|0),rot=Math.atan2(-d.nx,-d.nz),bl=d.laden?1.3:1.5,n=clamp(Math.ceil(d.ab/.17),1,8),H=d.ab+.7,T_=.62
for(let i=0;i<n;i++){let t=(d.laden?.35:T_)+i*.27;B.stamp(stufe,d.x+d.nx*t/2,d.y-i*.17-H/2,d.z+d.nz*t/2,rot,bl,H,[.56,.54,.5],t)}
if(d.laden||b.raum)return
B.stamp(haustuer,d.x,d.y,d.z,rot,1,1,holz[j%7]);if(j%3)B.stamp(cube,d.x+d.nx*.45,d.y+2.78,d.z+d.nz*.45,rot,1.7,.09,j%2?[.3,.31,.33]:holz[j%7],.9)}
function drop(t){lampenKachel(t.k,null);rodung(t.baeume);raeumen(t.autos);t.baeume=t.autos=null;t.props=null;teileWeg(t);bWald.zeige(t.wood);for(let [k,o] of t.obst)parked.set(k,parked.get(k).filter(q=>q!==o));t.obst=[]}
function blank(t){malabbruch(t);if(!t.near)return;let m=t.near;t.near=null;t.res=0;flur(t);frei(m)}
const aktiv=new Set(),bahn=[];let lauf=null
const LAD=['Laden · Gelände','Laden · Häuser','Laden · Boden malen','Laden · Bäume und Autos']
// Was zu tun ist, wird nur alle paar Meter neu gesucht (alle Kacheln durchsehen und sortieren kostet), abgebaut wird Stück für Stück
let liste=[],stelle_=0,malen_=[],mst=0,abbau=[],sx=1e9,sz=0,sicht=0
const kachelweit=(t,x,z)=>hyp(Math.max(0,Math.abs(t.x+96-x)-96),Math.max(0,Math.abs(t.z+96-z)-96)),noetig=(k,t,w)=>k===0?t.lod<(w?2:1):k===1?!t.walls:k===2?t.malt!==w&&(t.res<w||w===256&&t.res>256):!t.props
function abbruch(){if(!lauf)return;lauf.g.return();lauf.t.halb?.dispose();lauf.t.halb=null;lauf=null}
function teileWeg(t){for(let o of t.teile||none)o?.bk.weg(o);t.teile=null
let g=t.gruppe;if(!g)return;t.gruppe=null;for(let o of g.children)if(o.userData.schild){o.geometry.dispose();o.material.map.dispose();o.material.dispose()}scene.remove(g)}
function suchen(x,z){sx=x;sz=z;liste=[];malen_=[];stelle_=mst=0;abbau=[]
for(let t of aktiv){let d=kachelweit(t,x,z);if(d>view.far+260)abbau.push(t,0);else{if(t.props&&d>view.props+140)abbau.push(t,1);if(t.near&&d>view.mid+260)abbau.push(t,2)}}
for(let o of bahn)o.g.visible=hyp(o.x-x,o.z-z)<Math.min(2600,view.far)
let R=Math.ceil(view.far/SIZE)+1,i0=Math.floor((x-MINX)/SIZE),j0=Math.floor((z-MINZ)/SIZE)
for(let j=Math.max(0,j0-R);j<=Math.min(TZ-1,j0+R);j++)for(let i=Math.max(0,i0-R);i<=Math.min(TX-1,i0+R);i++){let t=tiles[i+j*TX],d=kachelweit(t,x,z);if(d>view.far)continue
let fine=d<900,want=d<view.near?view.res:d<view.mid?256:0
if(t.lod<(fine?2:1))liste.push([d*.3-900,0,t,fine])
if(!t.walls)liste.push([d-250,1,t])
if(d<view.props&&!t.props)liste.push([d+30,3,t])
if(want!==t.malt&&(want>t.res||want===256&&t.res>256&&d>view.near+140))malen_.push([want>256?d:d*.7+200,2,t,want])}
liste.sort((a,b)=>a[0]-b[0]);malen_.sort((a,b)=>a[0]-b[0])}
const rest_=()=>liste.length-stelle_+malen_.length-mst+(lauf?1:0)+malwerkOffen()
function abbauen(t,k){if(k===1){if(t.props)drop(t);return}if(k===2){blank(t);return}
if(t.props)drop(t);teileWeg(t);if(t.walls){bStadt.weg(t.walls.e);bWald.weg(t.wood);t.walls=t.wood=null}blank(t);bLand.weg(t.grund);t.grund=null;t.lod=0;aktiv.delete(t)}
/** Lädt rund um einen Punkt nach. all = Umkreis sofort fertigstellen (nach Schnellreisen). Liefert die Zahl offener Aufträge. */
export function stream(x,z,all=0){
let t0=now(),art=view.near+view.mid*3+view.props*7+view.far*11+view.res*13,zeit=()=>now()-t0>(all?60:view.budget)
if(all||art!==sicht||hyp(x-sx,z-sz)>36){sicht=art;suchen(x,z);buche('Laden · suchen',t0)}
if(abbau.length){let t1=now();do{let k=abbau.pop(),t=abbau.pop();if(lauf?.t===t&&k===0)abbruch();abbauen(t,k)}while(abbau.length&&(all||now()-t1<.4));buche('Laden · abbauen',t1)}
malhochladen(all||view.budget>30?20:.8)
// Ein Auftrag läuft in Scheiben über mehrere Bilder; yield 1 = teurer Schritt, danach Pause bis zum nächsten Bild
let weiter=()=>{for(;;){let alt=seed,t1=now();seed=lauf.seed;let e=lauf.g.next();buche(LAD[lauf.art],t1);lauf.seed=seed;seed=alt;if(e.done){lauf=null;return true}if(!all&&(e.value&&view.budget<30||zeit()))return false}}
if(lauf&&!weiter())return rest_()
for(;;){let a=liste[stelle_],m=malen_[mst];if(m&&malwerkVoll()&&!(all&&kachelweit(m[2],x,z)<=all))m=null// der Maler hat genug zu tun, erst anderes
if(!a&&!m)break;let dran=!m||a&&a[0]<=m[0]?a:m,[p,k,t,w]=dran;if(all?kachelweit(t,x,z)>all&&zeit():zeit())break
dran===a?stelle_++:mst++;if(!noetig(k,t,w))continue
aktiv.add(t);if(k===0||!t.grund){let t1=now();terrain(t,k===0?w:k===2&&kachelweit(t,x,z)<900);buche(LAD[0],t1);if(k===0)continue}
lauf={t,seed,art:k,g:k===1?walls(t):k===2?paint(t,w,all&&kachelweit(t,x,z)<=all):props(t)};if(!weiter())break}
if(!lauf&&stelle_>=liste.length&&mst>=malen_.length)beckenVorrat()// alles da: Speicher für unterwegs bereitlegen
return rest_()}
// ---------- Schwebebahn ----------
export const rail=resample(K.rail,4),railLength=rail.at(-1).s
{let h=rail.map(p=>natural(p.x,p.z)+13.6);for(let n=0;n<60;n++)h=h.map((v,i)=>((h[i-1]??v)+v*2+(h[i+1]??v))/4);rail.forEach((p,i)=>p.y=h[i])}
// Unter Straßenbrücken taucht die Trasse sanft weg, damit das Gerüst darunter durchpasst
{let tief=rail.map(p=>{let m=0;for(let o=-6;o<=6;o+=1.5){let d=deckAt(p.x-p.uz*o,p.z+p.ux*o);if(d>p.y+.5)m=Math.max(m,p.y+3.7-d)}return m});tief.forEach((m,i)=>{if(m>0)for(let k=-30;k<=30;k++){let p=rail[i+k];if(p)p.ab=Math.max(p.ab||0,m*(.5+.5*cos(k/30*PI)))}});for(let p of rail)p.y-=p.ab||0}
export function onRail(s,side=0){s=clamp(s,0,railLength-.01);let i=Math.min(rail.length-2,s/4|0),t=s/4-i,a=rail[i],b=rail[i+1],ux=a.ux+(b.ux-a.ux)*t,uz=a.uz+(b.uz-a.uz)*t;return {x:a.x+(b.x-a.x)*t-uz*side,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t+ux*side,ux,uz}}
if(!K.stations.some(s=>/Hauptbahnhof/.test(s[0])))K.stations.push(['Hauptbahnhof',98,1343])
export const stations=K.stations.map(([name,x,z])=>{let best=rail.reduce((a,b)=>hyp(b.x-x,b.z-z)<hyp(a.x-x,a.z-z)?b:a),s=clamp(best.s,40,railLength-20),p=onRail(s),land=!riverAt(p.x,p.z,14);return {name,s,land,w:land?6.6:8}}).sort((a,b)=>a.s-b.s)
// Maße ab Schienenoberkante: Bahnsteig, Dach, tiefster Punkt des Wagens mit Luft; Bahnsteigkante ab Gleismitte
export const STEIG=-4.42,KANTE=3.4,RAUM=-5.25
const DACH=.05,LANG=17
/** Gleis je Fahrtrichtung: ±2 m, an den Enden führt eine Weiche hinüber. */
export function gleis(s,dir){let a=stations[0].s+9,b=stations.at(-1).s-9,t=dir>0?(s-a)/42:(b-s)/42;t=clamp(t,0,1);return dir*(t*t*(3-2*t)*4-2)}
const gl=new Map();rail.forEach((a,i)=>{let b=rail[i+1];if(b)put(gl,i,Math.min(a.x,b.x)-16,Math.min(a.z,b.z)-16,Math.max(a.x,b.x)+16,Math.max(a.z,b.z)+16)})
/** Nächster Punkt der Trasse: Strecke s, seitlicher Abstand o, Schienenhöhe y. */
export function amGleis(x,z,m=16){let best=null,d=m;for(let i of gl.get(cid(x,z))||none){let a=rail[i],b=rail[i+1],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,1),n=hyp(a.x+dx*t-x,a.z+dz*t-z);if(n<d){d=n;best={s:(i+t)*4,o:n*((z-a.z)*dx-(x-a.x)*dz<0?-1:1),y:a.y+(b.y-a.y)*t}}}return best}
const haltAn=(s,m)=>stations.find(h=>Math.abs(h.s-s)<m)
// Die echten Bahnhofsgebäude stecken in den Hausdaten: raus damit, wo unsere Haltestelle steht. Freie Strecke: nur kürzen.
const bahnWeg=new Set()
function* bahnfrei(t){let weg=new Set()
for(let b of t.hs){let nah=false;for(let x=b.x0;x<b.x1+CELL&&!nah;x+=CELL)for(let z=b.z0;z<b.z1+CELL;z+=CELL)if(gl.has(cid(Math.min(x,b.x1),Math.min(z,b.z1)))){nah=true;break}
if(!nah)continue;yield
let n=0,e=0,kern=false,cap=1e9,sieh=(x,z,innen)=>{if(innen)n++;let g=amGleis(x,z,10);if(!g)return;let w=Math.abs(g.o);if(innen&&w<9&&haltAn(g.s,19))e++;if(w<3.95&&roofY(b,x,z)-g.y>RAUM)haltAn(g.s,29)?kern=true:cap=Math.min(cap,g.y-5.7)}
let q=Math.max(.7,Math.sqrt(b.area)/16);for(let x=b.x0+q/2;x<b.x1;x+=q)for(let z=b.z0+q/2;z<b.z1;z+=q)if(contains(b,x,z))sieh(x,z,true)
b.p.forEach((a,i)=>{let c=b.p[(i+1)%b.p.length],l=Math.ceil(hyp(c[0]-a[0],c[1]-a[1])/.6);for(let k=0;k<l;k++)sieh(a[0]+(c[0]-a[0])*k/l,a[1]+(c[1]-a[1])*k/l)})
let h=haltAn((amGleis(b.cx,b.cz)||{s:-99}).s,24),teil=n?e/n:0
if(kern||teil>.45||h&&!h.land&&b.area<115&&teil>.1||cap<b.hi+4)weg.add(b)
else if(cap<1e8){let v=Math.round((cap+100)*20),q=b.at;for(let k=0;k<2;k++){let n=HD[q++];while(n--){let m=HD[q++];while(m--){if(HD[q+2]>v)HD[q+2]=v;q+=3}}}HD[b.id+5]=Math.min(HD[b.id+5],v);HD[b.id+6]=Math.min(HD[b.id+6],v);b.top=Math.min(b.top,cap);b.eave=Math.min(b.eave,cap);b.h=b.top-b.hi;b.roofs=null}}
if(!weg.size)return;t.hs=t.hs.filter(b=>!weg.has(b));for(let b of weg){bahnWeg.add(b.id);for(let x=b.x0-2;x<b.x1+2+CELL;x+=CELL)for(let z=b.z0-2;z<b.z1+2+CELL;z+=CELL){let l=hash.get(cid(Math.min(x,b.x1+2),Math.min(z,b.z1+2))),i=l?l.indexOf(b):-1;if(i>=0)l.splice(i,1)}}}
// Geländer, Stützenfüße: feste Kanten, an denen man nicht vorbeikommt
const kanten=new Map()
function kante(a,b,w,h,tief=.7){put(kanten,{ax:a.x,az:a.z,bx:b.x,bz:b.z,ya:a.y,yb:b.y,w,h,tief},Math.min(a.x,b.x)-2.5,Math.min(a.z,b.z)-2.5,Math.max(a.x,b.x)+2.5,Math.max(a.z,b.z)+2.5)}
function anKante(o,r,y){let hit=false;for(let k of kanten.get(cid(o.x,o.z))||none){let [d,t]=segDist(k,o.x,o.z),q=k.ya+(k.yb-k.ya)*t;if(d>=r+k.w||d<1e-5||y<q-k.tief||y>q+k.h)continue;let x=k.ax+(k.bx-k.ax)*t,z=k.az+(k.bz-k.az)*t,f=(r+k.w)/d;o.x=x+(o.x-x)*f;o.z=z+(o.z-z)*f;hit=true}return hit}
// Platten der Haltestellen enden gerade (e = Überstand), Straßenbrücken rund
function plattDist(s,x,z){let q=segDist(s,x,z);if(s.st){let dx=s.bx-s.ax,dz=s.bz-s.az,l=hyp(dx,dz)||1,u=((x-s.ax)*dx+(z-s.az)*dz)/l;if(u<-s.e||u>l+s.e)q[0]=99}return q}
const platte=(a,b,w,e=.12)=>put(decks,{st:1,r:null,e,ax:a.x,az:a.z,bx:b.x,bz:b.z,ya:a.y,yb:b.y,w},Math.min(a.x,b.x)-w-1,Math.min(a.z,b.z)-w-1,Math.max(a.x,b.x)+w+1,Math.max(a.z,b.z)+w+1)
/** Platz für einen Baum? Er darf weder in die Trasse noch in Bahnsteige und Treppen wachsen. */
export function baumFrei(x,z,h,r){let g=amGleis(x,z);if(!g)return true;let w=Math.abs(g.o)-r;if(w<4&&height(x,z)+h>g.y-5.6)return false;if(w<10&&haltAn(g.s,20+r))return false;return !amSteg(x,z,r)}
hof.fest(kante,platte)
const amSteg=(x,z,r=.6)=>(decks.get(cid(x,z))||none).some(s=>s.st&&segDist(s,x,z)[0]<s.w+r)
// ---- Planung: Treppen und Stützen suchen sich freien Platz ----
const mauer=(x,z,y)=>{for(let b of hash.get(cid(x,z))||none)if(contains(b,x,z)&&roofY(b,x,z)>y)return true;return false}
function luft(x,z,y){// ist hier Platz für einen Steg oder eine Stufe auf Höhe y?
let h=height(x,z);if(mauer(x,z,y-.8))return false
if(y-h<lichte){let r=roadAt(x,z,1);if(r&&!r.r.bridge&&r.d<(y-h<3?1.5:.3))return false}
let d=deckAt(x,z);return d<-1e8||y<d-3||y>d+4.8}
let lichte=4.8// Durchfahrtshöhe unter Stegen
function treppe(st,v,streng=true){lichte=streng?4.8:4;let list=[],best=null
// Notfall (nicht streng): feineres Raster, weiter weg
for(let ds of streng?[0,-5,5,-10,10,-15,15,-20,20,-25,25,-30,30,-36,36,-42,42]:Array.from({length:49},(_,i)=>(i%2?1:-1)*Math.ceil(i/2)*2.5))for(let k=0;k<(streng?13:26);k++)for(let e of [1,-1,0])if(e||k)list.push([Math.max(0,Math.abs(ds)-15)*1.3+Math.abs(ds)*.05+k*1.5+(e?0:1.5),ds,st.w+1.15+k*1.5,e])
list.sort((a,b)=>a[0]-b[0])
for(let [kost,ds,A,e] of list){if(best&&kost>=best.kost)break
if(st.s+ds<3||st.s+ds>railLength-3)continue
let c=onRail(st.s+ds),nx=-c.uz*v,nz=c.ux*v,dx=e?c.ux*e:nx,dz=e?c.uz*e:nz,y=c.y+STEIG,ok=true
let frei=(x,z,y,qx,qz)=>{for(let k of [-1.2,0,1.2]){let X=x+qx*k,Z=z+qz*k;if(!luft(X,Z,y))return false;let g=amGleis(X,Z);if(g&&Math.abs(g.o)<(haltAn(g.s,LANG+1.5)&&y>g.y-7.6?st.w+.02:y>g.y-7.6?4.3:0))return false}return true}
let weg=[]// vom Bahnsteig zum Treppenkopf: erst am Gleis entlang, dann nach außen
if(Math.abs(ds)>LANG){let q=Math.sign(ds);for(let s=LANG-1;s<Math.abs(ds);s+=3){let p=onRail(st.s+q*s,v*5.6);weg.push({x:p.x,z:p.z,y:p.y+STEIG});if(s>LANG&&!frei(p.x,p.z,p.y+STEIG,-p.uz,p.ux)){ok=false;break}}if(!ok)continue;weg.push({x:c.x+nx*5.6,z:c.z+nz*5.6,y})}
else weg.push({x:c.x+nx*(st.w-.6),z:c.z+nz*(st.w-.6),y})
for(let a=Math.max(st.w+1.3,6);a<A;a+=1.5)if(!frei(c.x+nx*a,c.z+nz*a,y,c.ux,c.uz)){ok=false;break}
if(!ok)continue
let x=c.x+nx*A,z=c.z+nz*A;weg.push({x,z,y});let auf=[{x,z,y}],n=0;x+=dx*.95;z+=dz*.95;auf.push({x,z,y})
for(;;){if(++n>95){ok=false;break}
if(n%19===0){auf.push({x,z,y});x+=dx*1.4;z+=dz*1.4;auf.push({x,z,y})}
x+=dx*.29;z+=dz*.29;y-=.172;let h=height(x,z);if(n%3===0&&!frei(x,z,y,-dz,dx)){ok=false;break}
if(y<=h+.12){auf.push({x,z,y:h+.02});break}}
if(!ok)continue
let q={x:x+dx*1.3,z:z+dz*1.3},o={...q}
if(riverAt(x,z,14.5)||riverAt(q.x,q.z,14.5)||deckAt(q.x,q.z)>-1e8||Math.abs(height(q.x,q.z)-height(x,z))>.7||collide(o,.55,height(q.x,q.z)))continue
let r=roadAt(q.x,q.z),d=r?Math.max(0,r.d):30;if(streng&&d>22)continue
if(r&&d>1){let t=segDist(r.s,q.x,q.z)[1],X=r.s.ax+(r.s.bx-r.s.ax)*t,Z=r.s.az+(r.s.bz-r.s.az)*t;for(let k=.1;k<1;k+=.1)if(mauer(q.x+(X-q.x)*k,q.z+(Z-q.z)*k,height(q.x,q.z)+1)){d+=25;break}}
kost+=d*.7;if(!best||kost<best.kost)best={kost,ds,e,A,weg,auf,fuss:{...q,y:height(q.x,q.z)}}}
return best}
function beinFrei(s,v,f){let p=onRail(s,v*f),t=onRail(s,v*5.2),h=height(p.x,p.z)
for(let a of [-1.25,0,1.25])for(let b of [-1.25,0,1.25]){let x=p.x+p.ux*a-p.uz*b,z=p.z+p.uz*a+p.ux*b;if(mauer(x,z,h-3)||deckAt(x,z)>-1e8||amSteg(x,z,.5))return false}
let r=roadAt(p.x,p.z,1);if(r&&!r.r.bridge&&r.d<1.65)return false
for(let k=0;k<1;k+=.08)for(let a of [-1,1]){let g=a*(1-k*.5),x=p.x+(t.x-p.x)*k+p.ux*g,z=p.z+(t.z-p.z)*k+p.uz*g,y=h+(t.y+1.8-h)*k;if(mauer(x,z,y-.5))return false;let d=deckAt(x,z);if(d>-1e8&&y>d-1.6&&y<d+5)return false;if(y-h<4.6){let r=roadAt(x,z,1);if(r&&!r.r.bridge&&r.d<.5)return false}
if((decks.get(cid(x,z))||none).some(q=>{if(!q.st)return false;let [e,t]=segDist(q,x,z);return e<q.w+.4&&Math.abs(q.ya+(q.yb-q.ya)*t-y)<2.6}))return false}
return true}
const WEITEN=[11.5,10.7,9.9,9.1,8.3,7.5,6.8,6.2,5.6,12.3,13.1,13.9,14.7,15.5,16.5,17.5,18.5,20]
const bein=(s,v)=>WEITEN.find(f=>beinFrei(s,v,f))||0
export const stuetzen=[]
export function bahnPlan(){
for(let s=0;s<railLength;s+=90){let p=onRail(s);prep(p.x,p.z)}
for(let st of stations){st.seiten=[-1,1].map(v=>{// Breite des Bahnsteigs je 2-m-Stück: Nachbarhäuser bleiben stehen, der Bahnsteig wird dort schmaler
let breit=[];for(let k=0;k<=LANG;k++){let s=st.s-LANG+k*2,w=st.w;for(let f=KANTE+1.6;f<=st.w+.7;f+=.25)for(let d of [-1,0,1]){let p=onRail(s+d,v*f);if(mauer(p.x,p.z,p.y-6)){w=Math.min(w,f-.7)}}breit.push(Math.max(KANTE+1.7,w))}
let t=treppe(st,v)||treppe(st,v,false),S={v,breit,treppe:t},q=(k,f)=>{let p=onRail(st.s-LANG+k*2,v*f);return {x:p.x,z:p.z,y:p.y+STEIG}}
for(let k=0;k<LANG;k++){let w=Math.min(breit[k],breit[k+1]),m=(w+KANTE)/2;platte(q(k,m),q(k+1,m),(w-KANTE)/2)
let s=st.s-LANG+k*2+1;if(!t||Math.abs(t.ds)>LANG||Math.abs(s-st.s-t.ds)>1.3)kante(q(k,w),q(k+1,w),.1,1.1)}
for(let k of [0,LANG])if(!t||Math.sign(t.ds)*LANG!==(k?LANG:-LANG)||Math.abs(t.ds)<=LANG)kante(q(k,KANTE+.2),q(k,breit[k]),.1,1.1)
if(t){for(let l of [t.weg,t.auf])for(let i=1;i<l.length;i++)platte(l[i-1],l[i],.95,l===t.weg&&i>1||l===t.weg&&Math.abs(t.ds)<=LANG?.95:.03)
for(let i=1;i<t.auf.length;i++){let a=t.auf[i-1],b=t.auf[i],l=hyp(b.x-a.x,b.z-a.z)||1,x=-(b.z-a.z)/l*1.1,z=(b.x-a.x)/l*1.1;if(i>1)for(let e of [-1,1])kante({x:a.x+x*e,z:a.z+z*e,y:a.y},{x:b.x+x*e,z:b.z+z*e,y:b.y},.05,1.1)}}
return S})}
let halt=[4,...stations.flatMap(s=>[s.s-19.5,s.s+19.5]),railLength-1]
for(let i=0;i+1<halt.length;i++){let a=halt[i],b=halt[i+1];if(b-a<30&&i%2)continue// Bahnhof: trägt auf eigenen Säulen
if(b-a<2)continue;let n=i%2?Math.ceil((b-a)/33):Math.max(1,Math.ceil((b-a)/32))
for(let k=i&&i%2===0?0:0;k<=n;k++){let s0=a+(b-a)*k/n;if(i%2&&k&&k<n)continue;if(stuetzen.some(p=>Math.abs(p.s-s0)<9))continue
let best=null;for(let d of [0,1.5,-1.5,3,-3,4.5,-4.5,6,-6,8,-8,10,-10,12,-12,14,-14]){let s=s0+d;if(s<1||s>railLength-.5||haltAn(s,18.5)||best&&best.kost<=Math.abs(d)*.35)continue
let l=bein(s,-1),r=bein(s,1),kost=Math.abs(d)*.35+[l,r].reduce((a,f)=>a+(f?Math.abs(f-11.5)*.5:30),0);if(!best||kost<best.kost)best={kost,s,f:[l,r]}}
if(best&&(best.f[0]||best.f[1]))stuetzen.push(best)}}
stuetzen.sort((a,b)=>a.s-b.s)
for(let {s,f} of stuetzen)[-1,1].forEach((v,i)=>{if(f[i]){let p=onRail(s,v*(f[i]-.3)),q=onRail(s,v*(f[i]+.3)),h=height(p.x,p.z);kante({x:p.x,z:p.z,y:h},{x:q.x,z:q.z,y:h},1.15,3,2)}})
for(let st of stations)for(let S of st.seiten){S.saeulen=[];for(let d of [-15,-9,-3,3,9,15]){// Säulen des Bahnsteigs
let k=Math.round((d+LANG)/2),w=S.breit[k];for(let f of [w-.5,w-1,w-1.5,w-2,w-2.6,w-3.2,w+1,w+2,w+3,w+4]){if(f<KANTE+.8||f>w&&S.treppe&&Math.abs(S.treppe.ds)<LANG+22&&f>w-.1&&amSteg(onRail(st.s+d,S.v*f).x,onRail(st.s+d,S.v*f).z,.5))continue
let p=onRail(st.s+d,S.v*f),h=height(p.x,p.z),r=roadAt(p.x,p.z,1),frei=!(r&&!r.r.bridge&&r.d<.8)&&deckAt(p.x,p.z)<-1e8;for(let a of [-.6,0,.6])for(let b of [-.6,0,.6])if(mauer(p.x+a,p.z+b,h-3))frei=false
if(frei&&S.treppe)for(let l of [S.treppe.weg,S.treppe.auf])for(let i=1;i<l.length;i++)if(segDist({ax:l[i-1].x,az:l[i-1].z,bx:l[i].x,bz:l[i].z},p.x,p.z)[0]<1.45)frei=false
if(frei){S.saeulen.push({d,f,w,h});kante({x:p.x-.05,z:p.z,y:h},{x:p.x+.05,z:p.z,y:h},.4,3,2);break}}}}}
/** Wo man aus der Bahn steigt: auf dem Bahnsteig, mit Blick zur Treppe. Ohne Treppe: nächster freier Weg. */
export function ausstieg(st,dir){let v=Math.sign(gleis(st.s,dir)),S=st.seiten?.find(q=>q.v===v),p=onRail(st.s+2.2,v*4.6);if(!S?.treppe){let q=onRail(st.s,v*9);return safe(q.x,q.z)}
let w=S.treppe.weg[0];return {x:p.x,z:p.z,y:p.y+STEIG,angle:Math.atan2(w.x-p.x,p.z-w.z)}}
/** Haltestelle in Reichweite: am Fuß einer Treppe oder rund um den Bahnsteig. v = Seite, auf der man steht. */
export function haltBei(x,z){let best=null,d=9;for(let st of stations)for(let S of st.seiten||none){let f=S.treppe?.fuss,n=f?hyp(f.x-x,f.z-z):99;if(n<d){d=n;best={st,v:S.v}}}
if(best)return best;for(let st of stations){let q=onRail(st.s);if(hyp(q.x-x,q.z-z)<34)return {st,v:(z-q.z)*q.ux-(x-q.x)*q.uz<0?-1:1}}return null}
const steel=0x6fa295,steel2=0x54857b,beton=0x9b958c
function streifen(g,col,A,B){// Band zwischen zwei Punktreihen [x,y,z]
let v=[],i=[];A.forEach((a,k)=>{v.push(...a,...B[k]);if(k){let q=k*2;i.push(q-2,q-1,q,q-1,q+1,q)}});let e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(v,3));e.setIndex(i);e.computeVertexNormals();return mesh(g,e,col,0,0,0)}
function brett(g,col,A,B,d){let t=l=>l.map(p=>[p[0],p[1]-d,p[2]]);streifen(g,col,A,B);streifen(g,col,t(B),t(A));streifen(g,col,B,t(B));streifen(g,col,t(A),A);for(let k of [0,A.length-1])streifen(g,col,[A[k],B[k]],[t(A)[k],t(B)[k]])}
let warm,schildM
function structure(){
warm=flat(0xffe2a6)
schildM=flat(0xffffff,texture(256,256,c=>{c.fillStyle='#0f4f8a';c.fillRect(0,0,256,256);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(12,12,232,232);c.fillStyle='#fff';c.textAlign='center';c.font='bold 40px sans-serif';c.fillText('SCHWEBE',128,196);c.fillText('BAHN',128,234);c.fillRect(48,44,160,10);for(let x of [84,172])c.fillRect(x-5,44,10,34);c.fillRect(44,76,168,62);c.fillStyle='#0f4f8a';for(let k=0;k<4;k++)c.fillRect(56+k*38,88,28,24)}))
let i=0
while(i<rail.length-1){let g=group(scene),end=Math.min(rail.length-1,i+32),mitte=rail[i];bahn.push({g,x:mitte.x,z:mitte.z})
let s0=i*4,s1=end*4;for(;i<end;i++){
for(let s of [-1,1]){let o=s*2,p=onRail(i*4,o),q=onRail(i*4+4,o),P=y=>[p.x,p.y+y,p.z],Q=y=>[q.x,q.y+y,q.z]
rod(g,steel,P(0),Q(0),.2,4);rod(g,steel2,P(1.5),Q(1.5),.15,4);rod(g,steel,i%2?P(0):P(1.5),i%2?Q(1.5):Q(0),.1,4);rod(g,0x3d4146,P(-.35),Q(-.35),.08,4)}
if(i%2===0){let p=onRail(i*4,-2),q=onRail(i*4,2);rod(g,steel2,[p.x,p.y+.1,p.z],[q.x,q.y+.1,q.z],.1,4)}
for(let e of [1,-1]){let a=gleis(i*4,e),b=gleis(i*4+4,e);if(a!==b){let p=onRail(i*4,a),q=onRail(i*4+4,b);rod(g,steel,[p.x,p.y,p.z],[q.x,q.y,q.z],.16,4);rod(g,0x3d4146,[p.x,p.y-.35,p.z],[q.x,q.y-.35,q.z],.08,4)}}}
for(let {s,f} of stuetzen)if(s>=s0&&s<s1){let a=onRail(s),l=onRail(s,f[0]?-5.4:-2.4),r=onRail(s,f[1]?5.4:2.4);rod(g,steel,[l.x,l.y+1.9,l.z],[r.x,r.y+1.9,r.z],.38,6)
for(let v of [-1,1]){let w=f[v<0?0:1];if(!w)continue;let t=onRail(s,v*5.2),p=onRail(s,v*w),y=Math.min(height(p.x,p.z),natural(p.x,p.z))
for(let k of [-1.6,1.6])rod(g,steel,[p.x+a.ux*k*.6,y-1,p.z+a.uz*k*.6],[t.x+a.ux*k*.3,t.y+1.8,t.z+a.uz*k*.3],.34,6,.7)
box(g,0x8a8178,p.x,y,p.z,2.3,1.5,2.3).rotation.y=Math.atan2(-a.uz,a.ux)}}
bake(g);g.children.forEach(o=>o.userData.city=true)}
for(let st of stations)haltestelle(st)}
function haltestelle(st){let c=onRail(st.s),g=group(scene);bahn.push({g,x:c.x,z:c.z})
let P=(d,f,y)=>{let p=onRail(st.s+d,f);return [p.x,p.y+y,p.z]},wink=d=>{let p=onRail(st.s+d);return Math.atan2(-p.uz,p.ux)},reihe=f=>Array.from({length:LANG+1},(_,k)=>f(k*2-LANG,k))
let kasten=(col,d,f,y,w,h,t)=>{let q=P(d,f,y),m=box(g,col,q[0],q[1],q[2],w,h,t);m.rotation.y=wink(d);return m}
let tafel=flat(0xffffff,texture(1024,128,x=>{x.fillStyle='#0f4f8a';x.fillRect(0,0,1024,128);x.fillStyle='#fff';x.fillRect(0,118,1024,4);x.textAlign='center';x.font='bold 84px sans-serif';x.fillText(st.name,512,94,980)}))
for(let S of st.seiten){let {v,breit,treppe:t}=S,y=STEIG,offen=d=>t&&Math.abs(t.ds)<=LANG&&Math.abs(d-t.ds)<1.3
brett(g,beton,reihe((d,k)=>P(d,v*KANTE,y)),reihe((d,k)=>P(d,v*breit[k],y)),.4)
streifen(g,0xf0ece0,reihe(d=>P(d,v*(KANTE+.02),y+.015)),reihe(d=>P(d,v*(KANTE+.14),y+.015)))
streifen(g,0xe8c23f,reihe(d=>P(d,v*(KANTE+.55),y+.015)),reihe(d=>P(d,v*(KANTE+.85),y+.015)))
brett(g,0x365d66,reihe(d=>P(d,v*2.9,DACH-.05)),reihe((d,k)=>P(d,v*(breit[k]+.6),DACH+.3)),.16)
streifen(g,warm,reihe(d=>P(d,v*4.9,DACH-.17)),reihe(d=>P(d,v*5.15,DACH-.15)))
for(let k=0;k<LANG;k++){let d=k*2-LANG,w=Math.min(breit[k],breit[k+1])
if(!offen(d+1)){let h=k%5===0?1:0;streifen(g,h?beton:0x9fc4cf,[P(d+.06,v*w,y+.15),P(d+1.94,v*w,y+.15)],[P(d+.06,v*w,y+(h?1:2.5)),P(d+1.94,v*w,y+(h?1:2.5))]);streifen(g,0x46666a,[P(d,v*(w-.04),y+1),P(d+2,v*(w-.04),y+1)],[P(d,v*(w-.04),y+1.08),P(d+2,v*(w-.04),y+1.08)])}
if(k%3===0||k===LANG-1)kasten(0x46666a,k===LANG-1?LANG-.1:d+.1,v*(w-.06),(y+DACH+.2)/2,.16,DACH+.2-y,.16)}
for(let e of [-1,1]){let k=e<0?0:LANG,w=breit[k];if(t&&Math.abs(t.ds)>LANG&&Math.sign(t.ds)===e)continue;for(let h of [.55,1.05])rod(g,0x46666a,P(e*LANG,v*(KANTE+.15),y+h),P(e*LANG,v*w,y+h),.035,4);rod(g,0x46666a,P(e*LANG,v*(KANTE+.15),y),P(e*LANG,v*(KANTE+.15),y+1.05),.04,4)}
for(let d of [-13,-3,3,13]){let p=P(d,v*2.9,DACH-.05),q=P(d,v*2,1.5);rod(g,steel,p,q,.07,4)}
for(let {d,f,w,h} of S.saeulen){let p=P(d,v*f,y-.35);box(g,0x8f887e,p[0],(p[1]+h-1)/2,p[2],.55,p[1]-h+1,.55).rotation.y=wink(d);if(f>w)rod(g,steel,P(d,v*f,y-.5),P(d,v*(KANTE+.6),y-.5),.2,5);else rod(g,steel,P(d,v*(KANTE+.4),y-.5),P(d,v*w,y-.5),.16,4)}
for(let d of [-9,9]){if(t&&Math.abs(d-t.ds)<2.5)continue;let k=Math.round((d+LANG)/2),w=Math.min(breit[k],breit[k-1]||99,breit[k+1]||99);if(w<KANTE+2.4)continue;kasten(0x8a5f38,d,v*(w-.5),y+.45,2,.07,.45);for(let e of [-.8,.8])kasten(0x3b4046,d+e,v*(w-.5),y+.22,.08,.42,.4)}
for(let [d,f,breite] of [[-6,-.24,8],[6,-.24,8],[0,.12,10]]){let k=Math.round((d+LANG)/2),w=Math.min(...breit.slice(Math.max(0,k-2),k+3)),p=P(d,v*(w+f),y+2.5+breite/16+.05),m=plane(g,tafel,p[0],p[1],p[2],breite,breite/8);m.rotation.y=wink(d)+((v>0)===(f>0)?0:PI)}
if(t)aufgang(g,st,S,t)}
for(let d of [-15,-5,5,15]){let l=P(d,-(st.w-.1),DACH+.2),r=P(d,st.w-.1,DACH+.2),a=P(d,-2.3,2.1),b=P(d,2.3,2.1);rod(g,steel,l,a,.13,5);rod(g,steel,a,b,.15,5);rod(g,steel,b,r,.13,5)}
bake(g);g.children.forEach(o=>o.userData.city=true)}
function aufgang(g,st,S,t){let grau=0xa39d92,gel=0x46666a,seit=(a,b)=>{let l=hyp(b.x-a.x,b.z-a.z)||1;return [-(b.z-a.z)/l,(b.x-a.x)/l]},at=(p,n,o,h)=>[p.x+n[0]*o,p.y+h,p.z+n[1]*o]
let gelaender=(a,b,na,nb,o)=>{for(let h of [.55,1.02])rod(g,gel,at(a,na,o,h),at(b,nb,o,h),.035,4);let l=hyp(b.x-a.x,b.z-a.z),k=Math.max(1,Math.round(l/2));for(let i=0;i<=k;i++){let q={x:a.x+(b.x-a.x)*i/k,z:a.z+(b.z-a.z)*i/k,y:a.y+(b.y-a.y)*i/k};rod(g,gel,at(q,na,o,-.1),at(q,na,o,1.02),.03,4)}}
let W=t.weg,A=t.auf,mast=(x,z,y)=>{let h=height(x,z),r=roadAt(x,z,1);if(y-h<1.5||r&&!r.r.bridge&&r.d<.6||deckAt(x,z)>-1e8||mauer(x,z,h-3))return;box(g,0x8f887e,x,(y+h-1)/2,z,.4,y-h+1,.4)}
for(let i=1;i<W.length;i++){let a=W[i-1],b=W[i],n=seit(a,b);brett(g,grau,[at(a,n,-.95,.01),at(b,n,-.95,.01)],[at(a,n,.95,.01),at(b,n,.95,.01)],.3);if(i<W.length-1&&i>1)for(let o of [-.9,.9])gelaender(a,b,n,n,o);if(i%4===3)mast(b.x,b.z,b.y-.3)}
// Podest am Treppenkopf: Platte, Geländer außen herum (nicht zum Steg, nicht zur Treppe)
let a=W.at(-2),b=W.at(-1),n=seit(a,b),l=hyp(b.x-a.x,b.z-a.z),u={x:(b.x-a.x)/l,z:(b.z-a.z)/l},rand=Math.min(l,Math.max(0,l-.95)),ecke=(q,o)=>({x:b.x+u.x*q+n[0]*o,z:b.z+u.z*q+n[1]*o,y:b.y}),zieh=(p,q)=>gelaender(p,q,[0,0],[0,0],0)
brett(g,grau,[at(ecke(-.95,0),n,-.95,0),at(ecke(.95,0),n,-.95,0)],[at(ecke(-.95,0),n,.95,0),at(ecke(.95,0),n,.95,0)],.3);mast(b.x,b.z,b.y-.3)
let v={x:A[1].x-A[0].x,z:A[1].z-A[0].z},quer=v.x*n[0]+v.z*n[1];if(Math.abs(quer)>.5){zieh(ecke(.9,-.9),ecke(.9,.9));let o=quer>0?-.9:.9;zieh(ecke(-.95,o),ecke(.9,o));if(rand>1.2)for(let o of [-.9,.9])zieh(ecke(-l+(Math.abs(t.ds)>LANG?.95:.7),o),ecke(-.95,o))}else for(let o of [-.9,.9])zieh(ecke(-l+(Math.abs(t.ds)>LANG?.95:.7),o),ecke(.95,o))
for(let i=2;i<A.length;i++){let a=A[i-1],b=A[i],n=seit(a,b),dy=a.y-b.y,k=Math.max(1,Math.round(dy/.172)),oben=[],unten=[]
if(dy<.05)brett(g,grau,[at(a,n,-.95,0),at(b,n,-.95,0)],[at(a,n,.95,0),at(b,n,.95,0)],.25),mast(a.x,a.z,a.y-.25)
else{for(let e=0;e<k;e++){let y=a.y-dy*(e+1)/k+.02,p={x:a.x+(b.x-a.x)*e/k,z:a.z+(b.z-a.z)*e/k,y},q={x:a.x+(b.x-a.x)*(e+1)/k,z:a.z+(b.z-a.z)*(e+1)/k,y};for(let [l,r] of [[oben,unten]]){l.push(at(p,n,-.95,dy/k),at(p,n,-.95,0));r.push(at(p,n,.95,dy/k),at(p,n,.95,0));if(e===k-1){l.push(at(q,n,-.95,0));r.push(at(q,n,.95,0))}}}
let flach=streifen(g,0xb7b1a5,oben,unten);flach.geometry=flach.geometry.toNonIndexed();flach.geometry.computeVertexNormals()
for(let o of [-.97,.97])streifen(g,0x7d8a86,[at(a,n,o,.1),at(b,n,o,.1)],[at(a,n,o,-.4),at(b,n,o,-.4)]);streifen(g,0x8d877b,[at(a,n,-.95,-.35),at(b,n,-.95,-.35)],[at(a,n,.95,-.35),at(b,n,.95,-.35)])}
for(let o of [-.95,.95])gelaender(a,b,n,n,o)}
// Schild und Licht am Fuß
let f=A.at(-1),e=A.at(-2),m=seit(e,f),s=at(f,m,1.35,0),dreh=Math.atan2(f.x-e.x,f.z-e.z);cyl(g,0x46666a,s[0],s[1]+1.5,s[2],.05,3,6);for(let r of [0,PI]){let q=plane(g,schildM,s[0]+sin(dreh+r)*.06,s[1]+2.9,s[2]+cos(dreh+r)*.06,.95,.95);q.rotation.y=dreh+r}
box(g,warm,s[0],s[1]+3.45,s[2],.7,.08,.3);let p=at(b,[0,0],0,2.5);rod(g,gel,at(b,n,quer>0?-.95:.95,0),at(b,n,quer>0?-.95:.95,2.5),.04,4);let q=at(b,n,quer>0?-.75:.75,2.5);box(g,warm,q[0],q[1],q[2],.5,.08,.25)}
let wagon
export function createTrain(label='WSW'){
if(!wagon){wagon=group(scene);let m=wagon
box(m,0x2a9fd0,0,-2.9,0,7.6,2.5,2.2);box(m,0x1d6f9e,0,-4.16,0,7.3,.25,2.1);box(m,0x1b2b3d,0,-2.55,0,7.64,1.3,2.24);box(m,0xe9eef0,0,-1.62,0,7.5,.22,2.2)
for(let s of [-1,1]){box(m,flat(0xffe7b8),0,-1.98,s*1.13,7,.09,.02);for(let x of [-2.2,2.2]){box(m,0xdfe8ec,x,-3,s*1.13,1.3,2.15,.03);box(m,0x26394c,x,-2.75,s*1.15,1,1.4,.03)}
box(m,0x2f3339,s*2.4,-.9,0,.5,1.4,.35);cyl(m,0x222,s*2.4,-.22,0,.34,.2,12).rotation.x=PI/2}
bake(m);scene.remove(m)}
let g=group(scene),parts=[-8,0,8].map(o=>{let w=wagon.clone();g.add(w);return {w,o}})
for(let e of [-1,1]){let p=parts[e<0?0:2].w,f=group(p,e*3.83,0,0);box(f,0x14202c,0,-2.5,0,.08,1.3,1.9);for(let s of [-1,1])box(f,flat(e>0?0xfff2cc:0xff4a3a),e*.03,-3.75,s*.75,.06,.2,.4);bake(f)}
return {g,place(s,side,dir){for(let {w,o} of parts){let p=onRail(s+o*dir,gleis(s+o*dir,dir));w.position.set(p.x,p.y-.35,p.z);w.rotation.y=Math.atan2(-p.uz*dir,p.ux*dir)}}}}
let waterMat
function water(){
let v=[],n=[],u=[],idx=[]
river.forEach((p,i)=>{for(let s of [-1,1]){v.push(p.x-p.uz*13.5*s,p.y,p.z+p.ux*13.5*s);n.push(0,1,0);u.push(s*.5+.5,p.s/26)}if(i&&!p.first){let k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}})
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx)
waterMat=wasserStoff();let m=mesh(scene,g,waterMat,0,0,0);m.castShadow=false;m.userData.city=true}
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
function footprints(c,min){let n=0;c.beginPath();for(let t of tiles){let o=hidx[t.k],end=hidx[t.k+1],ox=t.x-1000,oz=t.z-1000;while(o<end){let m=HD[o+7];if(!bahnWeg.has(o)&&m*0+Math.abs(HD[o+8]-HD[o+12])+Math.abs(HD[o+9]-HD[o+13])>min){c.moveTo(HD[o+8]/20+ox,HD[o+9]/20+oz);for(let i=1;i<m;i++)c.lineTo(HD[o+8+i*2]/20+ox,HD[o+9+i*2]/20+oz);c.closePath();if(++n%400===0){c.fill();c.beginPath()}}o+=HD[o]}}c.fill()}
export async function build(progress,x=0,z=0){
progress(.05,'Farben mischen');await breathe();city=await stadtStoff({licht,stufe:view.stufe});templates();bStadt=new Becken(city,{schatten:true});bWald=new Becken(city);bLicht=new Becken(lampen,{empfang:false})
progress(.12,'Karte zeichnen');await breathe();malwerkStart(malerText());bahnPlan()
let as=new Set();for(let t of tiles)for(let a of t.as)as.add(a);as=[...as].sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))
let ganz=draw=>texture(WX*mapScale,WZ*mapScale,c=>{c.scale(mapScale,mapScale);c.translate(-MINX,-MINZ);draw(c)})
farMap=ganz(c=>{c.fillStyle='#74804f';c.fillRect(MINX,MINZ,WX,WZ);paintGround(c,roads,as,[],false);c.fillStyle='#6a6058';footprints(c,0)});farMap.anisotropy=4;farMat=ruhig(mat(farMap));bLand=new Becken(farMat,{land:true})
await breathe();mapCanvas=ganz(c=>{c.fillStyle='#28352f';c.fillRect(MINX,MINZ,WX,WZ);drawMap(c,roads,as,[],5,K.rivers);c.fillStyle='#56596b88';footprints(c,120)}).image
progress(.3,'Schwebebahn aufhängen');await breathe();structure();water();fernsicht();muengsten()
let first=0;for(;;){let b=view.budget;view.budget=40;let n=stream(x,z);view.budget=b;first=Math.max(first,n);if(!n)break;progress(.4+.58*(1-n/first),'Häuser bauen');await breathe()}}
export function animateWater(){}
export const label=K.names
export const stand=K.stand
export const stats=()=>({aktiv:aktiv.size,haeuser:count})
/** Alle Häuser im Umkreis (Developer-Modus) */
export function haeuserNah(x,z,r){let l=new Set();prep(x,z);for(let a=x-r;a<=x+r;a+=CELL)for(let b=z-r;b<=z+r;b+=CELL){prep(a,b);for(let h of hash.get(cid(a,b))||none)l.add(h)}return l}
export const werkbank={tiles,hash,readHouses,polys,newell,contains,segDist,cid,lane,raise,Batch,templates}// nur für werk/test_haeuser.js
