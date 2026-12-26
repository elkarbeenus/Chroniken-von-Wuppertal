// Chroniken von Wuppertal: Bewegung, Kampf, Leben in der Stadt, Kamera, Anzeige. Die Aufträge laufen in geschichte.js.
import {T,scene,camera,renderer,sky,sun,$,sin,cos,clamp,PI,TAU,group,box,cyl,flat,bake,texture} from './world.js'
import * as W from './tal.js'
import {bild as bildBau} from './stoffe.js'
import {himmelBau,sonnenstand,schattenStufe,scheinwerfer,L as LUFT} from './licht.js'
import {pflanzenStufe} from './pflanzen.js'
import {parkStufe,autoProben} from './autos.js'
import {jetzt,buche,bildEnde} from './messer.js'
import {exo,hoop,drone,beam,pulse,effects} from './vortex.js'
import {car} from './actors.js'
import {LEUTE,figur,passant,haltung,regen as schirme} from './figuren.js'
import {RAEUME,raum as baueRaum} from './raeume.js'
import {ORTE,VIERTEL,KRONEN,WIRTE,PLAUDERN} from './orte.js'
import {klang,wake,tone,burst,boom,hum,music,geraeusch,radio,TRACKS} from './klang.js'
import ABSPANN from './abspann.js'
import {geschichte} from './geschichte.js'
// Zusatzmodule: export default G=>({tick(dt),bild(dt),hud(),aktion(),taste(code),menue(el)}), alles freiwillig
import fahrspass from './fahrspass.js'
import leben from './leben.js'
import klauen from './klauen.js'
import sammeln from './sammeln.js'
import wohnen from './wohnen.js'
import autoorte from './autoorte.js'
import dev from './dev.js'
import polizei from './polizei.js'
import strassenjobs from './jobs.js'
import wegweiser from './wegweiser.js'
import komfort from './komfort.js'
const zusatz=[],rufe=(n,...a)=>{for(let z of zusatz)if(z[n]?.(...a))return true;return false}
const KEY='chroniken-1',hyp=Math.hypot
const V=(x,y,z)=>new T.Vector3(x,y,z),wrap=a=>Math.atan2(sin(a),cos(a)),d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),d3=(a,b)=>hyp(a.x-b.x,a.y-b.y,a.z-b.z),pick=a=>a[Math.random()*a.length|0],warte=ms=>new Promise(r=>setTimeout(r,ms))
let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
S={cash:120,crowns:[],jobs:0,q:2,ton:true,musik:true,flags:{},fertig:[],lauf:null,welt:{strom:true,wetter:'klar',zeit:'abend'},sender:0,...S};klang.on=S.ton;klang.music=S.musik
const save=()=>{let k=globalThis.WESTEND;if(k?.nichtSpeichern)return;try{localStorage.setItem(KEY,JSON.stringify(S));k?.gesichert?.(true)}catch{k?.gesichert?.(false)}}
W.view.stufe=S.q
if(renderer.software||!renderer.getContext){MELDUNG('Keine 3D-Grafik verfügbar','Der Browser hat WebGL abgeschaltet, zum Beispiel nach einem Fehler der Grafikkarte. Zwei Minuten warten oder den Browser neu starten. Dein Spielstand ist sicher.','Neu laden',()=>location.reload());await new Promise(()=>{})}
let grafikWeg=false;renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(grafikWeg)return;grafikWeg=true;S.q=Math.max(0,S.q-1);save();document.exitPointerLock?.();klang.on=false;MELDUNG('Die Grafikkarte hat sich kurz verabschiedet','Dein Spielstand ist gespeichert. Die Grafik startet jetzt eine Stufe niedriger: '+['Eco','Hoch','Ultra HD'][S.q]+'. Im Pausenmenü kannst du sie wieder hochstellen.','Weiterspielen',()=>location.reload())})
const orte={},tueren={}
{let p=S.pos||{x:ORTE.oelberg[1],z:ORTE.oelberg[2]};for(let id in RAEUME)tuer(id);await W.build((p,t)=>{$('lb').style.width=p*92+'%';$('was').textContent=t},p.x,p.z)}
$('was').textContent='Freunde anrufen';await warte()

// ---------- Figuren ----------
const hero=figur('lakuee'),suit=exo()
const P={mode:'foot',raum:null,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:.12,heading:0,lean:0,bank:0,roll:0,shoot:0,boost:false,hp:100,en:100,calm:0,dash:0,dashDir:1,fire:0,rocket:0,car:null,train:null,grounded:true,auto:false,shake:0,heat:0,hot:0,look:0}
const peds=[],traffic=[],enemies=[],rockets=[],trains=[],keys={},tap={},mitte={x:0,z:0}
let joy={},joyOld={},axis=[0,0,0,0],time=0,last=0,paused=false,spielt=false,movie=null,drag=false,lock=null,job=null,msgT=0,frameNo=0,fpsN=0,fpsT=0,fps=0,ready=false,Q=null
const colors=[0xb4b8bd,0x1b1c20,0x8a1c18,0xe4e4e0,0x23385f,0x45494f,0x8d9196,0x24544c]
const say=(t,s=3)=>{$('meldung').textContent=t;msgT=s}
// Drinnen gelten Wände und Boden des Raums, draußen die der Stadt
const F={floor:(x,z,y)=>P.raum?P.raum.y:W.floor(x,z,y),height:(x,z)=>P.raum?P.raum.y:W.height(x,z),ground:(x,z,y)=>P.raum?P.raum.y:W.ground(x,z,y),collide:(o,r,y)=>P.raum?P.raum.collide(o,r):buden(o,r)|W.collide(o,r,y),ray:(a,b,p,s)=>P.raum?P.raum.ray(a,b):W.ray(a,b,p,s),riverAt:(x,z,m)=>P.raum?null:W.riverAt(x,z,m),parked:(x,z)=>P.raum?[]:W.parkedNear(x,z)}
/** Figur bewegen: name = Haltung, sitz = Sitzhöhe */
function poseAt(a,dt,v,y,name,sitz){a.model.position.set(a.x,y+(sitz?sitz-.5:0),a.z);a.model.rotation.y=-a.angle;if(sitz&&!['reden','rauchen','zocken','liegen'].includes(name))name='sitzen';haltung(a,dt,name||(v>.15?'gehen':'stehen'),sitz?1:v)}
const buden=(o,r)=>{for(let b of budenRund){let x=o.x-b.x,z=o.z-b.z,d=hyp(x,z),n=1.7+r;if(d<n&&d>0){o.x=b.x+x/d*n;o.z=b.z+z/d*n;return true}}return false}
/** Fester, freier Platz eines Ortes */
function stelle(id){if(orte[id])return orte[id];let o=ORTE[id]||ORTE.doeppersberg,s=W.safe(o[1],o[2],1),q;if(hyp(s.x-o[1],s.z-o[2])>75)s=W.safe(o[1],o[2],0)
else for(let e of [1.5,-1.5,3,-3,5,-5,9,-9]){let k=s.r.w/2*Math.sign(e)+e,p={x:s.x+cos(s.angle)*k,z:s.z+sin(s.angle)*k};if(!W.houseAt(p.x,p.z)&&!W.riverAt(p.x,p.z,14)&&(W.roadAt(p.x,p.z,1)?.d??9)>.6&&!W.collide({...p},.45,W.ground(p.x,p.z))){q=p;break}}
if(q)s={...s,...q};return orte[id]={x:s.x,z:s.z,angle:s.angle,y:W.ground(s.x,s.z),name:o[0],id}}

// ---------- Türen ----------
function tuer(id){// Tür eines Raums: bestes Haus am Ort, Tür zur Straße
if(tueren[id])return tueren[id];let s=stelle(RAEUME[id].ort),best=W.raumTuer(s.x,s.z,{kiosk:[3],markt:[11],kneipe:[13],werkstatt:[7]}[id])||{x:s.x+2,z:s.z,y:W.ground(s.x+2,s.z),angle:PI/2};best.id=id
let d=best.tuer||{x:best.x-sin(best.angle)*.9,y:best.y,z:best.z+cos(best.angle)*.9},g=group(scene,d.x,d.y,d.z);g.rotation.y=-best.angle
box(g,0x2c2f38,0,1.15,0,1.5,2.5,.18);box(g,flat(0xffcf7a),0,1.1,-.1,1.05,2.05,.04);box(g,0x3a2417,0,1.1,-.13,.98,1.98,.04);box(g,0xe8c15a,.36,1.05,-.17,.07,.07,.05);box(g,flat(0xffdc39),0,2.62,-.14,1.9,.1,.1);bake(g);best.g=g
return tueren[id]=best}
const laden={0:'kiosk',1:'kiosk',2:'kiosk',3:'kiosk',4:'kiosk',5:'kiosk',6:'werkstatt',7:'kneipe',8:'kneipe',9:'kneipe',10:'markt',11:'klinik',12:'kneipe',13:'markt',14:'seb_bude'},ladenName=['Friseur','Bäckerei','Trinkhalle','Optik','Blumenladen','Buchladen','Kaiser Rad','Talkaffee','Pizzeria','Tal Döner','Supermarkt','Apotheke','Kneipe','Mode','PC & Handy']
let bewohner=[]
function enter(id,door,name){
let R=baueRaum(id);leave();clearFoes();P.raum=R;R.g.visible=true;P.tuer=door;R.licht(S.welt.strom);R.titel=name||RAEUME[id].name;P.mode='foot';P.x=R.start.x;P.z=R.start.z;P.y=R.y;P.vx=P.vy=P.vz=0;P.yaw=P.heading=hero.angle=R.start.angle;P.pitch=.1;P.auto=false;P.heat=0;geraeusch('tuer');blende(.35)
bewohner=[];let w=name?'passant':WIRTE[id]||'passant';if(w==='erna'&&S.flags.erna_tot)w=null;if(w){let p=R.punkte.wirt;bewohner.push(setze(name||w==='passant'?wirt():figur(w),R,p,'reden',w))}
if(['kneipe','markt','klinik','halle','kiosk'].includes(id))for(let n of ['theke1','nische1','gang1','gang2','sitz2','bank','spinde','kuehlung','b','d'].filter(k=>R.punkte[k]).slice(0,4)){let a=gaeste[bewohner.length%gaeste.length];bewohner.push(setze(a,R,R.punkte[n],pick(['stehen','reden','sitzen']),'passant'))}}
const wirtF=passant();let gaeste=[];const wirt=()=>wirtF
function setze(a,R,p,name,id){a.x=p.x;a.z=p.z;a.angle=p.angle||0;a.y=R.y;a.halt=name;a.sitz=p.sitz;a.id=id;a.model.visible=true;a.down=0;return a}
function raus(){let R=P.raum;if(!R)return;P.raum=null;R.g.visible=false;for(let a of bewohner)a.model.visible=false;bewohner=[];geraeusch('tuer');blende(.35);let d=P.tuer||tuer(R.id);let x=d.x+sin(d.angle),z=d.z-cos(d.angle);land({x,z,angle:d.angle,y:W.ground(x,z,(d.tuer?.y??d.y??W.height(x,z))+1)})
// Blick so weit zur Straße, wie die Kamera hinter dem Rücken Platz hat
for(let i=0;i<13;i++){let w=d.angle+(i%2?1:-1)*Math.ceil(i/2)*.22,e={x,y:P.y+1.5,z};if(W.ray(e,{x:x-sin(w)*3.9,y:e.y+.4,z:z+cos(w)*3.9},.1,.3)>.98){P.yaw=P.heading=hero.angle=w;break}}}
let blendeT=0;const blende=(s=.4)=>{blendeT=s;$('blende').style.opacity=1}

// ---------- Verkehr und Passanten ----------
function near(ok,min,max){for(let n=0;n<46;n++){let a=Math.random()*TAU,q=min+Math.random()*(max-min),x=P.x+sin(a)*q,z=P.z+cos(a)*q;if(x<W.MINX+60||x>W.MINX+W.WX-60||z<W.MINZ+60||z>W.MINZ+W.WZ-60)continue;let rs=W.roadsNear(x,z);if(!rs.length)continue;let r=pick(rs);if(!ok(r))continue;let i=Math.random()*r.pts.length|0,p=r.pts[i],d=hyp(p[0]-P.x,p[1]-P.z);if(d>min&&d<max)return [r,i]}return null}

const right=(ux,uz,o)=>[-uz*o,ux*o]
function carrot(c){let a=c.r.pts[c.i],b=c.r.pts[c.i+c.dir];if(!b)return null;let l=hyp(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,o=right(ux,uz,c.r.one?0:c.r.w*.24);return {x:a[0]+ux*c.t+o[0],z:a[1]+uz*c.t+o[1],l}}
function hop(c){// nächste Straße an der Kreuzung wählen
let p=c.r.pts[c.i],opts=[];for(let [r,i] of W.joints(c.r,c.i))for(let dir of [1,-1]){if(!r.pts[i+dir]||r.one&&r.one!==dir)continue;if(r===c.r&&dir===-c.dir)continue;opts.push([r,i,dir,r===c.r?3:1])}
if(!opts.length){c.dir=-c.dir;return}
let sum=opts.reduce((s,o)=>s+o[3],0)*Math.random();for(let o of opts)if((sum-=o[3])<=0){[c.r,c.i,c.dir]=o;return}}
function spawnCar(c){let s=near(r=>r.kind>=1&&r.kind<=3&&!r.gang,c.fresh?25:140,290);if(!s)return;c.fresh=false;let [r,i]=s;c.r=r;c.dir=r.one||(Math.random()<.5?1:-1);c.i=i;if(!r.pts[i+c.dir])c.i=i-c.dir;if(!r.pts[c.i]||!r.pts[c.i+c.dir])return
c.t=0;let q=carrot(c),b=r.pts[c.i+c.dir],a=r.pts[c.i];c.x=q.x;c.z=q.z;c.angle=Math.atan2(b[0]-a[0],a[1]-b[1]);c.speed=6;c.max=7+Math.random()*5+(r.kind===2?4:r.kind===3?14:0);c.stuck=0;c.y=W.level(r,c.x,c.z);c.live=true}
function boden(c){let u=sin(c.angle),v=-cos(c.angle),G=(a,b)=>F.ground(c.x+a,c.z+b,c.y+1),yf=G(u*1.5,v*1.5),yb=G(-u*1.5,-v*1.5);return {g:Math.max(G(0,0),(yf+yb)/2),yf,yb,yr:G(-v,u),yl:G(v,-u)}}
function seat(c,dt,b=boden(c),flug){// Auto auf das Gelände setzen; flug = Neigung in der Luft, dann rechnet wheel die Höhe
let {g,yf,yb,yr,yl}=b,k=Math.min(1,dt*12),m=c.model,o=m.children[0]
if(c!==P.car){if(c.y>g+.25){c.fall=(c.fall||0)-20*dt;c.y=Math.max(g,c.y+c.fall*dt)}else{c.y=g;c.fall=0}if(c.fe!==undefined){c.fe=undefined;o.position.y=0;o.rotation.set(0,0,0)}}
m.position.set(c.x,c.y+.02,c.z);m.rotation.order='YXZ';m.rotation.y=-c.angle
if(flug!==undefined){m.rotation.x+=(flug-m.rotation.x)*Math.min(1,dt*3);m.rotation.z*=1-Math.min(1,dt*2);return}
m.rotation.x+=(clamp(Math.atan2(yf-yb,3),-.5,.5)-m.rotation.x)*k;m.rotation.z+=(clamp(Math.atan2(yr-yl,2),-.4,.4)-m.rotation.z)*k}
function drive(c,dt){
if(c===P.car||c.jagt)return // jagt: polizei.js lenkt
let d=d2(c,P);c.model.visible=d<(P.mode==='air'?360:260)&&c.live
if(!c.live||d>400){if(!c.stolen||d>700){c.stolen=false;c.live=false;spawnCar(c)}return}
if(c.stolen){c.speed*=Math.exp(-dt*2);seat(c,dt);return}
let u=sin(c.angle),v=-cos(c.angle),stop=false,look=5+c.speed*.7
let test=(o,w)=>{let x=o.x-c.x,z=o.z-c.z,f=x*u+z*v;return f>.5&&f<look&&Math.abs(x*v-z*u)<w}
if(P.mode==='foot'&&Math.abs(P.y-c.y)<2&&test(P,1.5)||P.car&&test(P.car,2))stop=true
for(let o of traffic)if(o!==c&&o.live&&!stop&&test(o,1.7)&&!(cos(o.angle-c.angle)<-.4))stop=true
if(!stop)for(let o of peds)if(o.live&&!o.ko&&d2(o,c)<9&&test(o,1.2)){stop=true;break}
c.stuck=stop?c.stuck+dt:0;if(c.stuck>7)stop=false;if(c.stuck>10)c.stuck=0
c.speed+=((stop?0:c.max)-c.speed)*Math.min(1,dt*(stop?5:1.2))
let q=carrot(c),n=0
while(q&&hyp(q.x-c.x,q.z-c.z)<6.5&&n++<20){c.t+=1.2;if(c.t>=q.l){c.t=0;c.i+=c.dir;if(!c.r.pts[c.i+c.dir]||Math.random()<.35)hop(c)}q=carrot(c)}
if(!q){c.live=false;return}
let turn=wrap(Math.atan2(q.x-c.x,c.z-q.z)-c.angle);c.angle+=clamp(turn,-2.2*dt,2.2*dt)*Math.min(1,c.speed/2)
let sp=c.speed*(1-Math.min(.65,Math.abs(turn)*.8));c.x+=sin(c.angle)*sp*dt;c.z-=cos(c.angle)*sp*dt
if(d<150)seat(c,dt);else{c.y=W.ground(c.x,c.z,c.y+1);c.model.position.set(c.x,c.y,c.z);c.model.rotation.y=-c.angle}}
const plaetze=new Set(['bus_stop','bench','cafe','pub','bar','kiosk','fast_food','ice_cream','bakery','restaurant','supermarket','memorial','theatre'])
function spawnPed(a){
a.ko=a.down=0;a.hp=60;a.flee=0;a.alt=0;a.gruppe=null
if(a.steht){// Grüppchen an Haltestellen, Bänken und Läden
let l=W.poi.length,best=null,wm=markt();if(wm&&wm.buden.length&&Math.random()<.75){let b=pick(wm.buden);best=['',b.vx+(Math.random()-.5)*2,b.vz+(Math.random()-.5)*2]}else for(let n=0;n<400;n++){let p=W.poi[(a.merk=(a.merk||Math.random()*l|0)+1)%l];if(!plaetze.has(p[0]))continue;let d=hyp(p[1]-P.x,p[2]-P.z);if(d>(a.fresh?8:40)&&d<120){best=p;break}}
if(!best){let q=W.safe(P.x+(Math.random()-.5)*150,P.z+(Math.random()-.5)*150,0);if(!q||d2(q,P)<9)return;best=['',q.x,q.z]}
let w=Math.random()*TAU;a.x=best[1]+sin(w)*1.3;a.z=best[2]+cos(w)*1.3;let o={x:a.x,z:a.z};W.collide(o,.4,W.height(o.x,o.z));if(d2(o,a)>4)return;let r=W.roadAt(o.x,o.z,1);if(r&&r.d<.2&&r.r.kind<4){let q=r.s,ux=q.bx-q.ax,uz=q.bz-q.az,l=hyp(ux,uz)||1;o.x+=-uz/l*(1.4-r.d+r.r.w/2);o.z+=ux/l*(1.4-r.d+r.r.w/2)}
a.x=o.x;a.z=o.z;a.y=W.ground(a.x,a.z,W.height(a.x,a.z)+1);a.angle=Math.atan2(best[1]-a.x,a.z-best[2]);a.halt=pick(['reden','reden','stehen','rauchen','stehen','reden','tanzen'].slice(0,Math.random()<.93?6:7));a.fresh=false;a.live=true;return}
let s=near(r=>r.kind<=2||r.kind===4,a.fresh?6:45,a.fresh?95:125);if(!s)return;a.fresh=false;let [r,i]=s;a.r=r;a.dir=Math.random()<.5?1:-1;a.i=i;if(!r.pts[i+a.dir])a.dir=-a.dir;a.t=0;a.side=Math.random()<.5?1:-1;a.speed=1.1+Math.random()*.6;let q=walkAt(a);if(!q)return;a.x=q.x;a.z=q.z;a.y=W.level(r,a.x,a.z);if(W.houseAt(a.x,a.z))return;a.live=true}
function walkAt(a){let p=a.r.pts[a.i],b=a.r.pts[a.i+a.dir];if(!b)return null;let l=hyp(b[0]-p[0],b[1]-p[1])||1,ux=(b[0]-p[0])/l,uz=(b[1]-p[1])/l,o=right(ux,uz,a.r.kind?a.side*a.dir*(a.r.w/2+1.2):a.side*a.dir*.4);return {x:p[0]+ux*a.t+o[0],z:p[1]+uz*a.t+o[1],l,ux,uz}}
function walk(a,dt){if(a.regie)return // spielt gerade in einem Straßenereignis mit (leben.js)
let d=d2(a,P);if(!a.live||d>135){a.live=false;spawnPed(a)}
a.model.visible=a.live&&d<(P.mode==='air'?80:115);if(!a.live)return
let nah=d<30;if(a.nah!==nah){a.nah=nah;a.model.traverse(o=>{if(o.isMesh)o.castShadow=nah})}
if(a.ko){a.ko=Math.max(0,a.ko-dt);a.x+=a.kx*dt;a.z+=a.kz*dt;a.ky-=22*dt;a.alt=Math.max(0,a.alt+a.ky*dt);let k=Math.exp(-dt*(a.alt>0?1.4:6.5));a.kx*=k;a.kz*=k;W.collide(a,.32,W.height(a.x,a.z)+a.alt)
a.y=W.ground(a.x,a.z,a.y+1);a.down=a.ko;poseAt(a,dt,0,a.y+a.alt,'liegen');if(!a.ko){a.down=0;a.flee=5;a.halt=null}return}
if(a.flee>0)a.flee-=dt
if(a.steht&&a.flee<=0){if(a.plausch>0){a.plausch-=dt;a.angle+=wrap(Math.atan2(P.x-a.x,a.z-P.z)-a.angle)*Math.min(1,dt*6)}poseAt(a,d<70||frameNo%3===0?dt:0,0,a.y,a.halt);return}
if(a.steht){let w=Math.atan2(a.x-P.x,P.z-a.z);a.angle=w;a.x+=sin(w)*5*dt;a.z-=cos(w)*5*dt;W.collide(a,.32,a.y);a.y=W.ground(a.x,a.z,a.y+1);poseAt(a,dt,5,a.y);return}
if(a.plausch>0&&!a.flee){a.plausch-=dt;a.angle+=wrap(Math.atan2(P.x-a.x,a.z-P.z)-a.angle)*Math.min(1,dt*6);poseAt(a,dt,0,a.y,a.geste||'reden');return}
let v=a.flee>0?5.6:a.speed;a.t+=v*dt;let q=walkAt(a);if(!q){a.live=false;return}
if(a.t>q.l){a.t=0;a.i+=a.dir;if(!a.r.pts[a.i+a.dir]){a.dir=-a.dir;a.side=-a.side}q=walkAt(a);if(!q)return}
let k=Math.min(1,dt*5);a.x+=(q.x-a.x)*k;a.z+=(q.z-a.z)*k;a.angle+=wrap(Math.atan2(q.ux,-q.uz)-a.angle)*k
a.y=W.ground(a.x,a.z,a.y+1);poseAt(a,dt,v,a.y)}
function knock(a,dx,dz,force,crime=true){if(a.ko)return;let n=hyp(dx,dz)||1;a.ko=8;a.kx=dx*force/n;a.kz=dz*force/n;a.ky=Math.min(10,force*.59);a.alt=.1;a.angle=Math.atan2(-dx,dz);geraeusch('schlag');P.shake=.13
for(let b of peds)if(b!==a&&!b.ko&&d2(a,b)<16)b.flee=4
if(crime)wanted(a.streife?2:1,a.streife?'polizei':P.mode==='car'?'rempler':'schlag',a)}
/** Etwas angestellt: zählt nur, wenn die Polizei es sieht (polizei.js) */
function wanted(n=1,art='rempler',o=P){WESTEND.polizei?.melde(art,o,n)}

// ---------- Gegner ----------
const droneModels=Array.from({length:7},()=>drone(false)),boss=drone(true);boss.scale.setScalar(4.4)
const names=['MANTIS','SPECHT','WESPE','FALKE','RABE','ELSTER','HABICHT']
function foe(o){if(o.mensch)return pruegler(o);let e={hp:130,max:130,next:1.6+Math.random()*2,aim:null,orbit:Math.random()*TAU,flash:0,live:true,...o};e.model=e.boss?boss:droneModels.find(m=>!enemies.some(k=>k.model===m));if(!e.model)return null;e.name=e.boss?o.name||'TALWÄCHTER':o.name||names[droneModels.indexOf(e.model)];enemies.push(e);e.model.visible=true;return e}
function clearFoes(f=()=>true){for(let i=enemies.length;i--;)if(f(enemies[i])){enemies[i].model.visible=false;if(enemies[i].mensch)enemies[i].frei=true;enemies.splice(i,1)}if(!enemies.length)for(let r of rockets){r.life=0;r.m.visible=false}}
function hurtFoe(e,n){if(!e.live)return;e.hp-=n;e.flash=.12;if(e.mensch){e.taumel=.35;blut(e.x,e.y+1.4,e.z)}if(e.hp>0)return
e.live=false;if(e.mensch){umhauen(e);return}e.model.visible=false;enemies.splice(enemies.indexOf(e),1);pulse(e.x,e.y,e.z,e.boss?46:9,true);boom(e.boss?3:1);P.shake=e.boss?.8:.2
let c=e.boss?2500:100;S.cash+=c;say((e.boss?e.name+' zerstört':e.name+' abgeschossen')+' · +'+c+' €',1.6)}
function rocket(from,target,hostile,i){let r=rockets.find(r=>r.life<=0&&r.hostile===hostile);if(!r){let g=group(scene);cyl(g,flat(hostile?0xff6642:0x5dffff),0,0,0,hostile?.4:.2,1.3,7,.5);cyl(g,0xe8ecf5,0,.7,0,hostile?.28:.14,.7,7,.1);bake(g);rockets.push(r={m:g,hostile})}
let s=i%2?1:-1;Object.assign(r,{life:hostile?4:2.8,age:-i*.06,x:from.x,y:from.y+1,z:from.z,target,vx:cos(P.yaw)*s*(18+i*4),vy:16+i*3,vz:sin(P.yaw)*s*(18+i*4)})}
const up=V(0,1,0),tmp=V(0,0,0),chest=()=>({x:P.x,y:P.y+1,z:P.z})
function flyRockets(dt){for(let r of rockets){if(r.life<=0)continue;r.age+=dt;if(r.age<0)continue
let t=r.hostile?chest():r.target;r.life-=dt;if(!r.hostile&&!t.live){r.life=0;r.m.visible=false;continue}
let ty=r.hostile?t.y:t.mensch||!t.max?F.ground(t.x,t.z)+1:t.y,d=hyp(t.x-r.x,ty-r.y,t.z-r.z)||1,v=r.hostile?46:130,k=1-Math.exp(-dt*(r.hostile?2.7:11))
if(r.age>.1&&!(r.hostile&&P.dash>0)){r.vx+=((t.x-r.x)/d*v-r.vx)*k;r.vy+=((ty-r.y)/d*v-r.vy)*k;r.vz+=((t.z-r.z)/d*v-r.vz)*k}
let old={x:r.x,y:r.y,z:r.z};r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;r.m.visible=true;r.m.position.set(r.x,r.y,r.z);r.m.quaternion.setFromUnitVectors(up,tmp.set(r.vx,r.vy,r.vz).normalize());beam(old,r,r.hostile,.12,.14)
let hit=d<(r.hostile?3:t.boss?9:4),wall=r.y<F.floor(r.x,r.z,r.y+3)
if(hit||wall||r.life<=0){r.life=0;r.m.visible=false;pulse(r.x,r.y,r.z,4,true);burst(.3,.12,1100);if(hit)r.hostile?hurt(10):t.mensch?hurtFoe(t,46):!t.max?knock(t,r.vx,r.vz,14):hurtFoe(t,46)}}}
function ai(dt){
$('warn').hidden=true
for(let e of [...enemies]){
if(e.mensch){pruegeln(e,dt);continue}
if(e.boss&&!e.wach){if(d3(P,e)<140)e.wach=true;e.model.position.set(e.x,e.y,e.z);continue}
let phase=e.boss&&e.hp<e.max*.5,rad=e.boss?34:P.mode==='air'?38:24,c=e.boss?e.home:e.home&&d2(e.home,P)>90?e.home:P
e.orbit+=dt*(e.boss?(phase?.55:.28):.42+e.hp%7*.03);let tx=c.x+sin(e.orbit)*rad*(e.boss?.7:1),tz=c.z+cos(e.orbit)*rad*(e.boss?.7:1),ty=e.boss?e.home.y+sin(time*.9)*10:Math.max((P.mode==='air'?P.y+5:P.y+13)+sin(time*1.4+e.max+e.orbit)*4,F.floor(e.x,e.z,1e4)+6)
let k=1-Math.exp(-dt*(e.boss?1.5:1.1));e.x+=(tx-e.x)*k;e.y+=(ty-e.y)*k;e.z+=(tz-e.z)*k
e.flash=Math.max(0,e.flash-dt);let m=e.model;m.position.set(e.x,e.y,e.z);m.rotation.y=Math.atan2(P.x-e.x,P.z-e.z);m.rotation.z=sin(time*2+e.max+e.orbit)*.12;m.scale.setScalar((e.boss?4.4:1.15)*(e.flash>0?1.08:1))
let d=d3(e,P);if(d>170||P.mode==='bahn'||P.raum)continue
e.next-=dt
if(e.next<.9&&!e.aim&&!e.salvo){if(e.boss&&++e.n%3===0)e.salvo=true;else if(F.ray(e,chest())<.98){e.next=1.2;continue}else{e.aim=chest();tone(e.boss?560:420,.13,.035,'triangle')}}
if(e.aim){if(e.next>.32){let p=chest();e.aim.x=p.x+P.vx*.25;e.aim.y=p.y;e.aim.z=p.z+P.vz*.25}beam(e,e.aim,true,.06,.05);if(d3(e.aim,P)<14)$('warn').hidden=false}
if(e.next<=0){if(e.salvo){for(let i=0;i<(phase?6:4);i++)rocket(e,null,true,i);tone(210,.4,.07,'sawtooth')}
else if(e.aim){beam(e,e.aim,true,e.boss?1.1:.34,.28);tone(e.boss?160:300,.3,.08,'sawtooth');pulse(e.aim.x,e.aim.y,e.aim.z,e.boss?7:3,true);if(d3(e.aim,chest())<(e.boss?6:3.4)&&P.dash<=0)hurt(e.boss?20:9)}
e.salvo=false;e.aim=null;e.next=e.boss?(phase?1.7:2.6):3+Math.random()*1.6}}}
function hurt(n){if(P.hp<=0||movie)return;P.hp-=n;P.calm=5;P.shake=.35;$('rot').style.opacity=1;setTimeout(()=>$('rot').style.opacity=0,160);burst(.2,.2,700);if(P.hp<=0)die()}
function die(text='K. o. · Die Jungs flicken dich wieder zusammen.'){S.cash=Math.max(0,S.cash-(Q?.aktiv?0:50));P.hp=100;P.heat=0;blende(.6);clearFoes();say(text,3.4);if(Q?.aktiv)Q.neustart();else if(P.raum)raus();else land(W.safe(P.x,P.z))}
// ---------- Prügeleien ----------
const koerper=[]
function pruegler(o){let a=koerper.find(k=>k.frei);if(!a){a={fig:figur('schlaeger',true)};koerper.push(a)}
Object.assign(a,{mensch:true,frei:false,live:true,hp:70,max:70,name:'Schläger',next:.6+Math.random(),flash:0,ausholen:0,taumel:0,...o,angle:0});a.model=a.fig.model;a.fig.down=0;a.y=F.ground(a.x,a.z,(o.y??F.height(a.x,a.z))+1);a.model.visible=true;enemies.push(a);return a}
function umhauen(e){enemies.splice(enemies.indexOf(e),1);e.tot=4;gefallen.push(e);geraeusch('schlag');blut(e.x,e.y+1.2,e.z);S.cash+=25;say(e.name+' liegt.',1.2)}
const gefallen=[],blutrot=flat(0x8a0d14),tropfen=[]
function blut(x,y,z){for(let i=0;i<7;i++){let t=tropfen.find(t=>t.life<=0);if(!t){if(tropfen.length>60)return;t={m:box(scene,blutrot,0,0,0,1,1,1)};tropfen.push(t)}Object.assign(t,{life:.7,x,y,z,vx:(Math.random()-.5)*4,vy:Math.random()*3,vz:(Math.random()-.5)*4});t.m.visible=true;t.m.scale.setScalar(.03+Math.random()*.04)}}
function pruegeln(e,dt){
let ziel=P,dz=d2(e,P);for(let f of begleiter)if(f.kaempft&&!f.ko&&d2(f,e)<dz-1){dz=d2(f,e);ziel=f}
let hoch=ziel===P&&(P.mode==='air'||Math.abs(P.y-e.y)>3),w=Math.atan2(ziel.x-e.x,e.z-ziel.z);e.angle+=wrap(w-e.angle)*Math.min(1,dt*8);e.next-=dt;e.taumel=Math.max(0,e.taumel-dt);let v=0
if(e.taumel<=0&&!hoch){if(dz>1.35){v=dz>7?4.6:2.8;e.x+=sin(e.angle)*v*dt;e.z-=cos(e.angle)*v*dt;for(let o of enemies)if(o!==e&&o.mensch){let d=d2(o,e);if(d<1&&d>0){e.x+=(e.x-o.x)/d*(1-d)*.5;e.z+=(e.z-o.z)/d*(1-d)*.5}}F.collide(e,.34,e.y)}
else if(e.next<=0){e.next=1.1+Math.random()*.9;e.ausholen=.34;e.fig.punch=.4}}
if(hoch&&e.next<=0&&dz<50){e.next=2.4;let c=chest();beam({x:e.x,y:e.y+1.5,z:e.z},c,true,.05,.2);if(Math.random()<.4)hurt(5)}
if(e.ausholen>0&&(e.ausholen-=dt)<=0&&dz<1.9){if(ziel===P){if(P.dash<=0)hurt(9)}else{ziel.hit=.3;ziel.hp-=8;blut(ziel.x,ziel.y+1.4,ziel.z);if(ziel.hp<=0){ziel.ko=6;ziel.hp=70}}geraeusch('schlag')}
e.y=F.ground(e.x,e.z,e.y+1);e.flash=Math.max(0,e.flash-dt);let f=e.fig;f.x=e.x;f.z=e.z;f.angle=e.angle;f.hit=Math.max(f.hit||0,e.flash);poseAt(f,dt,v,e.y,v?'gehen':'boxen')}
function gefallenes(dt){for(let i=gefallen.length;i--;){let e=gefallen[i];e.tot-=dt;e.fig.down=1;poseAt(e.fig,dt,0,e.y,'liegen');if(e.tot<=0){e.model.visible=false;e.frei=true;e.fig.down=0;gefallen.splice(i,1)}}
for(let t of tropfen)if(t.life>0){t.life-=dt;t.vy-=14*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.z+=t.vz*dt;t.m.position.set(t.x,t.y,t.z);if(t.life<=0)t.m.visible=false}}
// ---------- Freunde an deiner Seite ----------
const begleiter=[]
function mitkommen(ids=[],kaempft=false){for(let i=begleiter.length;i--;)if(!ids.includes(begleiter[i].id)){begleiter[i].model.visible=false;begleiter.splice(i,1)}
for(let id of ids){let a=begleiter.find(b=>b.id===id);if(!a){a=figur(id);a.id=id;a.hp=70;a.ko=0;a.down=0;begleiter.push(a);a.weg=true;a.sitz=0;a.halt=null}a.kaempft=kaempft;a.next=0}}
function folgen(dt){begleiter.forEach((a,i)=>{
let zeigen=P.mode==='foot';a.model.visible=zeigen;if(!zeigen){a.weg=true;return}
if(a.weg||d2(a,P)>28||Math.abs(a.y-P.y)>7){let w=P.yaw+PI+(i-.5)*.7,q={x:P.x+sin(w)*2,z:P.z-cos(w)*2};F.collide(q,.35,P.y);a.x=q.x;a.z=q.z;a.y=P.y;a.weg=false}
if(a.ko>0){a.ko-=dt;a.down=1;poseAt(a,dt,0,a.y,'liegen');if(a.ko<=0)a.down=0;return}
let ziel=P,min=2+i*.8,e=a.kaempft?enemies.filter(e=>e.live&&(e.mensch||d2(e,a)<60)).sort((x,y)=>d2(x,a)-d2(y,a))[0]:null;if(e){ziel=e;min=e.mensch?1.3:18}
let d=d2(a,ziel),v=0,w=Math.atan2(ziel.x-a.x,a.z-ziel.z);a.angle+=wrap(w-a.angle)*Math.min(1,dt*7);if(d>min){v=Math.min(7.6,Math.max(1.5,(d-min)*2.2));a.x+=sin(a.angle)*v*dt;a.z-=cos(a.angle)*v*dt;F.collide(a,.33,a.y)}
else if(e&&(a.next-=dt)<=0){a.next=.9+Math.random()*.6;a.punch=.4;if(e.mensch){e.taumel=.3;hurtFoe(e,14)}else{beam({x:a.x,y:a.y+1.4,z:a.z},e,false,.08,.12);hurtFoe(e,10)}}
a.y=F.ground(a.x,a.z,a.y+1);poseAt(a,dt,v,a.y,e&&v<.2?'boxen':null)})}

// ---------- Fortbewegung ----------
function leave(){if(P.car){P.car.speed=0;P.car.stolen=true;P.car=null}P.train=null}
function land(s){leave();if(P.raum){P.raum.g.visible=false;P.raum=null;for(let a of bewohner)a.model.visible=false;bewohner=[]}P.mode='foot';P.x=s.x;P.z=s.z;P.y=s.y??W.height(s.x,s.z);P.vx=P.vy=P.vz=0;if(s.angle!==undefined)P.yaw=P.heading=s.angle;P.pitch=.12;P.auto=false
// Blickrichtung mit Platz für die Kamera und freier Sicht nach vorn
let e={x:P.x,y:P.y+1.6,z:P.z},room=(w,l)=>F.ray(e,{x:e.x+sin(w)*l,y:e.y+.4,z:e.z-cos(w)*l},0,.5);if(room(P.yaw+PI,5)<.98){let top=-1,start=P.yaw;for(let i=0;i<12;i++){let w=start+i*PI/6,v=room(w+PI,5)*2+room(w,40);if(v>top+.01){top=v;P.yaw=w}}P.heading=P.yaw}hero.angle=P.yaw}
function lift(x,y,z){leave();if(P.raum)land(P.tuer||P);P.mode='air';if(x!==undefined){P.x=x;P.y=y;P.z=z}P.vx=P.vz=0;P.vy=x===undefined?22:0;P.auto=false;P.lift=x===undefined?1.1:0}
const mixed=()=>{let f=clamp(on('KeyW')-on('KeyS')-axis[1],-1,1),s=clamp(on('KeyD')-on('KeyA')+axis[0],-1,1);return [f,s]},on=k=>+!!(keys[k]||joy[k]||tap[k])
function fly(dt){
let [f,s]=mixed(),fast=on('ShiftLeft')||on('ShiftRight'),v=+on('Space')-on('KeyC'),g=goal()
if(tap.KeyE&&g){P.auto=!P.auto;tone(P.auto?880:440,.1);tap.KeyE=0}
if(!g||f<0||s||v)P.auto=false
if(P.en<1)P.empty=true;if(P.en>20)P.empty=false
P.boost=fast&&!P.empty&&(f||s||P.auto);P.en=clamp(P.en+dt*(P.boost?-6:14),0,100)
let sp=P.boost?150:52,climb=0
if(P.auto){let d=d2(P,g),want=Math.atan2(g.x-P.x,P.z-g.z);P.yaw+=wrap(want-P.yaw)*Math.min(1,dt*4);f=clamp(d/18,.12,1);sp=Math.min(P.boost?150:80,Math.max(14,d*1.4));let ahead=0;for(let q of [15,35,60])ahead=Math.max(ahead,F.floor(P.x+sin(P.yaw)*q,P.z-cos(P.yaw)*q,1e4)+9);let gy=d<45?Math.max(g.y??ahead,0):Math.max(ahead,g.y??0);v=clamp((gy-P.y)*.12,-1,1);if(g.land&&d<9){P.auto=false;say('Q drücken zum Landen',2)}}
else climb=-sin(P.pitch-.1)*f*sp*.75
if(P.lift>0){P.lift-=dt;v=1}
let l=Math.max(1,hyp(f,s)),vx=(s*cos(P.yaw)+f*sin(P.yaw))*sp/l,vz=(s*sin(P.yaw)-f*cos(P.yaw))*sp/l
if(tap.KeyX&&P.dash<=0&&P.en>12){P.dash=.5;P.en-=12;P.dashDir=s<0?-1:1;tone(230,.25,.07);pulse(P.x,P.y+1,P.z,3)}
if(P.dash>0){P.dash-=dt;vx+=cos(P.yaw)*P.dashDir*66;vz+=sin(P.yaw)*P.dashDir*66}
let k=1-Math.exp(-dt*4.6);P.vx+=(vx-P.vx)*k;P.vz+=(vz-P.vz)*k;P.vy+=(v*34+climb-P.vy)*k
move(dt,.8,true)
P.heading+=wrap(P.yaw-P.heading)*Math.min(1,dt*8);P.lean+=(clamp(hyp(P.vx,P.vz)/50,0,1)*Math.sign(f||1)-P.lean)*k;P.bank+=(-s*.5-clamp(wrap(P.yaw-P.heading),-.6,.6)-P.bank)*k;P.roll=P.dash>0?P.dashDir*TAU*(1-P.dash/.5):0
if(tap.KeyQ){{P.mode='foot';P.auto=false;P.vx*=.2;P.vz*=.2;P.vy=-26;P.slam=true}}}
function move(dt,r,hover=false){
let n=Math.max(1,Math.ceil(hyp(P.vx,P.vz,P.vy)*dt/.7)),h=dt/n;P.grounded=false
for(let i=0;i<n;i++){let ox=P.x,oz=P.z;P.x+=P.vx*h;P.z+=P.vz*h
if(F.collide(P,r,P.y)&&hover){if(P.auto)P.vy=Math.max(P.vy,16)}
if(P.mode==='foot')for(let c of F.parked(P.x,P.z))for(let e of [-1.1,1.1]){let dx=P.x-c.x-c.ux*e,dz=P.z-c.z-c.uz*e,d=hyp(dx,dz);if(d<1.25&&P.y<F.height(c.x,c.z)+1.2){P.x+=dx/(d||1)*(1.25-d);P.z+=dz/(d||1)*(1.25-d)}}
P.y+=P.vy*h;let g=F.floor(P.x,P.z,P.y)+(hover?1.1:0)
if(P.y<=g||!hover&&P.wasGround&&P.vy<=0&&P.y-g<.45){P.y=g;if(P.vy<0)P.vy=0;P.grounded=true}}
P.wasGround=P.grounded;P.y=Math.min(P.y,620)}
function foot(dt){
let [f,s]=mixed(),a=Math.min(1,hyp(f,s)),fast=a&&(on('ShiftLeft')||on('ShiftRight'))&&P.en>1.5,sp=(fast?8.2:4.3)*a;P.en=clamp(P.en+dt*(fast?-8:14),0,100)
if(a){let w=P.yaw+Math.atan2(s,f),k=P.grounded?1-Math.exp(-dt*12):dt*2;hero.angle+=wrap(w-hero.angle)*Math.min(1,dt*13);P.vx+=(sin(w)*sp-P.vx)*k;P.vz+=(-cos(w)*sp-P.vz)*k}else{let k=Math.exp(-dt*(P.grounded?13:1));P.vx*=k;P.vz*=k}
if(tap.Space&&P.wasGround){P.vy=7;P.wasGround=false;tone(185,.13,.03)}
P.vy-=20*dt;move(dt,.34)
if(P.slam&&P.grounded){P.slam=false;pulse(P.x,P.y+.4,P.z,11);boom(.4);P.shake=.4;for(let b of peds)if(d2(b,P)<7&&Math.abs(F.ground(b.x,b.z)-P.y)<3)knock(b,b.x-P.x,b.z-P.z,12)}
let river=F.riverAt(P.x,P.z,13);if(river&&P.y<river.y-.6&&!trocken(P)){splash();return}
if(!P.raum)for(let c of traffic)if(c.live&&Math.abs(c.y-P.y)<1.5){let u=sin(c.angle),v=-cos(c.angle),x=P.x-c.x,z=P.z-c.z,lf=x*u+z*v,ls=-x*v+z*u;if(Math.abs(lf)<2.6&&Math.abs(ls)<1.3){let q=ls<0?-1.3:1.3;P.x+=-v*(q-ls);P.z+=u*(q-ls);if(c.speed>7)hurt(12)}}
hero.x=P.x;hero.z=P.z;hero.down=0;poseAt(hero,dt,P.grounded?hyp(P.vx,P.vz):0,P.y,P.dash>0?'getroffen':P.kampfT>0&&hyp(P.vx,P.vz)<.4?'boxen':hero.geste||null);P.kampfT=enemies.some(e=>e.mensch&&d2(e,P)<8)?1:0
if(tap.KeyX&&P.dash<=0&&P.en>12){P.dash=.35;P.en-=12;let w=a?P.yaw+Math.atan2(s,f):P.yaw+PI;P.vx=sin(w)*11;P.vz=-cos(w)*11;tone(230,.18,.05)}if(P.dash>0)P.dash-=dt
if((tap.KeyF||tap.JoyX)&&hero.punch<=0){hero.punch=.38;let e=enemies.filter(b=>b.mensch&&d2(b,P)<2.4).sort((a,b)=>d2(a,P)-d2(b,P))[0],t=!P.raum&&!e&&peds.filter(b=>b.live&&!b.ko&&d2(b,P)<2.2)[0];tone(130,.09,.05,'triangle');if(e){hero.angle=Math.atan2(e.x-P.x,P.z-e.z);let n=d2(e,P)||1;e.x+=(e.x-P.x)/n*.5;e.z+=(e.z-P.z)/n*.5;F.collide(e,.34,e.y);geraeusch('schlag');P.shake=.12;hurtFoe(e,24)}else if(t)knock(t,t.x-P.x,t.z-P.z,8)}
if(tap.KeyQ){if(P.raum)say('Drinnen fliegt nur die Lampe. Erst raus.',2);else if(!anzugBereit()){}else{lift();pulse(P.x,P.y+.4,P.z,6);tone(120,.6,.1,'triangle')}}}
function splash(){let b=W.safe(P.x,P.z,1);burst(.7,.25,1800);say('Platsch. Die Wupper ist kalt.',2.4);let c=P.car;if(c){c.x=b.x;c.z=b.z;c.y=F.ground(b.x,b.z);c.angle=b.angle;c.speed=0;P.vy=0}else land(b)}
// Fahrwerte: kraft m/s², vmax m/s, grip/brems/turbo/lenk als Faktor, feder = Härte. Eigene Werte hängen als c.fw am Auto (fahrspass.js)
const FW={kraft:12.6,vmax:45,grip:1,brems:1,turbo:1,lenk:1,feder:1},GANG=[0,7,14,22,31,42,99],renner=[],GLATT={regen:.92,schnee:.84}
function wheel(dt){
let c=P.car,[f,s]=mixed(),w=c.fw||FW,v=Math.abs(c.speed),rw=c.speed<0?-1:1
if(joy.gas)f=clamp(joy.gas,-1,1);if(axis[0]&&!on('KeyA')&&!on('KeyD'))s*=Math.pow(Math.abs(s),.4)
// von außen umgesetzt (Auftrag, Wupper, Autopilot): Schwung und Drift vergessen
if(c.wA!==c.angle||hyp(c.x-(c.wX??1e9),c.z-c.wZ)>6){c.drift=c.angle;c.gier=c.rutsch=c.vy=c.luft=0;c.fe??=c.fv=c.nick=c.roll=0;c.ky=c.y}
if(c.halt){f=s=0;c.speed=v=0}
let hand=!!on('Space')&&!c.halt,luft=c.luft>0,glatt=(GLATT[S.welt.wetter]||1)*w.grip
let turbo=f>0&&(on('ShiftLeft')||on('ShiftRight'))&&P.en>(c.turbo?.5:12);c.turbo=turbo;P.en=clamp(P.en+dt*(turbo?-26/w.turbo:9),0,100)
// Motor mit Gängen, Bremse, Rollen, Gefälle
let a=0,g0=c.gang||0;while(g0<5&&v>GANG[g0+1]){g0++;c.schalt=.13}while(g0&&v<GANG[g0]*.8)g0--;c.gang=g0;c.schalt=Math.max(0,(c.schalt||0)-dt)
if(!luft){
if(f*c.speed<0&&v>.4)a=Math.sign(f)*Math.abs(f)*27*w.brems*Math.min(1,glatt+.08)
else if(f>0){let vm=w.vmax*(turbo?1+.2*w.turbo:1),u=(v-GANG[g0])/(GANG[g0+1]-GANG[g0]);a=f*w.kraft*(turbo?1+.42*w.turbo:1)*(1-Math.pow(v/vm,1.7))*(1.1-.2*clamp(u,0,1))*(c.schalt>0?.3:1)}
else if(f<0)a=f*9*(1-v/11)
else a=-c.speed*.34-rw*Math.min(v/dt,.9)
if(!c.halt&&(f||v>1.5))a-=4.6*clamp(c.hang||0,-.4,.4)
if(hand)a-=rw*Math.min(v/dt,v<7?11:f>0?3.2:7)}
c.speed=clamp(c.speed+a*dt,-11,70);if(!f&&Math.abs(c.speed)<.15)c.speed=0
v=Math.abs(c.speed);rw=c.speed<0?-1:1
// Lenkung: je schneller, desto ruhiger. rutsch 0 = Grip, 1 = Heck kommt
c.steer=(c.steer||0)+(s-(c.steer||0))*Math.min(1,dt*(s*(c.steer||0)<=0?13:10-.1*v))
let slip=wrap(c.angle-c.drift),q=Math.abs(slip),R=c.rutsch||0
if(hand&&v>7&&rw>0)R=Math.min(1,R+dt*7);else R=Math.max(0,R-dt*(q<.2||v<5?4:f>0?.4:1.7))
c.rutsch=R
let gegen=c.steer*slip<0,rate=Math.min(2.05,v/3.4,25*glatt/Math.max(v,1))*w.lenk;if((c.klemm-=dt)>0&&f)rate=Math.max(rate,1.2)
let soll=luft?c.steer*.4:c.steer*rw*rate*(1+R*(gegen?.35:.5));if(R&&!luft){if(!gegen)soll*=1-Math.min(1,Math.pow(q/1.0,2));soll-=slip*R*(f>0?.25:1.1)}
c.gier+=(soll-c.gier)*(1-Math.exp(-dt*(luft?2:14-6*R)));c.angle+=c.gier*dt
{slip=wrap(c.angle-c.drift);let m=(31-19*R)*glatt/Math.max(v,3)*(luft?.4:1),zug=clamp(slip*(10-8*R),-m,m);c.drift+=Math.abs(zug*dt)>Math.abs(slip)?slip:zug*dt;if(R&&!luft)c.speed*=1-dt*R*sin(Math.min(q,1.57))**2*(f>0?.5:1.1)}
// Strecke in kleinen Schritten, Wände werden gestreift
let n=Math.max(1,Math.ceil(Math.abs(c.speed)*dt/.4)),stoss=0
for(let i=0;i<n;i++){let u=sin(c.drift),z0=-cos(c.drift);c.x+=u*c.speed*dt/n;c.z+=z0*c.speed*dt/n
let px=0,pz=0,wand=false,auto=null;for(let e of [1.2,-1.2]){let q={x:c.x+sin(c.angle)*e,z:c.z-cos(c.angle)*e},ox=q.x,oz=q.z;if(F.collide(q,1,c.y))wand=true
for(let o of F.parked(q.x,q.z))for(let k of [-1.1,1.1]){let dx=q.x-o.x-o.ux*k,dz=q.z-o.z-o.uz*k,d=hyp(dx,dz);if(d<1.8&&c.y<F.height(o.x,o.z)+1.4){q.x+=dx/(d||1)*(1.8-d);q.z+=dz/(d||1)*(1.8-d)}}
for(let l of [traffic,renner])for(let o of l)if(o!==c&&o.live){let dx=q.x-o.x,dz=q.z-o.z;if(Math.abs(dx)>2.1||Math.abs(dz)>2.1)continue;let d=hyp(dx,dz);if(d<2.1&&Math.abs(o.y-c.y)<1.6){q.x+=dx/(d||1)*(2.1-d);q.z+=dz/(d||1)*(2.1-d);o.x-=dx/(d||1)*.35;o.z-=dz/(d||1)*.35;auto=o}}
px+=q.x-ox;pz+=q.z-oz}
c.x+=px;c.z+=pz;let l=hyp(px,pz)
if(l>1e-4){if(v<5)c.klemm=.3;px/=l;pz/=l;let vx=sin(c.drift)*c.speed,vz=-cos(c.drift)*c.speed,vn=vx*px+vz*pz
if(vn<0&&auto){let u=sin(auto.angle),w0=-cos(auto.angle),vo=(auto.speed||0)*(u*px+w0*pz),rel=vn-vo;if(rel<0){stoss=Math.max(stoss,-rel);auto.rempler=1;auto.speed=clamp((auto.speed||0)+rel*.85*(u*px+w0*pz),0,30);auto.x+=px*rel*.03;auto.z+=pz*rel*.03;c.speed*=1-Math.min(.35,-rel/hyp(vx,vz,1)*.4);c.angle+=clamp((pz*sin(c.angle)+px*cos(c.angle))*.02,-.02,.02)}}
else if(vn<0){let vv=hyp(vx,vz)||1,k=1-Math.min(.3,-vn/vv*.28);stoss=Math.max(stoss,-vn);vx=(vx-px*vn*1.12)*k;vz=(vz-pz*vn*1.12)*k
let r=vx*sin(c.angle)-vz*cos(c.angle)<0?-1:1,nv=hyp(vx,vz);c.speed=nv*r;if(nv>.3){c.drift=Math.atan2(vx*r,-vz*r);if(-vn/vv<.85)c.angle+=clamp(wrap(c.drift-c.angle),-.09,.09)}}}
else if(wand)c.speed*=.98}
if(stoss>3.5&&!c.bump){burst(.12+stoss*.012,Math.min(.24,.05+stoss*.014),900+stoss*40);P.shake=Math.min(.45,stoss*.022);c.bump=.35;c.stoss=stoss}
else if(stoss>.4&&v>6&&Math.random()<dt*14)burst(.06,.035,2600,0,'bandpass')
v=Math.abs(c.speed)
if(v>4&&!luft)for(let b of peds)if(b.live&&!b.ko){let x=b.x-c.x,z=b.z-c.z,U=sin(c.angle),Z=-cos(c.angle);if(Math.abs(x*U+z*Z)<2.6&&Math.abs(x*Z-z*U)<1.3)knock(b,U*c.speed,Z*c.speed,Math.min(24,7+v*.6))}
c.bump=Math.max(0,(c.bump||0)-dt)
// Höhe: rollt mit, hebt an Kuppen und Treppen ab, landet auf den Federn
let b=boden(c),vg=clamp((b.g-c.y)/dt,-v*.6-1,v*.42+1)
c.hang=(b.yf-b.yb)/3*(Math.abs(b.yf-b.yb)<2.4?1:0)
if(luft){c.luft+=dt;c.vy-=17*dt;c.y+=c.vy*dt;if(c.y<=b.g){let h=Math.max(0,vg-c.vy);c.y=b.g;c.fv-=Math.min(3.2,h*.34);c.sprung={zeit:c.luft,weite:hyp(c.x-c.ax,c.z-c.az),hart:h};c.luft=0;c.vy=vg;if(h>5){c.speed*=1-Math.min(.22,(h-5)*.025);burst(.22,Math.min(.24,h*.02),420);P.shake=Math.max(P.shake,Math.min(.4,h*.028))}}}
else if(b.g<c.y-.3||v>9&&c.vy-vg>2.7){c.luft=dt;c.ax=c.x;c.az=c.z;c.vy=clamp(c.vy,0,5.5)-17*dt;c.y=Math.max(b.g,c.y+c.vy*dt)}
else{let alt=c.vy;c.y=b.g;c.vy+=(vg-c.vy)*Math.min(1,dt*16);c.fv-=clamp((c.vy-alt)*.12,-.3,.3)}
seat(c,dt,b,c.luft>0?clamp(Math.atan2(c.vy,Math.max(v,6))*.7,-.45,.4):undefined);c.model.visible=true
// Federn: Nicken, Wanken, Einfedern
let k=Math.min(1,dt*7),h=w.feder,o=c.model.children[0];c.fv+=(-150*h*c.fe-13*c.fv)*dt;c.fe=clamp(c.fe+c.fv*dt,-.15,.1);c.nick+=(clamp(a*.0042,-.085,.05)/h-c.nick)*k;c.roll+=(clamp(c.gier*c.speed*.0036,-.1,.1)/h-c.roll)*k;o.position.y=c.fe;o.rotation.x=c.nick+c.fv*.03;o.rotation.z=c.roll
c.wA=c.angle;c.wX=c.x;c.wZ=c.z
let river=F.riverAt(c.x,c.z,12);if(river&&c.y<river.y-.8&&!trocken(c))splash()
P.x=c.x;P.z=c.z;P.y=c.y;P.vx=sin(c.drift)*c.speed;P.vz=-cos(c.drift)*c.speed
c.zug=(c.zug||0)+(clamp(a,-20,18)*.045-(c.zug||0))*Math.min(1,dt*3.2);c.ky=clamp(c.ky+(c.y-c.ky)*Math.min(1,dt*(c.luft>0?5:13)),c.y-1,c.y+1.6)
if(P.look<=0){P.yaw+=wrap(c.angle-wrap(c.angle-c.drift)*.5-P.yaw)*(1-Math.exp(-dt*(4.6-1.4*c.rutsch)));P.pitch+=(.17-clamp(c.hang,-.3,.3)*.3-P.pitch)*dt*3}
if(tap.KeyQ&&!c.halt&&anzugBereit())lift()}
function ride(dt){let t=P.train,p=W.onRail(t.s,W.gleis(t.s,t.dir));P.x=p.x;P.z=p.z;P.y=p.y-3;P.vx=p.ux*t.dir*t.v;P.vz=p.uz*t.dir*t.v
if(P.look<=0)P.yaw+=wrap(Math.atan2(p.ux*t.dir,-p.uz*t.dir)-P.yaw)*Math.min(1,dt*1.6)
if(tap.KeyV)P.aussen=!P.aussen
if(tap.KeyQ&&anzugBereit()){lift();say('Absprung!',1.2)}}
// ---------- Schwebebahn-Betrieb ----------
for(let i=0;i<14;i++){let t=W.createTrain();trains.push({...t,s:80+i*(W.railLength-200)/14,dir:i%2?1:-1,v:0,wait:0,next:null})}
function runTrains(dt){
for(let t of trains){
let sicht=d2(W.onRail(t.s),mitte)<1800;t.g.visible=sicht;if(!S.welt.strom&&!movie){t.v=0;if(sicht)t.place(t.s,t.dir*2,t.dir);continue}
if(t.wait>0){t.wait-=dt;t.v=0}else{let st=W.stations.filter(s=>(s.s-t.s)*t.dir>0&&s!==t.last).sort((a,b)=>Math.abs(a.s-t.s)-Math.abs(b.s-t.s))[0],d=st?Math.abs(st.s-t.s):1e9,want=Math.min(17,.12+Math.sqrt(3*d)),ende=st===W.stations[0]||st===W.stations.at(-1),vor=trains.some(o=>{let q=(o.s-t.s)*t.dir;return o!==t&&q>0&&(o.dir===t.dir?q<34:ende&&q<95&&Math.abs(o.s-st.s)<52)});if(vor)want=0;t.v+=clamp(want-t.v,-6*dt,2.6*dt);t.s+=t.dir*Math.min(d,t.v*dt)
if(st&&Math.abs(st.s-t.s)<.02){t.s=st.s;if(st===W.stations[0]&&t.dir<0||st===W.stations.at(-1)&&t.dir>0)t.dir=-t.dir;t.v=0;t.wait=t===P.train?7:4.5;t.last=st;t.at=st;if(t===P.train)say(st.name+' · E aussteigen',4)}else if(!t.last||Math.abs(t.last.s-t.s)>14)t.at=null}
if(sicht)t.place(t.s,t.dir*2,t.dir)}}

// ---------- Orte, Kronen, Kurierjobs ----------
// Fluganzug: gibt es erst nach dem Bau (Flag anzug), lässt sich ablegen und liegt dann im Kofferraum
const tornister=group(hero.torso);box(tornister,0x1d2634,0,.3,.2,.34,.4,.14);for(let s of [-1,1])cyl(tornister,0xff7a28,s*.12,.22,.24,.07,.34,8,.75);box(tornister,flat(0x5dffff),0,.34,.28,.12,.12,.02);bake(tornister)
const amAuto=()=>getaway.live&&d2(getaway,P)<6||P.mode==='car'&&P.car===getaway,beimSchrank=()=>P.raum&&['seb_bude','bude','werkstatt'].includes(P.raum.id)
function anziehen(an){S.anzugAus=!an;geraeusch('schalter');tone(an?520:300,.25,.05,'triangle');say(an?'Anzug sitzt. Q hebt ab.':'Anzug abgelegt. Er liegt im Kofferraum, Q am Auto zieht ihn wieder an.',3);save()}
function anzugBereit(){if(!S.flags.anzug){say('Fliegen? Womit denn? Noch hast du nur ein Auto.',2.4);return false}
if(!S.anzugAus)return true;if(Q?.brauchtFlug?.()||amAuto()||beimSchrank()){anziehen(true);return false}say('Dein Anzug liegt im Kofferraum. T holt das Auto.',2.4);return false}
const rico=passant(),ricoAt=W.safe(196,1262,0);rico.x=ricoAt.x;rico.z=ricoAt.z;rico.y=W.ground(rico.x,rico.z);rico.angle=PI
const crownsAt=KRONEN.map(([name,x,z],i)=>({name,x,z,i}))
for(let c of crownsAt){let g=group(scene);cyl(g,0xffc928,0,0,0,.62,.3,14,1);for(let j=0;j<5;j++){let a=j*TAU/5;cyl(g,0xffc928,sin(a)*.55,.42,cos(a)*.55,.2,.7,5,.05)}cyl(g,flat(0xfff0a0),0,0,0,.4,.5,10);bake(g);g.scale.setScalar(1.7);c.g=g;c.y=W.floor(c.x,c.z,1e4)+2.2;g.position.set(c.x,c.y,c.z)}
const rings=[hoop(),hoop(),hoop()],mark=new T.Mesh(new T.CylinderGeometry(1,1,60,28,1,true),flat(0xffdc39,null,{transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false,alphaMap:texture(4,256,c=>{let g=c.createLinearGradient(0,256,0,0);g.addColorStop(0,'#fff');g.addColorStop(.12,'#bbb');g.addColorStop(.45,'#555');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,4,256)})}));scene.add(mark);mark.visible=false
const goal=()=>P.raum?Q?.zielDrin?.()||null:WESTEND.wegpunkt||Q?.ziel?.()||(job?{x:job.to.x,z:job.to.z,y:W.ground(job.to.x,job.to.z)}:null)
// Weihnachtsmärkte: Buden, Baum, Lichter, Leute
const maerkte=[],budenRund=[],lichtB=flat(0xffd27a),lichtR=flat(0xff5a4a),lichtG=flat(0x6dff9a)
for(let [id,name] of [['laurentius','Weihnachtsmarkt am Laurentiusplatz'],['altermarkt','Weihnachtsmarkt am Alten Markt'],['doeppersberg','Weihnachtsmarkt am Döppersberg'],['remscheid','Weihnachtsmarkt am Rathaus Remscheid'],['vohwinkel_markt','Weihnachtsmarkt Vohwinkel']]){
let o=ORTE[id],best=null;for(let v=0;v<160;v++){let w=v*2.4,r=Math.sqrt(v)*5.5,x=o[1]+sin(w)*r,z=o[2]+cos(w)*r,n=0;for(let i=0;i<12;i++)for(let k of [0,6,12]){let a=x+sin(i*TAU/12)*k,b=z+cos(i*TAU/12)*k,f=W.roadAt(a,b,1);if(!W.houseAt(a,b)&&!(f&&f.d<.8)&&!W.riverAt(a,b,13)&&Math.abs(W.height(a,b)-W.height(x,z))<1.6)n++}if(!best||n>best.n)best={x,z,n};if(n===36)break}
let m={x:best.x,z:best.z,name,buden:[],g:group(scene)},g=m.g;maerkte.push(m)
let y0=W.height(m.x,m.z);cyl(g,0x5a4030,m.x,y0+1,m.z,.3,2.4,7);for(let k=0;k<4;k++)cyl(g,0x1f4a2c,m.x,y0+2.6+k*1.7,m.z,2.5-k*.55,2.4,9,.08);for(let k=0;k<46;k++){let h=k/46,a=k*2.4,r=2.35*(1-h)*.93;box(g,[lichtB,lichtR,lichtG][k%3],m.x+sin(a)*r,y0+1.8+h*6.6,m.z+cos(a)*r,.13,.13,.13)}box(g,lichtB,m.x,y0+9.3,m.z,.5,.5,.5)
for(let i=0;i<9;i++){let a=i*TAU/9,x=m.x+sin(a)*10.5,z=m.z+cos(a)*10.5,f=W.roadAt(x,z,1);if(W.houseAt(x,z)||f&&f.d<1.4||W.riverAt(x,z,13)||Math.abs(W.height(x,z)-y0)>2.2)continue
let y=W.height(x,z),b=group(g,x,y,z);b.rotation.y=a+PI;let col=[0x7a2f28,0x2f5a3c,0x6b4a2c][i%3]
box(b,0x5b4029,0,.55,1.1,3,1.1,.12);box(b,0x6d4e33,0,1.1,1.15,3.1,.08,.55);box(b,0x5b4029,0,1.2,-1,3,2.4,.1);for(let q of [-1,1])box(b,0x5b4029,q*1.5,1.2,0,.1,2.4,2.1);for(let q of [-1,1]){let d=box(b,col,0,2.75,q*.72,3.5,.08,1.75);d.rotation.x=q*.5}
box(b,lichtB,0,2.28,.95,2.7,.07,.07);for(let k=0;k<7;k++)box(b,[lichtB,lichtR,lichtG][k%3],-1.5+k*.5,2.45,1.45,.09,.09,.09);for(let k=0;k<5;k++)box(b,[0xd8a24a,0xb84a30,0xe8dcc0,0x8a5a30,0xc93a3a][(k+i)%5],-1.1+k*.55,1.24,1.1,.34,.2,.3)
m.buden.push({x,z,y,vx:x-sin(a)*2.6,vz:z-cos(a)*2.6,was:['Reibekuchen','Kinderpunsch','Gebrannte Mandeln','Bergische Waffel','Bratwurst','Glühwein','Champignons','Lebkuchen','Kakao'][i]});budenRund.push({x,z})}
bake(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
const markt=()=>maerkte.find(m=>d2(m,P)<150)
let actText='';const act=t=>actText=t

// ---------- Waffen, Aktionen ----------
function weapons(dt){
P.fire-=dt;P.rocket-=dt;P.shoot-=dt
lock=null;if(P.mode==='bahn')return
let best=1e9,ux=sin(P.yaw),uz=-cos(P.yaw)
let test=(e,y,max)=>{let x=e.x-P.x,z=e.z-P.z,d=hyp(x,z,y-P.y),f=(x*ux+z*uz)/(hyp(x,z)||1);if(d<max&&(f>.72||e.boss&&f>.3)&&d*(2-f)<best){best=d*(2-f);lock=e}}
if(P.mode!=='car'){for(let e of enemies)test(e,e.y,e.mensch?70:280);if(!lock&&P.mode==='foot'&&!P.raum&&!enemies.length&&keys.Fire)for(let e of peds)if(e.live&&!e.ko){let x=e.x-P.x,z=e.z-P.z;if((x*ux+z*uz)/(hyp(x,z)||1)>.965)test(e,P.y,45)}}
let hold=P.mode==='air'&&(keys.KeyF||joy.KeyF)||keys.Mouse||P.mode==='foot'&&joy.Fire
if(hold&&P.fire<=0&&P.mode!=='car'){P.fire=P.mode==='air'?.12:.24;P.shoot=.16
let from={x:P.x+cos(P.yaw)*.5,y:P.y+1.4,z:P.z+sin(P.yaw)*.5},far=P.mode==='air'?160:60,to=lock?{x:lock.x,y:lock.mensch||!lock.max?lock.y+1.1:lock.y,z:lock.z}:{x:P.x+ux*far*cos(P.pitch),y:P.y+1.4-sin(P.pitch-.08)*far,z:P.z+uz*far*cos(P.pitch)}
let r=F.ray(from,to),hit=r>.97;if(!hit)to={x:from.x+(to.x-from.x)*r,y:from.y+(to.y-from.y)*r,z:from.z+(to.z-from.z)*r}
beam(from,to,false,.15,.1);tone(820,.12,.04,'triangle');if(hit&&lock){pulse(to.x,to.y,to.z,1.4,true);lock.max?hurtFoe(lock,14):knock(lock,ux,uz,12)}else if(r<1)pulse(to.x,to.y,to.z,1)
if(P.mode==='foot'){hero.angle=P.yaw;hero.punch=.3}}
if((tap.KeyG||tap.JoyX&&P.mode==='air')&&P.rocket<=0&&lock&&P.mode!=='car'){P.rocket=3.2;for(let i=0;i<5;i++)rocket(P,lock,false,i);tone(236,.31,.07,'sawtooth')}}
function actions(){
tornister.visible=!!S.flags.anzug&&!S.anzugAus
if(tap.KeyH&&P.mode==='foot'&&S.flags.anzug){if(S.anzugAus)anzugBereit();else anziehen(false)}
if(P.raum&&S.anzugAus&&beimSchrank()&&tap.KeyQ){anzugBereit();tap.KeyQ=0}
if(Q?.aktion?.())return
if(rufe('zuerst'))return
if(P.mode==='car'){if(Math.abs(P.car.speed)<7){act('Aussteigen');if(tap.KeyE){let c=P.car,o={x:c.x-cos(c.angle)*1.9,z:c.z-sin(c.angle)*1.9};leave();W.collide(o,.35,c.y);P.mode='foot';P.x=o.x;P.z=o.z;P.vx=P.vz=P.vy=0;P.y=W.floor(o.x,o.z,c.y+.5);tap.KeyE=0;geraeusch('tuer')}}
if(tap.KeyR){let t=radio(++S.sender);say('♪ '+t.name,2.5)}return}
if(P.mode==='bahn'){let t=P.train;if(t.wait>0&&t.at){act('Aussteigen · '+t.at.name);if(tap.KeyE){land(W.ausstieg(t.at,t.dir))}}return}
if(P.mode!=='foot')return
if(P.raum){let R=P.raum;if(hyp(R.ausgang.x-P.x,R.ausgang.z-P.z)<1.7){act('Rausgehen');if(tap.KeyE)raus();return}
let a=bewohner.filter(a=>d2(a,P)<2.3).sort((a,b)=>d2(a,P)-d2(b,P))[0];if(a){let w=a===bewohner[0]&&a.id==='passant';act(w?'Bestellen · 3 €':'Reden · '+(LEUTE[a.id]?.name||'Gast'));if(tap.KeyE){a.angle=Math.atan2(P.x-a.x,a.z-P.z);plaudern(a,w?'wirt':a.id);if(w&&S.cash>=3){S.cash-=3;P.hp=P.en=100;geraeusch('kasse')}tap.KeyE=0}}return}
if(tap.KeyT)rufAuto()
for(let id in RAEUME){let t=tueren[id];if(t&&d2(t,P)<2.4&&Math.abs(t.y-P.y)<3){act('Reingehen · '+RAEUME[id].name);if(tap.KeyE){enter(id,t);tap.KeyE=0}return}}
if(!Q?.aktiv&&!job&&d2(P,rico)<3.2){act('Kurierjob annehmen');if(tap.KeyE){let to=stelle(pick(Object.keys(ORTE).filter(k=>{let d=hyp(ORTE[k][1]-P.x,ORTE[k][2]-P.z);return d>350&&d<3500}))),d=W.route(P,to)?.length||d2(to,P)*1.5;job={to,t:Math.round(d/11+26),pay:Math.round(d*.25/10)*10};say('Rico: „'+pick(['Heiß und fettig, also gib Gas.','Frag nicht, was drin ist. Es ist Pizza.','Der Kunde zahlt gut und wartet schlecht.'])+'“',3.4);tap.KeyE=0;return}}
if(rufe('klau'))return
let c=traffic.filter(c=>c.live&&d2(c,P)<3.6&&Math.abs(c.y-P.y)<2).sort((a,b)=>d2(a,P)-d2(b,P))[0]
if(c){act('Einsteigen');if(tap.KeyE){if(!c.stolen&&c!==getaway)wanted(1,c.polizei?'polizei':'diebstahl',c);einsteigen(c)}return}
{let nah=W.haltBei(P.x,P.z),s=nah?.st;if(s){if(!S.welt.strom){act('Kein Strom · Die Schwebebahn steht');return}act('Schwebebahn nehmen · '+s.name);if(tap.KeyE){let v=nah.v,ri=s===W.stations[0]?1:s===W.stations.at(-1)?-1:v,t=trains.filter(t=>t.dir===ri).reduce((a,b)=>Math.abs(a.s-s.s)<Math.abs(b.s-s.s)?a:b);t.s=s.s;t.last=t.at=s;t.wait=2.5;t.v=0;P.train=t;P.mode='bahn';P.look=0;let r=W.onRail(t.s);P.yaw=Math.atan2(r.ux*t.dir,-r.uz*t.dir);say('Richtung '+(t.dir>0?'Oberbarmen':'Vohwinkel')+' ab '+s.name+' · Q springt ab',3)}return}}
let a=peds.filter(a=>a.live&&!a.ko&&a.flee<=0&&d2(a,P)<2.1&&Math.abs(a.y-P.y)<2)[0];if(a){act('Anquatschen');if(tap.KeyE){a.plausch=3.5;plaudern(a,S.welt.strom?'passant':pick(['passant','dunkel']));tap.KeyE=0}return}
let bu=markt()?.buden.find(b=>d2(b,P)<3.4);if(bu){act(bu.was+' · 4 €');if(tap.KeyE){tap.KeyE=0;if(S.cash<4)say('Nicht genug Geld.',1.5);else{S.cash-=4;P.hp=P.en=100;geraeusch('kasse');say(pick(['Heiß! Heiß! Heiß! … Geil.','Schmeckt wie früher.','Drei Kilo Puderzucker, null Reue.','Frohe Weihnachten, sagt der Mann in der Bude.']),2.4)}}return}
if(frameNo%6===0)vorLaden=W.ladenTuer(P.x,P.z,P.y)
if(vorLaden){let n=(vorLaden.b.shop-1)%15;act('Reingehen · '+ladenName[n]);if(tap.KeyE){enter(laden[n],vorLaden,ladenName[n]);tap.KeyE=0}}}
let vorLaden=null
function plaudern(a,id){let l=(PLAUDERN[id]||PLAUDERN.passant).filter(z=>S.flags.anzug||!/Anzug|flieg/i.test(z));a.nr=(a.nr??Math.random()*l.length|0)+1;untertitel(LEUTE[id]?.name&&id!=='passant'?id:null,l[a.nr%l.length]);a.spricht=true;setTimeout(()=>a.spricht=false,2400);piepsen(id)}
function einsteigen(c){P.car=c;P.mode='car';c.live=c.stolen=true;c.drift=c.angle;c.speed=0;P.yaw=c.angle;P.look=0;geraeusch('tuer')}
/** Eigenes Auto auf die nächste Straße stellen */
function rufAuto(still){if(P.raum||P.car===getaway)return;let s=W.safe(P.x,P.z,1);if(!s||d2(s,P)>260){if(!still)say('Hier kommt kein Auto hin.',2);return}Object.assign(getaway,{x:s.x,z:s.z,y:W.ground(s.x,s.z,W.height(s.x,s.z)+1),angle:s.angle,speed:0,live:true,stolen:true,r:null,fall:0});for(let c of traffic)if(c!==getaway&&d2(c,getaway)<7)c.live=false;seat(getaway,1);getaway.model.visible=true;if(!still)say('Dein gelber Wagen steht '+Math.round(d2(s,P))+' m weiter.',2.4)}

function crowns(){for(let c of crownsAt){let got=S.crowns.includes(c.i);c.g.visible=!got;if(got)continue;c.g.rotation.y=time*1.6;if(hyp(c.x-P.x,c.z-P.z,c.y-P.y-1)<5){S.crowns.push(c.i);S.cash+=200;pulse(c.x,c.y,c.z,8);for(let i=0;i<4;i++)tone(520*(1+i*.25),.2,.05,'sine',i*.07);say('♛ '+c.name+' · +200 € · '+S.crowns.length+' / '+crownsAt.length,3);save()}}}
function jobs(dt){if(!job)return;job.t-=dt;if(d2(P,job.to)<11&&P.mode!=='air'){S.cash+=job.pay;S.jobs++;say(job.to.name+' beliefert · +'+job.pay+' €',3);geraeusch('kasse');job=null;save()}else if(job.t<=0){job=null;say('Zu spät, die Pizza ist kalt. Rico hat Neues.',3)}}

// ---------- Filmszenen ----------
const kopfV=V(0,0,0)
const piep={};function piepsen(id){let h=piep[id]??=[...(id||'x')].reduce((a,c)=>a+c.charCodeAt(0)*7,0)%9,b=id==='erna'?330:id==='mike'?120:id==='stahl'||id==='mira'||id==='polizist'?270:150+h*12;for(let i=0;i<5;i++)tone(b*(1+Math.random()*.25),.055,.022,'triangle',i*.075,.9)}
let utT=0,utL=[];function untertitel(wer,t,s){$('untertitel').className='an';$('untertitel').firstChild.textContent=wer?LEUTE[wer]?.name||'':'';$('untertitel').firstChild.style.color=LEUTE[wer]?.farbe||'#fff';$('untertitel').lastChild.textContent=t;utT=s||2+t.length*.05}
function funk(zeilen){utL=[...zeilen]}
/** Bilder: [{wer,t,ort|raum,punkt,mit,haltung,kamera,effekt}] */
function play(bilder,done,opt={}){
if(P.car){P.car.speed=0}P.auto=false;for(let k in keys)keys[k]=0;document.exitPointerLock?.();movie={list:bilder,i:0,t:0,done,cast:new Map(),key:null,...opt};document.body.className='movie';$('film').hidden=false;$('hud').hidden=false;untertitelAus();show()}
const untertitelAus=()=>{$('untertitel').className='';utT=0}
const freiePunkte=['wirt','a','b','c','d','c2','e','sofa','tisch','sitz']
function show(){
let m=movie,s=m.list[m.i],key=s.raum?'r:'+s.raum:s.ort?'o:'+s.ort:m.key||'hier';m.t=0;m.len=2.6+(s.t||'').length*.058
if(key!==m.key){m.key=key;for(let a of m.cast.values())a.model.visible=false;m.cast.clear();if(m.R&&m.R!==P.raum)m.R.g.visible=false;m.R=null
if(s.raum)m.R=baueRaum(s.raum);else if(key==='hier'&&P.raum)m.R=P.raum
if(m.R){let R=m.R;R.g.visible=true;R.licht(S.welt.strom);m.base={...R.punkte.wirt,y:R.y}}else{let q=s.ort?{...stelle(s.ort)}:P.mode==='foot'?{x:P.x,z:P.z,y:P.y,angle:P.yaw}:W.safe(P.x,P.z);q.y??=W.height(q.x,q.z);m.base=q;let far=d2(q,mitte)>150;W.stream(q.x,q.z,far?200:90)}
blende(.3)}
m.riese=!!(Q?.riese&&s.ort==='uellendahl');boss.visible=m.riese;if(m.riese){boss.position.set(m.base.x,m.base.y+44,m.base.z);boss.scale.setScalar(4.4)}
let B=m.base,R=m.R,ids=[...new Set([s.wer,...(s.mit||[])].filter(Boolean))],sitzt=['sitzen','zocken'].includes(s.haltung)
let belegt=n=>[...m.cast.values()].some(a=>a.platz===n)
for(let id of ids){let a=m.cast.get(id),neu=!a;if(neu){a=id==='lakuee'?hero:id==='passant'?m.passant??=passantF():id==='schlaeger'?figur('schlaeger'):figur(id);m.cast.set(id,a);a.down=0;a.ko=0;a.platz=null}
if(R){let n=id===s.wer&&s.punkt&&R.punkte[s.punkt]?s.punkt:null;if(id===s.wer&&sitzt&&!R.punkte[n||a.platz]?.sitz)n=['sofa','sitz','c2','stuhl2','stuhl3','sessel','sitz2','bank'].find(k=>R.punkte[k]?.sitz&&!belegt(k))||n
if(n&&belegt(n)&&a.platz!==n){let x=[...m.cast.values()].find(x=>x.platz===n);x.platz=freiePunkte.find(k=>R.punkte[k]&&!belegt(k)&&k!==n)||n;let q=R.punkte[x.platz];x.x=q.x;x.z=q.z;x.sitz=q.sitz}
if(!n&&!a.platz)n=freiePunkte.filter(k=>k!=='wirt'||id!=='lakuee').find(k=>R.punkte[k]&&!belegt(k))||'a'
if(n){let q=R.punkte[n];a.platz=n;a.x=q.x;a.z=q.z;a.angle=q.angle||0;a.sitz=q.sitz;a.y=R.y}
if(id===s.wer&&s.haltung==='liegen'&&R.liegen){let q=R.liegen[Object.keys(R.liegen)[0]];a.x=q.x;a.z=q.z;a.angle=q.angle;a.y=R.y+q.y;a.sitz=0}}
else if(neu){let n=m.cast.size-1,w=(B.angle||0)+n*2.1,q={x:B.x+sin(w)*(n?1.5:.0),z:B.z-cos(w)*(n?1.5:.0)};W.collide(q,.4,B.y);a.x=q.x;a.z=q.z;a.y=W.ground(q.x,q.z,B.y+1);a.angle=w+PI;a.sitz=0;a.platz='frei'+n}
if(id!==s.wer)a.halt=null;a.model.visible=true}
let sp=m.cast.get(s.wer);if(sp){sp.halt=s.haltung||'reden';let o=[...m.cast.values()].filter(a=>a!==sp);for(let a of o)if(!a.sitz)a.angle=Math.atan2(sp.x-a.x,a.z-sp.z);if(o[0]&&!sp.sitz&&s.haltung!=='liegen')sp.angle=Math.atan2(o[0].x-sp.x,sp.z-o[0].z)}
m.sp=sp;m.w0=(sp?.angle??B.angle??0);m.seite=m.i%2?-1:1
$('speaker').textContent=s.wer?LEUTE[s.wer]?.name||s.wer:'';$('speaker').style.color=LEUTE[s.wer]?.farbe||'#fff';$('txt').style.fontStyle=s.wer?'':'italic';m.voll=s.t||'';$('txt').textContent='';if(s.wer)piepsen(s.wer)
$('wahl').hidden=!m.wahl;$('filmknopf').hidden=!!m.wahl;if(m.wahl)zeigeWahl(m)
if(s.effekt==='blitz'){$('blitz').style.opacity=1;m.blitz=.25;geraeusch('strom_an')}if(s.effekt==='dunkel'){blende(1.1)}if(s.effekt==='wackeln'){m.wackel=1.2;boom(.5)}}
let filmP=null;const passantF=()=>filmP??=passant()
function zeigeWahl(m){let e=$('wahl');e.replaceChildren();m.pick=-1;m.wahl.forEach((o,i)=>{let b=document.createElement('button'),n=document.createElement('i');n.textContent=i+1;b.append(n,o.t);let arm=o.geld<0&&S.cash<-o.geld;if(arm)b.append(' (zu wenig Geld)');b.disabled=arm;b.onclick=()=>waehle(i);e.append(b)});if([...e.children].every(b=>b.disabled))e.children[0].disabled=false}
function waehle(i){let m=movie;if(!m?.wahl||m.t<.35||$('wahl').children[i]?.disabled||!m.wahl[i])return;tone(690,.1,.05);let o=m.wahl[i],cb=m.done;filmEnde();cb(o,i)}
const filmAus={zeit:-9,ort:{}}
function filmEnde(){let m=movie;movie=null;filmAus.zeit=time;{let [a,...b]=m.key.split(':'),o=b.join(':');filmAus.ort=a==='r'?{raum:o}:a==='o'?{ort:o}:P.raum?{raum:P.raum.id}:{}}for(let a of m.cast.values())a.model.visible=false;if(m.R&&m.R!==P.raum)m.R.g.visible=false;hero.sitz=0;if(!enemies.some(e=>e.boss))boss.visible=false;document.body.className='';$('film').hidden=true;$('blitz').style.opacity=0;for(let a of bewohner)a.model.visible=!!P.raum;for(let a of begleiter)a.weg=true;blende(.25)}
function next(alles){let m=movie;if(!m||m.wahl||m.t<.2)return;if(!alles&&m.t<m.voll.length/62){m.t=m.voll.length/62;return}if(!alles&&++m.i<m.list.length)show();else{filmEnde();m.done();if(!movie&&ready)fang()}}
const fang=()=>{if(WESTEND.mausFrei)return;try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}
$('next').onclick=()=>{wake();next()};$('skip').onclick=()=>next(true)
function film(dt){
let m=movie,s=m.list[m.i],R=m.R,zeit=s.effekt==='zeitlupe'?.35:1;m.t+=dt*WESTEND.wahl.rede;let u=m.t,B=m.base,sp=m.sp
let n=Math.floor(u*62);if(n<m.voll.length+3)$('txt').textContent=m.voll.slice(0,n)
for(let [id,a] of m.cast){a.spricht=a===sp&&n<m.voll.length+10;poseAt(a,dt*zeit,0,a.y,a.halt||'stehen',a.sitz)}
if(m.blitz>0&&(m.blitz-=dt)<=0)$('blitz').style.opacity=0
let c=sp||[...m.cast.values()][0]||B,k=s.kamera||'halb',kopf=c===B?c.y+1.2:(c.head.getWorldPosition(kopfV),kopfV.y+.1),w=m.w0,l,h=0,blick=kopf-.06
if(!sp&&k==='nah')k='halb'
if(k==='nah'){w+=.42*m.seite+u*.012;l=1.45;blick-=.06}else if(k==='halb'){w+=.62*m.seite+u*.02;l=2.5;blick-=.25}else if(k==='schwenk'){w+=-.7+u*.13;l=R?3.2:4.4;blick-=.2}
else if(k==='boden'){w+=.35*m.seite;l=2.3;h=-1.15}else if(k==='drohne'){w+=.5+u*.06;l=R?4.2:58+u*2;h=R?1.4:36}else if(k==='total'){w+=.8*m.seite+u*.03;l=R?4.8:10;h=R?.7:2.6;blick-=.4}
else if(k==='schulter'){let o=[...m.cast.values()].find(a=>a!==c);if(o){let d=d2(o,c)||1;w=Math.atan2(o.x-c.x,c.z-o.z)+.32*m.seite;l=d+1.1;h=.22}else{w+=.5;l=2.4}}else{w+=.6;l=2.6}
if(m.riese&&!sp){let r=(k==='drohne'?92:62)-u,a=w+u*.04,x=B.x+sin(a)*r,q=B.z-cos(a)*r;boss.position.y=B.y+44+sin(time)*1.5;boss.rotation.y=PI-a;camera.position.set(x,Math.max(B.y+(k==='boden'?11:30),W.floor(x,q,1e4)+3),q);if(m.wackel>0){m.wackel-=dt;camera.position.y+=cos(time*77)*.3*m.wackel}camera.lookAt(B.x,boss.position.y-4,B.z);camera.fov=52;camera.updateProjectionMatrix();if(!m.wahl&&u>m.len+1.2&&!WESTEND.wahl.selbst)next();return}
let e={x:c.x,y:kopf,z:c.z},z={x:c.x+sin(w)*l,y:kopf+h,z:c.z-cos(w)*l};if(!R)z.y=Math.max(z.y,W.height(z.x,z.z)+.3)
let q=R?R.ray(e,z):W.ray(e,z,.15,.25);if(q<.6&&k!=='drohne'){let best=q;for(let i=1;i<9;i++){let v=w+(i%2?1:-1)*Math.ceil(i/2)*.5,y={x:c.x+sin(v)*l,y:z.y,z:c.z-cos(v)*l},r=R?R.ray(e,y):W.ray(e,y,.15,.25);if(r>best+.1){best=r;z=y;q=r;m.w0+=v-w;break}}}
if(k==='drohne'&&!R){q=1;z.y=Math.max(z.y,W.floor(z.x,z.z,1e4)+6)}
q=Math.max(.12,q*.94);camera.position.set(e.x+(z.x-e.x)*q,e.y+(z.y-e.y)*q,e.z+(z.z-e.z)*q);if(m.wackel>0){m.wackel-=dt;camera.position.x+=sin(time*90)*.04*m.wackel;camera.position.y+=cos(time*77)*.05*m.wackel}
camera.lookAt(c.x,blick,c.z);let f=k==='nah'?38:k==='drohne'?52:46;if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}
if(!m.wahl&&u>m.len+1.2&&!WESTEND.wahl.selbst)next()}
/** Entscheidung: frage mit Antworten */
function frage(wer,t,opts,cb){let k=time-filmAus.zeit<.6?filmAus.ort:P.raum?{raum:P.raum.id}:{};play([{wer,t,...k,mit:wer==='lakuee'?[]:['lakuee'],kamera:'halb'}],cb,{wahl:opts})}
function karte(klein,gross,text='',s=4){$('karteikarte').children[0].textContent=klein;$('karteikarte').children[1].textContent=gross;$('karteikarte').children[2].textContent=text;$('karteikarte').className='an';karteT=s}let karteT=0

// ---------- Abspann ----------
let credits=null
function abspann(done){if(movie||spielt){setTimeout(()=>abspann(done),900);return}let e=$('abspann').firstChild;e.replaceChildren();for(let b of ABSPANN){let h=document.createElement('h2');h.textContent=b.kopf;e.append(h);for(let z of b.zeilen){let p=document.createElement('p');p.textContent=z;e.append(p)}}
$('abspann').hidden=false;$('hud').hidden=true;$('pause').hidden=true;paused=false;document.exitPointerLock?.();credits={t:0,done,y:innerHeight,orte:['doeppersberg','oelberg','stadthalle','zoo','muengsten','remscheid','ronsdorf','barmen','vohwinkel']}}
function abspannEnde(){let c=credits;if(!c)return;credits=null;$('abspann').hidden=true;$('hud').hidden=false;c.done?.()}
$('abweg').onclick=abspannEnde
function rollen(dt){let c=credits,e=$('abspann').firstChild;c.t+=dt;c.y-=dt*Math.max(46,innerHeight*.062);e.style.transform='translateY('+c.y+'px)';let i=Math.floor(c.t/11)%c.orte.length,o=stelle(c.orte[i]),w=c.t*.09+i,l=95;if(c.i!==i){c.i=i;blende(.5);W.stream(o.x,o.z,200)}
let x=o.x+sin(w)*l,z=o.z+cos(w)*l;camera.position.set(x,Math.max(o.y+38,W.floor(x,z,1e4)+8),z);camera.lookAt(o.x,o.y+8,o.z);if(c.y<-e.offsetHeight-60)abspannEnde()}

// ---------- Kamera und Bild ----------
let camLen=5
const BUG=14
function chase(dt){
let m=P.mode,len=m==='air'?7+P.lean*1.6+(P.boost?2:0):m==='car'?7+Math.abs(P.car.speed)*.045+(P.car.zug||0):m==='bahn'?17:P.raum?2.5:3.7,h=m==='air'?2.1:m==='car'?1.7:m==='bahn'?1:1.5,off=m==='foot'?.5:0
if(m==='bahn'){let t=P.train,q=W.onRail(t.s+t.dir*(P.aussen?-9:BUG),P.aussen?t.dir*-11:0);
if(P.aussen){// Außenkamera: rückt vor Häusern ans Gerüst heran und steigt dabei höher
let o=W.onRail(t.s-t.dir*9,0),von={x:o.x,y:o.y+4,z:o.z},k=1;for(let e=1;e>.15;e-=.12){let z={x:o.x+(q.x-o.x)*e,y:o.y+1.5+(1-e)*4.5,z:o.z+(q.z-o.z)*e};if(W.ray(von,z,1.2,1)===1){k=e;break}k=0}
t.kam=t.kam===undefined||k<t.kam?k:t.kam+(k-t.kam)*Math.min(1,dt*1.5);k=t.kam;q={x:o.x+(q.x-o.x)*k,y:o.y+(1-k)*4.5,z:o.z+(q.z-o.z)*k};let b=W.deckAt(q.x,q.z);if(b>q.y+.6&&b<q.y+3.5)q.y=b+.7}
camera.position.set(q.x,q.y+(P.aussen?1.5:-2.7)+sin(time*1.7)*.02,q.z);camera.rotation.order='YXZ';camera.rotation.set(-(P.pitch-.05),-P.yaw+(P.aussen?t.dir*-.42*t.dir:0),0);let f=P.aussen?62:72;if(Math.abs(f-camera.fov)>.05){camera.fov=f;camera.updateProjectionMatrix()}hero.model.visible=suit.root.visible=false;return}
let base={x:P.x+cos(P.yaw)*off,y:(m==='car'?P.car.ky??P.y:P.y)+h,z:P.z+sin(P.yaw)*off},cp=cos(P.pitch),to={x:base.x-sin(P.yaw)*cp*len,y:base.y+sin(P.pitch)*len,z:base.z+cos(P.yaw)*cp*len}
let k=F.ray(base,to,.25,.3)*len;camLen=k<camLen?k:camLen+(k-camLen)*Math.min(1,dt*5);let l=Math.max(.4,camLen)
camera.position.set(base.x-sin(P.yaw)*cp*l,Math.max(base.y+sin(P.pitch)*l,(P.raum?P.raum.y:W.ground(to.x,to.z,base.y+1))+.25),base.z+cos(P.yaw)*cp*l)
if(P.shake>0){P.shake-=dt;let q=WESTEND.wahl.wackel;camera.position.x+=P.shake*.3*q*sin(time*157);camera.position.y+=P.shake*.25*q*cos(time*132)}
camera.rotation.order='YXZ';camera.rotation.set(-P.pitch,-P.yaw,0)
let fov=(innerWidth<innerHeight?74:62)+WESTEND.wahl.weit+WESTEND.wahl.wackel*((P.boost&&m==='air'?16:0)+(m==='car'?Math.abs(P.car.speed)*.3+(P.car.turbo?7:0):0));if(Math.abs(fov-camera.fov)>.05){camera.fov+=(fov-camera.fov)*Math.min(1,dt*6);camera.updateProjectionMatrix()}
hero.model.visible=m==='foot'&&l>.8;suit.root.visible=m==='air';if(m==='air')suit.animate({x:P.x,y:P.y-.1,z:P.z,heading:P.heading,lean:P.lean*.8,bank:P.bank,roll:P.roll,boost:P.boost,shoot:P.shoot},time)}

// ---------- Himmel, Wetter, Licht ----------
sky.visible=false
const hu={zenit:{value:new T.Color()},rand:{value:new T.Color()},glut:{value:new T.Color()},wolke:{value:new T.Color()},sonne:{value:V(.25,.2,-1).normalize()},nacht:{value:0},dicht:{value:.5},zeit:{value:0}}
const himmel=himmelBau(hu);scene.add(himmel)
const hemi=scene.children.find(o=>o.isHemisphereLight),strahler=new T.SpotLight(0xfff0d2,0,70,.62,.6,1.2);scene.add(strahler,strahler.target)
const warm1=new T.PointLight(0xffb45a,0,42,1.3);scene.add(warm1)
const Z={tag:{zenit:0x2a6cc4,rand:0xb4d2ea,glut:0x807050,wolke:0xf6f8fc,sonne:[.5,.62,-.55],sun:5.4,sc:0xfff0da,hemi:1.55,hc:0xe6f1ff,gc:0x8d8a80,fog:0xc4d8e6,nacht:0,fenster:.10,lampe:0,hell:.92,dunst:.00024},abend:{zenit:0x365c8c,rand:0xe8aa74,glut:0xff8a3a,wolke:0xdcae92,sonne:[.42,.27,-.84],sun:5.6,sc:0xffb067,hemi:1.2,hc:0xffe6d8,gc:0x8a83a0,fog:0xe3b698,nacht:0,fenster:.75,lampe:.55,hell:1.02,dunst:.00042},nacht:{zenit:0x070d22,rand:0x1d2a48,glut:0x10182c,wolke:0x222a3c,sonne:[-.4,.55,-.7],sun:.55,sc:0x9db8ff,hemi:.62,hc:0x7f9ae0,gc:0x3a3a50,fog:0x141d33,nacht:1,fenster:1.5,lampe:1.5,hell:1.75,dunst:.0003}}
const LN={f:.0003,fen:.7,sun:3,hemi:1.2,dunkel:0},farben=['zenit','rand','glut','wolke'],regenM=(()=>{let g=new T.BufferGeometry(),v=[];for(let i=0;i<1400;i++){let x=(Math.random()-.5)*44,y=Math.random()*24,z=(Math.random()-.5)*44;v.push(x,y,z,x+.05,y+.75,z)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));let m=new T.LineSegments(g,new T.LineBasicMaterial({color:0xaec6da,transparent:true,opacity:.35,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})()
const schneeM=(()=>{let g=new T.BufferGeometry(),v=[];for(let i=0;i<2600;i++){let x=(Math.random()-.5)*40,y=Math.random()*18,z=(Math.random()-.5)*40;v.push(x,y,z);if(y<6)v.push(x,y+18,z)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));let m=new T.Points(g,new T.PointsMaterial({map:texture(32,32,c=>{let g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffffcc');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,32,32)}),size:.07,transparent:true,depthWrite:false,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})()
let sofort=true
function welt(w={}){let alt=S.welt.strom;Object.assign(S.welt,w);if(w.strom!==undefined&&w.strom!==alt&&ready){geraeusch(w.strom?'strom_an':'strom_aus');if(!w.strom)say('Stromausfall.',2.5)}if(P.raum)P.raum.licht(S.welt.strom);let r=S.welt.wetter==='regen';geraeusch('regen',r&&!P.raum);schirme(r);if(!ready)sofort=true}
const c1=new T.Color()
const c3=new T.Color(),leuchtet=[]
function wetter(dt){let R=movie?movie.R:P.raum,z=Z[S.welt.zeit]||Z.abend,w=S.welt.wetter,k=sofort?1:1-Math.exp(-dt*1.6);sofort=false
for(let f of farben){c1.set(z[f]);if(w!=='klar')c1.lerp(c3.set(S.welt.zeit==='nacht'?0x10141d:S.welt.zeit==='tag'?0x8d97a0:0x646c78),.78);hu[f].value.lerp(c1,k)}
hu.sonne.value.lerp(V(...z.sonne).normalize(),k).normalize();hu.nacht.value+=(z.nacht*(S.welt.strom?.6:1.3)-hu.nacht.value)*k;hu.dicht.value+=((w==='klar'?.42:1)-hu.dicht.value)*k;hu.zeit.value=time
c1.set(z.fog);if(w!=='klar')c1.lerp(c3.set(S.welt.zeit==='nacht'?0x141a24:S.welt.zeit==='tag'?0xa3acb3:0x737a85),.8);scene.fog.color.lerp(c1,k);scene.fog.density+=((R?0:w==='nebel'?.0055:w==='regen'||w==='schnee'?.0011:.00019)-scene.fog.density)*(R||scene.fog.density===0?1:k)
let trueb=w==='klar'?1:.35,an=S.welt.strom?1:0;LN.sun+=((R?0:z.sun*trueb)-LN.sun)*(R?1:k);LN.hemi+=((R?(an?1.35:.5):z.hemi*(w==='klar'?1:1.15)*(an||!z.nacht?1:.8))-LN.hemi)*(R?1:k);sun.intensity=LN.sun;hemi.intensity=LN.hemi;sun.color.set(z.sc);hemi.color.set(R?0xfff0dd:z.hc);hemi.groundColor.set(R?0x9a8878:z.gc)
W.licht.value+=(z.fenster*an-W.licht.value)*Math.min(1,k*3);W.lampen.color.setHex(an&&S.welt.zeit!=='tag'?0xffcf8a:0x6a675f);if(an&&z.lampe)W.lampen.color.multiplyScalar(2+3*z.lampe)
let o=nach.ort;o.schnee=w==='schnee'?1:0;o.laternen=z.lampe*an;o.belichtung=z.hell;o.neblig=w==='nebel'?1:0;o.dunst=w==='nebel'?.011:w==='klar'?z.dunst:.0011;o.folgt=movie||credits?null:P;{let y=W.height(P.x,P.z)+6,u=LUFT.uLuft.value;u.z+=(y-u.z)*(k===1?1:Math.min(1,dt*.5))}mark.material.color.setHex(0xffdc39).multiplyScalar(1.1-.85*hu.nacht.value);if(k===1&&!R)nach.sofort()
leuchtet.length=0;if(z.lampe>0&&!R)for(let c of traffic)if(c.live&&!c.stolen&&d2(c,mitte)<260)leuchtet.push(c);scheinwerfer(leuchtet)
let nacht=S.welt.zeit==='nacht'||!an&&S.welt.zeit!=='tag';if(!R&&!movie&&nacht&&(P.mode==='car'||P.mode==='foot')){let c=P.mode==='car',a=c?P.car.angle:P.yaw;strahler.intensity=c?120:45;strahler.position.set(P.x+sin(a)*(c?2:.3),P.y+(c?.9:1.6),P.z-cos(a)*(c?2:.3));strahler.target.position.set(P.x+sin(a)*20,P.y+(c?-.6:.6-P.pitch*14),P.z-cos(a)*20)}else strahler.intensity=0
let schneit=w==='schnee'&&!R;schneeM.visible=schneit;if(schneit)schneeM.position.set(camera.position.x+sin(time*.4)*1.5,camera.position.y-10-(time*1.5%6),camera.position.z+cos(time*.31)*1.2)
{let m=!R&&S.welt.zeit!=='tag'&&S.welt.strom?maerkte.find(m=>hyp(m.x-camera.position.x,m.z-camera.position.z)<160):null;warm1.intensity=m?130:0;if(m)warm1.position.set(m.x+3,W.height(m.x,m.z)+5,m.z+4)}
let regnet=w==='regen'&&!R;regenM.visible=regnet;if(regnet){regenM.position.set(camera.position.x,camera.position.y-10-(time*19%6),camera.position.z)}
himmel.position.copy(camera.position);himmel.visible=!R}

function lighting(){
let R=movie?movie.R:P.raum,p=movie||credits?camera.position:P,yaw=movie||credits?-camera.rotation.y:P.yaw,m=movie||credits?'film':P.mode;if(R)return
let hoch=Math.max(0,p.y-W.height(p.x,p.z)),nah=m==='foot'?26:m==='car'?38:clamp(Math.round(hoch/20)*16+28,28,130),weit=m==='foot'?170:m==='car'?220:clamp(Math.round(hoch/30)*60+170,170,420)
sonnenstand(p.x,W.height(p.x,p.z),p.z,yaw,nah,weit,hu.sonne.value)}
function resize(){let q=[1280,2560,3840][S.q];camera.aspect=innerWidth/innerHeight;camera.near=.12;camera.far=17000;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,q/innerWidth));renderer.setSize(innerWidth,innerHeight,false)
schattenStufe(S.q);W.view.near=[260,450,620][S.q];W.view.props=[210,420,620][S.q];W.view.far=[1300,2800,4600][S.q];W.view.mid=[700,1250,1900][S.q];W.view.res=[512,1024,2048][S.q];nach.stufe(S.q)}
// ---------- Anzeige ----------
const setT=(id,t)=>{let e=$(id);if(e.textContent!==t)e.textContent=t},setH=(id,t)=>{let e=$(id);if(e._h!==t){e._h=t;e.innerHTML=t}}
let navi=null,naviZiel=null
function navigate(){for(let z of zusatz){let w=z.weg?.();if(w){navi=w;naviZiel=null;return}}let g=goal();if(P.mode!=='car'&&!(P.mode==='foot'&&WESTEND.wegpunkt)||!g||P.raum){navi=null;return}if(navi&&naviZiel&&d2(naviZiel,g)<15){let d=1e9,i0=0;navi.forEach((p,i)=>{let n=hyp(p[0]-P.x,p[1]-P.z);if(n<d){d=n;i0=i}});if(d<45||navi.length<3){if(i0>1)navi=navi.slice(i0-1);return}}naviZiel={x:g.x,z:g.z};navi=(WESTEND.route||W.route)({x:P.x+P.vx*.6,z:P.z+P.vz*.6},g)?.pts||null}
function radar(){let c=$('radar').getContext('2d'),n=360,r=P.mode==='foot'?95:P.mode==='car'?170:330,k=n/2/r;c.save();c.fillStyle='#28352f';c.fillRect(0,0,n,n);c.translate(n/2,n/2);c.rotate(-P.yaw);c.scale(k,k)
let lk=W.localMap(mitte.x,mitte.z);if(P.raum){c.restore();c.fillStyle='#1b2230';c.fillRect(0,0,n,n);c.fillStyle='#fff';c.textAlign='center';c.font='bold 30px sans-serif';let t=P.raum.titel.split(' ');t.forEach((w,i)=>c.fillText(w,n/2,n/2+(i-(t.length-1)/2)*36));return}c.drawImage(lk.c,lk.x-768-P.x,lk.z-768-P.z)
if(navi){c.strokeStyle='#ffdc39';c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(0,0);for(let [x,z] of navi)c.lineTo(x-P.x,z-P.z);c.stroke()}
let dot=(o,col,s,clip)=>{let x=o.x-P.x,z=o.z-P.z,d=hyp(x,z);if(d>r*.9){if(!clip)return;x*=r*.9/d;z*=r*.9/d}c.fillStyle='#10121c';c.beginPath();c.arc(x,z,(s+2.5)/k,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,z,s/k,0,TAU);c.fill()}
for(let t of trains)dot(W.onRail(t.s),'#5fe3d0',6);for(let z of zusatz)z.radarMal?.(c,k,r);for(let o of crownsAt)if(!S.crowns.includes(o.i)&&!WESTEND.kartenAus?.('krone'))dot(o,'#ffd76a',5);for(let id in tueren)if(d2(tueren[id],P)<r)dot(tueren[id],'#8fe8cf',5);for(let a of begleiter)dot(a,'#9fdc6a',6);for(let q of Q?.punkte?.()||[])dot(q,q.haupt?'#ffdc39':'#c79bff',8);for(let e of enemies)dot(e,'#ff4965',8,true);for(let z of zusatz)for(let q of z.radar?.()||[])dot(q,q.farbe||'#fff',q.s||5);let g=goal();if(g)dot(g,'#ffdc39',11,true)
c.restore();c.save();c.translate(n/2,n/2);c.fillStyle='#fff';c.strokeStyle='#12111d';c.lineWidth=4;c.beginPath();c.moveTo(0,-17);c.lineTo(12,12);c.lineTo(0,6);c.lineTo(-12,12);c.closePath();c.stroke();c.fill();c.restore()
let a=-P.yaw;c.fillStyle='#14131e';c.beginPath();c.arc(n/2+sin(a)*154,n/2-cos(a)*154,20,0,TAU);c.fill();c.fillStyle='#fff';c.font='bold 25px sans-serif';c.textAlign='center';c.fillText('N',n/2+sin(a)*154,n/2-cos(a)*154+9)}
let altV='';const viertel=(x,z)=>{let b='',d=1e9;for(let [n,a,c] of VIERTEL){let q=hyp(a-x,c-z);if(q<d){d=q;b=n}}return b}
const sicht={x:0,z:0,k:.12}
function bigMap(){let e=$('karte'),c=e.getContext('2d'),n=1000,X=x=>(x-sicht.x)*sicht.k+n/2,Z=z=>(z-sicht.z)*sicht.k+n/2,ms=W.mapScale;c.setTransform(1,0,0,1,0,0);c.fillStyle='#1d2723';c.fillRect(0,0,n,n);c.drawImage(W.mapCanvas,X(W.MINX),Z(W.MINZ),W.WX*sicht.k,W.WZ*sicht.k)
c.textAlign='center';c.shadowColor='#000';c.shadowBlur=6;c.fillStyle='#fff';c.font='bold '+(sicht.k<.1?17:22)+'px sans-serif';for(let [t,x,z] of VIERTEL)c.fillText(t.toUpperCase(),X(x),Z(z))
if(sicht.k>.1){c.font='20px sans-serif';for(let o of crownsAt)if(!S.crowns.includes(o.i)&&!WESTEND.kartenAus?.('krone')){c.fillStyle='#ffdc39';c.fillText('♛',X(o.x),Z(o.z)+7)}if(!WESTEND.kartenAus?.('raum'))for(let id in RAEUME){let o=ORTE[RAEUME[id].ort];c.fillStyle='#8fe8cf';c.fillRect(X(o[1])-5,Z(o[2])-5,10,10);if(sicht.k>.3){c.font='15px sans-serif';c.fillText(RAEUME[id].name,X(o[1]),Z(o[2])-9);c.font='20px sans-serif'}}}
if(navi){c.strokeStyle='#ffdc39';c.lineWidth=4;c.beginPath();for(let [x,z] of navi)c.lineTo(X(x),Z(z));c.stroke()}
for(let q of Q?.punkte?.()||[]){c.fillStyle=q.haupt?'#ffdc39':'#c79bff';c.beginPath();c.arc(X(q.x),Z(q.z),11,0,TAU);c.fill();c.fillStyle='#14131e';c.font='bold 17px sans-serif';c.fillText('!',X(q.x),Z(q.z)+6)}
for(let z of zusatz)z.karte?.(c,X,Z,sicht.k)
let g=goal();if(P.raum)g=null;if(g){c.save();c.translate(X(g.x),Z(g.z));c.rotate(PI/4);c.fillStyle='#ffdc39';c.fillRect(-9,-9,18,18);c.restore()}
c.save();c.translate(X(mitte.x),Z(mitte.z));c.rotate(P.yaw);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-17);c.lineTo(11,12);c.lineTo(0,6);c.lineTo(-11,12);c.fill();c.restore();c.shadowBlur=0}
const helps={air:[['WASD','Flug'],['LEER','Hoch'],['C','Runter'],['SHIFT','Boost'],['E','Zielflug'],['Q','Landen']],fight:[['F','Feuer'],['G','Raketen'],['X','Ausweichen'],['SHIFT','Boost']],foot:[['WASD','Laufen'],['SHIFT','Sprint'],['E','Aktion'],['F','Schlag'],['T','Auto'],['Q','Anzug'],['M','Karte']],car:[['WASD','Fahren'],['LEER','Handbremse'],['SHIFT','Turbo'],['K','Tuning'],['R','Radio'],['E','Aussteigen']],bahn:[['MAUS','Umsehen'],['V','Außen'],['E','Aussteigen'],['Q','Abspringen']]}
const taste=t=>WESTEND.tasteName?.(t)??t,um=c=>WESTEND.tasteUm?.(c)??c
function hud(){
let g=goal();setT('mission',Q?.titel?.()||'');setT('task',Q?.text?.()||'');let b=Q?.balken?.()||0;$('fort').hidden=!b;$('fort').firstChild.style.width=Math.min(100,b*100)+'%'
setH('geld','<b>€</b>'+S.cash.toLocaleString('de-DE'));setH('sterne',WESTEND.polizei?.anzeige()||'');setT('kronen','♛ '+S.crowns.length+' / '+crownsAt.length);setT('stat',fps+' FPS')
$('hp').style.width=clamp(P.hp,0,100)+'%';$('en').style.width=P.en+'%'
let ck=Q?.uhr?.()??job?.t;setT('uhr',ck!==undefined&&ck!==null?Math.ceil(ck)+' s':'')
setH('aktion',actText?(actText.startsWith('Kein')?'':'<kbd>'+taste('E')+'</kbd> ')+actText:'')
let sp=P.mode==='air'?hyp(P.vx,P.vy,P.vz):P.mode==='foot'?0:hyp(P.vx,P.vz);setH('kmh',P.mode==='foot'?'':Math.round(sp*3.6)+' <small>KM/H</small>')
$('tempo').style.opacity=P.mode==='air'&&P.boost?.8:P.mode==='car'&&P.car.speed>30?.35:0
setH('tasten',helps[enemies.length&&P.mode==='air'?'fight':P.mode].filter(([a])=>a!=='Q'||P.mode==='air'||S.flags.anzug&&!P.raum).map(([a,t])=>'<span><kbd>'+taste(a)+'</kbd>'+t+'</span>').join(''))
if(frameNo%20===0){let r=!P.raum&&W.roadAt(P.x,P.z,0,true),v=viertel(mitte.x,mitte.z);setT('strasse',P.raum?P.raum.titel:r&&r.d<14&&r.r.name?r.r.name:v);if(v!==altV){if(altV&&ready&&!P.raum)karte('',v,'',2.2);altV=v}}setT('sender',P.mode==='car'&&klang.titel?'♪ '+klang.titel:'')
let z=$('ziel');z.hidden=!g||g.boss&&g.wach;if(g&&!z.hidden){let v=V(g.x,(g.y??P.y)+(g.land?0:2.5),g.z).project(camera),x=v.x,y=v.y;if(v.z>1){x=-x*9;y=-1}let out=Math.max(Math.abs(x)/.9,Math.abs(y)/.8);if(out>1){x/=out;y/=out}z.style.left=(x+1)*50+'%';z.style.top=(1-y)*50+'%';z.lastChild.textContent=Math.round(d2(P,g))+' m'}
let t=$('visier');t.hidden=!lock;if(lock){let v=V(lock.x,lock.mensch||!lock.max?lock.y+1.2:lock.y,lock.z).project(camera);if(v.z>1)t.hidden=true;else{t.style.left=(v.x+1)*50+'%';t.style.top=(1-v.y)*50+'%'}}
$('kreuz').hidden=P.mode==='car'||P.mode==='bahn'||!!lock
let e=enemies.find(e=>e.boss&&e.wach)||(lock?.max?lock:null);$('gegner').hidden=!e;if(e){setT('gname',e.name);$('ghp').style.width=Math.max(0,e.hp/e.max*100)+'%'}
if(frameNo%50===1)navigate();if(frameNo%2===0)radar()}
function markers(){
let ring=Q?.ringe?.()||[];for(let i=0;i<3;i++){let r=rings[i],g=ring[i];r.visible=!!g;if(!g)continue;r.position.set(g.x,g.y,g.z);let q=ring[i+1]||P;r.rotation.y=Math.atan2(q.x-g.x,q.z-g.z);r.scale.setScalar(i?1.1:1.5+.06*sin(time*4))}
let g=P.raum?null:goal(),l=!g&&!Q?.aktiv?(Q?.punkte?.()||[]).filter(q=>d2(q,P)<400).sort((a,b)=>d2(a,P)-d2(b,P))[0]:null;let m=g||l;mark.visible=!!m&&!m.boss&&!ring.length;if(mark.visible){let y=m.y??W.ground(m.x,m.z),s=clamp((m.r||3),1.2,14);mark.position.set(m.x,y+29,m.z);mark.scale.set(s,1,s);mark.material.opacity=.24*clamp((hyp(camera.position.x-m.x,camera.position.z-m.z)-s-2)/22,.06,1)}
rico.model.visible=d2(rico,camera.position)<120&&!P.raum;if(rico.model.visible){if(d2(rico,P)<12)rico.angle=Math.atan2(P.x-rico.x,rico.z-P.z);poseAt(rico,.016,0,rico.y,'reden')}
for(let id in RAEUME){let t=tueren[id];if(!t){let o=ORTE[RAEUME[id].ort];if(hyp(o[1]-P.x,o[2]-P.z)<330&&!P.raum)t=tuer(id)}if(t)t.g.visible=d2(t,camera.position)<260}
if(P.raum){P.raum.update(time);for(let a of bewohner)poseAt(a,.016,0,a.y,a.halt,a.sitz)}}
// ---------- Eingabe ----------
function press(k){if(!movie&&!credits&&!spielt&&rufe('taste',k))return;if(movie){if(movie.wahl){let n=+k.replace('Digit','').replace('Numpad','')-1,b=$('wahl').children;if(n>=0)waehle(n);else if(['ArrowDown','ArrowUp','KeyS','KeyW'].includes(k)){movie.pick=(movie.pick+(k==='ArrowDown'||k==='KeyS'?1:-1)+b.length)%b.length;[...b].forEach((e,i)=>e.className=i===movie.pick?'an':'')}else if(['Enter','Space','JoyA'].includes(k))waehle(Math.max(0,movie.pick));return}if(k==='Tab')next(true);else if(['Enter','Space','JoyA','KeyE'].includes(k))next();return}if(credits){if(k==='Escape'||k==='JoyA')abspannEnde();return}if(spielt)return;if(['Escape','KeyP','KeyM'].includes(k)){pause();return}if(paused)return;if(!keys[k])tap[k]=1;keys[k]=1}
addEventListener('keydown',e=>{if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();wake();if(!e.repeat&&ready&&!(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code)&&!movie))press(um(e.code))})
addEventListener('keyup',e=>keys[um(e.code)]=0);addEventListener('blur',()=>{for(let k in keys)keys[k]=0})
let canvas=$('screen');const looking=()=>document.pointerLockElement===canvas
canvas.onmousedown=e=>{wake();if(paused||movie||credits||spielt)return;if(!looking()){try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}drag=true;return}if(e.button===0){keys.Mouse=1}if(e.button===2)tap.KeyG=1}
addEventListener('mouseup',()=>{drag=false;keys.Mouse=0});canvas.oncontextmenu=e=>e.preventDefault()
addEventListener('mousemove',e=>{if(paused||movie||!looking()&&!drag)return;let q=WESTEND.wahl;turn(e.movementX*.0026*q.maus,e.movementY*.0022*q.maus*q.kipp)})
document.addEventListener('pointerlockchange',()=>{if(!looking()){keys.Mouse=0;if(ready&&!paused&&!movie&&!switching&&!spielt&&!credits&&!WESTEND.mausFrei)pause(true)}});let switching=false
function turn(x,y){P.yaw+=x;P.pitch=clamp(P.pitch+y,P.mode==='air'?-1.1:-.7,1.2);P.look=1.6;if(Math.abs(x)>.02)P.auto=false}
function pad(dt){let p=null;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}
joy={};axis=[0,0,0,0];if(!p||spielt){joyOld={};return}
axis=p.axes.map(v=>Math.abs(v)>.16?(v-Math.sign(v)*.16)/.84:0);let b=i=>p.buttons[WESTEND.padUm?.(i)??i]?.pressed,air=P.mode==='air',carM=P.mode==='car'
let now={JoyA:b(0),Space:b(0),ShiftLeft:b(1),JoyX:b(2),KeyE:b(3),KeyQ:b(4),KeyX:b(5)||b(11),KeyT:b(12),KeyR:b(13),Handy:!movie&&b(14),Tab:movie&&b(1),ArrowUp:movie&&b(12),ArrowDown:movie&&b(13),KeyP:b(9)||b(8),KeyF:air&&b(7),Fire:P.mode==='foot'&&b(7),KeyW:carM&&b(7),KeyS:carM&&b(6),KeyC:air&&b(6)}
for(let k in now)if(now[k]&&!joyOld[k]){wake();if(k==='KeyP')movie?next():pause();else if(movie){if(['JoyA','Tab','ArrowUp','ArrowDown'].includes(k))press(k)}else if(credits){if(k==='JoyA')abspannEnde()}else if(!paused&&!rufe('pad',k))tap[k]=1}
if(paused&&!joy.KeyP)WESTEND.menuePad?.(p,dt);joy=now;joyOld=now;joy.gas=carM?(p.buttons[7]?.value||0)-(p.buttons[6]?.value||0):0;if(!paused&&!movie&&(axis[2]||axis[3])){let q=WESTEND.wahl;turn(axis[2]*dt*2.9*q.stick,axis[3]*dt*2*q.stick*q.kipp)}}
function pause(v=!paused){if(!ready||movie||spielt||credits)return;paused=v;for(let k in keys)keys[k]=0;$('pause').hidden=!v;$('hud').hidden=v;if(v){switching=true;document.exitPointerLock?.();setTimeout(()=>switching=false,200);options();sicht.x=mitte.x;sicht.z=mitte.z;bigMap();buch();$('mehr').replaceChildren();rufe('menue',$('mehr'));hum('',0)}else{neuWarm();fang()}}
function options(){$('qual').textContent='Grafik · '+['Eco (Deck)','Hoch','Ultra HD'][S.q];$('ton').textContent='Ton · '+(S.ton?'An':'Aus');$('musik').textContent='Musik · '+(S.musik?'An':'Aus')}
$('weiter').onclick=()=>pause(false);$('qual').onclick=()=>{S.q=(S.q+1)%3;save();resize();options()};$('ton').onclick=()=>{S.ton=klang.on=!S.ton;save();options()};$('musik').onclick=()=>{S.musik=klang.music=!S.musik;save();options()}
$('voll').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}
let sure=0;$('neu').onclick=()=>{if(Date.now()-sure>4000){sure=Date.now();$('neu').textContent='Wirklich? Noch mal klicken';setTimeout(()=>$('neu').textContent='Geschichte neu starten',4000);return}job=null;leave();P.heat=0;P.hp=100;S.flags={};S.fertig=[];S.lauf=null;pause(false);document.exitPointerLock?.();Q.starte('q01')}
$('credits').onclick=()=>{let alt=()=>{pause(true)};abspann(alt)}
function buch(){let e=$('buch');e.replaceChildren();for(let a of Q.liste()){let d=document.createElement('div');d.className='auf'+(a.fertig?' fertig':'');let b=document.createElement('b'),s=document.createElement('span');b.textContent=a.titel;s.textContent=a.info;d.append(b);if(a.knopf){let k=document.createElement('button');k.textContent=a.knopf;k.onclick=()=>{pause(false);a.tu()};d.append(k)}d.append(s);e.append(d)}}
function reise(x,z){if(Q?.sperre?.()||job){pause(false);say('Schnellreise geht gerade nicht.',2);return}P.heat=0;x=clamp(x,W.MINX+40,W.MINX+W.WX-40);z=clamp(z,W.MINZ+40,W.MINZ+W.WZ-40);blende(.6);if(P.mode==='air')lift(x,W.floor(x,z,1e4)+35,z);else land(W.safe(x,z));mitte.x=P.x;mitte.z=P.z;klar();pause(false)}
{let e=$('karte'),zug=null,weit=0,punkt=v=>{let r=e.getBoundingClientRect();return [sicht.x+((v.clientX-r.left)/r.width-.5)*1000/sicht.k,sicht.z+((v.clientY-r.top)/r.height-.5)*1000/sicht.k]}
e.onwheel=v=>{v.preventDefault();let [x,z]=punkt(v);sicht.k=clamp(sicht.k*Math.exp(-v.deltaY*.0016),.055,1.2);let [a,b]=punkt(v);sicht.x+=x-a;sicht.z+=z-b;bigMap()}
e.onpointerdown=v=>{zug=[v.clientX,v.clientY];weit=0;e.setPointerCapture(v.pointerId)};e.onpointermove=v=>{if(!zug)return;let r=e.getBoundingClientRect(),q=1000/r.width/sicht.k;sicht.x-=(v.clientX-zug[0])*q;sicht.z-=(v.clientY-zug[1])*q;weit+=Math.abs(v.clientX-zug[0])+Math.abs(v.clientY-zug[1]);zug=[v.clientX,v.clientY];bigMap()}
e.onpointerup=v=>{if(zug&&weit<6){let q=punkt(v);if(!WESTEND.kartenKlick?.(...q,sicht.k))reise(...q)}zug=null}}
const warm=()=>{if(!P.raum){mitte.x=P.x;mitte.z=P.z}W.stream(mitte.x,mitte.z,260)}
function klar(){for(let c of traffic)if(c!==P.car&&c!==getaway){c.live=false;c.fresh=true}for(let a of peds){a.live=false;a.fresh=true}warm()}

// ---------- Start ----------
for(let i=0;i<34;i++)traffic.push(Object.assign(car(0,0,0,colors[i%8]),{live:false,fresh:true,y:0}))
const getaway=Object.assign(car(0,0,0,0xffc21a),{live:false,stolen:true,y:0});getaway.model.visible=false;traffic.push(getaway)
for(let i=0;i<71;i++){peds.push(Object.assign(passant(),{live:false,fresh:true,steht:i%5<2,ko:0,flee:0}));if(i%12===0){$('lb').style.width=92+i/12+'%';await warte()}}
for(let i=0;i<4;i++)gaeste.push(passant())
hero.model.visible=false
/** Minispiel spielen, die Welt steht solange */
async function minispiel(name,opt){let {spiele}=await import('./minispiele.js');spielt=true;for(let k in keys)keys[k]=0;hum('',0);try{return await spiele(name,opt)}finally{spielt=false;last=performance.now();for(let k in keys)keys[k]=0;fang()}}
Q=geschichte({tuerNah:()=>{let m=1e9;for(let id in tueren){let t=tueren[id];if(t&&Math.abs(t.y-P.y)<3)m=Math.min(m,d2(t,P))}return m<1.7?0:1e9},P,S,W,F,T,LEUTE,ORTE,RAEUME,keys,tap,joy:()=>joy,enemies,traffic,getaway,peds,begleiter,trains,stelle,tuer,bewohner:()=>bewohner,fremder:()=>passantF(),wagen:()=>rivale??=car(0,0,0,0x5c345a),stellWagen:a=>{Object.assign(getaway,{x:a.x,z:a.z,y:a.y,angle:a.angle,speed:0,live:true,stolen:true,r:null,fall:0});seat(getaway,1);getaway.model.visible=true;leave();P.x=a.x;P.z=a.z;P.y=a.y;einsteigen(getaway)},enter,raus,land,lift,leave,klar,warm:()=>warm(),reise,rufAuto,einsteigen,seat,foe,clearFoes,wanted,mitkommen,play,frage,karte,say,act,untertitel,funk,funkAus:()=>{utL=[];untertitelAus()},abspann,minispiel,welt,save,blende,figur,passant,poseAt,haltung,tone,boom,pulse,geraeusch,figurN:()=>filmP,hero,d2,wrap,pick,group,box,cyl,flat,bake,scene,mitte,film:()=>movie,job:v=>job=v,pause})
let rivale;const nach=bildBau(renderer,scene,camera);P.look=0;addEventListener('resize',resize);resize();welt()
function tick(dt){
time+=dt;actText='';P.look-=dt
let t=(on('ArrowRight')-on('ArrowLeft'))*dt*2.3,v=(on('ArrowDown')-on('ArrowUp'))*dt*1.4;if(t||v)turn(t,v)
Q.update(dt);if(movie||credits||spielt)return
actions();if(!actText)rufe('aktion');if(movie||spielt)return;({air:fly,foot,car:wheel,bahn:ride})[P.mode](dt);weapons(dt);if(!P.raum){mitte.x=P.x;mitte.z=P.z
for(let c of traffic)drive(c,dt);for(let a of peds)walk(a,dt);crowns();jobs(dt)}
folgen(dt);ai(dt);gefallenes(dt);flyRockets(dt);P.calm-=dt;if(P.calm<=0)P.hp=Math.min(100,P.hp+dt*9)
rufe('tick',dt);for(let k in tap)delete tap[k]}
/** Noch hinter dem Ladebildschirm: alle Stoffe übersetzen, draußen und einmal in einem Raum. Dort zählen andere Lampen, darum braucht jeder Stoff eine zweite Fassung. */
let warmStufe=-1
function aufwaermen(){warmStufe=S.q;try{let raucher=figur('seb'),an=raucher.model.visible;raucher.model.visible=true;poseAt(raucher,.016,0,P.y,'rauchen');nach.vorwaermen(autoProben());raucher.model.visible=an;let k=camera.position.clone(),q=camera.quaternion.clone(),weit=camera.far,l=[],los=o=>{for(let w=o;w&&w!==scene;w=w.parent){l.push([w,'visible',w.visible]);w.visible=true}o.traverse(m=>{l.push([m,'visible',m.visible]);m.visible=true;if(m.isMesh){l.push([m,'frustumCulled',m.frustumCulled]);m.frustumCulled=false}})}
let blick=new T.Group(),bt=new T.DataTexture(new Uint8Array([90,90,90,255]),1,1);bt.colorSpace=T.SRGBColorSpace;bt.needsUpdate=true;for(let transparent of [false,true])blick.add(new T.Mesh(new T.PlaneGeometry(.1,.1),new T.MeshBasicMaterial({map:bt,fog:false,transparent,depthWrite:!transparent})));scene.add(blick)// Fensterblick der Wohnungen
for(let id of ['bude','polizei',...(RAEUME.w_penthouse?['w_penthouse']:[])]){let R=baueRaum(id);los(R.g);for(let a of [hero,peds[0],wirtF,raucher]){l.push([a.model.position,'x',a.model.position.x],[a.model.position,'y',a.model.position.y],[a.model.position,'z',a.model.position.z]);los(a.model);a.model.position.set(R.start.x,R.y,R.start.z)}
blick.position.set(R.start.x,R.y+1.5,R.start.z-1);los(blick);camera.position.set(R.start.x,R.y+1.6,R.start.z);camera.far=90;camera.updateProjectionMatrix();nach.ort.raum=true;nach.render(.001);nach.ort.raum=false
for(let i=l.length;i--;)l[i][0][l[i][1]]=l[i][2];l.length=0}
scene.remove(blick);camera.position.copy(k);camera.quaternion.copy(q);camera.far=weit;camera.updateProjectionMatrix();nach.schnitt()}catch(e){console.warn('Aufwärmen',e)}}
/** Andere Grafikstufe gewählt: Die Stoffe brauchen neue Fassungen. Lieber beim Verlassen des Menüs kurz warten als später mitten im Spiel. */
const neuWarm=()=>{if(warmStufe>=0&&warmStufe!==S.q&&!movie&&!credits)aufwaermen()}
function frame(now){
requestAnimationFrame(frame);bildEnde(now-last);let dt=Math.min(.1,(now-last)/1000);last=now;fpsN++;if(now-fpsT>800){fps=Math.round(fpsN*1000/(now-fpsT));fpsT=now;fpsN=0}
pad(dt);if(paused||spielt)return;zeichne(dt*WESTEND.zeitlauf)}
function zeichne(dt){let t0=jetzt(),t1=t0;frameNo++;simulate(dt);W.animateWater(time);buche('Spiel',t1);t1=jetzt()
let R=movie?movie.R:P.raum,p=credits||movie&&!R?camera.position:mitte;if(!R)W.stream(p.x+(movie||credits?0:P.vx*1.2),p.z+(movie||credits?0:P.vz*1.2));buche('Stadt laden',t1);t1=jetzt();wetter(dt);lighting();effects(dt);buche('Wetter und Licht',t1);t1=jetzt()
music(credits?'abspann':Q.musik(enemies.length,P.mode,movie));hum(movie||credits||P.raum?'':P.mode,hyp(P.vx,P.vy,P.vz))
if(!movie&&!credits){hud();rufe('hud')}buche('Anzeige',t1);t1=jetzt();rufe('bild',dt);buche('Zusatzmodule',t1);t1=jetzt();camera.near=R?.05:P.mode==='air'?.5:.14;camera.far=R?90:17000;camera.updateProjectionMatrix();bild(dt);buche('Bild zeichnen',t1);buche('Rechenzeit gesamt',t0)}
let bild=dt=>{nach.ort.raum=!!(movie?movie.R:P.raum);nach.ort.strom=S.welt.strom;nach.ort.regen=S.welt.wetter==='regen'?1:0;nach.ort.zeit={tag:0,abend:.4,nacht:1}[S.welt.zeit]??0;if(!nach.ort.raum){pflanzenStufe(camera.position,!S.q);parkStufe(camera.position,!S.q)}nach.render(dt)}
function simulate(dt){
if(credits){time+=dt;runTrains(dt);for(let a of peds)a.model.visible=false;hero.model.visible=suit.root.visible=false;mark.visible=false;rollen(dt)}
else if(movie){time+=dt;runTrains(dt);for(let a of begleiter)if(![...movie.cast.values()].includes(a))a.model.visible=false;for(let a of bewohner)if(![...movie.cast.values()].includes(a))a.model.visible=false;for(let a of peds)if(movie.R||d2(a,movie.base)<4&&![...movie.cast.values()].includes(a))a.model.visible=false;else if(d2(a,movie.base)<120)walk(a,dt);if(!movie.cast.has('lakuee'))hero.model.visible=false;suit.root.visible=false;mark.visible=false;if(movie.R)movie.R.update(time);film(dt)}
else{let n=Math.max(1,Math.ceil(dt/.034));for(let i=0;i<n&&!movie&&!credits&&!spielt;i++){runTrains(dt/n);tick(dt/n)}if(!movie&&!credits){chase(dt);markers()}}
if(msgT>0&&(msgT-=dt)<=0)$('meldung').textContent='';if(karteT>0&&(karteT-=dt)<=0)$('karteikarte').className='';if(blendeT>0&&(blendeT-=dt)<=.25)$('blende').style.opacity=0;$('blende').style.transition=blendeT>0?'none':'opacity .35s'
if(utT>0&&(utT-=dt)<=0)$('untertitel').className='';if(utL.length&&utT<=0&&!movie){let z=utL.shift();untertitel(z.wer,z.t);piepsen(z.wer)}}
globalThis.WESTEND_TREFFER=e=>hurtFoe(e,99)
globalThis.WESTEND={marken:globalThis.WESTEND?.marken||[],wegpunkt:null,wahl:{maus:1,stick:1,kipp:1,weit:0,wackel:1,rede:1,selbst:false},zeitlauf:1,mausFrei:false,stellWagen:a=>{Object.assign(getaway,{x:a.x,z:a.z,y:a.y,angle:a.angle,speed:0,live:true,stolen:true,r:null,fall:0});leave();P.x=a.x;P.z=a.z;P.y=a.y;einsteigen(getaway)},P,S,W,F,maerkte,enemies,traffic,peds,trains,begleiter,keys,tap,camera,renderer,scene,mitte,next,waehle,simulate,frame,zeichne,wetter,lighting,land,lift,klar,enter,raus,play,welt,abspann,abspannEnde,stelle,tuer,get Q(){return Q},get movie(){return movie},get credits(){return credits},get spielt(){return spielt},set paused(v){paused=v},get paused(){return paused}}
const dazu=o=>Object.defineProperties(WESTEND,Object.getOwnPropertyDescriptors(o))// behält Getter, Object.assign würde nur ihren ersten Wert kopieren
dazu({T,KEY,ORTE,RAEUME,LEUTE,VIERTEL,KRONEN,getaway,seat,einsteigen,rufAuto,wanted,foe,clearFoes,mitkommen,figur,passant,poseAt,haltung,car,say,act,frage,karte,untertitel,funk,blende,save,reise,warm,minispiel,pause,resize,near,knock,burst,tone,boom,pulse,geraeusch,on,mixed,crownsAt,colors,zusatz,nach,sun,hemi,hu,get joy(){return joy},get time(){return time},get fps(){return fps},get actText(){return actText},get job(){return job},get bewohner(){return bewohner},bild:dt=>bild(dt)})
dazu({renner,FW,bigMap,sicht,goal,options,merkeOrt,klang,hum,hurt,get navi(){return navi},get wache(){return ready}})
for(let [name,m] of Object.entries({fahrspass,leben,jobs:strassenjobs,klauen,sammeln,wohnen,dev,polizei,autoorte,wegweiser,komfort}))try{let z=m(WESTEND);if(z)zusatz.push(Object.assign(z,{name}))}catch(e){console.error('Zusatzmodul '+name,e)}
{let s=S.pos||stelle('bude');land({x:s.x,z:s.z,angle:s.angle});if(s.auto)rufAuto(true)}klar();if(!globalThis.WESTEND_AUTO&&!/_pruef/.test(location.pathname)||globalThis.WESTEND_WARM)aufwaermen();$('lb').style.width='100%';$('load').hidden=true;document.body.className='';ready=true;last=performance.now();Q.los();requestAnimationFrame(frame)
setInterval(()=>{merkeOrt()},5000)

// Uferstraßen liegen stellenweise tiefer als der Wasserspiegel: wer auf der Fahrbahn steht, ist nicht in der Wupper
function merkeOrt(){if(!ready)return;if(!P.raum&&(P.mode==='foot'||P.mode==='car')){let c=P.mode==='car';S.pos={x:P.x,z:P.z,angle:P.yaw,...(c?{auto:true}:{})}}save()}
function trocken(o){let r=W.roadAt(o.x,o.z,0);return !!r&&r.d<.6&&Math.abs(W.level(r.r,o.x,o.z)-o.y)<2}
