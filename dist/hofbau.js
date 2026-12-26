// Tankstellen, Werkstätten und Waschstraßen: Plätze aus autoorte_lage.js (gerechnet von werk/bau_autoorte.js), Bau, feste Kanten, Bodenbelag.
// Örtliche Maße: a = nach rechts von vorn gesehen, b = von der Straße weg nach hinten. Vorderkante b=0 liegt am Fahrbahnrand (Typ 3: an der Hauswand).
import {T,mesh,texture,flat,clamp,PI} from './world.js'
import LAGE from './autoorte_lage.js'
import {TANKEN,WERKSTAETTEN,WASCHEN} from './orte_auto.js'
const {sin,cos,max,min,abs,hypot}=Math
/** Typ 0 Tankstelle mit Laden, 1 kleine Tankstelle, 2 Waschstraße, 3 Werkstatt am Haus, 4 Werkstatthalle: [a0,a1,b0,b1] */
export const FLAECHE=[[-10,10,-.6,16.8],[-7.6,7.6,-.6,8.6],[-3.4,3.4,-.6,13],[-3,3,-6.6,0],[-6,6,-.6,16]]
export const HALT=[[0,3.7,0],[0,3.7,0],[0,8,1],null,[2.5,5.4,1]]// a, b, 0 = längs zur Straße, 1 = Nase nach hinten
export const ARTEN=['tanken','werkstaetten','waschen'],DATEN=[TANKEN,WERKSTAETTEN,WASCHEN]
export function platz(typ,x,z,w){let fx=sin(w),fz=-cos(w),[a0,a1,b0,b1]=FLAECHE[typ];return {typ,x,z,w,fx,fz,a0,a1,b0,b1,von:(a,b)=>[x+fz*a-fx*b,z-fx*a-fz*b],zu:(X,Z)=>[(X-x)*fz-(Z-z)*fx,-(X-x)*fx-(Z-z)*fz]}}
/** Ragt ein Haus auf den Platz? (Typ 3 steht vor seinem Haus) */
export function trifft(p,b,contains,m=.5){if(p.typ===3)return false;let r=hypot(p.a1,p.b1)+3;if(b.x0>p.x+r||b.x1<p.x-r||b.z0>p.z+r||b.z1<p.z-r)return false
for(let [x,z] of b.p){let [a,c]=p.zu(x,z);if(a>p.a0-m&&a<p.a1+m&&c>-m&&c<p.b1+m)return true}
for(let a=p.a0;a<=p.a1;a+=1)for(let c=0;c<=p.b1;c+=1)if(contains(b,...p.von(a,c)))return true;return false}
const MARKE={'Tropfen':[.06,.32,.62],'Bergisch Tank':[.08,.36,.16],'Tank Ritter':[.55,.06,.05],'Schwebe-Sprit':[.04,.42,.46],'Wupper-Oel':[.75,.42,.03]}
const WITZE=['Regen inklusive','Bergauf 2 ct teurer','Preis steigt wie die Straße','Hält bis Remscheid. Meistens.','Heute ohne Aufschlag für Aussicht','Luft gratis. Noch.','Schwebebahn müsste man sein','Volltanken, dann Reibekuchen','Mit Heizung im Winter 1 ct mehr','Auch für Fluchtwagen'],
SPRUCH=['Reifen, Rost und gute Laune','Bar, sofort, keine Fragen','Klappert nicht? Gehört nicht hierher','TÜV ist auch nur eine Meinung','An- und Verkauf · Blech aller Art','Wir hören das schon','Kaputt war es vorher','Bergfest seit 1974'],
SPUELE=['Sauberer wird’s nur im Regen','Bürsten wie bei Oma','Erst waschen, dann staunen','Einmal ohne Vogel, bitte']
export default ({height,cid,put,contains})=>{
const hoefe=LAGE.map(([art,nr,typ,x,z,w,hx,hz,hw,ex,ez])=>({...platz(typ,x,z,w),art,nr,name:DATEN[art][nr][2],strasse:DATEN[art][nr][3],halt:{x:hx,z:hz,angle:hw},ex,ez})),karte=new Map(),none=[]
for(let h of hoefe)put(karte,h,min(h.x-22,h.ex-3),min(h.z-22,h.ez-3),max(h.x+22,h.ex+3),max(h.z+22,h.ez+3))
const bei=(x,z)=>karte.get(cid(x,z))||none
/** Freihalten: der Platz selbst und die Einfahrt von der Straße bis zum Halt */
function imHof(x,z,m=0){for(let h of bei(x,z)){let [a,b]=h.zu(x,z);if(a>h.a0-m&&a<h.a1+m&&b>h.b0-m&&b<h.b1+m)return true
let dx=h.ex-h.halt.x,dz=h.ez-h.halt.z,t=clamp(((x-h.halt.x)*dx+(z-h.halt.z)*dz)/(dx*dx+dz*dz||1),0,1);if(hypot(h.halt.x+dx*t-x,h.halt.z+dz*t-z)<1.9+m)return true}return false}
const hausWeg=b=>{for(let h of bei(b.cx,b.cz))if(trifft(h,b,contains))return true;for(let [x,z] of b.p)for(let h of bei(x,z))if(trifft(h,b,contains))return true;return false}
/** Rolltor an diesem Haus: Platz vom Typ 3, dessen Tor in der Wand sitzt */
const torHaus=b=>{for(let [i,j] of [[b.cx,b.cz],...b.p])for(let h of bei(i,j))if(h.typ===3&&contains(b,h.x-h.fx*.35,h.z-h.fz*.35))return h;return null}
const y=(h,a,b)=>height(...h.von(a,b)),hoch=(h,a0,a1,b0,b1)=>{let m=-1e9;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)m=max(m,y(h,a0+(a1-a0)*i/4,b0+(b1-b0)*j/4));return m}
/** Höhen eines Platzes: dach = Oberkante des Dachs, boden = Fußboden des Ladens */
function mass(h){return h.mass??=h.typ===0?{dach:hoch(h,-6.6,6.6,2.6,10)+5.1,boden:hoch(h,-5.5,5.5,11,11.4)+.06}:h.typ===1?{dach:hoch(h,-5,5,2.6,8)+5.1}:h.typ===2?{dach:hoch(h,-2.8,2.8,3.4,12.4)+3.9}:h.typ===4?{dach:hoch(h,-5.2,5.2,8.5,15.5)+4.9}:{boden:hoch(h,-2,2,-.5,-.1)}}
/** Feste Kanten und begehbare Dächer, einmal für alle */
function fest(kante,platte){for(let h of hoefe){let m=mass(h),P=(a,b,Y)=>{let [x,z]=h.von(a,b);return {x,z,y:Y??height(x,z)}},K=(a,b,c,d,w=.12,o=4)=>kante(P(a,b),P(c,d),w,o),kasten=(a0,a1,b0,b1,Y)=>{K(a0,b0,a1,b0,.12,Y);K(a1,b0,a1,b1,.12,Y);K(a1,b1,a0,b1,.12,Y);K(a0,b1,a0,b0,.12,Y)}
if(h.typ<2){let r=h.typ?5:6.6;K(-2.9,6.2,2.9,6.2,.32,1.5);for(let s of [-1,1])K(s*r*.72,6.2,s*r*.72,6.21,.22,4);platte(P(-r,h.typ?5.3:6.3,m.dach),P(r,h.typ?5.3:6.3,m.dach),h.typ?2.7:3.7);let s=h.a1-1.1;K(s-.7,1.9,s+.7,1.9,.15,3);if(h.typ===0){kasten(-5.5,5.5,11.4,16.2,3.4);platte(P(-5.5,13.8,m.boden+3.7),P(5.5,13.8,m.boden+3.7),2.4)}}
else if(h.typ===2){K(-2.7,3.4,-2.7,12.4);K(2.7,3.4,2.7,12.4);K(-2.7,12.4,2.7,12.4);platte(P(-2.9,7.9,m.dach),P(2.9,7.9,m.dach),4.5)}
else if(h.typ===4){K(-5.2,8.5,-5.2,15.5);K(5.2,8.5,5.2,15.5);K(-5.2,15.5,5.2,15.5);K(.2,8.5,5.2,8.5);K(.2,8.5,.2,15.5);K(-5.2,8.5,-4.6,8.5);for(let s of [-3.9,-1])K(s,12,s,12.01,.15);platte(P(-5.4,12,m.dach),P(5.4,12,m.dach),3.7)}
else for(let s of [-2.85,2.85])K(s,-.45,s,-.44,.36,1.2)}}
/** Asphalt, Rinnen und Stellflächen in die Bodentextur */
function malen(c,x0,z0,s,fine){for(let h of hoefe){if(h.x<x0-30||h.x>x0+s+30||h.z<z0-30||h.z>z0+s+30)continue
let f=(a0,b0,a1,b1,col)=>{c.beginPath();for(let q of [[a0,b0],[a1,b0],[a1,b1],[a0,b1]])c.lineTo(...h.von(...q));c.closePath();c.fillStyle=col;c.fill()}
if(h.typ===3){c.beginPath();c.moveTo(h.halt.x,h.halt.z);c.lineTo(h.ex,h.ez);c.strokeStyle='#5d5c5f';c.lineWidth=3.6;c.lineCap='round';c.stroke();f(-2.6,-6.2,2.6,.2,'#5d5c5f')}else f(h.a0,.05,h.a1,h.b1,h.typ<2?'#7d7b78':'#66656a')
if(!fine)continue
if(h.typ<2){let r=h.typ?5:6.6;f(-r,2.6,r,2.72,'#e8c23f');f(-3.2,5.7,3.2,6.7,'#b9b4aa');f(-2.6,2.72,2.6,2.8,'#ded9cb');for(let s of [-2.6,2.5])f(s,2.8,s+.1,5.3,'#ded9cb');c.fillStyle='#2b2a2c55';for(let i=0;i<5;i++){let [x,z]=h.von(sin(h.nr*3+i*2.1)*4,3.2+i*.5);c.beginPath();c.arc(x,z,.2+.12*(i%3),0,7);c.fill()}}
else if(h.typ===2){f(-1.5,1.5,-1.35,12,'#e8c23f');f(1.35,1.5,1.5,12,'#e8c23f');f(-.25,4,.25,12,'#3b3b3e')}
else{let [X,Z]=h.von(h.typ===4?2.5:0,h.typ===4?5.4:-2);c.fillStyle='#2b2a2c66';for(let i=0;i<7;i++){c.beginPath();c.arc(X+sin(i*2.3+h.nr)*1.6,Z+cos(i*3.1+h.nr)*1.6,.15+.1*(i%4),0,7);c.fill()}}}}
const schilder=new Set();let hell=1
function tafel(g,bild,quads){// alle Schilder eines Platzes auf einer kleinen Leinwand
let m=flat(0xffffff,texture(512,bild.length>1?512:128,c=>{for(let f of bild)f(c)}));m.color.setScalar(hell);let G=new T.BufferGeometry(),p=[],u=[],I=[];for(let [q,[u0,v0,u1,v1]] of quads){let n=p.length/3;for(let e of q)p.push(...e);u.push(u0,v0,u1,v0,u1,v1,u0,v1);I.push(n,n+1,n+2,n,n+2,n+3)}
G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setIndex(I);G.computeVertexNormals();let o=mesh(g,G,m,0,0,0);o.castShadow=false;o.userData.schild=true;schilder.add(m);m.addEventListener('dispose',()=>schilder.delete(m))}
const css=c=>'#'+new T.Color(...c).getHexString(),schrift=(c,t,x,y,s,w,col)=>{c.font='800 '+s+'px "Arial Narrow",Arial,sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(t,x,y,w)}
/** Baut die Plätze einer Kachel in deren Sammelgeometrie. w = Werkzeug aus tal.js */
function bauen(t,s,B,L,g,lat,autos,{cube,rohr}){for(let h of hoefe){if(h.x<t.x||h.x>=t.x+s||h.z<t.z||h.z>=t.z+s)continue
let rot=-h.w,m=mass(h),X=(a,b,Y)=>{let [x,z]=h.von(a,b);return [x,Y,z]},box=(a,b,Y,w,hh,d,col,Z=B)=>{let [x,z]=h.von(a,b);Z.stamp(cube,x,Y,z,rot,w,hh,col,d)},rund=(a,b,Y,r,hh,col)=>{let [x,z]=h.von(a,b);B.stamp(rohr,x,Y,z,rot,r,hh,col,r)}
let lampe=(a,b,Y,w=1.3,d=.3)=>{box(a,b,Y,w,.08,d,null,L);let [x,z]=h.von(a,b);lat.push(x,Y-.1,z)}
let wand=(a0,b0,a1,b1,y0,y1,col,l=14,uv=null)=>B.quad(X(a0,b0,y0),X(a1,b1,y0),X(a1,b1,y1),X(a0,b0,y1),col,l,uv)
let putz=(a0,b0,a1,b1,y0,y1,l,col=[1,1,1])=>wand(a0,b0,a1,b1,y0,y1,col,l,[.012,.005,.012,.005,.012,.005,.012,.005])// Wandstoff einer Fassade ohne Fenster
let voll=(a0,a1,b0,b1,y0,y1,col)=>box((a0+a1)/2,(b0+b1)/2,(y0+y1)/2,a1-a0,y1-y0,b1-b0,col)
let reifen=(a,b,n)=>{let Y=y(h,a,b);for(let i=0;i<n;i++){rund(a+sin(i*2)*.04,b,Y+.11+i*.22,.34,.21,[.02,.02,.022]);rund(a+sin(i*2)*.04,b,Y+.115+i*.22,.17,.215,[.3,.3,.32])}}
if(h.typ<2){// ---- Tankstelle
let r=h.typ?5:6.6,b0=2.6,b1=h.typ?8:10,bm=(b0+b1)/2,col=MARKE[h.name]||[.5,.1,.1],D=m.dach,preis=(d,k)=>(1.6+((h.nr*37+d*17)%23)/100+k).toFixed(2).replace('.',',')
voll(-r,r,b0,b1,D-.5,D,[.78,.78,.76]);voll(-r-.04,r+.04,b0-.05,b0+.02,D-.62,D+.12,col);voll(-r-.04,r+.04,b1-.02,b1+.05,D-.62,D+.12,col);for(let q of [-1,1])voll(q*r-.05,q*r+.05,b0,b1,D-.62,D+.12,col)
for(let q of [-1,1]){let Y=y(h,q*r*.72,6.2);voll(q*r*.72-.17,q*r*.72+.17,6.03,6.37,Y-.4,D-.45,[.72,.73,.74]);voll(q*r*.72-.19,q*r*.72+.19,6.01,6.39,Y-.3,Y+.9,col)}
for(let a of h.typ?[-2.4,2.4]:[-4,0,4])for(let b of h.typ?[4.3]:[4.2,8.4])lampe(a,b,D-.55)
{let Y=y(h,0,6.2);voll(-3.2,3.2,5.75,6.65,Y-.5,Y+.14,[.42,.41,.39]);for(let a of [-1.9,1.9]){voll(a-.42,a+.42,5.95,6.45,Y+.1,Y+1.75,[.8,.8,.78]);voll(a-.43,a+.43,5.94,6.46,Y+1.45,Y+1.78,col);for(let b of [5.93,6.47]){box(a,b,Y+1.22,.5,.24,.02,[.02,.05,.03]);box(a,b,Y+1.22,.42,.1,.03,null,L);for(let q of [-.25,0,.25])box(a+q,b,Y+.75,.09,.3,.07,[[.05,.05,.05],[.05,.3,.1],[.5,.05,.05]][(q*4+1)|0])}}
rund(-.6,6.2,Y+.45,.2,.6,[.12,.3,.16]);box(.5,6.2,Y+.4,.35,.5,.35,[.5,.08,.07])}
let ms=h.a1-1.1,My=y(h,ms,1.9);for(let q of [-.62,.62])voll(ms+q-.05,ms+q+.05,1.85,1.95,My-.5,My+4.9,[.3,.31,.33]);voll(ms-.8,ms+.8,1.84,1.96,My+2,My+4.9,[.15,.15,.17])
let hs=css(col),zeile=(c,i,n,p)=>{let Y=224+i*62;c.fillStyle='#111418';c.fillRect(12,Y,232,52);c.textAlign='left';c.font='700 26px Arial,sans-serif';c.fillStyle='#e9e6dc';c.fillText(n,22,Y+36,104);c.font='800 38px "Courier New",monospace';c.textAlign='right';c.fillStyle='#ffd23a';c.fillText(p,236,Y+40,104)}
tafel(g,[c=>{c.fillStyle=hs;c.fillRect(0,0,512,512);schrift(c,h.name.toUpperCase(),256,72,70,480,'#fff')},c=>{c.fillStyle='#f3f0e6';c.fillRect(0,112,256,400);c.fillStyle=hs;c.fillRect(0,112,256,96);schrift(c,h.name,128,176,44,236,'#fff');zeile(c,0,'Super',preis(0,0));zeile(c,1,'Diesel',preis(1,-.06));zeile(c,2,'Strom','0,'+(39+h.nr%20));schrift(c,WITZE[h.nr%WITZE.length],128,444,24,236,'#33302c');schrift(c,'BERGISCHE PREISE',128,486,20,236,hs)}],
[...[[2.56,0],[ms,1]].flatMap(([p,k])=>k?[[[X(ms-.74,1.83,My+2.05),X(ms+.74,1.83,My+2.05),X(ms+.74,1.83,My+4.85),X(ms-.74,1.83,My+4.85)],[0,0,.5,.78]],[[X(ms+.74,1.97,My+2.05),X(ms-.74,1.97,My+2.05),X(ms-.74,1.97,My+4.85),X(ms+.74,1.97,My+4.85)],[0,0,.5,.78]]]:[[[X(-1.95,b0-.07,D-.6),X(1.95,b0-.07,D-.6),X(1.95,b0-.07,D+.1),X(-1.95,b0-.07,D+.1)],[0,.81,1,1]]])])
if(h.typ===0){let Y=m.boden,tief=hoch(h,-5.5,5.5,11.4,16.2)-6,w=[.82,.8,.74];wand(-5.5,11.4,.5,11.4,Y,Y+3.5,[1,1,1],8,[2/3+.001,.001,.999,.001,.999,.999,2/3+.001,.999]);wand(.5,11.4,5.5,11.4,Y,Y+3.5,[1,1,1],8,[1/3+.001,.001,2/3-.001,.001,2/3-.001,.999,1/3+.001,.999]);wand(-5.5,11.4,5.5,11.4,tief,Y,[.5,.48,.46])
wand(5.5,11.4,5.5,16.2,tief,Y+3.5,w,3,[.012,.005,.012,.005,.012,.005,.012,.005]);wand(5.5,16.2,-5.5,16.2,tief,Y+3.5,w,3,[.012,.005,.012,.005,.012,.005,.012,.005]);wand(-5.5,16.2,-5.5,11.4,tief,Y+3.5,w,3,[.012,.005,.012,.005,.012,.005,.012,.005])
voll(-5.7,5.7,11.1,16.4,Y+3.5,Y+3.72,[.3,.3,.32]);voll(-5.72,5.72,11.05,11.12,Y+3.42,Y+3.76,col);lampe(-2.5,10.95,Y+3.4,1.6,.2)}
else{let Y=y(h,4.2,7.6);voll(3.7,4.7,7.3,8.1,Y-.4,Y+2.1,col);box(4.2,7.28,Y+1.45,.7,.5,.03,null,L);box(4.2,7.27,Y+.8,.5,.3,.04,[.05,.05,.06])}}
else if(h.typ===2){// ---- Waschstraße
let D=m.dach,Yb=hoch(h,-2.8,2.8,3.4,12.4)-5,w=[.62,.7,.74],blau=[.03,.2,.42];for(let q of [-1,1])voll(q>0?2.6:-2.85,q>0?2.85:-2.6,3.4,12.5,Yb,D-.2,w);voll(-2.85,2.85,12.4,12.6,Yb,D-.2,w);voll(-3,3,3.3,12.7,D-.3,D,[.25,.27,.3]);voll(-3,3,3.2,3.32,D-1.05,D+.1,blau)
for(let q of [-1,1])for(let k=0;k<6;k++)voll(q>0?2.5:-2.62,q>0?2.62:-2.5,4+k*1.4,4.7+k*1.4,Yb+4,D-.3,k%2?blau:[.8,.82,.82])
for(let [b,c] of [[4.9,[.6,.05,.06]],[11.6,blau]]){for(let q of [-1,1]){let Y=y(h,q*2,b);rund(q*2.02,b,Y+1.35,.5,2.5,c);rund(q*2.02,b,Y+1.4,.08,2.9,[.6,.6,.62])}voll(-2.5,2.5,b-.35,b+.35,D-1.15,D-.6,c)}
putz(2.87,3.4,2.87,12.62,Yb,D-.3,3);putz(2.87,12.62,-2.87,12.62,Yb,D-.3,3);putz(-2.87,12.62,-2.87,3.4,Yb,D-.3,3);lampe(0,6.6,D-.36);lampe(0,9.8,D-.36)
tafel(g,[c=>{c.fillStyle='#0f4f8a';c.fillRect(0,0,512,128);schrift(c,'WASCHSTRASSE',256,66,62,480,'#fff');schrift(c,SPUELE[h.nr%SPUELE.length],256,106,28,480,'#bfe6ff')}],[[[X(-1.9,3.18,D-1),X(1.9,3.18,D-1),X(1.9,3.18,D+.05),X(-1.9,3.18,D+.05)],[0,0,1,1]]])}
else{// ---- Werkstatt
let farbe=[[.33,.08,.05],[.05,.18,.3],[.55,.38,.04],[.08,.24,.13],[.2,.2,.23]][h.nr%5],halle=h.typ===4,Y,bild=c=>{c.fillStyle=css(farbe);c.fillRect(0,0,512,128);c.strokeStyle='#f0e2b8';c.lineWidth=5;c.strokeRect(9,9,494,110);schrift(c,h.name,256,68,50,470,'#fff3d0');schrift(c,SPRUCH[h.nr%SPRUCH.length],256,105,27,460,'#ffd98a')}
let buehne=(a,b,Y,stand)=>{for(let q of [-1.45,1.45])voll(a+q-.12,a+q+.12,b-.18,b+.18,Y-.3,Y+2.9,[.65,.42,.03]);voll(a-1.5,a+1.5,b-.1,b+.1,Y+2.85,Y+3,[.65,.42,.03]);for(let q of [-1,1])for(let e of [-.8,.8])voll(min(a+q*1.35,a+q*.55),max(a+q*1.35,a+q*.55),b+e-.06,b+e+.06,Y+stand-.16,Y+stand-.06,[.1,.1,.11]);let [x,z]=h.von(a,b);autos.setze(x,Y+stand-.08,z,rot,(h.nr*.37)%1,0,0)}
let tor=(a,b,Y)=>{wand(a-2.1,b-.1,a+2.1,b-.1,Y-.05,Y+3.3,[1,1,1],6,[0,.002,.25,.002,.25,.331,0,.331]);for(let q of [-2.2,2.2])voll(a+q-.12,a+q+.12,b-.2,b+.02,Y-.6,Y+3.4,farbe);voll(a-2.32,a+2.32,b-.24,b+.02,Y+3.25,Y+3.5,farbe);voll(a-2.32,a+2.32,b-.14,b+.02,Y-.8,Y,[.4,.39,.37])}
if(halle){Y=hoch(h,-5,5,8.3,8.6);let D=m.dach,Yb=Y-5,w=[.6,.57,.52],in_=[.32,.31,.29];voll(-5.3,-5.1,8.5,15.5,Yb,D-.2,w);voll(5.1,5.3,8.5,15.5,Yb,D-.2,w);voll(-5.3,5.3,15.4,15.6,Yb,D-.2,w);voll(.1,.3,8.7,15.4,Yb,D-.2,in_);voll(.2,5.2,8.5,8.7,Yb,D-.2,w);voll(-5.2,-4.6,8.5,8.7,Yb,D-.2,w);voll(-4.7,.3,8.5,8.7,Y+3.4,D-.2,w);voll(-5.5,5.5,8.3,15.8,D-.25,D,[.22,.22,.24])
{let l=[1,3,1,0][h.nr%4],c=l===1?[1,1,1]:[.92,.86,.76],O=D-.2;putz(5.32,8.49,5.32,15.62,Yb,O,l,c);putz(5.32,15.62,-5.32,15.62,Yb,O,l,c);putz(-5.32,15.62,-5.32,8.49,Yb,O,l,c);putz(.1,8.48,5.32,8.48,Yb,O,l,c);putz(-5.32,8.48,-4.6,8.48,Yb,O,l,c);putz(-4.6,8.48,.1,8.48,Y+3.4,O,l,c)}
tor(2.55,8.5,Y);let Yi=y(h,-2.4,12);buehne(-2.4,12,Yi,1.75);voll(-4.6,-.3,15,15.35,Yi-.3,Yi+.95,[.3,.12,.06]);voll(-4.4,-.5,15.32,15.38,Yi+1.2,Yi+2.4,[.12,.2,.28]);for(let i=0;i<9;i++)box(-4.1+i*.42,15.3,Yi+1.85,.07,.5+.2*(i%3),.04,[.6,.6,.62]);lampe(-2.4,10.3,D-.32);lampe(-2.4,13.6,D-.32);reifen(-5.75,9.4,4);reifen(5.7,8.2,5);reifen(5.7,7.4,3)
tafel(g,[bild],[[[X(.1,8.28,Y+3.5),X(4.9,8.28,Y+3.5),X(4.9,8.28,Y+4.7),X(.1,8.28,Y+4.7)],[0,0,1,1]]]);lampe(2.5,8,Y+4.75,2,.2)}
else{Y=m.boden;tor(0,0,Y);reifen(-2.85,-.45,4);reifen(2.85,-.45,h.nr%2?5:3);voll(-2.42,2.42,-.16,.02,Y+3.52,Y+4.7,farbe);tafel(g,[bild],[[[X(-2.36,-.18,Y+3.56),X(2.36,-.18,Y+3.56),X(2.36,-.18,Y+4.66),X(-2.36,-.18,Y+4.66)],[0,0,1,1]]]);lampe(0,-.75,Y+4.75,2.2,.16);for(let q of [-1.6,1.6])voll(q-.03,q+.03,-.75,0,Y+4.7,Y+4.76,[.1,.1,.11])}}}}
return {hoefe,imHof,hausWeg,torHaus,fest,malen,bauen,mass,licht:v=>{if(abs(v-hell)>.01){hell=v;for(let m of schilder)m.color.setScalar(v)}}}}
