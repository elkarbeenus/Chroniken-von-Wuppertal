// Straßenprüfung: python3 werk/pruef.py werk/test_strassen.js --sek 90
// Fährt rechnerisch alle Straßen ab (0,5/2 m) und zählt Fehlerstellen. globalThis.TEIL='hindernis' prüft Häuser im Weg (langsamer).
let t0=performance.now();const W=await import('./tal.js');await sag('Ladezeit tal.js '+(performance.now()-t0|0)+' ms');
const hyp=Math.hypot,F={},ort=(k,r,x,z,v)=>{let f=F[k]??={n:0,arten:{},l:[]};f.n++;let a=r.kind+(r.bridge?'B':'');f.arten[a]=(f.arten[a]||0)+1;f.l.push([+(+v).toFixed(2),r.id,r.name,r.kind+(r.bridge?'B':''),r.w,x|0,z|0])};
const drin=(x,z)=>x>-7000&&x<8150&&z>-3400&&z<12400;let km=0,t=performance.now(),proben=0;
const pause=async()=>{if(performance.now()-t>200){await new Promise(r=>setTimeout(r));t=performance.now()}};
const gitter=new Map();for(let r of W.roads)if(r.kind<5||r.bridge)for(let i=1;i<r.pts.length;i++){let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],s={r,i,ax,az,bx,bz};for(let u=Math.floor(Math.min(ax,bx)/24);u<=Math.floor(Math.max(ax,bx)/24);u++)for(let v=Math.floor(Math.min(az,bz)/24);v<=Math.floor(Math.max(az,bz)/24);v++){let k=u*4096+v,l=gitter.get(k);l?l.push(s):gitter.set(k,[s])}}
const kreuz=(a,b)=>{let d=(a.bx-a.ax)*(b.bz-b.az)-(a.bz-a.az)*(b.bx-b.ax);if(Math.abs(d)<1e-6)return null;let t=((b.ax-a.ax)*(b.bz-b.az)-(b.az-a.az)*(b.bx-b.ax))/d,u=((b.ax-a.ax)*(a.bz-a.az)-(b.az-a.az)*(a.bx-a.ax))/d;return t>.001&&t<.999&&u>.001&&u<.999?[a.ax+(a.bx-a.ax)*t,a.az+(a.bz-a.az)*t]:null};
const uns=(r,k,x,z,v)=>drin(x,z)&&ort(k,r,x,z,v);
for(let r of W.roads){if(r.kind<1||r.kind>3)continue;await pause();
let y0=null,y1=null,y2=null,hist=[],s=0;
for(let i=1;i<r.pts.length;i++){let [ax,az]=r.pts[i-1],[bx,bz]=r.pts[i],l=hyp(bx-ax,bz-az);if(!l)continue;let ux=(bx-ax)/l,uz=(bz-az)/l;km+=l/1000;
let n=Math.max(1,Math.round(l/.5));for(let q=i>1?1:0;q<=n;q++){let x=ax+ux*l*q/n,z=az+uz*l*q/n,L=W.level(r,x,z),y=W.ground(x,z,(hist.at(-1)??L)+1);proben++;
let v=hist.at(-1);if(v!==undefined&&Math.abs(y-v)>.2)uns(r,'Stufe (>0,2 m auf 0,5 m)',x,z,Math.abs(y-v));hist.push(y);let m=hist.length;
if(m>8&&m%4===1){let k=hist[m-1]-2*hist[m-5]+hist[m-9];if(Math.abs(k)>.25)uns(r,'Knick (Steigung springt >12,5 %)',x,z,Math.abs(k))}
if(m%4===1){let w=r.w/2-.2,a=W.ground(x-uz*w,z+ux*w,y+1),b=W.ground(x+uz*w,z-ux*w,y+1),c=Math.abs(a-b)/(2*w);if(c>.12&&q>8&&q<n-8)uns(r,'Fahrbahn quer schief (>12 %)',x,z,c);if(m>8&&!r.bridge&&Math.abs(hist[m-1]-hist[m-5])/2>.22)uns(r,'Sehr steil (>22 %)',x,z,Math.abs(hist[m-1]-hist[m-5])/2);
if(!r.bridge){let p=W.riverAt(x,z,11);if(p&&W.height(x,z)<p.y+.2)uns(r,'Straße im Wasser',x,z,p.y-W.height(x,z))}
else if(W.height(x,z)>L+.05&&q>4&&q<n-4)uns(r,'Boden ragt durch Brücke',x,z,W.height(x,z)-L)}}}
for(let e of [0,r.pts.length-1]){let [x,z]=r.pts[e],J=W.joints(r,e),a=W.level(r,x,z),h=0;for(let [q] of J)if(q!==r&&r.id<q.id)h=Math.max(h,Math.abs(W.level(q,x,z)-a));if(h>.15)uns(r,'Höhenversatz am Übergang (>0,15 m)',x,z,h);
if(J.length===1){let o=null;for(let s of W.roadsNear(x,z))if(s!==r&&s.kind>0&&s.kind<4&&s.n)for(let p of s.pts){let d=hyp(p[0]-x,p[1]-z);if(d<5&&d>0&&Math.abs(W.level(s,x,z)-a)<2)o=Math.max(o||0,d)}if(o)uns(r,'Straße reißt ab (Lücke <5 m)',x,z,o)}}}
let br=0;for(let r of W.roads){if(!r.bridge)continue;br++;await pause();let l=r.line;if(r.kind<5)for(let e of [0,l.length-1]){let p=l[e],q=l[e?e-1:1],d=hyp(p.x-q.x,p.z-q.z)||1,x=p.x+(p.x-q.x)/d*.6,z=p.z+(p.z-q.z)/d*.6,g0=W.height(p.x,p.z),J=r.n?W.joints(r,e?r.pts.length-1:0):[];
let nq=[...J,...W.roadsNear(p.x,p.z).filter(q=>q.kind===0&&q.pts.some(u=>hyp(u[0]-p.x,u[1]-p.z)<.2)).map(q=>[q])].find(([q])=>!q.bridge&&q.pl),g=nq?W.level(nq[0],p.x,p.z):g0;if(!J.some(([q])=>q!==r&&q.bridge)&&!W.roadsNear(p.x,p.z).some(q=>q!==r&&q.bridge&&q.line&&[q.line[0],q.line.at(-1)].some(u=>hyp(u.x-p.x,u.z-p.z)<1))&&Math.abs(p.y-g)>.3)uns(r,W.roadsNear(p.x,p.z).some(q=>q!==r&&q.pts.some(u=>hyp(u[0]-p.x,u[1]-p.z)<.2))?'Brückenende in der Luft oder im Boden (>0,3 m)':'Steg ohne Anschluss in den Kartendaten',p.x,p.z,p.y-g)}
let ss=0;for(let i=1;i<l.length;i++){let d=hyp(l[i].x-l[i-1].x,l[i].z-l[i-1].z),k=Math.abs(l[i].y-l[i-1].y)/Math.max(.5,d);if(k>.16&&r.kind>0&&r.kind<4)uns(r,'Brückenrampe steiler als 16 %',l[i].x,l[i].z,k)}
let seen=new Set();for(let i=1;i<r.pts.length;i++){let a={ax:r.pts[i-1][0],az:r.pts[i-1][1],bx:r.pts[i][0],bz:r.pts[i][1]};for(let u=Math.floor(Math.min(a.ax,a.bx)/24);u<=Math.floor(Math.max(a.ax,a.bx)/24);u++)for(let v=Math.floor(Math.min(a.az,a.bz)/24);v<=Math.floor(Math.max(a.az,a.bz)/24);v++)for(let s of gitter.get(u*4096+v)||[]){if(s.r===r||seen.has(s)||s.r.bridge&&s.r.id<r.id)continue;let p=kreuz(a,s);if(!p)continue;seen.add(s);let A=W.level(r,...p),B=W.level(s.r,...p),o=Math.abs(A-B)-.97,unten=A<B?r:s.r,fuss=unten.kind===0||unten.kind===4;
if(o<(unten.kind===5?4.4:fuss?2:3.8))uns(r,(fuss?'Brücke zu tief über Weg (<2 m)':unten.kind===5?'Brücke zu tief über Gleis (<4,4 m)':'Brücke zu tief über Straße (<3,8 m)'),...p,o)}}}
for(let r of W.roads)if(r.kind===4&&r.line&&!r.bridge)for(let p of [r.line[0],r.line.at(-1)]){let g=W.height(p.x,p.z),d=Math.abs(p.y-g-.1);if(d>.2)uns(r,'Treppe endet nicht am Boden',p.x,p.z,d)}
await sag(`${km|0} km, ${proben} Messpunkte, ${br} Brücken, ${(performance.now()-t0)/1000|0} s`);
for(let [k,f] of Object.entries(F).sort((a,b)=>b[1].n-a[1].n)){f.l.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));let zeig=[...f.l.slice(0,4),...f.l.filter((_,i)=>i%Math.ceil(f.l.length/4)===1).slice(0,4)];await sag(`${k}: ${f.n}  ${JSON.stringify(f.arten)}\n    ${zeig.map(x=>x.join('|')).join('  ')}`)}
