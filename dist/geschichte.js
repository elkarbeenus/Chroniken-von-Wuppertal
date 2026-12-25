// Quest-Engine: spielt die Aufträge aus quests1–3.js ab. Sprache der Schritte siehe BAUPLAN.md.
import q1 from './quests1.js'
import q2 from './quests2.js'
import q3 from './quests3.js'
import {car} from './actors.js'
const QUESTS=[...q1,...q2,...q3],NR=Object.fromEntries(QUESTS.map(q=>[q.id,q]))
const HAUPT=QUESTS.filter(q=>q.haupt).sort((a,b)=>a.nr-b.nr),NEBEN=QUESTS.filter(q=>!q.haupt)
const PLATZ=q=>HAUPT.indexOf(q)+1,ALLE=HAUPT.length
const AKT=['Stromsperre','Kohle','Bruch','Peitschen','Wuppertal lebt'],ROEM=['I','II','III','IV','V']
export function geschichte(E){
const {P,S,W,F,T,LEUTE,ORTE,RAEUME,tap,keys,enemies,stelle,tuer,d2,say,act}=E,{sin,cos,hypot,min,max,PI,random}=Math
let q=null,s=null,R=null,i=0,uhrwelt=0,liste=[],listeT=0,tote=0,naechste=0
const bereit={},halten=()=>keys.KeyE||E.joy().KeyE
const passt=w=>{if(!w)return true;for(let k in w){let v=w[k];if(k==='geld'){if(v.min!==undefined&&S.cash<v.min||v.max!==undefined&&S.cash>v.max)return false}else if(v===false?!!S.flags[k]:v===true?!S.flags[k]:S.flags[k]!==v)return false}return true}
const drin=id=>P.raum&&P.raum.id===id
/** Türen, vor denen ein Auftrag oder eine Person wartet */
const vor=id=>RAEUME[id]?tuer(id):stelle(id)
const autoPlatz=id=>bereit[id]??=(()=>{let o=ORTE[id],a=W.safe(o[1],o[2],1);return {x:a.x,z:a.z,angle:a.angle,y:W.ground(a.x,a.z)}})()
const platzPerson=(o,n=0)=>{let a=(o.angle||0)+1.3+n*1.9,p={x:o.x+sin(a)*2.2,z:o.z-cos(a)*2.2};F.collide(p,.45,o.y);return {x:p.x,z:p.z,y:F.ground(p.x,p.z,o.y+1),angle:a+PI}}

// ---------- Ablauf ----------
function starte(id){q=NR[id];i=0;tote=0;S.lauf={id,i:0};E.clearFoes();E.job(null);E.save()
if(q.haupt){let a=min(4,q.nr<=6?0:q.nr<=12?1:q.nr<=18?2:q.nr<=24?3:4);E.karte('Kapitel '+ROEM[a]+'  ·  '+AKT[a],q.titel,'Auftrag '+PLATZ(q)+' von '+ALLE,3.6)}else E.karte('Nebenauftrag',q.titel,'',3)
beginne(0)}
function gehe(id){let n=q.schritte.findIndex(x=>x.id===id);if(n<0){console.error('Sprungziel fehlt',q.id,id);n=i+1}beginne(n)}
function fertig(erg){// Schritt abschließen
if(!s)return;let a=s,z=erg?.zu||a.zu;aufraeumen()
if(a.setze)Object.assign(S.flags,a.setze);if(a.geld)geld(a.geld);if(erg?.setze)Object.assign(S.flags,erg.setze);if(erg?.geld)geld(erg.geld)
s=null;if(a.typ==='ende')return schluss(a);z?gehe(z):beginne(i+1)}
function geld(n){S.cash=max(0,S.cash+n);if(n>0)E.geraeusch('kasse');say((n>0?'+':'−')+Math.abs(n)+' €',2)}
function aufraeumen(){if(!R)return;for(let g of R.dinge||[])g.g.removeFromParent();if(R.npc)R.npc.a.model.visible=false;if(R.wagen)R.wagen.model.visible=false;if(R.foes)E.clearFoes(e=>R.foes.includes(e));if(s?.typ==='kampf'||s?.typ==='halte'||s?.typ==='geh')E.mitkommen([]);R=null}
function beginne(n,wieder){
aufraeumen();while(q.schritte[n]&&!passt(q.schritte[n].wenn))n++
i=n;s=q.schritte[n];if(!s)return schluss({t:''});S.lauf.i=i;if(!wieder){tote=0;if(s.welt)E.welt(s.welt)}E.save()
R={t:0,fehl:R?.fehl||0};let f=START[s.typ];if(!f){console.error('Unbekannter Schritt',q.id,i,s.typ);return fertig()}f()}
function schluss(a){let id=q.id,alt=q;q=s=null;R=null;S.lauf=null;E.mitkommen([]);E.funkAus();if(!S.fertig.includes(id))S.fertig.push(id);S.cash+=alt.lohn||0;if(id==='q05b')S.anzugAus=true;P.hp=P.en=100;listeT=0;E.save();E.tone(523,.12,.05);E.tone(659,.12,.05,'triangle',.12);E.tone(784,.3,.06,'triangle',.24)
E.karte(alt.haupt?'Auftrag '+PLATZ(alt)+' geschafft':'Nebenauftrag geschafft',alt.titel,(a.t||'')+(alt.lohn?'  +'+alt.lohn+' €':''),7);naechste=8.5
if(id==='q30')setTimeout(()=>E.abspann(()=>say('Danke fürs Spielen, Ehrenmann. Die Stadt gehört dir.',6)),6500)}
/** Nach K. o. oder Zeitablauf: gleicher Schritt noch mal */
function neustart(grund){
if(!q||!s)return;let f=(R?.fehl||0)+1;tote++;aufraeumen();E.blende(.6);let o=s.ort||s.von||s.punkte?.[0]
if(s.raum){if(!drin(s.raum))E.enter(s.raum,tuer(s.raum))}else if(o){let p=['geh'].includes(s.typ)?null:stelle(o);if(p)E.land({...p});else if(P.raum)E.raus();else E.land(W.safe(P.x,P.z))}else if(!P.raum)E.land(W.safe(P.x,P.z))
R={fehl:f};beginne(i,true);if(R)R.fehl=f;if(grund)say(grund,3)}

// ---------- Beginn der Schritte ----------
const film=(b,cb,opt)=>{E.funkAus();E.play(b,cb,opt)}
const draussen=()=>!P.raum
const wegZeit=(l,art)=>art==='flug'?l/42+25:art==='auto'?l/12.5+28:l/5+25
const strecke=(a,b)=>W.route(a,b)?.length||d2(a,b)*1.45
function person(wer){let a=wer==='passant'?E.fremder():wer==='schlaeger'?E.figur('schlaeger'):E.figur(wer),b=E.bewohner(),k=b.indexOf(a);if(k>=0)b.splice(k,1);return a}
function dinge(was,n,r,bau){let o=stelle(s.ort),l=[],abst=min(9,r/3);for(let v=0;v<260&&l.length<n;v++){if(v===120)abst/=2.2;let w=random()*6.283,k=Math.sqrt(random())*r,p=W.safe(o.x+sin(w)*k,o.z-cos(w)*k,0);if(!p)continue;let x=p.x+(random()-.5)*3.4,z=p.z+(random()-.5)*3.4,c={x,z};W.collide(c,.5,W.height(x,z));if(l.some(e=>d2(e,c)<abst)||d2(c,o)>r+25||W.houseAt(c.x,c.z)||W.riverAt(c.x,c.z,12))continue;c.y=W.ground(c.x,c.z);l.push(c)}
while(l.length<n){let w=l.length*2.4,c={x:o.x+sin(w)*(2+l.length),z:o.z-cos(w)*(2+l.length)};W.collide(c,.5,o.y);c.y=W.ground(c.x,c.z);l.push(c)}
for(let d of l){d.g=E.group(E.scene,d.x,d.y,d.z);bau(d.g);E.bake(d.g)}return l}
const gelb=E.flat(0xffdc39),gruen=E.flat(0x71f0a2),rot=E.flat(0xff5b5e)
function welle(l){for(let g of l){let art=g.art||'schlaeger',n=g.n||1;for(let k=0;k<n;k++)R.warten.push({art,name:g.name})}nachschub()}
function nachschub(){// so viele Gegner aufstellen, wie gleichzeitig möglich sind
let o=R.mitte;R.foes=R.foes.filter(e=>e.live);let mild=Math.pow(.78,R.fehl||0)
while(R.warten.length){let g=R.warten[0],w=random()*6.283,e
if(R.foes.filter(e=>e.mensch).length>=6&&g.art==='schlaeger')break
if(g.art==='boss'){let y=W.floor(o.x,o.z,1e4)+(g.name==='MANTIS'?34:58),h=(g.name==='MANTIS'?1500:4200)*mild;e=E.foe({boss:true,name:g.name||'TALWÄCHTER',x:o.x,y,z:o.z,home:{x:o.x,y,z:o.z},hp:h,max:h,n:0,next:3})}
else if(P.raum){let p=Object.values(P.raum.punkte)[R.foes.length%6];e=E.foe({mensch:true,name:g.name||'Schläger',x:p.x,z:p.z,y:P.raum.y,hp:70*mild,max:70*mild})}
else if(g.art==='drohne'){let h=130*mild;e=E.foe({name:g.name,x:o.x+sin(w)*45,z:o.z-cos(w)*45,y:o.y+36,home:o,hp:h,max:h})}
else{let k=9+random()*8,p={x:o.x+sin(w)*k,z:o.z-cos(w)*k};W.collide(p,.5,o.y);if(W.houseAt(p.x,p.z)||Math.abs(W.ground(p.x,p.z)-o.y)>7)p={x:o.x+sin(w)*3,z:o.z-cos(w)*3};e=E.foe({mensch:true,name:g.name||'Schläger',x:p.x,z:p.z,y:W.ground(p.x,p.z),hp:70*mild,max:70*mild})}
if(!e)break;R.foes.push(e);R.warten.shift()}}
const START={
szene(){film(s.bilder,()=>fertig())},
raum(){},raus(){if(draussen())fertig()},
geh(){R.r=s.r||{fuss:6,auto:17,flug:26,bahn:45}[s.art]||8;if(s.mit)E.mitkommen(s.mit);if(s.funk)E.funk(s.funk);if(s.sek){R.voll=max(s.sek,wegZeit(strecke(P,stelle(s.ort)),s.art));R.zeit=R.voll*(1+.3*(R.fehl||0))}},
rede(){let a=person(s.wer);R.npc={a,halt:s.haltung||'stehen'}},
wahl(){E.frage(s.wer,s.frage,s.optionen,o=>fertig(o))},
spiel(){R.pause=.5},
kampf(){R.foes=[];R.warten=[]},
sammeln(){R.dinge=dinge(s.was,s.n,s.r||60,g=>{E.box(g,gelb,0,.55,0,.3,.3,.3);E.box(g,0xffffff,0,.55,0,.36,.12,.36);E.cyl(g,gelb,0,1.5,0,.035,1.1,5)});R.da=0},
schalter(){R.dinge=dinge(s.was,s.n,s.r||60,g=>{E.box(g,0x59616d,0,.6,0,.6,1.2,.4);E.box(g,rot,0,1.02,-.21,.3,.16,.03);E.cyl(g,gelb,0,2.1,0,.04,1.2,5)});R.da=0;if(s.sek)R.voll=R.zeit=max(s.sek,s.n*(s.r||60)/3.2+40)*(1+.3*(R.fehl||0))},
folge(){let a=stelle(s.von),b=stelle(s.nach),v=s.fahrzeug,l=(W.route(a,b)?.pts||[[a.x,a.z],[b.x,b.z]]).map(p=>[p[0],p[1]]),k=[0];for(let n=1;n<l.length;n++)k.push(k[n-1]+hypot(l[n][0]-l[n-1][0],l[n][1]-l[n-1][1]));let L=k.at(-1),grenz=v?1500:420
Object.assign(R,{l,k,L,s:0,sprung:L>grenz?grenz*.62:0,rest:grenz*.38,verdacht:0,weg:0,v:v?10:2.6,min:v?14:7,max:v?150:75})
if(v){R.wagen=E.wagen();R.wagen.model.visible=true}else R.npc={a:person(s.wer),halt:null,geht:true};R.los=false},
flucht(){},
halte(){Object.assign(R,{foes:[],warten:[],zeit:s.sek,nr:0,raus:0})},
rennen(){let art=s.art||'auto',p=s.punkte.map(o=>art==='flug'?stelle(o):autoPlatz(o)),l=0;for(let n=1;n<p.length;n++)l+=art==='flug'?d2(p[n-1],p[n]):strecke(p[n-1],p[n]);Object.assign(R,{art,p,nr:0,laenge:l,voll:max(s.sek,wegZeit(l,art))*(1+.3*(R.fehl||0))});for(let o of p)o.hoch=W.floor(o.x,o.z,1e4)+22
if(s.gegner){R.wagen=E.wagen();R.bahn=[];for(let n=1;n<p.length;n++)R.bahn.push(...(W.route(p[n-1],p[n])?.pts||[[p[n].x,p[n].z]]))}},
chillen(){let wer=[].concat(s.wer).filter(w=>w!=='lakuee');R.leute=wer.map(w=>person(w));R.wer=wer},
warte(){R.zeit=min(15,s.sek||5)},
ende(){fertig()}}

// ---------- Jeden Tick ----------
function zeigePerson(n,dt,ort){let raum=s.raum;if(!n.p){if(raum){if(!drin(raum))return false;let r=P.raum.punkte[s.punkt]||P.raum.punkte.wirt;n.p={x:r.x,z:r.z,y:P.raum.y,angle:r.angle||0,sitz:r.sitz}}else n.p=platzPerson(ort)}
let a=n.a,p=n.p,weit=raum?!drin(raum):!!P.raum||d2(p,P)>170;a.model.visible=!weit;if(weit)return false
a.x=p.x;a.z=p.z;a.down=0;let nah=d2(p,P);a.angle=nah<5&&!p.sitz&&!['schrauben','zocken','liegen'].includes(n.halt)?Math.atan2(P.x-p.x,p.z-P.z):p.angle;E.poseAt(a,dt,0,p.y,n.halt==='sitzen'&&!p.sitz?'stehen':n.halt,p.sitz);return true}
const zuFuss=()=>P.mode==='foot'
const LAUF={
raum(){if(drin(s.raum))fertig()},
raus(){if(draussen())fertig()},
geh(dt){let o=stelle(s.ort);if(R.zeit!==undefined&&draussen()&&(R.zeit-=dt)<=0){R.fehl=(R.fehl||0)+1;R.zeit=R.voll*.6;say('Beeil dich! Letzte Chance, die anderen halten dich hin.',3)}
if(s.art==='auto'&&!R.auto&&draussen()){R.auto=true;if(P.mode==='foot')E.rufAuto(true)}
if(P.raum){return}if(d2(P,o)<R.r&&(P.mode!=='air'||P.y-o.y<90)||P.mode==='car'&&d2(P,autoPlatz(s.ort))<R.r||P.mode==='bahn'&&P.train.wait>0&&d2(P,o)<260&&s.art==='bahn')fertig()},
rede(dt){let o=s.ort?stelle(s.ort):null;R.da=zeigePerson(R.npc,dt,o||P)},
spiel(dt){if(R.pause>0&&(R.pause-=dt)<=0)spielen();else if(R.laeuft&&!document.getElementById('minispiel')&&(R.leer=(R.leer||0)+dt)>6){R.leer=0;R.laeuft=false;spielen()}},
kampf(dt){let o=s.raum?null:s.ort?stelle(s.ort):R.hier??={x:P.x,z:P.z,y:W.height(P.x,P.z)}
if(!R.los){if(s.raum?drin(s.raum):draussen()&&d2(P,o)<(s.gegner.some(g=>g.art==='boss')?190:55)){R.los=true;R.mitte=o||{x:P.x,z:P.z,y:P.y};if(s.mit)E.mitkommen(s.mit,true);welle(s.gegner);say(s.gegner.some(g=>g.art==='boss')?'Jetzt gilt es!':'Auf sie!',1.6)}return}
if(R.foes.some(e=>!e.live)||R.warten.length)nachschub();if(!R.foes.length&&!R.warten.length){R.nach=(R.nach||0)+dt;if(R.nach>1)fertig()}
else if(o&&d2(P,o)>420)neustart('Du bist abgehauen. Noch mal von vorn.')},
sammeln(){for(let d of R.dinge)if(!d.weg){d.g.rotation.y+=.04;if(draussen()&&d2(d,P)<(P.mode==='car'?3.2:2)&&Math.abs(P.y-d.y)<4){d.weg=true;d.g.visible=false;R.da++;E.tone(660+R.da*45,.12,.05,'triangle');say(s.was+' · '+R.da+' von '+s.n,1.4)}}if(R.da>=s.n)fertig()},
schalter(dt){if(R.zeit!==undefined&&d2(P,stelle(s.ort))<(s.r||60)+60){if((R.zeit-=dt)<=0)return neustart('Zu langsam. Noch mal.')}
let d=R.dinge.filter(d=>!d.weg).sort((a,b)=>d2(a,P)-d2(b,P))[0];R.am=draussen()&&zuFuss()&&d&&d2(d,P)<2.4?d:null
if(R.am&&halten()){d.t=(d.t||0)+dt;if(d.t>1.15){d.weg=true;R.da++;E.box(d.g,gruen,0,1.02,-.25,.34,.2,.03);d.g.children[0]&&(d.g.children.at(-1).userData.skip=true);E.geraeusch('schalter');say(s.was+' · '+R.da+' von '+s.n,1.4)}}else if(d)d.t=0
if(R.da>=s.n)fertig()},
folge(dt){let a=stelle(s.von);let p=lage(R.s);if(!R.los){zeigeZiel(p,dt,0);if(draussen()&&d2(P,p)<(s.fahrzeug?60:38)&&d2(P,p)>3){R.los=true;say('Dranbleiben, aber nicht auf die Pelle rücken.',2.6)}return}
let d=d2(P,p),v=R.v*(d>R.max*.75?.6:1);R.s+=v*dt;p=lage(R.s);zeigeZiel(p,dt,v)
if(R.sprung&&R.s>=R.sprung){R.s=R.L-R.rest;R.sprung=0;p=lage(R.s);let h=lage(R.s-(s.fahrzeug?45:24));E.blende(.7);if(s.fahrzeug&&P.mode==='car'){let c=P.car;c.x=P.x=h.x;c.z=P.z=h.z;c.angle=P.yaw=h.angle;c.speed=5}else if(P.mode==='air')E.lift(h.x,h.y+30,h.z);else E.land({x:h.x,z:h.z,angle:h.angle,y:h.y});say('Eine Weile später …',2);return}
R.verdacht=Math.max(0,Math.min(1,R.verdacht+(d<R.min?.42:-.12)*dt));R.weg=d>R.max?R.weg+dt:Math.max(0,R.weg-dt)
if(R.verdacht>=1)return neustart('Aufgeflogen! Mehr Abstand.');if(R.weg>9)return neustart('Aus den Augen verloren.');if(R.s>=R.L-2)fertig()},
flucht(){if(!draussen())return;if(!R.los){R.los=true;P.heat=min(5,s.sterne||2);P.hot=11;for(let n=0;n<min(3,s.sterne);n++){let w=random()*6.283;E.foe({police:true,x:P.x+sin(w)*90,y:P.y+40,z:P.z+cos(w)*90,hp:80,max:80,next:2.5+n})}return}if(P.heat<=0)fertig()},
halte(dt){let o=stelle(s.ort),r=(s.r||35)+6;R.mitte=o;if(!R.los){if(draussen()&&d2(P,o)<r){R.los=true;if(s.mit)E.mitkommen(s.mit,true)}return}
let w=s.wellen||[],t=s.sek-R.zeit;if(R.nr<w.length&&t>=R.nr*s.sek/(w.length+.3)){welle([w[R.nr++]]);if(R.nr>1)say('Nächste Welle!',1.6)}if(R.foes.some(e=>!e.live)||R.warten.length)nachschub()
if(d2(P,o)<r)R.raus=0,R.zeit-=dt;else{R.raus+=dt;act('Zurück zum Ort · '+Math.max(0,Math.ceil(14-R.raus))+' s');if(R.raus>14)return neustart('Der Ort ist gefallen. Noch mal.')}
if(R.zeit<=0&&R.nr>=w.length)fertig()},
rennen(dt){if(!draussen())return;let z=R.p[R.nr],auto=R.art==='auto'
if(auto&&!R.auto&&zuFuss()){R.auto=true;if(d2(P,R.p[0])>400||R.fehl){let a=R.p[0];if(R.fehl){E.stellWagen(a);R.nr=0}else E.rufAuto(true)}else E.rufAuto(true)}
if(!R.nr){if(d2(P,z)<(auto?20:32)&&(auto?P.mode==='car':P.mode==='air')){R.nr=1;R.zeit=R.voll;E.tone(880,.4,.07);say('LOS!',1.4);if(s.gegner){R.gs=0;R.gl=[0];for(let n=1;n<R.bahn.length;n++)R.gl.push(R.gl[n-1]+hypot(R.bahn[n][0]-R.bahn[n-1][0],R.bahn[n][1]-R.bahn[n-1][1]))}}return}
R.zeit-=dt;let flug=!auto,d=flug?hypot(P.x-z.x,P.z-z.z,(P.y-z.hoch)*.5):d2(P,z)
if(R.gl){let L=R.gl.at(-1);R.gs=min(L-.1,L*(1-R.zeit/R.voll));let n=R.gl.findIndex(k=>k>R.gs),a=R.bahn[n-1],b=R.bahn[n],t=(R.gs-R.gl[n-1])/((R.gl[n]-R.gl[n-1])||1);if(a&&b)wagenHin(R.wagen,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],a[1]-b[1]),dt)}
if(d<(flug?30:19)){R.nr++;E.tone(880,.15,.06);if(R.nr>=R.p.length)return fertig()}if(R.zeit<=0)neustart(s.gegner?'Der andere war schneller. Revanche!':'Zeit abgelaufen. Noch mal!')},
chillen(dt){let raum=s.raum;if(raum&&!drin(raum)||!raum&&P.raum){for(let a of R.leute)a.model.visible=false;return}
if(!R.p){let l=raum?['sofa','sitz','c2','a','b','c','tisch'].map(k=>P.raum.punkte[k]).filter(Boolean):null,o=raum?null:stelle(s.ort);R.p=R.leute.map((a,n)=>raum?{...l[n%l.length],y:P.raum.y}:platzPerson(o,n))}
R.leute.forEach((a,n)=>{let p=R.p[n];a.model.visible=d2(p,P)<150;a.x=p.x;a.z=p.z;a.angle=p.angle||0;a.down=0;E.poseAt(a,dt,0,p.y,p.sitz?'sitzen':['seb','ziege','kraehe'].includes(R.wer[n])?'rauchen':'reden',p.sitz)})},
warte(dt){if((R.zeit-=dt)<=0)fertig()}}
function lage(m){m=max(0,min(R.L-.1,m));let n=1;while(n<R.k.length-1&&R.k[n]<m)n++;let a=R.l[n-1],b=R.l[n],t=(m-R.k[n-1])/((R.k[n]-R.k[n-1])||1),w=Math.atan2(b[0]-a[0],a[1]-b[1]),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;return {x,z,y:W.ground(x,z,(R.hy??W.height(x,z))+1.5),angle:w}}
function zeigeZiel(p,dt,v){R.hy=p.y;R.ort=p;if(R.wagen)wagenHin(R.wagen,p.x,p.z,p.angle,dt);else{let a=R.npc.a;a.model.visible=!P.raum&&d2(p,P)<220;a.x=p.x;a.z=p.z;a.down=0;a.angle=p.angle;E.poseAt(a,dt,v,p.y,v?'gehen':'stehen')}}
function wagenHin(c,x,z,w,dt){c.x=x;c.z=z;c.y=W.ground(x,z,(c.y||W.height(x,z))+1.5);c.angle+=E.wrap(w-c.angle)*min(1,dt*6);c.model.visible=!P.raum;E.seat(c,dt)}
async function spielen(){if(R.laeuft)return;R.laeuft=true;let a=s,r=R,e,nr=R.start=(R.start||0)+1;try{e=await E.minispiel(s.spiel,{titel:s.titel,schwer:max(1,(s.schwer||1)-(R.fehl>1?1:0)),wer:s.wer})}catch(f){console.error('Minispiel',f);e={ok:true,punkte:0}}
if(R!==r||s!==a||R.start!==nr)return;R.laeuft=false;if(e.ok)return fertig(s.ok?{zu:s.ok}:null);if(s.fehl){let z=s.fehl;s={...a,geld:0,setze:null};return fertig({zu:z})}R.fehl=(R.fehl||0)+1;R.noch=true;if(R.fehl>=3){say('Deine Leute erledigen den Rest.',3);return fertig(s.ok?{zu:s.ok}:null)}say('Hat nicht geklappt. E drücken und noch mal.',3)}
/** Gesprochene Zeilen als kurze Filmszene */
function gespraech(zeilen,haltung,wer,mehr=[]){let raum=s.raum,n=0,alle=[...new Set([...zeilen.map(z=>z.wer).filter(Boolean),wer,...mehr,'lakuee'].filter(Boolean))],k=['schulter','nah','halb','schulter','nah','schwenk'];return zeilen.map(z=>({...z,...(raum?{raum}:z.raum?{raum:z.raum}:{}),punkt:z.punkt||(z.wer===wer?s.punkt:undefined),mit:alle.filter(a=>a!==z.wer).slice(0,3),haltung:z.haltung||haltung?.(z.wer)||'reden',kamera:z.kamera||k[n++%k.length]}))}
function aktion(){// true = E gehört dem Auftrag
if(!q){if(P.raum&&Math.hypot(P.raum.ausgang.x-P.x,P.raum.ausgang.z-P.z)<1.7)return false;for(let a of offen()){let raum=RAEUME[a.ort]&&drin(a.ort),p=raum?null:a.p??=vor(a.ort);if(raum||!P.raum&&zuFuss()&&d2(p,P)<3.4&&d2(p,P)<=E.tuerNah()&&Math.abs(p.y-P.y)<4){act((a.haupt?'Auftrag: ':'Nebenauftrag: ')+a.titel);if(tap.KeyE){tap.KeyE=0;starte(a.id);return true}return !raum}}return false}
if(!s||!R)return false
if(s.typ==='rede'&&R.da&&zuFuss()&&d2(R.npc.p,P)<2.7){act('Reden · '+(s.wer==='passant'?'':LEUTE[s.wer]?.name||''));if(tap.KeyE){tap.KeyE=0;film(gespraech(s.zeilen,w=>w===s.wer?s.haltung:null,s.wer),()=>fertig())}return true}
if(s.typ==='chillen'&&R.p&&zuFuss()&&(P.raum||R.p.some(p=>d2(p,P)<4.5))&&(!P.raum||hypot(P.raum.ausgang.x-P.x,P.raum.ausgang.z-P.z)>1.7||R.p.some(p=>d2(p,P)<3))){act('Dazusetzen');if(tap.KeyE){tap.KeyE=0;let h=w=>s.raum&&w!=='mike'?'sitzen':['seb','ziege','kraehe'].includes(w)?'rauchen':'reden';if(!s.zeilen?.length)return fertig(),true;let b=gespraech(s.zeilen,h,R.wer[0],R.wer);b.forEach((x,n)=>{x.kamera=['total','halb','nah','schwenk'][n%4]});film(b,()=>{P.hp=P.en=100;fertig()})}return true}
if(s.typ==='schalter'&&R.am){act(s.was+' · halten');return true}
if(s.typ==='spiel'&&R.noch){act('Noch mal versuchen');if(tap.KeyE){tap.KeyE=0;R.noch=false;spielen()}return true}
return false}

// ---------- Angebote, Liste, Anzeige ----------
const stufe=()=>{let n=0;for(let h of HAUPT){if(!S.fertig.includes(h.id))break;n=h.nr}return n}
function offen(){if(performance.now()<listeT)return liste;listeT=performance.now()+1500;let n=stufe(),h=HAUPT.find(h=>!S.fertig.includes(h.id)),alt=new Map(liste.map(a=>[a.id,a]));liste=[h,...NEBEN.filter(e=>e.ab<=n&&!(e.bis!==undefined&&n>=e.bis)&&!S.fertig.includes(e.id)&&!(e.geber==='erna'&&S.flags.erna_tot))].filter(Boolean).map(a=>alt.get(a.id)||{id:a.id,titel:a.titel,haupt:a.haupt,ort:a.ort,geber:a.geber,nr:a.nr});return liste}
const ortPunkt=a=>{let o=RAEUME[a.ort]&&!a.p?ORTE[RAEUME[a.ort].ort]:null;return a.p||(o&&hypot(o[1]-P.x,o[2]-P.z)>320?{x:o[1],z:o[2]}:a.p=vor(a.ort))}
function ziel(){
if(!q)return null;if(!s||!R)return null
if(s.raum)return drin(s.raum)?null:{...tuer(s.raum),r:1.6}
if(R.zielFoe===undefined){}
switch(s.typ){case 'geh':return {...(P.mode==='car'?autoPlatz(s.ort):stelle(s.ort)),r:R.r*.6}
case 'rede':return R.npc.p?{...R.npc.p,r:1.3}:{...stelle(s.ort),r:2}
case 'chillen':return R.p?{...R.p[0],r:2}:{...stelle(s.ort),r:3}
case 'sammeln':case 'schalter':{if(P.mode==='air'&&d2(P,stelle(s.ort))>150)return {...stelle(s.ort),r:6};let d=R.dinge.filter(d=>!d.weg).sort((a,b)=>d2(a,P)-d2(b,P))[0];return d?{x:d.x,z:d.z,y:d.y,r:1.2}:null}
case 'kampf':{if(!R.los)return s.ort?{...stelle(s.ort),r:8}:null;let e=R.foes.filter(e=>e.live).sort((a,b)=>d2(a,P)-d2(b,P))[0];return e&&d2(e,P)>14?e:null}
case 'halte':return {...stelle(s.ort),r:min(14,(s.r||35)*.4)}
case 'folge':return R.ort?{...R.ort,r:1.6}:{...stelle(s.von),r:3}
case 'rennen':{let p=R.p[min(R.nr,R.p.length-1)];return R.art==='flug'?{x:p.x,z:p.z,y:p.hoch,r:5}:{...p,r:10}}}return null}
function zielDrin(){if(!P.raum)return null;let a={x:P.raum.ausgang.x,z:P.raum.ausgang.z,y:P.raum.y,r:1};if(!q||!s||!R)return null;if(s.raum&&drin(s.raum))return R.npc?.p||R.p?.[0]||null;return ['spiel','warte','szene','wahl'].includes(s.typ)?null:a}
const HINWEIS={auto:'T holt dein Auto.',flug:'Q zieht den Anzug an.'}
function text(){if(!q){let h=offen()[0];return h?(h.haupt?'Nächster Auftrag: ':'Nebenauftrag: ')+h.titel+' ('+(ORTE[h.ort]?.[0]||RAEUME[h.ort].name)+')':'Alles geschafft. Die Stadt gehört dir.'}
if(!s||!R)return '';let t=s.text||'';if(s.raum&&!drin(s.raum)&&s.typ!=='raum')return 'Geh rein: '+RAEUME[s.raum].name+(t?' – '+t:'');if(P.raum&&!s.raum&&!['raus','warte','spiel'].includes(s.typ))return 'Geh nach draußen – '+t
if(s.typ==='sammeln'||s.typ==='schalter')t+=' ('+R.da+'/'+s.n+')';if(s.typ==='kampf'&&R.los)t+=' (noch '+(R.foes.length+R.warten.length)+')';if(s.typ==='spiel')t=s.titel||'';if(s.typ==='rennen'&&!R.nr)t='Zum Start: '+t;return t}
const api={
get riese(){return q?.id==='q29'&&i<q.schritte.findIndex(x=>x.gegner?.some(g=>g.art==='boss'))+1},get aktiv(){return !!q},get stand(){return q?{id:q.id,i,typ:s?.typ,s,R}:null},starte,neustart,aktion,ziel,zielDrin,text,offen,quests:QUESTS,
los(){if(S.lauf&&NR[S.lauf.id]){q=NR[S.lauf.id];beginne(min(S.lauf.i,q.schritte.length-1))}else{S.lauf=null;if(!S.fertig.length)starte('q01');else naechste=3}},
update(dt){if(q){if(!s||!R)return;R.t+=dt;LAUF[s.typ]?.(dt);return}
if(naechste>0&&(naechste-=dt)<=0){let h=offen()[0];if(h)say('Neuer Auftrag: '+h.titel+' · M öffnet die Liste',6)}
if((uhrwelt+=dt)>280){uhrwelt=0;let z=['tag','abend','nacht'];E.welt({zeit:z[(z.indexOf(S.welt.zeit)+1)%3],wetter:random()<.5?'klar':random()<.5?'schnee':random()<.7?'regen':'nebel',strom:true})}},
titel:()=>q?q.titel:'Freie Stadt',
balken(){if(!s||!R)return 0;if(s.typ==='halte'&&R.los)return min(1,1-R.zeit/s.sek);if(s.typ==='folge')return R.verdacht;if(s.typ==='schalter')return R.am?.t?R.am.t/1.15:0;if(s.typ==='rennen'&&R.nr)return R.nr/R.p.length;return 0},
uhr(){return s&&R&&R.zeit!==undefined&&!(s.typ==='rennen'&&!R.nr)&&s.typ!=='warte'?R.zeit:undefined},
ringe(){if(s?.typ!=='rennen'||R?.art!=='flug')return [];return R.p.slice(R.nr).map(p=>({x:p.x,y:p.hoch,z:p.z}))},
punkte:()=>q?[]:offen().map(a=>({...ortPunkt(a),haupt:a.haupt,titel:a.titel})),
brauchtFlug:()=>!!s&&(s.art==='flug'||['kampf','flucht','halte'].includes(s.typ)),frieden:()=>!!q&&!!s&&['kampf','halte','rennen','folge','flucht','schalter'].includes(s.typ),
sperre:()=>!!q&&!!s&&!!R&&(['folge','flucht','halte','rennen'].includes(s.typ)||s.typ==='kampf'&&R.los||R.zeit!==undefined),
musik(n,mode,m){if(m)return s?.musik||m.list?.[m.i]?.musik||'szene';if(enemies.some(e=>e.boss&&e.wach))return 'boss';if(n)return 'kampf';if(!q&&naechste>2)return 'sieg';let k=s?.musik;if(mode==='car'&&(!k||['stadt','auto','chill'].includes(k)))return 'auto';if(k&&k!=='kampf'&&!(k==='flug'&&mode!=='air'))return k;return !S.welt.strom?'dunkel':P.raum?'chill':mode==='air'?'flug':'stadt'},
liste(){let l=[];if(q){l.push({titel:q.titel,info:(q.haupt?'Hauptauftrag '+PLATZ(q):'Nebenauftrag')+' · '+text(),knopf:'Schritt neu',tu:()=>neustart()});if(!q.haupt)l.push({titel:'Nebenauftrag abbrechen',info:'Du kannst ihn später wieder annehmen.',knopf:'Abbrechen',tu(){aufraeumen();E.clearFoes();E.mitkommen([]);E.funkAus();q=s=null;S.lauf=null;E.save()}})}
else for(let a of offen())l.push({titel:(a.haupt?'★ ':'')+a.titel,info:(a.haupt?'Hauptauftrag '+PLATZ(NR[a.id])+' von '+ALLE:'Nebenauftrag')+' · '+(LEUTE[a.geber]?.name||'')+' · '+(ORTE[a.ort]?.[0]||RAEUME[a.ort].name),knopf:'Hin und los',tu(){let p=vor(a.ort);E.reise(p.x,p.z);if(!P.raum)E.land({x:p.x,z:p.z,y:p.y,angle:p.angle});starte(a.id)}})
for(let id of [...S.fertig].reverse())l.push({titel:'✓ '+NR[id]?.titel,info:NR[id]?.haupt?'Hauptauftrag '+PLATZ(NR[id]):'Nebenauftrag',fertig:true});return l}}
return api}
