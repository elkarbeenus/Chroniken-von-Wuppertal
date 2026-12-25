// Prüft alle Häuser. TEIL/VON wird von test_haeuser.sh gesetzt
const TEIL=globalThis.TEIL_??0,VON=globalThis.VON_??1
const W=await import('./tal.js'),{tiles,readHouses,polys,newell,contains,lane}=W.werkbank,H=Math.hypot
const TX=Math.max(...tiles.map(t=>t.k%1e9&&Math.round((t.x-W.MINX)/W.SIZE)))+1,TZ=tiles.length/TX
const z={haeuser:0,schwebend:0,versunken:0,fahrbahn:0,doppelt:0,winzig:0,ohneDach:0,waende:0,verkehrt:0},bsp={}
const merk=(k,b,x='')=>{z[k]=(z[k]||0)+1;if((bsp[k]??=[]).length<6&&Math.random()<.15)bsp[k].push([b.cx|0,b.cz|0,x])}
const j0=Math.floor(TZ*TEIL/VON),j1=Math.floor(TZ*(TEIL+1)/VON),t0=performance.now()
for(let j=j0;j<j1;j++){for(let i=0;i<TX;i++){let t=tiles[i+j*TX];W.prep(t.x+96,t.z+96)
for(let b of t.hs){z.haeuser++
if(b.area<3)merk('winzig',b,[b.area.toFixed(1),b.h.toFixed(1)])
let gmin=1e9,gmax=-1e9;b.p.forEach((a,i)=>{let c=b.p[(i+1)%b.p.length];for(let k=0;k<3;k++){let h=W.height(a[0]+(c[0]-a[0])*k/3,a[1]+(c[1]-a[1])*k/3);gmin=Math.min(gmin,h);gmax=Math.max(gmax,h)}})
if(gmin<b.lo-1.4&&!W.plan)merk('schwebend',b,(b.lo-1.4-gmin).toFixed(1))
let mi=0;for(let [x,y] of b.p)mi+=W.height(x,y)/b.p.length;if(b.top-mi<1.2)merk('versunken',b,(b.top-mi).toFixed(1))
;(z.hi??=[0,0,0]);z.hi[0]+=b.hi-gmax;z.hi[1]+=b.lo-gmin;if(Math.abs(b.hi-gmax)>1.5)z.hi[2]++
let near=new Set();for(let x=b.x0;x<b.x1+24;x+=24)for(let y=b.z0;y<b.z1+24;y+=24)for(let s of t.cells.get(W.werkbank.cid(Math.min(x,b.x1),Math.min(y,b.z1)))||[])if(s.r.kind>0&&s.r.kind<4&&!s.r.bridge&&!s.r.gang)near.add(s)
let auf=0;for(let s of near){let l=H(s.bx-s.ax,s.bz-s.az);for(let d=0;d<=l;d+=1.5){let x=s.ax+(s.bx-s.ax)*d/l,y=s.az+(s.bz-s.az)*d/l;if(contains(b,x,y)&&!(b.gate&&lane(b,x,y).d<=.2)){auf=1;break}}if(auf)break}
if(auf)merk('fahrbahn',b,[b.area|0,b.h.toFixed(1)])
for(let q of W.werkbank.hash.get(W.werkbank.cid(b.cx,b.cz))||[])if(q!==b&&q.id<b.id&&Math.abs(q.x0-b.x0)+Math.abs(q.x1-b.x1)+Math.abs(q.z0-b.z0)+Math.abs(q.z1-b.z1)<1.2){merk('doppelt',b);break}
let dach=0,wi=-1;polys(b,(k,p)=>{wi++;let n=newell(p);if(k&&n[1]>=.08)dach++;if(k||Math.abs(n[1])>.5)return;z.waende++
let a=0,mx=0,mz=0,s0=1e9,s1=-1e9,h=H(n[0],n[2]);for(let q of p){let s=(q[0]*n[2]-q[2]*n[0])/h;if(s<s0){s0=s;var A=q}if(s>s1){s1=s;var B=q}}if(s1-s0<1)return
mx=(A[0]+B[0])/2;mz=(A[2]+B[2])/2;if(!W.plan&&contains(b,mx+n[0]*.15,mz+n[2]*.15)&&!contains(b,mx-n[0]*.15,mz-n[2]*.15))merk('verkehrt',b)
if(!b.shop||s1-s0<3.2||Math.min(...p.map(q=>q[1]))>b.lo+2)return
z.ladenwaende=(z.ladenwaende||0)+1;let pl=W.plan?.(b),wa=pl&&pl.laeden.find(l=>l.w===wi)
if(pl&&!wa)return;z.ladenSichtbar=(z.ladenSichtbar||0)+1
let frei=1;for(let d of [.5,1.2,2])if(W.houseAt(mx+n[0]*d,mz+n[2]*d))frei=0
if(!frei)merk('ladenVorWand',b)
let r=W.roadAt(mx+n[0]*2,mz+n[2]*2);if(!r||r.d>18)merk('ladenOhneStrasse',b)
let us=wa?pl.laeden.filter(l=>l.w===wi):[...Array(Math.max(1,Math.round((s1-s0)/6)))].map((_,i,a)=>{let s=(i+5.18/6)/a.length;return {x:A[0]+(B[0]-A[0])*s,z:A[2]+(B[2]-A[2])*s,y:b.hi}})
for(let u of us){z.ladentueren=(z.ladentueren||0)+1;let g=W.height(u.x+n[0]*.5,u.z+n[2]*.5);if(u.y-g>.6)merk('ladenTuerZuHoch',b,(u.y-g).toFixed(1));if(g-u.y>.3)merk('ladenTuerImHang',b,(g-u.y).toFixed(1));if(W.riverAt(u.x+n[0],u.z+n[2],10))merk('ladenAmWasser',b)}})
if(!dach)merk('ohneDach',b,b.area|0)
if(W.plan){let pl=W.plan(b);{globalThis.BA??=(W.werkbank.templates(),1);let B=new W.werkbank.Batch();W.werkbank.raise(b,B);let q=B.b,m=1e9;for(let i=0;i<q.n;i++)m=Math.min(m,q.p[i*3+1]);z.ecken=(z.ecken||0)+q.n;if(q.n&&m>gmin-.1&&!b.gate){// steht es auf oder zwischen anderen Häusern?
let o=0;for(let a of b.p)if(W.werkbank.hash.get(W.werkbank.cid(...a))?.some(h=>h!==b&&h.x0<=a[0]+.5&&h.x1>=a[0]-.5&&h.z0<=a[1]+.5&&h.z1>=a[1]-.5&&h.top>m-1))o++;merk(o>b.p.length*.3?'aufgesetzt':'schwebend',b,[(m-gmin).toFixed(1),o+'/'+b.p.length,b.area|0])}
let bad=0;for(let i=0;i<q.k;i+=3){let [a,c,d]=[0,1,2].map(j=>[0,1,2].map(e=>q.p[q.i[i+j]*3+e])),n=newell([a,c,d]);if(Math.abs(n[1])>.1||H(d[0]-c[0],d[2]-c[2])+H(a[0]-c[0],a[2]-c[2])<2)continue;let x=(a[0]+c[0]+d[0])/3,y=(a[2]+c[2]+d[2])/3;if(contains(b,x+n[0]*.15,y+n[2]*.15)&&!contains(b,x-n[0]*.15,y-n[2]*.15))bad=1}if(bad)merk('verkehrt',b)
if([...q.p.subarray(0,q.n*3)].some(v=>v!==v))merk('kaputt',b);q.n=q.k=0;globalThis.lagerB=B}if(b.shop)z[pl.laeden.length?'ladenHaus':'ladenHausOhne']=(z[pl.laeden.length?'ladenHaus':'ladenHausOhne']||0)+1;if(b.area>=35&&b.h>4.5&&b.s!==6&&!pl.laeden.length){z.wohn=(z.wohn||0)+1;let d=pl.tuer;if(!d)merk('ohneHaustuer',b,b.area|0);else{z.haustuer=(z.haustuer||0)+1
let x=d.x+d.nx,y=d.z+d.nz,g=W.height(d.x+d.nx*.5,d.z+d.nz*.5);if(W.houseAt(x,y)||W.houseAt(d.x+d.nx*2,d.z+d.nz*2))merk('tuerVorWand',b);if(d.y-g>1.3)merk('tuerZuHoch',b,(d.y-g).toFixed(1));if(g-d.y>.25)merk('tuerImHang',b,(g-d.y).toFixed(1));if(W.riverAt(x,y,10))merk('tuerAmWasser',b);let r=W.roadAt(x,y);if(!r||r.d>40)merk('tuerOhneStrasse',b)}}}
}}if(j%4===0)await new Promise(r=>setTimeout(r))}
z.hi=z.hi?.map((v,i)=>i<2?+(v/z.haeuser).toFixed(2):v)
await sag('ERG '+JSON.stringify(z));await sag('BSP '+JSON.stringify(bsp));await sag((performance.now()-t0|0)+' ms')
