// Prüft den Developer-Modus:  python3 werk/pruef.py werk/test_dev.js --spiel --sek 170
const D=G.dev,F=()=>JSON.stringify({view:{...G.W.view},px:G.renderer.getPixelRatio(),sch:G.sun.castShadow,autos:G.traffic.length,leute:G.peds.length,linien:G.scene.children.filter(o=>o.userData.dev).length,draht:(()=>{let n=0;G.scene.traverse(o=>{for(const m of [].concat(o.material||[]))n+=!!m.wireframe});return n})(),hp:Object.getOwnPropertyDescriptor(G.P,'hp').get?'fest':'frei',hits:[G.F.collide.toString().length,G.F.ray.toString().length],lauf:G.zeitlauf,hud:document.body.className,tick:!!D.mod.tick,bild:!!D.mod.bild,taste:!!D.mod.taste,maus:G.mausFrei})
let schlecht=0;const soll=(n,ok,mehr='')=>{if(!ok){schlecht++;sag('NICHT OK: '+n+' '+mehr)}}
const bilder=n=>{for(let i=0;i<n;i++)G.zeichne(1/60)}
D.filmStopp();G.land(G.stelle('doeppersberg'));G.klar();bilder(4)
const vorher=F();await sag('vorher '+vorher)
for(const [k,d] of Object.entries(D.DEF)){
 const v=typeof d.norm==='boolean'?!d.norm:d.wahl?d.wahl[1][0]:d.norm===d.max?d.min:d.max===200&&/verkehr|leute/.test(k)?130:d.max>200?d.max/2:Math.min(d.max,d.norm*1.5)
 const t=performance.now();D.setze(k,v);bilder(1);const an=F();D.setze(k,d.norm);bilder(1);const nun=F();soll('Schalter '+k,nun===vorher,nun);await sag(`${k}: ${d.norm} -> ${v} ${an===vorher?'(nur im Bild sichtbar)':''} ${Math.round(performance.now()-t)} ms`)}
// Wirkung einzelner Schalter
{D.setze('verkehr',0);D.setze('leute',0);bilder(1);soll('Verkehr aus',G.traffic.length===1&&G.peds.length===0,G.traffic.length+' '+G.peds.length);D.setze('verkehr',100);D.setze('leute',100)
D.setze('unverwundbar',true);G.P.hp-=500;soll('unverwundbar',G.P.hp===100);D.setze('unverwundbar',false);G.P.hp=80;soll('wieder verwundbar',G.P.hp===80);G.P.hp=100
let x=G.P.x;D.setze('kamera',true);D.mod.taste('KeyW');bilder(3);soll('Figur steht',Math.abs(G.P.x-x)<.01);soll('Kamera weg',G.camera.position.distanceTo({x:G.P.x,y:G.P.y,z:G.P.z})>1);dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));D.setze('kamera',false)
for(const k of ['z_haeuser','z_strassen','z_gehwege','z_tueren','z_trasse']){D.setze(k,true);const l=G.scene.children.at(-1),n=l.geometry?.attributes.position.count/2;soll(k+' hat Linien',l.isLineSegments&&n>4,n);await sag(k+' '+n+' Linien')}
bilder(1);await foto('dev-linien');D.zurueck();bilder(1);soll('nach Zurücksetzen',F()===vorher,F())}
// Tafel: jede Seite
const taste=(c,t=document.body)=>t.dispatchEvent(new KeyboardEvent('keydown',{code:c,bubbles:true,cancelable:true}))
taste('F9');soll('F9 öffnet',!!D.tafel);for(const [r,t] of D.REITER){D.reiter(r);const n=D.tafel.querySelector('main').children.length;soll('Seite '+r,n>1,n)}
taste('ArrowDown',document.activeElement);taste('Backquote');soll('^ schließt',!D.tafel&&!G.mausFrei)
// Eingriffe: Orte, Räume, Haltestellen, Aufträge
const stand0=JSON.stringify(G.S);taste('F9');D.reiter('spieler');[...D.tafel.querySelectorAll('button')].find(b=>b.textContent.startsWith('+1.000')).click()
soll('Geld',G.S.cash===JSON.parse(stand0).cash+1000);soll('Schnappschuss',D.fach.bild&&JSON.parse(D.fach.bild.stand).cash===JSON.parse(stand0).cash)
D.zuOrt('zoo');bilder(1);soll('Zoo',Math.hypot(G.P.x-G.stelle('zoo').x,G.P.z-G.stelle('zoo').z)<3);D.zuRaum('kneipe');bilder(1);soll('Raum',G.P.raum?.id==='kneipe');D.zuHalt(G.W.stations[5]);bilder(1);soll('Haltestelle',!G.P.raum);D.zuPunkt(-200,1050,true);bilder(1)
D.springe('q07');bilder(1);soll('q07 läuft',G.Q.stand?.id==='q07');const n=G.Q.quests.find(q=>q.id==='q07').schritte.findIndex(s=>s.typ==='rede'||s.typ==='raum'||s.typ==='sammeln');D.springe('q07',n);bilder(1);soll('Schrittsprung',G.Q.stand?.i>=n,JSON.stringify(G.Q.stand?.i));D.abschliessen('q07');bilder(1);soll('abgeschlossen',G.S.fertig.includes('q07')&&!G.Q.aktiv)
D.reiter('auftraege');bilder(1);D.schliesse();D.zurueck();bilder(1)
soll('Schluss',F()===vorher,F())
G.S.q=1;G.resize();G.zeichne(1/60);{const v1=F();for(const [k,v] of [['aufloesung',50],['sicht',50],['schatten',false],['nebel',false],['draht',true]]){D.setze(k,v);G.zeichne(1/60);const a=F();D.setze(k,D.DEF[k].norm);G.zeichne(1/60);soll('Stufe Hoch '+k,F()===v1&&(a!==v1||k==='nebel'),F())}await sag('Stufe Hoch: '+JSON.stringify(G.renderer.info.render)+' '+v1)}
await sag(schlecht?schlecht+' Prüfungen schlecht':'ALLES GUT, '+Object.keys(D.DEF).length+' Schalter geprüft')
