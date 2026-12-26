// Auto-Aufträge über die echte Auftragslogik: Rennen und Fahrzeug-Verfolgung mit dem Autopiloten statt Versetzen
globalThis.WESTEND_AUTO=true
const {P,S,W,Q,keys}=G,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),H=Math.hypot
const dicht=l=>{let o=[l[0]];for(let n=1;n<l.length;n++){let a=l[n-1],b=l[n],k=Math.max(1,Math.ceil(H(b[0]-a[0],b[1]-a[1])/4));for(let q=1;q<=k;q++)o.push([a[0]+(b[0]-a[0])*q/k,a[1]+(b[1]-a[1])*q/k])}return o}
Math.random=(r=>()=>{r=(r*16807)%2147483647;return r/2147483647})(5)
for(let q of Q.quests)for(let i=0;i<q.schritte.length;i++){let s=q.schritte[i];if(!(s.typ==='rennen'&&s.art!=='flug'||s.typ==='folge'&&s.fahrzeug))continue;if(globalThis.NUR&&!NUR.includes(q.id))continue
let alt=q.schritte;q.schritte=[{...s,zu:undefined,geld:0},{typ:'warte',sek:1}];Q.starte(q.id);let t=0,st=Q.stand,ver=0,pts=null,zi=0,pz=null,rk=0,fs=0,hg=0
while(Q.aktiv&&Q.stand.i===0&&t<(globalThis.TMAX||420)&&hg<20){let R=Q.stand.R,z=Q.ziel();if(s.start&&t===0){G.land({...G.stelle(s.punkte[0])});for(let k=0;k<4;k++)G.simulate(1/30);z=Q.ziel()}else if(P.mode!=='car'||t===0){let p=R.p?.[0]||W.safe(R.l[0][0],R.l[0][1],1);G.stellWagen({x:p.x,z:p.z,y:W.ground(p.x,p.z),angle:p.angle})}
let c=P.car;if(s.typ==='folge'){if(R.los||(z&&H(z.x-c.x,z.z-c.z)>2)){}}
if(s.typ==='folge'?!pts:z&&(!pz||H(pz.x-z.x,pz.z-z.z)>30)){pts=dicht(s.typ==='folge'?R.l:(W.route(pz||c,z)||W.route(c,z)||{pts:[[c.x,c.z],[z.x,z.z]]}).pts);zi=0;pz={...z}}
let d=H(z.x-c.x,z.z-c.z),bd=1e9,b=zi;for(let j=zi;j<Math.min(pts.length,zi+(s.typ==='folge'?500:20));j++){let n=H(pts[j][0]-c.x,pts[j][1]-c.z);if(n<bd){bd=n;b=j}}zi=b;if(s.typ==='rennen'&&bd>20){let l=(W.route(c,z)||{pts:[[c.x,c.z],[z.x,z.z]]}).pts;pts=dicht([[c.x,c.z],...l]);zi=0}let p=pts[Math.min(pts.length-1,zi+2+(c.speed*.2|0))],e=wrap(Math.atan2(p[0]-c.x,c.z-p[1])-c.angle),v=s.typ==='folge'?(d<30?2:d<45?9:15):Math.abs(e)>1?5:Math.abs(e)>.25?11:22
if(rk>0){rk-=1/30;keys.KeyW=0;keys.KeyS=1;keys.KeyA=e>0?1:0;keys.KeyD=e>0?0:1}else{keys.KeyA=e<-.06?1:0;keys.KeyD=e>.06?1:0;keys.KeyW=c.speed<v?1:0;keys.KeyS=c.speed>v+3?1:0}fs=v>4&&Math.abs(c.speed)<1&&rk<=0?fs+1/30:0;if(fs>1.4){rk=1.2;fs=0;if(hg++<5)await sag(`  hängt ${c.x|0},${c.z|0} zi${zi}/${pts.length} ab${bd|0} ziel ${z.x|0},${z.z|0} d${d|0} t${t|0} haus ${!!W.houseAt(c.x+Math.sin(c.angle)*3,c.z-Math.cos(c.angle)*3)} auto ${G.traffic.filter(o=>o!==c&&o.live&&H(o.x-c.x,o.z-c.z)<5).length} park ${W.parkedNear(c.x,c.z).filter(o=>H(o.x-c.x,o.z-c.z)<5).length} raum ${R.nr}`)}
let f=R.fehl||0;G.simulate(1/30);t+=1/30;P.hp=100;P.heat=0;if(Q.stand?.R?.fehl>f){ver++;pts=pz=null}}
await sag(`${q.id} ${s.typ} ${(s.punkte||[s.von,s.nach]).join('>')}: ${Q.stand?.i===1||!Q.aktiv?'geschafft':'OFFEN'} nach ${t.toFixed(0)} s, ${ver} Fehlversuche, ${hg} Hänger`);for(let k in keys)keys[k]=0
for(let n=0;n<400&&Q.aktiv;n++)G.simulate(.05);q.schritte=alt;P.car&&(P.car.speed=0)}
