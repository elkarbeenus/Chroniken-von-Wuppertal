// Fährt die neuen Auto-Schritte wirklich (Autopilot mit Gas und Lenkung): jagd, klau, abgeben, tanken, Bahn-Rennen, Zeitsprung. NUR=['q12'] schränkt ein
globalThis.WESTEND_AUTO=true
const {P,S,W,Q,keys,tap}=G,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),H=Math.hypot;Math.random=(r=>()=>{r=(r*16807)%2147483647;return r/2147483647})(7)
const dicht=l=>{let o=[l[0]];for(let n=1;n<l.length;n++){let a=l[n-1],b=l[n],k=Math.max(1,Math.ceil(H(b[0]-a[0],b[1]-a[1])/4));for(let q=1;q<=k;q++)o.push([a[0]+(b[0]-a[0])*q/k,a[1]+(b[1]-a[1])*q/k])}return o}
let fehler=0
/** fährt zum Ziel z(); vmax begrenzt das Tempo; jede() läuft je Zwanzigstel */
function fahrer(vmax){let pts=null,zi=0,pz=null,rk=0,fs=0;return z=>{let c=P.car;if(!c||!z)return;if(!pts||H(pz.x-z.x,pz.z-z.z)>30){pts=dicht(W.route(c,z).pts);zi=0;pz={...z}}
let bd=1e9,b=zi;for(let j=zi;j<Math.min(pts.length,zi+20);j++){let n=H(pts[j][0]-c.x,pts[j][1]-c.z);if(n<bd){bd=n;b=j}}zi=b;if(bd>25)pts=null;if(!pts)return
let p=pts[Math.min(pts.length-1,zi+2+(c.speed*.2|0))],e=wrap(Math.atan2(p[0]-c.x,c.z-p[1])-c.angle),d=H(z.x-c.x,z.z-c.z),v=d<30?Math.max(2,d*.4):Math.abs(e)>1?5:Math.abs(e)>.25?11:vmax
if(rk>0){rk-=1/30;keys.KeyW=0;keys.KeyS=1;keys.KeyA=e>0?1:0;keys.KeyD=e>0?0:1}else{keys.KeyA=e<-.06?1:0;keys.KeyD=e>.06?1:0;keys.KeyW=c.speed<v?1:0;keys.KeyS=c.speed>v+2?1:0}
fs=v>4&&Math.abs(c.speed)<1&&rk<=0?fs+1/30:0;if(fs>1.4){rk=1.2;fs=0}}}
const stop=()=>{for(let k in keys)keys[k]=0}
function mit(q,i,n=1){let alt=q.schritte;q.schritte=[...alt.slice(i,i+n).map(s=>({...s,zu:undefined})),{typ:'warte',sek:1},{typ:'ende',t:''}];return ()=>{for(let k=0;k<400&&Q.aktiv;k++)G.simulate(.05);if(Q.aktiv&&G.movie)G.next(true);q.schritte=alt;stop()}}
for(let q of Q.quests)for(let i=0;i<q.schritte.length;i++){let s=q.schritte[i];if(s.typ!=='jagd'||globalThis.NUR&&!NUR.includes(q.id))continue
for(let vmax of globalThis.TEMPI||[22]){let v=q.schritte[i-1],o=G.stelle((v?.typ==='klau'||v?.typ==='kampf'||v?.typ==='schalter')&&v.ort||v?.bilder?.[0]?.ort||(v?.typ==='raus'?'talwerk':v?.typ==='tanken'?'sonnborn':s.ort));let zurueck=mit(q,i);let a=W.safe(o.x,o.z,1);G.land({x:a.x+2,z:a.z,y:W.ground(a.x+2,a.z)});Q.starte(q.id);let t=0,f=fahrer(vmax),fehl=0,nah=1e9,sum=0,n=0,los=0
while(Q.stand?.typ==='jagd'&&t<420){let R=Q.stand.R;f(Q.ziel());G.simulate(1/30);t+=1/30;P.hp=100;let r=Q.stand?.R;if(r?.fehl>fehl){fehl=r.fehl;f=fahrer(vmax);if(fehl>3)break}if(r?.los){los||=t;let d=Math.min(...r.jaeger.map(c=>H(c.x-P.x,c.z-P.z)));nah=Math.min(nah,d);sum+=d;n++;if(r.jaeger.some(c=>!isFinite(c.x)||!isFinite(c.y)||Math.abs(c.y-W.ground(c.x,c.z,c.y+1.5))>3))fehler++}}
let ok=Q.stand?.typ!=='jagd';if(!ok)fehler++;await sag(`${q.id} Tempo ${vmax}: ${ok?'geschafft':'OFFEN'} nach ${t|0} s, los bei ${los.toFixed(0)} s, Abstand im Mittel ${(sum/n)|0} m, kleinster ${nah|0} m, gestellt ${fehl}x`);if(Q.aktiv&&!ok){zurueck();if(Q.aktiv)break}else zurueck()}}
if(!globalThis.NUR){
{// stehen bleiben: muss gestellt werden
let q=Q.quests.find(q=>q.id==='q12'),i=q.schritte.findIndex(s=>s.typ==='jagd'),z=mit(q,i),o=W.safe(520,-1650,1),t=0,f=fahrer(20);G.land({x:o.x+2,z:o.z,y:W.ground(o.x+2,o.z)});Q.starte('q12');while(t<90&&!Q.stand.R.fehl){if(Q.stand.R.los){stop();P.car&&(keys.Space=1)}else f(Q.ziel());G.simulate(1/30);t+=1/30}
let g=Q.stand.R.fehl>0;if(!g)fehler++;await sag(`stehen geblieben: ${g?'gestellt':'NICHT gestellt'} nach ${t|0} s, danach wieder im Auto ${P.mode==='car'}`);stop();if(P.mode!=='car')fehler++;f=fahrer(22);while(t<420&&Q.stand?.typ==='jagd'){f(Q.ziel());G.simulate(1/30);t+=1/30}z()}
{// n19 am Stück: klau, tanken, jagd, abgeben mit echten Tasten
let q=Q.quests.find(q=>q.id==='n19'),z=mit(q,1,4),o=G.stelle('sonnborn'),t=0,f=fahrer(20),alt='',geld=S.cash;G.land({...o});Q.starte('n19')
while(Q.aktiv&&t<900&&Q.stand.typ!=='warte'){let k=Q.stand,ty=k.typ;if(ty!==alt){await sag(`  ${ty} ab ${t|0} s: ${Q.text()}`);alt=ty;f=fahrer(20)}stop();P.hp=100;let zz=Q.ziel();if(P.mode==='foot'){if(zz){let d=H(zz.x-P.x,zz.z-P.z);P.yaw=Math.atan2(zz.x-P.x,P.z-zz.z);if(d>3)keys.KeyW=1;else tap.KeyE=1;if(d>60){P.x=zz.x+3;P.z=zz.z}}}else{let R=k.R;if(R.am){if(ty==='tanken')keys.KeyE=1;else tap.KeyE=1}else f(zz)}G.simulate(1/30);t+=1/30}
let ok=Q.stand?.typ==='warte'&&S.cash>=geld+900;if(!ok)fehler++;await sag(`n19 am Stück: ${ok?'gut':'NEIN '+Q.stand?.typ+' '+JSON.stringify([P.mode,P.x|0,P.z|0,Q.ziel()])} nach ${t|0} s, ${S.cash-geld} €`);z()}
{// Bahn als Gegner: Zug muss mitlaufen
let q=Q.quests.find(q=>q.id==='n20'),i=q.schritte.findIndex(s=>s.id==='fair'),z=mit(q,i),t=0,f=fahrer(22),max=0;G.land({...G.stelle('sonnborn')});Q.starte('n20');let R;while(Q.stand?.typ==='rennen'&&t<400){R=Q.stand.R;f(Q.ziel());G.simulate(1/30);t+=1/30;let b=W.onRail(R.zug.s);if(R.nr&&(t*30|0)%450===0)await sag(`  t ${t|0}: Bahn bei ${b.x|0},${b.z|0}, du ${P.x|0},${P.z|0}, Rest ${R.zeit|0} s`)}
await sag(`Bahn-Rennen: ${Q.stand?.typ==='rennen'?'OFFEN':'geschafft'} nach ${t|0} s, ${R.fehl||0} Fehlversuche`);if(Q.stand?.typ==='rennen')fehler++;z()}
{// Zeitsprung
let q=Q.quests.find(q=>q.id==='q10'),i=q.schritte.findIndex(s=>s.typ==='geh'),z=mit(q,i),t=0,f=fahrer(20),o=G.stelle('halle');G.land({...o});Q.starte('q10');for(let k=0;k<30&&P.mode!=='car';k++){G.simulate(1/30);if(k===10)G.einsteigen(G.getaway)}while(t<60&&!((Q.stand.R.fahrt||0)>10&&P.car?.speed>8)){f(Q.ziel());G.simulate(1/30);t+=1/30}let a=[P.x,P.z];tap.KeyE=1;G.simulate(1/30);let d=H(P.x-a[0],P.z-a[1]);stop();let zz=Q.ziel(),rest=H(P.x-zz.x,P.z-zz.z);if(d<1000||rest>650)fehler++;await sag(`Zeitsprung angeboten nach ${t|0} s, gesprungen ${d|0} m, Rest ${rest|0} m, Haus ${!!W.houseAt(P.x,P.z)}`);f=fahrer(20);t=0;while(Q.stand?.typ==='geh'&&t<150){f(Q.ziel());G.simulate(1/30);t+=1/30}await sag(`  Ziel danach erreicht: ${Q.stand?.typ!=='geh'} (${t|0} s)`);if(Q.stand?.typ==='geh')fehler++;z()}}
await sag('SUMME '+fehler)
