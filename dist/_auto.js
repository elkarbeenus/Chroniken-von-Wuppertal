// Automatischer Durchspieler: erfüllt jeden Schritt über die echte Spiellogik, Zeit läuft gerafft.
globalThis.WESTEND_AUTO=true
const G=globalThis.WESTEND,{P,S,W}=G,Q=()=>G.Q,tick=()=>new Promise(r=>setTimeout(r)),d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const log=[];const err=e=>log.push('JS '+(e.message||e.reason?.stack||e.reason)+' '+(e.lineno||''));addEventListener('error',err);addEventListener('unhandledrejection',err)
const ce=console.error;console.error=(...a)=>{log.push('KONSOLE '+a.map(x=>x?.stack||x).join(' ').slice(0,300));ce(...a)}
const hin=(x,z,y)=>{if(P.mode!=='foot'){G.land({x,z,y:y??W.ground(x,z)})}P.x=x;P.z=z;P.y=y??(P.raum?P.raum.y:W.ground(x,z));P.vx=P.vz=P.vy=0}
/** spielt einen Auftrag; wahl(q,i,n)=Index der Antwort. Gibt Bericht zurück */
export async function quest(id,wahl=()=>0){
let q=Q().quests.find(q=>q.id===id),t0=performance.now(),weg=[],bericht=[];if(!Q().aktiv||Q().stand.id!==id){if(Q().aktiv)return id+' anderer Auftrag aktiv';Q().starte(id)}
let schritt=-1,sim=0,ges=0,start=performance.now()
while(Q().aktiv&&Q().stand.id===id){
if(performance.now()-start>55000){return {id,ende:'ZEIT',schritt:Q().stand.i,typ:Q().stand.typ,weg}}
let k=Q().stand;if(k.i!==schritt){schritt=k.i;sim=0;weg.push(k.i)}
if(G.movie){let m=G.movie;m.t=Math.max(m.t,m.voll.length/62+.5);G.simulate(.05);if(m===G.movie){m.wahl?G.waehle(wahl(id,k.i,m.wahl.length)):G.next()}sim+=.05;if(weg.length>400){return {id,ende:'SCHLEIFE',weg}}await 0;continue}
if(G.credits)G.abspannEnde()
if(G.spielt){await tick();continue}
let {s,R}=k;if(!s||!R){await tick();continue}
if(s.typ==='spiel'){await tick();await tick()}
P.hp=100;let z=Q().ziel(),t=s.typ
if(s.raum&&!(P.raum?.id===s.raum)&&t!=='szene'){let T=G.tuer(s.raum);if(P.raum)G.raus();hin(T.x+Math.sin(T.angle)*1.2,T.z-Math.cos(T.angle)*1.2,T.y);G.tap.KeyE=1}
else if(P.raum&&!s.raum&&!['spiel','warte'].includes(t)){let a=P.raum.ausgang;hin(a.x,a.z);G.tap.KeyE=1}
else if(t==='geh'){let o=G.stelle(s.ort);hin(o.x+1,o.z)}
else if(t==='rede'||t==='chillen'){let p=t==='rede'?R.npc?.p:R.p?.[0];if(p){hin(p.x+Math.sin(p.angle||0)*1.4,p.z-Math.cos(p.angle||0)*1.4,P.raum?undefined:p.y);G.tap.KeyE=1}else{let o=G.stelle(s.ort);if(!P.raum)hin(o.x,o.z)}}
else if(t==='sammeln'||t==='schalter'){let e=R.dinge.find(e=>!e.weg);if(e){hin(e.x+(t==='schalter'?1:0),e.z,e.y);G.keys.KeyE=t==='schalter'?1:0}}
else if(t==='kampf'||t==='halte'){if(!R.los){if(!s.raum&&s.ort){let o=G.stelle(s.ort);hin(o.x,o.z)}}else{for(let e of [...R.foes])if(e.live&&Math.random()<.25){e.wach=true;e.hp=1;globalThis.WESTEND_TREFFER(e)}if(t==='halte'){let o=G.stelle(s.ort);if(d(P,o)>8)hin(o.x,o.z)}}}
else if(t==='folge'){let p=R.ort;if(!R.los){let o=G.stelle(s.von);if(P.mode!=='foot')hin(o.x,o.z);P.x=(p||o).x+(p?15:0);P.z=(p||o).z}else if(p){let a=p.angle+Math.PI,w=s.fahrzeug?35:20;P.x=p.x+Math.sin(a)*w;P.z=p.z-Math.cos(a)*w}P.y=W.ground(P.x,P.z)}
else if(t==='klau'){let c=z;if(c){hin(c.x+1.5,c.z);G.tap.KeyE=1}}
else if(t==='jagd'||t==='abgeben'||t==='tanken'){if(P.mode!=='car'){if(z){hin(z.x+1.5,z.z);G.tap.KeyE=1}if(P.mode!=='car'&&sim>3&&!s.beute&&t!=='abgeben')G.rufAuto(true),G.einsteigen(G.getaway)}else if(t==='jagd'&&!R.los){let c=P.car;c.x+=Math.sin(c.angle)*2;c.z-=Math.cos(c.angle)*2;P.x=c.x;P.z=c.z}else if(z&&(t!=='jagd'||sim>8)){let c=P.car;c.x=P.x=z.x+(t==='jagd'&&(sim*10|0)%2?60:0);c.z=P.z=z.z;c.speed=0;c.y=P.y=W.ground(z.x,z.z);if(t==='abgeben')G.tap.KeyE=1;else G.keys.KeyE=1}}
else if(t==='flucht'){if(R.los&&sim>1&&!R.weit){R.weit=1;let o=W.safe(P.x+400,P.z+150);hin(o.x,o.z)}}
else if(t==='rennen'){let p=R.p[R.nr];if(R.art==='flug'){if(P.mode!=='air')G.lift(p.x,p.hoch,p.z);P.x=p.x;P.y=p.hoch;P.z=p.z}else if(P.mode!=='car'){if(R.auto&&G.Q){let a=R.p[0];G.stellWagen(a)}}else{P.car.x=P.x=p.x;P.car.z=P.z=p.z;P.car.y=P.y=W.ground(p.x,p.z)}}
G.simulate(.1);sim+=.1;ges+=.1;G.keys.KeyE=0
let grenze=t==='halte'?s.sek*1.6+20:t==='folge'?R.L?R.L/R.v+60:400:t==='flucht'?80:40
if(sim>grenze&&t==='spiel'){let info={id,STAND:Object.fromEntries(Object.entries(R).map(([a,b])=>[a,typeof b==='object'?'{}':b])),neuesR:Q().stand?.R===R,sim,ms:performance.now()-t0|0,movie:!!G.movie,spielt:G.spielt,mode:P.mode,raum:P.raum?.id,credits:!!G.credits,hp:P.hp};let w0=performance.now();while(performance.now()-w0<4000&&Q().aktiv&&Q().stand.i===k.i){if(!G.spielt)G.simulate(.1);await tick()}info.nach4s=[Q().stand?.i!==k.i,performance.now()-w0|0];log.push('SPIEL '+JSON.stringify(info))}
if(sim>grenze){return {id,ende:'HÄNGT',schritt:k.i,typ:t,s:JSON.stringify({...s,zeilen:0,bilder:0}).slice(0,200),pos:[P.x|0,P.y|0,P.z|0,P.mode,P.raum?.id],z,R:JSON.stringify({los:R.los,da:R.da,zeit:R.zeit,foes:R.foes?.length,warten:R.warten?.length,verdacht:R.verdacht,s:R.s,L:R.L,nr:R.nr}),act:document.getElementById('aktion').textContent,weg:weg.slice(-8)}}
if(Math.random()<.02)await tick()}
return {id,ende:'ok',schritte:weg.length+'/'+q.schritte.length,ms:performance.now()-t0|0,cash:S.cash,weg:weg.join()}}
