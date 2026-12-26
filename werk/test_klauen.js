// Klauen (geparkt, fahrend), hinfahren, verkaufen, Garage, speichern und laden
globalThis.WESTEND_AUTO=true;const {P,S,W,tap,traffic,getaway}=G,A=G.klauen,FS=G.fahrspass;A.test=FS.test=true;S.cash=500
Math.random=(r=>()=>{r=(r*16807)%2147483647;return r/2147483647})(11)
let ok=0,nein=0;const gut=async(n,b,i='')=>{b?ok++:nein++;await sag((b?'ok     ':'FEHLER ')+n+' '+i)},lauf=(t,f)=>{for(let q=0;q<t;q+=1/30){G.simulate(1/30);P.hp=100;if(f?.()===false)return}},E=()=>{tap.KeyE=1;G.simulate(1/30)}
G.land({x:-600,z:770,angle:0});G.klar();lauf(2);await gut('Verkehr eingekleidet',traffic.filter(c=>c.live&&c.typ!==undefined).length>5,new Set(traffic.map(c=>c.typ)).size+' Typen')
// geparkter Wagen
let ob=null;for(let r=0;r<40&&!ob;r++)for(let a=0;a<12&&!ob;a++){let l=W.parkedNear(P.x+Math.sin(a)*r*8,P.z+Math.cos(a)*r*8);ob=l.find(o=>o.wa?.m)||null}
await gut('parkender Wagen in der Nähe',!!ob);let n0=W.parkedNear(ob.x,ob.z).length,t=A.parkTyp(ob)
for(let c of traffic)if(c!==getaway){c.live=false;c.stolen=false}
G.land({x:ob.x-ob.uz*2,z:ob.z+ob.ux*2,angle:0});P.y=W.ground(P.x,P.z);G.simulate(1/30);await gut('Hinweis',/knacken/.test(G.actText),G.actText);if(!/knacken/.test(G.actText)){let l=traffic.filter(c=>c.live&&Math.hypot(c.x-P.x,c.z-P.z)<5).length;await sag('nah '+l+' abstand '+Math.hypot(P.x-ob.x,P.z-ob.z))}
E();await gut('Schloss läuft',!!A.schloss);await foto('klau_schloss')
lauf(25,()=>{let s=A.schloss;if(!s)return false;if(Math.abs(A.nadel(s)-s.mitte)<s.breit*.2)tap.KeyE=1});let c=P.car
await gut('sitzt drin',P.mode==='car'&&c?.typ===t,FS.TYPEN[c?.typ]?.name+' '+c?.farbe?.toString(16));await gut('Parkplatz leer',W.parkedNear(ob.x,ob.z).length===n0-1);await foto('klau_drin')
// hinfahren (versetzt) und verkaufen
let w=A.naechste('werkstatt')[0],h=A.halt(w);const hin=(o)=>{let h=A.halt(o),c=P.car;Object.assign(c,{x:h.x,z:h.z,y:h.y,angle:h.angle,drift:h.angle,speed:0});P.x=h.x;P.z=h.z;P.y=h.y;G.warm();lauf(1)}
hin(w);await gut('Werkstatt erkannt',/Werkstatt/.test(G.actText),G.actText+' heat '+P.heat);let tz=c.tank,a=A.angebot(w,c);E();await gut('Tafel offen',!!FS.offen,document.querySelector('#fs-werk')?.innerText.replace(/\n+/g,' | ').slice(0,700))
let g0=S.cash;FS.druck('Enter');await gut('verkauft, Geld stimmt',S.cash-g0===a.p&&P.mode==='foot'&&!c.live,`${g0} + ${a.p} = ${S.cash}, Verlangen ${a.l.join(', ')}`);await gut('nichts angehalten',!G.paused&&!FS.offen);G.paused=true;lauf(1)
// fahrender Wagen
let f=null;for(let n=0;n<40&&!f;n++){G.klar();lauf(1);f=traffic.find(c=>c.live&&!c.stolen&&c!==getaway&&!W.riverAt(c.x,c.z,20)&&Math.hypot(c.x-P.x,c.z-P.z)<200)}
for(let c of traffic)if(c!==f&&c!==getaway&&Math.hypot(c.x-f.x,c.z-f.z)<14)c.live=false;/* im Stau stünde sonst ein anderer näher */P.x=f.x-Math.cos(f.angle)*2;P.z=f.z-Math.sin(f.angle)*2;P.y=f.y;P.heat=0;G.simulate(1/60);await gut('Hinweis fahrend',/klauen/.test(G.actText),G.actText);tap.KeyE=1;G.simulate(1/60);await gut('Griff',!!A.griff);lauf(1.2);await gut('Fahrer raus, ich drin',P.car===f&&f.klau,document.getElementById('untertitel').innerText+' | heat '+P.heat);await foto('klau_fahrer')
// Haendeln verändert den Preis, Umlackieren, Behalten, Tunen
let w2=A.naechste('werkstatt',2)[1];hin(w2);S.cash=5000;let p1=A.angebot(w2,f).p;E();const zeile=n=>[...document.querySelectorAll('#fs-werk button')].find(b=>b.innerText.includes(n));zeile('Da geht noch').click();await gut('gefeilscht',true,p1+' -> '+zeile('Verkaufen').innerText.replace(/\n/g,' '))
zeile('Umlackieren').click();await gut('lackiert',A.farbwort(f.farbe)==='rot'&&S.cash===4940&&!f.heiss,A.farbwort(f.farbe)+' '+f.farbe.toString(16)+' '+S.cash+' '+f.heiss);zeile('Behalten').click();await gut('behalten',!!f.mein&&A.daten.garage.length===1);let k0=f.fw?.kraft;zeile('Tunen').click();zeile('Motor').click();await gut('getunt',f.teile.motor===1&&f.fw.kraft>k0-.01,k0+' -> '+f.fw.kraft);zeile('Zurück').click();FS.zu();G.paused=true
// speichern, laden
lauf(1);A.merkDabei();G.save();let roh=JSON.parse(localStorage.getItem('chroniken-1')).klauen;await gut('gespeichert',roh.garage.length===1&&roh.dabei?.typ===f.typ&&roh.zahl.verkauft===1);let alt={typ:f.typ,farbe:f.farbe};G.leave?.();P.car=null;P.mode='foot';f.live=f.stolen=false;f.mein=null;G.simulate(1/60);A.daten.garage.length=0;Object.assign(A.daten,JSON.parse(JSON.stringify(roh)));let l=A.lade();await gut('geladen, Wagen steht da',l&&l.typ===alt.typ&&l.farbe===alt.farbe&&l.live&&l.mein?.teile?.motor===1)
// weit weg: geht von selbst in die Garage; Handy bringt ihn
{let o=G.stelle(Math.hypot(P.x-G.stelle('barmen').x,P.z-G.stelle('barmen').z)>1500?'barmen':'vohwinkel');G.land({x:o.x,z:o.z,angle:0})}/* eine Straße, kein Wald */G.warm();lauf(1);await gut('von selbst zurück',!A.daten.garage[0].draussen&&!l.mein);let x=A.hole(A.daten.garage[0]);await gut('gebracht',!x&&traffic.some(c=>c.mein&&c.live),x)
let d=document.createElement('div');document.body.append(d);G.apps.find(a=>a.id==='autoboerse').oeffne(d,()=>{});await gut('Autobörse',d.querySelectorAll('button').length>7,d.innerText.replace(/\n+/g,' | ').slice(140,1100));d.querySelector('button').click();await gut('Weg gelegt',!!A.ziel)
await sag(`fertig: ${ok} ok, ${nein} Fehler`)
