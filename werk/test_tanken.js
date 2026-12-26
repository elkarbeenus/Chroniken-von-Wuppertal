// Verbrauch, leer rollen, tanken, reparieren, waschen, Schaden, Auftrag ohne Einschränkung
globalThis.WESTEND_AUTO=true;const {P,S,W,tap,keys,traffic,getaway}=G,A=G.klauen,FS=G.fahrspass;A.test=FS.test=true;S.cash=300
let ok=0,nein=0;const gut=async(n,b,i='')=>{b?ok++:nein++;await sag((b?'ok     ':'FEHLER ')+n+' '+i)},lauf=(t,f)=>{for(let q=0;q<t;q+=1/30){G.simulate(1/30);P.hp=100;for(let c of traffic)if(c!==P.car)c.live=false;if(f?.()===false)return}},zeile=n=>[...document.querySelectorAll('#fs-werk button')].find(b=>b.innerText.includes(n))
let o=A.naechste('tanke')[0];const hin=o=>{let h=A.halt(o);G.stellWagen(h);G.warm();lauf(1)};hin(o)
let c=P.car;c.tank=.5;let t0=c.tank,x=c.x,z=c.z,w=0;keys.KeyW=1;lauf(6,()=>{w+=Math.abs(c.speed)/30});keys.KeyW=0;await gut('Verbrauch',c.tank<t0,`${w.toFixed(0)} m kosten ${((t0-c.tank)*100).toFixed(2)} %, voll reicht rund ${(w/(t0-c.tank)/1000).toFixed(0)} km`)
hin(o);c.tank=0;lauf(.5);keys.KeyW=1;let v=0;lauf(8,()=>{v=Math.max(v,c.speed)});keys.KeyW=0;await gut('leer rollt weiter',v>3&&v<9,(v*3.6).toFixed(0)+' km/h')
c.speed=30;c.fw=G.auto.werte(c);keys.KeyW=1;let va=30,m=0;lauf(1,()=>{m=Math.max(m,va-c.speed);va=c.speed});keys.KeyW=0;await gut('leer bei Tempo bremst sanft',m<1.2,(m*30).toFixed(1)+' m/s2')
// Schaden
c.schaden=0;G.auto.stoss(c,20);await gut('Schaden durch Aufprall',c.schaden>.05&&c.schaden<.2,c.schaden.toFixed(3));for(let i=0;i<40;i++)G.auto.stoss(c,25);c.dreck=.9;A.zeigeZustand(c);await gut('gedeckelt, fährt noch',c.schaden===1&&G.auto.werte(c).vmax>6);hin(o);await foto('tank_kaputt')
c.schaden=1;c.tank=.1;c.dreck=.9;lauf(.6);tap.KeyE=1;G.simulate(1/30);await gut('Tankstelle',!!FS.offen,document.querySelector('#fs-werk')?.innerText.replace(/\n+/g,' | ').slice(0,500));let k=S.cash;zeile('Einmal alles').click();await gut('voll und heil',c.tank===1&&c.schaden===0&&S.cash===k-45-240,k+' -> '+S.cash);S.cash=0;c.tank=0;FS.druck('ArrowDown');zeile('Volltanken').click();await gut('pleite kommt trotzdem weg',c.tank===.2);FS.zu();G.paused=true
S.cash=20;c.dreck=.9;hin(A.naechste('waschen')[0]);tap.KeyE=1;G.simulate(1/30);zeile('Einmal durch')?.click();G.paused=true;lauf(2.4);await foto('waschen');lauf(4);await gut('gewaschen',c.dreck===0&&S.cash===12,G.actText);await foto('tank_heil')
await gut('Schnittstelle',G.auto.tank()===c.tank&&G.auto.tanke(5)>=0&&G.auto.geklaut()===false&&G.auto.wert()===0);G.auto.repariere()
// Auftrag: leerer Tank und Schaden spielen keine Rolle
let q=G.Q.quests.find(q=>q.schritte.some(s=>s.typ==='rennen'&&s.art!=='flug'));G.Q.starte(q.id);c.tank=0;c.schaden=1;await gut('im Auftrag volle Leistung',G.Q.aktiv&&G.auto.werte(c).vmax>=45,q.id);G.auto.stoss(c,30)
await gut('Marken',G.marken.length>250,G.marken.length);await sag(`fertig: ${ok} ok, ${nein} Fehler`)
