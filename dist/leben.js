// Freunde anrufen, Treffen, spontane Ereignisse, Leute auf der Straße, Fotomodus. Wird von funk.js geladen, G = globalThis.WESTEND
import {T,scene,group,box,oval,cyl,flat,bake,$,sin,cos,clamp,PI,TAU} from './world.js'
import {hum} from './klang.js'
import {FREUNDE,KANN,DUO,TREFFEN,RUFE,STUFEN} from './leben_texte.js'
import {ereignisse} from './leben_ereignisse.js'
import {fotomodus} from './leben_foto.js'
export const IDS=['lakruemeli','seb','ziege','kraehe','ayhmed','mike','erna']
export default G=>{
const {P,S,W,F,LEUTE,peds,begleiter}=G,hyp=Math.hypot,d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),pick=a=>a[Math.random()*a.length|0],wrap=a=>Math.atan2(sin(a),cos(a))
const K=S.freunde={wert:{},bereit:{},treffen:{},reden:{},dabei:[],uhr:0,fotos:0,erlebt:{},...S.freunde}
const auto=()=>!!globalThis.WESTEND_AUTO,fertig=q=>S.fertig.includes(q),name=id=>LEUTE[id].name
const auftrag=()=>!!G.Q?.aktiv,da=id=>begleiter.some(b=>b.id===id&&meine.has(id)),meine=new Set()

da.alle=()=>[...meine]
// ---------- Oberfläche ----------
const ui=document.createElement('div');ui.id='leben';ui.innerHTML=`<style>
#leben{inset:0}#leben>*{position:absolute}
#handy{right:var(--p);top:50%;transform:translateY(-50%);width:min(390px,38vw);max-height:76vh;overflow:auto;background:#111726f2;border:3px solid #2b3350;border-radius:26px;padding:18px 14px 14px;pointer-events:auto;text-shadow:none;box-shadow:0 12px 50px #000a;scrollbar-width:none}
#handy h2{font:22px/1 Fat;margin:0 6px 3px;color:var(--y);text-transform:uppercase}#handy>p{margin:0 6px 10px;font:14px/1.35 Arial;color:#c8ccd8}
#handy .z{display:grid;grid-template-columns:12px 1fr auto;gap:0 10px;align-items:center;padding:8px 10px;border-radius:10px;cursor:pointer}#handy .z i{width:12px;height:12px;border-radius:50%}#handy .z b{color:#fff;font-size:18px}#handy .z small{color:#aab1c4;font:13px/1.3 Arial;letter-spacing:0;grid-column:2/4}#handy .z em{font:13px Bar;color:var(--y);font-style:normal}
#handy .z.an{background:var(--y)}#handy .z.an *{color:#111726}#handy .z.zu{opacity:.45}#handy footer{font:13px Arial;color:#8b91a8;padding:9px 6px 0}
#handy .leiste{display:flex;justify-content:space-between;font:14px Bar,Arial;color:#c8ccd8;margin:-6px 8px 10px}
#handy .apps{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 4px}#handy .app{position:relative;text-align:center;padding:9px 2px 7px;border-radius:14px;cursor:pointer}#handy .app i{display:block;width:58px;height:58px;margin:0 auto 6px;border-radius:15px;font:30px/58px Fat;font-style:normal;color:#111726}#handy .app b{display:block;font:15px/1.15 Bar,Arial;color:#fff}#handy .app small{display:block;font:12px/1.2 Arial;color:#aab1c4;letter-spacing:0;margin-top:2px}#handy .app.an{background:#ffffff26;outline:3px solid var(--y)}#handy .app u{position:absolute;right:16%;top:3px;min-width:20px;font:14px/20px Bar;background:#ff5b5e;color:#fff;border-radius:10px;text-decoration:none}
#handy .note{background:#ffffff1a;border-radius:12px;padding:9px 12px;margin:0 2px 10px;font:14px/1.35 Arial;color:#fff}
#handy .inhalt{font:15px/1.4 Arial;color:#dfe3ee}#handy .inhalt button{display:block;width:100%;margin:6px 0;padding:10px 12px;text-align:left;border:0;border-radius:10px;background:#28314c;color:#fff;font:17px/1.25 Bar,Arial;cursor:pointer}#handy .inhalt button:disabled{opacity:.45}#handy .inhalt .an{outline:3px solid var(--y);outline-offset:-1px}#handy .inhalt button.an{background:var(--y);color:#111726}
#lziel{transform:translate(-50%,-100%);text-align:center;white-space:nowrap;font-size:15px;background:#111320d8;border-bottom:3px solid #5fe3d0;border-radius:4px;padding:3px 9px}
.blase{transform:translate(-50%,-100%);max-width:270px;background:#fffdf4;color:#1b1d2b;font:15px/1.3 Bar,Arial;padding:7px 12px;border-radius:14px;text-shadow:none;text-align:center;box-shadow:0 2px 8px #0006}.blase:after{content:'';position:absolute;left:50%;bottom:-7px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#fffdf4}</style><div id="handy" hidden></div><div id="lziel" hidden></div>`
$('hud').append(ui);const handyE=ui.querySelector('#handy'),zielE=ui.querySelector('#lziel'),v3=new T.Vector3()
const blasen=[0,1,2].map(()=>{let e=document.createElement('div');e.className='blase';e.hidden=true;ui.append(e);return {e,t:0}})
/** Sprechblase über einer Figur */
function blase(a,t,s){let b=blasen.find(b=>b.a===a)||blasen.find(b=>b.t<=0)||blasen.reduce((x,y)=>x.t<y.t?x:y);b.a=a;b.t=s||2+t.length*.055;b.e.textContent=t;a.spricht=true}
const projiziere=(o,h,e)=>{v3.set(o.x,(o.y??P.y)+h,o.z).project(G.camera);return v3.z<1&&Math.abs(v3.x)<1.1&&Math.abs(v3.y)<1.1?(e.style.left=(v3.x+1)*50+'%',e.style.top=(1-v3.y)*50+'%',true):false}
const lampe=new T.Mesh(new T.CylinderGeometry(1,1,40,20,1,true),flat(0x5fe3d0,null,{transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false}));lampe.visible=false;scene.add(lampe)

// ---------- Auswahlliste (Handy und Entscheidungen auf der Straße) ----------
let liste=null,schirm=null,maus=false
// Handy-Apps anderer Module: (G.apps??=[]).push({id,name,farbe,zeichen,info(){return 'kurzer Text'},neu(){return Zahl für das rote Schild},oeffne(el,zurueck){…}})
// el füllen mit h3, p und <button> (oder Elementen mit Klasse "wahl"). Pfeile, Enter, Maus und Controller wählen daraus, Esc geht zurück.
// Eigene Tasten: el.taste=k=>true. Aufräumen beim Schließen: el.zu=()=>{}. Neu zeichnen: el.replaceChildren(…), die Auswahl bleibt stehen.
G.apps??=[]
function zeigeListe(l){schirmZu();liste=l;l.i=l.i??0;while(l.e[l.i]?.zu&&l.i<l.e.length-1)l.i++;male()}
function male(){mausFrei();if(schirm)return maleSchirm();handyE.hidden=!liste;if(!liste)return;handyE.replaceChildren();let h=document.createElement('h2'),p=document.createElement('p');h.textContent=liste.titel;p.textContent=liste.text||'';handyE.append(h);if(liste.text)handyE.append(p)
liste.e.forEach((e,i)=>{let z=document.createElement('div');z.className='z'+(i===liste.i?' an':'')+(e.zu?' zu':'');let f=document.createElement('i'),b=document.createElement('b'),m=document.createElement('em'),s=document.createElement('small');f.style.background=e.farbe||'transparent';b.textContent=e.t;m.textContent=e.rechts||'';s.textContent=e.info||'';z.append(f,b,m);if(e.info)z.append(s);z.onclick=()=>{liste.i=i;nimm()};handyE.append(z);if(i===liste.i)setTimeout(()=>z.scrollIntoView?.({block:'nearest'}))})
let f=document.createElement('footer');f.textContent='↑ ↓ auswählen · Enter nehmen · '+(liste.fest?'Weitergehen geht auch':'Esc zurück · N weg');handyE.append(f)}
function nimm(){if(schirm)return schirmNimm();let l=liste,e=l?.e[l.i];if(!e||e.zu)return G.tone(190,.12,.04);G.tone(690,.07,.04);if(!e.bleib)liste=null;e.tu?.();male()}
function zurueck(){if(schirm){let s=schirm;schirmZu();G.tone(360,.07,.03);if(s.app)return handy();return male()}let l=liste;liste=null;if(l?.zurueck)l.zurueck();G.tone(360,.07,.03);male()}
const rolle=n=>{if(schirm)return schirmRolle(n);let l=liste;l.i=(l.i+n+l.e.length)%l.e.length;G.tone(520,.04,.02);male()}

/** Solange das Handy offen ist, gehört die Maus dem Handy */
function mausFrei(){let auf=!!(liste&&!liste.fest||schirm);if(auf===maus)return;maus=auf;if(auto())return;G.mausFrei=auf;if(auf)document.exitPointerLock?.();else if(!G.paused&&!G.movie)try{$('screen').requestPointerLock()?.catch?.(()=>{})}catch{}}
function schirmZu(){let s=schirm;schirm=null;if(s?.el?.zu)try{s.el.zu()}catch(e){console.error('Handy-App',e)}}
function allesZu(){schirmZu();liste=null;male()}
const wahlen=()=>[...handyE.querySelectorAll(schirm.app?'.inhalt button:not(:disabled),.inhalt .wahl,.inhalt input,.inhalt select':'.app')].filter(e=>!e.hidden)
function markiere(rollen){if(!schirm)return;let l=wahlen();schirm.i=clamp(schirm.i,0,Math.max(0,l.length-1));l.forEach((e,i)=>e.classList.toggle('an',i===schirm.i));if(rollen)l[schirm.i]?.scrollIntoView?.({block:'nearest'})}
function schirmRolle(n){let l=wahlen();if(!l.length){handyE.scrollTop+=n*70;return}if(schirm.i+n<0||schirm.i+n>=l.length)n=schirm.app||Math.abs(n)===1?n>0?-schirm.i:l.length-1-schirm.i:0;schirm.i+=n;G.tone(520,.04,.02);markiere(true)}
function schirmNimm(){let e=wahlen()[schirm.i];if(!e)return;G.tone(690,.07,.04);['INPUT','SELECT'].includes(e.tagName)&&e.type!=='checkbox'?e.focus():e.click();setTimeout(markiere)}
handyE.addEventListener('click',v=>{if(!schirm)return;let i=wahlen().findIndex(e=>e.contains(v.target));if(i>=0)schirm.i=i;if(v.target.tagName==='BUTTON')v.target.blur();setTimeout(markiere)})
const uhr=()=>{let m=(K.uhr/6|0)%60;return ({tag:'12:',abend:'18:',nacht:'23:'}[S.welt.zeit]||'12:')+String(m).padStart(2,'0')},kopf=()=>{let d=document.createElement('div');d.className='leiste';for(let t of [uhr(),S.welt.strom?'▂▄▆ Tal-Netz':'kein Netz',S.cash.toLocaleString('de-DE')+' €']){let s=document.createElement('span');s.textContent=t;d.append(s)}return d}
const fuss=t=>{let f=document.createElement('footer');f.textContent=t;return f}
function maleSchirm(){handyE.hidden=false;handyE.replaceChildren(kopf());if(schirm.app)return
if(K.post){let n=document.createElement('div');n.className='note';n.textContent=K.post;handyE.append(n)}
let g=document.createElement('div');g.className='apps';for(let a of G.apps){let d=document.createElement('div'),i=document.createElement('i'),b=document.createElement('b'),s=document.createElement('small'),n=0,t='';try{n=a.neu?.()||0;t=a.info?.()||''}catch(e){console.error('Handy-App '+a.id,e)}d.className='app';i.style.background=a.farbe||'#fff';i.textContent=a.zeichen||a.name[0];b.textContent=a.name;s.textContent=t;d.append(i,b,s);if(n){let u=document.createElement('u');u.textContent=n;d.append(u)}d.onclick=()=>app(a.id);g.append(d)}
handyE.append(g,fuss('Pfeile auswählen · Enter öffnen · N weg'));markiere(true)}
/** Eine App öffnen, auch von außen: G.handy.oeffne('wohnen') */
function app(id){let a=G.apps.find(a=>a.id===id);if(!a||auftrag()||E.dialog)return false;schirmZu();liste=null;if(a.direkt){male();a.direkt();return true}
schirm={app:a,i:0};let el=schirm.el=document.createElement('div');el.className='inhalt';male();let h=document.createElement('h2');h.textContent=a.name;handyE.append(h,el,fuss('Pfeile auswählen · Enter nehmen · Esc zurück · N weg'));handyE.scrollTop=0
try{a.oeffne(el,zurueck)}catch(e){console.error('Handy-App '+id,e);el.textContent='Diese App ist gerade abgestürzt. Wie im echten Leben.'}markiere();return true}

// ---------- Freunde: wer ist erreichbar, wie eng seid ihr ----------
const punkte=id=>K.wert[id]||0,stufe=id=>[20,50,90].filter(n=>punkte(id)>=n).length
function mehr(id,n){let a=stufe(id);K.wert[id]=Math.min(100,punkte(id)+n);if(stufe(id)>a){G.karte('Freundschaft',name(id)+': '+STUFEN[stufe(id)],'Neues Gespräch: „'+FREUNDE[id].tief[stufe(id)-1][0]+'“',4);G.tone(523,.12,.05);G.tone(784,.25,.05,'triangle',.12)}}
/** Leer = erreichbar, sonst der Grund aus der Geschichte */
function weg(id){
if(id==='erna')return S.flags.erna_tot||fertig('q26')?'tot':''
if(fertig('q18'))return ''
if(id==='lakruemeli'&&fertig('q13'))return 'klinik'
if(id==='seb'&&fertig('q12')&&!S.flags.seb_vergeben)return 'streit'
if(id==='ziege')return fertig('q14')&&!fertig('q15')?'streit':''
return fertig('q14')?id==='kraehe'&&fertig('q16')?'fort':'streit':''}
const sichtbare=()=>IDS.filter(id=>weg(id)!=='tot')
const rest=id=>Math.max(0,Math.ceil((K.bereit[id]||0)-K.uhr))
function lage(){let {S:s}=G,t={[s.welt.zeit]:1,[s.welt.wetter]:1,dunkel:!s.welt.strom};t[P.raum?'raum':{foot:'fuss',car:'auto',air:'flug',bahn:'bahn'}[P.mode]]=1;return t}
let hier='',hierT=0
function passt(c,l=lage()){return !c||c.split(' ').every(w=>w[0]==='@'?hier===w.slice(1):w[0]==='>'?fertig(w.slice(1)):w[0]==='<'?!fertig(w.slice(1)):w[0]==='!'?!S.flags[w.slice(1)]:w.includes('=')?(([k,v])=>v==='1'?!!S.flags[k]:S.flags[k]===v)(w.split('=')):l[w])}
const gesagt=new Set(),neu=(l,k)=>{let n=l.filter(x=>!gesagt.has(k(x)));if(!n.length){for(let x of l)gesagt.delete(k(x));n=l}let x=pick(n);if(x)gesagt.add(k(x));return x}
const still=()=>$('untertitel').className!=='an'
let redeT=0
function sagt(id,t){if(!t)return;G.funk([{wer:id,t}]);redeT=0}
const satz=(id,art)=>neu(FREUNDE[id][art],x=>x)

// ---------- Rufen, mitkommen, verabschieden ----------
const kommt=[]
function rufe(id){
if(auftrag())return G.say('Gerade läuft ein Auftrag. Danach.',2)
if(weg(id)){G.geraeusch('handy');G.untertitel(null,FREUNDE[id].zu[0],5);return}
if(da(id))return
if(kommt.some(k=>k.id===id))return sagt(id,'Ich bin doch schon unterwegs!')
if(meine.size+kommt.length>=3)return G.say('Mehr als drei passen nicht ins Auto. Erst jemanden verabschieden.',3)
kommt.push({id,t:auto()?.1:4+Math.random()*4});G.geraeusch('handy');sagt(id,satz(id,'an'))}
function mitnehmen(ids){for(let id of ids)meine.add(id);G.mitkommen([...begleiter.map(b=>b.id).filter(b=>!ids.includes(b)),...ids]);K.dabei=[...meine]}
function ankunft(id){mitnehmen([id]);let a=begleiter.find(b=>b.id===id);a.kaempft=false
if(P.mode==='foot'&&!P.raum){let w=P.yaw+PI+(Math.random()-.5),p=W.safe(P.x+sin(w)*20,P.z-cos(w)*20,0);if(p&&d2(p,P)<27&&d2(p,P)>5&&Math.abs(W.ground(p.x,p.z)-P.y)<5){a.x=p.x;a.z=p.z;a.y=W.ground(p.x,p.z);a.weg=false;a.lauf=8}}
if(P.mode==='car')G.geraeusch('tuer');sagt(id,satz(id,'da'));G.save()}
function tschuess(id,leise){let a=begleiter.find(b=>b.id===id);meine.delete(id);K.dabei=[...meine];if(a){sitzAuf(a);G.mitkommen(begleiter.map(b=>b.id).filter(b=>b!==id))}if(!leise)sagt(id,satz(id,'weg'));G.save()}
/** Aufträge gehen vor: alle Freiwilligen gehen, wer zum Auftrag gehört, bleibt */
function raeumen(){kommt.length=0;allesZu();versteck=null;let q=G.Q.stand?.s?.mit||[],alle=[...meine];meine.clear();K.dabei=[];for(let a of begleiter)sitzAuf(a);for(let id of alle)if(!q.includes(id)){let a=begleiter.find(b=>b.id===id);if(a){a.model.visible=false;begleiter.splice(begleiter.indexOf(a),1)}}treffenEnde();E.ende(true)}

// ---------- Fähigkeiten ----------
let turbo=0,rabatt=0,versteck=null,brot=()=>K.brot||0,geld=S.cash
const drohnen=r=>G.enemies.filter(e=>e.live&&!e.mensch&&!e.boss&&d2(e,P)<r)
const TU={
seb(){turbo=10;P.en=100;let n=G.polizei?.aktiv();if(n)G.polizei.frei();for(let e of drohnen(120))e.next=12;G.pulse(P.x,P.y+1,P.z,14);G.say(n?'Polizeifunk spielt jetzt Schlager · Turbo 10 s':'Turbo 10 s',2.6)},
lakruemeli(){P.hp=P.en=100;let c=P.car||(d2(G.getaway,P)<60?G.getaway:null);if(c){c.bump=0;for(let k of ['schaden','kaputt','delle'])if(typeof c[k]==='number')c[k]=0;G.reparieren?.(c)}rabatt=300;geld=S.cash;G.geraeusch('schalter');G.say((c?'Auto repariert · ':'')+'30 % Rabatt für 5 Minuten',3)},
ziege(){let n=G.polizei?.aktiv();G.polizei?.frei();P.heat=0;for(let a of peds){a.flee=0}P.shake=0;P.hp=Math.min(100,P.hp+30);G.say(n?'Ziege hat mit der Streife geredet. Die gehen jetzt spazieren.':'Alles ruhig',2.6)},
kraehe(){let p=E.platz(35,85)||E.platz(20,130);if(!p)return false;versteck={...p,name:pick(['Hinter dem Altglas','Der tote Briefkasten','Die geheime Ecke','Das Versteck mit den Chips'])};G.say('Versteck: '+versteck.name+' · '+Math.round(d2(p,P))+' m',3)},
ayhmed(){let c=P.car||G.getaway,s=W.safe(P.x,P.z,1);if(!s||P.raum)return false;let w=P.mode==='car';if(!w&&P.mode!=='foot')return false
Object.assign(c,{x:s.x,z:s.z,y:W.ground(s.x,s.z,W.height(s.x,s.z)+1),angle:s.angle,drift:s.angle,speed:0,steer:0,live:true,stolen:true,fall:0});if(!w)c.r=null;for(let o of G.traffic)if(o!==c&&d2(o,c)<7)o.live=false;G.seat(c,1);c.model.visible=true;if(w){P.x=c.x;P.z=c.z;P.y=c.y;P.yaw=c.angle;P.heat=Math.max(0,P.heat-1)}else if(d2(s,P)<40)G.einsteigen(c);G.blende(.4);G.say(w?'Zurück auf der Straße':'Dein Wagen, frisch vom Haken',2.4)},
mike(){let n=0;for(let e of [...G.enemies])if(e.live&&!e.boss&&d2(e,P)<(e.mensch?14:70)){n++;if(!e.mensch)G.pulse(e.x,e.y,e.z,6,true);globalThis.WESTEND_TREFFER(e);if(e.live)globalThis.WESTEND_TREFFER(e)}G.boom(.5);P.shake=.3;P.hp=Math.min(100,P.hp+20);G.say(n?'Mike räumt auf · '+n+' weniger':'Keiner da. Mike macht trotzdem zwanzig Liegestütze.',2.8)},
erna(){P.hp=P.en=100;K.brot=1;G.geraeusch('kasse');G.say('Satt. Ein Butterbrot ist in der Tasche.',2.8)}}
function kann(id){if(!da(id)||auftrag())return false;if(rest(id)){sagt(id,satz(id,'noch'));return false}if(TU[id]()===false){G.say('Hier geht das gerade nicht.',2);return false}
K.bereit[id]=K.uhr+KANN[id].warte*(1-.15*stufe(id));mehr(id,2);sagt(id,satz(id,'kann'));G.save();return true}
function reden(id){let T=FREUNDE[id].tief,i=T.findIndex((t,i)=>stufe(id)>i&&!(K.reden[id]>i));if(i<0)return sagt(id,plauder(id));K.reden[id]=i+1;K.wert[id]=Math.min(100,punkte(id)+4);G.save()
let z=T[i][1].map(([wer,t])=>({wer,t}));if(P.mode!=='foot'||auto()){G.funk(z);return}
let k=['halb','nah','schulter'];G.play(z.map((b,n)=>({...b,mit:[b.wer==='lakuee'?id:'lakuee'],haltung:b.wer==='seb'||b.wer==='ziege'?'rauchen':'reden',kamera:k[n%3]})),()=>{})}
function plauder(id){let l=lage(),f=FREUNDE[id].plauder.filter(p=>passt(p[0],l)),b=f.filter(p=>p[0]);return neu(b.length&&Math.random()<.6?b:f,p=>p[1])?.[1]}

// ---------- Das Handy ----------
function handy(){if(auftrag())return G.say('Das Handy bleibt in der Tasche. Erst der Auftrag.',2);if(E.dialog||G.movie)return;liste=null;schirmZu();schirm={i:0};G.tone(520,.05,.03);male()}
function freunde(){zeigeListe({titel:'Freunde',text:K.post?K.post:'Wen rufst du an?',zurueck:handy,e:[...sichtbare().map(id=>{let r=rest(id);return {t:name(id),farbe:LEUTE[id].farbe,rechts:'♥'.repeat(stufe(id)+1),info:da(id)?'ist bei dir · '+KANN[id].name+(r?' in '+r+' s':' bereit'):kommt.some(k=>k.id===id)?'ist unterwegs':weg(id)?'geht nicht ran':LEUTE[id].rolle,bleib:da(id),tu:()=>da(id)?freund(id):rufe(id)}})]});K.post=null}
G.apps.unshift({id:'freunde',name:'Freunde',farbe:'#7fb2ff',zeichen:'♥',info:()=>meine.size?meine.size+' dabei':'anrufen',neu:()=>K.post?1:0,direkt:freunde},{id:'treffen',name:'Treffen',farbe:'#5fe3d0',zeichen:'☕',info:()=>tr?'läuft':'ohne Druck',direkt:()=>treffenListe()},{id:'kamera',name:'Kamera',farbe:'#c79bff',zeichen:'◉',info:()=>K.fotos+' Bilder',direkt:()=>foto.start()})
/** Nachricht aufs Handy, z.B. G.handy.nachricht('Wohnung in der Nordstadt frei') */
G.handy={oeffne:app,zu:allesZu,get offen(){return !!(liste||schirm)},nachricht(t){K.post=t;if(auto())return;G.geraeusch('handy');G.say('Neue Nachricht · N öffnet das Handy',3)}}
function freund(id){let i=FREUNDE[id].tief.findIndex((t,i)=>stufe(id)>i&&!(K.reden[id]>i)),r=rest(id);zeigeListe({titel:name(id),text:STUFEN[stufe(id)]+' · '+punkte(id)+' von 100',zurueck:freunde,e:[{t:KANN[id].name,farbe:LEUTE[id].farbe,info:KANN[id].info,rechts:r?r+' s':'bereit',tu:()=>kann(id)},{t:'Reden',info:i<0?'Einfach so':'„'+FREUNDE[id].tief[i][0]+'“',rechts:i<0?'':'neu',tu:()=>reden(id)},{t:'Bis später',info:name(id)+' geht nach Hause',tu:()=>tschuess(id)}]})}

// ---------- Treffen ----------
let tr=null
const schnitt=d=>d.leute.reduce((s,id)=>s+punkte(id),0)/d.leute.length
function offen(d){if(d.erna&&weg('erna'))return null;if(d.ohneErna&&!weg('erna'))return null;let f=d.leute.find(id=>weg(id));if(f)return {zu:1,info:name(f)+' kann gerade nicht'};if(d.fahrt&&!S.welt.strom)return {zu:1,info:'Ohne Strom fährt keine Bahn'}
if(schnitt(d)<[0,8,25][d.ab])return {zu:1,info:'Verbringt erst mehr Zeit miteinander'};let r=(K.treffen[d.id]?.bis||0)-K.uhr;return r>0?{zu:1,info:'Wieder in '+Math.ceil(r/60)+' min'}:{info:d.info}}
function treffenListe(){zeigeListe({titel:'Treffen',text:'Kein Zeitdruck. Hingehen, wenn du magst.',zurueck:handy,e:[...(tr?[{t:'Treffen absagen',info:tr.d.name,tu:()=>{G.say('Abgesagt. Kein Problem.',2);treffenEnde()}}]:[]),...TREFFEN.map(d=>[d,offen(d)]).filter(x=>x[1]).map(([d,o])=>({t:d.name,farbe:K.treffen[d.id]?'#71f0a2':'#5fe3d0',zu:o.zu,info:o.info,rechts:d.leute.length+' dabei',tu:()=>treffen(d.id)}))]})}
function treffen(id){let d=TREFFEN.find(t=>t.id===id);if(!d||auftrag()||offen(d)?.zu!==undefined||!offen(d))return false;treffenEnde();E.ende(true);tr={d,phase:'hin',ort:null,leute:[]};G.say(d.name+' · Folge der türkisen Säule',4);return true}
function trOrt(){if(tr.ort)return tr.ort;let o=G.ORTE[tr.d.ort];if(hyp(o[1]-P.x,o[2]-P.z)>300)return {x:o[1],z:o[2],y:P.y,fern:true};let s=tr.d.raum?G.tuer(tr.d.raum):G.stelle(tr.d.ort);tr.ort={x:s.x,z:s.z,y:s.y,angle:s.angle}
if(!tr.d.raum)tr.leute=tr.d.leute.filter(id=>!da(id)).map((id,i,l)=>{let w=i*TAU/Math.max(3,l.length)+.6,p={x:s.x+sin(w)*1.5,z:s.z-cos(w)*1.5};W.collide(p,.4,s.y);let a=G.figur(id);a.sitz=0;a.down=0;return {a,id,x:p.x,z:p.z,y:W.ground(p.x,p.z,s.y+1),angle:w+PI,halt:tr.d.haltung?.[id]||'reden'}});return tr.ort}
function trLeuteWeg(){for(let l of tr?.leute||[])if(!begleiter.includes(l.a))l.a.model.visible=false}
function treffenEnde(){if(!tr)return;trLeuteWeg();wurfWeg();tr=null}
const bilder=l=>{let o=tr.d.raum?{raum:tr.d.raum}:{ort:tr.d.ort};return l.map(b=>({...b,...o,mit:[...tr.d.leute,'lakuee'].filter(x=>x!==b.wer).slice(0,b.kamera==='total'||b.kamera==='drohne'?7:3)}))}
function trStart(){let t=tr,d=t.d;t.phase='film';trLeuteWeg();if(P.car)P.car.speed=0
G.play(bilder(d.vor),()=>{if(tr!==t||auftrag())return;if(d.wurf)return wurfStart();if(d.fahrt)return fahrtStart();t.phase='spiel'
G.minispiel(d.spiel,{titel:d.titel,schwer:1,wer:d.leute[0]}).then(r=>{if(tr===t)trSchluss(r.ok)}).catch(e=>{console.error('Treffen',e);if(tr===t)trSchluss(false)})})}
function trSchluss(ok){let t=tr,d=t.d;t.phase='film';wurfWeg();if(auftrag())return treffenEnde();G.play(bilder(ok?d.gut:d.naja),()=>{if(tr!==t)return;treffenEnde();let n=(K.treffen[d.id]?.n||0)+1;K.treffen[d.id]={n,bis:K.uhr+600,ok:ok||K.treffen[d.id]?.ok};P.hp=P.en=100;for(let id of d.leute)mehr(id,ok?10:7);G.karte('Schöner Abend',d.name,ok?'Freundschaft +10':'Freundschaft +7. Gelacht habt ihr trotzdem.',4);G.save()})}
// Schwebebahnfahrt
function fahrtStart(){let st=W.stations.reduce((a,b)=>d2(W.onRail(a.s),P)<d2(W.onRail(b.s),P)?a:b),t=G.trains.reduce((a,b)=>Math.abs(a.s-st.s)<Math.abs(b.s-st.s)?a:b);G.leave?.();if(P.car){P.car.speed=0;P.car.stolen=true;P.car=null}t.s=st.s;t.last=t.at=st;t.wait=2;t.v=0;P.train=t;P.mode='bahn';P.look=0;let r=W.onRail(t.s);P.yaw=Math.atan2(r.ux*t.dir,-r.uz*t.dir);tr.phase='fahrt';tr.t=0;tr.n=0;G.say('Bleib sitzen und genieß die Fahrt. V schaut von außen.',4)}
// Dosenwerfen
let wurf=null
const dose=[0xd23e3b,0x5fe3d0,0xffdc39,0xc79bff,0x71f0a2,0xff9d45]
function wurfStart(){let o=tr.ort||trOrt(),best=0,w=0;for(let i=0;i<16;i++){let a=i*TAU/16,e={x:o.x+sin(a)*11,z:o.z-cos(a)*11,y:o.y+1.2},q=W.ray({x:o.x,y:o.y+1.4,z:o.z},e)-Math.abs(W.ground(e.x,e.z)-o.y)*.12;if(q>best){best=q;w=a}}
let x=o.x+sin(w)*8,z=o.z-cos(w)*8,y=W.ground(x,z,o.y+1),g=group(scene,x,y,z);g.rotation.y=-w;box(g,0x6d4e33,0,.5,0,1.5,1,.5);bake(g)
wurf={g,x,y,z,w,o,rest:5,baelle:[],t:0,dosen:[[-.3,0],[0,0],[.3,0],[-.15,1],[.15,1],[0,2]].map(([a,h],i)=>{let m=cyl(scene,dose[i],x+cos(w)*a,y+1.14+h*.27,z+sin(w)*a,.105,.26,12,1);return {m,h,a,v:null}})}
tr.phase='wurf';P.x=o.x;P.z=o.z;P.y=o.y;P.vx=P.vz=0;P.yaw=w;P.pitch=0;G.figur('lakuee').angle=w;G.say('Ziel mit der Mitte des Bildes, E wirft. Fünf Bälle.',4)}
function werfen(){let c=G.camera,r=new T.Vector3(0,0,-1).applyQuaternion(c.quaternion),t=((wurf.x-c.position.x)*sin(wurf.w)-(wurf.z-c.position.z)*cos(wurf.w))/Math.max(.2,r.x*sin(wurf.w)-r.z*cos(wurf.w)),z=c.position.clone().addScaledVector(r,clamp(t,3,30)),a={x:P.x+cos(P.yaw)*.25,y:P.y+1.55,z:P.z+sin(P.yaw)*.25},s=hyp(z.x-a.x,z.y-a.y,z.z-a.z)/17
let m=oval(scene,0xfff4d8,a.x,a.y,a.z,.075,.075,.075);wurf.baelle.push({m,...a,vx:(z.x-a.x)/s,vy:(z.y-a.y)/s+4.9*s,vz:(z.z-a.z)/s,t:0});wurf.rest--;G.tone(300,.12,.04,'triangle',0,2);const h=G.figur('lakuee');h.punch=.38;h.angle=P.yaw}
function umfallen(d,vx,vy,vz){if(d.v)return;d.v=[vx,vy,vz];G.tone(900+Math.random()*500,.09,.05,'square');for(let o of wurf.dosen)if(!o.v&&o.h===d.h+1&&Math.abs(o.a-d.a)<.2)setTimeout(()=>wurf&&umfallen(o,vx*.3,1,vz*.3),110)}
function wurfTick(dt){let w=wurf;if(d2(P,w.o)>7&&d2(P,w.o)<60&&d2(P,w)<4.5)G.say('Hinter die Linie, Laküe!',1)
for(let b of w.baelle)if(b.t<2.5){b.t+=dt;let n=4;for(let i=0;i<n;i++){b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;b.z+=b.vz*dt/n;b.vy-=9.8*dt/n;for(let d of w.dosen)if(!d.v){let p=d.m.position;if(Math.abs(p.y-b.y)<.2&&hyp(p.x-b.x,p.z-b.z)<.25){umfallen(d,b.vx*.35+(Math.random()-.5)*2,2,b.vz*.35+(Math.random()-.5)*2);b.vx*=.75;b.vz*=.75}}}let y=W.ground(b.x,b.z,b.y+1)+.07;if(b.y<y){b.y=y;b.vy*=-.4;b.vx*=.6;b.vz*=.6}b.m.position.set(b.x,b.y,b.z)}
for(let d of w.dosen)if(d.v){let p=d.m.position,y=w.y+.1;d.v[1]-=9.8*dt;p.x+=d.v[0]*dt;p.y+=d.v[1]*dt;p.z+=d.v[2]*dt;d.m.rotation.x+=dt*9;if(p.y<y){p.y=y;d.v=[0,0,0];d.m.rotation.set(PI/2,0,d.a*9)}}
let weg=w.dosen.filter(d=>d.v).length;if(weg===6||!w.rest&&w.baelle.every(b=>b.t>1.6)){if((w.t+=dt)>1.2){let ok=weg===6;G.say(weg+' von 6 Dosen',2);trSchluss(ok)}}}
function wurfWeg(){if(!wurf)return;wurf.g.removeFromParent();wurf.g.traverse(o=>o.geometry?.dispose?.());for(let d of wurf.dosen)d.m.removeFromParent();for(let b of wurf.baelle)b.m.removeFromParent();wurf=null}
function treffenTick(dt){let t=tr,o=trOrt();if(t.phase==='hin'){for(let l of t.leute){if(begleiter.includes(l.a))continue;let s=!P.raum&&d2(l,P)<150;l.a.model.visible=s;if(s){l.a.x=l.x;l.a.z=l.z;l.a.angle=d2(l,P)<6?Math.atan2(P.x-l.x,l.z-P.z):l.angle;G.poseAt(l.a,dt,0,l.y,l.halt)}}}
else if(t.phase==='wurf')wurfTick(dt)
else if(t.phase==='fahrt'){t.t+=dt;if(P.mode!=='bahn')return trSchluss(false);if(t.t>6+t.n*8.5&&t.n<t.d.reden.length){let z=t.d.reden[t.n++];G.funk([{wer:z[0],t:z[1]}])}
if(t.t>10+t.d.reden.length*8.5&&P.train){let q=W.onRail(P.train.s,P.train.dir*9);G.land(W.safe(q.x,q.z));trSchluss(true)}}}

// ---------- Mitfahren: alle sitzen sichtbar im Auto ----------
const PLATZ=[[.42,-.12],[-.42,.62],[.42,.62]],drin=new Set();let scheibe=null
function sitzAuf(a){if(!drin.delete(a))return;a.model.rotation.set(0,a.model.rotation.y,0);a.model.scale.setScalar(1);if(a.blob)a.blob.visible=true}
function setze(a,c,x,z,lenkt,dt){if(!drin.has(a)){drin.add(a);if(a.blob)a.blob.visible=false}G.haltung(a,dt,'sitzen',1)
for(let i=0;i<2;i++){let s=i?1:-1;a.legs[i].rotation.set(1.72,0,s*.04);a.knie[i].rotation.set(-.12,0,0);a.fuss[i].rotation.set(-.5,0,0);if(lenkt){a.arms[i].rotation.set(1.0,0,s*.03);a.elle[i].rotation.set(.35+(i?-1:1)*(c.steer||0)*.25,0,0)}}
let g=a.gr||1,s=c.sitze?.[lenkt?0:1]?.y??.0-(g-1)*1.1;v3.set(x,s,z).applyEuler(c.model.rotation);a.model.position.set(c.model.position.x+v3.x,c.model.position.y+v3.y,c.model.position.z+v3.z);a.model.rotation.order='YXZ';a.model.rotation.copy(c.model.rotation);a.model.scale.setScalar(.88);a.model.visible=true;a.x=c.x;a.z=c.z;a.y=c.y}
/** Dunkle Scheiben des eigenen Autos werden durchsichtig, solange jemand drin sitzt */
function fenster(c){if(scheibe?.c===c)return;if(scheibe){for(let [o,m,g] of scheibe.l){if(g){m.color.copy(o.material.color);m.userData.lage.copy(o.material.userData.lage);g.removeFromParent();g.material.dispose();o.material.dispose()}o.material=m}scheibe=null}if(!c)return;scheibe={c,l:[]};let neu=[];c.model.traverse(o=>{let m=o.material;if(o.isMesh&&m?.userData?.fenster){let [k,s]=m.userData.fenster(),g=o.clone(false);g.material=s;g.castShadow=false;g.renderOrder=3;scheibe.l.push([o,m,g]);o.material=k;neu.push([o,g]);return}if(o.isMesh&&m&&!Array.isArray(m)&&!m.map&&(m.userData?.glas||m.color?.getHex()===0x28263e)){let k=m.clone();k.transparent=true;k.opacity=.3;k.depthWrite=false;scheibe.l.push([o,m]);o.material=k}});for(let [o,g] of neu)o.parent.add(g)}
const fahrgast=()=>E.fahrgast
function sitzen(dt){let c=P.mode==='car'&&!P.raum&&!G.movie&&!G.credits?P.car:null;fenster(c);if(!c){for(let a of [...drin])sitzAuf(a);return}
let h=G.figur('lakuee'),l=[...begleiter];setze(h,c,-.42,-.12,true,dt);h.model.visible=G.camera.position.distanceTo(c.model.position)>2.2;let f=fahrgast();if(f)l=[...l.slice(0,2),f];l.slice(0,3).forEach((a,i)=>{let p=PLATZ[i];setze(a,c,p[0],p[1],false,dt)});for(let a of [...drin])if(a!==h&&!l.includes(a))sitzAuf(a)}

// ---------- Leute auf der Straße ----------
let leuteT=0,rufT=8,hupT=0
const spr=a=>{let l=RUFE.gruppe,w=S.welt;if(Math.random()<.45){let k=!w.strom?'dunkel':w.wetter!=='klar'&&RUFE[w.wetter]?w.wetter:w.zeit==='nacht'?'nacht':null;if(k)l=RUFE[k]}if(amMarkt(a)&&Math.random()<.5)l=RUFE.markt;return neu(l,x=>x)}
const amMarkt=a=>G.maerkte.some(m=>d2(m,a)<26)
function gruppen(){// Wartende stehen in kleinen Runden zusammen, eine Person redet, die anderen hören zu
let st=peds.filter(a=>a.steht&&a.live&&!a.regie&&!a.ko&&!(a.flee>0)),runden=new Set();for(let a of st){if(a._r&&(hyp(a.x-a._r.x,a.z-a._r.z)>2.6))a._r=null;if(a._r)runden.add(a._r)}
for(let r of runden)r.l=r.l.filter(a=>a._r===r&&a.live)
for(let a of st)if(!a._r){let d=d2(a,P),r=null;if(d>32)r=[...runden].filter(r=>r.l.length<r.max&&hyp(r.x-P.x,r.z-P.z)<115&&hyp(r.x-P.x,r.z-P.z)>24)[0]
if(r){let w=r.w+r.l.length*TAU/r.max,p={x:r.x+sin(w)*.95,z:r.z-cos(w)*.95};let o={...p};W.collide(o,.35,r.y);if(d2(o,p)<.3&&Math.abs(W.ground(p.x,p.z,r.y+1)-r.y)<.6){a.x=p.x;a.z=p.z;a.y=W.ground(p.x,p.z,r.y+1);r.l.push(a);a._r=r;continue}}
r={x:a.x-sin(a.angle)*-.95,z:a.z-cos(a.angle)*.95,y:a.y,w:Math.random()*TAU,max:2+(Math.random()*3|0),l:[a],tanz:Math.random()<.4,t:0};r.w=Math.atan2(a.x-r.x,r.z-a.z);if(W.houseAt(r.x,r.z)||W.roadAt(r.x,r.z,1)?.d<-.3){r.max=1}a._r=r;runden.add(r)}
let nr=G.time/3|0;for(let r of runden){let n=r.l.length;if(n<2)continue;let tanz=r.tanz&&amMarkt(r)&&S.welt.zeit!=='tag'&&S.welt.strom;r.l.forEach((a,i)=>{if(a._bis>G.time)return;let wer=(nr+(Math.abs(r.w)*9|0))%n,o=r.l[wer];a.halt=tanz?'tanzen':i===wer?'reden':S.welt.wetter==='schnee'&&(nr+i)%7===0?'jubeln':'stehen';a.angle=i===wer||tanz?Math.atan2(r.x-a.x,a.z-r.z):Math.atan2(o.x-a.x,a.z-o.z)})}
let regen=S.welt.wetter==='regen';for(let a of peds)if(!a.steht&&a.live&&!a.regie){a._v??=a.speed;if(a.speed!==a._v&&a.speed!==a._v*1.5)a._v=a.speed;a.speed=a._v*(regen&&!a.schirm?1.5:1)}
G.leben.runden=[...runden].filter(r=>r.l.length>1).length}
/** Kurze Reaktion: Haltung und Ruf */
function reagiere(a,halt,t,s=2){if(a.regie||a.ko)return;a._bis=G.time+s;if(a.steht){a._halt0??=a.halt;a.halt=halt;a.angle=Math.atan2(P.x-a.x,a.z-P.z)}else{a.plausch=s;a.geste=halt}if(t)blase(a,t)}
function hupe(){if(hupT>0||P.mode!=='car')return;hupT=1.1;let c=P.car,n=0;for(let a of peds.filter(a=>a.live&&!a.ko&&!a.regie&&d2(a,c)<20).sort((a,b)=>d2(a,c)-d2(b,c)).slice(0,6)){let f=(a.x-c.x)*sin(c.angle)-(a.z-c.z)*cos(c.angle),q=Math.abs((a.x-c.x)*cos(c.angle)+(a.z-c.z)*sin(c.angle));if(f>0&&q<2.4&&!a.steht){a.flee=1.6}else reagiere(a,Math.random()<.4?'jubeln':'reden',n++<1?neu(a.oma?RUFE.hupeAlt:RUFE.hupe,x=>x):null)}return n}
function leute(dt){hupT-=dt;leuteT-=dt;if(leuteT<=0){leuteT=.6;if(!P.raum)gruppen()}
let c=P.car;if(c&&P.mode==='car'){let q=Math.abs(wrap(c.angle-(c.drift??c.angle)));c._quer=q>.38&&c.speed>9?(c._quer||0)+dt:0;if(c._quer>.45&&!(c._jub>G.time)){c._jub=G.time+5;let l=peds.filter(a=>a.live&&!a.ko&&!a.regie&&d2(a,c)<26).slice(0,5);l.forEach((a,i)=>reagiere(a,a.oma?'reden':'jubeln',i?null:neu(a.oma?RUFE.driftAlt:RUFE.drift,x=>x),2.6));merke('drift')}}
if((rufT-=dt)<=0&&!P.raum&&!auto()){rufT=9+Math.random()*12;if(P.mode==='foot'){let l=peds.filter(a=>a.live&&!a.regie&&!a.ko&&a.model.visible&&a.halt==='reden'&&d2(a,P)<13);if(l.length)blase(pick(l),spr(l[0]))}}
for(let a of peds){if(a.geste&&!(a.plausch>0))a.geste=null;if(a._halt0&&!(a._bis>G.time)){a.halt=a._halt0;a._halt0=null}}}

// ---------- Freunde reden unterwegs ----------
let naechst=14,reakt=0,altBump=0,zeitDa=0,post=240
function merke(art){if(reakt>0||auto()||!meine.size)return;let id=pick([...meine]);if(!FREUNDE[id][art])return;reakt=9;naechst=Math.max(naechst,14);sagt(id,satz(id,art))}
function mitreden(dt){reakt-=dt;let c=P.mode==='car'?P.car:null;if(c){if((c.bump||0)>.35&&altBump<=.35)merke('crash');altBump=c.bump||0;if(c.speed>33&&reakt<=0&&!(c._raser>G.time)){c._raser=G.time+45;merke('raser')}}if(peds.some(a=>a.ko>7.8))merke('ko')
if(!meine.size||auto())return;if((naechst-=dt)>0||!still()||tr?.phase==='fahrt')return;naechst=20+Math.random()*20;let ids=[...meine]
if(ids.length>1&&Math.random()<.45){let l=lage(),d=DUO.filter(([b,z])=>z.every(x=>meine.has(x[0]))&&passt(b,l)&&!gesagt.has(z[0][1]));if(d.length){let z=pick(d)[1];gesagt.add(z[0][1]);G.funk(z.map(([wer,t])=>({wer,t})));return}}
let id=pick(ids);sagt(id,plauder(id))}
function nachricht(dt){if(auto()||meine.size||tr||(post-=dt)>0)return;post=420+Math.random()*240;let d=pick(TREFFEN.filter(d=>{let o=offen(d);return o&&!o.zu}));if(!d)return;let id=pick(d.leute);K.post=name(id)+': „'+d.name+'? '+d.info+'“';G.geraeusch('handy');G.say('Nachricht von '+name(id)+' · N öffnet das Handy',4)}

// ---------- Zusammenbau ----------
const E=ereignisse(G,{blase,zeigeListe,da,mehr,platzFrei:()=>!tr,sagt,merke,K,auto,liste:()=>liste||schirm,listeWeg(){allesZu()},erreichbar:id=>!weg(id)}),foto=fotomodus(G,{K,hum,zu:()=>allesZu(),fertig:n=>E.fotoFertig(n)})
let start=true,altAuftrag=false
const ziel=()=>versteck?{...versteck,t:versteck.name}:tr?.phase==='hin'?{...trOrt(),t:tr.d.name}:E.ziel()
function tick(dt){K.uhr+=dt
let q=auftrag();if(q){if(!altAuftrag||meine.size||tr||kommt.length)raeumen();altAuftrag=true;start=false;leute(dt);return}
if(altAuftrag){altAuftrag=false;E.pause(60)}
if(start){start=false;let l=(K.dabei||[]).filter(id=>IDS.includes(id)&&!weg(id)).slice(0,3);if(l.length)mitnehmen(l);else K.dabei=[]}
for(let k of [...kommt])if((k.t-=dt)<=0){if(P.mode==='car'&&Math.abs(P.car.speed)>5){if(!k.h){k.h=true;G.say(name(k.id)+' winkt am Straßenrand. Kurz anhalten!',3.5)}k.t=.3;continue}kommt.splice(kommt.indexOf(k),1);ankunft(k.id)}
// wer dabei ist, steht nicht zugleich als Bewohner im Zimmer; verschwundene Einträge abgleichen
if(P.raum){let b=G.bewohner;for(let i=b.length;i--;)if(begleiter.includes(b[i])){let a=b[i];b.splice(i,1);a.sitz=0;a.halt=null;a.weg=true}}
for(let id of [...meine])if(!begleiter.some(b=>b.id===id)){meine.delete(id);K.dabei=[...meine]}
let mensch=G.enemies.some(e=>e.mensch);for(let a of begleiter)if(meine.has(a.id)){if(a.id==='mike'||mensch)a.kaempft=a.id==='mike'&&mensch;if(a.lauf>0){a.lauf-=dt;if(a.lauf<=0&&d2(a,P)>7)a.weg=true}a.spricht=!still()&&$('untertitel').firstChild.textContent===name(a.id)}
if(meine.size&&(zeitDa+=dt)>15){zeitDa=0;for(let id of [...meine])mehr(id,1)}
if(turbo>0){turbo-=dt;let c=P.car;if(P.mode==='car'&&G.mixed()[0]>0&&c.speed<44)c.speed=Math.min(44,c.speed+16*dt);P.en=100}
if(rabatt>0){rabatt-=dt;let n=geld-S.cash;if(n>0&&n!==50&&n<3000){let z=Math.max(1,Math.round(n*.3));S.cash+=z;G.say('Rabatt von Lakrümeli: '+z+' € zurück',2)}}geld=S.cash
if(K.brot&&P.hp>0&&P.hp<30){K.brot=0;P.hp=100;G.say('Ernas Butterbrot. Gerade rechtzeitig.',2.6)}
if(versteck){if(d2(P,versteck)<3.2&&P.mode!=='air'){versteck=null;if(G.polizei?.aktiv())G.polizei.frei('versteckt');P.heat=0;let g=20+Math.random()*5*(4+stufe('kraehe')*3)|0;S.cash+=g;P.hp=P.en=100;G.geraeusch('kasse');G.say('Versteckt. Hier sucht keiner · +'+g+' € und eine Tüte Chips',3.5);G.save()}else if(d2(P,versteck)>260)versteck=null}
if(tr)treffenTick(dt);if(G.movie||G.spielt)return
E.tick(dt);leute(dt);mitreden(dt);nachricht(dt)
if((hierT-=dt)<=0){hierT=2;let d=1e9;for(let [n,x,z] of G.VIERTEL){let q=hyp(x-P.x,z-P.z);if(q<d){d=q;hier=n}}}}
function zuerst(){// E zuerst für Treffen und Ereignisse
if(auftrag())return false
if((schirm||liste&&!liste.fest)&&G.tap.KeyE){G.tap.KeyE=0;nimm();return true}
if(liste?.fest){if(G.tap.KeyE){G.tap.KeyE=0;nimm()}return true}
if(tr?.phase==='wurf'){G.act(wurf.rest?'Werfen · noch '+wurf.rest:'Kein Ball mehr');if(G.tap.KeyE&&wurf.rest&&d2(P,wurf)>4.5&&P.mode==='foot')werfen();G.tap.KeyE=0;return true}
if(tr?.phase==='hin'&&(P.mode==='foot'||P.mode==='car'&&Math.abs(P.car.speed)<4)&&!P.raum&&d2(P,trOrt())<(P.mode==='car'?9:tr.d.raum?3:4.5)){G.act('Treffen: '+tr.d.name);if(G.tap.KeyE){G.tap.KeyE=0;trStart()}return true}
return E.aktion()}
function taste(k){if(foto.an)return foto.taste(k);if(G.paused)return false
if(liste){if(k==='ArrowDown'||k==='ArrowUp'){rolle(k==='ArrowDown'?1:-1);return true}if(k==='Enter'||k==='NumpadEnter'){nimm();return true}let n=/^(Digit|Numpad)[1-9]$/.test(k)?+k.slice(-1)-1:-1;if(n>=0&&liste.e[n]){liste.i=n;nimm();return true}if((k==='KeyN')&&!liste.fest){allesZu();return true}if((k==='Escape'||k==='Backspace')&&!liste.fest){zurueck();return true}}
if(schirm){if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)&&handyE.contains(document.activeElement)){if(k==='Escape'||k==='Enter')document.activeElement.blur();return true}
if(schirm.el?.taste?.(k))return true;let z=schirm.app?1:3;if(k==='ArrowDown'||k==='ArrowUp'){schirmRolle(k==='ArrowDown'?z:-z);return true}if(k==='ArrowLeft'||k==='ArrowRight'){schirmRolle(k==='ArrowRight'?1:-1);return true}if(k==='Enter'||k==='NumpadEnter'){schirmNimm();return true}if(k==='KeyN'){allesZu();return true}if(k==='Escape'||k==='Backspace'){zurueck();return true}}
if(k==='KeyN'){handy();return true}if(k==='KeyB'){foto.start();return true}
if(k==='KeyH'&&P.mode==='car'){for(let f of [392,494])G.tone(f,.38,.06,'sawtooth',0,1);hupe();return true}
return false}
/** Tasten des Controllers, bevor das Spiel sie bekommt */
let aZeit=0;function pad(k){if(foto.an)return true;if(k==='Space'&&performance.now()-aZeit<80)return true;if(k==='Handy'){if(liste?.fest)return true;if(liste||schirm)allesZu();else handy();return true}if(!liste&&!schirm)return false
if(k==='KeyT'||k==='KeyR'){rolle(k==='KeyR'?1:-1);return true}if(k==='JoyA'){aZeit=performance.now();nimm();return true}if(k==='ShiftLeft'&&!liste?.fest){zurueck();return true}return false}
function bild(dt){const h=G.figur('lakuee');h.geste=null;for(let b of blasen)if(b.t>0&&(b.t-=dt)<=0&&b.a){b.a.spricht=false}
sitzen(dt);let g=G.movie||auftrag()||P.raum?null:ziel();lampe.visible=!!g;if(g){lampe.position.set(g.x,(g.fern?W.ground(g.x,g.z):g.y)+19,g.z);lampe.scale.set(g.klein?.6:1.3,1,g.klein?.6:1.3);lampe.material.opacity=.2*clamp((d2(g,G.camera.position)-3)/20,.1,1)}E.bild(dt)}
let markT=0;function hud(){if(schirm&&++markT%15===0)markiere();for(let b of blasen){let s=b.t>0&&b.a&&b.a.model.visible&&d2(b.a,P)<45;b.e.hidden=!(s&&projiziere({x:b.a.model.position.x,y:b.a.model.position.y,z:b.a.model.position.z},1.95*(b.a.gr||1),b.e))}
let g=auftrag()||P.raum?null:ziel();if(g){let s=projiziere(g,2.6,zielE);if(!s){let w=wrap(Math.atan2(g.x-P.x,P.z-g.z)-P.yaw);zielE.style.left=(w>0?92:8)+'%';zielE.style.top='46%'}let t=g.t+' · '+Math.round(d2(g,P))+' m';if(zielE.textContent!==t)zielE.textContent=t}zielE.hidden=!g}
function menue(el){let d=document.createElement('div');d.className='knopf';let k=(t,f)=>{let b=document.createElement('button');b.textContent=t;b.onclick=f;d.append(b)};if(!auftrag())k('Handy · N',()=>{G.pause(false);handy()});k('Fotomodus · B',()=>{G.pause(false);foto.start()});el.append(d)
let p=document.createElement('p');p.textContent=sichtbare().map(id=>name(id)+' '+'♥'.repeat(stufe(id)+1)).join('  ·  ');el.append(p)}
// Pausenmenü mit dem Controller bedienen: Steuerkreuz wählt, A drückt, B zurück
if(!globalThis.PAUSENPAD){globalThis.PAUSENPAD='leben';let alt={};setInterval(()=>{if(!G.paused||foto.an||$('pause').hidden){alt=null;return}let p=null;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}if(!p)return;let n={a:p.buttons[0]?.pressed,b:p.buttons[1]?.pressed,h:p.buttons[12]?.pressed||p.axes[1]<-.6,r:p.buttons[13]?.pressed||p.axes[1]>.6};if(alt){let l=[...$('pause').querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled),i=l.indexOf(document.activeElement);if(n.r&&!alt.r)l[(i+1)%l.length]?.focus();if(n.h&&!alt.h)l[(i-1+l.length)%l.length]?.focus();if(n.a&&!alt.a&&i>=0)l[i].click();if(n.b&&!alt.b)G.pause(false)}alt=n},50)}
G.hupe=hupe
G.leben={rufe,kann,reden,tschuess,treffen,handy,taste,pad,weg,mehr,stufe,punkte,meine,kommt,TREFFEN,IDS,E,foto,K,blase,gruppen,raeumen,nimm,passt,plauder,zeigeListe,app,freunde,get schirm(){return schirm},get tr(){return tr},get liste(){return liste},get wurf(){return wurf},get versteck(){return versteck},drin,get scheibe(){return scheibe}}
return {tick,bild,hud,zuerst,taste,pad,menue}}
