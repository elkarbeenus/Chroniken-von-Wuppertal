// Spielt alle Aufträge über die echte Auftragslogik, dazu mit WAHL=1 die letzte statt der ersten Antwort. TEIL/VON teilt die Liste auf (werk/test_quests.sh)
const A=await import('./_auto.js'),T=globalThis.TEIL??0,V=globalThis.VON??1,L=G.Q.quests.map(q=>q.id);let gut=0,schlecht=[]
for(let i=0;i<L.length;i++){if(i%V!==T)continue;let id=L[i],e;A.log.length=0;try{e=await A.quest(id,(q,s,n)=>globalThis.WAHL?n-1:0)}catch(f){e={id,ende:'FEHLER '+(f.stack||f)}}
let ok=G.S.fertig.includes(id)&&!A.log.length&&!/ZEIT|SCHLEIFE|FEHLER|HÄNGT/i.test(JSON.stringify(e.ende??e));ok?gut++:schlecht.push(id);if(!ok)await sag('NEIN '+JSON.stringify(e).slice(0,500)+' '+A.log.slice(0,3).join(' | '))
if(G.Q.aktiv){for(let k=0;k<5&&G.movie;k++)G.next(true);G.Q.abbruch?.();G.S.lauf=null}if(G.credits)G.abspannEnde();if(G.Q.aktiv){await sag('Abbruch: '+id+' blieb aktiv');break}}
await sag(`AUFTRÄGE gut ${gut} schlecht ${schlecht.length} ${schlecht.join(' ')}`)
