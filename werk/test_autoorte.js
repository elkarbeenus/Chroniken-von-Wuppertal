// Alle Tankstellen, Werkstätten, Waschstraßen: Halt frei, erreichbar, Höhe, Bauteile nirgends im Weg. python3 werk/pruef.py werk/test_autoorte.js --spiel --sek 100
globalThis.WESTEND_AUTO=true
const {W,P}=G,H=Math.hypot,F={},fund=(a,id,x='')=>(F[a]??=[]).push(id+(x!==''?' '+x:'')),alle=Object.values(G.autoorte||{}).flat(),hoefe=W.hof.hoefe
await sag('Orte '+alle.length+' '+Object.entries(G.autoorte).map(([k,v])=>k+' '+v.length).join(', ')+', Marken '+G.marken.length+', Läden '+alle.filter(e=>e.shop).length)
const {Batch,templates}=W.werkbank,{T}=await import('./world.js'),cube=new T.BoxGeometry(),rohr=new T.CylinderGeometry(1,1,1,12);let ecken=0
alle.forEach((e,i)=>{let h=hoefe[i],a=e.halt,id=e.id,l=H(a.x-h.ex,a.z-h.ez),ux=(a.x-h.ex)/l,uz=(a.z-h.ez)/l
if(Math.abs(a.y-W.height(a.x,a.z))>.2)fund('Halt nicht auf dem Boden',id);if(W.houseAt(a.x,a.z))fund('Halt im Haus',id);if(W.riverAt(a.x,a.z,12))fund('Halt im Wasser',id)
let R=W.roadAt(h.ex,h.ez,1);if(!R||R.d>.3)fund('Einfahrt nicht an der Straße',id)
let y=W.height(h.ex,h.ez);for(let d=0;d<=l;d+=.25){let x=h.ex+ux*d,z=h.ez+uz*d,Y=W.ground(x,z,y+1);if(Math.abs(Y-y)>.2)fund('Stufe in der Einfahrt',id,(Y-y).toFixed(2));y=Y;let o={x,z};W.collide(o,1,Y);if(H(o.x-x,o.z-z)>.03){fund('Einfahrt versperrt',id,d.toFixed(1)+' von '+l.toFixed(1));break}}
for(let q of [-1.2,1.2]){let x=a.x+Math.sin(a.angle)*q,z=a.z-Math.cos(a.angle)*q,o={x,z};W.collide(o,1,a.y);if(H(o.x-x,o.z-z)>.03)fund('Auto steht am Halt an',id,H(o.x-x,o.z-z).toFixed(2))}
if(h.typ===3&&![...W.haeuserNah(h.x,h.z,3)].some(b=>W.plan(b).rolltor))fund('Tor ohne Hauswand',id)
let B=new Batch(),L=new Batch(),g=new T.Group(),lat=[],autos=[];W.hof.bauen({x:h.x-1,z:h.z-1},2,B,L,g,lat,{setze:(x,y,z)=>autos.push([x,y,z])},{cube,rohr})
let art={};for(let b of [B.b,L.b]){for(let k=0;k<b.n;k++){let x=b.p[k*3],y=b.p[k*3+1],z=b.p[k*3+2];ecken++;let gy=W.height(x,z);if(y<gy+.1)continue
let r=W.roadAt(x,z,1);if(r&&!r.r.bridge&&r.d<-.1&&y<gy+4.3)art['über der Fahrbahn']=1;if(W.deckAt(x,z)>-1e8&&![...hoefe].includes(0)){let d=W.deckAt(x,z,gy+1);if(d>gy+.5)art['in einer Platte']=1}
let bb=W.haeuserBei(x,z).find(b=>W.imHaus(b,x,z)&&!(h.typ===3&&W.imHaus(b,h.x-h.fx*.35,h.z-h.fz*.35)));if(bb&&y<W.roofY(bb,x,z))art['im Nachbarhaus']=1;let q=W.amGleis(x,z,6);if(q)art['unter der Schwebebahn']=1}b.n=b.k=0}
for(let k in art)fund('Bauteil '+k,id);if(!lat.length)fund('ohne Licht',id);g.children.forEach(o=>{let q=o.geometry.attributes.position;for(let k=0;k<q.count;k++)if(!isFinite(q.getX(k)+q.getY(k)))fund('kaputtes Schild',id);o.geometry.dispose();o.material.map.dispose();o.material.dispose()})
for(let j=0;j<i;j++)if(H(alle[j].halt.x-a.x,alle[j].halt.z-a.z)<7)fund('Zwei Orte übereinander',id,alle[j].id)
for(let id2 in G.RAEUME){let t=G.tuer(id2);if(H(t.x-a.x,t.z-a.z)<5||H(t.x-e.x,t.z-e.z)<5)fund('Raumtür verstellt',id,id2)}
})
await sag(ecken+' Eckpunkte geprüft, je Ort '+(ecken/alle.length|0))
// Echte Anfahrt mit Tasten: von der Straße bis zum Halt
let da=0,n=0;for(let i=0;i<alle.length;i+=globalThis.JEDER||4){let e=alle[i],h=hoefe[i],a=e.halt,w=Math.atan2(a.x-h.ex,h.ez-a.z);W.prep(a.x,a.z);n++;for(let c of G.traffic)c.live=false
G.stellWagen({x:h.ex,z:h.ez,y:W.ground(h.ex,h.ez),angle:w});let best=99;for(let t=0;t<240&&best>1;t++){let c=P.car;if(!c)break;let d=H(c.x-a.x,c.z-a.z);best=Math.min(best,d);let ww=Math.atan2(a.x-c.x,c.z-a.z),q=Math.atan2(Math.sin(ww-c.angle),Math.cos(ww-c.angle));G.keys.KeyW=c.speed<3?1:0;G.keys.KeyA=q<-.05?1:0;G.keys.KeyD=q>.05?1:0;P.hp=100;G.simulate(1/30)}
for(let k of ['KeyW','KeyA','KeyD'])G.keys[k]=0;if(best<=1.3)da++;else fund('Anfahrt klappt nicht',e.id,best.toFixed(1)+' m')}
await sag('Angefahren '+da+' von '+n);let s=0;for(let k in F){s+=F[k].length;await sag(k+': '+F[k].length+' -> '+F[k].slice(0,12).join('; '))}await sag('SUMME '+s)
