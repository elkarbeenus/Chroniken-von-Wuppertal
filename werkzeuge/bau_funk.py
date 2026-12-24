old=open('funk_alt.js').read().split('\n');L=lambda a,b:'\n'.join(old[a-1:b])
def sub(s,*rs):
    for a,b in rs:
        assert a in s,(a[:70]);s=s.replace(a,b)
    return s
drin=lambda s:s.replace('W.floor(','F.floor(').replace('W.collide(','F.collide(').replace('W.ray(','F.ray(').replace('W.ground(','F.ground(').replace('W.height(','F.height(').replace('W.riverAt(','F.riverAt(').replace('W.parkedNear(','F.parked(')
o=[]
o.append(r'''// Chroniken von Wuppertal: Bewegung, Kampf, Leben in der Stadt, Kamera, Anzeige. Die Aufträge laufen in geschichte.js.
import {T,scene,camera,renderer,sky,sun,$,sin,cos,clamp,PI,TAU,group,box,cyl,flat,bake,texture} from './world.js'
import * as W from './tal.js'
import {bild as bildBau} from './stoffe.js'
import {exo,hoop,drone,beam,pulse,effects} from './vortex.js'
import {car} from './actors.js'
import {LEUTE,figur,passant,haltung,regen as schirme} from './figuren.js'
import {RAEUME,raum as baueRaum} from './raeume.js'
import {ORTE,VIERTEL,KRONEN,WIRTE,PLAUDERN} from './orte.js'
import {klang,wake,tone,burst,boom,hum,music,geraeusch,radio,TRACKS} from './klang.js'
import ABSPANN from './abspann.js'
import {geschichte} from './geschichte.js'
const KEY='chroniken-1',hyp=Math.hypot
const V=(x,y,z)=>new T.Vector3(x,y,z),wrap=a=>Math.atan2(sin(a),cos(a)),d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),d3=(a,b)=>hyp(a.x-b.x,a.y-b.y,a.z-b.z),pick=a=>a[Math.random()*a.length|0],warte=ms=>new Promise(r=>setTimeout(r,ms))
let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
S={cash:120,crowns:[],jobs:0,q:2,ton:true,musik:true,flags:{},fertig:[],lauf:null,welt:{strom:true,wetter:'klar',zeit:'abend'},sender:0,...S};klang.on=S.ton;klang.music=S.musik
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
W.view.stufe=S.q
{let p=S.pos||{x:ORTE.oelberg[1],z:ORTE.oelberg[2]};await W.build((p,t)=>{$('lb').style.width=p*92+'%';$('was').textContent=t},p.x,p.z)}
$('was').textContent='Freunde anrufen';await warte()

// ---------- Figuren ----------
const hero=figur('lakuee'),suit=exo()
const P={mode:'foot',raum:null,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:.12,heading:0,lean:0,bank:0,roll:0,shoot:0,boost:false,hp:100,en:100,calm:0,dash:0,dashDir:1,fire:0,rocket:0,car:null,train:null,grounded:true,auto:false,shake:0,heat:0,hot:0,look:0}
const peds=[],traffic=[],enemies=[],rockets=[],trains=[],keys={},tap={},mitte={x:0,z:0}
let joy={},joyOld={},axis=[0,0,0,0],time=0,last=0,paused=false,spielt=false,movie=null,drag=false,lock=null,job=null,msgT=0,frameNo=0,fpsN=0,fpsT=0,fps=0,ready=false,Q=null
const colors=[0xd23e3b,0x354171,0x26a39b,0xeedbc0,0x5c345a,0x1e1e2b,0xb8bcc4,0xffa51b]
const say=(t,s=3)=>{$('meldung').textContent=t;msgT=s}
// Drinnen gelten Wände und Boden des Raums, draußen die der Stadt
const F={floor:(x,z,y)=>P.raum?P.raum.y:W.floor(x,z,y),height:(x,z)=>P.raum?P.raum.y:W.height(x,z),ground:(x,z,y)=>P.raum?P.raum.y:W.ground(x,z,y),collide:(o,r,y)=>P.raum?P.raum.collide(o,r):buden(o,r)|W.collide(o,r,y),ray:(a,b,p,s)=>P.raum?P.raum.ray(a,b):W.ray(a,b,p,s),riverAt:(x,z,m)=>P.raum?null:W.riverAt(x,z,m),parked:(x,z)=>P.raum?[]:W.parkedNear(x,z)}
/** Figur bewegen: name = Haltung, sitz = Sitzhöhe */
function poseAt(a,dt,v,y,name,sitz){a.model.position.set(a.x,y+(sitz?sitz-.5:0),a.z);a.model.rotation.y=-a.angle;if(sitz&&!['reden','rauchen','zocken','liegen'].includes(name))name='sitzen';haltung(a,dt,name||(v>.15?'gehen':'stehen'),sitz?1:v)}
const buden=(o,r)=>{for(let b of budenRund){let x=o.x-b.x,z=o.z-b.z,d=hyp(x,z),n=1.7+r;if(d<n&&d>0){o.x=b.x+x/d*n;o.z=b.z+z/d*n;return true}}return false}
const orte={}
/** Fester, freier Platz eines Ortes */
function stelle(id){if(orte[id])return orte[id];let o=ORTE[id]||ORTE.doeppersberg,s=W.safe(o[1],o[2],1),q;if(hyp(s.x-o[1],s.z-o[2])>75)s=W.safe(o[1],o[2],0)
else for(let e of [1.5,-1.5,3,-3,5,-5,9,-9]){let k=s.r.w/2*Math.sign(e)+e,p={x:s.x+cos(s.angle)*k,z:s.z+sin(s.angle)*k};if(!W.houseAt(p.x,p.z)&&!W.riverAt(p.x,p.z,14)&&(W.roadAt(p.x,p.z,1)?.d??9)>.6&&!W.collide({...p},.45,W.ground(p.x,p.z))){q=p;break}}
if(q)s={...s,...q};return orte[id]={x:s.x,z:s.z,angle:s.angle,y:W.ground(s.x,s.z),name:o[0],id}}

// ---------- Türen ----------
const tueren={}
function tuer(id){// Tür eines Raums: nächste Hauswand am Ort
if(tueren[id])return tueren[id];let s=stelle(RAEUME[id].ort),best=null,d=1e9
for(let i=0;i<72;i++)for(let r=3;r<60&&r<d;r+=.6){let a=i*TAU/72,x=s.x+sin(a)*r,z=s.z-cos(a)*r,h=W.houseAt(x,z);if(h){if(h.h>3&&h.area>45&&r<d){d=r;best={x:x-sin(a)*.75,z:z+cos(a)*.75,angle:a+PI}}break}}
best??={x:s.x+2,z:s.z,angle:PI/2};let o={x:best.x,z:best.z};W.collide(o,.45,W.ground(o.x,o.z));best.x=o.x;best.z=o.z;best.y=W.ground(o.x,o.z);best.id=id
let g=group(scene,best.x-sin(best.angle)*.55,best.y,best.z+cos(best.angle)*.55);g.rotation.y=-best.angle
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
function raus(){let R=P.raum;if(!R)return;P.raum=null;R.g.visible=false;for(let a of bewohner)a.model.visible=false;bewohner=[];geraeusch('tuer');blende(.35);let d=P.tuer||tuer(R.id);land({x:d.x+sin(d.angle)*.7,z:d.z-cos(d.angle)*.7,angle:d.angle})}
let blendeT=0;const blende=(s=.4)=>{blendeT=s;$('blende').style.opacity=1}

// ---------- Verkehr und Passanten ----------
function near(ok,min,max){for(let n=0;n<46;n++){let a=Math.random()*TAU,q=min+Math.random()*(max-min),x=P.x+sin(a)*q,z=P.z+cos(a)*q;if(x<W.MINX+60||x>W.MINX+W.WX-60||z<W.MINZ+60||z>W.MINZ+W.WZ-60)continue;let rs=W.roadsNear(x,z);if(!rs.length)continue;let r=pick(rs);if(!ok(r))continue;let i=Math.random()*r.pts.length|0,p=r.pts[i],d=hyp(p[0]-P.x,p[1]-P.z);if(d>min&&d<max)return [r,i]}return null}
''')
s=L(26,56)
s=sub(s,("for(let [r,i] of W.nodes.get(W.nodeKey(p))||[])","for(let [r,i] of W.joints(c.r,c.i))"),
("near(verts,c.fresh?25:130,260)","near(r=>r.kind>=1&&r.kind<=3&&!r.gang,c.fresh?25:140,290)"),
("(r.kind===2?3:0)","(r.kind===2?4:r.kind===3?14:0)"),("c.y=W.ground(c.x,c.z);c.live=true","c.y=W.level(r,c.x,c.z);c.live=true"),
("c.y=W.ground(c.x,c.z);c.model.position.set(c.x,c.y,c.z)","c.y=W.ground(c.x,c.z,c.y+1);c.model.position.set(c.x,c.y,c.z)"),
("(P.mode==='air'?300:220)","(P.mode==='air'?360:260)"),("d>340","d>400"),("d>420","d>700"),
("for(let o of peds)if(!o.down&&","for(let o of peds)if(o.live&&!o.ko&&"))
o.append(s)
o.append(r'''const plaetze=new Set(['bus_stop','bench','cafe','pub','bar','kiosk','fast_food','ice_cream','bakery','restaurant','supermarket','memorial','theatre'])
function spawnPed(a){
a.ko=a.down=0;a.hp=60;a.flee=0;a.alt=0;a.gruppe=null
if(a.steht){// Grüppchen an Haltestellen, Bänken und Läden
let l=W.poi.length,best=null,wm=markt();if(wm&&wm.buden.length&&Math.random()<.75){let b=pick(wm.buden);best=['',b.vx+(Math.random()-.5)*2,b.vz+(Math.random()-.5)*2]}else for(let n=0;n<400;n++){let p=W.poi[(a.merk=(a.merk||Math.random()*l|0)+1)%l];if(!plaetze.has(p[0]))continue;let d=hyp(p[1]-P.x,p[2]-P.z);if(d>(a.fresh?8:40)&&d<120){best=p;break}}
if(!best){let q=W.safe(P.x+(Math.random()-.5)*150,P.z+(Math.random()-.5)*150,0);if(!q||d2(q,P)<9)return;best=['',q.x,q.z]}
let w=Math.random()*TAU;a.x=best[1]+sin(w)*1.3;a.z=best[2]+cos(w)*1.3;let o={x:a.x,z:a.z};W.collide(o,.4,W.height(o.x,o.z));if(d2(o,a)>4)return;let r=W.roadAt(o.x,o.z,1);if(r&&r.d<.2&&r.r.kind<4){let q=r.s,ux=q.bx-q.ax,uz=q.bz-q.az,l=hyp(ux,uz)||1;o.x+=-uz/l*(1.4-r.d+r.r.w/2);o.z+=ux/l*(1.4-r.d+r.r.w/2)}
a.x=o.x;a.z=o.z;a.y=W.ground(a.x,a.z,W.height(a.x,a.z)+1);a.angle=Math.atan2(best[1]-a.x,a.z-best[2]);a.halt=pick(['reden','reden','stehen','rauchen','stehen','reden','tanzen'].slice(0,Math.random()<.93?6:7));a.fresh=false;a.live=true;return}
let s=near(r=>r.kind<=2||r.kind===4,a.fresh?6:45,a.fresh?95:125);if(!s)return;a.fresh=false;let [r,i]=s;a.r=r;a.dir=Math.random()<.5?1:-1;a.i=i;if(!r.pts[i+a.dir])a.dir=-a.dir;a.t=0;a.side=Math.random()<.5?1:-1;a.speed=1.1+Math.random()*.6;let q=walkAt(a);if(!q)return;a.x=q.x;a.z=q.z;a.y=W.level(r,a.x,a.z);if(W.houseAt(a.x,a.z))return;a.live=true}
'''+L(58,58)+r'''
function walk(a,dt){
let d=d2(a,P);if(!a.live||d>135){a.live=false;spawnPed(a)}
a.model.visible=a.live&&d<(P.mode==='air'?80:115);if(!a.live)return
let nah=d<30;if(a.nah!==nah){a.nah=nah;a.model.traverse(o=>{if(o.isMesh)o.castShadow=nah})}
if(a.ko){a.ko=Math.max(0,a.ko-dt);a.x+=a.kx*dt;a.z+=a.kz*dt;a.ky-=22*dt;a.alt=Math.max(0,a.alt+a.ky*dt);let k=Math.exp(-dt*(a.alt>0?1.4:6.5));a.kx*=k;a.kz*=k;W.collide(a,.32,W.height(a.x,a.z)+a.alt)
a.y=W.ground(a.x,a.z,a.y+1);a.down=a.ko;poseAt(a,dt,0,a.y+a.alt,'liegen');if(!a.ko){a.down=0;a.flee=5;a.halt=null}return}
if(a.flee>0)a.flee-=dt
if(a.steht&&a.flee<=0){if(a.plausch>0){a.plausch-=dt;a.angle+=wrap(Math.atan2(P.x-a.x,a.z-P.z)-a.angle)*Math.min(1,dt*6)}poseAt(a,d<70||frameNo%3===0?dt:0,0,a.y,a.halt);return}
if(a.steht){let w=Math.atan2(a.x-P.x,P.z-a.z);a.angle=w;a.x+=sin(w)*5*dt;a.z-=cos(w)*5*dt;W.collide(a,.32,a.y);a.y=W.ground(a.x,a.z,a.y+1);poseAt(a,dt,5,a.y);return}
if(a.plausch>0&&!a.flee){a.plausch-=dt;a.angle+=wrap(Math.atan2(P.x-a.x,a.z-P.z)-a.angle)*Math.min(1,dt*6);poseAt(a,dt,0,a.y,'reden');return}
let v=a.flee>0?5.6:a.speed;a.t+=v*dt;let q=walkAt(a);if(!q){a.live=false;return}
if(a.t>q.l){a.t=0;a.i+=a.dir;if(!a.r.pts[a.i+a.dir]){a.dir=-a.dir;a.side=-a.side}q=walkAt(a);if(!q)return}
let k=Math.min(1,dt*5);a.x+=(q.x-a.x)*k;a.z+=(q.z-a.z)*k;a.angle+=wrap(Math.atan2(q.ux,-q.uz)-a.angle)*k
a.y=W.ground(a.x,a.z,a.y+1);poseAt(a,dt,v,a.y)}
function knock(a,dx,dz,force,crime=true){if(a.ko)return;let n=hyp(dx,dz)||1;a.ko=8;a.kx=dx*force/n;a.kz=dz*force/n;a.ky=Math.min(10,force*.59);a.alt=.1;a.angle=Math.atan2(-dx,dz);geraeusch('schlag');P.shake=.13
for(let b of peds)if(b!==a&&!b.ko&&d2(a,b)<16)b.flee=4
if(crime)wanted(1)}
function wanted(n){if(Q?.frieden?.())return;let old=P.heat;P.heat=Math.min(5,P.heat+n);P.hot=13;if(!old)say('Die Wachflieger haben dich im Visier!',2.4)}
''')
s=drin(L(75,109))
s=sub(s,("e.boss?'TALWÄCHTER':names[droneModels.indexOf(e.model)]","e.boss?o.name||'TALWÄCHTER':o.name||names[droneModels.indexOf(e.model)]"),
("let e={hp:130","if(o.mensch)return pruegler(o);let e={hp:130"),
("e.live=false;e.model.visible=false;enemies.splice(enemies.indexOf(e),1);pulse","e.live=false;if(e.mensch){umhauen(e);return}e.model.visible=false;enemies.splice(enemies.indexOf(e),1);pulse"),
("for(let i=enemies.length;i--;)if(f(enemies[i])){enemies[i].model.visible=false;","for(let i=enemies.length;i--;)if(f(enemies[i])){enemies[i].model.visible=false;if(enemies[i].mensch)enemies[i].frei=true;"),
("if(e.boss&&!step?.fight)continue","if(e.mensch){pruegeln(e,dt);continue}\nif(e.boss&&!e.wach){if(d3(P,e)<140)e.wach=true;e.model.position.set(e.x,e.y,e.z);continue}"),
("c=e.boss?e.home:P\n","c=e.boss?e.home:e.home&&d2(e.home,P)>90?e.home:P\n"),
("t.r?W.ground" if False else "t.r?F.ground","t.mensch||!t.max?F.ground"),
("&&!t.live&&!t.r)","&&!t.live)"),
("hit)r.hostile?hurt(10):t.r?knock(t,r.vx,r.vz,14):hurtFoe(t,46)","hit)r.hostile?hurt(10):t.mensch?hurtFoe(t,46):!t.max?knock(t,r.vx,r.vz,14):hurtFoe(t,46)"),
("P.mode==='bahn')continue","P.mode==='bahn'||P.raum)continue"))
i=s.index("function die(");s=s[:i]+r'''function die(text='K. o. · Die Jungs flicken dich wieder zusammen.'){S.cash=Math.max(0,S.cash-50);P.hp=100;P.heat=0;blende(.6);clearFoes();say(text,3.4);if(Q?.aktiv)Q.neustart();else if(P.raum)raus();else land(W.safe(P.x,P.z))}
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
'''
s=s.replace("'Talwächter zerstört'","e.name+' zerstört'")
s=s.replace("e.flash=.1;","e.flash=.12;if(e.mensch){e.taumel=.35;blut(e.x,e.y+1.4,e.z)}")
o.append(s)
s=drin(L(111,177))
s=sub(s,("function land(s){leave();P.mode='foot'","function land(s){leave();if(P.raum){P.raum.g.visible=false;P.raum=null;for(let a of bewohner)a.model.visible=false;bewohner=[]}P.mode='foot'"),
("P.y=F.floor(s.x,s.z,F.ground(s.x,s.z))","P.y=s.y??W.height(s.x,s.z)"),
("function lift(x,y,z){leave();","function lift(x,y,z){leave();if(P.raum)land(P.tuer||P);"),
("if(step?.noLand)say('Hier jetzt nicht landen!',1.5);else{","{"),
("sp=P.boost?118:46","sp=P.boost?150:52"),("P.boost?118:74","P.boost?150:80"),("P.boost?-11:14","P.boost?-6:14"),
("P.y=Math.min(P.y,360)","P.y=Math.min(P.y,620)"),
("if(tap.KeyQ){if(step?.noFly)say('Luftraum gesperrt! Nimm das Auto.',2);else{","if(tap.KeyQ){if(P.raum)say('Drinnen fliegt nur die Lampe. Erst raus.',2);else if(!anzugBereit()){}else{"),
("if(tap.KeyQ){if(step?.noFly)say('Luftraum gesperrt! Bleib im Auto.',2);else{lift()}}","if(tap.KeyQ&&anzugBereit())lift()"),
("if(b.live&&!b.down)","if(b.live&&!b.ko)"),
("for(let c of traffic)if(c.live&&Math.abs(c.y-P.y)<1.5)","if(!P.raum)for(let c of traffic)if(c.live&&Math.abs(c.y-P.y)<1.5)"),
("hero.x=P.x;hero.z=P.z;hero.down=0;poseAt(hero,dt,P.grounded?hyp(P.vx,P.vz):0,P.y,P.grounded?0:.01)","hero.x=P.x;hero.z=P.z;hero.down=0;poseAt(hero,dt,P.grounded?hyp(P.vx,P.vz):0,P.y,P.dash>0?'getroffen':P.kampfT>0&&hyp(P.vx,P.vz)<.4?'boxen':null);P.kampfT=enemies.some(e=>e.mensch&&d2(e,P)<8)?1:0\nif(tap.KeyX&&P.dash<=0&&P.en>12){P.dash=.35;P.en-=12;let w=a?P.yaw+Math.atan2(s,f):P.yaw+PI;P.vx=sin(w)*11;P.vz=-cos(w)*11;tone(230,.18,.05)}if(P.dash>0)P.dash-=dt"),
("let t=peds.filter(b=>b.live&&!b.down&&d2(b,P)<2.2)[0];tone(130,.09,.05,'triangle');if(t)knock(t,t.x-P.x,t.z-P.z,8)","let e=enemies.filter(b=>b.mensch&&d2(b,P)<2.4).sort((a,b)=>d2(a,P)-d2(b,P))[0],t=!P.raum&&!e&&peds.filter(b=>b.live&&!b.ko&&d2(b,P)<2.2)[0];tone(130,.09,.05,'triangle');if(e){hero.angle=Math.atan2(e.x-P.x,P.z-e.z);let n=d2(e,P)||1;e.x+=(e.x-P.x)/n*.5;e.z+=(e.z-P.z)/n*.5;F.collide(e,.34,e.y);geraeusch('schlag');P.shake=.12;hurtFoe(e,24)}else if(t)knock(t,t.x-P.x,t.z-P.z,8)"),
("let g=goal()","let g=goal()") if False else ("tone(P.auto?880:440,.1)","tone(P.auto?880:440,.1);tap.KeyE=0"))
s=s.replace("splash();return","splash();return")
o.append(s)
o[-1]=sub(o[-1],("if(tap.KeyQ){lift();say('Absprung!',1.2)}","if(tap.KeyQ&&anzugBereit()){lift();say('Absprung!',1.2)}"))
s=L(179,189)
s=sub(s,("i<7","i<14"),("(W.railLength-160)/7","(W.railLength-160)/14"),("trains[3].hero=true\n",""),("let held=S.stage<5&&!movie?.train\n",""),("if(held){t.v=0;t.place(t.s,t.dir*2,t.dir);continue}","let sicht=d2(W.onRail(t.s),mitte)<1800;t.g.visible=sicht;if(!S.welt.strom&&!movie){t.v=0;if(sicht)t.place(t.s,t.dir*2,t.dir);continue}"),("t.g.visible=true;t.place","if(sicht)t.place"))
o.append(s)
o.append(r'''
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
const rings=[hoop(),hoop(),hoop()],mark=new T.Mesh(new T.CylinderGeometry(1,1,60,28,1,true),flat(0xffdc39,null,{transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}));scene.add(mark);mark.visible=false
const goal=()=>P.raum?Q?.zielDrin?.()||null:Q?.ziel?.()||(job?{x:job.to.x,z:job.to.z,y:W.ground(job.to.x,job.to.z)}:null)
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
''')
# Waffen
s=drin(L(249,262))
s=sub(s,("for(let e of enemies)test(e,e.y,280)","for(let e of enemies)test(e,e.y,e.mensch?70:280)"),("if(!lock&&P.mode==='foot')for(let e of peds)if(e.live&&!e.down)","if(!lock&&P.mode==='foot'&&!P.raum&&!enemies.length&&keys.Fire)for(let e of peds)if(e.live&&!e.ko)"),
("y:lock.y!==undefined&&!lock.r?lock.y:F.ground(lock.x,lock.z)+1.1","y:lock.mensch||!lock.max?lock.y+1.1:lock.y"),
("lock.r?knock(lock,ux,uz,12):hurtFoe(lock,14)","lock.max?hurtFoe(lock,14):knock(lock,ux,uz,12)"))
o.append(s)
o.append(r'''function actions(){
tornister.visible=!!S.flags.anzug&&!S.anzugAus
if(tap.KeyH&&P.mode==='foot'&&S.flags.anzug){if(S.anzugAus)anzugBereit();else anziehen(false)}
if(P.raum&&S.anzugAus&&beimSchrank()&&tap.KeyQ){anzugBereit();tap.KeyQ=0}
if(Q?.aktion?.())return
if(P.mode==='car'){if(Math.abs(P.car.speed)<7){act('Aussteigen');if(tap.KeyE){let c=P.car,o={x:c.x-cos(c.angle)*1.9,z:c.z-sin(c.angle)*1.9};leave();W.collide(o,.35,c.y);P.mode='foot';P.x=o.x;P.z=o.z;P.vx=P.vz=P.vy=0;P.y=W.floor(o.x,o.z,c.y+.5);tap.KeyE=0;geraeusch('tuer')}}
if(tap.KeyR){let t=radio(++S.sender);say('♪ '+t.name,2.5)}return}
if(P.mode==='bahn'){let t=P.train;if(t.wait>0&&t.at){act('Aussteigen · '+t.at.name);if(tap.KeyE){let q=W.onRail(t.s,t.dir*9);land(W.safe(q.x,q.z))}}return}
if(P.mode!=='foot')return
if(P.raum){let R=P.raum;if(hyp(R.ausgang.x-P.x,R.ausgang.z-P.z)<1.7){act('Rausgehen');if(tap.KeyE)raus();return}
let a=bewohner.filter(a=>d2(a,P)<2.3).sort((a,b)=>d2(a,P)-d2(b,P))[0];if(a){let w=a===bewohner[0]&&a.id==='passant';act(w?'Bestellen · 3 €':'Reden · '+(LEUTE[a.id]?.name||'Gast'));if(tap.KeyE){a.angle=Math.atan2(P.x-a.x,a.z-P.z);plaudern(a,w?'wirt':a.id);if(w&&S.cash>=3){S.cash-=3;P.hp=P.en=100;geraeusch('kasse')}tap.KeyE=0}}return}
if(tap.KeyT)rufAuto()
for(let id in RAEUME){let t=tueren[id];if(t&&d2(t,P)<2.4&&Math.abs(t.y-P.y)<3){act('Reingehen · '+RAEUME[id].name);if(tap.KeyE){enter(id,t);tap.KeyE=0}return}}
if(!Q?.aktiv&&!job&&d2(P,rico)<3.2){act('Kurierjob annehmen');if(tap.KeyE){let to=stelle(pick(Object.keys(ORTE).filter(k=>{let d=hyp(ORTE[k][1]-P.x,ORTE[k][2]-P.z);return d>350&&d<3500}))),d=W.route(P,to)?.length||d2(to,P)*1.5;job={to,t:Math.round(d/11+26),pay:Math.round(d*.25/10)*10};say('Rico: „'+pick(['Heiß und fettig, also gib Gas.','Frag nicht, was drin ist. Es ist Pizza.','Der Kunde zahlt gut und wartet schlecht.'])+'“',3.4);tap.KeyE=0;return}}
let c=traffic.filter(c=>c.live&&d2(c,P)<3.6&&Math.abs(c.y-P.y)<2).sort((a,b)=>d2(a,P)-d2(b,P))[0]
if(c){act('Einsteigen');if(tap.KeyE){if(!c.stolen&&c!==getaway)wanted(1);einsteigen(c)}return}
for(let s of W.stations){let q=W.onRail(s.s);if(hyp(q.x-P.x,q.z-P.z)<34){if(!S.welt.strom){act('Kein Strom · Die Schwebebahn steht');return}act('Schwebebahn nehmen · '+s.name);if(tap.KeyE){let t=trains.reduce((a,b)=>Math.abs(a.s-s.s)<Math.abs(b.s-s.s)?a:b);t.s=s.s;t.last=t.at=s;t.wait=2.5;t.v=0;P.train=t;P.mode='bahn';P.look=0;let r=W.onRail(t.s);P.yaw=Math.atan2(r.ux*t.dir,-r.uz*t.dir);say('Nächste Fahrt ab '+s.name+' · Q springt ab',3)}return}}
let a=peds.filter(a=>a.live&&!a.ko&&a.flee<=0&&d2(a,P)<2.1&&Math.abs(a.y-P.y)<2)[0];if(a){act('Anquatschen');if(tap.KeyE){a.plausch=3.5;plaudern(a,S.welt.strom?'passant':pick(['passant','dunkel']));tap.KeyE=0}return}
let bu=markt()?.buden.find(b=>d2(b,P)<3.4);if(bu){act(bu.was+' · 4 €');if(tap.KeyE){tap.KeyE=0;if(S.cash<4)say('Nicht genug Geld.',1.5);else{S.cash-=4;P.hp=P.en=100;geraeusch('kasse');say(pick(['Heiß! Heiß! Heiß! … Geil.','Schmeckt wie früher.','Drei Kilo Puderzucker, null Reue.','Frohe Weihnachten, sagt der Mann in der Bude.']),2.4)}}return}
if(frameNo%6===0){vorLaden=null;for(let w=0;w<8;w++){let x=P.x+sin(w*PI/4)*1.7,z=P.z-cos(w*PI/4)*1.7,b=W.houseAt(x,z,P.y);if(b?.shop){vorLaden={b,angle:w*PI/4+PI};break}}}
if(vorLaden){let n=(vorLaden.b.shop-1)%15;act('Reingehen · '+ladenName[n]);if(tap.KeyE){enter(laden[n],{x:P.x,z:P.z,angle:vorLaden.angle},ladenName[n]);tap.KeyE=0}}}
let vorLaden=null
function plaudern(a,id){let l=PLAUDERN[id]||PLAUDERN.passant;a.nr=(a.nr??Math.random()*l.length|0)+1;untertitel(LEUTE[id]?.name&&id!=='passant'?id:null,l[a.nr%l.length]);a.spricht=true;setTimeout(()=>a.spricht=false,2400);piepsen(id)}
function einsteigen(c){P.car=c;P.mode='car';c.live=c.stolen=true;c.drift=c.angle;c.speed=0;P.yaw=c.angle;P.look=0;geraeusch('tuer')}
/** Eigenes Auto auf die nächste Straße stellen */
function rufAuto(still){if(P.raum||P.car===getaway)return;let s=W.safe(P.x,P.z,1);if(!s||d2(s,P)>260){if(!still)say('Hier kommt kein Auto hin.',2);return}Object.assign(getaway,{x:s.x,z:s.z,y:W.ground(s.x,s.z,W.height(s.x,s.z)+1),angle:s.angle,speed:0,live:true,stolen:true,r:null,fall:0});for(let c of traffic)if(c!==getaway&&d2(c,getaway)<7)c.live=false;seat(getaway,1);getaway.model.visible=true;if(!still)say('Dein gelber Wagen steht '+Math.round(d2(s,P))+' m weiter.',2.4)}
function police(dt){
if(P.heat>0&&!P.raum){let want=Math.min(3,Math.ceil(P.heat/1.7)),have=enemies.filter(e=>e.police).length;if(have<want&&Math.random()<dt*.6){let a=Math.random()*TAU;foe({police:true,x:P.x+sin(a)*110,y:P.y+50,z:P.z+cos(a)*110,hp:80,max:80,next:3.5})}
P.hot-=dt;if(P.hot<=0){P.heat--;P.hot=7;if(!P.heat){clearFoes(e=>e.police);say('Wachflieger abgehängt!',2)}}}}
''')
o.append(L(274,274))
o.append(r'''function jobs(dt){if(!job)return;job.t-=dt;if(d2(P,job.to)<11&&P.mode!=='air'){S.cash+=job.pay;S.jobs++;say(job.to.name+' beliefert · +'+job.pay+' €',3);geraeusch('kasse');job=null;save()}else if(job.t<=0){job=null;say('Zu spät, die Pizza ist kalt. Rico hat Neues.',3)}}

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
const fang=()=>{try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}
$('next').onclick=()=>{wake();next()};$('skip').onclick=()=>next(true)
function film(dt){
let m=movie,s=m.list[m.i],R=m.R,zeit=s.effekt==='zeitlupe'?.35:1;m.t+=dt;let u=m.t,B=m.base,sp=m.sp
let n=Math.floor(u*62);if(n<m.voll.length+3)$('txt').textContent=m.voll.slice(0,n)
for(let [id,a] of m.cast){a.spricht=a===sp&&n<m.voll.length+10;poseAt(a,dt*zeit,0,a.y,a.halt||'stehen',a.sitz)}
if(m.blitz>0&&(m.blitz-=dt)<=0)$('blitz').style.opacity=0
let c=sp||[...m.cast.values()][0]||B,k=s.kamera||'halb',kopf=c===B?c.y+1.2:(c.head.getWorldPosition(kopfV),kopfV.y+.1),w=m.w0,l,h=0,blick=kopf-.06
if(!sp&&k==='nah')k='halb'
if(k==='nah'){w+=.42*m.seite+u*.012;l=1.45;blick-=.06}else if(k==='halb'){w+=.62*m.seite+u*.02;l=2.5;blick-=.25}else if(k==='schwenk'){w+=-.7+u*.13;l=R?3.2:4.4;blick-=.2}
else if(k==='boden'){w+=.35*m.seite;l=2.3;h=-1.15}else if(k==='drohne'){w+=.5+u*.06;l=R?4.2:58+u*2;h=R?1.4:36}else if(k==='total'){w+=.8*m.seite+u*.03;l=R?4.8:10;h=R?.7:2.6;blick-=.4}
else if(k==='schulter'){let o=[...m.cast.values()].find(a=>a!==c);if(o){let d=d2(o,c)||1;w=Math.atan2(o.x-c.x,c.z-o.z)+.32*m.seite;l=d+1.1;h=.22}else{w+=.5;l=2.4}}else{w+=.6;l=2.6}
if(m.riese&&!sp){let r=(k==='drohne'?92:62)-u,a=w+u*.04,x=B.x+sin(a)*r,q=B.z-cos(a)*r;boss.position.y=B.y+44+sin(time)*1.5;boss.rotation.y=PI-a;camera.position.set(x,Math.max(B.y+(k==='boden'?11:30),W.floor(x,q,1e4)+3),q);if(m.wackel>0){m.wackel-=dt;camera.position.y+=cos(time*77)*.3*m.wackel}camera.lookAt(B.x,boss.position.y-4,B.z);camera.fov=52;camera.updateProjectionMatrix();if(!m.wahl&&u>m.len+1.2)next();return}
let e={x:c.x,y:kopf,z:c.z},z={x:c.x+sin(w)*l,y:kopf+h,z:c.z-cos(w)*l};if(!R)z.y=Math.max(z.y,W.height(z.x,z.z)+.3)
let q=R?R.ray(e,z):W.ray(e,z,.15,.25);if(q<.6&&k!=='drohne'){let best=q;for(let i=1;i<9;i++){let v=w+(i%2?1:-1)*Math.ceil(i/2)*.5,y={x:c.x+sin(v)*l,y:z.y,z:c.z-cos(v)*l},r=R?R.ray(e,y):W.ray(e,y,.15,.25);if(r>best+.1){best=r;z=y;q=r;m.w0+=v-w;break}}}
if(k==='drohne'&&!R){q=1;z.y=Math.max(z.y,W.floor(z.x,z.z,1e4)+6)}
q=Math.max(.12,q*.94);camera.position.set(e.x+(z.x-e.x)*q,e.y+(z.y-e.y)*q,e.z+(z.z-e.z)*q);if(m.wackel>0){m.wackel-=dt;camera.position.x+=sin(time*90)*.04*m.wackel;camera.position.y+=cos(time*77)*.05*m.wackel}
camera.lookAt(c.x,blick,c.z);let f=k==='nah'?38:k==='drohne'?52:46;if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}
if(!m.wahl&&u>m.len+1.2)next()}
/** Entscheidung: frage mit Antworten */
function frage(wer,t,opts,cb){let k=time-filmAus.zeit<.6?filmAus.ort:P.raum?{raum:P.raum.id}:{};play([{wer,t,...k,mit:wer==='lakuee'?[]:['lakuee'],kamera:'halb'}],cb,{wahl:opts})}
function karte(klein,gross,text='',s=4){$('karteikarte').children[0].textContent=klein;$('karteikarte').children[1].textContent=gross;$('karteikarte').children[2].textContent=text;$('karteikarte').className='an';karteT=s}let karteT=0

// ---------- Abspann ----------
let credits=null
function abspann(done){let e=$('abspann').firstChild;e.replaceChildren();for(let b of ABSPANN){let h=document.createElement('h2');h.textContent=b.kopf;e.append(h);for(let z of b.zeilen){let p=document.createElement('p');p.textContent=z;e.append(p)}}
$('abspann').hidden=false;$('hud').hidden=true;$('pause').hidden=true;paused=false;document.exitPointerLock?.();credits={t:0,done,y:innerHeight,orte:['doeppersberg','oelberg','stadthalle','zoo','muengsten','remscheid','ronsdorf','barmen','vohwinkel']}}
function abspannEnde(){let c=credits;if(!c)return;credits=null;$('abspann').hidden=true;$('hud').hidden=false;c.done?.()}
$('abweg').onclick=abspannEnde
function rollen(dt){let c=credits,e=$('abspann').firstChild;c.t+=dt;c.y-=dt*Math.max(46,innerHeight*.062);e.style.transform='translateY('+c.y+'px)';let i=Math.floor(c.t/11)%c.orte.length,o=stelle(c.orte[i]),w=c.t*.09+i,l=95;if(c.i!==i){c.i=i;blende(.5);W.stream(o.x,o.z,200)}
let x=o.x+sin(w)*l,z=o.z+cos(w)*l;camera.position.set(x,Math.max(o.y+38,W.floor(x,z,1e4)+8),z);camera.lookAt(o.x,o.y+8,o.z);if(c.y<-e.offsetHeight-60)abspannEnde()}
''')
# Kamera
s=drin(L(276,286))
s=sub(s,("m==='bahn'?17:3.7","m==='bahn'?17:P.raum?2.5:3.7"),("F.ground(to.x,to.z,base.y+1)+.25","(P.raum?P.raum.y:W.ground(to.x,to.z,base.y+1))+.25"))
o.append(s)
o.append(r'''
// ---------- Himmel, Wetter, Licht ----------
sky.visible=false
const hu={zenit:{value:new T.Color()},rand:{value:new T.Color()},glut:{value:new T.Color()},wolke:{value:new T.Color()},sonne:{value:V(.25,.2,-1).normalize()},nacht:{value:0},dicht:{value:.5},zeit:{value:0}}
const himmel=new T.Mesh(new T.SphereGeometry(880,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:hu,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 zenit,rand,glut,wolke,sonne;uniform float nacht,dicht,zeit;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,sonne),0.);vec3 c=mix(rand,zenit,pow(smoothstep(0.,.75,h),.6));c+=glut*(pow(s,6.)*.45+pow(s,40.)*.6)*(1.-h);
c+=vec3(1.,.93,.78)*smoothstep(.9994,.9997,s)*(1.-nacht)*3.*(1.-smoothstep(.75,1.,dicht));c+=vec3(.75,.8,.9)*smoothstep(.9996,.9998,max(dot(v,normalize(vec3(-.4,.55,-.7))),0.))*nacht*1.4;
vec2 g=floor(v.xz/(h+.4)*170.);c+=step(.9965,h2(g))*nacht*smoothstep(.05,.3,h)*(.4+.6*h2(g+3.))*(1.-smoothstep(.5,.9,dicht));
vec2 p=v.xz/(h+.12)*1.5+zeit*.004;float f=fb(p*1.6),k=smoothstep(1.-dicht,1.35-dicht*.6,f+.22)*smoothstep(0.,.13,h);float l=fb(p*1.6+sonne.xz*.12);c=mix(c,wolke*(1.+.55*(f-l))+glut*.25*s,k*.86);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));himmel.renderOrder=-3;himmel.frustumCulled=false;scene.add(himmel)
const hemi=scene.children.find(o=>o.isHemisphereLight),strahler=new T.SpotLight(0xfff0d2,0,70,.62,.6,1.2);scene.add(strahler,strahler.target)
const warm1=new T.PointLight(0xffb45a,0,42,1.3);scene.add(warm1)
const Z={tag:{zenit:0x2f74c8,rand:0xbfdcf0,glut:0x807050,wolke:0xffffff,sonne:[.5,.78,-.55],sun:3.4,sc:0xfff3df,hemi:1.55,hc:0xe6f1ff,gc:0x8d8a80,fog:0xc4d8e6,nacht:0,fenster:.12},abend:{zenit:0x24508c,rand:0xf7b07a,glut:0xff8a3c,wolke:0xf0a08a,sonne:[.42,.36,-.84],sun:3.1,sc:0xffc78a,hemi:1.2,hc:0xffe6d8,gc:0x8a83a0,fog:0xe3b698,nacht:0,fenster:.75},nacht:{zenit:0x060b1c,rand:0x1c2a4a,glut:0x101828,wolke:0x1a2234,sonne:[-.4,.55,-.7],sun:.55,sc:0x9db8ff,hemi:.62,hc:0x7f9ae0,gc:0x3a3a50,fog:0x141d33,nacht:1,fenster:1.5}}
const LN={f:.0003,fen:.7,sun:3,hemi:1.2,dunkel:0},farben=['zenit','rand','glut','wolke'],regenM=(()=>{let g=new T.BufferGeometry(),v=[];for(let i=0;i<1400;i++){let x=(Math.random()-.5)*44,y=Math.random()*24,z=(Math.random()-.5)*44;v.push(x,y,z,x+.05,y+.75,z)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));let m=new T.LineSegments(g,new T.LineBasicMaterial({color:0xaec6da,transparent:true,opacity:.35,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})()
const schneeM=(()=>{let g=new T.BufferGeometry(),v=[];for(let i=0;i<2600;i++){let x=(Math.random()-.5)*40,y=Math.random()*18,z=(Math.random()-.5)*40;v.push(x,y,z);if(y<6)v.push(x,y+18,z)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));let m=new T.Points(g,new T.PointsMaterial({map:texture(32,32,c=>{let g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffffcc');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,32,32)}),size:.07,transparent:true,depthWrite:false,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})()
let sofort=true
function welt(w={}){let alt=S.welt.strom;Object.assign(S.welt,w);if(w.strom!==undefined&&w.strom!==alt&&ready){geraeusch(w.strom?'strom_an':'strom_aus');if(!w.strom)say('Stromausfall.',2.5)}if(P.raum)P.raum.licht(S.welt.strom);let r=S.welt.wetter==='regen';geraeusch('regen',r&&!P.raum);schirme(r);if(!ready)sofort=true}
const c1=new T.Color()
function wetter(dt){let R=movie?movie.R:P.raum,z=Z[S.welt.zeit]||Z.abend,w=S.welt.wetter,k=sofort?1:1-Math.exp(-dt*1.6);sofort=false
for(let f of farben){c1.set(z[f]);if(w!=='klar')c1.lerp(new T.Color(S.welt.zeit==='nacht'?0x10141d:0x8d97a0),.72);hu[f].value.lerp(c1,k)}
hu.sonne.value.lerp(V(...z.sonne).normalize(),k).normalize();hu.nacht.value+=(z.nacht*(S.welt.strom?.6:1.3)-hu.nacht.value)*k;hu.dicht.value+=((w==='klar'?.42:1)-hu.dicht.value)*k;hu.zeit.value=time
c1.set(z.fog);if(w!=='klar')c1.lerp(new T.Color(S.welt.zeit==='nacht'?0x141a24:0xa3acb3),.75);scene.fog.color.lerp(c1,k);scene.fog.density+=((R?0:w==='nebel'?.0055:w==='regen'||w==='schnee'?.0011:.00019)-scene.fog.density)*(R||scene.fog.density===0?1:k)
let trueb=w==='klar'?1:.35,an=S.welt.strom?1:0;LN.sun+=((R?0:z.sun*trueb)-LN.sun)*(R?1:k);LN.hemi+=((R?(an?1.35:.5):z.hemi*(w==='klar'?1:1.15)*(an||!z.nacht?1:.8))-LN.hemi)*(R?1:k);sun.intensity=LN.sun;hemi.intensity=LN.hemi;sun.color.set(z.sc);hemi.color.set(R?0xfff0dd:z.hc);hemi.groundColor.set(R?0x9a8878:z.gc)
W.licht.value+=(z.fenster*an-W.licht.value)*Math.min(1,k*3);W.lampen.color.setHex(an&&S.welt.zeit!=='tag'?0xffdc9a:0x6a675f)
let nacht=S.welt.zeit==='nacht'||!an&&S.welt.zeit!=='tag';if(!R&&!movie&&nacht&&(P.mode==='car'||P.mode==='foot')){let c=P.mode==='car',a=c?P.car.angle:P.yaw;strahler.intensity=c?160:60;strahler.position.set(P.x+sin(a)*(c?2:.3),P.y+(c?.9:1.6),P.z-cos(a)*(c?2:.3));strahler.target.position.set(P.x+sin(a)*20,P.y+(c?-.6:.6-P.pitch*14),P.z-cos(a)*20)}else strahler.intensity=0
let schneit=w==='schnee'&&!R;schneeM.visible=schneit;if(schneit)schneeM.position.set(camera.position.x+sin(time*.4)*1.5,camera.position.y-10-(time*1.5%6),camera.position.z+cos(time*.31)*1.2)
{let m=!R&&S.welt.zeit!=='tag'&&S.welt.strom?maerkte.find(m=>hyp(m.x-camera.position.x,m.z-camera.position.z)<160):null;warm1.intensity=m?130:0;if(m)warm1.position.set(m.x+3,W.height(m.x,m.z)+5,m.z+4)}
let regnet=w==='regen'&&!R;regenM.visible=regnet;if(regnet){regenM.position.set(camera.position.x,camera.position.y-10-(time*19%6),camera.position.z)}
himmel.position.copy(camera.position);himmel.visible=!R}
''')
s=L(287,293)
s=sub(s,("s=movie?70","s=movie||credits?70"),(";sky.position.copy(camera.position)",""),
("let g=s/16,","if(movie?.R||P.raum&&!movie)p=mitte;let g=s/16,"),("sun.position.set(x+150,y+215,z-318)","let h=hu.sonne.value;sun.position.set(x+h.x*400,y+Math.max(.3,h.y)*400,z+h.z*400)"),
("let q=cpu?640:[1280,1920,2560][S.q]","let q=[1280,2560,3840][S.q]"),("camera.far=5200","camera.far=17000"),("if(!cpu){",""),("W.view.near=[290,470,620][S.q];W.view.props=[230,430,640][S.q];W.view.far=[1500,3400,5200][S.q];W.view.res=[512,1024,2048][S.q];","W.view.near=[260,450,620][S.q];W.view.props=[210,420,620][S.q];W.view.far=[1300,2800,4600][S.q];W.view.mid=[700,1250,1900][S.q];W.view.res=[512,1024,2048][S.q];"),("needsUpdate=true})}}","needsUpdate=true});nach.stufe(S.q)}"))
o.append(s)
s=L(295,331)
s=sub(s,("const ms=.5;let navi=null","let navi=null,naviZiel=null"),
(L(298,298),"function navigate(){let g=goal();if(P.mode!=='car'||!g||P.raum){navi=null;return}if(navi&&naviZiel&&d2(naviZiel,g)<15){let d=1e9,i0=0;navi.forEach((p,i)=>{let n=hyp(p[0]-P.x,p[1]-P.z);if(n<d){d=n;i0=i}});if(d<45||navi.length<3){if(i0>1)navi=navi.slice(i0-1);return}}naviZiel={x:g.x,z:g.z};navi=W.route({x:P.x+P.vx*.6,z:P.z+P.vz*.6},g)?.pts||null}"),
("let q=r*1.45,sx=(P.x-q-W.MINX)*ms,sy=(P.z-q-W.MINZ)*ms;c.drawImage(W.mapCanvas,sx,sy,q*2*ms,q*2*ms,-q,-q,q*2,q*2)","let lk=W.localMap(mitte.x,mitte.z);if(P.raum){c.restore();c.fillStyle='#1b2230';c.fillRect(0,0,n,n);c.fillStyle='#fff';c.textAlign='center';c.font='bold 30px sans-serif';let t=P.raum.titel.split(' ');t.forEach((w,i)=>c.fillText(w,n/2,n/2+(i-(t.length-1)/2)*36));return}c.drawImage(lk.c,lk.x-768-P.x,lk.z-768-P.z)"),
("for(let e of enemies)dot(e,'#ff4965',8,true)","for(let id in tueren)if(d2(tueren[id],P)<r)dot(tueren[id],'#8fe8cf',5);for(let a of begleiter)dot(a,'#9fdc6a',6);for(let q of Q?.punkte?.()||[])dot(q,q.haupt?'#ffdc39':'#c79bff',8);for(let e of enemies)dot(e,'#ff4965',8,true)"),
("[['F','Schlag'],['Q','Anzug']" if False else "['F','Schlag'],['Q','Anzug'],['M','Karte']","['F','Schlag'],['T','Auto'],['Q','Anzug'],['M','Karte']"),
("helps[enemies.length&&P.mode==='air'?'fight':P.mode].map(","helps[enemies.length&&P.mode==='air'?'fight':P.mode].filter(([a])=>a!=='Q'||P.mode==='air'||S.flags.anzug&&!P.raum).map("),("['E','Aussteigen']],bahn","['R','Radio'],['E','Aussteigen']],bahn"),
("setT('mission',step?.title||'');setT('task',step?.text?.()||'');let b=step?.bar?.()||0","setT('mission',Q?.titel?.()||'');setT('task',Q?.text?.()||'');let b=Q?.balken?.()||0"),
("+(cpu?' · CPU':'')",""),("let ck=step?.clock?.()","let ck=Q?.uhr?.()??job?.t"),
("(actText.startsWith('Strecke')?'':'<kbd>E</kbd> ')","(actText.startsWith('Kein')?'':'<kbd>E</kbd> ')"),
("if(frameNo%12===0){let r=W.roadAt(P.x,P.z,0,true);if(r&&r.d<14)setT('strasse',r.r.name)}","if(frameNo%20===0){let r=!P.raum&&W.roadAt(P.x,P.z,0,true),v=viertel(mitte.x,mitte.z);setT('strasse',P.raum?P.raum.titel:r&&r.d<14&&r.r.name?r.r.name:v);if(v!==altV){if(altV&&ready&&!P.raum)karte('',v,'',2.2);altV=v}}setT('sender',P.mode==='car'&&klang.titel?'♪ '+klang.titel:'')"),
("z.hidden=!g||g.boss&&step.fight","z.hidden=!g||g.boss&&g.wach"),
("lock.r?W.ground(lock.x,lock.z)+1.2:lock.y","lock.mensch||!lock.max?lock.y+1.2:lock.y"),
("enemies.find(e=>e.boss&&step?.fight)||(lock&&!lock.r?lock:null)","enemies.find(e=>e.boss&&e.wach)||(lock?.max?lock:null)"))
i=s.index("function bigMap(");j=s.index("const helps=");s=s[:i]+r'''let altV='';const viertel=(x,z)=>{let b='',d=1e9;for(let [n,a,c] of VIERTEL){let q=hyp(a-x,c-z);if(q<d){d=q;b=n}}return b}
const sicht={x:0,z:0,k:.12}
function bigMap(){let e=$('karte'),c=e.getContext('2d'),n=1000,X=x=>(x-sicht.x)*sicht.k+n/2,Z=z=>(z-sicht.z)*sicht.k+n/2,ms=W.mapScale;c.setTransform(1,0,0,1,0,0);c.fillStyle='#1d2723';c.fillRect(0,0,n,n);c.drawImage(W.mapCanvas,X(W.MINX),Z(W.MINZ),W.WX*sicht.k,W.WZ*sicht.k)
c.textAlign='center';c.shadowColor='#000';c.shadowBlur=6;c.fillStyle='#fff';c.font='bold '+(sicht.k<.1?17:22)+'px sans-serif';for(let [t,x,z] of VIERTEL)c.fillText(t.toUpperCase(),X(x),Z(z))
if(sicht.k>.1){c.font='20px sans-serif';for(let o of crownsAt)if(!S.crowns.includes(o.i)){c.fillStyle='#ffdc39';c.fillText('♛',X(o.x),Z(o.z)+7)}for(let id in RAEUME){let o=ORTE[RAEUME[id].ort];c.fillStyle='#8fe8cf';c.fillRect(X(o[1])-5,Z(o[2])-5,10,10);if(sicht.k>.3){c.font='15px sans-serif';c.fillText(RAEUME[id].name,X(o[1]),Z(o[2])-9);c.font='20px sans-serif'}}}
if(navi){c.strokeStyle='#ffdc39';c.lineWidth=4;c.beginPath();for(let [x,z] of navi)c.lineTo(X(x),Z(z));c.stroke()}
for(let q of Q?.punkte?.()||[]){c.fillStyle=q.haupt?'#ffdc39':'#c79bff';c.beginPath();c.arc(X(q.x),Z(q.z),11,0,TAU);c.fill();c.fillStyle='#14131e';c.font='bold 17px sans-serif';c.fillText('!',X(q.x),Z(q.z)+6)}
let g=goal();if(P.raum)g=null;if(g){c.save();c.translate(X(g.x),Z(g.z));c.rotate(PI/4);c.fillStyle='#ffdc39';c.fillRect(-9,-9,18,18);c.restore()}
c.save();c.translate(X(mitte.x),Z(mitte.z));c.rotate(P.yaw);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-17);c.lineTo(11,12);c.lineTo(0,6);c.lineTo(-11,12);c.fill();c.restore();c.shadowBlur=0}
'''+s[j:]
i=s.index("function markers(){");s=s[:i]+r'''function markers(){
let ring=Q?.ringe?.()||[];for(let i=0;i<3;i++){let r=rings[i],g=ring[i];r.visible=!!g;if(!g)continue;r.position.set(g.x,g.y,g.z);let q=ring[i+1]||P;r.rotation.y=Math.atan2(q.x-g.x,q.z-g.z);r.scale.setScalar(i?1.1:1.5+.06*sin(time*4))}
let g=P.raum?null:goal(),l=!g&&!Q?.aktiv?(Q?.punkte?.()||[]).filter(q=>d2(q,P)<400).sort((a,b)=>d2(a,P)-d2(b,P))[0]:null;let m=g||l;mark.visible=!!m&&!m.boss&&!ring.length;if(mark.visible){let y=m.y??W.ground(m.x,m.z),s=clamp((m.r||3),1.2,14);mark.position.set(m.x,y+29,m.z);mark.scale.set(s,1,s);mark.material.opacity=.24*clamp((hyp(camera.position.x-m.x,camera.position.z-m.z)-s-2)/22,.06,1)}
rico.model.visible=d2(rico,camera.position)<120&&!P.raum;if(rico.model.visible){if(d2(rico,P)<12)rico.angle=Math.atan2(P.x-rico.x,rico.z-P.z);poseAt(rico,.016,0,rico.y,'reden')}
for(let id in RAEUME){let t=tueren[id];if(!t){let o=ORTE[RAEUME[id].ort];if(hyp(o[1]-P.x,o[2]-P.z)<330&&!P.raum)t=tuer(id)}if(t)t.g.visible=d2(t,camera.position)<260}
if(P.raum){P.raum.update(time);for(let a of bewohner)poseAt(a,.016,0,a.y,a.halt,a.sitz)}}'''
o.append(s)
s=L(333,341)+'\n'+L(342,356)
s=sub(s,("if(['Enter','Space','JoyA'].includes(k))next();return}","if(movie.wahl){let n=+k.replace('Digit','').replace('Numpad','')-1,b=$('wahl').children;if(n>=0)waehle(n);else if(['ArrowDown','ArrowUp','KeyS','KeyW'].includes(k)){movie.pick=(movie.pick+(k==='ArrowDown'||k==='KeyS'?1:-1)+b.length)%b.length;[...b].forEach((e,i)=>e.className=i===movie.pick?'an':'')}else if(['Enter','Space','JoyA'].includes(k))waehle(Math.max(0,movie.pick));return}if(k==='Tab')next(true);else if(['Enter','Space','JoyA','KeyE'].includes(k))next();return}if(credits){if(k==='Escape'||k==='JoyA')abspannEnde();return}if(spielt)return;"),
("if(!e.repeat&&ready)press","if(!e.repeat&&ready&&!(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code)&&!movie))press"),
("if(paused||movie)return;if(!looking())","if(paused||movie||credits||spielt)return;if(!looking())"),
("if(ready&&!paused&&!movie&&!switching)","if(ready&&!paused&&!movie&&!switching&&!spielt&&!credits)"),
("joy={};axis=[0,0,0,0];if(!p)","joy={};axis=[0,0,0,0];if(!p||spielt)"),
("KeyP:b(9)||b(8)","KeyT:b(12),KeyR:b(13),Tab:movie&&b(1),ArrowUp:movie&&b(12),ArrowDown:movie&&b(13),KeyP:b(9)||b(8)"),
("if(k==='JoyA')next()}","if(['JoyA','Tab','ArrowUp','ArrowDown'].includes(k))press(k)}else if(credits){if(k==='JoyA')abspannEnde()}"),
("function pause(v=!paused){if(!ready||movie)return;","function pause(v=!paused){if(!ready||movie||spielt||credits)return;"),
("options();bigMap();","options();sicht.x=mitte.x;sicht.z=mitte.z;bigMap();buch();"),
("'Eco (Deck)','Normal','Hoch'","'Eco (Deck)','Hoch','Ultra HD'"))
i=s.index("let sure=0;$('neu')");j=s.index("const warm=")
s=s[:i]+r'''let sure=0;$('neu').onclick=()=>{if(Date.now()-sure>4000){sure=Date.now();$('neu').textContent='Wirklich? Noch mal klicken';setTimeout(()=>$('neu').textContent='Geschichte neu starten',4000);return}job=null;leave();P.heat=0;P.hp=100;S.flags={};S.fertig=[];S.lauf=null;pause(false);document.exitPointerLock?.();Q.starte('q01')}
$('credits').onclick=()=>{let alt=()=>{pause(true)};abspann(alt)}
function buch(){let e=$('buch');e.replaceChildren();for(let a of Q.liste()){let d=document.createElement('div');d.className='auf'+(a.fertig?' fertig':'');let b=document.createElement('b'),s=document.createElement('span');b.textContent=a.titel;s.textContent=a.info;d.append(b);if(a.knopf){let k=document.createElement('button');k.textContent=a.knopf;k.onclick=()=>{pause(false);a.tu()};d.append(k)}d.append(s);e.append(d)}}
function reise(x,z){if(Q?.sperre?.()||job){pause(false);say('Schnellreise geht gerade nicht.',2);return}clearFoes(e=>e.police);P.heat=0;x=clamp(x,W.MINX+40,W.MINX+W.WX-40);z=clamp(z,W.MINZ+40,W.MINZ+W.WZ-40);blende(.6);if(P.mode==='air')lift(x,W.floor(x,z,1e4)+35,z);else land(W.safe(x,z));mitte.x=P.x;mitte.z=P.z;klar();pause(false)}
{let e=$('karte'),zug=null,weit=0,punkt=v=>{let r=e.getBoundingClientRect();return [sicht.x+((v.clientX-r.left)/r.width-.5)*1000/sicht.k,sicht.z+((v.clientY-r.top)/r.height-.5)*1000/sicht.k]}
e.onwheel=v=>{v.preventDefault();let [x,z]=punkt(v);sicht.k=clamp(sicht.k*Math.exp(-v.deltaY*.0016),.055,1.2);let [a,b]=punkt(v);sicht.x+=x-a;sicht.z+=z-b;bigMap()}
e.onpointerdown=v=>{zug=[v.clientX,v.clientY];weit=0;e.setPointerCapture(v.pointerId)};e.onpointermove=v=>{if(!zug)return;let r=e.getBoundingClientRect(),q=1000/r.width/sicht.k;sicht.x-=(v.clientX-zug[0])*q;sicht.z-=(v.clientY-zug[1])*q;weit+=Math.abs(v.clientX-zug[0])+Math.abs(v.clientY-zug[1]);zug=[v.clientX,v.clientY];bigMap()}
e.onpointerup=v=>{if(zug&&weit<6)reise(...punkt(v));zug=null}}
'''+s[j:]
s=sub(s,("W.stream(P.x,P.z,!cpu)","{if(!P.raum){mitte.x=P.x;mitte.z=P.z}W.stream(mitte.x,mitte.z,260)}"))
o.append(s)
o.append(r'''
// ---------- Start ----------
for(let i=0;i<34;i++)traffic.push(Object.assign(car(0,0,0,colors[i%8]),{live:false,fresh:true,y:0}))
const getaway=Object.assign(car(0,0,0,0xffc21a),{live:false,stolen:true,y:0});getaway.model.visible=false;traffic.push(getaway)
for(let i=0;i<74;i++){peds.push(Object.assign(passant(),{live:false,fresh:true,steht:i%5<2,ko:0,flee:0}));if(i%12===0){$('lb').style.width=92+i/12+'%';await warte()}}
for(let i=0;i<4;i++)gaeste.push(passant())
hero.model.visible=false
/** Minispiel spielen, die Welt steht solange */
async function minispiel(name,opt){let {spiele}=await import('./minispiele.js');spielt=true;for(let k in keys)keys[k]=0;hum('',0);try{return await spiele(name,opt)}finally{spielt=false;last=performance.now();for(let k in keys)keys[k]=0;fang()}}
Q=geschichte({P,S,W,F,T,LEUTE,ORTE,RAEUME,keys,tap,joy:()=>joy,enemies,traffic,getaway,peds,begleiter,trains,stelle,tuer,bewohner:()=>bewohner,fremder:()=>passantF(),wagen:()=>rivale??=car(0,0,0,0x5c345a),stellWagen:a=>{Object.assign(getaway,{x:a.x,z:a.z,y:a.y,angle:a.angle,speed:0,live:true,stolen:true,r:null,fall:0});seat(getaway,1);getaway.model.visible=true;leave();P.x=a.x;P.z=a.z;P.y=a.y;einsteigen(getaway)},enter,raus,land,lift,leave,klar,warm:()=>warm(),reise,rufAuto,einsteigen,seat,foe,clearFoes,wanted,mitkommen,play,frage,karte,say,act,untertitel,funk,funkAus:()=>{utL=[];untertitelAus()},abspann,minispiel,welt,save,blende,figur,passant,poseAt,haltung,tone,boom,pulse,geraeusch,figurN:()=>filmP,hero,d2,wrap,pick,group,box,cyl,flat,bake,scene,mitte,film:()=>movie,job:v=>job=v,pause})
let rivale;const nach=bildBau(renderer,scene,camera);P.look=0;addEventListener('resize',resize);resize();welt()
function tick(dt){
time+=dt;actText='';P.look-=dt
let t=(on('ArrowRight')-on('ArrowLeft'))*dt*2.3,v=(on('ArrowDown')-on('ArrowUp'))*dt*1.4;if(t||v)turn(t,v)
Q.update(dt);if(movie||credits||spielt)return
actions();if(movie||spielt)return;({air:fly,foot,car:wheel,bahn:ride})[P.mode](dt);weapons(dt);if(!P.raum){mitte.x=P.x;mitte.z=P.z
for(let c of traffic)drive(c,dt);for(let a of peds)walk(a,dt);crowns();jobs(dt)}
folgen(dt);ai(dt);gefallenes(dt);flyRockets(dt);police(dt);P.calm-=dt;if(P.calm<=0)P.hp=Math.min(100,P.hp+dt*9)
for(let k in tap)delete tap[k]}
function frame(now){
requestAnimationFrame(frame);let dt=Math.min(.1,(now-last)/1000);last=now;fpsN++;if(now-fpsT>800){fps=Math.round(fpsN*1000/(now-fpsT));fpsT=now;fpsN=0}
pad(dt);if(paused||spielt)return;zeichne(dt)}
function zeichne(dt){frameNo++;simulate(dt);W.animateWater(time)
let R=movie?movie.R:P.raum,p=credits||movie&&!R?camera.position:mitte;if(!R)W.stream(p.x+(movie||credits?0:P.vx*1.2),p.z+(movie||credits?0:P.vz*1.2));wetter(dt);lighting();effects(dt)
music(credits?'abspann':Q.musik(enemies.length,P.mode,movie));hum(movie||credits||P.raum?'':P.mode,hyp(P.vx,P.vy,P.vz))
if(!movie&&!credits)hud();camera.near=R?.05:P.mode==='air'?.5:.14;camera.far=R?90:17000;camera.updateProjectionMatrix();bild(dt)}
let bild=dt=>{nach.ort.raum=!!(movie?movie.R:P.raum);nach.ort.strom=S.welt.strom;nach.ort.regen=S.welt.wetter==='regen'?1:0;nach.ort.zeit={tag:0,abend:.4,nacht:1}[S.welt.zeit]??0;nach.render(dt)}
function simulate(dt){
if(credits){time+=dt;runTrains(dt);for(let a of peds)a.model.visible=false;hero.model.visible=suit.root.visible=false;mark.visible=false;rollen(dt)}
else if(movie){time+=dt;runTrains(dt);for(let a of begleiter)if(![...movie.cast.values()].includes(a))a.model.visible=false;for(let a of bewohner)if(![...movie.cast.values()].includes(a))a.model.visible=false;for(let a of peds)if(movie.R||d2(a,movie.base)<4&&![...movie.cast.values()].includes(a))a.model.visible=false;else if(d2(a,movie.base)<120)walk(a,dt);if(!movie.cast.has('lakuee'))hero.model.visible=false;suit.root.visible=false;mark.visible=false;if(movie.R)movie.R.update(time);film(dt)}
else{let n=Math.max(1,Math.ceil(dt/.034));for(let i=0;i<n&&!movie&&!credits&&!spielt;i++){runTrains(dt/n);tick(dt/n)}if(!movie&&!credits){chase(dt);markers()}}
if(msgT>0&&(msgT-=dt)<=0)$('meldung').textContent='';if(karteT>0&&(karteT-=dt)<=0)$('karteikarte').className='';if(blendeT>0&&(blendeT-=dt)<=.25)$('blende').style.opacity=0;$('blende').style.transition=blendeT>0?'none':'opacity .35s'
if(utT>0&&(utT-=dt)<=0)$('untertitel').className='';if(utL.length&&utT<=0&&!movie){let z=utL.shift();untertitel(z.wer,z.t);piepsen(z.wer)}}
globalThis.WESTEND_TREFFER=e=>hurtFoe(e,99)
globalThis.WESTEND={stellWagen:a=>{Object.assign(getaway,{x:a.x,z:a.z,y:a.y,angle:a.angle,speed:0,live:true,stolen:true,r:null,fall:0});leave();P.x=a.x;P.z=a.z;P.y=a.y;einsteigen(getaway)},P,S,W,F,maerkte,enemies,traffic,peds,trains,begleiter,keys,tap,camera,renderer,scene,mitte,next,waehle,simulate,frame,zeichne,wetter,lighting,land,lift,klar,enter,raus,play,welt,abspann,abspannEnde,stelle,tuer,get Q(){return Q},get movie(){return movie},get credits(){return credits},get spielt(){return spielt},set paused(v){paused=v},get paused(){return paused}}
{let s=S.pos||stelle('bude');land({x:s.x,z:s.z,angle:s.angle})}klar();$('lb').style.width='100%';$('load').hidden=true;document.body.className='';ready=true;last=performance.now();Q.los();requestAnimationFrame(frame)
setInterval(()=>{if(ready&&!P.raum&&P.mode==='foot'){S.pos={x:P.x,z:P.z,angle:P.yaw};save()}},5000)
''')
t='\n'.join(o)
t=t.replace("if(step?.free&&","if(")
for alt,neu in [("let river=F.riverAt(P.x,P.z,13);if(river&&P.y<river.y-.6){","let river=F.riverAt(P.x,P.z,13);if(river&&P.y<river.y-.6&&!trocken(P)){"),("if(river&&c.y<river.y-.8)splash()","if(river&&c.y<river.y-.8&&!trocken(c))splash()")]:
    assert t.count(alt)==1,alt
    t=t.replace(alt,neu)
for alt,neu in [("let l=PLAUDERN[id]||PLAUDERN.passant;","let l=(PLAUDERN[id]||PLAUDERN.passant).filter(z=>S.flags.anzug||!/Anzug|flieg/i.test(z));")]:
    assert t.count(alt)==1,alt
    t=t.replace(alt,neu)
b="if(tap.KeyQ&&anzugBereit()){lift();say('Absprung!',1.2)}";assert t.count(b)==1
t=t.replace(b,"if(tap.KeyV)P.aussen=!P.aussen\n"+b)
a="let base={x:P.x+cos(P.yaw)*off";assert t.count(a)==1
# Schwebebahn: Platz ganz vorne an der Scheibe, V wechselt nach draußen neben den Wagen
t=t.replace(a,"""if(m==='bahn'){let t=P.train,q=W.onRail(t.s+t.dir*(P.aussen?-9:BUG),P.aussen?t.dir*-11:0);camera.position.set(q.x,q.y+(P.aussen?1.5:-2.7)+sin(time*1.7)*.02,q.z);camera.rotation.order='YXZ';camera.rotation.set(-(P.pitch-.05),-P.yaw+(P.aussen?t.dir*-.42*t.dir:0),0);let f=P.aussen?62:72;if(Math.abs(f-camera.fov)>.05){camera.fov=f;camera.updateProjectionMatrix()}hero.model.visible=suit.root.visible=false;return}
"""+a)
t=t.replace("let camLen=5\n","let camLen=5\nconst BUG=14\n",1)
t=t.replace("bahn:[['MAUS','Umsehen'],","bahn:[['MAUS','Umsehen'],['V','Außen'],")
a="W.view.stufe=S.q\n";assert t.count(a)==1
t=t.replace(a,a+"""if(renderer.software||!renderer.getContext){MELDUNG('Keine 3D-Grafik verfügbar','Der Browser hat WebGL abgeschaltet, zum Beispiel nach einem Fehler der Grafikkarte. Zwei Minuten warten oder den Browser neu starten. Dein Spielstand ist sicher.','Neu laden',()=>location.reload());await new Promise(()=>{})}
let grafikWeg=false;renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(grafikWeg)return;grafikWeg=true;S.q=Math.max(0,S.q-1);save();document.exitPointerLock?.();klang.on=false;MELDUNG('Die Grafikkarte hat sich kurz verabschiedet','Dein Spielstand ist gespeichert. Die Grafik startet jetzt eine Stufe niedriger: '+['Eco','Hoch','Ultra HD'][S.q]+'. Im Pausenmenü kannst du sie wieder hochstellen.','Weiterspielen',()=>location.reload())})
""")
a="function abspann(done){";assert t.count(a)==1
t=t.replace(a,a+"if(movie||spielt){setTimeout(()=>abspann(done),900);return}")# nie mitten in Szene oder Minispiel
t+="""
// Uferstraßen liegen stellenweise tiefer als der Wasserspiegel: wer auf der Fahrbahn steht, ist nicht in der Wupper
function trocken(o){let r=W.roadAt(o.x,o.z,0);return !!r&&r.d<.6&&Math.abs(W.level(r.r,o.x,o.z)-o.y)<2}
"""
open('dev/dist/funk.js','w').write(t)
import re
print(sorted(set(re.findall(r'\bstep\b.{0,30}',t)))[:10],[m for m in re.findall(r'.{30}\bcpu\b.{20}',t)][:10],[m for m in re.findall(r'.{30}\bmira\b.{10}|.{20}W\.nodes.{10}',t)])
