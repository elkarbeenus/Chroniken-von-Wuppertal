// Developer-Modus: Tafel mit F9 oder ^ (Taste links neben der 1), dazu ein Knopf im Pausenmenü.
// Ausgeschaltet hängt hier nur ein Tastenhorcher: tick und bild gibt es erst, wenn ein Schalter sie braucht.
import {auswertung,spitzen,leeren} from './messer.js'
import {beckenLinien} from './becken.js'
import * as W from './tal.js'
import * as STOFF from './stoffe.js'
const FACH='chroniken-dev',REITER=[['anzeigen','Anzeigen'],['grafik','Grafik'],['welt','Welt'],['spieler','Spieler'],['orte','Orte'],['auftraege','Aufträge'],['sichtbar','Sichtbar']]
const STIL=`#dev{position:fixed;z-index:60;top:0;right:0;bottom:0;width:min(470px,100vw);display:flex;flex-direction:column;background:#10131cf5;border-left:3px solid var(--y);color:#e9ecf5;font:16px/1.4 system-ui,Arial,sans-serif;text-shadow:none}#dev.fern{opacity:.82}
#dev header{display:flex;align-items:center;gap:10px;padding:12px 16px 8px}#dev h2{margin:0;flex:1;font:25px/1 Fat;color:var(--y)}#dev .hinweis{color:#a5aec4;font-size:14px;margin:4px 0}#dev .rand{padding:0 16px 8px}
#dev button{font:16px/1.2 Bar,Arial;padding:9px 12px;background:#222a3f;border:1px solid #46516f;border-radius:3px;color:#fff}#dev button:hover,#dev button[aria-pressed=true],#dev button[aria-selected=true]{background:var(--y);color:#111726;border-color:var(--y)}#dev :focus-visible{outline:2px solid #8fdcff;outline-offset:2px}
#dev nav{position:static;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:0 16px 12px;border-bottom:1px solid #333c55;text-align:center}#dev nav button{padding:8px 2px}
#dev main{flex:1;overflow:auto;padding:6px 16px 20px;scrollbar-width:thin;overscroll-behavior:contain}#dev h3{margin:18px 0 6px;font:19px/1.2 Bar,Arial;color:#8fdcff}
#dev .z{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;min-height:42px;padding:5px 0;border-bottom:1px solid #262d40}#dev .z small{grid-column:1/-1;color:#a5aec4;letter-spacing:0;font-size:14px}
#dev .z input[type=range]{grid-column:1/-1;width:100%;accent-color:var(--y);margin:2px 0 6px}#dev output{color:var(--y);font:17px Bar,Arial}
#dev .an{min-width:64px}#dev .an[aria-checked=true]{background:#2f8f63;border-color:#4fd391}#dev .an.anders{box-shadow:0 0 0 2px var(--y)}
#dev .kn{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}#dev .kn>button{flex:1 1 auto}#dev input:not([type=range]),#dev select{font:16px system-ui,Arial;background:#090b12;color:#fff;border:1px solid #46516f;border-radius:3px;padding:8px 10px;min-width:0;max-width:100%;user-select:text}
#dev .paar{display:flex;gap:6px;margin:6px 0}#dev .paar input,#dev .paar select{flex:1}#dev canvas{width:100%;height:110px;display:block;background:#090b12;margin:8px 0}
#dev dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 16px;margin:0}#dev dt{color:#a5aec4}#dev dd{margin:0;text-align:right;font:17px Bar,Arial;overflow-wrap:anywhere}
#dev .li{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:5px}#dev .li button{text-align:left;font-size:15px;padding:8px 9px;overflow-wrap:anywhere}#dev .ein{grid-template-columns:1fr}#dev .jetzt{border-color:var(--y)}
#dev footer{position:static;display:flex;gap:6px;padding:10px 16px;border-top:1px solid #333c55}#dev footer button{flex:1}
#devmarke{position:fixed;z-index:59;top:6px;left:50%;transform:translateX(-50%);font:14px Bar,Arial;background:#111726e0;color:var(--y);padding:3px 12px;border-radius:3px;pointer-events:none}
body.devohnehud #hud>*{visibility:hidden}`
const el=(n,o={},...k)=>{let e=document.createElement(n);for(let i in o)i==='text'?e.textContent=o[i]:i in e&&i!=='list'?e[i]=o[i]:e.setAttribute(i,o[i]);e.append(...k);return e}
const knopf=(t,f,o)=>el('button',{type:'button',text:t,onclick:f,...o})
const zahl=(n,k=0)=>(+n).toLocaleString('de-DE',{maximumFractionDigits:k,minimumFractionDigits:k})

export default G=>{
const {P,S,T,scene,renderer,camera,traffic,peds,enemies,trains}=G,{sin,cos,hypot,floor,max,min,round,PI}=Math,mod={},grafik=STOFF.grafik&&typeof STOFF.grafik==='object'?STOFF.grafik:null
let fach={};try{fach=JSON.parse(localStorage.getItem(FACH))||{}}catch{}
fach.werte??={};fach.zeichen??=[]
const sichern=()=>{try{localStorage.setItem(FACH,JSON.stringify(fach))}catch{}}

// ---------- Schalter: v = Wert, norm = so wie im normalen Spiel ----------
const F0={collide:G.F.collide,ray:G.F.ray},basis={},gesetzt={},DEF={},wert={}
const S_=(key,reiter,gruppe,name,norm,setze,o={})=>{DEF[key]={key,reiter,gruppe,name,norm,setze,...o};wert[key]=norm}
const fest=(k,v)=>v===null?(delete P[k],P[k]=100):Object.defineProperty(P,k,{get:()=>v,set(){},configurable:true,enumerable:true})
/** Hält Werte, die resize() sonst zurückstellt; f=1 stellt genau den Ausgangswert her */
function regeln(){
let v=G.W.view,f=wert.sicht/100;for(let k of ['near','mid','props','far']){if(v[k]!==gesetzt[k])basis[k]=v[k];v[k]=gesetzt[k]=f===1?basis[k]:round(basis[k]*f)}
if(renderer.getPixelRatio){let q=renderer.getPixelRatio();if(q!==gesetzt.px)basis.px=q;let n=wert.aufloesung===100?basis.px:basis.px*wert.aufloesung/100;gesetzt.px=n;if(n!==q){renderer.setPixelRatio(n);renderer.setSize(innerWidth,innerHeight,false)}}
let s=S.q>0&&wert.schatten;if(G.sun.castShadow!==s)G.sun.castShadow=s}
// Menge: Überzählige kommen in die Reserve, für mehr als 100 % werden neue gebaut
const reserve=new Map([[traffic,[]],[peds,[]]]),neu=new Map([[traffic,[]],[peds,[]]]),soll=new Map()
function menge(l,p,bau,fest_=()=>false){
let R=reserve.get(l),N=neu.get(l);if(p===100&&!R.length&&!N.length)return;let grund=soll.get(l)??l.length;soll.set(l,grund);let n=round(grund*p/100)
for(let i=l.length;i--&&l.length>n;)if(!fest_(l[i])){let a=l.splice(i,1)[0];a.live=false;a.model.visible=false;let k=N.indexOf(a);if(p<=100&&k>=0)N.splice(k,1),a.model.removeFromParent();else R.push(a)}
while(l.length<n){let a=R.pop();if(!a){a=bau();N.push(a)}a.live=false;a.fresh=true;l.push(a)}
if(p===100){for(let a of R)a.model.removeFromParent();R.length=N.length=0;soll.delete(l)}}
const draht=new Set();let drahtT=0
const drahtSuche=()=>scene.traverse(o=>{if(o.userData.becken)return;for(let m of [].concat(o.material||[]))if(!m.wireframe&&!m.userData.becken&&o.renderOrder!==-3&&!o.userData.dev){m.wireframe=true;draht.add(m)}})
S_('hud','anzeigen','Bildschirm','Spielanzeige zeigen',true,v=>document.body.classList.toggle('devohnehud',!v))
S_('aufloesung','grafik','Schärfe und Weite','Auflösung',100,regeln,{min:25,max:200,schritt:5,eh:' %'})
S_('sicht','grafik','Schärfe und Weite','Sichtweite',100,regeln,{min:25,max:200,schritt:5,eh:' %',text:'Neue Häuser laden beim Fahren nach.'})
S_('schatten','grafik','Teile des Bildes','Schatten',true,regeln)
S_('nebel','grafik','Teile des Bildes','Nebel und Dunst',true,()=>{})
S_('draht','grafik','Teile des Bildes','Drahtgitter',false,v=>{beckenLinien(v);if(v)drahtSuche();else{for(let m of draht)m.wireframe=false;draht.clear()}},{text:'Zeigt die Dreiecke. Kostet viel Leistung.'})
S_('zeitlauf','welt','Zeit','Tempo der Zeit',1,v=>G.zeitlauf=v,{wahl:[[0,'Pause'],[.1,'10 %'],[.25,'25 %'],[.5,'50 %'],[1,'Normal'],[2,'2×'],[4,'4×']]})
S_('zeitfest','welt','Himmel','Uhrzeit und Wetter festhalten',false,v=>halt=v?{...S.welt}:null,{text:'Sonst wechseln sie alle paar Minuten.'});let halt=null
S_('verkehr','welt','Leben in der Stadt','Autos',100,v=>menge(traffic,v,()=>Object.assign(G.car(0,0,0,G.colors[Math.random()*8|0]),{live:false,fresh:true,y:0}),c=>c===G.getaway||c===P.car),{min:0,max:200,schritt:10,eh:' %'})
S_('leute','welt','Leben in der Stadt','Passanten',100,v=>menge(peds,v,()=>Object.assign(G.passant(),{live:false,fresh:true,steht:Math.random()<.4,ko:0,flee:0})),{min:0,max:200,schritt:10,eh:' %'})
S_('friedlich','welt','Leben in der Stadt','Gegner greifen nicht an',false,()=>{})
S_('bahnfaehrt','welt','Schwebebahn','Züge fahren',true,v=>{if(v)for(let t of trains)if(t.dev){t.dev=false;t.wait=0}})
S_('bahnda','welt','Schwebebahn','Züge sichtbar',true,()=>{})
S_('unverwundbar','spieler','Körper','Unverwundbar',false,v=>fest('hp',v?100:null))
S_('ausdauer','spieler','Körper','Energie ohne Ende',false,v=>fest('en',v?100:null))
S_('waende','spieler','Körper','Durch Wände gehen und fahren',false,v=>{G.F.collide=v?()=>false:F0.collide;G.F.ray=v?()=>1:F0.ray})
S_('tempo','spieler','Körper','Eigenes Tempo',1,()=>{},{min:.5,max:8,schritt:.5,eh:'×',text:'Gilt zu Fuß, im Auto und im Flug.'})
S_('gesucht','spieler','Polizei','Polizei guckt nie hin',false,()=>{})
S_('kamera','spieler','Kamera','Freie Kamera',false,v=>{taste.clear();if(v){K.setFromVector3(camera.position);stand={x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch,heading:P.heading,look:P.look};uhr=performance.now()}else if(stand){Object.assign(P,{yaw:stand.yaw,pitch:stand.pitch,look:stand.look});stand=null}},{text:'WASD bewegen, Leertaste hoch, C runter, Umschalt schneller, Maus umsehen. Deine Figur bleibt stehen.'})
S_('kameratempo','spieler','Kamera','Tempo der freien Kamera',25,()=>{},{min:5,max:200,schritt:5,eh:' m/s'})
const K={x:0,y:0,z:0,setFromVector3(v){K.x=v.x;K.y=v.y;K.z=v.z}},taste=new Set();let stand=null,uhr=0
for(let [k,n,t] of [['haeuser','Umrisse der Häuser','Rot: feste Wände. Grün: Durchfahrten.'],['strassen','Fahrbahnen','Mitte und Ränder jeder Straße, Farbe nach Art. Kreuze: Knoten.'],['gehwege','Wege der Passanten',''],['tueren','Türen und Plätze','Gelb: Tür mit Blickrichtung. Hellblau: Platz eines Ortes.'],['trasse','Schwebebahn-Trasse','So viel Platz braucht der Zug auf beiden Seiten.']])S_('z_'+k,'sichtbar','Linien im Spiel',n,false,()=>linienNeu(),{text:t})
S_('durch','sichtbar','Linien im Spiel','Linien auch durch Wände zeigen',true,v=>{for(let l of linien.values())l.material.depthTest=!v})
S_('umkreis','sichtbar','Linien im Spiel','Umkreis',150,()=>linienNeu(),{min:50,max:400,schritt:25,eh:' m'})
if(grafik){let I=STOFF.grafikInfo||{},infoVon=k=>Array.isArray(I)?I.find(i=>i.key===k||i.id===k||i.name===k)||{}:typeof I[k]==='string'?{name:I[k]}:Array.isArray(I[k])?{name:I[k][0],text:typeof I[k][1]==='string'?I[k][1]:''}:I[k]||{}
for(let k of Object.keys(grafik)){let v=grafik[k],i=infoVon(k);if(!['boolean','number'].includes(typeof v))continue
S_('g_'+k,'grafik','Schalter der Grafik',i.titel||i.name||k,v,x=>{grafik[k]=x;STOFF.grafikNeu?.(k,x)},{von:()=>grafik[k],text:i.text||i.info||i.hilfe||'',...(typeof v==='number'?{min:i.min??0,max:i.max??max(1,v*2),schritt:i.schritt??i.step??.05,eh:i.eh||''}:{})})}}
const anders=k=>wert[k]!==DEF[k].norm,offeneSchalter=()=>Object.keys(DEF).filter(anders)

/** Schalter setzen. Alles Weitere (Haken, Marke, Speichern) folgt daraus. */
function setze(k,v,still){let d=DEF[k];if(!d)return;if(d.von&&!anders(k))d.norm=d.von();wert[k]=v;try{d.setze(v)}catch(e){console.error('Developer-Modus '+k,e)}
if(anders(k))fach.werte[k]=v;else delete fach.werte[k];haken();if(!still){sichern();zeige()}}
const LEER=['aufloesung','sicht','schatten','nebel','draht','zeitfest','friedlich','bahnfaehrt','bahnda','tempo','gesucht','kamera','z_haeuser','z_strassen','z_gehwege','z_tueren','z_trasse']
let marke=null
function haken(){let an=LEER.some(anders);an?mod.tick=tick:delete mod.tick;an||tafel?mod.bild=bild:delete mod.bild;anders('kamera')?mod.taste=k=>FREI.has(k)&&(taste.add(k),true):delete mod.taste
let n=offeneSchalter().length;if(n&&!tafel){marke??=document.body.appendChild(el('div',{id:'devmarke'}));marke.textContent=`Developer-Modus: ${n} Schalter verstellt, F9 öffnet`;marke.hidden=false}else if(marke)marke.hidden=true}
const FREI=new Set(['KeyW','KeyA','KeyS','KeyD','Space','KeyC','ShiftLeft','ShiftRight','KeyQ','KeyE','KeyF','KeyG','KeyT','KeyX','KeyR','KeyH','KeyV','Enter'])
addEventListener('keyup',e=>taste.delete(e.code));addEventListener('blur',()=>taste.clear())

// ---------- Haken im Spiel ----------
function tick(dt){
if(anders('aufloesung')||anders('sicht')||anders('schatten'))regeln()
if(halt&&(S.welt.zeit!==halt.zeit||S.welt.wetter!==halt.wetter))G.welt({zeit:halt.zeit,wetter:halt.wetter})
if(wert.friedlich)for(let e of enemies){e.next=max(e.next,5);e.aim=null;e.salvo=false}
if(!wert.bahnfaehrt)for(let t of trains){t.wait=max(t.wait,1);t.dev=true}
if(wert.gesucht&&P.heat){P.heat=0}
if(stand){let s=stand;P.look=9;P.vx=P.vz=0;G.keys.Mouse=0;if(P.mode==='foot'||P.mode==='air'){P.x=s.x;P.z=s.z;if(P.mode==='air'){P.y=s.y;P.vy=0}}else if(P.car)P.car.speed=0;if(!P.raum){G.mitte.x=K.x;G.mitte.z=K.z}}
else if(wert.tempo!==1&&P.mode!=='bahn'&&dt)schneller(dt)
if(OBEN.some(k=>wert[k])&&(P.raum?1:0)!==linienRaum||linienAn&&hypot(P.x-linienOrt.x,P.z-linienOrt.z)>wert.umkreis*.35)linienNeu()}
function schneller(dt){let o=P.mode==='car'?P.car:P,f=(wert.tempo-1)*dt,dx=P.vx*f,dz=P.vz*f,n=min(80,max(1,Math.ceil(hypot(dx,dz)/.5)));if(hypot(dx,dz)<1e-4)return
for(let i=0;i<n;i++){o.x+=dx/n;o.z+=dz/n;if(P.mode==='car'){if(G.F.collide(o,1.2,o.y))break;o.y=G.F.ground(o.x,o.z,o.y+1)}else{G.F.collide(P,P.mode==='air'?.8:.34,P.y);if(P.mode==='foot'){let g=G.F.floor(P.x,P.z,P.y+.5);if(P.grounded)P.y=g}}}
if(P.car){P.x=o.x;P.z=o.z;P.y=o.y}}
const VERLAUF=new Float32Array(240);let vi=0,letztes=0
function bild(){
let n=performance.now();if(tafel){VERLAUF[vi++%240]=min(250,n-letztes);letztes=n}
if(!wert.nebel)scene.fog.density=0
if(!wert.bahnda)for(let t of trains)t.g.visible=false
if(wert.draht&&n-drahtT>500){drahtT=n;drahtSuche()}
if(stand&&!G.movie&&!G.credits){let dt=min(.1,(n-uhr)/1000);uhr=n;let h=k=>taste.has(k)?1:0,p=null;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}
let ax=i=>{let v=p?.axes[i]||0;return Math.abs(v)>.16?v:0},v=wert.kameratempo*dt*(h('ShiftLeft')||h('ShiftRight')||p?.buttons[1]?.pressed?5:1),f=h('KeyW')-h('KeyS')-ax(1),s=h('KeyD')-h('KeyA')+ax(0),c=cos(P.pitch)
K.x+=(sin(P.yaw)*c*f+cos(P.yaw)*s)*v;K.z+=(-cos(P.yaw)*c*f+sin(P.yaw)*s)*v;K.y+=(h('Space')-h('KeyC')+(p?.buttons[7]?.value||0)-(p?.buttons[6]?.value||0)-sin(P.pitch)*f)*v
camera.position.set(K.x,K.y,K.z);camera.rotation.order='YXZ';camera.rotation.set(-P.pitch,-P.yaw,0)
if(!P.raum){let a=[P.x,P.y,P.z];P.x=K.x;P.y=K.y;P.z=K.z;G.lighting();[P.x,P.y,P.z]=a}}}

// ---------- Linien ----------
const OBEN=['z_haeuser','z_strassen','z_gehwege','z_tueren','z_trasse'],linien=new Map();let linienOrt={x:0,z:0},linienAn=false,linienRaum=0
function weg(k){let l=linien.get(k);if(l){scene.remove(l);l.geometry.dispose();l.material.dispose();linien.delete(k)}}
function linienNeu(){for(let k of OBEN)weg(k);linienAn=OBEN.some(k=>wert[k]);linienRaum=P.raum?1:0;if(!linienAn||P.raum)return;linienOrt={x:P.x,z:P.z}
for(let k of OBEN)if(wert[k]){let v=[],c=[],L=(a,b,f)=>{v.push(...a,...b);c.push(...f,...f)};BAU[k](L,P.x,P.z,wert.umkreis)
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
let l=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,fog:false,depthTest:!wert.durch,transparent:true}));l.frustumCulled=false;l.renderOrder=9;l.userData.dev=true;scene.add(l);linien.set(k,l)}}
const ROT=[1,.25,.3],GRUEN=[.3,1,.55],GELB=[1,.85,.2],BLAU=[.45,.85,1],ART=[[.7,.7,.75],[1,1,1],[1,.75,.3],[1,.45,.2],[.7,.95,.5],[.8,.6,1]]
const wege=(x,z,r)=>{let l=new Set();for(let a=-r;a<=r;a+=min(r,96))for(let b=-r;b<=r;b+=min(r,96))for(let q of W.roadsNear(x+a,z+b))l.add(q);return l}
const nahAn=(p,x,z,r)=>hypot(p[0]-x,p[1]-z)<r
function rand(L,q,x,z,r,o,f){for(let i=1;i<q.pts.length;i++){let a=q.pts[i-1],b=q.pts[i];if(!nahAn(a,x,z,r)&&!nahAn(b,x,z,r))continue;let l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*o,nz=(b[0]-a[0])/l*o,n=max(1,Math.ceil(l/12)),v=null
for(let k=0;k<=n;k++){let X=a[0]+(b[0]-a[0])*k/n,Z=a[1]+(b[1]-a[1])*k/n,p=[X+nx,W.level(q,X,Z)+.15,Z+nz];if(v)L(v,p,f);v=p}}}
const BAU={
z_haeuser(L,x,z,r){for(let b of W.haeuserNah(x,z,r)){if(hypot(b.cx-x,b.cz-z)>r+30)continue;let u=max(b.lo,-90),o=b.eave;b.p.forEach((p,i)=>{let q=b.p[(i+1)%b.p.length];L([p[0],u+.1,p[1]],[q[0],u+.1,q[1]],ROT);L([p[0],o,p[1]],[q[0],o,q[1]],ROT);L([p[0],u,p[1]],[p[0],o,p[1]],ROT)})
for(let g of b.gate||[]){let y=W.height(g.x,g.z),A=[g.x-g.ux*g.w,g.z-g.uz*g.w],B=[g.x+g.ux*g.w,g.z+g.uz*g.w];for(let p of [A,B])L([p[0],y,p[1]],[p[0],y+4.6,p[1]],GRUEN);L([A[0],y+4.6,A[1]],[B[0],y+4.6,B[1]],GRUEN)}}},
z_strassen(L,x,z,r){for(let q of wege(x,z,r)){let f=ART[q.kind]||ART[0];rand(L,q,x,z,r,0,f);if(q.kind<4&&q.kind)for(let s of [-1,1])rand(L,q,x,z,r,s*q.w/2,f.map(v=>v*.6));for(let i of [0,q.pts.length-1]){let p=q.pts[i];if(!nahAn(p,x,z,r))continue;let y=W.level(q,p[0],p[1])+.25;L([p[0]-1,y,p[1]-1],[p[0]+1,y,p[1]+1],ROT);L([p[0]-1,y,p[1]+1],[p[0]+1,y,p[1]-1],ROT)}}},
z_gehwege(L,x,z,r){for(let q of wege(x,z,r))if(q.kind<=2||q.kind===4)for(let s of [-1,1])rand(L,q,x,z,r,s*(q.kind?q.w/2+1.2:.4),GRUEN)},
z_tueren(L,x,z,r){let pfosten=(d,f,h)=>{let c=cos(d.angle||0),s=sin(d.angle||0),A=[d.x-c*.6,d.y,d.z-s*.6],B=[d.x+c*.6,d.y,d.z+s*.6],o=(p,y)=>[p[0],p[1]+y,p[2]],m=[d.x,d.y+.2,d.z];L(A,o(A,h),f);L(B,o(B,h),f);L(o(A,h),o(B,h),f);L(m,[d.x+s*2.5,d.y+.2,d.z-c*2.5],f);L([d.x,d.y,d.z],[d.x,d.y+18,d.z],f)}
let R=max(r,400);for(let id in G.RAEUME){let o=G.ORTE[G.RAEUME[id].ort];if(hypot(o[1]-x,o[2]-z)<R)pfosten(G.tuer(id),GELB,2.4)}for(let id in G.ORTE){let o=G.ORTE[id];if(hypot(o[1]-x,o[2]-z)<R)pfosten(G.stelle(id),BLAU,1.2)}
for(let b of W.haeuserNah(x,z,r))for(let d of [].concat(b.tueren||b.tuer||[]))if(d&&isFinite(d.x)&&isFinite(d.z))pfosten({angle:0,...d,y:d.y??W.height(d.x,d.z)},[1,1,1],2.1)},
z_trasse(L,x,z,r){let R=max(r,300),alt=null;for(let s=0;s<W.railLength;s+=4){let m=W.onRail(s);if(hypot(m.x-x,m.z-z)>R){alt=null;continue}let e=[[-3.3,-4.8],[3.3,-4.8],[3.3,.2],[-3.3,.2]].map(([o,y])=>{let p=W.onRail(s,o);return [p.x,p.y+y,p.z]});if(alt)e.forEach((p,i)=>L(alt[i],p,BLAU));if(s%16===0)e.forEach((p,i)=>L(p,e[(i+1)%4],BLAU));alt=e}
for(let t of W.stations){let p=W.onRail(t.s);if(hypot(p.x-x,p.z-z)<R)L([p.x,p.y-12,p.z],[p.x,p.y+25,p.z],GELB)}}}

// ---------- Eingriffe in den Spielstand ----------
/** Vor dem ersten Eingriff wird der Spielstand einmal weggelegt */
function eingriff(){if(fach.bild)return;G.save();fach.bild={um:new Date().toLocaleString('de-DE',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),stand:JSON.stringify(S)};sichern();fuss()}
const TYP={szene:'Szene',rede:'Gespräch',ende:'Schluss',wahl:'Entscheidung',kampf:'Kampf',halte:'Stellung halten',flucht:'Flucht',folge:'Verfolgung',rennen:'Rennen',spiel:'Minispiel',raum:'Raum betreten',raus:'Rausgehen',geh:'Weg',sammeln:'Sammeln',schalter:'Schalter',chillen:'Chillen',warte:'Warten',klau:'Auto holen',jagd:'Verfolgungsjagd',abgeben:'Werkstatt',tanken:'Tanken'}
const tu=f=>()=>{eingriff();try{f()}catch(e){console.error('Developer-Modus',e);G.say('Das ging gerade nicht: '+e.message,3)}G.save();zeige(true)}
function filmStopp(){let m=G.movie;if(!m)return;m.done=()=>{};m.wahl=null;m.t=9;G.next(true)}
function hin(o){filmStopp();P.heat=0;setze('kamera',false,true);G.land(o);G.mitte.x=P.x;G.mitte.z=P.z;G.klar();if(linienAn)linienNeu()}
const zuOrt=id=>hin({...G.stelle(id)}),zuRaum=id=>{let t=G.tuer(id);hin({x:t.x,z:t.z,y:t.y,angle:t.angle});G.enter(id,t)},zuHalt=s=>{let p=W.onRail(s.s);hin(W.safe(p.x,p.z)||p)}
function zuPunkt(x,z,genau){x=min(W.MINX+W.WX-60,max(W.MINX+60,+x));z=min(W.MINZ+W.WZ-60,max(W.MINZ+60,+z));if(!isFinite(x)||!isFinite(z))return;hin(genau?{x,z,y:W.floor(x,z,1e4),angle:P.yaw}:W.safe(x,z)||{x,z})}
/** Auftrag ab einem Schritt spielen; der letzte Schritt schließt ihn ab */
function springe(id,n=0){filmStopp();let q=G.Q.quests.find(q=>q.id===id);if(!q)return;if(!n){G.Q.starte(id);return}S.lauf={id,i:n};G.Q.los()}
const abschliessen=id=>springe(id,G.Q.quests.find(q=>q.id===id).schritte.length-1)
function wiederher(){if(!fach.bild)return;let t=fach.bild.stand;fach.bild=null;fach.werte={};fach.an=false;sichern();localStorage.setItem(G.KEY,t);location.reload()}
function zurueck(){for(let k of offeneSchalter())setze(k,DEF[k].norm,true);fach.werte={};sichern();zeige(true)}

// ---------- Tafel ----------
let tafel=null,haupt=null,frisch=[],lauf=0,suche='',frage='',gewaehlt=null
const zeile=(n,x,t,...k)=>el('div',{className:'z'},el('span',{text:n}),x,...k,...(t?[el('small',{text:t})]:[]))
function schalter(d){let b
if(d.wahl){let r=el('div',{className:'kn'});for(let [v,t] of d.wahl)r.append(knopf(t,()=>setze(d.key,v)));frisch.push(()=>[...r.children].forEach((e,i)=>e.setAttribute('aria-pressed',d.wahl[i][0]===wert[d.key])));return el('div',{},el('div',{text:d.name}),r)}
if(typeof d.norm==='number'){let o=el('output'),i=el('input',{type:'range',min:d.min,max:d.max,step:d.schritt});i.setAttribute('aria-label',d.name);i.oninput=()=>{o.textContent=zahl(i.value,d.schritt%1?2:0)+d.eh};i.onchange=()=>setze(d.key,+i.value)
frisch.push(()=>{if(document.activeElement!==i||+i.value===wert[d.key]){i.value=d.von?d.von():wert[d.key];i.oninput()}});return zeile(d.name,o,d.text,i)}
b=knopf('',()=>setze(d.key,!(d.von?d.von():wert[d.key])),{className:'an',role:'switch'});b.setAttribute('aria-label',d.name);frisch.push(()=>{let v=d.von?d.von():wert[d.key];b.setAttribute('aria-checked',v);b.classList.toggle('anders',anders(d.key));if(b.textContent!==(v?'An':'Aus'))b.textContent=v?'An':'Aus'});return zeile(d.name,b,d.text)}
function alleSchalter(r,nur){let g='';for(let d of Object.values(DEF))if(d.reiter===r&&(!nur||nur===d.gruppe)){if(d.gruppe!==g)haupt.append(el('h3',{text:g=d.gruppe}));haupt.append(schalter(d))}}
const knoepfe=(...k)=>el('div',{className:'kn'},...k)
/** Knopfreihe für einen Zustand des Spiels, kein Schalter: der aktuelle Wert ist markiert */
function auswahl(l,ist,tun){let r=knoepfe(...l.map(([v,t])=>knopf(t,()=>tun(v))));frisch.push(()=>[...r.children].forEach((e,i)=>e.setAttribute('aria-pressed',l[i][0]===ist())));return r}
const werte=l=>{let d=el('dl');for(let [n,f] of l){let e=el('dd');d.append(el('dt',{text:n}),e);frisch.push(()=>{let t='–';try{t=String(f())}catch{}if(e.textContent!==t)e.textContent=t})}return d}
const strasse=()=>{if(P.raum)return G.RAEUME[P.raum.id].name;let r=W.roadAt(P.x,P.z,0);return r?`${r.r.name||'ohne Namen'}, ${zahl(r.r.w,1)} m breit, ${zahl(max(0,r.d),1)} m entfernt`:'keine in der Nähe'}
const ortText=()=>`${round(P.x)} / ${round(P.z)}`
// Rechenzeit je Abschnitt und die letzten Ruckler, gemessen in messer.js
function abschnitte(){let a=[],um=0,A=()=>{if(performance.now()-um>450){um=performance.now();a=auswertung()}return a},f=v=>zahl(v,1),namen=auswertung().map(z=>z.name)
haupt.append(el('h3',{text:'Woran der Prozessor rechnet'}),el('p',{className:'hinweis',text:'Millisekunden in den letzten 300 Bildern: Schnitt / langsamste 1 % / Höchstwert. Zeilen mit Punkt sind Teile einer größeren.'}),werte(namen.map(n=>[n,()=>{let z=A().find(z=>z.name===n);return f(z.mittel)+' / '+f(z.p99)+' / '+f(z.max)}])),
el('h3',{text:'Letzte Ruckler'}),el('p',{className:'hinweis',text:'Bilder über 20 ms und was darin am längsten gerechnet hat. Steht da wenig, hat die Grafikkarte oder der Browser gebremst.'}),werte([1,2,3,4,5].map(i=>['vor '+i,()=>{let s=spitzen.at(-i);return s?f(s.dauer)+' ms: '+(Object.entries(s.teile).filter(([k])=>k!=='Rechenzeit gesamt').sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>k+' '+f(v)).join(', ')||'nichts Eigenes'):'–'}])),knoepfe(knopf('Messung leeren',()=>leeren())))}
const SEITE={
anzeigen(){
let c=el('canvas',{width:876,height:220}),x=c.getContext('2d');haupt.append(el('h3',{text:'Bilder pro Sekunde'}),c)
frisch.push(()=>{x.fillStyle='#090b12';x.fillRect(0,0,876,220);x.font='22px Arial';for(let [ms,t] of [[16.67,'60'],[33.3,'30']]){let y=220-ms*4.4;x.fillStyle='#46516f';x.fillRect(0,y,876,2);x.fillStyle='#a5aec4';x.fillText(t,4,y-6)}for(let i=0;i<240;i++){let v=VERLAUF[(vi+i)%240];if(!v)continue;x.fillStyle=v<17.7?'#4fd391':v<34?'#ffdc39':'#ff5a6a';let h=min(216,v*4.4);x.fillRect(36+i*3.5,220-h,3,h)}})
let zeiten=()=>[...VERLAUF].filter(v=>v>0&&v<250),schnitt=()=>{let z=zeiten();return z.reduce((a,b)=>a+b,0)/(z.length||1)},I=()=>renderer.info||{}
haupt.append(werte([['Bilder pro Sekunde',()=>zahl(1000/schnitt())],['Zeit je Bild',()=>zahl(schnitt(),1)+' ms'],['Langsamste Bilder (1 %)',()=>{let z=zeiten().sort((a,b)=>b-a);return zahl(z[floor(z.length/100)]||0,1)+' ms'}],['Auflösung',()=>renderer.domElement.width+' × '+renderer.domElement.height]]),el('h3',{text:'Arbeit für die Grafikkarte'}),
werte([['Zeichenaufrufe',()=>zahl(I().render.calls)],['Dreiecke',()=>zahl(I().render.triangles)],['Formen im Speicher',()=>zahl(I().memory.geometries)],['Texturen im Speicher',()=>zahl(I().memory.textures)],['Shader',()=>zahl(I().programs.length)],['Arbeitsspeicher',()=>zahl(performance.memory.usedJSHeapSize/1048576)+' MB'],['Geladene Kacheln',()=>zahl(W.stats().aktiv)]]),el('h3',{text:'Wo du bist'}),
werte([['Ort x / z',ortText],['Höhe',()=>zahl(P.y,1)+' m, über Boden '+zahl(P.y-G.F.height(P.x,P.z),1)+' m'],['Blickrichtung',()=>zahl(((P.yaw*180/PI)%360+360)%360)+'°'],['Tempo',()=>zahl(hypot(P.vx,P.vz)*3.6*wert.tempo)+' km/h'],['Kachel',()=>`${floor((P.x-W.MINX)/W.SIZE)} / ${floor((P.z-W.MINZ)/W.SIZE)}`],['Straße',strasse],['Haus an dieser Stelle',()=>W.houseAt(P.x,P.z)?'ja, Nummer '+W.houseAt(P.x,P.z).id:'nein'],['Autos, Passanten',()=>`${traffic.filter(c=>c.live).length} / ${peds.filter(c=>c.live).length}`]]),
knoepfe(knopf('Ort kopieren',e=>{navigator.clipboard?.writeText(ortText()+' · '+strasse()).then(()=>G.say('Ort kopiert.',1.5),()=>{})})));alleSchalter('anzeigen');abschnitte()},
grafik(){haupt.append(el('h3',{text:'Stufe'}),auswahl([[0,'Eco'],[1,'Hoch'],[2,'Ultra HD']],()=>S.q,v=>{S.q=v;G.save();G.resize();regeln();zeige()}));alleSchalter('grafik');if(!grafik||!Object.keys(DEF).some(k=>k.startsWith('g_')))haupt.append(el('h3',{text:'Schalter der Grafik'}),el('p',{className:'hinweis',text:'Diese Fassung der Grafik bietet noch keine einzelnen Schalter an.'}))},
welt(){let W1=o=>tu(()=>{if(halt)Object.assign(halt,o);G.welt(o)})
alleSchalter('welt','Zeit');haupt.append(knoepfe(knopf('Ein Bild weiter',()=>{if(wert.zeitlauf)setze('zeitlauf',0);G.zeichne(1/60)})),el('h3',{text:'Uhrzeit'}),auswahl([['tag','Tag'],['abend','Abend'],['nacht','Nacht']],()=>S.welt.zeit,v=>W1({zeit:v})()),el('h3',{text:'Wetter'}),auswahl([['klar','Klar'],['regen','Regen'],['schnee','Schnee'],['nebel','Nebel']],()=>S.welt.wetter,v=>W1({wetter:v})()),el('h3',{text:'Strom in der Stadt'}),auswahl([[true,'An'],[false,'Ausfall']],()=>!!S.welt.strom,v=>W1({strom:v})()))
alleSchalter('welt','Himmel');alleSchalter('welt','Leben in der Stadt')
haupt.append(knoepfe(knopf('Schläger holen',tu(()=>{for(let i=0;i<3;i++)G.foe({mensch:true,name:'Schläger',x:P.x+4+i,z:P.z+6,y:P.y})})),knopf('Alle Gegner besiegen',tu(()=>{for(let e of [...enemies])for(let i=0;i<99&&e.live;i++)globalThis.WESTEND_TREFFER(e)}))));alleSchalter('welt','Schwebebahn')},
spieler(){alleSchalter('spieler','Körper');haupt.append(knoepfe(knopf('Gesund machen',()=>{P.hp=P.en=100})),el('h3',{text:'Geld'}),werte([['Du hast',()=>zahl(S.cash)+' €']]))
let g=el('input',{type:'number',value:S.cash,min:0});g.setAttribute('aria-label','Geld');haupt.append(knoepfe(...[100,1000,10000].map(n=>knopf('+'+zahl(n)+' €',tu(()=>S.cash+=n)))),el('div',{className:'paar'},g,knopf('Setzen',tu(()=>S.cash=max(0,round(+g.value)||0)))),el('h3',{text:'Fluganzug und Auto'}),auswahl([[true,'Anzug da'],[false,'Kein Anzug']],()=>!!S.flags.anzug,v=>tu(()=>{if(v){S.flags.anzug=true;S.anzugAus=false}else{if(P.mode==='air')G.land(W.safe(P.x,P.z));delete S.flags.anzug}})()),knoepfe(knopf('Auto herbei',()=>G.rufAuto()),knopf('Einsteigen',()=>{if(P.raum)return G.say('Erst raus aus dem Raum.',2);if(P.mode==='car')return;G.rufAuto(true);if(G.getaway.live)G.einsteigen(G.getaway)}),knopf('Abheben',tu(()=>{S.flags.anzug=true;S.anzugAus=false;if(P.mode!=='air')G.lift()}))),el('h3',{text:'Polizei'}),auswahl([[0,'Ruhig'],[1,'Will reden'],[2,'Rennt'],[4,'Beleidigt']],()=>P.heat,n=>{if(!n)G.polizei?.frei();P.heat=n;zeige()}));alleSchalter('spieler','Polizei');alleSchalter('spieler','Kamera')},
orte(){let l=el('div'),i=el('input',{type:'search',value:suche,placeholder:'Ort suchen'}),x=el('input',{placeholder:'x',inputMode:'numeric'}),z=el('input',{placeholder:'z',inputMode:'numeric'})
i.setAttribute('aria-label','Ort suchen');x.setAttribute('aria-label','x');z.setAttribute('aria-label','z')
let liste=()=>{let f=t=>t.toLowerCase().includes(suche.toLowerCase());l.replaceChildren();for(let [n,k] of [['Orte',Object.entries(G.ORTE).map(([id,o])=>[o[0],()=>zuOrt(id)])],['Räume',Object.entries(G.RAEUME).map(([id,o])=>[o.name,()=>zuRaum(id)])],['Haltestellen der Schwebebahn',W.stations.map(s=>[s.name,()=>zuHalt(s)])],['Kronen',G.crownsAt.map(c=>[c.name,()=>zuPunkt(c.x,c.z)])]]){k=k.filter(a=>f(a[0]));if(k.length)l.append(el('h3',{text:n}),el('div',{className:'li'},...k.map(([t,g])=>knopf(t,tu(g)))))}if(!l.children.length)l.append(el('p',{className:'hinweis',text:'Nichts gefunden.'}))}
i.oninput=()=>{suche=i.value;liste()}
haupt.append(el('div',{className:'paar'},i),el('h3',{text:'Koordinaten'}),werte([['Du bist bei',ortText]]),el('div',{className:'paar'},x,z,knopf('Hin',tu(()=>{if(x.value.trim()&&z.value.trim())zuPunkt(x.value.replace(',','.'),z.value.replace(',','.'),true)}))),el('h3',{text:'Lesezeichen'}),el('div',{className:'li ein'},...fach.zeichen.map((m,n)=>el('div',{className:'paar'},knopf(m.name,tu(()=>hin({x:m.x,z:m.z,y:m.y,angle:m.angle})),{style:'flex:1'}),knopf('Löschen',()=>{fach.zeichen.splice(n,1);sichern();zeige(true)})))),knoepfe(knopf('Diese Stelle merken',()=>{if(P.raum)return G.say('Lesezeichen gehen nur draußen.',2);let r=W.roadAt(P.x,P.z,0,true);fach.zeichen.push({name:(r?.r.name||'Stelle')+' ('+ortText()+')',x:P.x,y:P.y,z:P.z,angle:P.yaw});sichern();zeige(true)})),l);liste()},
auftraege(){let Q=G.Q,s=el('select');s.setAttribute('aria-label','Auftrag');for(let q of Q.quests)s.append(el('option',{value:q.id,text:`${S.fertig.includes(q.id)?'✓ ':''}${q.haupt?q.nr:'Neben '+parseInt(q.id.slice(1))}  ${q.titel}`}))
gewaehlt??=Q.stand?.id||Q.offen()[0]?.id||Q.quests[0].id;s.value=gewaehlt;s.onchange=()=>{gewaehlt=s.value;zeige(true)}
let q=Q.quests.find(q=>q.id===gewaehlt);haupt.append(el('h3',{text:'Läuft gerade'}),werte([['Auftrag',()=>Q.stand?Q.titel():'keiner'],['Schritt',()=>Q.stand?`${Q.stand.i+1} (${TYP[Q.stand.typ]||Q.stand.typ})`:'–'],['Aufgabe',()=>Q.text()]]),knoepfe(knopf('Schritt neu',tu(()=>{filmStopp();Q.stand&&Q.neustart()})),knopf('Schritt überspringen',tu(()=>{let a=Q.stand;if(a)springe(a.id,min(a.i+1,Q.quests.find(q=>q.id===a.id).schritte.length-1))})),knopf('Szene überspringen',()=>G.next(true))),
el('h3',{text:'Auftrag wählen'}),el('div',{className:'paar'},s),knoepfe(knopf('Starten',tu(()=>springe(q.id))),knopf('Abschließen',tu(()=>abschliessen(q.id))),S.fertig.includes(q.id)?knopf('Als offen eintragen',tu(()=>S.fertig=S.fertig.filter(f=>f!==q.id))):knopf('Nur als fertig eintragen',tu(()=>S.fertig.push(q.id)))),
el('h3',{text:'Zu einem Schritt springen'}),el('div',{className:'li ein'},...q.schritte.map((a,n)=>{let b=knopf(`${n+1}. ${TYP[a.typ]||a.typ}${a.ort||a.raum?', '+(G.ORTE[a.ort]?.[0]||G.RAEUME[a.raum]?.name||''):''}${a.text||a.titel?': '+(a.text||a.titel):''}`,tu(()=>springe(q.id,n)));frisch.push(()=>b.classList.toggle('jetzt',Q.stand?.id===q.id&&Q.stand.i===n));return b})))
let F=new Map();for(let k in S.flags)F.set(k,new Set([S.flags[k]]));let such=o=>{if(!o||typeof o!=='object')return;for(let [k,v] of Object.entries(o.setze||{}))(F.has(k)?F.get(k):F.set(k,new Set).get(k)).add(v);for(let k in o)if(k!=='setze')such(o[k])};for(let q of Q.quests)such(q.schritte)
haupt.append(el('h3',{text:'Merker der Geschichte'}),el('p',{className:'hinweis',text:'Was sich die Geschichte über deine Entscheidungen merkt.'}));for(let [k,v] of [...F].sort((a,b)=>a[0]<b[0]?-1:1)){if([...v].every(x=>typeof x==='boolean'))v.add(true).add(false);let l=[undefined,...v],e=el('select');e.setAttribute('aria-label',k);l.forEach((x,i)=>e.append(el('option',{value:i,text:x===undefined?'nicht gesetzt':x===true?'ja':x===false?'nein':String(x)})));e.value=max(0,l.indexOf(S.flags[k]));e.onchange=tu(()=>{let x=l[e.value];x===undefined?delete S.flags[k]:S.flags[k]=x});haupt.append(zeile(k,e))}},
sichtbar(){haupt.append(el('p',{className:'hinweis',text:'Farbige Linien rund um dich. Sie wandern mit.'}));alleSchalter('sichtbar')}}
function zeige(alles){if(!tafel)return;if(alles){let y=haupt.scrollTop,r=fach.reiter in SEITE?fach.reiter:'anzeigen';haupt.replaceChildren();frisch=[];SEITE[r]();haupt.scrollTop=y;for(let b of tafel.querySelectorAll('nav button'))b.setAttribute('aria-selected',b.dataset.r===r);fuss()}
for(let f of frisch)f();tafel.classList.toggle('fern',!!document.pointerLockElement)}
function fuss(){if(!tafel)return;let f=tafel.lastChild,b=fach.bild;f.replaceChildren(knopf('Alle Schalter zurück',zurueck));if(b){let k=knopf(frage==='her'?'Wirklich? Lädt neu':'Spielstand von vorher',()=>{if(frage==='her')wiederher();else{frage='her';fuss();setTimeout(()=>{frage='';fuss()},4000)}});k.title='Stand vom '+b.um;f.append(k,knopf('Jetzigen behalten',()=>{fach.bild=null;sichern();fuss()}))}
tafel.querySelector('.rand').textContent=b?`Dein Spielstand vom ${b.um} ist gesichert.`:'Vor dem ersten Eingriff wird dein Spielstand gesichert.'}
function reiter(r){fach.reiter=r;sichern();haupt.scrollTop=0;zeige(true)}
function oeffne(){if(tafel)return
if(!document.getElementById('devstil'))document.head.append(el('style',{id:'devstil',text:STIL}))
haupt=el('main');tafel=el('div',{id:'dev',role:'dialog'},el('header',{},el('h2',{text:'Developer-Modus'}),knopf('Schließen',schliesse)),el('p',{className:'hinweis rand'}),el('nav',{role:'tablist'},...REITER.map(([r,t])=>{let b=knopf(t,()=>reiter(r),{role:'tab'});b.dataset.r=r;return b})),haupt,el('footer'));tafel.setAttribute('aria-label','Developer-Modus')
tafel.addEventListener('keydown',tasten);for(let n of ['mousedown','wheel','contextmenu'])tafel.addEventListener(n,e=>e.stopPropagation(),{passive:true})
document.body.append(tafel);G.mausFrei=true;document.exitPointerLock?.();letztes=performance.now();VERLAUF.fill(0);haken();zeige(true);tafel.querySelector('nav [aria-selected=true]')?.focus({preventScroll:true});lauf=setInterval(()=>{if(!document.hidden)zeige()},250)}
function schliesse(){if(!tafel)return;clearInterval(lauf);tafel.remove();tafel=haupt=null;frisch=[];G.mausFrei=false;haken();if(!G.paused&&!G.movie&&!G.spielt&&!G.credits&&!globalThis.WESTEND_AUTO)try{document.getElementById('screen').requestPointerLock()?.catch?.(()=>{})}catch{}}
/** Tasten in der Tafel: Pfeile wandern, Rest geht ans Spiel, außer beim Tippen */
function tasten(e){let a=document.activeElement,tippt=/^(INPUT|SELECT)$/.test(a?.tagName),c=e.code
if(c==='Escape'){e.stopPropagation();e.preventDefault();schliesse();return}
if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(c)&&!(a.tagName==='SELECT'||a.tagName==='INPUT'&&(a.type==='number'||['ArrowLeft','ArrowRight'].includes(c)))){e.preventDefault();e.stopPropagation();let l=[...tafel.querySelectorAll('button,input,select')],i=l.indexOf(a),n=l[(i+(c==='ArrowDown'||c==='ArrowRight'?1:-1)+l.length)%l.length];n?.focus();n?.scrollIntoView({block:'nearest'});return}
if(tippt||['Tab','Enter','Space','NumpadEnter'].includes(c))e.stopPropagation()}
addEventListener('keydown',e=>{if(e.code!=='F9'&&e.code!=='Backquote'||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;if(!document.getElementById('load').hidden)return;e.preventDefault();e.stopImmediatePropagation();if(!tafel)oeffne();else if(document.pointerLockElement)document.exitPointerLock();else schliesse()},true)
mod.menue=e=>{e.append(el('div',{className:'knopf'},knopf('Developer-Modus · F9',()=>{G.mausFrei=true;G.pause(false);oeffne()},{style:'grid-column:span 2'})))}

// Zuletzt verstellte Schalter wieder herstellen, sobald das Spiel steht. Kamera, Zeitlauf und Drahtgitter nie.
if(!globalThis.WESTEND_AUTO&&Object.keys(fach.werte).length){let w=fach.werte;fach.werte={};let warte=setInterval(()=>{if(!document.getElementById('load').hidden)return;clearInterval(warte);if(document.head&&!document.getElementById('devstil'))document.head.append(el('style',{id:'devstil',text:STIL}));for(let k in w)if(DEF[k]&&!['kamera','zeitlauf','draht'].includes(k)&&typeof w[k]===typeof DEF[k].norm)setze(k,w[k],true);sichern()},300)}
G.dev={DEF,wert,setze,zurueck,oeffne,schliesse,reiter,zuOrt,zuRaum,zuHalt,zuPunkt,springe,abschliessen,filmStopp,mod,REITER,get tafel(){return tafel},get fach(){return fach}}
return mod}
