import {T,scene,camera,renderer,sky,sun,$,sin,cos,clamp,PI,TAU,group,box,cyl,flat,bake} from './world.js'
import * as W from './tal.js'
import {exo,hoop,drone,beam,pulse,effects} from './vortex.js'
import {person,pose,car} from './actors.js'
import {klang,wake,tone,burst,boom,hum,music} from './klang.js'
const KEY='westend-tal-1',cpu=!!renderer.software,hyp=Math.hypot
const V=(x,y,z)=>new T.Vector3(x,y,z),wrap=a=>Math.atan2(sin(a),cos(a)),d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),d3=(a,b)=>hyp(a.x-b.x,a.y-b.y,a.z-b.z),pick=a=>a[Math.random()*a.length|0]
let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
S={stage:0,cash:0,crowns:[],jobs:0,q:1,ton:true,musik:true,...S};klang.on=S.ton;klang.music=S.musik
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
await W.build((p,t)=>{$('lb').style.width=p*100+'%';$('was').textContent=t})

// ---------- Figuren ----------
const hero=person('hero'),suit=exo(),seb=person('rival'),mira=person('ped'),rico=person('rico')
const P={mode:'air',x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:.12,heading:0,lean:0,bank:0,roll:0,shoot:0,boost:false,hp:100,en:100,calm:0,dash:0,dashDir:1,fire:0,rocket:0,punch:0,car:null,train:null,grounded:true,auto:false,shake:0,heat:0,hot:0}
const peds=[],traffic=[],enemies=[],rockets=[],trains=[],keys={},tap={}
let joy={},joyOld={},axis=[0,0,0,0],time=0,last=0,paused=false,movie=null,step=null,drag=false,lock=null,job=null,msgT=0,frameNo=0,fpsN=0,fpsT=0,fps=0,ready=false
const colors=[0xd23e3b,0x354171,0x26a39b,0xeedbc0,0x5c345a,0x1e1e2b,0xb8bcc4,0xffa51b]
const say=(t,s=3)=>{$('meldung').textContent=t;msgT=s}
const place=(a,x,y,z,angle)=>{a.x=x;a.z=z;a.y=y;if(angle!==undefined)a.angle=angle}
function poseAt(a,dt,v,y,jump=0){pose(a,dt,v,jump);a.model.position.set(a.x,y,a.z)}

// ---------- Verkehr und Passanten ----------
const verts=[],walks=[];for(let r of W.roads){if(r.bridge)continue;if(r.kind===1||r.kind===2)r.pts.forEach((p,i)=>verts.push([r,i]));if(r.kind<=2)r.pts.forEach((p,i)=>walks.push([r,i]))}
function near(list,min,max){for(let n=0;n<260;n++){let [r,i]=pick(list),p=r.pts[i],d=hyp(p[0]-P.x,p[1]-P.z);if(d>min&&d<max)return [r,i]}return null}
const right=(ux,uz,o)=>[-uz*o,ux*o]
function carrot(c){let a=c.r.pts[c.i],b=c.r.pts[c.i+c.dir];if(!b)return null;let l=hyp(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,o=right(ux,uz,c.r.one?0:c.r.w*.24);return {x:a[0]+ux*c.t+o[0],z:a[1]+uz*c.t+o[1],l}}
function hop(c){// nächste Straße an der Kreuzung wählen
let p=c.r.pts[c.i],opts=[];for(let [r,i] of W.nodes.get(W.nodeKey(p))||[])for(let dir of [1,-1]){if(!r.pts[i+dir]||r.one&&r.one!==dir)continue;if(r===c.r&&dir===-c.dir)continue;opts.push([r,i,dir,r===c.r?3:1])}
if(!opts.length){c.dir=-c.dir;return}
let sum=opts.reduce((s,o)=>s+o[3],0)*Math.random();for(let o of opts)if((sum-=o[3])<=0){[c.r,c.i,c.dir]=o;return}}
function spawnCar(c){let s=near(verts,c.fresh?25:130,260);if(!s)return;c.fresh=false;let [r,i]=s;c.r=r;c.dir=r.one||(Math.random()<.5?1:-1);c.i=i;if(!r.pts[i+c.dir])c.i=i-c.dir;if(!r.pts[c.i]||!r.pts[c.i+c.dir])return
c.t=0;let q=carrot(c),b=r.pts[c.i+c.dir],a=r.pts[c.i];c.x=q.x;c.z=q.z;c.angle=Math.atan2(b[0]-a[0],a[1]-b[1]);c.speed=6;c.max=7+Math.random()*5+(r.kind===2?3:0);c.stuck=0;c.y=W.ground(c.x,c.z);c.live=true}
function seat(c,dt){// Auto auf das Gelände setzen
let u=sin(c.angle),v=-cos(c.angle),g=W.ground(c.x,c.z,c.y+1),yf=W.ground(c.x+u*1.5,c.z+v*1.5,c.y+1),yb=W.ground(c.x-u*1.5,c.z-v*1.5,c.y+1),yr=W.ground(c.x-v,c.z+u,c.y+1),yl=W.ground(c.x+v,c.z-u,c.y+1)
g=Math.max(g,(yf+yb)/2);if(c.y>g+.25){c.fall=(c.fall||0)-20*dt;c.y=Math.max(g,c.y+c.fall*dt)}else{c.y=g;c.fall=0}
let k=Math.min(1,dt*12),m=c.model;m.position.set(c.x,c.y+.02,c.z);m.rotation.order='YXZ';m.rotation.y=-c.angle
m.rotation.x+=(clamp(Math.atan2(yf-yb,3),-.5,.5)-m.rotation.x)*k;m.rotation.z+=(clamp(Math.atan2(yr-yl,2),-.4,.4)-m.rotation.z)*k}
function drive(c,dt){
if(c===P.car)return
let d=d2(c,P);c.model.visible=d<(P.mode==='air'?300:220)&&c.live
if(!c.live||d>340){if(!c.stolen||d>420){c.stolen=false;c.live=false;spawnCar(c)}return}
if(c.stolen){c.speed*=Math.exp(-dt*2);seat(c,dt);return}
let u=sin(c.angle),v=-cos(c.angle),stop=false,look=5+c.speed*.7
let test=(o,w)=>{let x=o.x-c.x,z=o.z-c.z,f=x*u+z*v;return f>.5&&f<look&&Math.abs(x*v-z*u)<w}
if(P.mode==='foot'&&Math.abs(P.y-c.y)<2&&test(P,1.5)||P.car&&test(P.car,2))stop=true
for(let o of traffic)if(o!==c&&o.live&&!stop&&test(o,1.7)&&!(cos(o.angle-c.angle)<-.4))stop=true
if(!stop)for(let o of peds)if(!o.down&&d2(o,c)<9&&test(o,1.2)){stop=true;break}
c.stuck=stop?c.stuck+dt:0;if(c.stuck>7)stop=false;if(c.stuck>10)c.stuck=0
c.speed+=((stop?0:c.max)-c.speed)*Math.min(1,dt*(stop?5:1.2))
let q=carrot(c),n=0
while(q&&hyp(q.x-c.x,q.z-c.z)<6.5&&n++<20){c.t+=1.2;if(c.t>=q.l){c.t=0;c.i+=c.dir;if(!c.r.pts[c.i+c.dir]||Math.random()<.35)hop(c)}q=carrot(c)}
if(!q){c.live=false;return}
let turn=wrap(Math.atan2(q.x-c.x,c.z-q.z)-c.angle);c.angle+=clamp(turn,-2.2*dt,2.2*dt)*Math.min(1,c.speed/2)
let sp=c.speed*(1-Math.min(.65,Math.abs(turn)*.8));c.x+=sin(c.angle)*sp*dt;c.z-=cos(c.angle)*sp*dt
if(d<150)seat(c,dt);else{c.y=W.ground(c.x,c.z);c.model.position.set(c.x,c.y,c.z);c.model.rotation.y=-c.angle}}
function spawnPed(a){let s=near(walks,a.fresh?6:45,a.fresh?90:115);if(!s)return;a.fresh=false;let [r,i]=s;a.r=r;a.dir=Math.random()<.5?1:-1;a.i=i;if(!r.pts[i+a.dir])a.dir=-a.dir;a.t=0;a.side=Math.random()<.5?1:-1;a.speed=1.1+Math.random()*.6;a.down=0;a.hp=100;a.flee=0;a.alt=0;let q=walkAt(a);if(!q)return;a.x=q.x;a.z=q.z;a.live=true;a.body.rotation.z=0;a.legs[0].rotation.z=0}
function walkAt(a){let p=a.r.pts[a.i],b=a.r.pts[a.i+a.dir];if(!b)return null;let l=hyp(b[0]-p[0],b[1]-p[1])||1,ux=(b[0]-p[0])/l,uz=(b[1]-p[1])/l,o=right(ux,uz,a.r.kind?a.side*a.dir*(a.r.w/2+1.2):a.side*a.dir*.4);return {x:p[0]+ux*a.t+o[0],z:p[1]+uz*a.t+o[1],l,ux,uz}}
function walk(a,dt){
let d=d2(a,P);if(!a.live||d>125){a.live=false;spawnPed(a)}
a.model.visible=a.live&&d<(P.mode==='air'?60:85);if(!a.live)return
let nah=d<26;if(a.nah!==nah){a.nah=nah;a.model.traverse(o=>{if(o.isMesh)o.castShadow=nah});a.blob.visible=!nah||cpu||!S.q}
if(a.down){a.down=Math.max(0,a.down-dt);a.x+=a.kx*dt;a.z+=a.kz*dt;a.ky-=22*dt;a.alt=Math.max(0,a.alt+a.ky*dt);let k=Math.exp(-dt*(a.alt>0?1.4:6.5));a.kx*=k;a.kz*=k;W.collide(a,.32,W.height(a.x,a.z)+a.alt)
poseAt(a,dt,0,W.ground(a.x,a.z),a.alt);a.body.rotation.x=1.53+Math.min(.6,a.alt*.3);a.body.rotation.z=a.down?a.spin*Math.min(1.7,a.alt):0;if(!a.down){a.body.rotation.x=0;a.flee=4}return}
if(a.flee>0)a.flee-=dt
let v=a.flee>0?5.6:a.speed;a.t+=v*dt;let q=walkAt(a);if(!q){a.live=false;return}
if(a.t>q.l){a.t=0;a.i+=a.dir;if(!a.r.pts[a.i+a.dir]){a.dir=-a.dir;a.side=-a.side}q=walkAt(a);if(!q)return}
let k=Math.min(1,dt*5);a.x+=(q.x-a.x)*k;a.z+=(q.z-a.z)*k;a.angle+=wrap(Math.atan2(q.ux,-q.uz)-a.angle)*k
poseAt(a,dt,v,W.ground(a.x,a.z))}
function knock(a,dx,dz,force,crime=true){if(a.down)return;let n=hyp(dx,dz)||1;a.down=8;a.kx=dx*force/n;a.kz=dz*force/n;a.ky=Math.min(10,force*.59);a.alt=.1;a.spin=Math.random()<.5?1:-1;a.angle=Math.atan2(-dx,dz);tone(73,.18,.1,'triangle');P.shake=.13
for(let b of peds)if(b!==a&&!b.down&&d2(a,b)<16)b.flee=4
if(crime)wanted(1)}
function wanted(n){if(step?.boss)return;let old=P.heat;P.heat=Math.min(5,P.heat+n);P.hot=13;if(!old)say('Die Wachflieger haben dich im Visier!',2.4)}

// ---------- Gegner ----------
const droneModels=Array.from({length:7},()=>drone(false)),boss=drone(true);boss.scale.setScalar(4.4)
const names=['MANTIS','SPECHT','WESPE','FALKE','RABE','ELSTER','HABICHT']
function foe(o){let e={hp:130,max:130,next:1.6+Math.random()*2,aim:null,orbit:Math.random()*TAU,flash:0,live:true,...o};e.model=e.boss?boss:droneModels.find(m=>!enemies.some(k=>k.model===m));if(!e.model)return null;e.name=e.boss?'TALWÄCHTER':names[droneModels.indexOf(e.model)];enemies.push(e);e.model.visible=true;return e}
function clearFoes(f=()=>true){for(let i=enemies.length;i--;)if(f(enemies[i])){enemies[i].model.visible=false;enemies.splice(i,1)}if(!enemies.length)for(let r of rockets){r.life=0;r.m.visible=false}}
function hurtFoe(e,n){if(!e.live)return;e.hp-=n;e.flash=.1;if(e.hp>0)return
e.live=false;e.model.visible=false;enemies.splice(enemies.indexOf(e),1);pulse(e.x,e.y,e.z,e.boss?46:9,true);boom(e.boss?3:1);P.shake=e.boss?.8:.2
let c=e.boss?2500:100;S.cash+=c;say((e.boss?'Talwächter zerstört':e.name+' abgeschossen')+' · +'+c+' €',1.6)}
function rocket(from,target,hostile,i){let r=rockets.find(r=>r.life<=0&&r.hostile===hostile);if(!r){let g=group(scene);cyl(g,flat(hostile?0xff6642:0x5dffff),0,0,0,hostile?.4:.2,1.3,7,.5);cyl(g,0xe8ecf5,0,.7,0,hostile?.28:.14,.7,7,.1);bake(g);rockets.push(r={m:g,hostile})}
let s=i%2?1:-1;Object.assign(r,{life:hostile?4:2.8,age:-i*.06,x:from.x,y:from.y+1,z:from.z,target,vx:cos(P.yaw)*s*(18+i*4),vy:16+i*3,vz:sin(P.yaw)*s*(18+i*4)})}
const up=V(0,1,0),tmp=V(0,0,0),chest=()=>({x:P.x,y:P.y+1,z:P.z})
function flyRockets(dt){for(let r of rockets){if(r.life<=0)continue;r.age+=dt;if(r.age<0)continue
let t=r.hostile?chest():r.target;r.life-=dt;if(!r.hostile&&!t.live&&!t.r){r.life=0;r.m.visible=false;continue}
let ty=r.hostile?t.y:t.r?W.ground(t.x,t.z)+1:t.y,d=hyp(t.x-r.x,ty-r.y,t.z-r.z)||1,v=r.hostile?46:130,k=1-Math.exp(-dt*(r.hostile?2.7:11))
if(r.age>.1&&!(r.hostile&&P.dash>0)){r.vx+=((t.x-r.x)/d*v-r.vx)*k;r.vy+=((ty-r.y)/d*v-r.vy)*k;r.vz+=((t.z-r.z)/d*v-r.vz)*k}
let old={x:r.x,y:r.y,z:r.z};r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;r.m.visible=true;r.m.position.set(r.x,r.y,r.z);r.m.quaternion.setFromUnitVectors(up,tmp.set(r.vx,r.vy,r.vz).normalize());beam(old,r,r.hostile,.12,.14)
let hit=d<(r.hostile?3:t.boss?9:4),wall=r.y<W.floor(r.x,r.z,r.y+3)
if(hit||wall||r.life<=0){r.life=0;r.m.visible=false;pulse(r.x,r.y,r.z,4,true);burst(.3,.12,1100);if(hit)r.hostile?hurt(10):t.r?knock(t,r.vx,r.vz,14):hurtFoe(t,46)}}}
function ai(dt){
$('warn').hidden=true
for(let e of [...enemies]){
if(e.boss&&!step?.fight)continue
let phase=e.boss&&e.hp<e.max*.5,rad=e.boss?34:P.mode==='air'?38:24,c=e.boss?e.home:P
e.orbit+=dt*(e.boss?(phase?.55:.28):.42+e.hp%7*.03);let tx=c.x+sin(e.orbit)*rad*(e.boss?.7:1),tz=c.z+cos(e.orbit)*rad*(e.boss?.7:1),ty=e.boss?e.home.y+sin(time*.9)*10:Math.max((P.mode==='air'?P.y+5:P.y+13)+sin(time*1.4+e.max+e.orbit)*4,W.floor(e.x,e.z,1e4)+6)
let k=1-Math.exp(-dt*(e.boss?1.5:1.1));e.x+=(tx-e.x)*k;e.y+=(ty-e.y)*k;e.z+=(tz-e.z)*k
e.flash=Math.max(0,e.flash-dt);let m=e.model;m.position.set(e.x,e.y,e.z);m.rotation.y=Math.atan2(P.x-e.x,P.z-e.z);m.rotation.z=sin(time*2+e.max+e.orbit)*.12;m.scale.setScalar((e.boss?4.4:1.15)*(e.flash>0?1.08:1))
let d=d3(e,P);if(d>170||P.mode==='bahn')continue
e.next-=dt
if(e.next<.9&&!e.aim&&!e.salvo){if(e.boss&&++e.n%3===0)e.salvo=true;else if(W.ray(e,chest())<.98){e.next=1.2;continue}else{e.aim=chest();tone(e.boss?560:420,.13,.035,'triangle')}}
if(e.aim){if(e.next>.32){let p=chest();e.aim.x=p.x+P.vx*.25;e.aim.y=p.y;e.aim.z=p.z+P.vz*.25}beam(e,e.aim,true,.06,.05);if(d3(e.aim,P)<14)$('warn').hidden=false}
if(e.next<=0){if(e.salvo){for(let i=0;i<(phase?6:4);i++)rocket(e,null,true,i);tone(210,.4,.07,'sawtooth')}
else if(e.aim){beam(e,e.aim,true,e.boss?1.1:.34,.28);tone(e.boss?160:300,.3,.08,'sawtooth');pulse(e.aim.x,e.aim.y,e.aim.z,e.boss?7:3,true);if(d3(e.aim,chest())<(e.boss?6:3.4)&&P.dash<=0)hurt(e.boss?20:9)}
e.salvo=false;e.aim=null;e.next=e.boss?(phase?1.7:2.6):3+Math.random()*1.6}}}
function hurt(n){if(P.hp<=0||movie)return;P.hp-=n;P.calm=5;P.shake=.35;$('rot').style.opacity=1;setTimeout(()=>$('rot').style.opacity=0,160);burst(.2,.2,700);if(P.hp<=0)die()}
function die(text='K. o. · Seb flickt dich wieder zusammen.'){S.cash=Math.max(0,S.cash-50);P.hp=100;P.heat=0;leave();clearFoes();say(text,3.4);if(step&&S.stage<5)step.start();else{let s=W.safe(P.x,P.z);land(s)}}

// ---------- Fortbewegung ----------
function leave(){if(P.car){P.car.speed=0;P.car.stolen=true;P.car=null}P.train=null}
function land(s){leave();P.mode='foot';P.x=s.x;P.z=s.z;P.y=W.floor(s.x,s.z,W.ground(s.x,s.z));P.vx=P.vy=P.vz=0;if(s.angle!==undefined)P.yaw=P.heading=s.angle;P.pitch=.12;P.auto=false
// Blickrichtung mit Platz für die Kamera und freier Sicht nach vorn
let e={x:P.x,y:P.y+1.6,z:P.z},room=(w,l)=>W.ray(e,{x:e.x+sin(w)*l,y:e.y+.4,z:e.z-cos(w)*l},0,.5);if(room(P.yaw+PI,5)<.98){let top=-1,start=P.yaw;for(let i=0;i<12;i++){let w=start+i*PI/6,v=room(w+PI,5)*2+room(w,40);if(v>top+.01){top=v;P.yaw=w}}P.heading=P.yaw}hero.angle=P.yaw}
function lift(x,y,z){leave();P.mode='air';if(x!==undefined){P.x=x;P.y=y;P.z=z}P.vx=P.vz=0;P.vy=x===undefined?22:0;P.auto=false;P.lift=x===undefined?1.1:0}
const mixed=()=>{let f=clamp(on('KeyW')-on('KeyS')-axis[1],-1,1),s=clamp(on('KeyD')-on('KeyA')+axis[0],-1,1);return [f,s]},on=k=>+!!(keys[k]||joy[k]||tap[k])
function fly(dt){
let [f,s]=mixed(),fast=on('ShiftLeft')||on('ShiftRight'),v=+on('Space')-on('KeyC'),g=goal()
if(tap.KeyE&&g){P.auto=!P.auto;tone(P.auto?880:440,.1)}
if(!g||f<0||s||v)P.auto=false
if(P.en<1)P.empty=true;if(P.en>20)P.empty=false
P.boost=fast&&!P.empty&&(f||s||P.auto);P.en=clamp(P.en+dt*(P.boost?-11:14),0,100)
let sp=P.boost?118:46,climb=0
if(P.auto){let d=d2(P,g),want=Math.atan2(g.x-P.x,P.z-g.z);P.yaw+=wrap(want-P.yaw)*Math.min(1,dt*4);f=clamp(d/18,.12,1);sp=Math.min(P.boost?118:74,Math.max(14,d*1.4));let ahead=0;for(let q of [15,35,60])ahead=Math.max(ahead,W.floor(P.x+sin(P.yaw)*q,P.z-cos(P.yaw)*q,1e4)+9);let gy=d<45?Math.max(g.y??ahead,0):Math.max(ahead,g.y??0);v=clamp((gy-P.y)*.12,-1,1);if(g.land&&d<9){P.auto=false;say('Q drücken zum Landen',2)}}
else climb=-sin(P.pitch-.1)*f*sp*.75
if(P.lift>0){P.lift-=dt;v=1}
let l=Math.max(1,hyp(f,s)),vx=(s*cos(P.yaw)+f*sin(P.yaw))*sp/l,vz=(s*sin(P.yaw)-f*cos(P.yaw))*sp/l
if(tap.KeyX&&P.dash<=0&&P.en>12){P.dash=.5;P.en-=12;P.dashDir=s<0?-1:1;tone(230,.25,.07);pulse(P.x,P.y+1,P.z,3)}
if(P.dash>0){P.dash-=dt;vx+=cos(P.yaw)*P.dashDir*66;vz+=sin(P.yaw)*P.dashDir*66}
let k=1-Math.exp(-dt*4.6);P.vx+=(vx-P.vx)*k;P.vz+=(vz-P.vz)*k;P.vy+=(v*34+climb-P.vy)*k
move(dt,.8,true)
P.heading+=wrap(P.yaw-P.heading)*Math.min(1,dt*8);P.lean+=(clamp(hyp(P.vx,P.vz)/50,0,1)*Math.sign(f||1)-P.lean)*k;P.bank+=(-s*.5-clamp(wrap(P.yaw-P.heading),-.6,.6)-P.bank)*k;P.roll=P.dash>0?P.dashDir*TAU*(1-P.dash/.5):0
if(tap.KeyQ){if(step?.noLand)say('Hier jetzt nicht landen!',1.5);else{P.mode='foot';P.auto=false;P.vx*=.2;P.vz*=.2;P.vy=-26;P.slam=true}}}
function move(dt,r,hover=false){
let n=Math.max(1,Math.ceil(hyp(P.vx,P.vz,P.vy)*dt/.7)),h=dt/n;P.grounded=false
for(let i=0;i<n;i++){let ox=P.x,oz=P.z;P.x+=P.vx*h;P.z+=P.vz*h
if(W.collide(P,r,P.y)&&hover){if(P.auto)P.vy=Math.max(P.vy,16)}
if(P.mode==='foot')for(let c of W.parkedNear(P.x,P.z))for(let e of [-1.1,1.1]){let dx=P.x-c.x-c.ux*e,dz=P.z-c.z-c.uz*e,d=hyp(dx,dz);if(d<1.25&&P.y<W.height(c.x,c.z)+1.2){P.x+=dx/(d||1)*(1.25-d);P.z+=dz/(d||1)*(1.25-d)}}
P.y+=P.vy*h;let g=W.floor(P.x,P.z,P.y)+(hover?1.1:0)
if(P.y<=g||!hover&&P.wasGround&&P.vy<=0&&P.y-g<.45){P.y=g;if(P.vy<0)P.vy=0;P.grounded=true}}
P.wasGround=P.grounded;P.y=Math.min(P.y,360)}
function foot(dt){
let [f,s]=mixed(),a=Math.min(1,hyp(f,s)),fast=a&&(on('ShiftLeft')||on('ShiftRight'))&&P.en>1.5,sp=(fast?8.2:4.3)*a;P.en=clamp(P.en+dt*(fast?-8:14),0,100)
if(a){let w=P.yaw+Math.atan2(s,f),k=P.grounded?1-Math.exp(-dt*12):dt*2;hero.angle+=wrap(w-hero.angle)*Math.min(1,dt*13);P.vx+=(sin(w)*sp-P.vx)*k;P.vz+=(-cos(w)*sp-P.vz)*k}else{let k=Math.exp(-dt*(P.grounded?13:1));P.vx*=k;P.vz*=k}
if(tap.Space&&P.wasGround){P.vy=7;P.wasGround=false;tone(185,.13,.03)}
P.vy-=20*dt;move(dt,.34)
if(P.slam&&P.grounded){P.slam=false;pulse(P.x,P.y+.4,P.z,11);boom(.4);P.shake=.4;for(let b of peds)if(d2(b,P)<7&&Math.abs(W.ground(b.x,b.z)-P.y)<3)knock(b,b.x-P.x,b.z-P.z,12)}
let river=W.riverAt(P.x,P.z,13);if(river&&P.y<river.y-.6){splash();return}
for(let c of traffic)if(c.live&&Math.abs(c.y-P.y)<1.5){let u=sin(c.angle),v=-cos(c.angle),x=P.x-c.x,z=P.z-c.z,lf=x*u+z*v,ls=-x*v+z*u;if(Math.abs(lf)<2.6&&Math.abs(ls)<1.3){let q=ls<0?-1.3:1.3;P.x+=-v*(q-ls);P.z+=u*(q-ls);if(c.speed>7)hurt(12)}}
hero.x=P.x;hero.z=P.z;hero.down=0;poseAt(hero,dt,P.grounded?hyp(P.vx,P.vz):0,P.y,P.grounded?0:.01)
if((tap.KeyF||tap.JoyX)&&hero.punch<=0){hero.punch=.38;let t=peds.filter(b=>b.live&&!b.down&&d2(b,P)<2.2)[0];tone(130,.09,.05,'triangle');if(t)knock(t,t.x-P.x,t.z-P.z,8)}
if(tap.KeyQ){if(step?.noFly)say('Luftraum gesperrt! Nimm das Auto.',2);else{lift();pulse(P.x,P.y+.4,P.z,6);tone(120,.6,.1,'triangle')}}}
function splash(){let b=W.safe(P.x,P.z,1);burst(.7,.25,1800);say('Platsch. Die Wupper ist kalt.',2.4);let c=P.car;if(c){c.x=b.x;c.z=b.z;c.y=W.ground(b.x,b.z);c.angle=b.angle;c.speed=0;P.vy=0}else land(b)}
function wheel(dt){
let c=P.car,[f,s]=mixed();P.en=clamp(P.en+14*dt,0,100)
let turbo=(on('ShiftLeft')&&f>0)?1.35:1
if(f)c.speed+=dt*f*(f*c.speed<0?30:13*turbo*(1-Math.max(0,c.speed)/(40*turbo)));else c.speed*=Math.exp(-dt*.5)
let hand=on('Space');if(hand)c.speed*=Math.exp(-dt*1.9);c.speed=clamp(c.speed,-10,44)
c.steer=(c.steer||0)+(s-(c.steer||0))*Math.min(1,dt*9)
c.angle+=c.steer*dt*Math.sign(c.speed)*Math.min(1,Math.abs(c.speed)/4)*(hand?2.7:2.15-.026*Math.abs(c.speed));c.drift=(c.drift??c.angle)+wrap(c.angle-(c.drift??c.angle))*(1-Math.exp(-dt*(hand?2.4:9)))
let n=Math.max(1,Math.ceil(Math.abs(c.speed)*dt/.4))
for(let i=0;i<n;i++){let u=sin(c.drift),v=-cos(c.drift);c.x+=u*c.speed*dt/n;c.z+=v*c.speed*dt/n
let hit=false;for(let e of [1.2,-1.2]){let q={x:c.x+sin(c.angle)*e,z:c.z-cos(c.angle)*e},ox=q.x,oz=q.z;if(W.collide(q,1,c.y))hit=true
for(let o of W.parkedNear(q.x,q.z))for(let k of [-1.1,1.1]){let dx=q.x-o.x-o.ux*k,dz=q.z-o.z-o.uz*k,d=hyp(dx,dz);if(d<1.8){q.x+=dx/(d||1)*(1.8-d);q.z+=dz/(d||1)*(1.8-d);hit=true}}
for(let o of traffic)if(o!==c&&o.live){let dx=q.x-o.x,dz=q.z-o.z,d=hyp(dx,dz);if(d<2.1&&Math.abs(o.y-c.y)<2){q.x+=dx/(d||1)*(2.1-d);q.z+=dz/(d||1)*(2.1-d);o.x-=dx/(d||1)*.35;o.z-=dz/(d||1)*.35;o.speed*=.5;hit=true}}
c.x+=q.x-ox;c.z+=q.z-oz}
if(hit){if(Math.abs(c.speed)>6&&!c.bump){burst(.25,.2,1300);P.shake=Math.min(.4,Math.abs(c.speed)*.015);c.bump=.4;c.speed*=.55}else c.speed*=1-Math.min(.5,dt*3/n)}
if(Math.abs(c.speed)>4)for(let b of peds)if(b.live&&!b.down){let x=b.x-c.x,z=b.z-c.z,U=sin(c.angle),Z=-cos(c.angle);if(Math.abs(x*U+z*Z)<2.6&&Math.abs(x*Z-z*U)<1.3)knock(b,U*c.speed,Z*c.speed,Math.min(24,7+Math.abs(c.speed)*.6))}}
c.bump=Math.max(0,(c.bump||0)-dt);seat(c,dt);c.model.visible=true
let river=W.riverAt(c.x,c.z,12);if(river&&c.y<river.y-.8)splash()
P.x=c.x;P.z=c.z;P.y=c.y;P.vx=sin(c.drift)*c.speed;P.vz=-cos(c.drift)*c.speed
if(P.look<=0){P.yaw+=wrap(c.angle-P.yaw)*(1-Math.exp(-dt*4.5));P.pitch+=(.17-P.pitch)*dt*3}
if(tap.KeyQ){if(step?.noFly)say('Luftraum gesperrt! Bleib im Auto.',2);else{lift()}}}
function ride(dt){let t=P.train,p=W.onRail(t.s,t.dir*2);P.x=p.x;P.z=p.z;P.y=p.y-3;P.vx=p.ux*t.dir*t.v;P.vz=p.uz*t.dir*t.v
if(P.look<=0)P.yaw+=wrap(Math.atan2(p.ux*t.dir,-p.uz*t.dir)-P.yaw)*Math.min(1,dt*1.6)
if(tap.KeyQ){lift();say('Absprung!',1.2)}}

// ---------- Schwebebahn-Betrieb ----------
for(let i=0;i<7;i++){let t=W.createTrain();trains.push({...t,s:80+i*(W.railLength-160)/7,dir:i%2?1:-1,v:0,wait:0,next:null})}
trains[3].hero=true
function runTrains(dt){
let held=S.stage<5&&!movie?.train
for(let t of trains){
if(held){t.v=0;t.place(t.s,t.dir*2,t.dir);continue}
if(t.wait>0){t.wait-=dt;t.v=0}else{let st=W.stations.filter(s=>(s.s-t.s)*t.dir>.5&&s!==t.last).sort((a,b)=>Math.abs(a.s-t.s)-Math.abs(b.s-t.s))[0],d=st?Math.abs(st.s-t.s):1e9,want=Math.min(17,Math.max(1.2,d*.32));t.v+=clamp(want-t.v,-6*dt,2.6*dt);t.s+=t.dir*t.v*dt
if(st&&d<1){t.wait=t===P.train?7:4.5;t.last=st;t.at=st;if(t===P.train)say(st.name+' · E aussteigen',4)}else if(!t.last||Math.abs(t.last.s-t.s)>14)t.at=null}
if(t.s<16&&t.dir<0||t.s>W.railLength-16&&t.dir>0){t.dir=-t.dir;t.last=null}
t.g.visible=true;t.place(t.s,t.dir*2,t.dir)}}

// ---------- Orte ----------
const flur=(x,z,h)=>({x,z,y:W.floor(x,z,1e4)+h})
const garden={x:-936,z:1521},school={x:308,z:812},engel=W.safe(477,333,1),feuer=W.safe(-33,404,2),uellen={x:380,z:-807},doepp=W.safe(150,1290,0),ricoAt=W.safe(196,1262,0)
const crownsAt=[['Laurentiusplatz',-560,1229],['Schwimmoper',-466,1683],['Historische Stadthalle',-327,1661],['Glanzstoff-Hochhaus',-317,1271],['Sparkassenturm',-90,1424],['City-Arkaden',190,1190],['Von der Heydt-Museum',-47,1159],['CityKirche',16,1267],['Hauptbahnhof',134,1483],['Rathaus Galerie',-142,894],['Elisenturm',974,830],['Bahnhof Mirke',-180,149],['Alte Feuerwache',-33,404],['Else Lasker-Schüler',320,700],['Landgericht',1071,1130],['Uellendahl',430,-900],['Bismarckturm',1328,583],['Fernmeldeturm',-1015,-1330]].map(([name,x,z],i)=>({name,x,z,i}))
for(let c of crownsAt){let g=group(scene);cyl(g,0xffc928,0,0,0,.62,.3,14,1);for(let j=0;j<5;j++){let a=j*TAU/5,k=cyl(g,0xffc928,sin(a)*.55,.42,cos(a)*.55,.2,.7,5,.05);}cyl(g,flat(0xfff0a0),0,0,0,.4,.5,10);bake(g);g.scale.setScalar(1.7);c.g=g;c.y=W.floor(c.x,c.z,1e4)+2.2;g.position.set(c.x,c.y,c.z);g.userData.city=false}
const jobPlaces=['Laurentiusplatz','Bahnhof Mirke','Alte Feuerwache','Landgericht','Schwimmoper','Elisenturm','Else Lasker-Schüler','Uellendahl','Rathaus Galerie'].map(n=>{let c=crownsAt.find(c=>c.name===n),s=W.safe(c.x,c.z,1);return {name:n,...s}})
const rings=[hoop(),hoop(),hoop()],mark=new T.Mesh(new T.CylinderGeometry(2.6,2.6,60,28,1,true),flat(0xffdc39,null,{transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}));scene.add(mark);mark.visible=false
const relay=group(scene,engel.x,W.height(engel.x,engel.z),engel.z);{let r=W.collide;let o={x:engel.x+3,z:engel.z+2};r(o,1,relay.position.y);relay.position.set(o.x,W.height(o.x,o.z),o.z);box(relay,0x39424f,0,.9,0,1,1.8,.7);box(relay,flat(0x5fe3d0),0,1.3,-.37,.6,.35,.04);cyl(relay,0xb8bcc4,0,3.2,0,.05,3,6);box(relay,flat(0xff4030),0,4.75,0,.16,.16,.16);bake(relay)}

// ---------- Geschichte ----------
const scenes=[
[{who:'SEB  ·  Funkwerkstatt',head:'01  /  Deweerth’scher Garten',npc:seb,at:garden,t:'Ich hab die Notsteuerung der Schwebebahn gebaut. Jetzt hält mein eigener Wachflieger einen Wagen über der Wupper fest. Meine Schwester sitzt drin.'},
{who:'MIRA  ·  Wagen 17',head:'Irgendwo über der Wupper',train:3,t:'Seb? Das Licht ist aus und wir hängen hier seit zwei Stunden. Vierzig Leute, ein Hund und ein Kontrolleur. Der Kontrolleur weint.'},
{who:'SEB',head:'01  /  Das Band',npc:seb,at:garden,far:1,t:'Die Betreiberfirma will den Defekt vertuschen. Folge meinen Ringen bis zum Bahnhof, im letzten steckt die Aufzeichnung. Ich bring sie auf Sendung.'}],
[{who:'MIRA  ·  Wagen 17',head:'02  /  Else Lasker-Schüler',at:school,city:75,t:'Hab euch! Unser alter Schulfunk hat einen eigenen Sender auf dem Dach. Bleib in der Nähe, bis die Datei draußen ist. Und Vorsicht, die schicken Drohnen.'}],
[{who:'DIE LEITSTELLE',head:'03  /  Am Engelnberg',at:engel,city:60,t:'Man hört euch jetzt im ganzen Tal. Der Abschaltcode steckt im Relais am Engelnberg. Da kommst du nur zu Fuß ran.'}],
[{who:'SEB',head:'04  /  Luftraum gesperrt',npc:seb,at:{x:engel.x+1,z:engel.z},t:'Code ist da! Aber die haben den Luftraum dichtgemacht. Nimm den gelben Wagen und bring das Ding zur Alten Feuerwache. Und lass die Stoßstange dran, die ist geliehen.'}],
[{who:'SEB',head:'05  /  Uellendahl',at:uellen,boss:1,t:'Da ist er. Der Talwächter blockiert die Freigabe. Ich hab seine Zielerkennung gestört, du siehst seine Laser also kommen. Zerstör den Antrieb!'}],
[{who:'MIRA  ·  Wagen 17',head:'06  /  Freie Strecke',train:3,t:'Wir rollen! Der ganze Wagen klatscht, sogar der Kontrolleur. Die Aufnahme läuft im Radio, die Firma ist erledigt.'},
{who:'SEB',head:'06  /  Döppersberg',npc:seb,at:doepp,t:'Abendessen steht. Und das Tal gehört dir: Rico hat Kurierjobs am Döppersberg, auf den Dächern liegen achtzehn Kronen, und die Schwebebahn fährt wieder.'}]]
const track=[flur(-936,1505,34),flur(-770,1395,22),flur(-560,1255,30),flur(-420,1390,24),{...(p=>({x:p.x,z:p.z,y:p.y+14}))(W.onRail(W.stations.find(s=>s.name==='Ohligsmühle').s+130))},flur(80,1390,30)]
const steps=[
{title:'Das Band',n:0,start(){this.n=0;lift(garden.x,W.height(garden.x,garden.z)+30,garden.z+110);P.yaw=0},goal(){return track[this.n]},text(){return 'Flieg durch die Ringe · '+this.n+' / '+track.length+' · E schaltet den Zielflug ein'},
update(){let g=track[this.n];if(d3(P,g)<15){this.n++;pulse(g.x,g.y,g.z,16);tone(830,.17);tone(1390,.24,.05,'sine',.08);P.en=100;S.cash+=50;return this.n===track.length}}},
{title:'Schulfunk',start(){this.sig=0;this.wave=false;clearFoes();if(P.mode!=='air'||d2(P,school)>1200)lift(80,W.floor(80,1300,1e4)+40,1300);P.yaw=Math.atan2(school.x-P.x,P.z-school.z)},goal:()=>flur(school.x,school.z,30),bar(){return this.sig/14},
text(){return this.sig?'Übertragung '+Math.floor(this.sig/14*100)+' % · Im Umkreis bleiben und Drohnen abwehren':'Zum Dach der Gesamtschule fliegen'},
update(dt){let d=d2(P,school);if(d<75){if(!this.wave){this.wave=true;for(let i=0;i<3;i++)foe({x:school.x+sin(i*2)*60,y:P.y+30,z:school.z+cos(i*2)*60,story:true})}this.sig+=dt;if(this.sig%2<dt)tone(660,.08,.03)}else this.sig=Math.max(0,this.sig-dt*.5);if(this.sig>=14){clearFoes();return true}}},
{title:'Das Relais',start(){this.hold=0;if(d2(P,engel)>1500||P.mode==='bahn')lift(school.x,W.floor(school.x,school.z,1e4)+40,school.z)},goal:()=>P.mode==='air'?{...flur(engel.x,engel.z,9),land:true}:{x:relay.position.x,z:relay.position.z,y:relay.position.y+2},bar(){return this.hold/3},
text(){return P.mode==='air'?d2(P,engel)<60?'Mit Q landen':'Flieg zum Engelnberg':d2(P,relay.position)<3.2?'E halten: Code auslesen':'Lauf zum Relais mit der roten Lampe'},
update(dt){if(P.mode==='foot'&&d2(P,relay.position)<3.2){act('Code auslesen (halten)');if(keys.KeyE||joy.KeyE){this.hold+=dt;if(this.hold%.3<dt)tone(500+this.hold*200,.06,.03)}}else this.hold=0;return this.hold>=3}},
{title:'Luftraum gesperrt',noFly:true,start(){this.t=125;clearFoes();P.heat=0;let c=getaway;c.live=c.stolen=true;c.x=engel.x;c.z=engel.z;c.angle=engel.angle;c.speed=0;c.y=W.ground(c.x,c.z);c.r=null;land({x:engel.x,z:engel.z,angle:engel.angle});let o={x:engel.x+cos(engel.angle)*2.6,z:engel.z+sin(engel.angle)*2.6};W.collide(o,.4,P.y);P.x=o.x;P.z=o.z;seat(c,1)},goal:()=>P.car?{x:feuer.x,z:feuer.z,y:W.ground(feuer.x,feuer.z)}:{x:getaway.x,z:getaway.z,y:getaway.y+1},clock(){return this.t},
text:()=>P.car?'Bring den Code zur Alten Feuerwache':'Steig mit E in den gelben Wagen',
update(dt){if(P.car)this.t-=dt;if(this.t<=0){leave();say('Zu langsam! Noch mal von vorn.',3);this.start()}return P.car&&d2(P,feuer)<11}},
{title:'Talwächter',boss:true,noLand:true,start(){clearFoes();P.heat=0;this.fight=false;let y=W.floor(uellen.x,uellen.z,1e4)+62;this.b=foe({boss:true,x:uellen.x,y,z:uellen.z,home:{x:uellen.x,y,z:uellen.z},hp:4500,max:4500,n:0,next:3});P.hp=100;lift(uellen.x,y-6,uellen.z+190);P.yaw=0;this.minion=false},goal(){return this.b?.live?this.b:null},
text(){return this.fight?'F halten, G für Raketen, X bei Laserwarnung':'Flieg zum Talwächter'},
update(){let b=this.b;if(!b.live){clearFoes();return true}if(d3(P,b)<130)this.fight=true;b.model.position.set(b.x,b.y,b.z);if(this.fight&&!this.minion&&b.hp<b.max*.5){this.minion=true;say('Er ruft Verstärkung!',2);for(let i=0;i<2;i++)foe({x:b.x+30*(i?1:-1),y:b.y+10,z:b.z,hp:90,max:90})}if(d2(P,uellen)>420){say('Zurück zum Talwächter!',1);P.auto=true}}},
{title:'Freies Tal',free:true,start(){land(doepp)},goal:()=>job?{x:job.to.x,z:job.to.z,y:W.ground(job.to.x,job.to.z)}:{x:rico.x,z:rico.z,y:rico.y+1},clock:()=>job?.t,
text:()=>job?'Kurierfahrt: '+job.to.name+' · '+job.pay+' €':'Kurierjobs bei Rico · Kronen auf den Dächern · Schwebebahn fahren',
update(dt){if(!job)return;job.t-=dt;if(d2(P,job.to)<9&&P.mode!=='air'){S.cash+=job.pay;S.jobs++;say(job.to.name+' beliefert · +'+job.pay+' €',3);tone(690,.14,.05);tone(920,.22,.04,'sine',.13);job=null;save()}else if(job.t<=0){job=null;say('Zu spät, die Pizza ist kalt. Rico hat Neues.',3)}}}]
function goal(){return step?.goal?.()||null}
let actText='';const act=t=>actText=t
function begin(n){S.stage=n;save();step=null;clearFoes();play(scenes[n],()=>{step=steps[n];step.start();klar()})}
function play(list,done){movie={list,i:0,t:0,done};P.auto=false;for(let k in keys)keys[k]=0;document.exitPointerLock?.();document.body.className='movie';$('film').hidden=false;show()}
function show(){let s=movie.list[movie.i];movie.t=0;movie.train=s.train!==undefined&&S.stage===5;$('speaker').textContent=s.head+'     •     '+s.who;$('txt').textContent=s.t
if(s.npc){let p=s.at.angle!==undefined?s.at:W.safe(s.at.x,s.at.z);s.p={x:p.x,z:p.z,y:W.ground(p.x,p.z)};place(s.npc,p.x,s.p.y,p.z,0);s.npc.model.visible=true}
if(s.boss){let y=W.floor(uellen.x,uellen.z,1e4)+62;boss.visible=true;boss.position.set(uellen.x,y,uellen.z);s.p={x:uellen.x,y,z:uellen.z}}
if(s.city)s.p=flur(s.at.x,s.at.z,4)
let p=s.p||(s.train!==undefined&&W.onRail(trains[s.train].s));if(p)W.stream(p.x,p.z);tone(520,.07,.03);tone(780,.09,.025,'sine',.07)}
function next(){if(!movie||movie.t<.25)return;if(++movie.i<movie.list.length)show();else{let d=movie.done;movie=null;document.body.className='';$('film').hidden=true;seb.model.visible=mira.model.visible=false;boss.visible=false;d();if(!movie)try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}}
$('next').onclick=()=>{wake();next()}
function film(dt){
movie.t+=dt;let s=movie.list[movie.i],u=movie.t,p=s.p
if(s.npc){let n=s.npc,a=(s.far?2.5:.5)+u*.05,l=s.far?4.4:2.7,y=p.y;poseAt(n,dt,0,y);n.arms[0].rotation.x=.5+.35*sin(u*2.3);n.arms[1].rotation.x=.3+.3*sin(u*1.7+1);n.torso.rotation.y=.12*sin(u*1.1);n.angle=a
let cx=p.x+sin(a)*l+.6*cos(a),cz=p.z-cos(a)*l+.6*sin(a),q=W.ray({x:p.x,y:y+1.6,z:p.z},{x:cx,y:y+1.8,z:cz},.2);camera.position.set(p.x+(cx-p.x)*q,Math.max(y+1.75,W.height(cx,cz)+.5),p.z+(cz-p.z)*q);camera.lookAt(p.x,y+1.38,p.z)}
else if(s.train!==undefined){let t=trains[s.train],q=W.onRail(t.s,t.dir*2),o=16-u*.5;camera.position.set(q.x+q.ux*t.dir*(20+u)-q.uz*o,q.y+1+u*.2,q.z+q.uz*t.dir*(20+u)+q.ux*o);camera.lookAt(q.x,q.y-3,q.z)}
else{let l=s.boss?46-u*2:s.city,a=.6+u*.11;camera.position.set(p.x+sin(a)*l,Math.max(p.y+l*(s.boss?.18:.62),W.floor(p.x+sin(a)*l,p.z+cos(a)*l,1e4)+3),p.z+cos(a)*l);camera.lookAt(p.x,p.y,p.z);if(s.boss)boss.rotation.y=u*.4}
if(u>11)next()}

// ---------- Waffen, Aktionen ----------
function weapons(dt){
P.fire-=dt;P.rocket-=dt;P.shoot-=dt
lock=null;if(P.mode==='bahn')return
let best=1e9,ux=sin(P.yaw),uz=-cos(P.yaw)
let test=(e,y,max)=>{let x=e.x-P.x,z=e.z-P.z,d=hyp(x,z,y-P.y),f=(x*ux+z*uz)/(hyp(x,z)||1);if(d<max&&(f>.72||e.boss&&f>.3)&&d*(2-f)<best){best=d*(2-f);lock=e}}
if(P.mode!=='car'){for(let e of enemies)test(e,e.y,280);if(!lock&&P.mode==='foot')for(let e of peds)if(e.live&&!e.down){let x=e.x-P.x,z=e.z-P.z;if((x*ux+z*uz)/(hyp(x,z)||1)>.965)test(e,P.y,45)}}
let hold=P.mode==='air'&&(keys.KeyF||joy.KeyF)||keys.Mouse||P.mode==='foot'&&joy.Fire
if(hold&&P.fire<=0&&P.mode!=='car'){P.fire=P.mode==='air'?.12:.24;P.shoot=.16
let from={x:P.x+cos(P.yaw)*.5,y:P.y+1.4,z:P.z+sin(P.yaw)*.5},far=P.mode==='air'?160:60,to=lock?{x:lock.x,y:lock.y!==undefined&&!lock.r?lock.y:W.ground(lock.x,lock.z)+1.1,z:lock.z}:{x:P.x+ux*far*cos(P.pitch),y:P.y+1.4-sin(P.pitch-.08)*far,z:P.z+uz*far*cos(P.pitch)}
let r=W.ray(from,to),hit=r>.97;if(!hit)to={x:from.x+(to.x-from.x)*r,y:from.y+(to.y-from.y)*r,z:from.z+(to.z-from.z)*r}
beam(from,to,false,.15,.1);tone(820,.12,.04,'triangle');if(hit&&lock){pulse(to.x,to.y,to.z,1.4,true);lock.r?knock(lock,ux,uz,12):hurtFoe(lock,14)}else if(r<1)pulse(to.x,to.y,to.z,1)
if(P.mode==='foot'){hero.angle=P.yaw;hero.punch=.3}}
if((tap.KeyG||tap.JoyX&&P.mode==='air')&&P.rocket<=0&&lock&&P.mode!=='car'){P.rocket=3.2;for(let i=0;i<5;i++)rocket(P,lock,false,i);tone(236,.31,.07,'sawtooth')}}
function actions(){
if(P.mode==='car'){if(Math.abs(P.car.speed)<7){if(!step?.noFly)act('Aussteigen');if(tap.KeyE){let c=P.car,o={x:c.x-cos(c.angle)*1.9,z:c.z-sin(c.angle)*1.9};leave();W.collide(o,.35,c.y);P.mode='foot';P.x=o.x;P.z=o.z;P.vx=P.vz=P.vy=0;P.y=W.floor(o.x,o.z,c.y+.5);tap.KeyE=0}}return}
if(P.mode==='bahn'){let t=P.train;if(t.wait>0&&t.at){act('Aussteigen · '+t.at.name);if(tap.KeyE){let q=W.onRail(t.s,t.dir*9);land(W.safe(q.x,q.z))}}return}
if(P.mode!=='foot')return
if(step?.free&&!job&&d2(P,rico)<3.2){act('Kurierjob annehmen');if(tap.KeyE){let to=pick(jobPlaces.filter(p=>d2(p,P)>350)),d=W.route(P,to)?.length||d2(to,P)*1.5;job={to,t:Math.round(d/10.5+22),pay:Math.round(d*.35/10)*10};say('Rico: „'+pick(['Heiß und fettig, also gib Gas.','Frag nicht, was drin ist. Es ist Pizza.','Der Kunde zahlt gut und wartet schlecht.'])+'“',3.4);tap.KeyE=0;return}}
let c=traffic.filter(c=>c.live&&d2(c,P)<3.6&&Math.abs(c.y-P.y)<2).sort((a,b)=>d2(a,P)-d2(b,P))[0]
if(c){act('Einsteigen');if(tap.KeyE){if(!c.stolen&&c!==getaway)wanted(1);P.car=c;P.mode='car';c.live=c.stolen=true;c.drift=c.angle;c.speed=0;P.yaw=c.angle;P.look=0;tone(86,.23,.1,'triangle')}return}
for(let s of W.stations){let q=W.onRail(s.s);if(hyp(q.x-P.x,q.z-P.z)<34){if(S.stage<5){act('Strecke gesperrt · Talwächter aktiv');return}act('Schwebebahn nehmen · '+s.name);if(tap.KeyE){let t=trains.reduce((a,b)=>Math.abs(a.s-s.s)<Math.abs(b.s-s.s)?a:b);t.s=s.s;t.last=t.at=s;t.wait=2.5;t.v=0;P.train=t;P.mode='bahn';P.look=0;let r=W.onRail(t.s);P.yaw=Math.atan2(r.ux*t.dir,-r.uz*t.dir);say('Nächste Fahrt ab '+s.name+' · Q springt ab',3)}return}}}
function police(dt){
if(P.heat>0&&!step?.boss){let want=Math.min(3,Math.ceil(P.heat/1.7)),have=enemies.filter(e=>e.police).length;if(have<want&&Math.random()<dt*.6){let a=Math.random()*TAU;foe({police:true,x:P.x+sin(a)*110,y:P.y+50,z:P.z+cos(a)*110,hp:80,max:80,next:3.5})}
P.hot-=dt;if(P.hot<=0){P.heat--;P.hot=7;if(!P.heat){clearFoes(e=>e.police);say('Wachflieger abgehängt!',2)}}}}
function crowns(){for(let c of crownsAt){let got=S.crowns.includes(c.i);c.g.visible=!got;if(got)continue;c.g.rotation.y=time*1.6;if(hyp(c.x-P.x,c.z-P.z,c.y-P.y-1)<5){S.crowns.push(c.i);S.cash+=200;pulse(c.x,c.y,c.z,8);for(let i=0;i<4;i++)tone(520*(1+i*.25),.2,.05,'sine',i*.07);say('♛ '+c.name+' · +200 € · '+S.crowns.length+' / '+crownsAt.length,3);save()}}}

// ---------- Kamera und Bild ----------
let camLen=5
function chase(dt){
let m=P.mode,len=m==='air'?7+P.lean*1.6+(P.boost?2:0):m==='car'?7.4+Math.abs(P.car.speed)*.05:m==='bahn'?17:3.7,h=m==='air'?2.1:m==='car'?1.7:m==='bahn'?1:1.5,off=m==='foot'?.5:0
let base={x:P.x+cos(P.yaw)*off,y:P.y+h,z:P.z+sin(P.yaw)*off},cp=cos(P.pitch),to={x:base.x-sin(P.yaw)*cp*len,y:base.y+sin(P.pitch)*len,z:base.z+cos(P.yaw)*cp*len}
let k=W.ray(base,to,.25,.3)*len;camLen=k<camLen?k:camLen+(k-camLen)*Math.min(1,dt*5);let l=Math.max(.4,camLen)
camera.position.set(base.x-sin(P.yaw)*cp*l,Math.max(base.y+sin(P.pitch)*l,W.ground(to.x,to.z,base.y+1)+.25),base.z+cos(P.yaw)*cp*l)
if(P.shake>0){P.shake-=dt;camera.position.x+=P.shake*.3*sin(time*157);camera.position.y+=P.shake*.25*cos(time*132)}
camera.rotation.order='YXZ';camera.rotation.set(-P.pitch,-P.yaw,0)
let fov=(innerWidth<innerHeight?74:62)+(P.boost&&m==='air'?16:0)+(m==='car'?Math.abs(P.car.speed)*.28:0);if(Math.abs(fov-camera.fov)>.05){camera.fov+=(fov-camera.fov)*Math.min(1,dt*6);camera.updateProjectionMatrix()}
hero.model.visible=m==='foot'&&l>.8;suit.root.visible=m==='air';if(m==='air')suit.animate({x:P.x,y:P.y-.1,z:P.z,heading:P.heading,lean:P.lean*.8,bank:P.bank,roll:P.roll,boost:P.boost,shoot:P.shoot},time)}
let shadowSize=0
function lighting(){
let p=movie?camera.position:P,s=movie?70:P.mode==='air'?clamp((P.y-W.height(P.x,P.z))*1.6+60,70,230):P.mode==='foot'?46:80;s=Math.round(s/20)*20
if(s!==shadowSize){shadowSize=s;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:900});sun.shadow.camera.updateProjectionMatrix()}
let g=s/16,x=Math.round((p.x+sin(P.yaw)*s*.45)/g)*g,z=Math.round((p.z-cos(P.yaw)*s*.45)/g)*g,y=Math.round(W.height(x,z)/8)*8;sun.target.position.set(x,y,z);sun.position.set(x+150,y+215,z-318);sky.position.copy(camera.position)}
function resize(){let q=cpu?640:[1280,1920,2560][S.q];camera.aspect=innerWidth/innerHeight;camera.near=.12;camera.far=5200;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,q/innerWidth));renderer.setSize(innerWidth,innerHeight,false)
if(!cpu){renderer.shadowMap.enabled=S.q>0;sun.castShadow=S.q>0;let m=S.q===2?4096:2048;if(sun.shadow.mapSize.x!==m){sun.shadow.mapSize.set(m,m);sun.shadow.map?.dispose();sun.shadow.map=null}W.view.near=[290,470,620][S.q];W.view.props=[230,430,640][S.q];W.view.far=[1500,3400,5200][S.q];W.view.res=[512,1024,2048][S.q];scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}

// ---------- Anzeige ----------
const setT=(id,t)=>{let e=$(id);if(e.textContent!==t)e.textContent=t},setH=(id,t)=>{let e=$(id);if(e._h!==t){e._h=t;e.innerHTML=t}}
const ms=.5;let navi=null
function navigate(){let g=goal();navi=P.mode==='car'&&g?W.route({x:P.x+P.vx*.6,z:P.z+P.vz*.6},g)?.pts:null}
function radar(){let c=$('radar').getContext('2d'),n=360,r=P.mode==='foot'?95:P.mode==='car'?170:330,k=n/2/r;c.save();c.fillStyle='#28352f';c.fillRect(0,0,n,n);c.translate(n/2,n/2);c.rotate(-P.yaw);c.scale(k,k)
let q=r*1.45,sx=(P.x-q-W.MINX)*ms,sy=(P.z-q-W.MINZ)*ms;c.drawImage(W.mapCanvas,sx,sy,q*2*ms,q*2*ms,-q,-q,q*2,q*2)
if(navi){c.strokeStyle='#ffdc39';c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(0,0);for(let [x,z] of navi)c.lineTo(x-P.x,z-P.z);c.stroke()}
let dot=(o,col,s,clip)=>{let x=o.x-P.x,z=o.z-P.z,d=hyp(x,z);if(d>r*.9){if(!clip)return;x*=r*.9/d;z*=r*.9/d}c.fillStyle='#10121c';c.beginPath();c.arc(x,z,(s+2.5)/k,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,z,s/k,0,TAU);c.fill()}
for(let t of trains)dot(W.onRail(t.s),'#5fe3d0',6);for(let o of crownsAt)if(!S.crowns.includes(o.i))dot(o,'#ffd76a',5);for(let e of enemies)dot(e,'#ff4965',8,true);let g=goal();if(g)dot(g,'#ffdc39',11,true)
c.restore();c.save();c.translate(n/2,n/2);c.fillStyle='#fff';c.strokeStyle='#12111d';c.lineWidth=4;c.beginPath();c.moveTo(0,-17);c.lineTo(12,12);c.lineTo(0,6);c.lineTo(-12,12);c.closePath();c.stroke();c.fill();c.restore()
let a=-P.yaw;c.fillStyle='#14131e';c.beginPath();c.arc(n/2+sin(a)*154,n/2-cos(a)*154,20,0,TAU);c.fill();c.fillStyle='#fff';c.font='bold 25px sans-serif';c.textAlign='center';c.fillText('N',n/2+sin(a)*154,n/2-cos(a)*154+9)}
function bigMap(){let e=$('karte'),c=e.getContext('2d');e.width=720;e.height=1056;c.drawImage(W.mapCanvas,0,0,720,1056);let k=720/W.WX,X=x=>(x-W.MINX)*k,Z=z=>(z-W.MINZ)*k
c.textAlign='center';c.font='bold 21px sans-serif';c.shadowColor='#000';c.shadowBlur=5;c.fillStyle='#fff';for(let [n,x,z] of [['ELBERFELD',-60,1180],['UELLENDAHL',430,-1050],['ENGELNBERG',560,330],['LUISENVIERTEL',-620,1330],['OSTERSBAUM',380,560],['MIRKE',-260,330],['SÜDSTADT',60,1840]])c.fillText(n,X(x),Z(z))
c.font='22px sans-serif';for(let o of crownsAt)if(!S.crowns.includes(o.i)){c.fillStyle='#ffdc39';c.fillText('♛',X(o.x),Z(o.z)+8)}
if(navi){c.strokeStyle='#ffdc39';c.lineWidth=4;c.beginPath();for(let [x,z] of navi)c.lineTo(X(x),Z(z));c.stroke()}
let g=goal();if(g){c.save();c.translate(X(g.x),Z(g.z));c.rotate(PI/4);c.fillStyle='#ffdc39';c.fillRect(-9,-9,18,18);c.restore()}
c.save();c.translate(X(P.x),Z(P.z));c.rotate(P.yaw);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-17);c.lineTo(11,12);c.lineTo(0,6);c.lineTo(-11,12);c.fill();c.restore()}
const helps={air:[['WASD','Flug'],['LEER','Hoch'],['C','Runter'],['SHIFT','Boost'],['E','Zielflug'],['Q','Landen']],fight:[['F','Feuer'],['G','Raketen'],['X','Ausweichen'],['SHIFT','Boost']],foot:[['WASD','Laufen'],['SHIFT','Sprint'],['E','Aktion'],['F','Schlag'],['Q','Anzug'],['M','Karte']],car:[['WASD','Fahren'],['LEER','Handbremse'],['SHIFT','Turbo'],['E','Aussteigen']],bahn:[['MAUS','Umsehen'],['E','Aussteigen'],['Q','Abspringen']]}
function hud(){
let g=goal();setT('mission',step?.title||'');setT('task',step?.text?.()||'');let b=step?.bar?.()||0;$('fort').hidden=!b;$('fort').firstChild.style.width=Math.min(100,b*100)+'%'
setH('geld','<b>€</b>'+S.cash.toLocaleString('de-DE'));setH('sterne','★'.repeat(P.heat)+'<s>'+'★'.repeat(5-P.heat)+'</s>');setT('kronen','♛ '+S.crowns.length+' / '+crownsAt.length);setT('stat',fps+' FPS'+(cpu?' · CPU':''))
$('hp').style.width=clamp(P.hp,0,100)+'%';$('en').style.width=P.en+'%'
let ck=step?.clock?.();setT('uhr',ck!==undefined&&ck!==null?Math.ceil(ck)+' s':'')
setH('aktion',actText?(actText.startsWith('Strecke')?'':'<kbd>E</kbd> ')+actText:'')
let sp=P.mode==='air'?hyp(P.vx,P.vy,P.vz):P.mode==='foot'?0:hyp(P.vx,P.vz);setH('kmh',P.mode==='foot'?'':Math.round(sp*3.6)+' <small>KM/H</small>')
$('tempo').style.opacity=P.mode==='air'&&P.boost?.8:P.mode==='car'&&P.car.speed>30?.35:0
setH('tasten',helps[enemies.length&&P.mode==='air'?'fight':P.mode].map(([a,t])=>'<span><kbd>'+a+'</kbd>'+t+'</span>').join(''))
if(frameNo%12===0){let r=W.roadAt(P.x,P.z,0,true);if(r&&r.d<14)setT('strasse',r.r.name)}
let z=$('ziel');z.hidden=!g||g.boss&&step.fight;if(g&&!z.hidden){let v=V(g.x,(g.y??P.y)+(g.land?0:2.5),g.z).project(camera),x=v.x,y=v.y;if(v.z>1){x=-x*9;y=-1}let out=Math.max(Math.abs(x)/.9,Math.abs(y)/.8);if(out>1){x/=out;y/=out}z.style.left=(x+1)*50+'%';z.style.top=(1-y)*50+'%';z.lastChild.textContent=Math.round(d2(P,g))+' m'}
let t=$('visier');t.hidden=!lock;if(lock){let v=V(lock.x,lock.r?W.ground(lock.x,lock.z)+1.2:lock.y,lock.z).project(camera);if(v.z>1)t.hidden=true;else{t.style.left=(v.x+1)*50+'%';t.style.top=(1-v.y)*50+'%'}}
$('kreuz').hidden=P.mode==='car'||P.mode==='bahn'||!!lock
let e=enemies.find(e=>e.boss&&step?.fight)||(lock&&!lock.r?lock:null);$('gegner').hidden=!e;if(e){setT('gname',e.name);$('ghp').style.width=Math.max(0,e.hp/e.max*100)+'%'}
if(frameNo%50===1)navigate();if(frameNo%2===0)radar()}
function markers(){
for(let i=0;i<3;i++){let r=rings[i],g=step===steps[0]?track[step.n+i]:null;r.visible=!!g;if(!g)continue;r.position.set(g.x,g.y,g.z);let q=track[step.n+i+1]||track[step.n+i-1]||P;r.rotation.y=Math.atan2(q.x-g.x,q.z-g.z);r.scale.setScalar(i?1.1:1.5+.06*sin(time*4))}
let g=step&&step!==steps[0]&&!step.boss?goal():null;mark.visible=!!g&&!g.boss;if(g){mark.position.set(g.x,W.ground(g.x,g.z)+30,g.z);mark.rotation.y=time}
rico.model.visible=d2(rico,camera.position)<160;if(rico.model.visible){rico.angle=d2(rico,P)<12?Math.atan2(P.x-rico.x,rico.z-P.z):rico.angle;poseAt(rico,.016,0,rico.y)}}

// ---------- Eingabe ----------
function press(k){if(movie){if(['Enter','Space','JoyA'].includes(k))next();return}if(['Escape','KeyP','KeyM'].includes(k)){pause();return}if(paused)return;if(!keys[k])tap[k]=1;keys[k]=1}
addEventListener('keydown',e=>{if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();wake();if(!e.repeat&&ready)press(e.code)})
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(let k in keys)keys[k]=0})
let canvas=$('screen');const looking=()=>document.pointerLockElement===canvas
canvas.onmousedown=e=>{wake();if(paused||movie)return;if(!looking()){try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}drag=true;return}if(e.button===0){keys.Mouse=1}if(e.button===2)tap.KeyG=1}
addEventListener('mouseup',()=>{drag=false;keys.Mouse=0});canvas.oncontextmenu=e=>e.preventDefault()
addEventListener('mousemove',e=>{if(paused||movie||!looking()&&!drag)return;turn(e.movementX*.0026,e.movementY*.0022)})
document.addEventListener('pointerlockchange',()=>{if(!looking()){keys.Mouse=0;if(ready&&!paused&&!movie&&!switching)pause(true)}});let switching=false
function turn(x,y){P.yaw+=x;P.pitch=clamp(P.pitch+y,P.mode==='air'?-1.1:-.7,1.2);P.look=1.6;if(Math.abs(x)>.02)P.auto=false}
function pad(dt){let p=null;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}
joy={};axis=[0,0,0,0];if(!p){joyOld={};return}
axis=p.axes.map(v=>Math.abs(v)>.16?(v-Math.sign(v)*.16)/.84:0);let b=i=>p.buttons[i]?.pressed,air=P.mode==='air',carM=P.mode==='car'
let now={JoyA:b(0),Space:b(0),ShiftLeft:b(1),JoyX:b(2),KeyE:b(3),KeyQ:b(4),KeyX:b(5)||b(11),KeyP:b(9)||b(8),KeyF:air&&b(7),Fire:P.mode==='foot'&&b(7),KeyW:carM&&b(7),KeyS:carM&&b(6),KeyC:air&&b(6)}
for(let k in now)if(now[k]&&!joyOld[k]){wake();if(k==='KeyP')movie?next():pause();else if(movie){if(k==='JoyA')next()}else if(!paused)tap[k]=1}
joy=now;joyOld=now;if(!paused&&!movie&&(axis[2]||axis[3]))turn(axis[2]*dt*2.9,axis[3]*dt*2)}
function pause(v=!paused){if(!ready||movie)return;paused=v;for(let k in keys)keys[k]=0;$('pause').hidden=!v;$('hud').hidden=v;if(v){switching=true;document.exitPointerLock?.();setTimeout(()=>switching=false,200);options();bigMap();hum('',0)}else{try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}}
function options(){$('qual').textContent='Grafik · '+['Eco (Deck)','Normal','Hoch'][S.q];$('ton').textContent='Ton · '+(S.ton?'An':'Aus');$('musik').textContent='Musik · '+(S.musik?'An':'Aus')}
$('weiter').onclick=()=>pause(false);$('qual').onclick=()=>{S.q=(S.q+1)%3;save();resize();options()};$('ton').onclick=()=>{S.ton=klang.on=!S.ton;save();options()};$('musik').onclick=()=>{S.musik=klang.music=!S.musik;save();options()}
$('voll').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}
let sure=0;$('neu').onclick=()=>{if(Date.now()-sure>4000){sure=Date.now();$('neu').textContent='Wirklich? Noch mal klicken';setTimeout(()=>$('neu').textContent='Geschichte neu starten',4000);return}job=null;leave();P.heat=0;P.hp=100;pause(false);document.exitPointerLock?.();begin(0)}
$('karte').onclick=e=>{let r=e.target.getBoundingClientRect(),x=W.MINX+(e.clientX-r.left)/r.width*W.WX,z=W.MINZ+(e.clientY-r.top)/r.height*W.WZ;if(step?.noFly||step?.boss||job){$('neu').blur();$('task').textContent='';pause(false);say('Schnellreise geht gerade nicht.',2);return}clearFoes(e=>e.police);P.heat=0;x=clamp(x,W.MINX+40,W.MINX+W.WX-40);z=clamp(z,W.MINZ+40,W.MINZ+W.WZ-40);if(P.mode==='air')lift(x,W.floor(x,z,1e4)+35,z);else land(W.safe(x,z));warm();pause(false)}
const warm=()=>W.stream(P.x,P.z,!cpu)
function klar(){for(let c of traffic)if(c!==P.car&&c!==getaway){c.live=false;c.fresh=true}for(let a of peds){a.live=false;a.fresh=true}warm()}

// ---------- Start ----------
for(let i=0;i<(cpu?6:26);i++)traffic.push(Object.assign(car(0,0,0,colors[i%8]),{live:false,fresh:true,y:0}))
const getaway=Object.assign(car(0,0,0,0xffc21a),{live:false,stolen:true,y:0});getaway.model.visible=false;traffic.push(getaway)
for(let i=0;i<(cpu?8:34);i++)peds.push(Object.assign(person('ped'),{live:false,fresh:true}))
{let y=W.ground(ricoAt.x,ricoAt.z);place(rico,ricoAt.x,y,ricoAt.z,PI)}
for(let a of [seb,mira,hero])a.model.visible=false
scene.fog.density=cpu?.0034:.00052;if(!cpu){scene.fog.color.set(0xe9bd9c);scene.children.filter(o=>o.isHemisphereLight).forEach(l=>{l.intensity=1.25;l.color.set(0xffeedd);l.groundColor.set(0x8a83a0)});sun.intensity=3.1;sun.color.set(0xffd59a);sun.shadow.bias=-.0006;sun.shadow.normalBias=.12}
P.look=0;addEventListener('resize',resize);resize()
function tick(dt){
time+=dt;actText='';P.look-=dt;P.vyOld=P.vy
let t=(on('ArrowRight')-on('ArrowLeft'))*dt*2.3,v=(on('ArrowDown')-on('ArrowUp'))*dt*1.4;if(t||v)turn(t,v)
if(step?.update?.(dt)){let n=S.stage+1;tone(690,.14,.05);tone(920,.22,.04,'sine',.13);leave();begin(n);return}
actions();({air:fly,foot,car:wheel,bahn:ride})[P.mode](dt);weapons(dt)
for(let c of traffic)drive(c,dt);for(let a of peds)walk(a,dt)
ai(dt);flyRockets(dt);police(dt);crowns();P.calm-=dt;if(P.calm<=0)P.hp=Math.min(100,P.hp+dt*9)
for(let k in tap)delete tap[k]}
function frame(now){
requestAnimationFrame(frame);let dt=Math.min(cpu?.3:.1,(now-last)/1000);last=now;fpsN++;if(now-fpsT>800){fps=Math.round(fpsN*1000/(now-fpsT));fpsT=now;fpsN=0}
pad(dt);if(paused)return;frameNo++;simulate(dt);W.animateWater(time)
let p=movie?camera.position:P;if(S.q===2&&!cpu)W.view.res=!movie&&P.mode!=='air'?2048:1024;W.stream(p.x,p.z);lighting();effects(dt)
music(enemies.length?2:P.mode==='car'?1:0);hum(movie?'':P.mode,hyp(P.vx,P.vy,P.vz))
if(!movie)hud();renderer.render(scene,camera)}
function simulate(dt){
if(movie){time+=dt;runTrains(dt);for(let a of peds)a.model.visible=false;hero.model.visible=suit.root.visible=false;mark.visible=false;film(dt)}
else{let n=Math.max(1,Math.ceil(dt/.034));for(let i=0;i<n&&!movie;i++){runTrains(dt/n);tick(dt/n)}if(!movie){chase(dt);markers()}}
if(msgT>0&&(msgT-=dt)<=0)$('meldung').textContent=''}
globalThis.WESTEND={P,S,W,steps,enemies,traffic,peds,trains,keys,tap,camera,renderer,scene,begin,next,simulate,land,lift,klar,get step(){return step},get movie(){return movie},get job(){return job}}
if(S.stage>=5){S.stage=5;step=steps[5];land(doepp);klar()}else begin(S.stage)
$('lb').style.width='100%';warm();$('load').hidden=true;if(!movie)document.body.className='';ready=true;last=performance.now();requestAnimationFrame(frame)
