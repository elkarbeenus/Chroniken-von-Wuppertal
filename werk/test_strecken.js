// Autopilot fährt alle Auto-Teilstrecken der Aufträge (Rennen, Folgen), ohne Turbo und Handbremse
globalThis.WESTEND_AUTO=true
const {fahr}=await import('./_sicht.js')
let rnd=1;Math.random=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647}
const O=n=>({x:G.ORTE[n][1],z:G.ORTE[n][2]}),L=new Set
for(let q of G.Q.quests)for(let s of q.schritte){if(s.typ==='rennen'&&s.art!=='flug')for(let i=1;i<s.punkte.length;i++)L.add(s.punkte[i-1]+'>'+s.punkte[i]);if(s.typ==='folge'&&s.fahrzeug)L.add(s.von+'>'+s.nach)}
let t=0,h=0,da=0,l=0,n=0,ab=0
for(let k of L){rnd=7;let [a,b]=k.split('>'),r=fahr(O(a),O(b),400);if(typeof r==='string'){await sag(k+' '+r);continue}n++;t+=r.sek;h+=r.haenger;da+=r.da;l+=r.laenge;ab+=r.abseits
await sag(k.padEnd(26)+` ${r.laenge} m ${r.sek} s schnitt ${r.schnitt} vmax ${r.vmax} abseits ${r.abseits} haenger ${r.haenger} da ${r.da} ${r.haenger||!r.da?JSON.stringify(r.stellen):''}`)}
await sag(`SUMME ${n} Strecken, ${l} m, ${t} s, ${h} Hänger, ${ab} abseits, angekommen ${da}`)
