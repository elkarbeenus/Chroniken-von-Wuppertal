// Wo an einem Haus Haustür, Schaufenster und Garagentor sitzen. Alles aus Gelände, Straßen und Nachbarhäusern berechnet, ohne Zufall:
// gleiche Karte = gleiche Türen. Wände zählen wie in polys() (Nummer des Vielecks), s = Meter entlang der Wand von links, von außen gesehen.
const none=[],hyp=Math.hypot,TUER=.92,HOCH=2.75
export default ({height,riverAt,deckAt,prep,haeuser,wege,plaetze,polys,newell,contains,segDist,hof})=>{
const drin=(x,z)=>{for(let b of haeuser(x,z))if(contains(b,x,z))return true;return false}
/** Nächster Weg vor einem Punkt: d = Abstand zum Rand, c = wie genau die Wand dorthin schaut (1 = gerade) */
function weg(x,z,nx,nz){let best=null,wert=1e9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let s of wege(x+i*24,z+j*24)){let r=s.r;if(r.kind===3||r.kind===5||r.bridge)continue
let [n,t]=segDist(s,x,z),X=s.ax+(s.bx-s.ax)*t-x,Z=s.az+(s.bz-s.az)*t-z,c=n>.3?(X*nx+Z*nz)/n:1,d=Math.max(0,n-r.w/2),w=d+(1-c)*9+(r.kind===1||r.kind===2?0:r.w>=4&&!r.gang&&r.kind===0?3:9);if(w<wert){wert=w;best={s,r,d,c,w,px:X,pz:Z,n}}}
return best}
const frei=(w,s,ds)=>{let x=w.bx+w.ux*s,z=w.bz+w.uz*s;for(let d of ds)if(drin(x+w.nx*d,z+w.nz*d))return false;return true}
const tor=(b,w,s,m)=>b.gate?.some(g=>hyp(g.x-w.bx-w.ux*s,g.z-w.bz-w.uz*s)<g.w+m)
const inWand=(w,s,y)=>{let c=false,p=w.P;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&s<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
const boden=(w,s,d)=>height(w.bx+w.ux*s+w.nx*d,w.bz+w.uz*s+w.nz*d)
function tuerAn(b,w,s,breit=.75){// Haustür an dieser Stelle möglich? Liefert Höhe und Stufen
if(s<breit+.1||s>w.l-breit-.1||tor(b,w,s,breit)||b.plan?.rolltor?.w===w.nr&&Math.abs(b.plan.rolltor.s-s)<4.2)return null
for(let q of [-breit+.1,0,breit-.1])if(!frei(w,s+q,[.35,.9,1.5,2.1]))return null
let y=Math.max(boden(w,s,.05),boden(w,s-.6,.4),boden(w,s+.6,.4),boden(w,s,.9))+.16,ab=y-boden(w,s,1.4);if(ab>1.3||ab<-.35||!inWand(w,s-breit+.05,y+HOCH)||!inWand(w,s+breit-.05,y+HOCH)||!inWand(w,s,y+.3))return null
let x=w.bx+w.ux*s,z=w.bz+w.uz*s;if(riverAt(x+w.nx,z+w.nz,13))return null;let D=deckAt(x+w.nx,z+w.nz);if(D>y-1&&D<y+3)return null
return {x,z,nx:w.nx,nz:w.nz,y,ab,s,w:w.nr,l:w.l}}
function ladenAn(b,w,i,streng){// Schaufenster Nummer i dieser Wand
let L=w.l/w.sw,a=i*L,m=a+L/2,t=a+L*5.18/6;if(b.plan?.rolltor?.w===w.nr&&Math.abs(b.plan.rolltor.s-m)<L/2+2.8)return null;if(tor(b,w,m,L/2))return null
for(let q of [.06,.35,.65,.94])if(!frei(w,a+q*L,[.4,1.1,1.8,2.4]))return null
let x=w.bx+w.ux*m,z=w.bz+w.uz*m,r=weg(x+w.nx,z+w.nz,w.nx,w.nz),platz=plaetze(x+w.nx*3,z+w.nz*3);if(!platz&&(!r||r.d>(streng?14:22)||r.c<.3||streng&&(r.r.kind===4||r.r.gang||r.r.kind===0&&r.r.w<3.5)))return null
let g=Math.max(boden(w,t,.05),boden(w,t,.8)),h=Math.max(g,boden(w,a+.1,.3)-.45,boden(w,m,.3)-.45,boden(w,a+L-.1,.3)-.45);if(h-g>.4||h-boden(w,t,1.6)>.55||riverAt(x+w.nx,z+w.nz,13))return null
if(!inWand(w,a+.1,h+3.45)||!inWand(w,a+L-.1,h+3.45)||!inWand(w,m,h+.2))return null
return {i,a,e:a+L,y:h,w:w.nr,x:w.bx+w.ux*t,z:w.bz+w.uz*t,nx:w.nx,nz:w.nz,wert:platz?2:r.w}}
/** Türen, Läden und Tore eines Hauses: {tuer,laeden,tore} */
function plan(b){if(b.plan)return b.plan;let pl=planen(b),l=pl.laeden.length?pl.laeden:pl.tuer?[pl.tuer]:none
b.tueren=l.map(d=>({x:d.x,z:d.z,y:d.y,angle:Math.atan2(d.nx,-d.nz)}));return pl}// b.tueren: Anzeige im Developer-Modus
function planen(b){
for(let x of [b.x0-3,b.x1+3])for(let z of [b.z0-3,b.z1+3])prep(x,z)
let pl=b.plan={tuer:null,laeden:[],tore:null},ws=[],nr=-1
// Teile, die laut Daten in der Luft hängen, ohne dass ein Haus sie trägt, bekommen Wände bis zum Boden
let fuss=1e9;polys(b,(k,p)=>{for(let q of p)if(q[1]<fuss)fuss=q[1]});pl.fuss=b.lo
if(fuss>b.lo+1.5){let o=0;for(let [x,z] of b.p)if(haeuser(x,z).some(h=>h!==b&&h.x0<=x+.5&&h.x1>=x-.5&&h.z0<=z+.5&&h.z1>=z-.5&&h.top>fuss-1))o++;if(o<=b.p.length*.3)pl.fuss=fuss}
if(b.area<9)return pl
polys(b,(k,p)=>{nr++;if(k)return;let n=newell(p);if(Math.abs(n[1])>.2)return
let h=hyp(n[0],n[2])||1,nx=n[0]/h,nz=n[2]/h,s0=1e9,s1=-1e9,y0=1e9;let o=p[0],mx=0,mz=0;for(let q of p){let s=q[0]*nz-q[2]*nx;if(s<s0)s0=s;if(s>s1)s1=s;if(q[1]<y0)y0=q[1]}
let l=s1-s0;if(l<1.7||y0>pl.fuss+2)return;let O=o[0]*nz-o[2]*nx,bx=o[0]+(s0-O)*nz,bz=o[2]-(s0-O)*nx
mx=bx+nz*l/2;mz=bz-nx*l/2;if(contains(b,mx+nx*.2,mz+nz*.2)&&!contains(b,mx-nx*.2,mz-nz*.2)){bx+=nz*l;bz-=nx*l;nx=-nx;nz=-nz}
ws.push({nr,nx,nz,ux:nz,uz:-nx,bx,bz,l,P:p.map(q=>[(q[0]-bx)*nz-(q[2]-bz)*nx,q[1]<y0+.06?q[1]-4:q[1]])})})
let H=hof?.torHaus(b);if(H)for(let w of ws)if(w.nx*H.fx+w.nz*H.fz>.98&&Math.abs((H.x-w.bx)*w.nx+(H.z-w.bz)*w.nz)<.2){let s=(H.x-w.bx)*w.ux+(H.z-w.bz)*w.uz;if(s>2.4&&s<w.l-2.4){pl.rolltor={w:w.nr,s,y:hof.mass(H).boden};break}}
b.waende=nurWaende?ws:undefined
if(b.s===6&&b.h<9){// Garage: Tor nur zur Straße, große Hallen an jeder freien Seite
pl.tore=new Map();let best=null,bw=1e9;for(let w of ws){if(!frei(w,w.l/2,[.5,1.5,3]))continue;let r=weg(w.bx+w.ux*w.l/2+w.nx,w.bz+w.uz*w.l/2+w.nz,w.nx,w.nz),y=boden(w,w.l/2,.3),v=(r?r.w:45)+Math.max(0,2.6-w.l)*6+Math.abs(boden(w,w.l/2,3)-y)*5+Math.max(0,1.8-(b.eave-y))*30;if(b.area>150)pl.tore.set(w.nr,y);if(v<bw){bw=v;best=[w.nr,y]}}
if(best)pl.tore.set(...best);if(b.area<150)return pl}
if(b.shop)for(let streng of [1,0]){for(let w of ws){if(w.l<=3.2)continue;w.sw=Math.max(1,Math.round(w.l/6));for(let i=0;i<w.sw;i++){let u=ladenAn(b,w,i,streng);if(u)pl.laeden.push(u)}}if(pl.laeden.length)break}
if(!pl.laeden.length&&(b.area<30||b.h<3.2||b.top-b.lo<4))return pl
let bw=1e9;if(pl.laeden.length){for(let u of pl.laeden)if(u.wert<bw){bw=u.wert;pl.tuer={...u,ab:u.y-height(u.x+u.nx*1.4,u.z+u.nz*1.4),laden:u}}return pl}
for(let w of ws){let n=Math.max(1,Math.round(w.l/2.5)),m=n>>1,d=null;for(let k=0;k<n&&!d;k++){let i=m+(k%2?-(k+1>>1):k>>1);if(i>=0&&i<n)d=tuerAn(b,w,(i+.5)*w.l/n)}if(!d)continue;d.breit=w.l/n
let r=weg(d.x+d.nx*.5,d.z+d.nz*.5,d.nx,d.nz),v=(r?r.w:50)+Math.abs(d.ab-.16)*4-Math.min(w.l,8)*.3
if(r)for(let q=2.6;q<r.n;q+=1.6)if(drin(d.x+r.px*q/r.n,d.z+r.pz*q/r.n)){v+=18;d.zu=true;break}
d.weg=r;if(v<bw){bw=v;pl.tuer=d}}
return pl}
/** Steht der Punkt einem Eingang im Weg? */
function vorTuer(x,z,m=1.5){if(hof?.imHof(x,z,m-.8))return true;for(let b of haeuser(x,z)){let d=plan(b).tuer;if(!d)continue;if(d.laden){for(let u of plan(b).laeden)if(hyp(u.x+u.nx-x,u.z+u.nz-z)<m)return true}else if(hyp(d.x+d.nx*1.1-x,d.z+d.nz*1.1-z)<m)return true}return false}
/** Ladentür, vor der man gerade steht: {b,x,z,y,angle} */
function ladenTuer(x,z,y){for(let b of haeuser(x,z))if(b.shop)for(let u of plan(b).laeden){let q=(x-u.x)*u.nx+(z-u.z)*u.nz,s=(x-u.x)*u.nz-(z-u.z)*u.nx,L=u.e-u.a;if(q>-.2&&q<2.2&&s>-L*.87&&s<L*.14&&Math.abs(y-u.y)<2.5)return {b,...draussen(u)}}return null}
const draussen=d=>({x:d.x+d.nx*TUER,z:d.z+d.nz*TUER,y:height(d.x+d.nx*TUER,d.z+d.nz*TUER),angle:Math.atan2(d.nx,-d.nz)})
/** Bestes Haus für einen begehbaren Raum rund um einen Ort. laeden = passende Ladenschilder (1..15) */
function raumTuer(x,z,laeden=[]){let best=null,bw=1e9,seen=new Set()
for(let R of [60,130]){for(let i=-R;i<=R;i+=24)for(let j=-R;j<=R;j+=24){prep(x+i,z+j);for(let b of haeuser(x+i,z+j)){if(seen.has(b))continue;seen.add(b);if(b.h<3||b.area<45||b.gate||b.raum||b.s===7)continue
let d=plan(b).tuer;if(!d||hyp(d.x-x,d.z-z)>R)continue;let r=d.weg||weg(d.x+d.nx,d.z+d.nz,d.nx,d.nz);if(!r||d.zu||d.ab>.6||d.ab<-.2)continue
let zu=false;for(let q=1.2;q<r.n;q+=.5)if(drin(d.x+r.px*q/r.n,d.z+r.pz*q/r.n)||Math.abs(height(d.x+r.px*q/r.n,d.z+r.pz*q/r.n)-d.y)>2.5){zu=true;break}if(zu||r.c<.4)continue
let v=hyp(d.x-x,d.z-z)+r.d*1.5+(r.r.kind===1||r.r.kind===2?0:12)+(b.shop?laeden.includes((b.shop-1)%15+1)?-45:30:laeden.length?6:0);if(v<bw){bw=v;best={b,d}}}}
if(best)break}
if(!best)return null;best.b.raum=true;return {...draussen(best.d),tuer:best.d}}
/** Wände eines Hauses für werk/bau_autoorte.js */
let nurWaende=false
function waende(b){nurWaende=true;b.plan=null;plan(b);nurWaende=false;return b.waende||[]}
return {plan,waende,inWand,vorTuer,ladenTuer,raumTuer,HOCH}}
