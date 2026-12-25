// Prüft leben.js, zweiter Teil: alle Ereignisse bis zum Ende, Fotomodus, Reaktionen der Leute, Abbruch durch Aufträge.
globalThis.WESTEND_AUTO=true
const {P,S,W,peds}=G,B=G.leben,ok=[],aus=[],d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pr=(n,b,x='')=>{(b?ok:aus).push(n);if(!b)sag('NEIN  '+n+' '+x)}
const LB=()=>G.zusatz.find(z=>z.name==='leben').bild(.1);const lauf=async(s,f)=>{let n=Math.ceil(s/.1);for(let i=0;i<n;i++){f?.(i);G.simulate(.1);LB();if(f&&f.fertig)break;if(i%20===0)await 0}}
globalThis.bildAus=async(name,von,nach)=>{let c=G.camera;c.position.set(...von);c.rotation.order='YXZ';c.lookAt(...nach);c.fov=50;c.updateProjectionMatrix();c.updateMatrixWorld();G.wetter(.1);G.lighting();G.bild(.03);let s=document.getElementById('screen'),o=document.createElement('canvas');o.width=s.width;o.height=s.height;o.getContext('2d').drawImage(s,0,0);await fetch('/_foto?'+name,{method:'POST',body:o.toDataURL('image/jpeg',.75)})}
const film=async()=>{let n=0;while(G.movie&&n++<80){G.movie.t=99;G.next();await 0}await new Promise(r=>setTimeout(r,60));while(G.spielt)await new Promise(r=>setTimeout(r,20))}
const hin=(x,z,y)=>{if(P.mode!=='foot')G.land({x,z});P.x=x;P.z=z;P.y=y??W.ground(x,z);P.vx=P.vy=P.vz=0}
const E=async()=>{G.tap.KeyE=1;G.simulate(.05);await 0}
P.heat=0;G.welt({zeit:'tag',wetter:'klar',strom:true});G.land({x:-574,z:828});G.klar();await lauf(1)
pr('Modul geladen',!!B&&G.zusatz.some(z=>z.name==='leben'))
await sag('Start '+(P.x|0)+','+(P.z|0)+' Leute '+peds.filter(a=>a.live).length)

S.cash=1000;const X=B.E,warteAn=async id=>{for(let n=0;n<40;n++){if(X.starte(id))return true;await lauf(.1)}return false},wahl=async n=>{B.liste.i=n;B.nimm();await 0}
const an=p=>hin(p.x+1.2,p.z,p.y),H=[-574,828]
let n0=B.K.erlebt;const vorher=()=>({...B.K.erlebt})
const spiel={
async panne(e){an(e.a);await lauf(.2);await E();await new Promise(r=>setTimeout(r,300))},
async hund(e){for(let i=0;i<40&&!e.hat;i++){hin(e.h.x+1,e.h.z);await lauf(.3);await E()}pr('hund gefangen',e.hat);for(let i=0;i<20&&!e.aus;i++){let d=d2(P,e.a);if(d>2){P.x+=(e.a.x-P.x)/d*3;P.z+=(e.a.z-P.z)/d*3;P.y=W.ground(P.x,P.z)}await lauf(.6)}},
async einkauf(e){an(e.a);await lauf(.2);await E();G.zusatz.find(z=>z.name==='leben').bild(.03);await lauf(.4);pr('Tüten in der Hand',G.figur('lakuee')._name==='tragen',G.figur('lakuee')._name);for(let i=0;i<60&&!e.aus;i++){let d=d2(P,e.z);if(d>2){let n=Math.min(d-1,2+(i%6)*2);P.x+=(e.z.x-P.x)/d*n;P.z+=(e.z.z-P.z)/d*n;P.y=W.ground(P.x,P.z)}await lauf(1)}},
async musik(e){an(e.a);await lauf(.2);await E();await lauf(11);pr('Publikum tanzt',e.fans.filter(f=>d2(f,e.a)<6).length>=2,e.fans.length);await bildAus('leben_musik',[e.a.x+Math.sin(e.a.angle+.5)*7,e.a.y+2.4,e.a.z-Math.cos(e.a.angle+.5)*7],[e.a.x,e.a.y+1,e.a.z]);await E();await lauf(12)},
async dieb(e){for(let i=0;i<20&&!e.fest;i++){hin(e.a.x+.5,e.a.z);await lauf(.2)}pr('Dieb gefasst',e.fest&&!!B.liste);await wahl(1)},
async sofa(e){an(e.p);await lauf(.2);await E();pr('Sofa läuft',e.laeuft);await bildAus('leben_sofa',[e.p.x+4,e.p.y+2.2,e.p.z+4],[e.p.x,e.p.y+.8,e.p.z]);for(let i=0;i<8&&!e.aus;i++){G.keys.KeyA=G.keys.KeyD=0;await lauf(.2);G.keys[e.soll<0?'KeyA':'KeyD']=1;await lauf(.2)}G.keys.KeyA=G.keys.KeyD=0;pr('Sofa alles richtig',e.gut===6,e.gut)},
async schnee(e){hin(e.p.x+7,e.p.z);await lauf(.2);await E();await lauf(3);for(let i=0;i<60&&!e.aus;i++){let z=e.leute.reduce((a,b)=>d2(a,P)<d2(b,P)?a:b);P.yaw=Math.atan2(z.x-P.x,P.z-z.z);await E();await lauf(.6)}await sag('Schnee: ich '+e.ich+' sie '+e.sie)},
async pinguin(e){hin(e.x.x+1.2,e.x.z);await lauf(.2);await bildAus('leben_pinguin',[e.x.x+Math.sin(e.x.angle+.6)*3.4,e.x.y+1.5,e.x.z-Math.cos(e.x.angle+.6)*3.4],[e.x.x,e.x.y+.6,e.x.z]);await E();{let c=e.autos[0],s=Math.sign((e.b.x-c.x)*Math.cos(c.angle)+(e.b.z-c.z)*Math.sin(c.angle))||1;P.x+=Math.cos(c.angle)*s*3.4;P.z+=Math.sin(c.angle)*s*3.4;await lauf(3)}for(let i=0;i<80&&!e.aus;i++){let d=d2(P,e.b);if(d>1.5&&d2(P,e.x)<5){P.x+=(e.b.x-P.x)/d*2;P.z+=(e.b.z-P.z)/d*2;P.y=W.ground(P.x,P.z)}await lauf(1)}pr('Stau aufgelöst',e.frei,JSON.stringify([d2(P,e.x),d2(e.x,e.b),e.mit]))},
async taxi(e){an(e.a);await lauf(.2);await E();pr('Fahrgast im Auto',P.mode==='car'&&e.drin);for(let i=0;i<5;i++){G.simulate(.1);G.zusatz.find(z=>z.name==='leben').bild(.1)}pr('Fahrgast sitzt',B.drin.has(e.a));Object.assign(P.car,{x:e.z.x,z:e.z.z,y:W.ground(e.z.x,e.z.z),speed:0});await lauf(.5);G.zusatz.find(z=>z.name==='leben').bild(.1)},
async streit(e){hin(e.p.x+1,e.p.z+1);await lauf(.2);await E();pr('Wahl beim Streit',B.liste?.fest);await wahl(0)},
async klingelt(e){hin(e.p.x+.6,e.p.z);await lauf(.2);await E();hin(e.a.x+1,e.a.z);await lauf(.3)},
async antrag(e){an(e.a);await lauf(.2);await E();await wahl(1);await lauf(32)},
async foto(e){an(e.a);await lauf(.2);await E();pr('Foto offen',B.foto.an);B.foto.zeichne(.02);await B.foto.knips();B.foto.ende();G.paused=true;await lauf(.2)}}
for(let id of X.IDS){hin(...H);P.heat=0;P.hp=100;G.clearFoes();G.welt({wetter:id==='schnee'?'schnee':'klar'});await lauf(.4);let v=B.K.erlebt[id]||0,c=S.cash;if(!await warteAn(id)){pr('Ereignis '+id,false,'startet nicht');continue}
let e=X.jetzt,l=[...e.leute],t='';try{await spiel[id](e)}catch(f){t=f.stack}pr('Ereignis '+id,e.aus&&(B.K.erlebt[id]||0)===v+1,t+' '+JSON.stringify([Math.round(d2(P,e.p)),B.liste?.titel,P.mode]));await sag(id+': '+(document.querySelector('#untertitel').lastChild.textContent||'').slice(0,90)+'  '+(S.cash-c)+' €');await lauf(3);if(P.mode!=='foot')hin(P.x+2,P.z);hin(H[0]+60,H[1]);await lauf(16);if(X.jetzt)X.ende(true);pr('Aufgeräumt '+id,peds.every(a=>!a.regie)&&G.traffic.every(c=>!c.regie),peds.filter(a=>a.regie).length)}
// Weitergehen beendet ein Ereignis
hin(...H);await lauf(.5);await warteAn('streit');hin(X.jetzt.p.x+1,X.jetzt.p.z);await lauf(.3);hin(H[0]+400,H[1]);await lauf(.4);pr('Weitergehen beendet',!X.jetzt)
// Leute: Hupe, Drift, Grüppchen
G.welt({wetter:'klar',zeit:'abend'});hin(...H);G.klar();await lauf(3);await sag('Runden zu mehreren: '+B.runden);G.rufAuto(true);G.einsteigen(G.getaway);await lauf(.2);{let a=peds.filter(a=>a.live).slice(0,4);a.forEach((x,i)=>{x.x=P.car.x+3+i;x.z=P.car.z+3;x.steht=true;x.regie=null});let n=G.hupe();pr('Hupe wirkt',n>=1,n);await sag('Reaktion: '+a.map(x=>x.halt))}
hin(...H);await lauf(1)
// Weihnachtsmarkt
G.welt({zeit:'abend',wetter:'klar'});let m=G.maerkte[0];hin(m.x+13,m.z);G.klar();await lauf(9);await sag('Markt: Runden '+B.runden+', tanzen '+peds.filter(a=>a.live&&a.halt==='tanzen').length+', sichtbar '+peds.filter(a=>a.model.visible).length);await foto('leben_markt');await sag('Zeichenaufrufe '+G.renderer.info.render.calls+' Dreiecke '+G.renderer.info.render.triangles)
// Fotomodus
let w0={...S.welt},pos=[P.x,P.z];B.rufe('mike');B.rufe('seb');await lauf(3);B.foto.start();pr('Foto an',B.foto.an&&G.paused&&document.getElementById('hud').hidden);let k0={...B.foto.kamera};for(let i=0;i<20;i++)B.foto.bewege(.05,-1,.3,.2,false);pr('Kamera frei',Math.hypot(k0.x-B.foto.kamera.x,k0.z-B.foto.kamera.z)>1)
for(let i=0;i<80;i++)B.foto.bewege(.1,0,0,-1,true);pr('Kamera bleibt über dem Boden',B.foto.kamera.y>W.ground(B.foto.kamera.x,B.foto.kamera.z,B.foto.kamera.y));B.foto.ende();B.foto.start()
const T=c=>B.foto.taste(c),zu=async(z,n)=>{while(B.foto.werte&&document.querySelectorAll('#foto .r')[z].className!=='r an')T('ArrowDown');for(let i=0;i<n;i++)T('ArrowRight')}
await zu(2,2);await zu(3,2);await zu(4,2);await zu(5,1);await zu(6,2);let P2=P.yaw;{let h=G.figur('lakuee');Object.assign(B.foto.kamera,{x:h.x+Math.sin(P2)*4,y:P.y+1.5,z:h.z-Math.cos(P2)*4,yaw:P2+Math.PI,pitch:.05})}await zu(4,1);await zu(4,1);await zu(4,1);for(let i=0;i<8;i++)B.foto.zeichne(.12);let b=await B.foto.knips();pr('Bild gespeichert',b?.groesse>20000,b?.groesse);await sag(b.name+' '+b.breite+'x'+b.hoehe+' '+Math.round(b.groesse/1024)+' KB');await fetch('/_foto?leben_fotomodus',{method:'POST',body:b.leinwand.toDataURL('image/jpeg',.75)})
T('KeyB');pr('Foto aus',!B.foto.an&&!G.paused&&S.welt.zeit===w0.zeit&&S.welt.wetter===w0.wetter&&!document.getElementById('hud').hidden&&Math.hypot(P.x-pos[0],P.z-pos[1])<3);G.paused=true
// Auftrag geht vor
hin(...H);await lauf(1);B.treffen('buedchen');await warteAn('streit');B.rufe('ziege');G.Q.starte('q06');await film();await lauf(.3);await film();await lauf(.3);pr('Auftrag räumt auf',!B.meine.size&&!B.tr&&!X.jetzt&&!B.kommt.length&&!B.liste,JSON.stringify([[...B.meine],!!B.tr,!!X.jetzt]));B.rufe('mike');pr('Kein Ruf im Auftrag',!B.kommt.length);pr('Kein Treffen im Auftrag',!B.treffen('turm'));pr('Leute frei',peds.every(a=>!a.regie))
await sag('GUT '+ok.length+'  SCHLECHT '+aus.length+(aus.length?': '+aus.join(', '):''))
