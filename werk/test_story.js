// Prüft die Quest-Sprache ohne Spiel: Sprungziele, Länge der Bildtexte, Schrittzahl, Abwechslung, keine Flieger als Gegner
const Q=[1,2,3].map(n=>import(`./quests${n}.js`));const L=(await Promise.all(Q)).flatMap(m=>m.default),{ORTE}=await import('./orte.js');let f=0;const nein=x=>{f++;return sag('NEIN '+x)}
const TYPEN='szene geh raum raus rede wahl spiel kampf sammeln schalter folge flucht halte rennen chillen warte ende klau jagd abgeben tanken'.split(' ')
for(let q of L){let S=q.schritte,ids=new Set(S.map(s=>s.id).filter(Boolean)),n=S.length,ar=new Set(S.map(s=>s.typ));if(ids.size!==S.filter(s=>s.id).length)await nein(q.id+' doppelte Kennung')
S.forEach((s,i)=>{let w=q.id+' Schritt '+(i+1)+' '+s.typ+': ';if(!TYPEN.includes(s.typ))nein(w+'unbekannt');for(let z of [s.zu,s.ok,s.fehl,...(s.optionen||[]).map(o=>o.zu)])if(z&&!ids.has(z))nein(w+'Ziel fehlt '+z)
for(let o of [s.ort,s.von,s.nach,...(s.punkte||[]),...(s.bilder||[]).map(b=>b.ort)])if(o&&!ORTE[o])nein(w+'Ort fehlt '+o)
for(let b of [...(s.bilder||[]),...(s.zeilen||[]),...(s.funk||[])])if((b.t||'').length>225)nein(w+'zu lang '+b.t.length+' '+b.t.slice(0,40))
for(let g of [...(s.gegner?.map?s.gegner:[]),...(s.wellen||[]),...(s.wache||[])])if(g.art==='drohne')nein(w+'Flieger')
if(s.typ==='abgeben'&&!S.slice(0,i).some(x=>x.typ==='klau'))nein(w+'nichts abzugeben')
let frei=JSON.stringify(s);if(/drohne/i.test(frei.replace(/"kamera":"drohne"/g,'')))nein(w+'Flieger im Text')})
if(q.haupt){if(n<14||n>30)nein(q.id+' hat '+n+' Schritte');if(ar.size<6)nein(q.id+' nur '+ar.size+' Arten');if(S.filter(s=>s.typ==='geh').length>n/3)nein(q.id+' zu viele Wege');if(!ar.has('wahl'))nein(q.id+' ohne Entscheidung')}}
await sag(L.filter(q=>q.haupt).map(q=>q.id+' '+q.schritte.length).join(' '))
let z=t=>L.reduce((n,q)=>n+q.schritte.filter(s=>s.typ===t).length,0);await sag(`Aufträge ${L.length}, davon Haupt ${L.filter(q=>q.haupt).length}; Schritte ${TYPEN.map(t=>t+' '+z(t)).join(', ')}`);await sag('SUMME '+f)
