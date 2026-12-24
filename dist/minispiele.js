// WUPPERTAL LEBT – 16 Minispiele. Eigenes Overlay (DOM+Canvas), eigene Eingabe, räumt alles selbst wieder weg.
// spiele(name,{titel,schwer,wer}) -> Promise<{ok,punkte}>. Escape = aufgeben. WESTEND_AUTO = sofort gewonnen.
let K={};import('./klang.js').then(m=>K=m).catch(()=>{})
const ton=(...a)=>{try{K.tone?.(...a)}catch{}},krach=(...a)=>{try{K.burst?.(...a)}catch{}}
const{sin,cos,abs,min,max,PI,floor,hypot,round,atan2}=Math,TAU=PI*2
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a))
const zz=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),zi=n=>floor(Math.random()*n),aus=a=>a[zi(a.length)]
const misch=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=zi(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const reihe=(n,f)=>Array.from({length:n},(_,i)=>f(i)),euro=n=>n.toFixed(2).replace('.',',')+' €'
const GELB='#ffdc39',ROT='#ff5b5e',MINT='#5fe3d0',GRUEN='#71f0a2',BLAU='#99edff',NACHT='#171824',TIEF='#0e101b',GRAU='#8b91a8'
const NAMEN={lakuee:'El Laküe',seb:'Seb',lakruemeli:'Lakrümeli',ziege:'Ziege',kraehe:'Lord Super Krähe',ayhmed:'Ayhmed',mike:'Mike',erna:'Oma Erna',mira:'Mira',platz1:'Jojo',platz2:'Nuri',platz3:'Piet',platz4:'Toni',sani:'Sani',polizist:'Brandt',torben:'Torben',kralle:'Kralle',stahl:'Dr. Stahl'}

// hilfe = kurze Erklärung, tasten = [Tastatur/Maus, Controller, Wirkung]
export const SPIELE={
schrauben:{titel:'Nach fest kommt ab',wer:'lakruemeli',hilfe:'Halten zieht die Mutter an, im grünen Bereich loslassen. Rutscht der Schlüssel, sofort in Pfeilrichtung gegenhalten!',tasten:[['Leertaste / Maustaste halten','A halten','anziehen'],['A / D oder Maus rucken','Stick','gegenhalten']],gut:['Sitzt. Das Rad überlebt uns alle.','So zieht man an, Bruder!'],schlecht:['Nach fest kommt ab. Kennst du doch.','Die Mutter wohnt jetzt im Gully.']},
pcbau:{titel:'Kiste peitschen',wer:'seb',hilfe:'Teile drehen, bis die gelbe Kerbe zur Kerbe im Steckplatz passt, dann einsetzen. Falsch reingedrückt kostet Zeit und Pins!',tasten:[['Maus / WASD','Stick','bewegen'],['Rechtsklick / R','X','drehen'],['Klick / Leertaste','A','einsetzen']],gut:['Bootet beim ersten Mal! Ich heul gleich.','Kabelmanagement egal. Rennt!'],schlecht:['Digga, das war der Pin für alles.','Riecht nach RMA.']},
loeten:{titel:'Ruhige Hand',wer:'seb',hilfe:'Am blinkenden Punkt halten und die Bahn langsam nachfahren. Stehen bleiben verbrennt sie, daneben auch. Bei Lachflash kurz absetzen!',tasten:[['Halten','A halten','löten'],['Maus / WASD','Stick','führen']],gut:['Schöner als vom Werk.','Chirurg, sag ich doch!'],schlecht:['Das ist jetzt moderne Kunst.','Brennt da was? Ja. Da brennt was.']},
sicherung:{titel:'Sicherungskasten',wer:'erna',hilfe:'Merk dir, welche Schalter leuchten, und leg genau die um. Stehen Zahlen dran, zählt die Reihenfolge!',tasten:[['Maus / WASD','Stick / Kreuz','auswählen'],['Klick / Leertaste','A','umlegen']],gut:['Licht! Junge, du kriegst ein Stück Kuchen.','Mein Fernseher geht wieder!'],schlecht:['Kind, jetzt ist es ja noch dunkler.','Früher hatten wir Kerzen. Hol mal.']},
kabel:{titel:'Kabelsalat',wer:'seb',hilfe:'Dreh die Kabelstücke, bis der Strom vom Stecker links alle Lampen rechts erreicht. Vorsicht: Maus Günther dreht heimlich mit.',tasten:[['Maus / WASD','Stick / Kreuz','auswählen'],['Klick / Leertaste','A','drehen'],['Rechtsklick / R','X','zurückdrehen']],gut:['Alle Lampen an! Wuppertal lebt!','Kein Salat mehr, das ist Sushi.'],schlecht:['Das Kabel führt jetzt in sich selbst.','Günther 1, wir 0.']},
hacken:{titel:'TALWERK-Terminal',wer:'seb',hilfe:'Welche Zahl fehlt in der Reihe? Stopp die Walze genau auf ihr. Jeder Fehler hilft der Rückverfolgung.',tasten:[['Klick / Leertaste','A','Walze stoppen']],gut:['Wir sind drin. Das Passwort war "passwort".','Kopfrechnen: sehr gut. Legalität: geht so.'],schlecht:['Die wissen, dass wir hier sitzen. Licht aus!','Mathe, fünf. Setzen.']},
zocken:{titel:'Krähe gegen Tauben',wer:'kraehe',hilfe:'Flieg, halt drauf, weich den Krümeln aus. Pommes geben Dreifachschuss. Am Ende wartet die Obertaube!',tasten:[['Maus / WASD','Stick','fliegen'],['Halten','A halten','Körner feuern']],gut:['Der Lord hat gesprochen: Highscore.','Kniet nieder, ihr Tauben!'],schlecht:['Das Pad war klebrig! Der Lord fordert Revanche.','Lag. Eindeutig Lag.']},
kochen:{titel:'Pfannenalarm',wer:'erna',hilfe:'Leuchtet der Ring grün: erst wenden, dann servieren. Zu früh ist roh, zu spät ist Kohle. Alle Pfannen im Blick behalten!',tasten:[['Klick / 1 bis 4','Kreuz + A','Pfanne wenden, servieren'],['WASD + Leertaste','','geht auch']],gut:['Reibekuchen wie bei mir, Kind!','Alle satt. Das ist das Wichtigste.'],schlecht:['Wir bestellen Pizza.','Der Rauchmelder klatscht Beifall.']},
giessen:{titel:'Pflanzenflüsterer',wer:'ziege',hilfe:'Halt den Wasserstand jeder Pflanze im grünen Feld, nicht drunter und nicht drüber. Schnecken mit einem Schwall wegspülen!',tasten:[['Maus / A und D','Stick','Kanne bewegen'],['Halten','A halten','gießen']],gut:['Hörst du das? Die schnurren.','Du hast grüne Daumen, Bruder. Beide.'],schlecht:['Pflanzen vergeben. Irgendwann.','Das war ein Aquarium, Digga.']},
einkaufen:{titel:'Einkaufszettel',wer:'lakruemeli',hilfe:'Hol alles vom Zettel, nimm die billigen gelben Schilder. Will Lakrümeli dir Technikkram reinlegen: anklicken und Nein sagen!',tasten:[['Klick / WASD + Leertaste','Kreuz + A','greifen'],['Rechtsklick / R','X','Letztes zurücklegen']],gut:['Und noch Geld für ein Eis übrig!','Kassenbon wie gemalt.'],schlecht:['Karte abgelehnt. Alle gucken.','Wir haben 14 Seifen und kein Brot.']},
boxen:{titel:'Drei Schritte, ein Haken',wer:'mike',hilfe:'Weich in Pfeilrichtung aus, wenn er ausholt. Danach ist er offen: draufhauen! Wer wild auf die Deckung schlägt, verliert Puste.',tasten:[['A / D / S oder Maus wischen','Stick','links, rechts, ducken'],['Klick / Leertaste','A','kontern']],gut:['HAHAHA! So macht man das, Kleiner!','Sauber geboxt. Ich bin stolz auf dich.'],schlecht:['Aufstehen, Wasser, weiter. Wie immer.','Deckung hoch, hab ich gesagt. Komm her.']},
chillen:{titel:'Einmal durchatmen',wer:'ziege',hilfe:'Halten, solange der Ring wächst. Loslassen, wenn er schrumpft. Mehr musst du gerade nicht.',tasten:[['Halten','A halten','einatmen'],['Loslassen','loslassen','ausatmen']],gut:['Merkste? Das Tal atmet mit.','Genau dafür ist Feierabend da.'],schlecht:['Du atmest wie ein Moped, Bruder.','Zu viel Kopf. Noch mal, in Ruhe.']},
funk:{titel:'Funkstille brechen',wer:'seb',hilfe:'Bring deine Welle genau auf die gelbe: links und rechts ändert die Frequenz, hoch und runter die Phase. Dann kurz halten.',tasten:[['Maus / A und D','Stick','Frequenz'],['Maus / W und S','Stick','Phase']],gut:['Glasklar! Alle sind dran.','Ich hör euch, Jungs. Ich hör euch alle.'],schlecht:['Nur Rauschen. Und Radio Schützenfest.','Kchhh. Krrr. Toll.']},
schloss:{titel:'Das wunderliche Schließrad',wer:'kraehe',hilfe:'Dreh den leuchtenden Ring, bis die Kugel durch die Lücke fällt. Rote Zähne beißen, blinkende nur solange sie leuchten.',tasten:[['A / D oder Maus ziehen','Stick','Ring drehen']],gut:['Das Tor kniet vor dem Lord!','Klick. Schönstes Geräusch der Welt.'],schlecht:['Das Rad hat gewonnen. Es ist ein Rad.','Alarm! Pfeifen und unschuldig gucken!']},
mischpult:{titel:'Kellerbeats',wer:'kraehe',hilfe:'Triff die Noten auf der Linie. Die Stimmung darf nicht auf null fallen, sonst legt jemand Schlager auf.',tasten:[['D F J K / Pfeile / Klick','X A Y B / Kreuz','Spuren 1 bis 4']],gut:['Die Hütte brennt! Also, im übertragenen Sinn!','Der Lord tanzt. Das passiert selten.'],schlecht:['Jemand hat Schlager angemacht. Danke auch.','Der Takt ist da lang, Digga.']},
generator:{titel:'Spring an, du Sau',wer:'lakruemeli',hilfe:'Im Wechsel runter und hoch: am Seil ziehen. Dabei den Choke auf der gelben Marke halten, sonst säuft er ab!',tasten:[['S und W / Maus runter, hoch','Stick runter, hoch','Seil ziehen'],['A / D oder Maus seitlich','Stick seitlich','Choke']],gut:['ER LÄUFT! Hör dir das an! Musik!','Erster Versuch. Zählen wir so.'],schlecht:['Abgesoffen. Wie Onkel Werner.','Riecht nach Sprit und Enttäuschung.']}
}

/* ---------- Zeichnen ---------- */
let c,V={l:0,t:0,r:1280,b:720}
const R=(x,y,w,h,f,r=0)=>{c.fillStyle=f;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
const RL=(x,y,w,h,f,b=2,r=0)=>{c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()}
const O=(x,y,r,f,ry)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,max(0,r),max(0,ry??r),0,0,TAU);c.fill()}
const OL=(x,y,r,f,b=2,a=0,e=TAU)=>{c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.arc(x,y,max(0,r),a,e);c.stroke()}
const L=(x,y,u,v,f,b=2)=>{c.strokeStyle=f;c.lineWidth=b;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
const VI=(p,f,s,b=2)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=b;c.stroke()}}
const T=(t,x,y,g=20,f='#fff',a='left',art='Fat',rand=0)=>{c.font=g+'px '+art+',Arial';c.textAlign=a;c.textBaseline='middle';if(rand){c.lineJoin='round';c.strokeStyle='#10121d';c.lineWidth=rand;c.strokeText(t,x,y)}c.fillStyle=f;c.fillText(t,x,y)}
const bei=(x,y,w,fn,sx=1,sy=sx)=>{c.save();c.translate(x,y);c.rotate(w);c.scale(sx,sy);fn();c.restore()}
const balken=(x,y,w,h,v,f)=>bei(x,y,0,()=>{c.transform(1,0,-.25,1,0,0);R(0,0,w,h,'#0b0d17d8');R(3,3,(w-6)*clamp(v),h-6,f)})
const pfeil=(x,y,w,g,f)=>bei(x,y,w,()=>VI([g,0,-g*.1,-g*.8,-g*.1,-g*.32,-g,-g*.32,-g,g*.32,-g*.1,g*.32,-g*.1,g*.8],f,'#10121d',3))
const zeilen=(t,w,g,art='Bar')=>{c.font=g+'px '+art+',Arial';let z=[],a='';for(let q of t.split(' ')){let n=a?a+' '+q:q;if(c.measureText(n).width>w&&a){z.push(a);a=q}else a=n}z.push(a);return z}
const gesicht=(x,y,g,laune,t=0)=>{let zu=t%3.7<.12;for(let s of[-1,1]){if(zu)L(x+s*g*.4-g*.14,y,x+s*g*.4+g*.14,y,'#1a1420',g*.09);else{O(x+s*g*.4,y,g*.17,'#fff');O(x+s*g*.4,y+g*.03,g*.09,'#1a1420')}}c.strokeStyle='#1a1420';c.lineWidth=g*.11;c.lineCap='round';c.beginPath();let k=(laune-.45)*g*.7;c.moveTo(x-g*.28,y+g*.5-k*.4);c.quadraticCurveTo(x,y+g*.5+k,x+g*.28,y+g*.5-k*.4);c.stroke();c.lineCap='butt'}

/* ---------- Eingabe und Effekte (nur gültig, solange ein Spiel läuft) ---------- */
let I,G
const PRIM=['M0','Space','Enter','NumpadEnter','KeyE','KeyF','P0'],SEK=['M2','KeyR','KeyQ','P2','P4'],LI=['ArrowLeft','KeyA','P14','SL'],RE=['ArrowRight','KeyD','P15','SR'],HO=['ArrowUp','KeyW','P12','SU'],RU=['ArrowDown','KeyS','P13','SD']
// Auswahl in Feldern {x,y,w,h}: Maus zeigt, Tasten/Kreuz springen zum nächsten Feld. Liefert die ausgelöste Nummer oder -1.
function wahl(li,st){
if(I.maus){let i=li.findIndex(f=>!f.weg&&I.x>=f.x&&I.x<=f.x+f.w&&I.y>=f.y&&I.y<=f.y+f.h);if(i>=0&&i!==st.i){st.i=i;ton(900,.02,.012)}st.drauf=i>=0}
else{st.drauf=true;let dx=(I.r?1:0)-(I.l?1:0),dy=(I.u?1:0)-(I.o?1:0),a=li[st.i]
if(!a||a.weg){let b=1e9,mx=a?a.x+a.w/2:640,my=a?a.y+a.h/2:360;li.forEach((f,i)=>{let d=hypot(f.x+f.w/2-mx,f.y+f.h/2-my);if(!f.weg&&d<b){b=d;st.i=i}})}
else if(dx||dy){let b=1e9,k=-1;li.forEach((f,i)=>{if(f.weg||i===st.i)return;let x=f.x+f.w/2-a.x-a.w/2,y=f.y+f.h/2-a.y-a.h/2,v=x*dx+y*dy,q=abs(x*dy)+abs(y*dx);if(v>8&&v+q*2.4<b){b=v+q*2.4;k=i}});if(k>=0){st.i=k;ton(900,.02,.012)}}}
return I.hit&&li[st.i]&&!li[st.i].weg&&(st.drauf||!I.klick)?st.i:-1}
const rahmen=(f,t,r=8)=>{let p=4+sin(t*8)*2;RL(f.x-p,f.y-p,f.w+2*p,f.h+2*p,GELB,4,r)}

let aktiv=null
export function spiele(name,opt){
let{titel,schwer=1,wer}=opt||{}
if(globalThis.WESTEND_AUTO)return Promise.resolve({ok:true,punkte:80})
let def=SPIELE[name],bau=Object.hasOwn(BAU,name)&&BAU[name]
if(!bau){console.warn('Minispiel unbekannt:',name);return Promise.resolve({ok:true,punkte:50})}
aktiv?.()
return new Promise(fertig=>{
let box=document.createElement('div');box.id='minispiel';box.tabIndex=-1
const url=f=>new URL(f,import.meta.url).href
box.innerHTML=`<style>@font-face{font-family:Fat;src:url(${url('heavy.woff2')})}@font-face{font-family:Bar;src:url(${url('bold.woff2')})}
#minispiel{position:fixed;inset:0;z-index:900;background:${TIEF};cursor:none;touch-action:none;user-select:none;outline:none;animation:mini-rein .22s ease-out}#minispiel canvas{display:block;width:100%;height:100%}@keyframes mini-rein{from{opacity:0}}</style><canvas></canvas>`
document.body.append(box)
let cv=box.lastChild,ctx=cv.getContext('2d'),hg=document.createElement('canvas'),hgNeu=true,sk=1,ox=0,oy=0,breit=0,hoch=0
try{for(let f of['20px Fat','20px Bar'])document.fonts?.load(f).then(()=>hgNeu=true,()=>{})}catch{}
try{if(document.pointerLockElement)document.exitPointerLock()}catch{}
const groesse=()=>{let w=box.clientWidth||innerWidth||1280,h=box.clientHeight||innerHeight||720,d=min(devicePixelRatio||1,2,2200/w);d=max(d,.5);breit=w;hoch=h;cv.width=hg.width=round(w*d);cv.height=hg.height=round(h*d);let s=min(w/1280,h/720);sk=s*d;ox=(w-1280*s)/2*d;oy=(h-720*s)/2*d;V={l:-ox/sk,t:-oy/sk,r:1280+ox/sk,b:720+oy/sk};hgNeu=true}
// Eingabe
let ab=new AbortController(),held=new Set(),tap=new Set(),los=new Set(),mdx=0,mdy=0,rad=0,esc=false,knopf=-1,gedr=new Set(),vor=null,padDa=false
I={x:640,y:360,dx:0,dy:0,rad:0,ax:0,ay:0,down:false,hit:false,up:false,b:false,l:false,r:false,o:false,u:false,maus:false,klick:false,tap,held}
const schluck=e=>{e.stopImmediatePropagation();if(e.cancelable&&!(e.ctrlKey||e.metaKey||/^F\d/.test(e.code||'')))e.preventDefault()}
const rein=k=>{held.add(k);tap.add(k)},raus=k=>{if(held.delete(k))los.add(k)}
const hor=(typ,f)=>addEventListener(typ,f,{capture:true,passive:false,signal:ab.signal})
hor('keydown',e=>{schluck(e);if(e.repeat)return;gedr.add(e.code);try{K.wake?.()}catch{}if(e.code==='Escape')esc=true;else rein(e.code)})
// Loslassen von Tasten, die schon vor dem Spiel gedrückt waren, durchlassen: sonst läuft die Figur danach weiter
hor('keyup',e=>{if(!gedr.has(e.code))return;schluck(e);raus(e.code)})
const zeig=e=>{e.stopImmediatePropagation();let b=box.getBoundingClientRect(),d=cv.width/(breit||1),x,y,n=e.buttons
if(document.pointerLockElement){x=I.x+(e.movementX||0)*d/sk;y=I.y+(e.movementY||0)*d/sk}else{x=((e.clientX-b.left)*d-ox)/sk;y=((e.clientY-b.top)*d-oy)/sk}
x=clamp(x,V.l,V.r);y=clamp(y,V.t,V.b);if(I.gesehen){mdx+=x-I.x;mdy+=y-I.y}
if(abs(x-I.x)+abs(y-I.y)>1||e.type==='pointerdown')I.maus=true;I.gesehen=true;I.x=x;I.y=y
if(knopf<0)knopf=e.type==='pointerdown'?0:n
for(let[bit,k,nr]of[[1,'M0',0],[2,'M2',2]]){if(n&bit&&!(knopf&bit)){gedr.add('m'+nr);rein(k);try{K.wake?.()}catch{}}if(!(n&bit)&&knopf&bit)raus(k)}knopf=n}
for(let t of['pointerdown','pointermove','pointerup'])hor(t,zeig)
hor('pointercancel',e=>{schluck(e);raus('M0');raus('M2');knopf=0})
for(let t of['mousedown','mousemove','click','dblclick','auxclick','contextmenu','touchstart','touchmove','touchend'])hor(t,schluck)
hor('mouseup',e=>{if(gedr.has('m'+e.button))schluck(e)})
hor('wheel',e=>{schluck(e);rad+=Math.sign(e.deltaY)})
hor('pointerlockchange',e=>e.stopImmediatePropagation())
addEventListener('blur',()=>{for(let k of[...held])raus(k);los.clear()},{signal:ab.signal})
addEventListener('resize',groesse,{signal:ab.signal})
let stick=[0,0]
function pad(){let p=null,li;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}
stick=[0,0];li=new Set();if(p){p.buttons.forEach((b,i)=>{if(b.pressed||b.value>.5)li.add('P'+i)});let t=v=>abs(v)<.18?0:v;stick=[t(p.axes[0]||0),t(p.axes[1]||0)];if(stick[0]<-.6)li.add('SL');if(stick[0]>.6)li.add('SR');if(stick[1]<-.6)li.add('SU');if(stick[1]>.6)li.add('SD')}
if(!vor)vor=new Set(li);for(let k of vor)if(!li.has(k))vor.delete(k)
for(let k of li)if(!vor.has(k)&&!held.has(k)){rein(k);padDa=true}
for(let k of[...held])if(/^(P\d|S[LRUD]$)/.test(k)&&!li.has(k))raus(k)
if(tap.has('P9')||tap.has('P8'))esc=true}
const an=l=>l.some(k=>held.has(k)),tp=l=>l.some(k=>tap.has(k)),lo=l=>l.some(k=>los.has(k))
function eingabe(dt){pad();I.dx=mdx;I.dy=mdy;I.rad=rad;mdx=mdy=rad=0
I.l=tp(LI);I.r=tp(RE);I.o=tp(HO);I.u=tp(RU);if(I.l||I.r||I.o||I.u)I.maus=false
I.ax=clamp((an(RE)?1:0)-(an(LI)?1:0)+(held.has('SL')||held.has('SR')?0:stick[0]),-1,1);I.ay=clamp((an(RU)?1:0)-(an(HO)?1:0)+(held.has('SU')||held.has('SD')?0:stick[1]),-1,1)
I.down=an(PRIM);I.hit=tp(PRIM);I.klick=tap.has('M0');I.up=lo(PRIM)&&!I.down;I.b=tp(SEK)
if(G.zeiger&&(I.ax||I.ay)&&phase==='spiel'){let n=max(1,hypot(I.ax,I.ay));I.x=clamp(I.x+I.ax/n*G.zeiger*dt,30,1250);I.y=clamp(I.y+I.ay/n*G.zeiger*dt,60,690)}}
// Effekte
let teil=[],texte=[],wack=0,blitzF='#fff',blitzA=0,rede=null
let phase='hilfe',pt=0,zeit=0,erg=null,letzte=0,raf=0,zu=false,spiel,piep=9
G={s:clamp(round(+schwer||1),1,3),t:0,zeit:45,zeitMax:0,zeiger:0,cursor:true,wer:wer||def.wer,
funken(x,y,n=12,f=GELB,{v=260,g=600,r=4,l=.7,auf=0}={}){for(let i=0;i<n&&teil.length<420;i++){let a=zz(TAU),q=zz(.25,1)*v;teil.push({x,y,vx:cos(a)*q,vy:sin(a)*q-auf,g,r:zz(.5,1)*r,l:zz(.5,1)*l,m:l,f:Array.isArray(f)?aus(f):f})}},
rauch(x,y,n=3,f='#c9cede'){for(let i=0;i<n&&teil.length<420;i++)teil.push({x:x+zz(-8,8),y,vx:zz(-22,22),vy:zz(-90,-40),g:-20,r:zz(8,18),l:zz(.7,1.3),m:1.3,f,rauch:true})},
text(t,x,y,f=GELB,g=30){texte.push({t,x,y,f,g,l:1.05})},
wackel(k=8){wack=min(26,max(wack,k))},blitz(f='#fff',a=.35){blitzF=f;blitzA=a},
sag(t,w=G.wer){rede={t,w,l:2.9}},
gut(x,y,t='SITZT!'){G.text(t,x,y,GRUEN);G.funken(x,y,14,[GRUEN,GELB,'#fff']);ton(660,.09,.05,'triangle',0,1);ton(990,.14,.05,'triangle',.07,1)},
mies(x,y,t='AUTSCH!'){G.text(t,x,y,ROT);G.funken(x,y,10,[ROT,'#ff9d3c']);G.wackel(12);G.blitz(ROT,.22);ton(150,.22,.09,'sawtooth',0,.5);krach(.14,.1,700)},
hinten(f){G.hg=f;hgNeu=true},
ende(ok,punkte){if(erg)return;punkte=round(clamp(punkte||0,0,100));erg={ok,punkte:ok?max(punkte,30):min(punkte,49)};phase='aus';pt=0;texte.length=0
if(ok){G.blitz('#fff',.5);for(let i=0;i<5;i++)G.funken(zz(200,1080),zz(120,420),22,[GELB,MINT,ROT,'#fff',GRUEN],{v:420,l:1.5,r:7});[523,659,784,1047].forEach((h,i)=>ton(h,.28,.07,'triangle',i*.11,1))}
else{G.wackel(22);G.blitz(ROT,.45);[330,277,233,165].forEach((h,i)=>ton(h,.3,.06,'sawtooth',i*.16,.9));krach(.4,.16,900)}}}
const schluss=r=>{if(zu)return;zu=true;cancelAnimationFrame(raf);ab.abort();box.remove();cv.width=hg.width=1;teil=texte=[];if(aktiv===weg)aktiv=null;fertig(r)}
const weg=()=>schluss({ok:false,punkte:0});aktiv=weg

function kopf(){// Titelzeile, Zeit, Tastenzeile
let q=clamp(G.zeit/G.zeitMax),eng=G.zeit<8
R(V.l,V.t,V.r-V.l,62-V.t,'#0c0e18dd');R(V.l,62,V.r-V.l,3,GELB);T((titel||def.titel).toUpperCase(),28,32,27,GELB)
if(G.zeitMax<900){balken(890,22,290,20,q,eng?floor(G.t*6)%2?ROT:'#fff':q<.4?GELB:MINT);T(max(0,Math.ceil(G.zeit))+'',1252,32,30,eng?ROT:'#fff','right')}
if(G.info)T(G.info,640,33,22,'#fff','center');let k=def.tasten.map(z=>(padDa&&z[1]||z[0])+': '+z[2]).join('   ·   ');R(V.l,694,V.r-V.l,V.b-694,'#0c0e18cc');T(k+'   ·   '+(padDa?'Start':'Esc')+': aufgeben',640,708,15,'#c8cde0','center','Bar')}
function zeichne(dt){
c=ctx;c.setTransform(1,0,0,1,0,0)
if(hgNeu){hgNeu=false;c=hg.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle=NACHT;c.fillRect(0,0,hg.width,hg.height);c.setTransform(sk,0,0,sk,ox,oy);G.hg?.();c=ctx}
let wx=wack?zz(-wack,wack):0,wy=wack?zz(-wack,wack):0;wack=max(0,wack-dt*46)
c.drawImage(hg,wx*sk,wy*sk);c.setTransform(sk,0,0,sk,ox+wx*sk,oy+wy*sk)
c.save();spiel.mal(G.t);c.restore()
teil=teil.filter(p=>{p.l-=dt;if(p.l<=0)return false;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=clamp(p.l/p.m*(p.rauch?.45:1.6));if(p.rauch)O(p.x,p.y,p.r*(2.2-p.l/p.m),p.f);else R(p.x-p.r,p.y-p.r*.6,p.r*2,p.r*1.2,p.f);return true});c.globalAlpha=1
texte=texte.filter(p=>{p.l-=dt;if(p.l<=0)return false;let a=1.05-p.l;c.globalAlpha=clamp(p.l*3);T(p.t,p.x,p.y-a*52,p.g*(a<.12?.6+a*5:1.2-min(.2,(a-.12)*1.4)),p.f,'center','Fat',7);return true});c.globalAlpha=1
if(blitzA>0){c.globalAlpha=min(.6,blitzA);R(V.l-30,V.t-30,V.r-V.l+60,V.b-V.t+60,blitzF);c.globalAlpha=1;blitzA-=dt*1.6}
c.setTransform(sk,0,0,sk,ox,oy);kopf()
if(rede&&phase==='spiel'){rede.l-=dt;let a=clamp(min(rede.l,2.9-rede.l)*6);c.globalAlpha=a;let n=NAMEN[rede.w]??rede.w??'';c.font='18px Bar,Arial';let w=max(c.measureText(rede.t).width,80)+36,x=26-(1-a)*40;R(x,630,w,54,'#111726f2');R(x,630,5,54,GELB);T(n,x+16,644,14,BLAU,'left','Bar');T(rede.t,x+16,666,18,'#fff','left','Bar');c.globalAlpha=1;if(rede.l<=0)rede=null}
if(phase==='hilfe')karteHilfe();if(phase==='los'){let a=pt/.55;c.globalAlpha=clamp(2-a*2);T('LOS!',640,350,150+a*90,GELB,'center','Fat',16);c.globalAlpha=1}
if(phase==='karte')karteEnde()
if(phase==='spiel'&&G.cursor&&(I.maus||G.zeiger)){L(I.x-13,I.y,I.x-5,I.y,'#fff',3);L(I.x+5,I.y,I.x+13,I.y,'#fff',3);L(I.x,I.y-13,I.x,I.y-5,'#fff',3);L(I.x,I.y+5,I.x,I.y+13,'#fff',3);O(I.x,I.y,2.5,I.down?ROT:GELB)}}
const flaeche=(h,f)=>{let e=1-(1-clamp(pt*4))**3;R(V.l,V.t,V.r-V.l,V.b-V.t,`rgba(9,10,20,${.72*e})`);c.translate(640,360+(1-e)*60);c.globalAlpha=e;VI([-430,-h/2,440,-h/2-10,430,h/2,-440,h/2+10],'#151a2c');VI([-430,-h/2,-418,-h/2,-428,h/2+10,-440,h/2+10],f)}
const weiter=(t,y)=>{c.globalAlpha*=.75+.25*sin(pt*6);R(-190,y-23,380,46,GELB,4);T(t+(padDa?'  ·  A':'  ·  Enter / Klick'),0,y+1,21,'#111726','center','Bar')}
function karteHilfe(){c.save();let z=zeilen(def.hilfe,780,25),h=250+z.length*34+def.tasten.length*34;flaeche(h,GELB);let y=-h/2+44,n=NAMEN[G.wer]??G.wer
T((n?n+' ruft':'Jetzt gilt es').toUpperCase()+'  /  '+['LOCKER','KNACKIG','BRUTAL'][G.s-1],-395,y,16,BLAU,'left','Bar');T((titel||def.titel).toUpperCase(),-395,y+=42,min(46,46*24/max(24,(titel||def.titel).length)),GELB);y+=50
for(let q of z){T(q,-395,y,25,'#fff','left','Bar');y+=34}y+=8;for(let q of def.tasten){let k=padDa&&q[1]||q[0];c.font='17px Bar,Arial';let w=c.measureText(k).width+20;R(-395,y-14,w,28,'#0b0d17',4);RL(-395,y-14,w,28,'#ffffff70',1,4);T(k,-385,y+1,17,'#fff','left','Bar');T(q[2],-383+w,y+1,18,MINT,'left','Bar');y+=34}
weiter('Los geht’s',h/2-36);c.restore()}
function karteEnde(){c.save();let ok=erg.ok;flaeche(350,ok?GRUEN:ROT);let k=clamp((pt-.1)*5),n=round(erg.punkte*clamp((pt-.2)*1.6))
bei(0,-105,-.045,()=>{let g=mix(2.2,1,k);c.scale(g,g);T(ok?erg.punkte>=88?'GEPEITSCHT!':'GESCHAFFT!':'VERKACKT!',0,0,72,ok?GELB:ROT,'center','Fat',10)})
for(let i=0;i<3;i++){let v=ok&&erg.punkte>=[1,62,88][i]&&pt>.4+i*.22;bei(-90+i*90,-22,v?sin(pt*2+i)*.08:0,()=>{let p=[];for(let j=0;j<10;j++){let r=j%2?13:31,a=j*PI/5-PI/2;p.push(cos(a)*r,sin(a)*r)}VI(p,v?GELB:'#2b3150')})}
T(n+' Punkte',0,44,30,'#fff','center');T('"'+erg.spruch+'"',0,86,22,BLAU,'center','Bar');weiter('Weiter',136);c.restore()}

function bild(jetzt){if(zu)return;raf=requestAnimationFrame(bild)
let dt=clamp((jetzt-(letzte||jetzt))/1000,0,.05);letzte=jetzt
try{
if(globalThis.WESTEND_AUTO)return schluss({ok:true,punkte:80})
eingabe(dt);pt+=dt
if(esc){if(erg)return schluss({ok:erg.ok,punkte:erg.punkte});ton(200,.2,.06,'triangle',0,.5);return schluss({ok:false,punkte:0})}
// Bestätigen erst beim Loslassen, damit kein Klick und kein Knopf ins Hauptspiel durchrutscht
if(I.hit)I.bereit=phase
if(phase==='hilfe'){if(pt>.3&&I.up&&I.bereit===phase){phase='los';pt=0;ton(520,.1,.06,'square',0,1);ton(780,.16,.06,'square',.1,1)}}
else if(phase==='los'){if(pt>.55){phase='spiel';pt=0}}
else if(phase==='spiel'){G.t+=dt;G.zeit-=dt;spiel.tick(dt)
if(!erg&&G.zeit<8&&Math.ceil(G.zeit)<piep){piep=Math.ceil(G.zeit);ton(880,.06,.04,'square',0,1)}if(G.zeit>9)piep=9
if(!erg&&G.zeit<=0){G.zeit=0;if(spiel.zeitAus)spiel.zeitAus();else{G.text('ZEIT UM!',640,300,ROT,60);G.ende(false,G.teil||15)}}}
else if(phase==='aus'){spiel.nach?.(dt);if(pt>1.25){phase='karte';pt=0;erg.spruch=aus(erg.ok?def.gut:def.schlecht)}}
else if(phase==='karte'&&pt>.45&&I.up&&I.bereit===phase)return schluss({ok:erg.ok,punkte:erg.punkte})
zeichne(dt)
}catch(e){console.error('Minispiel '+name,e);schluss({ok:true,punkte:50});return}// ein Fehler hier darf die Geschichte nie blockieren
tap.clear();los.clear()}
groesse();c=ctx;spiel=bau(G);G.zeitMax=G.zeit;box.focus({preventScroll:true})
globalThis.WESTEND_MINITEST?.({name,G,I,spiel,phase:()=>phase})// nur für Testseiten
raf=requestAnimationFrame(bild)})}

const wand=(a,b)=>{let g=c.createLinearGradient(0,V.t,0,V.b);g.addColorStop(0,a);g.addColorStop(1,b);R(V.l,V.t,V.r-V.l,V.b-V.t,g)}
const holz=(y,f='#4a3328',d='#3a2720')=>{R(V.l,y,V.r-V.l,V.b-y,f);for(let i=0;i<9;i++)R(V.l,y+i*i*4,V.r-V.l,2,d);R(V.l,y,V.r-V.l,5,'#ffffff18')}
const BAU={}

/* 1 – Drehmoment: halten, rechtzeitig loslassen, Rutscher abfangen */
BAU.schrauben=G=>{
let s=G.s,n=4+s,mu=reihe(n,i=>({a:i/n*TAU-PI/2,ok:false,q:0})),akt=0,m=0,v=0,fehler=0,rut=null,rutBei=0,gz,ruhe=0,dreh=0,klick=0;G.zeit=52;G.cursor=false
const neu=()=>{gz={m:zz(.58,.84),b:[.075,.058,.045][s-1]};m=v=0;rut=null;rutBei=zz()<.35+s*.17?zz(.22,.48):9}
const ort=b=>[400+cos(b.a+dreh)*92,372+sin(b.a+dreh)*92];neu()
G.hinten(()=>{wand('#2a3148','#171a28');for(let i=0;i<9;i++){R(60+i*140,90,8,90+i%3*26,'#0f1320');R(48+i*140,82,32,16,'#3b4562')}holz(610,'#2b2d36','#20222a');T('LAKRÜMELIS WERKSTATT',640,120,44,'#ffffff10','center');O(400,640,240,'#0006',26)})
return{z:()=>({m,gz,rut}),
tick(dt){G.info=`Muttern ${akt}/${n}   ·   Abgerissen ${fehler}/3`;dreh+=(-(akt/n*TAU)-dreh)*min(1,dt*7);if(ruhe>0){ruhe-=dt;return}
let[x,y]=ort(mu[akt])
if(rut){rut.t-=dt;rut.w+=I.dx;m=max(0,m-dt*.12);if((rut.d<0?I.l||I.ax<-.5:I.r||I.ax>.5)||rut.w*rut.d>55){rut=null;v=0;G.gut(x,y-40,'GEFANGEN!')}
else if(rut.t<=0){rut=null;m*=.25;v=0;G.zeit-=2;G.mies(x,y-30,'ABGERUTSCHT!');G.sag('Aua. Knöchel. Immer die Knöchel.')}}
else if(I.down){v=min(1,v+dt*1.4);m+=(.2+v*(.24+s*.07))*dt;klick+=dt*(6+m*16);if(klick>1){klick=0;ton(220+m*500,.03,.03,'square');krach(.02,.05,3500,0,'highpass')}
if(m>rutBei){rutBei=9;rut={d:aus([-1,1]),t:[1.15,.95,.8][s-1],w:0};ton(1200,.2,.06,'sawtooth',0,.4)}
if(m>gz.m+gz.b+.09){fehler++;G.mies(x,y,'KNACK!');G.funken(x,y,26,['#cfd6e6',ROT]);ton(80,.4,.15,'square',0,.4);if(fehler>=3)return G.ende(false,akt/n*45);G.sag('Nach fest kommt ab!');neu();ruhe=.7}}
else{v=0;if(I.up&&m>.04){let d=m-gz.m;if(abs(d)<=gz.b){let b=mu[akt];b.ok=true;b.q=1-abs(d)/gz.b;G.gut(x,y,b.q>.7?'PERFEKT!':'SITZT!');krach(.08,.14,1800);akt++;if(akt>=n)return G.ende(true,62+mu.reduce((a,b)=>a+b.q,0)/n*38-fehler*8);neu();ruhe=.35}
else if(d>0){m-=.3;G.zeit-=1.5;G.text('ZU STRAMM!',x,y-30,'#ff9d3c');ton(300,.15,.05,'sawtooth')}else{G.text('NOCH LOCKER',x,y-30,BLAU,22);m*=.92}}}},
mal(t){bei(400,372,dreh,()=>{O(0,0,242,'#101118');O(0,0,228,'#1c1e28');for(let i=0;i<28;i++)bei(0,0,i/28*TAU,()=>R(222,-5,18,10,'#0a0b10'));O(0,0,178,'#c3cbdb');O(0,0,166,'#8d97ad');for(let i=0;i<5;i++)bei(0,0,i/5*TAU+.6,()=>VI([128,-34,158,-26,158,26,128,34],'#2b3042'));O(0,0,128,'#aab3c6');O(0,0,42,'#d9dfeb');bei(0,0,-dreh,()=>T('GOLF',0,0,20,'#5a637a','center'))})
mu.forEach((b,i)=>{let[x,y]=ort(b),d=i===akt?m*5:0;O(x,y,22,'#5a637a');bei(x,y,d,()=>{let p=[];for(let j=0;j<6;j++)p.push(cos(j*TAU/6)*16,sin(j*TAU/6)*16);VI(p,b.ok?GRUEN:i===akt?GELB:'#e4e8f2','#2b3042',2)})})
if(akt<n){let[x,y]=ort(mu[akt]),z=rut?zz(-7,7):I.down?zz(-2,2)*m:0;bei(x+z,y+z,-.5+m*1.7+(rut?rut.d*.2:0),()=>{R(-15,-13,300,26,'#e0453f',10);R(60,-7,190,6,'#ffffff40',3);O(0,0,27,'#c43a36');O(0,0,17,'#10121d');R(240,-16,56,32,'#20222c',8)})
if(rut){pfeil(x+rut.d*(120+sin(t*30)*12),y-100,rut.d>0?0:PI,58,GELB);T('RUTSCHT!',x,y-160,38,ROT,'center','Fat',8)}}
let cx=940,cy=400,W=q=>PI*.8+q*PI*1.4;O(cx,cy,232,'#0c0e18');O(cx,cy,218,'#232941');OL(cx,cy,176,'#3a425f',34,W(0),W(1));OL(cx,cy,176,GRUEN,34,W(gz.m-gz.b),W(gz.m+gz.b));OL(cx,cy,176,ROT,34,W(min(1,gz.m+gz.b+.09)),W(1))
for(let i=0;i<=10;i++){let a=W(i/10);L(cx+cos(a)*150,cy+sin(a)*150,cx+cos(a)*138,cy+sin(a)*138,'#fff',i%5?2:5)}let a=W(clamp(m));bei(cx,cy,a+(I.down?zz(-.012,.012):0),()=>VI([-26,-7,190,0,-26,7],'#fff'));O(cx,cy,19,ROT);T('DREHMOMENT',cx,cy+88,23,'#fff','center');T(round(m*140)+' Nm',cx,cy+128,34,abs(m-gz.m)<gz.b?GRUEN:GELB,'center')}}}

/* 2 – PC bauen: Teile drehen und in den richtigen Steckplatz drücken */
BAU.pcbau=G=>{
let s=G.s,gr=(a,b)=>[a,b]
const TE={cpu:['Prozessor',88,88,'#b8c0cf',330,240],kuehler:['Kühler',118,118,'#4b5a86',330,240,'cpu'],ram1:['Speicher 1',24,190,'#8a4fd8',462,245],ram2:['Speicher 2',24,190,'#8a4fd8',504,245],gpu:['Grafikkarte',340,70,'#d6403f',330,478],ssd:['SSD',130,36,'#1f8f6a',300,372],strom:['Stromstecker',44,120,'#e0b52e',592,250],wlan:['Funkmodul',84,44,'#3aa5d8',585,392],akku:['Batterie',50,50,'#dfe5ee',560,520]}
let folge=['cpu','ram1',...misch(['gpu','ssd','strom','kuehler',...(s>1?['ram2','wlan']:[]),...(s>2?['akku']:[])])].map(k=>({k,rot:s>1||zz()<.7?1+zi(3):0,ang:0})),i=0,fehler=0,drin=[],px=640,py=600,dunkel=0,naechste=s>1?9:1e9,luefter=0,druck=0
folge.forEach(f=>f.ang=f.rot);G.zeit=[56,54,46][s-1];G.zeiger=640
const teil=(k,geist)=>{let[,w,h,f]=TE[k],a=geist?.16:1;c.globalAlpha=a;R(-w/2,-h/2,w,h,geist?'#fff':f,k==='akku'?25:5)
if(!geist){R(-w/2+4,-h/2+4,w-8,3,'#ffffff55');if(k==='cpu'){R(-30,-30,60,60,'#e3e8f1',4);T('PEITSCH 9',0,0,11,'#58617a','center')}if(k==='kuehler'){O(0,0,50,'#1a2036');bei(0,0,luefter,()=>{for(let j=0;j<7;j++)bei(0,0,j*TAU/7,()=>VI([6,-6,46,-15,46,6],'#8ea4e0'))});O(0,0,13,GELB)}if(k==='gpu'){for(let x of[-95,0,95]){O(x,0,29,'#1d1016');bei(x,0,luefter,()=>{for(let j=0;j<5;j++)bei(0,0,j*TAU/5,()=>VI([4,-3,26,-9,26,4],'#ff9a90'))})}}if(k.startsWith('ram'))for(let j=0;j<6;j++)R(-7,-82+j*28,14,20,'#2a1650',2);if(k==='ssd')T('1 TB VOLLGAS',0,0,14,'#d6ffe9','center');if(k==='strom')for(let j=0;j<8;j++)R(-13+j%2*16,-48+(j>>1)*25,10,14,'#5b4410');if(k==='wlan')T('FUNK',0,0,17,'#08283a','center');if(k==='akku')T('+',0,2,30,'#5a637a','center')}
c.globalAlpha=geist?.9:1;let o=h/2;VI([-w*.28-9,-o,-w*.28+9,-o,-w*.28,-o+14],GELB);c.globalAlpha=1}
G.hinten(()=>{wand('#2c2440','#171524');holz(600);R(70,84,640,540,'#0c0e18',10);R(80,94,620,520,'#17533f',8);for(let j=0;j<46;j++){let x=95+zi(56)*10.6,y=105+zi(47)*10.6,w=zz(20,110);R(x,y,min(w,688-x),2,'#2f7f62');O(x,y,3,'#d9b64a')}for(let[x,y]of[[96,110],[684,110],[96,598],[684,598]])O(x,y,8,'#c9d0dc');T('SEBCORE X-TREM',110,585,19,'#ffffff50');for(let k in TE){let[n,w,h,,x,y]=TE[k];if(k==='kuehler')continue;R(x-w/2-6,y-h/2-6,w+12,h+12,'#0b1f19',6);RL(x-w/2-6,y-h/2-6,w+12,h+12,'#9fd8bf66',2,6)}
R(850,100,380,240,'#8a6237',6);R(850,100,380,34,'#a87a48',6);T('KARTON "WICHTIG"',1040,118,21,'#3b2814','center');R(1030,340,20,26,'#5b3d1f')})
return{z:()=>({f:folge[i],TE,i}),
tick(dt){G.info=`Teile ${i}/${folge.length}   ·   Pins verbogen ${fehler}/4`;luefter+=dt*3;druck=max(0,druck-dt*5);let f=folge[i];naechste-=dt;if(naechste<0){naechste=zz(8,12);dunkel=2.6;G.sag('Sicherung! Handy-Licht an!');ton(90,.4,.1,'square',0,.3)}if(dunkel>0)dunkel-=dt
px+=(I.x-px)*min(1,dt*22);py+=(I.y-py)*min(1,dt*22);if(I.b||I.rad){f.rot=(f.rot+(I.rad<0?3:1))%4;f.ang+=I.rad<0?-1:1;ton(420+f.rot*60,.05,.04,'square');krach(.03,.05,4000,0,'highpass')}
let ziel=round(f.ang/1);f.sicht=(f.sicht??ziel)+(ziel-(f.sicht??ziel))*min(1,dt*18)
if(I.hit){let[n,,,,x,y,braucht]=TE[f.k],d=hypot(I.x-x,I.y-y),zw=f.k.startsWith('ram')?['ram1','ram2'].find(q=>!drin.includes(q)&&(s>1||q==='ram1')&&hypot(I.x-TE[q][4],I.y-TE[q][5])<60):null
if(zw){if(f.k!==zw){let o=folge.find(q=>q.k===zw);if(o)o.k=f.k;f.k=zw;[n,,,,x,y]=TE[zw]}d=0}
if(d<62){if(braucht&&!drin.includes(braucht)){G.text('ERST DEN PROZESSOR!',x,y,GELB)}else if(f.rot%4===0){drin.push(f.k);G.gut(x,y,aus(['KLACK!','SITZT!','EINGERASTET!']));krach(.05,.2,2200);G.wackel(4);i++;druck=1;if(i>=folge.length)return G.ende(true,58+G.zeit*1.3-fehler*7)}else{fehler++;G.zeit-=3;G.mies(x,y,'FALSCH RUM! −3 s');if(fehler>=4)return G.ende(false,i/folge.length*45)}}
else if(I.x<710){G.text('DA NICHT!',I.x,I.y,'#ff9d3c',24);G.zeit-=1;ton(180,.1,.05,'square')}}},
nach(dt){luefter+=dt*30},
mal(t){let f=folge[i];for(let k of drin)bei(TE[k][4],TE[k][5],0,()=>teil(k))
if(f){let[n,w,h,,x,y]=TE[f.k];bei(x,y,0,()=>teil(f.k,1));RL(x-w/2-8,y-h/2-8,w+16,h+16,floor(t*4)%2?GELB:'#ffffff60',4,8);T(n,1040,170,32,'#fff','center','Fat',6);let q=folge.slice(i+1,i+4);T('Danach: '+(q.map(q=>TE[q.k][0]).join(', ')||'Einschalten!'),1040,306,16,'#2b1b0c','center','Bar')
bei(1040,236,0,()=>teil(f.k),min(1,84/max(TE[f.k][2],TE[f.k][1]*.4)));bei(px,py+6,f.sicht*PI/2,()=>{c.globalAlpha=.3;R(-w/2+8,-h/2+8,w,h,'#000',5)});bei(px,py,(f.sicht??f.rot)*PI/2,()=>teil(f.k))}
else{R(860,390,360,210,'#0a0c14',8);R(872,402,336,186,'#1b3cc8');T('BIOS SAGT JA',1040,470,36,'#fff','center');T('239 FPS im Startmenü',1040,520,20,BLAU,'center','Bar')}
if(dunkel>0){let a=clamp(min(dunkel,2.6-dunkel)*5)*.93,g=c.createRadialGradient(px,py,50,px,py,215);g.addColorStop(0,'rgba(5,6,14,0)');g.addColorStop(1,`rgba(5,6,14,${a})`);R(V.l,V.t,V.r-V.l,V.b-V.t,g)}}}}

/* 3 – Löten: Leiterbahn ruhig nachfahren */
BAU.loeten=G=>{
let s=G.s,n=2+s,bahn=[],nr=0,p=0,schaden=0,heiss=0,lach=0,lachIn=zz(6,9),tol=[29,25,21][s-1],sp={x:640,y:360},daneben=0,ruhe=0,sum=0;G.zeit=[52,56,60][s-1];G.zeiger=215
for(let k=0;k<n;k++){let x=170,y=170+zi(5)*85,e=[[x,y]];while(x<1090){x=min(1110,x+zz(70,150));e.push([x,y]);if(x<1040){let d=zz(60,130)*(y<240?1:y>480?-1:aus([-1,1])),sch=zz()<.5?0:abs(d);y+=d;x+=sch;e.push([min(x,1110),y])}}
let q=[];for(let i=1;i<e.length;i++){let[a,b]=e[i-1],[u,v]=e[i],l=hypot(u-a,v-b),m=max(1,round(l/6));for(let j=0;j<m;j++)q.push([mix(a,u,j/m),mix(b,v,j/m)])}q.push(e.at(-1));bahn.push(q)}
G.hinten(()=>{wand('#0e3b34','#0a2622');for(let i=0;i<70;i++){let x=zz(V.l,V.r),y=zz(70,690);R(x,y,zz(30,160),2,'#16594d');O(x,y,4,'#1d6c5e')}for(let i=0;i<9;i++){let x=zz(200,1050),y=aus([95,650]);R(x,y,70,24,'#10131c',3);for(let j=0;j<6;j++)R(x+6+j*11,y-6,5,36,'#aab3c6')}})
return{z:()=>({b:bahn[nr],p,lach}),
tick(dt){G.info=`Bahn ${min(nr+1,n)}/${n}`;let b=bahn[nr],z=[3,5,7][s-1];lachIn-=dt;if(lachIn<0){lachIn=zz(7,11);lach=1.5;G.sag('Hahaha, weißte noch, die Ampel? HAHAHA!');ton(500,.1,.04,'square');ton(600,.1,.04,'square',.12);ton(500,.1,.04,'square',.24)}
if(lach>0){lach-=dt;z+=lach>1.05?4:26}sp.x=I.x+sin(G.t*7.3)*z+sin(G.t*17)*z*.3;sp.y=I.y+cos(G.t*6.1)*z+cos(G.t*19)*z*.3
if(ruhe>0){ruhe-=dt;return}
if(I.down){let bd=1e9,bj=p;for(let j=p;j<min(b.length,p+13);j++){let d=hypot(b[j][0]-sp.x,b[j][1]-sp.y);if(d<bd-.01){bd=d;bj=j}}
if(p===0&&bd>60){daneben=0}else if(bd<tol){let alt=p;p=min(bj,p+max(1,round(52*dt)));if(p>alt){heiss=max(0,heiss-dt*1.6);sum+=p-alt;if(zz()<.5)G.funken(sp.x,sp.y,1,['#ffd27a','#fff'],{v:110,r:2.5});if(zz()<.2)G.rauch(sp.x,sp.y-6,1);if(p%7===0)ton(180+p*2,.05,.018,'sawtooth')}else heiss+=dt*.75;daneben=0}
else{daneben+=dt;schaden+=dt*[24,30,36][s-1];if(zz()<.5)G.funken(sp.x,sp.y,2,[ROT,'#ff9d3c']);if(daneben>.25){daneben=0;G.wackel(7);G.text(hypot(b[p][0]-sp.x,b[p][1]-sp.y)>75?'ZU SCHNELL!':'DANEBEN!',sp.x,sp.y-30,ROT,24);krach(.1,.09,2500)}}
if(heiss>1){heiss=.2;schaden+=13;G.rauch(sp.x,sp.y,9,'#6a6f80');G.mies(sp.x,sp.y,'ANGEKOKELT!')}
if(schaden>=100)return G.ende(false,(nr+p/b.length)/n*45)
if(p>=b.length-2){G.gut(...b.at(-1),'LEITET!');G.funken(...b.at(-1),24,[MINT,'#fff',GELB]);nr++;p=0;heiss=0;ruhe=.4;if(nr>=n){G.ende(true,100-schaden*.45);return}}}
else heiss=max(0,heiss-dt)},
mal(t){bahn.forEach((b,k)=>{if(k>nr)c.globalAlpha=.16;const zug=(q,f,w)=>{if(q.length<2)return;c.strokeStyle=f;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.beginPath();for(let[x,y]of q)c.lineTo(x,y);c.stroke();c.lineCap='butt'}
if(k===nr)zug(b,'#00000050',tol*2);zug(b,'#b8793a',13);zug(b,'#e2a45a',5);zug(k<nr?b:k===nr?b.slice(0,p+1):[],'#e9eef7',11);zug(k<nr?b:k===nr?b.slice(0,p+1):[],'#fff',4);for(let e of[b[0],b.at(-1)]){O(...e,20,k<nr?GRUEN:'#d9a24f');O(...e,9,'#0a2622')}c.globalAlpha=1})
let b=bahn[nr];if(b&&!I.down||p===0&&b){let[x,y]=b[p];OL(x,y,20+sin(t*7)*7,GELB,4);if(p===0)T('HIER',x,y-42,20,GELB,'center','Fat',5)}
bei(sp.x,sp.y,-.75,()=>{VI([0,0,14,-7,60,-9,60,9,14,7],heiss>.6?'#ff8a4a':'#cfd6e6');R(60,-13,36,26,'#7c869e',3);R(96,-18,170,36,lach>0?'#ff8d3a':'#2b62d8',12);R(266,-6,500,12,'#0c0e18')});if(I.down)O(sp.x,sp.y,6+zz(3),'#fff3b0')
T('PLATINE',34,92,17,'#fff','left','Bar');balken(118,82,230,20,1-schaden/100,schaden>65?ROT:GRUEN);T('HITZE',380,92,17,'#fff','left','Bar');balken(446,82,180,20,heiss,heiss>.6?ROT:'#ff9d3c')
if(lach>0)T(lach>1.05?'LACHFLASH KOMMT! ABSETZEN!':'LACHFLASH!',640,130,32,ROT,'center','Fat',7)}}}

/* 4 – Sicherungskasten: Muster merken, Schalter umlegen, mal mit Reihenfolge */
BAU.sicherung=G=>{
let s=G.s,namen=misch(['Herd','Aquarium','Erna TV','Kühlschrank','Klingel','Sebs PC','Keller','Flur','Bad','Balkon','Growbox','???']),fe=reihe(12,i=>({x:330+i%4*160,y:150+floor(i/4)*170,w:140,h:140,an:false,z:0,n:namen[i]})),st={i:0},runde=0,leben=3,ph='pause',pt=.5,ziel=[],k=0,ordn=false,zeigI=-1,treff=0,klicks=0;G.zeit=60
const neu=()=>{ordn=runde%2===1;let n=min(9,(ordn?2:3)+floor(runde/2)+s);ziel=misch(reihe(12,i=>i)).slice(0,n);fe.forEach(f=>f.an=false);k=0;ph='zeig';pt=0;zeigI=-1}
const dauer=()=>ordn?.35+ziel.length*(.62-s*.06):[2.1,1.9,1.7][s-1]
G.hinten(()=>{wand('#2b2a33','#15151d');for(let i=0;i<40;i++)R(V.l+i%10*170+(floor(i/10)%2)*80,70+floor(i/10)*160,160,150,'#ffffff05',3);R(292,104,708,574,'#59616f',14);R(304,116,684,550,'#8d96a5',10);T('HAUS ÖLBERG  ·  BAUJAHR EGAL',646,132,17,'#2b3042','center','Bar');for(let y of[120,260,420,600]){R(180,y,115,10,'#d7872f',5);R(1000,y+8,V.r-1000,10,'#2f7fd7',5)}})
return{z:()=>({ph,ziel,k,ordn,fe,st}),
tick(dt){pt+=dt;G.info=`Runde ${min(runde+1,4)}/4   ·   Versuche ${leben}`
fe.forEach((f,i)=>f.z+=((f.an?1:0)-f.z)*min(1,dt*20))
if(ph==='pause'){G.zeit+=dt;if(pt>.9)neu();return}
if(ph==='zeig'){if(ordn){let i=floor((pt-.35)/(.62-s*.06));if(i!==zeigI&&i>=0&&i<ziel.length){zeigI=i;ton(330*1.122**(i*2),.22,.07,'triangle',0,1)}}else if(zeigI<0){zeigI=0;[330,415,494].forEach((h,i)=>ton(h,.5,.04,'triangle',i*.05,1))}if(pt>dauer()){ph='ein';pt=0;ton(140,.12,.08,'square')}return}
let i=wahl(fe,st);if(i<0)return;let f=fe[i],m=[f.x+70,f.y+70];klicks++;if(f.an)return ton(200,.05,.03)
if(ordn?ziel[k]===i:ziel.includes(i)){f.an=true;k++;treff++;ton(330*1.122**(k*2),.18,.07,'triangle',0,1);krach(.04,.2,1600);G.funken(...m,8,[GELB,'#fff']);G.wackel(3)
if(k>=ziel.length){G.gut(646,380,aus(['LICHT!','STROM DA!','LÄUFT!']));runde++;if(runde>=4)return G.ende(true,55+leben*9+min(18,G.zeit*.8));ph='pause';pt=0}}
else{leben--;G.mies(...m,ordn&&ziel.includes(i)?'FALSCHE REIHENFOLGE!':'BZZZT!');G.funken(...m,30,['#bfefff','#fff',BLAU],{v:480});fe.forEach(f=>f.an=false);if(leben<=0)return G.ende(false,runde/4*45);if(f.n==='Erna TV')G.sag('Meine Sendung! Jungens!','erna');ph='pause';pt=0}},
mal(t){let zeig=ph==='zeig';fe.forEach((f,i)=>{let q=ziel.indexOf(i),lit=zeig&&q>=0&&(ordn?q===zeigI&&(pt-.35)%(.62-s*.06)<.5:pt>.15),x=f.x,y=f.y;R(x,y+4,f.w,f.h,'#3a4152',10);R(x,y,f.w,f.h,lit?'#fff3a6':f.an?'#e9f7d8':'#e4e7ee',10);if(lit){c.globalAlpha=.35;O(x+70,y+62,92,GELB);c.globalAlpha=1}
R(x+45,y+16,50,86,'#1c202e',8);let h=mix(60,20,f.z);R(x+49,y+h,42,38,lit?GELB:f.an?GRUEN:ROT,6);R(x+54,y+h+16,32,4,'#0005');T(f.n,x+70,y+122,17,'#2b3042','center','Bar');if(lit&&ordn)T(q+1+'',x+70,y+58,58,'#fff','center','Fat',10)
if(ph==='ein'&&i===st.i)rahmen(f,t,12)})
if(ph==='ein'){T(ordn?`REIHENFOLGE!  ${k}/${ziel.length}`:`WELCHE WAREN AN?  ${k}/${ziel.length}`,646,684-6,24,GELB,'center','Fat',6);if(ordn)T('1 2 3 …',150,380,34,GELB,'center')}
if(zeig)T(ordn?'REIHENFOLGE MERKEN!':'MERKEN!',150,330,ordn?21:34,GELB,'center','Fat',6);let e=ph!=='zeig'&&runde/4;bei(1130,380,0,()=>{O(0,0,52+sin(t*3)*2,`rgba(255,220,57,${.08+runde*.14})`);O(0,0,34,runde?GELB:'#3a3f52');R(-13,30,26,24,'#9aa3b5',4);gesicht(0,-4,26,.3+runde*.2,t)})}}}

/* 5 – Kabel drehen, Strom vom Stecker zu allen Lampen */
BAU.kabel=G=>{
let s=G.s,sp=[5,6,7][s-1],ze=s>2?5:4,N=sp*ze,gr=min(112,540/ze),x0=640-sp*gr/2,y0=376-ze*gr/2,fe=reihe(N,i=>({x:x0+i%sp*gr+3,y:y0+floor(i/sp)*gr+3,w:gr-6,h:gr-6,m:0,a:0,z:0,an:false})),st={i:0},zuege=0,RI=[[0,-1],[1,0],[0,1],[-1,0]],q0=zi(ze)*sp,la,guen=null,guIn=s>1?9:1e9,fertig=0
G.zeit=[60,62,66][s-1]
// Zufallsbaum über alle Felder: dadurch immer lösbar
let offen=[q0],da=new Set(offen);while(offen.length){let i=zz()<.7?offen.at(-1):aus(offen),n=misch([0,1,2,3]).find(d=>{let x=i%sp+RI[d][0],y=floor(i/sp)+RI[d][1];return x>=0&&y>=0&&x<sp&&y<ze&&!da.has(y*sp+x)});if(n===undefined){offen.splice(offen.indexOf(i),1);continue}let j=i+RI[n][0]+RI[n][1]*sp;fe[i].m|=1<<n;fe[j].m|=1<<(n+2)%4;da.add(j);offen.push(j)}
fe[q0].m|=8;la=misch(reihe(ze,i=>i)).slice(0,s>1?3:2).sort().map(r=>({r,i:r*sp+sp-1,an:false}));la.forEach(l=>fe[l.i].m|=2)
const dreh=(m,n)=>{for(;n-->0;)m=(m<<1|m>>3)&15;return m}
function fluss(){fe.forEach(f=>f.an=false);let q=fe[q0].m&8?[q0]:[];if(q[0]!==undefined)fe[q0].an=true;while(q.length){let i=q.pop();for(let d=0;d<4;d++)if(fe[i].m>>d&1){let x=i%sp+RI[d][0],y=floor(i/sp)+RI[d][1],j=y*sp+x;if(x>=0&&y>=0&&x<sp&&y<ze&&!fe[j].an&&fe[j].m>>(d+2)%4&1){fe[j].an=true;q.push(j)}}}let neu=0;la.forEach(l=>{let a=fe[l.i].an&&!!(fe[l.i].m&2);if(a&&!l.an)neu=l;l.an=a});return neu}
const loes=fe.map(f=>f.m);do fe.forEach(f=>f.m=dreh(f.m,zi(4)));while(fluss()||la.some(l=>l.an))
fe.forEach(f=>f.bild=f.m)
G.hinten(()=>{wand('#33283a','#1a1622');R(x0-26,y0-26,sp*gr+52,ze*gr+52,'#0c0e18',16);R(x0-16,y0-16,sp*gr+32,ze*gr+32,'#1d2338',10);fe.forEach(f=>R(f.x,f.y,f.w,f.h,'#2a3150',9))})
return{z:()=>({fe,loes,st,la}),
tick(dt){G.info=`Lampen ${la.filter(l=>l.an).length}/${la.length}   ·   Drehungen ${zuege}`
for(let f of fe)f.a+=(0-f.a)*min(1,dt*16)
let i=wahl(fe,st),r=I.b&&(st.drauf||!I.tap.has('M2'))?st.i:-1;if(i>=0||r>=0){let k=i>=0?i:r,f=fe[k],v=i>=0?1:3;f.m=dreh(f.m,v);f.a-=(v===1?1:-1)*PI/2;zuege++;krach(.03,.1,3000,0,'highpass');ton(260+zi(4)*40,.05,.04,'square');let n=fluss();if(n)G.gut(x0+sp*gr+60,y0+(n.r+.5)*gr,'LAMPE AN!')
if(la.every(l=>l.an))return G.ende(true,52+G.zeit*1.1)}
guIn-=dt;if(guIn<0&&!guen){let frei=fe.map((f,i)=>i).filter(i=>!fe[i].an&&fe[i].m!==15);if(frei.length){let k=aus(frei);guen={x:-60,y:fe[k].y+gr*.5,k,biss:0};guIn=zz(10,14)-s;ton(1800,.05,.03,'square');ton(2100,.05,.03,'square',.08)}}
if(guen){guen.x+=dt*420;let f=fe[guen.k];if(!guen.biss&&guen.x>f.x+gr/2){guen.biss=1;if(!f.an){f.m=dreh(f.m,1);f.a-=PI/2;fluss();G.text('KNABBER!',f.x+gr/2,f.y,'#ffb0c8',24);ton(1500,.1,.05,'square');G.sag('Günther! Aus! Das ist nicht deins!')}}if(guen.x>1360)guen=null}},
mal(t){for(let f of fe){let mx=f.x+f.w/2,my=f.y+f.h/2;bei(mx,my,f.a,()=>{for(let[fa,b]of[['#0b0d17',26],[f.an?GELB:'#7c86a8',16],[f.an?'#fffbe0':'#a9b2cf',5]]){c.strokeStyle=fa;c.lineWidth=b;c.lineCap='round';c.lineJoin='round';c.beginPath();for(let d=0;d<4;d++)if(f.m>>d&1){c.moveTo(0,0);c.lineTo(RI[d][0]*(gr/2-3),RI[d][1]*(gr/2-3))}c.stroke()}c.lineCap='butt';let n=[0,1,2,3].filter(d=>f.m>>d&1);if(n.length===1)O(0,0,15,f.an?'#ff9d3c':'#4b5578');if(f.an)for(let d of n){let q=(t*1.4+d*.25)%1;O(RI[d][0]*q*gr*.45,RI[d][1]*q*gr*.45,4,'#fff')}})}
let y=y0+(q0/sp+.5)*gr;R(V.l,y-9,x0-V.l-14,18,GELB);R(x0-92,y-30,66,60,'#e9edf5',10);R(x0-28,y-20,16,9,'#8d96a5');R(x0-28,y+11,16,9,'#8d96a5');T('SAFT',x0-59,y,18,'#2b3042','center')
la.forEach(l=>{let x=x0+sp*gr+66,y=y0+(l.r+.5)*gr;R(x-52,y-8,26,16,'#7c86a8');if(l.an){c.globalAlpha=.25+.05*sin(t*9);O(x,y,72,GELB);c.globalAlpha=1}O(x,y,31,l.an?'#fff3a6':'#3b4260');gesicht(x,y-4,24,l.an?1:.15,t+l.r)})
if(fe[st.i])rahmen(fe[st.i],t,9);if(guen)bei(guen.x,guen.y+sin(t*30)*3,0,()=>{O(0,0,22,'#b9bfce',14);O(20,-4,12,'#b9bfce');O(16,-15,8,'#ffb0c8');O(24,-6,2.5,'#111');c.strokeStyle='#ffb0c8';c.lineWidth=4;c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(-44,-20+sin(t*20)*8,-58,4);c.stroke()})}}}

/* 6 – Erfundenes Terminal: fehlende Zahl der Reihe erkennen, Walze stoppen */
BAU.hacken=G=>{
let s=G.s,n=4+s,wa=[],akt=0,spur=0,ruhe=0,log=[],logT=0,matrix=reihe(46,()=>({x:zz(-300,1580),y:zz(720),v:zz(60,220),z:zi(99)}));G.zeit=[55,58,60][s-1];G.cursor=false
const LOG=['> kaffee.exe gestartet','> suche firewall … gefunden: aus Pappe','> frage Drucker nach dem Weg','> tarne mich als Toaster','> passwort1234 … ernsthaft?','> Chefin hat 9.412 ungelesene Mails','> Zählerstände: gelogen','> öffne katzen.mp4 zur Ablenkung','> Kantine heute: Linsensuppe','> lösche Browserverlauf von Seb','> Lüfter bitte leiser']
const folge=()=>{let a=1+zi(9),k=2+zi(6),art=zi(s===1?3:s===2?5:6);if(art===0)return[a,a+k,a+2*k,a+3*k];if(art===1)return[a+3*k+k,a+3*k,a+2*k,a+k];if(art===2)return[1+a%4,(1+a%4)*2,(1+a%4)*4,(1+a%4)*8];if(art===3){let b=1+a%5;return[b*b,(b+1)**2,(b+2)**2,(b+3)**2]}if(art===4)return[a,a+k,a+1,a+1+k,a+2];let b=1+a%5,q=[a%4+1,b];while(q.length<5)q.push(q.at(-1)+q.at(-2));return q}
for(let i=0;i<n;i++){let f=folge(),l=f.pop(),z=new Set([l]);while(z.size<7){let v=l+zz(-9,10)|0;z.add(v<0||z.has(v)?zi(80):v)}wa.push({f,l,z:misch([...z]),p:zz(7),v:[2.1,2.6,3.1][s-1]*(s>2&&i%2?-1:1),ok:false,rot:0})}
G.hinten(()=>{wand('#04110d','#020806');R(60,86,1160,586,'#0a1f19',14);RL(60,86,1160,586,'#1f7a5c',3,14);T('TALWERK ENERGIE  ·  NUR FÜR BEFUGTE  ·  WIRKLICH',640,112,18,'#3fae88','center','Bar')})
return{z:()=>({w:wa[akt],ruhe}),
tick(dt){G.info=`Ziffern ${akt}/${n}`;for(let m of matrix){m.y+=m.v*dt;if(m.y>740){m.y=-20;m.z=zi(99)}}logT-=dt;if(logT<0){logT=zz(1.6,3);log.push(aus(LOG));if(log.length>5)log.shift()}
let w=wa[akt];for(let q of wa){q.rot=max(0,q.rot-dt*2);if(q.ok)q.p+=(q.z.indexOf(q.l)-q.p)*min(1,dt*20)}if(ruhe>0){ruhe-=dt;return}
spur+=dt*.45;let alt=round(w.p);w.p+=w.v*dt;if(round(w.p)!==alt)ton(700+akt*60,.02,.018,'square',0,1);if(w.p>=7)w.p-=7;if(w.p<0)w.p+=7
if(I.hit){let i=(round(w.p)%7+7)%7,x=640+(akt-(n-1)/2)*150;if(w.z[i]===w.l){w.ok=true;w.p=i;G.gut(x,400,'TREFFER!');krach(.05,.15,2000);log.push('> Ziffer '+w.l+' geknackt');if(log.length>5)log.shift();akt++;ruhe=.45;if(akt>=n)return G.ende(true,100-spur*.55)}
else{spur+=[17,20,22][s-1];w.rot=1;ruhe=.5;G.mies(x,400,w.z[i]+'? NEE!');log.push('> ALARM: jemand kann kein Mathe');if(log.length>5)log.shift()}}
if(spur>=100)G.ende(false,akt/n*45)},
mal(t){c.globalAlpha=.22;for(let m of matrix)T(m.z+'',m.x,m.y,17,'#39ff9c','center','Bar');c.globalAlpha=1;let w=wa[akt]
if(w){R(250,140,780,96,'#06150f',10);RL(250,140,780,96,GRUEN,2,10);T(w.f.join('   ·   ')+'   ·',600,188,48,GRUEN,'center');bei(620+c.measureText(w.f.join('   ·   ')+'   ·').width/2+20,188,sin(t*6)*.12,()=>T('?',0,0,62,GELB,'center'))}
wa.forEach((q,i)=>{let x=640+(i-(n-1)/2)*150,a=i===akt;c.save();c.beginPath();c.roundRect(x-62,262,124,270,12);c.clip();R(x-62,262,124,270,q.rot>0?'#5a1420':q.ok?'#11442f':a?'#0f3528':'#0a1a15');let p=q.p;for(let d=-2;d<=3;d++){let j=floor(p)+d,y=397+(j-p)*84,k=abs(y-397);c.globalAlpha=a||q.ok?clamp(1.15-k/150):.13;T(q.ok&&k>30?'':q.z[(j%7+7)%7]+'',x,y,k<42?56:38,q.ok?GRUEN:k<42&&a?'#fff':'#5fbf98','center')}c.restore();RL(x-62,355,124,84,q.ok?GRUEN:a?GELB:'#1f7a5c',a?5:2,6);RL(x-62,262,124,270,a?GELB:'#1f7a5c',2,12)})
log.forEach((l,i)=>T(l,90,560+i*19,16,i===log.length-1?'#9dffd0':'#3fae88','left','Bar'));T('RÜCKVERFOLGUNG',760,572,18,spur>65?ROT:'#9dffd0','left','Bar');balken(766,592,420,30,spur/100,spur>65?ROT:'#ff9d3c');T(spur>65?'Die suchen schon das Haus!':spur>30?'Jemand hebt eine Augenbraue.':'Keiner merkt was.',760,646,17,'#9dffd0','left','Bar')}}}

/* 7 – Automatenspiel: Lord Super Krähe gegen Tauben */
const PIX={kraehe:['...y.y.y....','...yyyyy....','....kkkk....','...kkkwkoo..','b..kkkkkooo.','bkkkkkkk....','.kbbbbkkk...','..kbbbkk....','...kkkk.....','....o.o.....'],taube:['...ggg......','..gwgg......','oogggg......','...vvggg....','..gggdddgg..','..ggddddggg.','...gggggg.gg','....gggg....','....r.r.....'],pommes:['.y.y.y.','.y.yyy.','yyyyyy.','rrrrrrr','rwrrrwr','.rrrrr.','.rrrrr.']},PF={y:'#ffdc39',k:'#1d2140',b:'#4c62c9',w:'#ffffff',o:'#ff9d3c',g:'#a9b2c8',d:'#7c86a3',v:'#5fc79a',r:'#ff5b5e'}
const pixel=n=>{let p=PIX[n],k=document.createElement('canvas');k.width=p[0].length;k.height=p.length;let q=k.getContext('2d');p.forEach((z,y)=>[...z].forEach((f,x)=>{if(PF[f]){q.fillStyle=PF[f];q.fillRect(x,y,1,1)}}));return k}
BAU.zocken=G=>{
let s=G.s,bi={kraehe:pixel('kraehe'),taube:pixel('taube'),pommes:pixel('pommes')},p={x:280,y:380,r:0,inv:0,trip:0},herz=[5,5,5][s-1],feind=[],schuss=[],kr=[],bonus=[],punkte=0,spawn=1,boss=null,tot=0,kombo=0,st=reihe(70,()=>({x:zz(150,1130),y:zz(90,650),v:zz(30,170)})),ff=0,verl=0;G.zeit=62;G.zeiger=430;G.cursor=false;I.x=280;I.y=380
const bild=(k,x,y,g,w=0,rot=false)=>bei(x,y,w,()=>{c.imageSmoothingEnabled=false;let b=bi[k];if(rot)c.globalAlpha=.55;c.drawImage(b,-b.width*g/2,-b.height*g/2,b.width*g,b.height*g);c.globalAlpha=1})
const treffer=()=>{if(p.inv>0)return;herz--;verl++;p.inv=1.4;kombo=0;G.mies(p.x,p.y,'KRAAAH!');G.funken(p.x,p.y,16,['#1d2140','#4c62c9']);if(herz<=0)G.ende(false,min(45,punkte/60))}
G.hinten(()=>{wand('#2a1838','#120c1c');R(112,58,1056,634,'#0a0a12',34);R(128,72,1024,600,'#3b2a5c',26);R(150,84,980,580,'#0c1030',16)})
return{z:()=>({p,feind,kr,boss}),
tick(dt){G.info=`${String(punkte).padStart(6,'0')}   ·   ${'♥'.repeat(max(0,herz))}`;for(let q of st){q.x-=q.v*dt;if(q.x<152){q.x=1128;q.y=zz(90,650)}}
let ax=p.x,ay=p.y;p.x+=clamp(clamp(I.x,190,900)-p.x,-900*dt,900*dt);p.y+=clamp(clamp(I.y,115,632)-p.y,-900*dt,900*dt);p.r+=((p.y-ay)*.05-p.r)*min(1,dt*10);p.inv-=dt;p.trip-=dt;ff-=dt
if(I.down&&ff<0){ff=.15;for(let a of p.trip>0?[-.22,0,.22]:[0])schuss.push({x:p.x+30,y:p.y,vx:cos(a)*820,vy:sin(a)*820});ton(980,.05,.02,'square',0,.4)}
spawn-=dt;if(!boss&&spawn<0){let w=zi(3),y=zz(140,600),nn=w===0?3:1;spawn=[1.05,.88,.76][s-1]*(w===0?1.7:1);for(let i=0;i<nn;i++)feind.push({x:1160+i*58,y,y0:y,art:w,t:i*.4,hp:w===2?4:1,g:w===2?7:4,v:[190,240,150][w]+s*22,f:zz(1,2.6)})}
if(!boss&&(G.t>25||tot>=20+s*4)){boss={x:1250,y:370,hp:26+s*9,m:26+s*9,t:0,f:1.4,hau:0};G.text('DIE OBERTAUBE!',640,240,ROT,54);G.wackel(14);[110,104,98].forEach((h,i)=>ton(h,.4,.12,'sawtooth',i*.3,.8));G.sag('Endlich! Eine würdige Gegnerin!','kraehe')}
for(let f of feind){f.t+=dt;f.x-=f.v*dt;f.y=f.art===1?f.y0+(p.y-f.y0)*clamp(f.t*.45):f.y0+sin(f.t*3)*46;f.y=clamp(f.y,110,640);f.f-=dt;if(f.f<0&&f.x>p.x+160&&f.x<1120){f.f=zz(2.2,4)-s*.3;let a=atan2(p.y-f.y,p.x-f.x);kr.push({x:f.x-20,y:f.y,vx:cos(a)*(170+s*30),vy:sin(a)*(170+s*30)})}if(hypot(f.x-p.x,(f.y-p.y)*1.1)<f.g*6+10){f.hp=0;f.ramm=1;treffer()}}
if(boss&&boss.hp>0){let b=boss;b.t+=dt;b.hau-=dt;b.x+=(960-b.x)*min(1,dt*1.6);b.y=370+sin(b.t*.9)*170;b.f-=dt;if(b.f<0){b.f=[1.5,1.25,1.05][s-1];let n=2+s,w=floor(b.t)%2;if(w)for(let i=0;i<n;i++){let a=PI+(i-(n-1)/2)*.27;kr.push({x:b.x-60,y:b.y,vx:cos(a)*230,vy:sin(a)*230})}else{let a=atan2(p.y-b.y,p.x-b.x);for(let i=0;i<1+s;i++)kr.push({x:b.x-60,y:b.y,vx:cos(a)*(190+i*45),vy:sin(a)*(190+i*45)})}ton(210,.2,.07,'square',0,.6)}if(hypot(b.x-p.x,b.y-p.y)<95)treffer()}
for(let q of schuss){q.x+=q.vx*dt;q.y+=q.vy*dt;for(let f of feind)if(!q.weg&&f.hp>0&&abs(q.x-f.x)<f.g*7&&abs(q.y-f.y)<f.g*6){q.weg=1;f.hp--;G.funken(q.x,q.y,3,'#fff',{v:120,r:3});if(f.hp<=0){tot++;kombo++;let w=(f.g>4?300:100)*(1+floor(kombo/8));punkte+=w;G.text('+'+w,f.x,f.y,GELB,22);G.funken(f.x,f.y,14,['#a9b2c8','#fff','#5fc79a'],{g:160});ton(400,.12,.06,'square',0,.3);krach(.09,.08,1500);if(tot%11===5)bonus.push({x:f.x,y:f.y})}}
if(boss&&!q.weg&&boss.hp>0&&abs(q.x-boss.x)<78&&abs(q.y-boss.y)<62){q.weg=1;boss.hp--;boss.hau=.08;punkte+=20;G.funken(q.x,q.y,3,['#fff','#a9b2c8'],{v:180});if(boss.hp%4===0)ton(160,.06,.05,'square');if(boss.hp<=0){punkte+=5000;for(let i=0;i<4;i++)G.funken(boss.x+zz(-50,50),boss.y+zz(-50,50),24,['#a9b2c8',GELB,ROT,'#fff'],{v:480,g:200,l:1.4});G.wackel(24);G.ende(true,100-verl*12-max(0,25-G.zeit)*.6);return}}}
for(let k of kr){k.x+=k.vx*dt;k.y+=k.vy*dt;if(hypot(k.x-p.x,k.y-p.y)<18){k.weg=1;treffer()}}for(let b of bonus){b.x-=80*dt;if(hypot(b.x-p.x,b.y-p.y)<44){b.weg=1;p.trip=8;G.gut(b.x,b.y,'POMMES!')}}
const drin=q=>!q.weg&&q.x>120&&q.x<1330&&q.y>70&&q.y<680;feind=feind.filter(f=>f.hp>0&&f.x>140);schuss=schuss.filter(q=>drin(q)&&q.x<1130);kr=kr.filter(drin);bonus=bonus.filter(drin)},
nach(){if(boss&&boss.hp<=0){boss.y+=5;boss.t+=.1}},
mal(t){c.save();c.beginPath();c.roundRect(150,84,980,580,16);c.clip();for(let q of st)R(q.x,q.y,q.v/16,2,q.v>100?'#8ea4e0':'#46508a');for(let i=0;i<14;i++){let x=((i*92-t*46)%1290+1290)%1290;R(x+50,664-60-i*37%90,70,160,'#151a44');for(let j=0;j<3;j++)R(x+62+j*18,664-46-i*37%90,8,10,(i+j)%3?'#2a3270':GELB)}R(150,590,980,5,'#3b4688')
for(let q of schuss)R(q.x-9,q.y-3,18,6,GELB);for(let b of bonus)bild('pommes',b.x,b.y+sin(t*6)*5,6);for(let f of feind)bild('taube',f.x,f.y,f.g,sin(f.t*9)*.12);if(boss){bild('taube',boss.x,boss.y,14,sin(boss.t*3)*.08,boss.hau>0);R(boss.x-62,boss.y-104,60,12,ROT);T('CHEFIN',boss.x-32,boss.y-98,12,'#fff','center')}for(let k of kr){O(k.x,k.y,9,'#6b4320');O(k.x-2,k.y-2,5,'#e8b26a')}
if(!(p.inv>0&&floor(t*16)%2)&&herz>0){bild('kraehe',p.x,p.y+sin(t*14)*3,5.4,p.r);bei(p.x-10,p.y+4,sin(t*(I.down?26:16))*.7,()=>VI([0,0,-34,-20,-18,6],'#4c62c9'))}
if(boss&&boss.hp>0){T('OBERTAUBE GERTRUD',640,110,20,'#fff','center');balken(440,124,400,18,boss.hp/boss.m,ROT)}if(p.trip>0)balken(170,640,150,14,p.trip/8,GELB)
c.globalAlpha=.13;for(let y=84;y<664;y+=4)R(150,y,980,2,'#000');c.restore()}}}

/* 8 – Mehrere Pfannen gleichzeitig */
BAU.kochen=G=>{
let s=G.s,n=s>2?4:3,ziel=[9,12,16][s-1],zone=[[.64,.94],[.67,.92],[.7,.91]][s-1],fertig=0,kohle=0,serie=0,gesamt=0,st={i:0},ES=[['Reibekuchen','#e0a33c','#b06a1c'],['Spiegelei','#fff7e2','#ffc83a'],['Bratwurst','#d08a5a','#8c4526'],['Pfannkuchen','#f2cf86','#c98a36'],['Gemüse','#7fc75a','#d6503a']],pf=reihe(n,i=>({x:640+(i-(n-1)/2)*[330,330,285][s-1]-125,y:285,w:250,h:290,e:null,wart:.3+i*.8,g:0,seite:0,v:0,fl:0})),teller=[],gast=['El Laküe','Seb','Krähe','Ziege','Mike','Ayhmed','Lakrümeli','Oma Erna'];G.zeit=[55,56,58][s-1]
G.hinten(()=>{wand('#5a3b44','#2c1e2a');for(let i=0;i<14;i++)for(let j=0;j<4;j++)R(V.l+i*130,70+j*52,124,46,(i+j)%2?'#73505a':'#684751',4);R(V.l,262,V.r-V.l,420,'#20242f');R(V.l,262,V.r-V.l,9,'#596075');R(V.l,640,V.r-V.l,90,'#151822');T('ERNAS KÜCHE. HÄNDE WASCHEN!',640,92,22,'#ffffff40','center')})
return{z:()=>({pf,zone}),
tick(dt){G.info=`Teller ${fertig}/${ziel}   ·   Verkohlt ${kohle}/4`;let w=wahl(pf,st);for(let i=0;i<n;i++)if(I.tap.has('Digit'+(i+1))||I.tap.has('Numpad'+(i+1)))w=st.i=i
pf.forEach((p,i)=>{let mx=p.x+125,my=p.y+125;if(p.fl>0){p.fl-=dt*2.2;if(p.fl<=0){krach(.18,.09,5000,0,'highpass');G.funken(mx,my,6,'#ffe9a8',{v:140,r:3})}return}
if(!p.e){p.wart-=dt;if(p.wart<0){p.e=aus(ES);p.g=0;p.seite=0;p.v=1/(zz(3.6,5.6)-s*.45);krach(.25,.07,5000,0,'highpass')}else if(w===i)ton(200,.05,.03);return}
p.g+=p.v*dt;if(p.g>zone[0]&&!p.ruf){p.ruf=1;ton(720+i*110,.08,.05,'triangle',0,1)}if(p.g>zone[1]&&zz()<dt*14)G.rauch(mx+zz(-40,40),my-10,1,'#777d8c')
if(w===i){if(p.g<zone[0]){serie=0;G.text('NOCH ROH!',mx,my-40,BLAU,26);ton(240,.1,.05,'square');p.g=max(0,p.g-.06)}else{let q=1-abs(p.g-(zone[0]+zone[1])/2)/((zone[1]-zone[0])/2+.1);gesamt+=clamp(q);p.ruf=0;serie++;if(!p.seite){p.seite=1;p.g=0;p.fl=1;p.v*=1.12;ton(500,.14,.05,'triangle',0,1.8);G.text(serie>5?'HOPP! x'+serie:'HOPP!',mx,my-60,GELB,28)}else{fertig++;teller.push({e:p.e,t:0});if(teller.length>9)teller.shift();G.gut(mx,my-50,aus(['LECKER!','GOLDBRAUN!','RAUS DAMIT!']));if(fertig%4===0)G.sag(aus(gast)+' will Nachschlag!');p.e=null;p.wart=zz(.35,.8);if(fertig>=ziel)return G.ende(true,56+gesamt/(ziel*2)*44-kohle*6)}}}
if(p.e&&p.g>1.22){p.e=null;p.wart=.9;p.ruf=0;kohle++;serie=0;G.mies(mx,my,'BRIKETT!');G.rauch(mx,my,14,'#4a4e5a');if(kohle>=4)G.ende(false,fertig/ziel*45)}});teller.forEach(q=>q.t+=dt)},
mal(t){teller.forEach((q,i)=>{let x=250+i*95,k=min(1,q.t*4);bei(x,mix(300,214,k),0,()=>{O(0,8,42,'#0004',14);O(0,0,40,'#f4f6fb',15);O(0,-4,24,q.e[1],10);O(4,-6,10,q.e[2],5)})})
pf.forEach((p,i)=>{let x=p.x+125,y=p.y+125,b=p.e&&p.fl<=0?p.g:0;for(let j=0;j<12;j++){let a=j/12*TAU,h=14+sin(t*18+j*2)*6;O(x+cos(a)*82,y+sin(a)*82,h*.55,'#3f7dff');O(x+cos(a)*82,y+sin(a)*82,h*.25,'#bfe0ff')}
R(x-17,y+90,34,96,'#12141c',10);O(x,y,104,'#11131b');O(x,y,90,'#2d3240');O(x-26,y-28,30,'#ffffff0a')
if(p.e){let h=p.fl>0?sin((1-p.fl)*PI):0;let[n,f,g]=p.e,wk=p.fl>0?cos((1-p.fl)*PI*3):1,z=1+h*.5;if(h)O(x,y,52,'#0006');bei(x+(b?zz(-1,1):0),y-h*130,p.seite*.6,()=>{let r=b>zone[1]?'#3a2a22':p.seite&&p.fl<=.5?g:f;if(n==='Bratwurst'){R(-62,-17,124,34,r,17);for(let j=-1;j<2;j++)R(j*30-4,-13,7,26,'#5c2b16',3)}else if(n==='Gemüse')for(let j=0;j<9;j++)O(cos(j*2.4)*(12+j*4.4),sin(j*2.4)*(12+j*4.4),14,j%3?r:g);else{O(0,0,56,r);O(n==='Spiegelei'?8:0,0,n==='Spiegelei'?22:42,n==='Spiegelei'?b>zone[1]?'#6a4a1a':g:'#ffffff20')}},z,z*max(.12,abs(wk)));
let a0=-PI/2,ok=b>=zone[0]&&b<=zone[1];OL(x,y,114,'#0b0d17',14);OL(x,y,114,'#2f7a51',14,a0+zone[0]/1.22*TAU,a0+zone[1]/1.22*TAU);OL(x,y,114,ok?GRUEN:b>zone[1]?ROT:GELB,8,a0,a0+clamp(b/1.22)*TAU);T(n,x,y+148,20,'#fff','center','Fat',5)
if(ok){let k=1+sin(t*16)*.1;bei(x,y-140,0,()=>T(p.seite?'SERVIEREN!':'WENDEN!',0,0,32*k,GRUEN,'center','Fat',8))}else if(b>zone[1])T('SCHNELL!!',x+zz(-3,3),y-140,32,ROT,'center','Fat',8)}
T(i+1+'',x-96,y+94,24,i===st.i?GELB:GRAU,'center','Fat',5);if(i===st.i)OL(x,y,126+sin(t*8)*2,GELB,4)})}}}

/* 9 – Gießkanne: Pflegebalken im grünen Feld halten, Schnecken wegspülen */
BAU.giessen=G=>{
let s=G.s,n=s>2?4:3,NA=misch(['Uschi','Klaus-Dieter','Bob','Gitte','Horst']),pf=reihe(n,i=>({x:640+(i-(n-1)/2)*[320,310,262][s-1],w:zz(.42,.62),m:zz(.45,.6),m0:zz(TAU),ab:zz(.05,.075)+s*.008,gl:.72,n:NA[i],um:false,wip:0})),b=[.17,.145,.12][s-1],kx=640,tr=[],schn=[],schIn=6,giesst=0,kipp=0;G.zeit=[38,42,46][s-1];G.zeiger=560;G.cursor=false
G.hinten(()=>{wand('#3f7fae','#e9c48d');O(1080,170,60,'#fff3bd');for(let i=0;i<7;i++)O(V.l+i*260,520,190,'#5d9b5a',110);R(V.l,470,V.r-V.l,90,'#5a8f45');for(let i=0;i<24;i++)R(V.l+i*76,440,16,90,'#e6d9c2',4);R(V.l,468,V.r-V.l,12,'#e6d9c2');holz(590,'#8a5a34','#74492a');T('ZIEGES GARTEN  ·  CRONENBERG',640,92,20,'#ffffff90','center')})
return{z:()=>({pf,b,schn}),
tick(dt){let um=pf.filter(p=>p.um).length;G.info=`Glückliche Pflanzen ${n-um}/${n}   ·   noch durchhalten!`;kx+=(clamp(I.x,90,1190)-kx)*min(1,dt*13);giesst=I.down;kipp+=((giesst?1:0)-kipp)*min(1,dt*12);let ax=kx-62
if(giesst&&kipp>.6){for(let i=0;i<2;i++)tr.push({x:ax+zz(-16,16),y:226,v:zz(260,340)});if(zz()<dt*9)krach(.09,.022,3500,0,'bandpass')}
for(let q of tr){q.v+=900*dt;q.y+=q.v*dt;if(q.y>592){q.weg=1;if(zz()<.25)G.funken(q.x,590,1,'#bfe8ff',{v:120,r:2.5,l:.35,auf:60})}for(let k of schn)if(!k.weg&&k.y<1&&abs(q.x-k.x)<34&&q.y>550){k.weg2=1}}tr=tr.filter(q=>!q.weg)
for(let p of pf){if(p.um)continue;p.m=.52+sin(G.t*(.16+s*.05)+p.m0)*.17;p.wip+=dt;if(giesst&&kipp>.6&&abs(ax-p.x)<78){p.w+=dt*.36;p.nass=.4}p.nass=max(0,(p.nass||0)-dt);p.w=clamp(p.w-p.ab*dt,0,1);let gut=abs(p.w-p.m)<=b;p.gl=clamp(p.gl+dt*(gut?.09:-.105-s*.012));if(gut&&!p.war){ton(560,.08,.03,'triangle',0,1.3)}p.war=gut
if(p.gl<=0){p.um=true;G.mies(p.x,430,p.n+' SCHMOLLT!');G.sag('Oh nein. '+p.n+' redet nicht mehr mit uns.');if(pf.filter(p=>p.um).length>=2)return G.ende(false,G.t/G.zeitMax*45)}}
schIn-=dt;if(schIn<0){schIn=zz(5,8)-s;let z=aus(pf.filter(p=>!p.um)),d=aus([-1,1]);schn.push({x:d>0?-40:1320,z,d,y:0});G.text('SCHNECKE!',d>0?110:1170,540,'#ff9d3c',26);ton(180,.2,.05,'triangle',0,1.6)}
for(let k of schn){if(k.weg2){k.x-=k.d*dt*700;k.r=(k.r||0)-k.d*dt*14;if(!k.gez){k.gez=1;G.gut(k.x,540,'HUIII!')}if(k.x<-80||k.x>1360)k.weg=1}else{k.x+=k.d*dt*(74+s*16);if(abs(k.x-k.z.x)<56){k.weg=1;if(!k.z.um){k.z.gl=max(.05,k.z.gl-.28);G.mies(k.z.x,470,'MAMPF!')}}}}schn=schn.filter(k=>!k.weg)},
zeitAus(){let l=pf.filter(p=>!p.um);G.ende(true,35+l.reduce((a,p)=>a+p.gl,0)/n*65)},
mal(t){for(let p of pf){let x=p.x,l=p.um?0:p.gl,h=150*(p.um?.55:.75+.25*l),wi=sin(t*1.7+x)*.05+(p.um?.55:0);bei(x,512,wi,()=>{c.strokeStyle='#3f7d35';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(10,-h*.5,0,-h);c.stroke();c.lineCap='butt';let f=p.um?'#8b8a4a':l>.4?'#58b04a':'#9aa845';for(let i=0;i<4;i++)for(let d of[-1,1])bei(0,-h*(.25+i*.22),d*(.35+.5*l+(p.nass?.12*sin(t*20):0))-(d>0?.5:-.5)+(d>0?0:PI),()=>{O(38-i*4,0,38-i*5,f,14-i);L(6,0,64-i*8,0,'#ffffff30',2)});O(0,-h,35,f);O(0,-h,29,p.um?'#a5a35c':'#7ed067');gesicht(0,-h-5,28,l,t+x)})
VI([x-62,506,x+62,506,x+48,592,x-48,592],'#c4643a');R(x-68,500,136,20,'#d97a4c',4);T(p.n,x,556,p.n.length>7?17:22,'#fff','center')
let bx=x+82,by=300,bh=200;R(bx,by,30,bh,'#0d1522e0',6);R(bx+3,by+bh*(1-p.m-b),24,bh*b*2,'#3fbf6e');R(bx+3,by+bh*(1-p.w),24,bh*p.w,abs(p.w-p.m)<=b?'#69c9ff':p.w>p.m?'#3b57d8':'#d8a13b99');R(bx-5,by+bh*(1-p.w)-3,40,6,'#fff');if(!p.um&&abs(p.w-p.m)>b)T(p.w<p.m?'DURST!':'STOPP!',bx+14,by-20,20,ROT,'center','Fat',5);balken(x-60,602,120,14,l,l>.4?GRUEN:ROT)}
for(let q of tr)R(q.x-2,q.y-8,4,14,'#8fdcff');for(let k of schn)bei(k.x,574-(k.weg2?26:0),k.r||0,()=>{c.scale(k.d,1);R(-34,6,72,12,'#d8b27a',6);O(-6,-4,21,'#a8623a');OL(-6,-4,13,'#7c4526',4);O(-6,-4,5,'#7c4526');O(36,2,9,'#d8b27a');L(38,-4,44,-20,'#d8b27a',3);O(44,-21,4,'#222')})
bei(kx,170,-kipp*.55,()=>{R(-34,-30,80,66,'#d7413f',8);R(-34,-30,80,10,'#ff7a70',5);OL(52,2,30,'#b0322f',9,-1.4,1.5);VI([-34,16,-34,30,-84,-14,-78,-24],'#b0322f');VI([-76,-34,-94,-8,-88,-2,-70,-28],'#ff7a70');T('H2O',6,8,20,'#fff','center')});c.setLineDash([5,10]);L(kx-62,232,kx-62,500,'#ffffff40',2);c.setLineDash([])}}}

/* 10 – Einkaufen: wandernde Regale, Zettel, Budget, hilfsbereiter Lakrümeli */
BAU.einkaufen=G=>{
let s=G.s,WA=[['Milch','#dff1ff','#3a7bd5'],['Brot','#c98a4b','#6d421c'],['Eier','#f3e2c4','#a5713a'],['Käse','#ffd24a','#b07a00'],['Nudeln','#ffe08a','#d6403f'],['Cola','#a3202b','#fff'],['Kaffee','#5b3a29','#ffdc39'],['Klopapier','#f7f8fc','#8a93ad'],['Chips','#ff8d3a','#5a1c00'],['Pizza','#e05a3a','#fff0c0'],['Bananen','#ffe135','#5b4a00'],['Seife','#ffb0d8','#8a2b62'],['Gurke','#5fb04a','#113a10'],['Tee','#9fd0a0','#1f4b2a']],mm=misch(WA.map((_,i)=>i)),brauch=mm.slice(0,4+s).map(k=>({k,ok:false})),korb=[],it=[],TK=['USB-Kabel','Gehäuselüfter','LED-Streifen','Mauspad','Netzwerkkarte'],st={i:0},lak=null,lakIn=9-s,zurueck=0
let ware=[];for(let b of brauch){let p=round(zz(8,22))/10;b.p=p;ware.push([b.k,p,1],[b.k,p+round(zz(12,24))/10,0])}while(ware.length<21){let k=aus(mm.slice(4+s));ware.push([k,round(zz(9,34))/10,zz()<.35])}
ware=misch(ware);let rl=[0,1,2].map(r=>({v:(r%2?-1:1)*zz(48,66)*(1+s*.18)}));ware.forEach(([k,p,a],i)=>it.push({k,p,a,r:i%3,o:floor(i/3)*150,x:0,y:114+i%3*158,w:112,h:118,weg:false,da:true}));let person={x:0,y:560,w:120,h:110,weg:true,p:1.2};it.push(person)
let geld=round((brauch.reduce((a,b)=>a+b.p,0)+[4.2,3.4,2.6][s-1])*10)/10,start=geld;G.zeit=[56,58,60][s-1]
G.hinten(()=>{wand('#dfe4ea','#aab2c0');R(20,84,890,480,'#5d6679',8);for(let r=0;r<3;r++){R(30,92+r*158,870,144,'#39415a');R(24,232+r*158,882,16,'#c9d0dc')}R(V.l,600,V.r-V.l,130,'#c2c8d3');for(let i=0;i<22;i++)R(V.l+i*90,600,2,120,'#adb4c2');bei(1080,340,.02,()=>{R(-150,-248,304,480,'#0003');R(-155,-252,304,480,'#fffbe9');for(let i=0;i<13;i++)R(-145,-180+i*32,284,1,'#9fc3e6');R(-120,-252,2,480,'#f09aa0');T('EINKAUFSZETTEL',0,-222,28,'#2b3042','center')})})
const nimm=(f,x,y)=>{geld=round((geld-f.p)*100)/100}
return{z:()=>({it,brauch,st,lak,geld}),
tick(dt){G.info=`Kasse: ${euro(geld)}`;for(let f of it){if(f===person)continue;f.o+=rl[f.r].v*dt;let q=((f.o%1050)+1050)%1050;f.x=q-132;f.weg=!f.da||f.x<20||f.x>800}
if(st.i!=null&&it[st.i]?.weg&&!I.maus&&it[st.i].da&&it[st.i]!==person){it[st.i].x=clamp(it[st.i].x,30,790)}
lakIn-=dt;if(lakIn<0&&!lak){lakIn=zz(12,16)-s;lak={x:-120,n:aus(TK),nein:false,ab:false};person.weg=false;G.sag(`Guck mal, ${lak.n}! Im Angebot!`,'lakruemeli');ton(620,.1,.05,'triangle');ton(820,.12,.05,'triangle',.1)}
if(lak){lak.x+=dt*(lak.ab?520:[230,265,300][s-1]);person.x=lak.x-60;if(!lak.ab&&lak.x>850){lak.ab=true;person.weg=true;if(geld>=person.p){geld=round((geld-person.p)*100)/100;korb.push({n:lak.n,p:person.p,tech:true});G.mies(850,560,lak.n+' IM WAGEN!')}}if(lak.x>1420){lak=null;person.weg=true}}
let w=wahl(it,st);if(w>=0){let f=it[w],mx=f.x+56,my=f.y+50;if(f===person){lak.ab=lak.nein=true;person.weg=true;G.gut(mx,my,'NEE, DIGGA!');G.sag('Aber der blinkt doch!','lakruemeli')}
else if(f.p>geld+.001){G.mies(mx,my,'ZU TEUER!');G.sag('Leg was zurück: '+(I.maus?'Rechtsklick':'R oder X')+'!')}
else{let b=brauch.find(b=>b.k===f.k&&!b.ok);geld=round((geld-f.p)*100)/100;f.da=false;f.weg=true;korb.push({f,b,p:f.p,n:WA[f.k][0]});krach(.05,.1,2500);if(b){b.ok=true;G.gut(mx,my,f.a?'SCHNÄPPCHEN!':'IM KORB!')}else{G.text('STEHT NICHT DRAUF!',mx,my,'#ff9d3c',24);ton(200,.15,.06,'square')}
if(brauch.every(b=>b.ok))return G.ende(true,50+G.zeit*.7+geld/start*60)}}
if(I.b&&korb.length){let k=korb.pop();geld=round((geld+k.p)*100)/100;if(k.f)k.f.da=true;if(k.b)k.b.ok=false;G.text('ZURÜCK: '+k.n,1050,600,BLAU,22);ton(500,.08,.04,'triangle',0,.6)}
G.teil=brauch.filter(b=>b.ok).length/brauch.length*45},
mal(t){c.save();c.beginPath();c.rect(30,84,870,486);c.clip();it.forEach((f,i)=>{if(f===person||!f.da)return;let[n,a,b]=WA[f.k],x=f.x,y=f.y;if(x<-110||x>910)return;R(x+10,y+4,92,82,'#0004',9);if(n==='Bananen'){for(let j=-1;j<2;j++)OL(x+56+j*9,y+16,46,a,13,.6,2.3)}else if(n==='Eier'){R(x+8,y+42,96,38,b,8);for(let j=0;j<4;j++)O(x+23+j*22,y+40,11,a,15)}else if(n==='Cola'){R(x+38,y,36,82,a,10);R(x+46,y-6,20,12,'#eee',3);R(x+38,y+30,36,22,b)}else if(n==='Klopapier'){for(let[u,v]of[[32,24],[78,24],[32,62],[78,62]]){O(x+u,y+v,22,a);O(x+u,y+v,8,b)}}else if(n==='Käse'){VI([x+8,y+80,x+104,y+80,x+104,y+34],a);O(x+76,y+66,8,b);O(x+94,y+56,5,b)}else if(n==='Brot'){R(x+8,y+26,96,56,a,24);for(let j=0;j<3;j++)R(x+28+j*24,y+34,6,26,b,3)}else if(n==='Gurke'){bei(x+56,y+46,-.4,()=>R(-50,-14,100,28,a,14))}else{R(x+16,y+2,80,82,a,7);R(x+16,y+24,80,28,b,0);T(n,x+56,y+39,18,a,'center')}
R(x+8,y+86,96,30,f.a?GELB:'#fff',3);if(f.a)R(x+8,y+86,96,4,ROT);T(n.length>8?n.slice(0,8)+'.':n,x+56,y+76,15,'#fff','center','Fat',5);T(euro(f.p),x+56,y+103,20,f.a?'#a3202b':'#20273b','center');if(i===st.i&&!f.weg&&st.drauf!==false)rahmen(f,t)});c.restore()
bei(1080,340,.02,()=>brauch.forEach((b,i)=>{let y=-164+i*50;RL(-108,y-13,26,26,'#2b3042',3,4);if(b.ok){L(-104,y,-95,y+9,'#1f9b56',6);L(-95,y+9,-74,y-20,'#1f9b56',6)}T(WA[b.k][0],-64,y,27,b.ok?'#9aa1b0':'#2b3042','left','Bar');if(b.ok)L(-66,y,-64+c.measureText(WA[b.k][0]).width,y,'#d6403f',3)}))
bei(1080,340,.02,()=>{T('Budget übrig',-108,196,18,'#58617a','left','Bar');T(euro(geld),132,196,28,geld<1?ROT:'#1f9b56','right')})
if(lak){let x=lak.x,y=612+abs(sin(t*12))*-8;R(x-26,y-36,52,70,'#2f6fd0',14);R(x-22,y+30,16,34,'#2a2f40',4);R(x+6,y+30,16,34,'#2a2f40',4);O(x,y-58,25,'#e5b48f');VI([x-28,y-62,x-22,y-86,x+22,y-86,x+34,y-66,x-28,y-66],'#d6403f');gesicht(x+4,y-58,20,lak.nein?.2:1,t);if(!lak.nein){R(x+24,y-30,74,38,'#1a2036',5);T(lak.n.slice(0,8),x+61,y-11,14,floor(t*6)%2?MINT:GELB,'center','Bar')}if(!lak.ab){T('KLICK: NEIN SAGEN!',x,y-108,20,ROT,'center','Fat',6);if(it[st.i]===person)rahmen(person,t)}}
korb.slice(-9).forEach((k,i)=>{let x=950+i%5*52,y=628+floor(i/5)*30;R(x,y,48,26,k.f?WA[k.f.k][1]:'#1a2036',4);T(k.n.slice(0,6),x+24,y+14,12,k.f?WA[k.f.k][2]:MINT,'center','Bar')})}}}

/* 11 – Boxen: ansagen lassen, ausweichen, kontern */
BAU.boxen=G=>{
let s=G.s,ich=100,er=[190,230,270][s-1],erM=er,ph='lauer',pt=0,dau=1.2,art='l',weich=null,wt=0,sperre=0,treffer=0,puste=1,mx=0,my=0,hau=0,seite=1,finte=false,getr=0,neig=0,kombo=0,faust=0,ko=0,block=0;G.zeit=60;G.cursor=false
const holt=[1.05,.86,.72][s-1],RICHT={l:'r',r:'l',h:'u'},SAG={l:'VON LINKS!',r:'VON RECHTS!',h:'HOCH! DUCKEN!'}
G.hinten(()=>{wand('#31202a','#120d16');for(let i=0;i<60;i++){let x=V.l+zz(V.r-V.l),y=zz(190,330);O(x,y,20,'#1d141f');R(x-24,y+14,48,60,'#1d141f',14)}for(let x of[260,640,1020]){let g=c.createRadialGradient(x,60,10,x,60,330);g.addColorStop(0,'#fff2b066');g.addColorStop(1,'#fff2b000');R(x-330,60,660,400,g)}VI([V.l,720,V.l,560,240,430,1040,430,V.r,560,V.r,720],'#38507e');for(let i=0;i<3;i++)L(V.l,300+i*56,V.r,300+i*56,i===1?'#fff':ROT,7);T('MIKES HALLE  ·  OBERBARMEN',640,196,32,'#ffffff20','center')})
return{z:()=>({ph,art,weich,pt,dau}),
tick(dt){G.info=G.t<3?'Runde 1. Mike glaubt an dich.':kombo>2?`Kombo x${kombo}!`:'Ausweichen, dann kontern!';pt+=dt;wt-=dt;sperre-=dt;hau=max(0,hau-dt*6);getr=max(0,getr-dt*4);faust=max(0,faust-dt*5.5);puste=min(1,puste+dt*.34);neig+=((weich&&wt>0?weich==='l'?-1:weich==='r'?1:0:0)-neig)*min(1,dt*14)
mx=mx*(1-min(1,dt*7))+I.dx;my=my*(1-min(1,dt*7))+I.dy;let d=I.l||mx<-75?'l':I.r||mx>75?'r':I.u||my>70?'u':null;if(wt<=0)weich=null;if(d&&sperre<=0){weich=d;wt=.46;sperre=.52;mx=my=0;krach(.1,.05,900,0,'bandpass')}
if(ph==='lauer'){if(pt>dau){ph='holt';pt=0;art=aus(['l','r','h']);finte=s>1&&zz()<[0,.22,.32][s-1];dau=holt*zz(.92,1.1);ton(art==='h'?700:art==='l'?440:560,.12,.07,'square',0,1)}}
else if(ph==='holt'){if(finte&&pt>dau*.5){finte=false;art=aus(['l','r','h'].filter(a=>a!==art));pt=0;dau=max(.62,holt*.8);G.text('FINTE!',640,180,ROT,40);ton(900,.1,.07,'square',0,.6)}
if(pt>dau){ph='schlag';pt=0;if(weich===RICHT[art]&&wt>0){ph='offen';treffer=0;dau=[1.35,1.2,1.08][s-1];G.gut(640+(weich==='l'?-190:weich==='r'?190:0),500,aus(['WUSCH!','DANEBEN!','ZU LANGSAM!']));if(zz()<.3)G.sag(aus(['JETZT! Drauf da!','Schön! Wie Tanzen!','HAHA! Der hat Luft geboxt!']),'mike')}
else{ich-=[17,20,23][s-1];kombo=0;getr=1;G.mies(640,430,aus(['BUMM!','UFF!','KLATSCH!']));G.funken(640,480,14,['#c0202c','#ff5b5e'],{v:380});G.wackel(24);krach(.2,.25,500);dau=.75;if(ich<=0)return G.ende(false,(1-er/erM)*45);if(zz()<.4)G.sag('Atmen. Guck auf die Schulter!','mike')}}}
else if(ph==='schlag'){if(pt>dau){ph='lauer';pt=0;dau=zz(.35,.9)}}
else if(ph==='offen'){if(pt>dau||treffer>=5){ph='lauer';pt=0;dau=zz(.4,.95)}}
if(I.hit&&faust<.35){if(puste<.12)G.text('PUSTE!',640,600,BLAU,26);else{faust=1;seite=-seite;if(ph==='offen'){puste-=.05;treffer++;kombo++;let k=[7.5,7,6.5][s-1]*(treffer>=5?1.8:1);er-=k;hau=1;let x=640+seite*-26,y=290+zz(-25,30);G.funken(x,y,9,['#fff',GELB,'#ff8a80'],{v:340});G.text(treffer>=5?'WUMMS!':aus(['ZACK','BÄM','POW','DÖNG']),x+zz(-70,70),y-30,treffer>=5?GELB:'#fff',treffer>=5?52:32);G.wackel(treffer>=5?16:7);krach(.1,.2,700+treffer*150);ton(130+treffer*25,.12,.12,'square',0,.4);if(er<=0){er=0;ph='ko';G.text('K. O.!',640,250,GELB,80);G.ende(true,52+ich*.48)}}
else{puste-=.26;block++;G.text('DECKUNG!',640,330,BLAU,24);krach(.06,.12,400);if(block%4===0)G.sag('Nicht wild fuchteln! Warten!','mike')}}}},
zeitAus(){let ok=ich/100>er/erM;G.text(ok?'NACH PUNKTEN!':'ZEIT UM!',640,260,ok?GELB:ROT,50);G.ende(ok,ok?35+ich*.3:30)},
nach(dt){if(ph==='ko')ko=min(1,ko+dt*1.6)},
mal(t){let q=ph==='holt'?clamp(pt/dau):0,offen=ph==='offen',bx=640+sin(t*2.6)*16-neig*80+(offen?sin(t*20)*5:0),by=330+sin(t*5.2)*7+(weich==='u'&&wt>0?-90:0)+ko*330,z=1+(ph==='schlag'&&pt<.16?.12:0);
bei(bx,by,(offen?.09*sin(t*7):0)+hau*seite*.13+ko*1.4,()=>{c.scale(z,z);R(-104,44,208,330,'#b77c5a',54);R(-104,236,208,170,'#2c57c9',18);R(-104,236,208,20,'#fff');O(-108,80,46,'#b77c5a');O(108,80,46,'#b77c5a');VI([-32,20,32,20,40,62,-40,62],'#a56c4c')
O(0,-34,72,'#c98c68',84);R(-70,-88,140,26,'#2f3344',12);O(-74,-26,14,'#b77c5a');O(74,-26,14,'#b77c5a');let wut=er/erM;for(let d of[-1,1]){O(d*28,-40,14,'#fff',offen?16:10);O(d*28+(offen?sin(t*14+d)*7:-d*2),-38,6,'#1a1420');bei(d*28,-61,d*(offen?-.25:.32),()=>R(-19,-4,38,9,'#3a2418',4));if(wut<.55)O(d*32,-22,15,'#7a3a6a70',9)}O(0,-14,15,'#b77c5a',12);if(offen){O(0,20,17,'#50161c',13)}else R(-24,12,48,8,'#50161c',4);if(wut<.35)R(6,-4,5,22,'#c0202c',2);T('DER BAGGER',0,264+8,20,'#fff','center')
for(let d of[-1,1]){let a=d<0?'l':'r',ak=art===a||art==='h'&&d>0,x=d*62,y=offen?170:44,g=54;if(ph==='holt'&&ak){x=d*(62+q*135);y=44-q*(art==='h'?170:70);g=54+q*16+sin(t*40)*2}if(ph==='schlag'&&ak&&pt<.3){x=d*20;y=150;g=120}if(ph==='holt'&&ak){c.globalAlpha=.35;O(x,y,g+16,GELB);c.globalAlpha=1}O(x,y,g,'#c8262f');O(x-g*.25,y-g*.3,g*.42,'#ff6a63');O(x-d*g*.75,y+g*.2,g*.32,'#a81d26');R(x-g*.5,y+g*.72,g,g*.34,'#fff',6)}})
if(ph==='holt'){T(SAG[art],640,122,44,GELB,'center','Fat',9);let w=RICHT[art];pfeil(w==='l'?300:w==='r'?980:640,w==='u'?590:380,w==='l'?PI:w==='r'?0:PI/2,70+sin(t*24)*9,GELB)}
if(offen)T('OFFEN! DRAUF!',640,122,48+sin(t*24)*4,GRUEN,'center','Fat',9)
let hy=weich==='u'&&wt>0?90:0;for(let d of[-1,1]){let f=d===seite?faust:0,x=640+d*mix(270,45,f)+neig*150,y=mix(640,330,f)+hy+sin(t*5+d)*7,g=mix(76,52,f);bei(x,y,0,()=>{VI([-26,0,26,0,d*150+44,420,d*150-44,420],'#e0ae86');O(0,0,g,'#ffdc39');O(-g*.25,-g*.3,g*.4,'#fff0a0');R(-g*.55,g*.66,g*1.1,g*.32,'#20273b',6)})}
if(getr){let g=c.createRadialGradient(640,360,200,640,360,720);g.addColorStop(0,'#c0202c00');g.addColorStop(1,`rgba(192,32,44,${getr*.8})`);R(V.l,V.t,V.r-V.l,V.b-V.t,g)}
T('DU',40,92,20,'#fff');balken(82,80,320,24,ich/100,ich<35?ROT:GRUEN);T('PUSTE',40,122,15,BLAU,'left','Bar');balken(92,114,200,14,puste,BLAU);T('DER BAGGER',1240,92,20,'#fff','right');balken(800,80,310,24,er/erM,ROT)}}}

/* 12 – Chillen: ruhig atmen */
BAU.chillen=G=>{
let s=G.s,n=12,halb=reihe(n,i=>3.1+(i%2?.3:0)+(s>1?zz(-.35,.35)*s*.7:0)),k=0,ht=0,pr=0,vor=1.6,summe=0,zeit=0,sync=.5,ring=[],bahn=-400,ged=misch(['Miete?','3 ungelesene Mails','War der Herd aus?','Kralle?','Wo ist mein Schlüssel?','Montag…','TÜV?']).map((t,i)=>({t,x:zz(120,1100),y:zz(110,330),a:1,p:i*2})),stern=reihe(90,()=>[zz(-300,1580),zz(60,430),zz(.6,2)]);G.zeit=halb.reduce((a,b)=>a+b,vor)+.6;G.cursor=false
G.hinten(()=>{wand('#0c1030','#51325c');for(let[x,y,r]of stern)O(x,y,r,'#ffffffb0');O(1050,170,46,'#fff6d8');O(1032,160,42,'#1d1a3e');for(let[y,f,h]of[[560,'#231c3f',70],[610,'#19142f',50]]){let p=[V.l,730];for(let x=V.l;x<=V.r+60;x+=60)p.push(x,y+sin(x*.006+h)*h);p.push(V.r+60,730);VI(p,f)}for(let i=0;i<110;i++)R(V.l+zz(V.r-V.l),zz(590,690),3,4,zz()<.6?'#ffdc3999':'#ff9d3c88');R(V.l,520,V.r-V.l,5,'#3a3058');for(let x=V.l;x<V.r;x+=210)VI([x,522,x+10,522,x+34,640,x+20,640],'#3a3058')})
const soll=()=>k>=n?0:k%2?1-clamp(ht/halb[k]):clamp(ht/halb[k])
return{z:()=>({k,ht,soll:soll(),vor}),
tick(dt){bahn+=dt*70;if(bahn>1700)bahn=-600;G.info='';for(let r of ring){r.r+=dt*46;r.a-=dt*.32}ring=ring.filter(r=>r.a>0)
if(vor>0){vor-=dt;if(vor<=0)[220,277,330].forEach((h,i)=>ton(h,2.6,.022,'sine',i*.1,1));return}
if(k>=n)return;ht+=dt;if(ht>halb[k]){ht-=halb[k];k++;if(k>=n){let q=summe/zeit;return q>=.55?G.ende(true,35+(q-.5)*140):G.ende(false,q*80)}(k%2?[196,247,294]:[220,277,330]).forEach((h,i)=>ton(h*(k%4>1?1.122:1),2.8,.022,'sine',i*.12,1))}
let alt=pr;pr=clamp(pr+(I.down?1:-1)*dt/halb[k]*1.12);let q=clamp(1-max(0,abs(pr-soll())-.05)*1.9);sync+=(q-sync)*min(1,dt*2.5);summe+=q*dt;zeit+=dt;if(!I.down&&pr>.1&&zz()<dt*5)G.rauch(640+zz(-20,20),590,1,'#cfc8ee');if(I.up&&pr>.6)ring.push({r:60,a:.8,x:640+zz(-90,90),y:470});for(let g of ged){g.a=clamp(g.a+dt*(sync>.7?-.13:.05))}
if(sync>.92&&zz()<dt*2)G.funken(640+zz(-160,160),340+zz(-160,160),1,['#fff6d8',MINT],{v:20,g:-20,l:1.6,r:2.5})},
mal(t){R(bahn,512-14,170,34,'#7d8fd8',10);R(bahn+176,498,170,34,'#7d8fd8',10);for(let i=0;i<9;i++)R(bahn+12+i*38,505,24,12,GELB,3)
for(let g of ged){c.globalAlpha=g.a*.55;T(g.t,g.x+sin(t*.3+g.p)*26,g.y+sin(t*.5+g.p)*10,22,'#e0d8ff','center','Bar')}c.globalAlpha=1;for(let r of ring){c.globalAlpha=r.a*.5;c.strokeStyle='#e0d8ff';c.lineWidth=8*r.a;c.beginPath();c.ellipse(r.x,r.y-r.r*1.6,r.r,r.r*.34,0,0,TAU);c.stroke()}c.globalAlpha=1
let e=q=>.5-.5*cos(q*PI),z=60+e(soll())*150,m=60+e(pr)*150,f=sync>.8?MINT:sync>.55?GELB:'#ff9d8a';for(let i=5;i--;){c.globalAlpha=.09;O(640,345,m+i*15,f)}c.globalAlpha=.85;O(640,345,m,f);c.globalAlpha=1;gesicht(640,335,m*.55,.3+sync*.7,sync>.75?.05:t);OL(640,345,z,'#fff',5);OL(640,345,z+7,'#ffffff40',3)
if(k<n){let ein=k%2===0;T(vor>0?'GLEICH: HALTEN …':ein?'EINATMEN …':'… UND AUS',640,600,42,'#fff','center','Fat',7);T(vor>0?'':ein?'halten':'loslassen',640,642,22,BLAU,'center','Bar')}
T('RUHE',500,92,17,'#fff','left','Bar');balken(562,82,220,20,sync,f)
for(let i=0;i<4;i++){let x=300+i*225+(i>1?30:0),y=690;O(x,y-46,19,'#0c0a1c');R(x-24,y-32,48,60,'#0c0a1c',14)}}}}

/* 13 – Funk: Frequenz und Phase abgleichen */
BAU.funk=G=>{
let s=G.s,n=2+s,nr=0,halt=0,z,pi=0,q=0,ruhe=0,knack=reihe(80,()=>zz(-1,1)),rufe=misch([['kraehe','Der Lord empfängt dich glasklar.'],['mike','Hallo? Muss man da reindrücken? HALLO!'],['ziege','Ich hab euch schon vorher gehört, Brüder.'],['ayhmed','Bin da, bin schon da, wo seid ihr denn!'],['lakruemeli','Kurz: Funkgeräte sind gerade im Angebot!'],['erna','Jungens? Habt ihr was gegessen?'],['mira','Schwebebahn hört mit. Türen schließen.']]);G.zeit=[50,54,58][s-1];G.zeiger=300;G.cursor=false
const neu=()=>{let x,y;do{x=zz(200,1080);y=zz(180,560)}while(hypot(x-I.x,y-I.y)<260);z={x,y,x0:x,y0:y,p:zz(9)};halt=0},wel=(x,y)=>({f:mix(1.2,6.2,(x-120)/1040),p:(y-120)/480*TAU});neu()
G.hinten(()=>{wand('#332a26','#1b1512');R(60,76,1160,604,'#5b3a26',22);R(74,90,1132,576,'#7a5034',16);for(let i=0;i<20;i++)R(80,98+i*29,1120,2,'#6a4429');R(110,112,1060,360,'#0a0d0c',16);R(122,124,1036,336,'#0b2019',10);for(let i=1;i<13;i++)R(122+i*80,124,1,336,'#1b4a39');for(let i=1;i<6;i++)R(122,124+i*56,1036,1,'#1b4a39');T('SEBFUNK 3000',640,492,20,'#2b1a0f','center');for(let i=0;i<9;i++)R(480,520+i*14,320,5,'#3a2415',3)})
return{z:()=>({z,q,nr,ruhe}),
tick(dt){G.info=`Stationen ${nr}/${n}`;if(ruhe>0){ruhe-=dt;if(ruhe<=0)neu();return}
I.x=clamp(I.x,120,1160);I.y=clamp(I.y,120,600);let d=(s-1)*22+8;z.x=clamp(z.x0+sin(G.t*.55+z.p)*d*1.4,140,1140);z.y=clamp(z.y0+cos(G.t*.7+z.p)*d,140,590);let dx=abs(I.x-z.x),dy=abs(I.y-z.y),tx=[34,29,25][s-1],ty=[34,29,25][s-1];q=clamp(1-dx/360)*clamp(1-dy/330);let drin=dx<tx&&dy<ty;halt=clamp(halt+dt*(drin?.85:-1.1));pi-=dt;if(pi<0){pi=drin?.11:mix(.6,.16,q);ton(mix(180,740,q*q)+halt*400,.05,.03,drin?'triangle':'sine',0,1);if(!drin)krach(.08,.03*(1-q),2500,0,'bandpass')}
if(halt>=1){let r=rufe[nr%rufe.length];G.gut(640,290,'VERBUNDEN!');G.sag(r[1],r[0]);G.blitz(GRUEN,.2);nr++;ruhe=1;if(nr>=n)return G.ende(true,55+G.zeit*1.5)}},
mal(t){let a=wel(z.x,z.y),b=wel(I.x,I.y),r=(1-q)*(ruhe>0?0:1);c.save();c.beginPath();c.roundRect(122,124,1036,336,10);c.clip();const w=(o,f,br,ra)=>{c.strokeStyle=f;c.lineWidth=br;c.beginPath();for(let x=122;x<=1158;x+=6){let u=(x-640)/1036*TAU;c.lineTo(x,292+sin(u*o.f+o.p+t*1.2)*112+(ra?zz(-ra,ra):0))}c.stroke()};
c.globalAlpha=.35;for(let i=0;i<70*r;i++)R(zz(122,1158),zz(124,460),zz(3,26),2,'#7fd0ac');c.globalAlpha=1;w(a,GELB+'50',18);w(a,GELB,5,r*7);w(ruhe>0?a:b,ruhe>0?GRUEN:MINT+'50',14);w(ruhe>0?a:b,ruhe>0?GRUEN:MINT,5);c.restore();T('ZIEL',144,146,17,GELB,'left','Bar');T('DU',196,146,17,MINT,'left','Bar')
const knopf=(x,v,n,na)=>{O(x,574,60,'#2b1a0f');O(x,570,52,'#20242f');O(x,570,42,'#39405a');bei(x,570,-2.4+v*4.8,()=>R(-4,-44,8,26,GELB,3));T(n,x,646,18,'#f2dcc0','center','Bar');if(ruhe<=0){let d=na,g=abs(d)<30?GRUEN:'#0004';if(abs(d)<30)OL(x,570,58,g,5)}};knopf(270,(I.x-120)/1040,'FREQUENZ',I.x-z.x);knopf(1010,(I.y-120)/480,'PHASE',I.y-z.y)
T(ruhe>0?'HAB DICH!':halt>.02?'HALTEN …':q>.6?'HEISS':q>.3?'WARM':'KALT',640,574,32,ruhe>0||halt>.02?GRUEN:q>.6?ROT:q>.3?GELB:BLAU,'center','Fat',7);balken(500,602,290,22,ruhe>0?1:halt,GRUEN);T(round(87+((I.x-120)/1040)*21)+','+floor(I.x)%10+' MHz',640,646,18,'#f2dcc0','center','Bar')}}}

/* 14 – Fantasie-Schließrad: Kugel durch drehende Ringe fallen lassen */
BAU.schloss=G=>{
let s=G.s,n=3+s,akt=0,alarm=0,gn=.8,mw=0,fall=0,dw=0,cx=640,cy=378,r0=62,rs=[62,52,44][s-1],luecke=[.27,.24,.21][s-1],ri=reihe(n,i=>{let l=zz(1.3,2.5)*aus([-1,1]),lang=zz()<.5,k=i%2?1:0;return{l0:l,l,lu:0,rot:lang?l*.55:l+Math.sign(l)*(TAU-abs(l))*.45,blink:s>1&&(i%2||s>2)?lang?l+Math.sign(l)*(TAU-abs(l))*.5:l*.5:null,p:zz(2)}}),wol=reihe(14,()=>[zz(TAU),zz(340,620),zz(.02,.08)]);G.zeit=[50,56,62][s-1];G.cursor=false
const rad=i=>r0+i*rs,an=r=>r.blink!==null&&(G.t+r.p)%2<1.05
G.hinten(()=>{wand('#241a3d','#0e0a1c');for(let i=0;i<26;i++){let a=i/26*TAU;VI([cx+cos(a)*300,cy+sin(a)*300,cx+cos(a-.03)*1000,cy+sin(a-.03)*1000,cx+cos(a+.03)*1000,cy+sin(a+.03)*1000],'#ffffff06')}O(cx,cy,rad(n-1)+44,'#3a2b1c');O(cx,cy,rad(n-1)+34,'#1a1428');for(let i=0;i<24;i++){let a=i/24*TAU;O(cx+cos(a)*(rad(n-1)+39),cy+sin(a)*(rad(n-1)+39),4,GELB)}T('Wer mich dreht, der wird verdreht.',640,86,19,'#ffffff70','center','Bar')})
return{z:()=>({r:ri[akt],fall,gn,an:ri[akt]&&an(ri[akt]),luecke}),
tick(dt){G.info=`Ringe ${akt}/${n}   ·   Alarm ${alarm}/4`;gn-=dt;if(fall>0){fall-=dt*3.6;if(fall<=0&&akt>=n)G.ende(true,62+G.zeit*.9-alarm*9);return}if(akt>=n)return
let r=ri[akt];dw+=(I.ax*2.3-dw)*min(1,dt*9);let d=clamp(dw*dt+clamp(I.dx,-90,90)*.0052,-.1,.1);mw+=(clamp(d/dt*.13,-.5,.5)-mw)*min(1,dt*9);r.l=wr(r.l-d);if(abs(d)>.004&&floor((r.l+9)*7)!==r.tick){r.tick=floor((r.l+9)*7);ton(300+akt*70,.03,.03,'square');krach(.02,.04,3500,0,'highpass')}
let beiss=q=>q!==null&&abs(wr(r.l-q))<.2;if(gn<=0&&(beiss(r.rot)||an(r)&&beiss(r.blink))){alarm++;G.mies(cx,cy+rad(akt),'SCHNAPP!');G.funken(cx,cy+rad(akt),20,[ROT,'#fff']);[900,700,900,700].forEach((h,i)=>ton(h,.09,.05,'square',i*.1,1));if(alarm>=4)return G.ende(false,akt/n*45);r.l=r.l0;dw=0;gn=.9;return}
if(abs(wr(r.l))<luecke*.62){G.gut(cx,cy+rad(akt)-10,aus(['PLUMPS!','KLICK!','DURCH!']));krach(.06,.16,1200);r.durch=1;akt++;fall=1;dw=0;gn=.6}},
mal(t){for(let[a,d,v]of wol)O(cx+cos(a+t*v)*d,cy+sin(a+t*v)*d*.7,3,'#c9b6ff60');let bot=PI/2
ri.forEach((r,i)=>{let ra=rad(i),ak=i===akt,g=bot-r.l,b=ak?17:12;c.globalAlpha=r.durch?.3:ak?1:.55;OL(cx,cy,ra+7,ak?'#ffdc3930':'#0000',b+14);OL(cx,cy,ra+7,ak?'#e8bf62':'#7a6a94',b,g+luecke,g+TAU-luecke);OL(cx,cy,ra+4,'#ffffff40',3,g+luecke,g+TAU-luecke)
for(let d of[-1,1]){let a=g+d*luecke;O(cx+cos(a)*(ra+7),cy+sin(a)*(ra+7),b*.62,ak?GELB:'#9a8ab4')}
const zahn=(q,f,aus)=>{if(q===null)return;OL(cx,cy,ra+7,f,b+2,g+q-.17,g+q+.17);if(!aus)for(let j=-2;j<3;j++){let a=g+q+j*.075,k=ra-3;VI([cx+cos(a-.035)*k,cy+sin(a-.035)*k,cx+cos(a)*(k-15),cy+sin(a)*(k-15),cx+cos(a+.035)*k,cy+sin(a+.035)*k],f)}};zahn(r.rot,ROT);let l=an(r);zahn(r.blink,l?'#ff9d3c':'#4a3b55',!l);c.globalAlpha=1})
let ra=akt>=n?rad(n-1)+(1-fall)*150+50:akt?mix(rad(akt)-6,rad(akt-1)-6,clamp(fall)**2):rad(0)-6,a=bot+mw;ra-=13;O(cx+cos(a)*ra+3,cy+sin(a)*ra+4,13,'#0008');O(cx+cos(a)*ra,cy+sin(a)*ra,13,gn>0&&floor(t*14)%2?'#fff':MINT);O(cx+cos(a)*ra-4,cy+sin(a)*ra-5,4,'#fff')
if(akt<n&&G.t<5){pfeil(250+sin(t*5)*10,380,PI,50,GELB);pfeil(1030-sin(t*5)*10,380,0,50,GELB);T('DREHEN',250,450,24,'#fff','center');T('DREHEN',1030,450,24,'#fff','center')}for(let i=0;i<4;i++)bei(1130+i*32,610,0,()=>{O(0,0,12,i<alarm?ROT:'#2b2440');if(i<alarm)OL(0,0,16+sin(t*9)*3,ROT,2)});T('ALARM',1178,644,16,'#fff','center','Bar')}}}

/* 15 – Mischpult: Rhythmusspiel */
BAU.mischpult=G=>{
let s=G.s,bpm=[104,116,126][s-1],ac=30/bpm,takte=[13,15,16][s-1],no=[],lt=-2.2,stim=.6,kombo=0,maxK=0,gut=0,schritt=-99,druck=[0,0,0,0],beat=0,AK=[[55,220,262,330],[44,175,220,262],[65,196,262,330],[49,196,247,294]],LX=[355,545,735,925],FA=[ROT,GELB,MINT,'#b58cff'],TA=[['KeyD','ArrowLeft','P14','P2','SL'],['KeyF','ArrowDown','P13','P0','SD'],['KeyJ','ArrowUp','P12','P3','SU'],['KeyK','ArrowRight','P15','P1','SR']],MU=[['1.1.1.1.','1.1.111.','1..1..1.','1.1.1...'],['1.111.1.','1.1.1111','11.11.1.','1..11.1.'],['11111.1.','1.111111','11.111.1','1111.11.']][s-1],crowd=reihe(26,i=>({x:-260+i*72+zz(-16,16),h:zz(.8,1.2),p:zz(TAU),f:aus(['#1c1730','#231c3a','#181328'])})),fen=[.17,.15,.135][s-1]
for(let t=0,l=1;t<takte;t++){let m=aus(MU);[...m].forEach((q,i)=>{if(q!=='1')return;l=clamp(l+aus([-1,1,1,2,-2,0]),0,3);no.push({t:(t*8+i)*ac,l});if(s>1&&i===0&&t%2&&zz()<s*.3)no.push({t:(t*8+i)*ac,l:(l+2)%4})})}
let ende=takte*8*ac+.5;G.zeit=ende+2.4;G.cursor=false
G.hinten(()=>{wand('#1a1030','#0a0714');R(240,64,800,640,'#0d0b18');LX.forEach((x,i)=>{R(x-84,64,168,640,i%2?'#171230':'#1c1638');R(x-84,64,2,640,'#ffffff18')});for(let x of[60,1100]){R(x,240,130,330,'#111',10);for(let y of[310,410,505]){O(x+65,y,y===310?24:44,'#2a2a35');O(x+65,y,y===310?9:18,'#0a0a10')}}})
const weg=(t,n)=>{kombo=0;stim=clamp(stim-[.055,.05,.05][s-1]);if(t)G.text(t,LX[n],500,ROT,24)}
return{z:()=>({lt,no,LX}),
tick(dt){lt+=dt;G.info=kombo>4?`Kombo x${kombo}`:'Kellerparty';beat=max(0,beat-dt*4);druck=druck.map(d=>max(0,d-dt*6))
let k=floor((lt+.07)/ac);if(k>schritt&&k>-5&&lt<ende){schritt=k;let d=max(0,k*ac-lt),i=(k%8+8)%8,a=AK[(k>>4&3)];if(i%2===0){ton(125,.17,.17,'sine',d,.3);beat=1}if(i===2||i===6)krach(.13,.07,2200,d,'bandpass');krach(.03,.025,7500,d,'highpass');if(k>=0){if([0,3,6].includes(i))ton(a[0],.22,.09,'triangle',d,.98);if(i===0)for(let j=1;j<4;j++)ton(a[j],1.1,.012,'sawtooth',d,.995)}}
for(let l=0;l<4;l++){let ja=TA[l].some(q=>I.tap.has(q))||I.klick&&abs(I.x-LX[l])<95;if(!ja)continue;druck[l]=1;let n=no.filter(q=>q.l===l&&!q.da&&abs(q.t-lt)<fen).sort((a,b)=>abs(a.t-lt)-abs(b.t-lt))[0];if(n){n.da=1;let d=abs(n.t-lt),top=d<.06;gut+=top?1:.7;kombo++;maxK=max(maxK,kombo);stim=clamp(stim+(top?.032:.02));let a=AK[(schritt>>4&3)];ton(a[1+l%3]*(l===3?4:2),.2,.055,'square',0,1);G.funken(LX[l],572,top?14:7,[FA[l],'#fff'],{v:320});if(top||kombo%10===0)G.text(kombo%10===0?kombo+'ER KOMBO!':'PEITSCHE!',LX[l],520,FA[l],kombo%10===0?36:24)}else if(lt>-.3){weg('',l);ton(110,.1,.05,'sawtooth')}}
for(let q of no)if(!q.da&&!q.vorbei&&lt-q.t>fen){q.vorbei=1;weg('VERPASST',q.l)}
if(stim<=0){G.sag('Atemlos durch die…');return G.ende(false,gut/no.length*45)}if(lt>ende){let q=gut/no.length;return q>.45&&stim>.12?G.ende(true,q*100+min(6,maxK/8)):G.ende(false,q*49)}},
mal(t){for(let i=0;i<5;i++){let a=sin(t*.9+i*1.7)*.5+PI/2,x=160+i*240;c.globalAlpha=.05+.09*beat*stim;VI([x,60,x+cos(a-.12)*900,60+sin(a-.12)*900,x+cos(a+.12)*900,60+sin(a+.12)*900],FA[i%4])}c.globalAlpha=1
for(let x of[125,1165])for(let y of[410,505])O(x,y,18+beat*12,'#3b3b4a')
for(let l=0;l<4;l++){let x=LX[l];if(druck[l]){c.globalAlpha=druck[l]*.3;R(x-83,64,166,520,FA[l]);c.globalAlpha=1}}R(240,566,800,12,'#fff');LX.forEach((x,l)=>{OL(x,572,39+druck[l]*9,FA[l],7);T('DFJK'[l],x,572,26,'#ffffff90','center')})
for(let q of no){if(q.da||q.vorbei)continue;let y=572-(q.t-lt)*[330,390,440][s-1];if(y<40||y>690)continue;O(q.l<0?0:LX[q.l],y,34,'#0009');O(LX[q.l],y,31,FA[q.l]);O(LX[q.l],y,19,'#fff');O(LX[q.l],y,11,FA[q.l])}
if(lt<0)T(lt<-1.4?'BEREIT?':lt<-.7?'UND …':'AB!',640,300,70,'#fff','center','Fat',12)
for(let p of crowd){let y=700-abs(sin(lt*PI/ac/2+p.p*.12))*30*stim*p.h;if(p.x>225&&p.x<1055)y+=52;O(p.x,y-66,20,p.f);R(p.x-23,y-48,46,90,p.f,14);if(stim>.6){L(p.x-20,y-36,p.x-34,y-92,p.f,10);L(p.x+20,y-36,p.x+34,y-92,p.f,10)}}
T('STIMMUNG',64,92,18,'#fff','left','Bar');balken(68,108,160,24,stim,stim<.3?ROT:stim>.75?GRUEN:GELB);T(stim>.8?'ABRISS!':stim>.5?'Läuft!':stim>.3?'Hm.':'Schlagergefahr!',66,150,20,stim<.3?ROT:'#fff')}}}

/* 16 – Generator: Seil im Takt ziehen, Choke nachführen */
BAU.generator=G=>{
let s=G.s,dreh=0,warm=0,choke=.5,flut=0,unten=false,letzt=0,seil=0,abg=0,ver=0,weg=0,sp=0,tuck=0,hoch=0,rk=0,schuettel=0;G.zeit=[46,48,50][s-1];G.cursor=false
const ideal=()=>clamp(mix(.86,.16,warm)+sin(G.t*.9)*.035*s,.05,.95),tol=[.15,.125,.1][s-1]
const ruck=()=>{let l=G.t-letzt;letzt=G.t;let q=clamp(l/.36,.3,1);dreh=min(1.15,dreh+.19*q);rk=1;schuettel=8*q;krach(.16,.1*q,800+dreh*900);ton(70+dreh*70,.18,.09,'sawtooth',0,1.5);if(q<.5)G.text('GANZ DURCHZIEHEN!',330,240,BLAU,22);else if(l<.8&&dreh>.45)G.text(aus(['RUCK!','ZUG!','HAU!','NOCH EIN!']),330+zz(-60,60),260,GELB,28)}
G.hinten(()=>{wand('#1c2233','#0d0f18');for(let i=0;i<30;i++)O(V.l+zz(V.r-V.l),zz(80,300),1.6,'#ffffff80');for(let i=0;i<12;i++){let h=zz(110,250);R(V.l+i*150,560-h,140,h,'#131827');for(let j=0;j<6;j++)R(V.l+i*150+16+j%3*40,560-h+18+floor(j/3)*46,20,24,'#1c2336')}holz(560,'#30333d','#262932');O(610,612,280,'#0007',24)})
return{z:()=>({ideal:ideal(),choke,abg,dreh,warm,unten}),
tick(dt){G.info=abg>0?'ABGESOFFEN! Kurz warten …':`Warm: ${round(warm*100)} %   ·   Abgesoffen ${ver}/3`;schuettel=max(0,schuettel-dt*26);rk=max(0,rk-dt*3);seil+=((unten?1:0)-seil)*min(1,dt*(unten?20:12))
if(abg>0){abg-=dt;dreh=max(0,dreh-dt);if(zz()<dt*10)G.rauch(760,330,1,'#8d93a3');return}
choke=clamp(choke+I.ax*dt*.75+I.dx*.0017);weg+=I.dy;if(I.u||I.ay>.6&&!unten||weg>95){if(!unten){unten=true;ruck()}weg=0}else if(I.o||I.ay<-.6&&unten||weg<-95){if(unten){unten=false;ton(400,.06,.025,'triangle',0,1.4)}weg=0}
dreh=max(0,dreh-dreh*dt*.52);let d=abs(choke-ideal()),lauf=dreh>.5;tuck-=dt*(dreh*13);if(tuck<0&&dreh>.25){tuck=1;ton(48+dreh*46,.07,.07+warm*.05,'square',0,.6);if(lauf&&zz()<.5)G.rauch(806,352,1,d<tol?'#a9b0bf':'#4a4e5a')}
if(lauf){if(d<tol){warm+=dt*[.062,.055,.049][s-1];flut=max(0,flut-dt*.14)}else if(d>tol*1.7)flut+=dt*.24;if(zz()<dt*.35&&d>tol){G.funken(810,352,18,['#ff9d3c',GELB,ROT],{v:340});krach(.2,.25,1200);G.text('PENG!',810,310,'#ff9d3c',38);G.wackel(12)}}else{warm=max(0,warm-dt*.02);flut=max(0,flut-dt*.08)}
if(flut>=1){ver++;flut=0;warm*=.6;dreh=0;abg=2;G.mies(610,400,'BLUBB. ABGESOFFEN!');if(ver>=3)return G.ende(false,warm*49)}
if(warm>=1){warm=1;G.wackel(16);G.ende(true,56+G.zeit*1.5-ver*10)}G.teil=warm*45},
nach(dt){if(warm>=1){tuck-=dt*14;if(tuck<0){tuck=1;ton(96,.07,.1,'square',0,.7);G.rauch(806,352,1,'#a9b0bf')}hoch+=dt}},
mal(t){if(warm>=1){c.globalAlpha=min(.8,hoch);for(let i=0;i<12;i++)for(let j=0;j<6;j++)R(V.l+i*150+16+j%3*40,360+j*17+i%4*24,20,16,GELB);c.globalAlpha=1}
let z=schuettel*.5+dreh*2.4+(warm>=1?5:0),x=610+zz(-z,z)*.6,y=470+zz(-z,z)*.6;bei(x,y,0,()=>{for(let d of[-150,150]){O(d,122,30,'#0b0c12');O(d,122,14,'#5d6679')}RL(-200,-150,400,262,'#aab3c6',14,24);R(-180,-70,360,170,'#d6403f',14);R(-180,-70,360,18,'#ff7a70',8);R(-150,-136,220,62,'#20242f',12);T('STROMPEITSCHE 2000',-40,-105,19,GELB,'center');for(let i=0;i<7;i++)R(60+i*15,-30,8,96,'#8c2220',3);R(170,-126,34,20,'#7c869e',4);O(-95,20,62,'#2b2f3e');bei(-95,20,t*dreh*20+seil*5,()=>{for(let i=0;i<8;i++)bei(0,0,i*TAU/8,()=>R(12,-5,42,10,'#59627a',3))});O(-95,20,15,GELB);gesicht(10,36,36,warm>=1?1:flut>.5?0:.3+warm*.6,t)})
let hx=x-95-190*seil-60,hy=y+20-130*seil+60;c.strokeStyle='#e8d9b8';c.lineWidth=5;c.beginPath();c.moveTo(x-95,y+20);c.quadraticCurveTo((hx+x-95)/2,(hy+y)/2+(1-seil)*44,hx,hy);c.stroke();bei(hx,hy,.5,()=>{R(-34,-11,68,22,'#10121d',10);R(-26,-17,52,34,'#e5b48f',14)})
if(abg<=0&&warm<1){pfeil(150,unten?300:450,unten?-PI/2:PI/2,46+sin(t*12)*6,GELB);T(unten?'HOCH':'RUNTER!',150,375,28,'#fff','center','Fat',6)}
T('SCHWUNG',900,120,18,'#fff','left','Bar');balken(906,136,310,26,dreh/1.15,dreh>.5?GRUEN:GELB);L(906+304*.5/1.15,130,900+304*.5/1.15,168,'#fff',3);T('WARM',900,196,18,'#fff','left','Bar');balken(906,212,310,26,warm,'#ff9d3c');T('ABSAUFEN',900,272,18,'#fff','left','Bar');balken(906,288,310,26,flut,ROT)
let w=520,cx=380,cy=650;R(cx-14,cy-20,w+28,40,'#0b0d17',10);let id=ideal();R(cx+(id-tol)*w,cy-12,tol*2*w,24,abs(choke-id)<tol?'#3fbf6e':'#8a7a22',4);R(cx+id*w-3,cy-20,6,40,GELB);bei(cx+choke*w,cy,0,()=>{R(-13,-30,26,60,'#fff',6);R(-13,-4,26,8,ROT)});T('CHOKE',cx-30,cy,22,'#fff','right');T('ZU',cx,cy-34,14,GRAU,'center','Bar');T('AUF',cx+w,cy-34,14,GRAU,'center','Bar')}}}
