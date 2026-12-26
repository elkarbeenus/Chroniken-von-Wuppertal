// Bequemes: Spielstände, Schnellreise, Tastenbelegung, Regler, Controller im Menü, einmalige Tipps.
// Einstellungen liegen in 'chroniken-komfort' (wegweiser.js: einst), Spielstände in 'chroniken-1' und 'chroniken-1-platzN'.
import {einst} from './wegweiser.js'
const {min,max,hypot,abs,round}=Math
const el=(n,o={},...k)=>{let e=document.createElement(n);for(let i in o)i==='text'?e.textContent=o[i]:i in e?e[i]=o[i]:e.setAttribute(i,o[i]);e.append(...k);return e}
const knopf=(text,onclick,o)=>el('button',{type:'button',text,onclick,...o})
const zeit=t=>new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
export const PLAETZE=4
/** Regler: [Name, Vorgabe, kleinst, größt, Schritt, Anzeige] */
export const REGLER={
ton:['Geräusche',100,0,150,10,v=>v+' %'],musik:['Musik',100,0,150,10,v=>v+' %'],
maus:['Maus: Tempo',100,30,250,10,v=>v+' %'],stick:['Controller: Blicktempo',100,40,200,10,v=>v+' %'],
sicht:['Sichtfeld',0,-10,25,1,v=>62+v+'°'],wackel:['Kamera-Bewegung',100,0,100,25,v=>v?v+' %':'ruhig'],
schrift:['Schriftgröße',100,80,160,10,v=>v+' %'],rede:['Tempo der Dialoge',100,70,220,10,v=>v+' %']}
/** Schalter: [Name, Vorgabe] */
export const SCHALTER={selbst:['Dialoge erst auf Knopfdruck weiter',false],kipp:['Blick hoch und runter umkehren',false],pfeile:['Pfeile auf der Fahrbahn',true],tipps:['Tipps zeigen',true]}
export const HUD=['Alles','Weniger','Aus']
/** Belegbare Tasten: Code im Spiel -> Bedeutung */
export const TASTEN={KeyW:'Vorwärts, Gas',KeyS:'Rückwärts, Bremse',KeyA:'Links',KeyD:'Rechts',ShiftLeft:'Schneller, Turbo',Space:'Springen, Handbremse',KeyE:'Aktion, einsteigen',KeyF:'Schlagen, feuern, Rennen',KeyX:'Ausweichen',KeyQ:'Anzug: abheben, landen',KeyC:'Sinken',KeyG:'Raketen',KeyH:'Hupe, Anzug anlegen',KeyT:'Auto rufen',KeyR:'Radio',KeyK:'Tuning',KeyN:'Handy',KeyB:'Fotomodus',KeyJ:'Tagebuch',KeyV:'Ansicht wechseln',KeyM:'Karte und Aufträge',KeyP:'Pause'}
const PADTASTEN={0:'Springen, hoch, Handbremse',1:'Schneller, Turbo',2:'Raketen, schlagen',3:'Aktion, einsteigen',4:'Anzug',5:'Ausweichen',12:'Auto rufen',13:'Radio',14:'Handy'}
const PADNAME=['A','B','X','Y','LB','RB','LT','RT','Zurück','Start','L3','R3','Kreuz hoch','Kreuz runter','Kreuz links','Kreuz rechts']
const FEST=['Escape','Enter','Tab','F9','F5','F11','F12','Backquote','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','MetaLeft','MetaRight']
const KURZ={LEER:'Space',SHIFT:'ShiftLeft'},NAMEN={Space:'LEER',ShiftLeft:'SHIFT',ShiftRight:'SHIFT rechts',ControlLeft:'STRG',ControlRight:'STRG rechts',AltLeft:'ALT',AltRight:'ALT GR',CapsLock:'FESTSTELL',Backspace:'RÜCK',Comma:',',Period:'.',Minus:'-',Slash:'-'}
const STIL=`#hud>aside,#hud>nav,#ecke,#meldung,#aktion,#kmh,#tasten,#sender,#untertitel,#txt,#wahl,#ktipp,#pause section+section{zoom:var(--schrift,1)}
body.hud1 #tasten,body.hud1 #stat,body.hud1 #kronen,body.hud1 #sender,body.hud1 #strasse,body.hud1 #kreuz{display:none!important}
body.hud2 #hud>:not(#aktion):not(#meldung):not(#warn):not(#uhr){display:none!important}
#gesichert{position:absolute;right:var(--p);top:50%;font:16px Bar,Arial;color:#fff;background:#14131bdd;padding:7px 13px;border-left:4px solid #71f0a2;border-radius:3px;opacity:0;transition:opacity .4s;pointer-events:none;z-index:5}#gesichert.an{opacity:1}#gesichert.schlecht{border-color:#ff5b5e;font-size:19px}
#ktipp{position:absolute;right:var(--p);top:26%;max-width:330px;background:#14131bf0;border-left:5px solid #5fe3d0;padding:11px 15px;border-radius:3px;font:17px/1.4 Arial;opacity:0;transition:opacity .4s;pointer-events:none}#ktipp.an{opacity:1}#ktipp b{display:block;font:17px Bar;color:#5fe3d0;margin-bottom:3px}body.movie #ktipp{display:none}
.kreihe{display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,150px) 58px;gap:10px;align-items:center;padding:6px 4px;font:16px Arial}.kreihe input{width:100%;accent-color:#ffdc39}.kreihe output{text-align:right}.kzwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:4px 14px}.kzwei button{font-size:15px;padding:7px 10px}.ktaste{display:grid;grid-template-columns:minmax(0,1fr) 96px;gap:8px;align-items:center;font:15px Arial}.ktaste button{font:15px Bar}.ktaste button.warte{background:var(--y);color:#111726}
#kweiter{border-left:5px solid var(--y);background:#1b2133;padding:11px 14px;margin:12px 0}#kweiter>b{font-size:20px}#kweiter p{margin:4px 0 9px;font-size:15px}#kweiter div,.kknoepfe{display:flex;flex-wrap:wrap;gap:7px}#kweiter button,.kknoepfe button{font-size:15px;padding:7px 11px}#kbox details{border-top:1px solid #fff2}#karte{max-width:100%}#kbox summary{font-size:17px}#mehr .auf span{white-space:normal}.kplatz div{display:flex;gap:6px;grid-row:1/3;grid-column:2}.kplatz div button{grid-row:auto}
#pause.pad :focus{outline:4px solid var(--y);outline-offset:2px}#pause:not(.pad) .kpad{display:none}`

export default G=>{
const {P,S}=G,$=i=>document.getElementById(i),auto=()=>!!globalThis.WESTEND_AUTO
document.head.append(el('style',{text:STIL}))
const wert=k=>einst.lies(k,(REGLER[k]||SCHALTER[k])[1])

// ---------- Regler ----------
function wende(){let w=G.wahl;w.maus=wert('maus')/100;w.stick=wert('stick')/100;w.kipp=wert('kipp')?-1:1;w.weit=wert('sicht');w.wackel=wert('wackel')/100;w.rede=wert('rede')/100;w.selbst=wert('selbst')
G.klang.lautT=wert('ton')/100;G.klang.lautM=wert('musik')/100;document.documentElement.style.setProperty('--schrift',wert('schrift')/100)
let h=einst.lies('hud',0);document.body.classList.toggle('hud1',h===1);document.body.classList.toggle('hud2',h===2)}
// funk.js setzt body.className bei Szenen neu, darum hier nachführen
new MutationObserver(()=>{let h=einst.lies('hud',0);if(h&&!document.body.classList.contains('hud'+h))document.body.classList.add('hud'+h)}).observe(document.body,{attributes:true,attributeFilter:['class']})
const setze=(k,v)=>{einst.setze(k,v);wende()}

// ---------- Tasten ----------
let tasten={},rueck={},pads={},hoert=null,karteT=null
navigator.keyboard?.getLayoutMap?.().then(m=>karteT=m).catch(()=>{})
const code=k=>tasten[k]||k
function ordne(){tasten=einst.lies('tasten',{});rueck={};for(let k in tasten)rueck[tasten[k]]=k;pads=einst.lies('pads',{})}
const heisst=c=>NAMEN[c]||karteT?.get(c)?.toUpperCase()||c.replace(/^(Key|Digit)/,'').replace('Numpad','NUM ').toUpperCase()
G.tasteUm=c=>rueck[c]??(tasten[c]&&tasten[c]!==c?'':c)
G.tasteName=t=>KURZ[t]?heisst(code(KURZ[t])):t==='WASD'?(['KeyW','KeyA','KeyS','KeyD'].some(k=>tasten[k])?['KeyW','KeyA','KeyS','KeyD'].map(k=>heisst(code(k))).join(' '):t):/^[A-Z]$/.test(t)?heisst(code('Key'+t)):t
G.padUm=i=>pads[i]??i
/** Legt k auf die Taste c. Wer c bisher hatte, bekommt die alte Taste von k. */
function belege(k,c){if(FEST.includes(c)||!c)return false;let alt=code(k),wer=Object.keys(TASTEN).find(x=>code(x)===c),t={...tasten,[k]:c};if(wer&&wer!==k)t[wer]=alt;for(let x in t)if(t[x]===x)delete t[x];einst.setze('tasten',t);ordne();for(let x in G.keys)G.keys[x]=0;return true}
function belegePad(k,b){let alt=pads[k]??+k,wer=Object.keys(PADTASTEN).find(x=>(pads[x]??+x)===b);if(b===6||b===7||b===8||b===9)return false;let t={...pads,[k]:b};if(wer&&wer!==k)t[wer]=alt;for(let x in t)if(t[x]===+x)delete t[x];einst.setze('pads',t);ordne();return true}
const horch=(b,pad,fertig)=>{hoert?.ende();let alt=b.textContent;b.textContent=pad?'Knopf …':'Taste …';b.classList.add('warte');hoert={pad,fertig,ende(){b.classList.remove('warte');b.textContent=alt;hoert=null}}}
addEventListener('keydown',e=>{if(!hoert)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;let h=hoert;if(e.code==='Escape'||h.pad)return h.ende();if(FEST.includes(e.code))return;h.ende();h.fertig(e.code)},true)

// ---------- Spielstände ----------
const platz=n=>G.KEY+'-platz'+n,lies=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
let zuletzt=0,gutAlt=true,anzeigeT=0,letzteAn=0
const merk=el('div',{id:'gesichert',role:'status'});document.body.append(merk)
function melde(t,schlecht){merk.textContent=t;merk.className=schlecht?'an schlecht':'an';anzeigeT=schlecht?6:1.8}
G.gesichert=gut=>{let n=Date.now();if(gut){zuletzt=n;if(!gutAlt)melde('Gespeichert');else if(n-letzteAn>90000&&G.wache&&!G.paused&&!G.movie){letzteAn=n;melde('Gespeichert')}}else if(gutAlt)melde('Speichern klappt nicht: Der Speicher des Browsers ist voll oder gesperrt.',true);gutAlt=gut}
const titel=()=>G.Q?.stand?G.Q.quests.find(q=>q.id===G.Q.stand.id)?.titel||'':'Freies Spiel'
function sichere(n){G.merkeOrt();let s=JSON.parse(JSON.stringify(S));try{localStorage.setItem(platz(n),JSON.stringify({v:1,zeit:Date.now(),titel:titel(),geld:S.cash,auftraege:S.fertig?.length||0,kronen:S.crowns.length,stand:s}));melde('Platz '+n+' gespeichert');return true}catch{melde('Platz '+n+' ließ sich nicht speichern.',true);return false}}
/** Lädt einen Platz. Der laufende Stand bleibt als „Vor dem letzten Laden“ erhalten. */
function lade(n,neu=()=>location.reload()){let p=lies(n==='vorher'?G.KEY+'-vorher':platz(n));if(!p?.stand||typeof p.stand.cash!=='number'){melde('Dieser Platz ist leer oder beschädigt.',true);return false}
G.merkeOrt();let jetzt={v:1,zeit:Date.now(),titel:titel(),geld:S.cash,auftraege:S.fertig?.length||0,kronen:S.crowns.length,stand:JSON.parse(JSON.stringify(S))}
try{localStorage.setItem(G.KEY+'-vorher',JSON.stringify(jetzt));localStorage.setItem(G.KEY,JSON.stringify(p.stand))}catch{melde('Laden abgebrochen: Der alte Stand ließ sich nicht sichern.',true);return false}
G.nichtSpeichern=true;neu();return true}
addEventListener('pagehide',()=>{if(!auto())G.merkeOrt()})

// ---------- Schnellreise zu bekannten Orten ----------
const kennt=()=>S.bekannt??=['bude']
let ortT=2
function merkeOrte(){if(P.raum||P.mode==='air')return;for(let id in G.ORTE)if(!kennt().includes(id)&&hypot(G.ORTE[id][1]-P.x,G.ORTE[id][2]-P.z)<70){S.bekannt.push(id);if(!auto()&&!G.Q?.aktiv&&!G.job)G.say('Neuer Ort: '+G.ORTE[id][0]+' · Schnellreise frei',2.4)}}

// ---------- Tipps, jeder nur einmal ----------
const tippE=el('div',{id:'ktipp',role:'status'});$('hud').append(tippE)
const T=k=>G.tasteName(k),TIPPS=[
['karte','Karte',()=>P.mode==='foot',()=>`${T('M')} öffnet die Karte. Ein Klick setzt einen Wegpunkt, die Linie zeigt dir die Straße.`],
['auto','Dein Auto',()=>P.mode==='foot'&&S.fertig?.length>0,()=>`${T('T')} ruft deinen gelben Wagen an die nächste Straße.`],
['fahren','Fahren',()=>P.mode==='car',()=>`${T('LEER')} zieht die Handbremse, ${T('SHIFT')} zündet den Turbo.`],
['tank','Tank fast leer',()=>P.mode==='car'&&G.auto?.tank?.()<.2,()=>`Karte öffnen (${T('M')}) und bei „Nächste“ auf Tankstelle klicken.`],
['schaden','Auto kaputt',()=>P.mode==='car'&&G.auto?.schaden?.()>.5,()=>`Karte öffnen (${T('M')}) und bei „Nächste“ auf Werkstatt klicken.`],
['handy','Handy',()=>P.mode==='foot'&&S.fertig?.length>1,()=>`${T('N')} holt das Handy raus: Freunde, Treffen und Apps.`],
['stand','Spielstände',()=>S.fertig?.length>2,()=>'Das Spiel speichert von selbst. Im Pausenmenü kannst du zusätzlich eigene Plätze anlegen.'],
['menue','Zu klein oder zu wild?',()=>S.fertig?.length>3,()=>'Schriftgröße, Kamera-Bewegung und Tasten stellst du im Pausenmenü ein.']]
let tippT=0,tippPause=25
function tipps(dt){if(tippT>0){if((tippT-=dt)<=0){tippE.classList.remove('an');tippPause=45}return}
if((tippPause-=dt)>0||auto()||!wert('tipps')||P.heat||G.enemies.length||P.raum)return;tippPause=2;let da=einst.lies('tippsDa',[]);for(let [id,t,wann,text] of TIPPS)if(!da.includes(id)&&wann()){einst.setze('tippsDa',[...da,id]);zeigeTipp(t,text());return}}
function zeigeTipp(t,text){tippE.replaceChildren(el('b',{text:t}),text);tippE.classList.add('an');tippT=9}

// ---------- Pausenmenü ----------
let offenM=''
const klapp=(id,name,...k)=>{let d=el('details',{open:offenM===id},el('summary',{text:name}),...k);d.ontoggle=()=>{if(d.open)offenM=id;else if(offenM===id)offenM=''};return d}
function regler(k){let [name,,a,b,s,z]=REGLER[k],o=el('output',{text:z(wert(k))}),i=el('input',{type:'range',min:a,max:b,step:s});i.value=wert(k);i.id='kr-'+k;i.oninput=()=>{setze(k,+i.value);o.textContent=z(+i.value)};return el('div',{className:'kreihe'},el('label',{htmlFor:i.id,text:name}),i,o)}
const schalter=k=>{let t=()=>SCHALTER[k][0]+': '+(wert(k)?'An':'Aus'),b=knopf(t(),()=>{setze(k,!wert(k));b.textContent=t()});return b}
function standZeilen(kasten){let l=[];for(let n of [...Array(PLAETZE).keys()].map(i=>i+1).concat('vorher')){let p=lies(n==='vorher'?G.KEY+'-vorher':platz(n));if(n==='vorher'&&!p)continue
let zwei=(t,f)=>{let s=0,b=knopf(t,()=>{if(!p&&t!=='Laden'||Date.now()-s<4000){f();return}s=Date.now();b.textContent='Wirklich?';setTimeout(()=>b.textContent=t,4000)});return b},d=el('div')
if(n!=='vorher')d.append(zwei('Speichern',()=>{sichere(n);standZeilen(kasten)}));if(p)d.append(zwei('Laden',()=>lade(n)))
l.push(el('div',{className:'auf kplatz'},el('b',{text:n==='vorher'?'Vor dem letzten Laden':'Platz '+n}),d,el('span',{text:p?`${zeit(p.zeit)} · ${p.titel} · ${p.geld.toLocaleString('de-DE')} € · ${p.auftraege} Aufträge · ${p.kronen} Kronen`:'Leer'})))}
kasten.replaceChildren(el('p',{text:zuletzt?'Automatisch gespeichert: '+new Date(zuletzt).toLocaleTimeString('de-DE')+' Uhr. Das passiert alle paar Sekunden.':'Das Spiel speichert automatisch.'}),...l)}
function tastenListe(kasten){let zeile=(name,wie,tu)=>{let b=knopf(wie,()=>tu(b));return el('div',{className:'ktaste'},el('span',{text:name}),b)}
kasten.replaceChildren(el('p',{text:'Knopf anklicken, dann die neue Taste drücken. Ist sie schon belegt, tauschen beide. Escape bricht ab.'}),
el('div',{className:'kzwei'},...Object.entries(TASTEN).map(([k,n])=>zeile(n,heisst(code(k)),b=>horch(b,false,c=>{belege(k,c);tastenListe(kasten)})))),
el('p',{text:'Controller'}),el('div',{className:'kzwei'},...Object.entries(PADTASTEN).map(([k,n])=>zeile(n,PADNAME[pads[k]??k],b=>horch(b,true,c=>{belegePad(k,c);tastenListe(kasten)})))),
el('div',{className:'kknoepfe',style:'margin-top:10px'},knopf('Alles zurück auf Vorgabe',()=>{einst.setze('tasten');einst.setze('pads');ordne();tastenListe(kasten)})))}
function weiterKasten(){let q=G.Q,k=el('div',{id:'kweiter'}),d=el('div'),st=q.stand
if(st){k.append(el('b',{text:titel()}),el('p',{text:q.text()||''}),d);d.append(knopf('Weitermachen',()=>{G.wegweiser?.weg();G.pause(false)}),knopf('Schritt neu versuchen',()=>{G.pause(false);q.neustart('Noch mal, ganz in Ruhe. Kostet nichts.')}));return k}
let a=q.offen().find(a=>a.haupt)||q.offen()[0];if(!a)return null
let o=G.stelle(a.ort),l=q.liste().find(x=>x.titel.endsWith(a.titel));k.append(el('b',{text:'Als Nächstes: '+a.titel}),el('p',{text:l?.info||''}),d);if(o)d.append(knopf('Weg zeigen',()=>{G.wegweiser?.setze(o.x,o.z,G.ORTE[a.ort]?.[0]||G.RAEUME[a.ort]?.name);G.pause(false)}));if(l?.tu)d.append(knopf(l.knopf,()=>{G.pause(false);l.tu()}));return k}
function menue(e){G.merkeOrt();for(let i of ['kweiter','kbox'])$(i)?.remove();let w=weiterKasten(),box=el('div',{id:'kbox'});$('buch').before(...(w?[w]:[]),box)
let st=el('div'),ta=el('div');standZeilen(st);tastenListe(ta)
let ziele=kennt().filter(i=>G.ORTE[i]).sort((a,b)=>G.ORTE[a][0].localeCompare(G.ORTE[b][0],'de')).map(i=>knopf(G.ORTE[i][0],()=>{let o=G.stelle(i);G.reise(o.x,o.z)}))
let hud=knopf('Anzeige im Spiel: '+HUD[einst.lies('hud',0)],()=>{setze('hud',(einst.lies('hud',0)+1)%3);hud.textContent='Anzeige im Spiel: '+HUD[einst.lies('hud',0)]})
box.append(el('p',{className:'kpad',text:'Controller: Kreuz oder linker Stick wählt, A drückt, B zurück. Rechter Stick schiebt die Karte, LT und RT zoomen, Y setzt den Wegpunkt in die Kartenmitte.'}),
klapp('staende','Spielstände',st),klapp('reise','Schnellreise · '+ziele.length+' bekannte Orte',el('div',{className:'kknoepfe'},...ziele)),
klapp('regler','Einstellungen',...Object.keys(REGLER).map(regler),el('div',{className:'kzwei'},hud,...Object.keys(SCHALTER).map(schalter),knopf('Tipps noch einmal zeigen',()=>{einst.setze('tippsDa');G.pause(false);tippPause=1}),knopf('Einstellungen zurücksetzen',()=>{for(let k of [...Object.keys(REGLER),...Object.keys(SCHALTER),'hud'])einst.setze(k);wende();G.pause(false);G.pause(true)}))),
klapp('tasten','Tasten belegen',ta))}

// ---------- Controller im Pausenmenü ----------
let padAlt=[],halt=0,wahlE=null
function wandere(dx,dy){let l=[...$('pause').querySelectorAll('button,input,summary,a')].filter(e=>e.getClientRects().length&&!e.disabled&&(e.checkVisibility?.()??true)),a=l.includes(document.activeElement)?document.activeElement:l.includes(wahlE)?wahlE:null,z=null
if(!a)z=$('weiter');else{if(dx&&a.type==='range'){dx>0?a.stepUp():a.stepDown();a.oninput?.();return}
let r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,best=1e9;for(let e of l){if(e===a)continue;let q=e.getBoundingClientRect(),vor=dy?dy>0?q.top-r.bottom:r.top-q.bottom:dx>0?q.left-r.right:r.left-q.right;if(vor<-4)continue;let quer=dy?max(0,q.left-r.right,r.left-q.right)+abs(q.left+q.width/2-x)*.15:max(0,q.top-r.bottom,r.top-q.bottom)*4+abs(q.top+q.height/2-y)*.5,n=vor+quer*2;if(n<best){best=n;z=e}}}
if(z){wahlE=z;$('pause').classList.add('pad');z.focus({preventScroll:true});z.scrollIntoView({block:'nearest'})}}
G.menuePad=(p,dt)=>{let b=p.buttons.map(b=>b.pressed),neu=i=>b[i]&&!padAlt[i],x=p.axes[0]||0,y=p.axes[1]||0
if(hoert){if(hoert.pad){let i=b.findIndex((v,i)=>v&&!padAlt[i]);if(i>=0){let h=hoert;h.ende();h.fertig(i)}}else if(neu(1))hoert.ende();padAlt=b;return}
let dy=b[13]||y>.6?1:b[12]||y<-.6?-1:0,dx=dy?0:b[15]||x>.6?1:b[14]||x<-.6?-1:0
if(dx||dy){if(halt===0||halt>.42){wandere(dx,dy);halt=halt?halt-.11:0}halt+=dt}else halt=0
if(neu(0)){let e=document.activeElement;if(!$('pause').contains(e))wandere(0,0);else e.click()}
if(neu(1)){padAlt=b;G.pause(false);return}
let s=G.sicht,u=p.axes[2]||0,v=p.axes[3]||0,zoom=(p.buttons[7]?.value||0)-(p.buttons[6]?.value||0),neuK=false;if(hypot(u,v)>.18){s.x+=u*dt*620/s.k;s.z+=v*dt*620/s.k;neuK=true}if(abs(zoom)>.08){s.k=min(1.2,max(.055,s.k*Math.exp(zoom*dt*1.6)));neuK=true}
if(neuK){$('pause').classList.add('pad');G.bigMap()}if(neu(3))G.kartenKlick?.(s.x,s.z,s.k)
padAlt=b}
$('pause').addEventListener('pointermove',e=>{if(e.movementX||e.movementY)$('pause').classList.remove('pad')})

// ---------- Handy: Navi ----------
;(G.apps??=[]).push({id:'navi',name:'Navi',farbe:'#ffdc39',zeichen:'➤',info:()=>G.wegpunkt?.name||'kein Ziel',oeffne(e,zurueck){let w=G.wegweiser;if(!w)return;e.append(...['tanke','werkstatt','waschen','wohnung','polizei','halt'].map(a=>[a,w.naechste(a)]).filter(x=>x[1]).map(([a,m])=>knopf(w.ARTEN[a].ein+' · '+round(hypot(m.x-P.x,m.z-P.z)/10)*10+' m',()=>{w.setze(m.x,m.z,m.name||w.ARTEN[a].ein);zurueck?.()},{style:'display:block;width:100%;margin:0 0 7px'})));if(w.wp)e.append(knopf('Wegpunkt löschen',()=>{w.weg();zurueck?.()},{style:'display:block;width:100%'}))}})

ordne();wende()
G.komfort={sichere,lade,lies,platz,belege,belegePad,setze,wert,zeigeTipp,TIPPS,wandere,get tasten(){return tasten},get pads(){return pads}}
return {menue,
karte(c){if(!$('pause').classList.contains('pad'))return;c.save();c.shadowBlur=0;for(let [w,f] of [[6,'#10131d'],[2.5,'#fff']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(478,500);c.lineTo(522,500);c.moveTo(500,478);c.lineTo(500,522);c.stroke()}c.restore()},
bild(dt){if(anzeigeT>0&&(anzeigeT-=dt)<=0)merk.className='';tipps(dt);if((ortT-=dt)<0){ortT=2;merkeOrte()}}}}
