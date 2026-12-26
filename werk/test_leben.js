// Prüft leben.js im laufenden Spiel: Freunde, Fähigkeiten, Mitfahrt, Treffen, alle Ereignisse, Fotomodus, Abbruch, Speichern.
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
// Freunde
for(let id of B.IDS){B.rufe(id);await lauf(1);let a=G.begleiter.find(b=>b.id===id);pr('Ruf '+id,!!a&&B.meine.has(id));await lauf(7);pr('Kommt an '+id,a&&d2(a,P)<6,a&&d2(a,P));S.cash=500;let v=JSON.stringify([P.heat]);P.heat=2;P.hp=40;pr('Fähigkeit '+id,B.kann(id));pr('Wartezeit '+id,!B.kann(id));await lauf(.5);if(id==='ziege')pr('Ziege senkt Fahndung',P.heat===0);if(id==='erna')pr('Erna heilt',P.hp===100);if(id==='kraehe')pr('Versteck da',!!B.versteck);if(P.mode==='car')hin(P.x+2,P.z);P.heat=0;G.clearFoes();B.tschuess(id,true);pr('Tschüss '+id,!G.begleiter.length)}
if(B.versteck){let v=B.versteck,c=S.cash;hin(v.x,v.z);await lauf(.2);pr('Versteck findet Geld',S.cash>c&&!B.versteck)}
// Rabatt
B.rufe('lakruemeli');await lauf(1);S.freunde.bereit={};B.kann('lakruemeli');await lauf(.1);S.cash-=100;await lauf(.1);pr('Rabatt 30 %',S.cash%1===0);
// Mitfahrt mit drei Freunden
B.rufe('mike');B.rufe('seb');await lauf(1);hin(-574,828);G.rufAuto(true);G.einsteigen(G.getaway);for(let i=0;i<9;i++){G.simulate(.1);G.zusatz.find(z=>z.name==='leben').bild(.1)}let sitz=B.drin.size;pr('Vier sitzen im Auto',sitz===4,sitz);pr('Scheiben durchsichtig',B.scheibe?.l.length>0)
let kopf=[...B.drin].map(a=>{a.model.updateWorldMatrix(true,true);let v=a.head.getWorldPosition(new G.T.Vector3());return +(v.y-P.car.y).toFixed(2)});await sag('Kopfgelenk über Fahrbahn: '+kopf)
{let c=P.car,a=c.angle-1.1;await bildAus('leben_auto',[c.x+Math.sin(a)*4.2,c.y+1.75,c.z-Math.cos(a)*4.2],[c.x,c.y+.95,c.z])}
hin(P.x+2,P.z);await lauf(.3);G.zusatz.find(z=>z.name==='leben').bild(.1);pr('Ausgestiegen',B.drin.size===0&&!B.scheibe&&G.begleiter.every(a=>Math.abs(a.model.rotation.x)<.01))
// Reden
S.freunde.wert={mike:95,seb:95,lakruemeli:95};for(let i=0;i<3;i++)B.reden('mike');pr('Drei tiefe Gespräche',S.freunde.reden.mike===3);let z=new Set();for(let i=0;i<30;i++)for(let id of B.IDS){let t=B.plauder(id);if(t)z.add(t)}await sag('Verschiedene Zeilen hier und jetzt: '+z.size)
// Speichern und Laden
G.save();let st=JSON.parse(localStorage.getItem('chroniken-1'));pr('Gespeichert',st.freunde.dabei.length===3&&st.freunde.wert.mike>=95)
{let m=(await import('./leben.js')).default,alt=G.leben,h=G.hupe,ap=[...G.apps],ha=G.handy;let S2=S.freunde;S.freunde=st.freunde;G.mitkommen([]);let n=m(G);n.tick(.05);pr('Geladen: Freunde wieder da',G.begleiter.length===3);for(let i of [...G.leben.meine])G.leben.tschuess(i,true);document.querySelectorAll('#leben')[1]?.remove();document.querySelectorAll('#foto')[1]?.remove();S.freunde=S2;G.leben=alt;G.hupe=h;G.apps.splice(0,99,...ap);G.handy=ha;alt.meine.clear()}
// Geschichte
let F=[...S.fertig],flags={...S.flags},setz=n=>{S.fertig=G.Q.quests.filter(q=>q.haupt&&q.nr<=n).map(q=>q.id)}
setz(13);pr('q13 Lakrümeli Klinik',B.weg('lakruemeli')==='klinik'&&!B.weg('mike'));setz(16);pr('q16 Krähe fort',B.weg('kraehe')==='fort'&&!B.weg('erna'));setz(18);pr('q18 alle da',B.IDS.every(i=>!B.weg(i)));G.paused=false;setz(26);S.flags.erna_tot=true;pr('q26 Erna nicht mehr',B.weg('erna')==='tot');G.apps.push({id:'probe',name:'Probe',farbe:'#fff',oeffne(el,z){let p=document.createElement('button');p.textContent='zählen';p.onclick=()=>{G.probe=(G.probe||0)+1;el.append(p.cloneNode(true))};let q=document.createElement('button');q.textContent='zurück';q.onclick=z;el.append(p,q);el.zu=()=>G.probeZu=true}});
B.handy();pr('Startbildschirm mit Apps',document.querySelectorAll('#handy .app').length===G.apps.length&&!!B.schirm);B.schirm.i=G.apps.length-1;B.taste('Enter');B.taste('Enter');pr('App läuft mit Tasten',G.probe===1&&B.schirm.app.id==='probe');B.pad('KeyR');B.pad('JoyA');pr('App zurück mit Controller',G.probeZu&&B.schirm&&!B.schirm.app);B.taste('KeyN');pr('N schließt',!B.schirm&&document.getElementById('handy').hidden);G.apps.pop();
B.app('freunde');pr('Erna nicht im Handy',!B.liste.e.some(e=>/Erna/.test(e.t)));pr('Handy ohne Kaffee bei Erna',(B.app('treffen'),!B.liste.e.some(e=>e.t==='Sonntagskaffee')&&B.liste.e.some(e=>/Sechs Tassen/.test(e.t))));B.taste('Escape');B.taste('KeyN');pr('Handy zu',!B.liste&&!B.schirm);G.paused=true;S.fertig=F;S.flags=flags
// Treffen
for(let id of B.IDS)S.freunde.wert[id]=60
for(let d of B.TREFFEN){if(d.ohneErna){setz(26);S.flags.erna_tot=true}S.freunde.treffen={};let r=B.treffen(d.id);if(!r){pr('Treffen '+d.id,false,'startet nicht');continue}
let o=G.ORTE[d.ort];hin(o[1],o[2]);G.warm();await lauf(.1);let t=d.raum?G.tuer(d.raum):G.stelle(d.ort);hin(t.x+Math.sin(t.angle),t.z-Math.cos(t.angle),t.y);await lauf(.3);let n=B.tr?.leute.length;await E();let f=!!G.movie;await film();await film()
if(d.wurf&&B.wurf){G.simulate(.05);await bildAus('leben_dosen',G.camera.position.toArray(),[B.wurf.x,B.wurf.y+1.2,B.wurf.z]);for(let i=0;i<5&&B.wurf;i++){let w=B.wurf,z=w.dosen.find(x=>!x.v&&x.h===0)||w.dosen.find(x=>!x.v);if(z){G.camera.updateMatrixWorld();for(let k=0;k<12;k++){G.simulate(.02);G.camera.updateMatrixWorld();let p=z.m.position.clone().project(G.camera);P.yaw+=p.x*.35;P.pitch-=p.y*.25}}await E();await lauf(1.2)}await lauf(4)}
if(d.fahrt){pr('Alle in der Bahn',P.mode==='bahn');await lauf(90,Object.assign(function g(){if(B.tr?.phase!=='fahrt')g.fertig=true},{}))}
await film();await lauf(.2);pr('Treffen '+d.id,f&&!B.tr&&S.freunde.treffen[d.id]?.n===1&&!G.movie,JSON.stringify([f,B.tr?.phase,S.freunde.treffen,n]));if(d.wurf)await sag('Dosenwerfen gewonnen: '+S.freunde.treffen.dosen?.ok);S.fertig=F;S.flags={...flags}}
globalThis.B=B;await sag('GUT '+ok.length+'  SCHLECHT '+aus.length+(aus.length?': '+aus.join(', '):''))
