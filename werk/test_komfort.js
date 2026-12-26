// Wegpunkt, Spielstände, Tasten, Regler, Controller im Menü:  python3 werk/pruef.py werk/test_komfort.js --spiel --sek 100
globalThis.WESTEND_AUTO=true;const {P,S}=G,K=G.komfort,V=G.wegweiser,$=i=>document.getElementById(i)
let schlecht=0,gut=0;const soll=(n,ok,x='')=>{if(ok)gut++;else{schlecht++;sag('NICHT OK: '+n+' '+JSON.stringify(x))}}
const b=(n,dt=1/30)=>{const r=G.renderer.render;G.renderer.render=()=>{};for(let i=0;i<n;i++)G.zeichne(dt);G.renderer.render=r}
const taste=(c,art='keydown')=>document.body.dispatchEvent(new KeyboardEvent(art,{code:c,bubbles:true,cancelable:true}))
const film=()=>{for(let i=0;i<50&&G.movie;i++)G.movie.wahl?G.waehle(0):G.next(true)};film()
// alter Stand ohne neue Felder läuft; Fächer leer
soll('alter Stand',S.cash>=0&&Array.isArray(S.fertig)&&S.fertig.length===6,S.fertig)
// Tasten
G.paused=false
soll('Vorgabe',G.tasteUm('KeyE')==='KeyE'&&G.tasteName('WASD')==='WASD')
soll('umlegen',K.belege('KeyE','KeyU')&&G.tasteUm('KeyU')==='KeyE'&&G.tasteUm('KeyE')===''&&G.tasteName('E')==='U')
taste('KeyU');soll('U wirkt als E',G.tap.KeyE===1&&G.keys.KeyE===1);taste('KeyU','keyup');soll('loslassen',G.keys.KeyE===0);G.tap.KeyE=0;taste('KeyE');soll('E ist frei',!G.tap.KeyE);taste('KeyE','keyup')
K.belege('KeyE','KeyF');soll('tauschen',G.tasteUm('KeyF')==='KeyE'&&G.tasteUm('KeyU')==='KeyF',K.tasten);K.belege('KeyE','KeyE');K.belege('KeyF','KeyF');soll('zurück',!Object.keys(K.tasten).length,K.tasten)
G.paused=true;soll('Escape gesperrt',!K.belege('KeyE','Escape'))
{const l=[..."WASDEFXQCGHTRKNBJVMP"];K.belege('KeyW','ArrowUp');K.belege('KeyW','KeyI');K.belege('KeyI','KeyW');const z=new Set(Object.keys((await import('/komfort.js')).TASTEN).map(k=>K.tasten[k]||k));soll('keine doppelt',z.size===22,[...z])}
K.belegePad(3,2);soll('Controller tauscht',G.padUm(3)===2&&G.padUm(2)===3);K.belegePad(3,3);soll('Controller zurück',!Object.keys(K.pads).length,K.pads)
await sag('Tasten fertig')
// Regler
K.setze('sicht',15);K.setze('schrift',130);K.setze('wackel',0);K.setze('kipp',true);soll('Regler',G.wahl.weit===15&&G.wahl.wackel===0&&G.wahl.kipp===-1&&document.documentElement.style.getPropertyValue('--schrift')==='1.3')
b(40);soll('Sichtfeld',G.camera.fov>74,G.camera.fov);K.setze('hud',2);soll('Anzeige aus',getComputedStyle($('geld').parentNode).display==='none');for(const k of ['sicht','schrift','wackel','kipp','hud'])K.setze(k)
soll('Vorgaben',G.wahl.weit===0&&G.wahl.wackel===1&&getComputedStyle($('geld').parentNode).display!=='none')
// Wegpunkt
G.land(G.stelle('doeppersberg'));G.klar();G.pause(true);const t=V.naechste('werkstatt');G.kartenKlick(t.x,t.z,.5);soll('Wegpunkt',G.goal()?.name===t.name,G.goal());soll('im Stand',S.wegpunkt?.name===t.name)
await sag('Wegpunkt fertig')
// Menü
soll('Bereiche',$('kbox').querySelectorAll('details').length>=4);soll('Weiter-Kasten',!!$('kweiter'));b(2)
const [weg]=[...$('kweiter').querySelectorAll('button')];weg.click();soll('Weg zeigen',!G.paused&&S.wegpunkt&&V.wp.name!==t.name,V.wp);G.pause(true)
const pad=(ax=[0,0,0,0],...kn)=>({axes:ax,buttons:Array.from({length:17},(_,i)=>({pressed:kn.includes(i),value:kn.includes(i)?1:0}))}),druck=n=>{G.menuePad(pad([0,0,0,0],n),.016);G.menuePad(pad(),.016)}
$('weiter').blur();const weg2=new Set();for(let i=0;i<25;i++){druck(13);weg2.add(document.activeElement)}soll('Controller wandert',weg2.size>10,weg2.size)
{const d=[...$('kbox').querySelectorAll('details')].find(d=>d.textContent.startsWith('Einstellungen'));d.open=true;const r=$('kr-schrift');r.focus();druck(15);soll('Regler per Kreuz',K.wert('schrift')===110,K.wert('schrift'));K.setze('schrift')}
const x0=G.sicht.x;for(let i=0;i<20;i++)G.menuePad(pad([0,0,1,0]),.016);soll('Karte schieben',G.sicht.x>x0);druck(3);soll('Y setzt Wegpunkt',Math.hypot(V.wp.x-G.sicht.x,V.wp.z-G.sicht.z)<200,V.wp)
druck(1);soll('B schließt',!G.paused)
await sag('Menü fertig')
// Spielstände
S.cash=4321;soll('speichern',K.sichere(1));S.cash=77;G.save();soll('Platz bleibt',K.lies(K.platz(1)).stand.cash===4321)
soll('leerer Platz',!K.lade(3,()=>{}));localStorage.setItem(K.platz(2),'{kaputt');soll('kaputter Platz',!K.lade(2,()=>{}));localStorage.removeItem(K.platz(2))
let neu=0;soll('laden',K.lade(1,()=>neu++)&&neu===1);S.cash=5;G.save();const st=JSON.parse(localStorage.getItem(G.KEY));soll('geladen und geschützt',st.cash===4321,st.cash);soll('Sicherung',K.lies(G.KEY+'-vorher').stand.cash===77);G.nichtSpeichern=false
soll('voller Speicher',(()=>{const f=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw 1};G.save();Storage.prototype.setItem=f;const r=$('gesichert').className.includes('schlecht');G.save();return r})())
await sag('Stände fertig')
// Im Auto sichern, Sterben im Auftrag kostet nichts
G.rufAuto(true);G.einsteigen(G.getaway);b(2);G.merkeOrt();soll('Stand im Auto',S.pos.auto===true,S.pos)
G.land(G.stelle('doeppersberg'));G.Q.starte('q06');film();b(2);film();S.cash=500;const c=500;P.hp=1;P.mode='foot';film();await sag([!!G.movie,G.movie?.wahl,P.hp,G.credits,G.spielt]);for(let i=0;i<9&&G.movie;i++){b(9);film()}G.hurt(50);b(1);soll('ohne Strafe',S.cash===c&&P.hp>50,[S.cash,c,P.hp])
{const l=G.apps.find(a=>a.id==='navi'),e=document.createElement('div');l.oeffne(e);soll('Handy-Navi',e.children.length>=4)}
for(const [id,,,x] of K.TIPPS)soll('Tipp '+id,x().length>20)
G.paused=true
await sag(schlecht?schlecht+' schlecht, '+gut+' gut':'ALLES GUT, '+gut+' Prüfungen')
