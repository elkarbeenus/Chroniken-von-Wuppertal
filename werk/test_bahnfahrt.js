// Probefahrt: python3 werk/pruef.py werk/test_bahnfahrt.js --spiel --sek 170
globalThis.WESTEND_AUTO=true;const {W,P,trains,S,tap}=G,L=W.railLength;G.mitte.x=0;S.q=99
const F={},fund=(a,s,x='')=>{let h=W.stations.reduce((a,b)=>Math.abs(a.s-s)<Math.abs(b.s-s)?a:b);(F[a]??=[]).push(h.name+' '+(s-h.s).toFixed(0)+' '+x)}
const haus=(x,z,y)=>W.haeuserBei(x,z).find(b=>W.imHaus(b,x,z)&&W.roofY(b,x,z)>y)
// 1. Einsteigen von beiden Seiten, Aussteigen an allen Haltestellen
let still=()=>{for(let e of G.peds)e.live=false};still()
for(let st of W.stations)for(let v of [-1,1]){let T=st.seiten.find(q=>q.v===v).treppe,o=T.fuss;G.land({x:o.x,z:o.z,y:o.y,angle:0});P.y=o.y;tap.KeyE=0;G.simulate(.03);let a=document.getElementById('aktion').textContent;tap.KeyE=1;G.simulate(.03);
if(P.mode!=='bahn'){fund('Einsteigen ging nicht',st.s,a);tap.KeyE=0;continue}
let t=P.train,soll=st===W.stations[0]?1:st===W.stations.at(-1)?-1:v;if(t.dir!==soll)fund('Falsche Richtung',st.s);if(Math.abs(t.s-st.s)>.01)fund('Zug steht nicht mittig',st.s);tap.KeyE=0;G.simulate(.03);tap.KeyE=1;G.simulate(.03);tap.KeyE=0
if(P.mode!=='foot'){fund('Aussteigen ging nicht',st.s);continue}for(let k=0;k<20;k++)G.simulate(.03);let q=W.onRail(st.s);if(Math.abs(P.y-q.y-W.STEIG)>.3||haus(P.x,P.z,P.y-.4))fund('Nach dem Ausstieg nicht auf dem Bahnsteig',st.s,(P.y-q.y).toFixed(1))}
sag('Ein- und Aussteigen geprüft');
// 2. echter Betrieb: hält jeder Zug genau mittig?
let halte=0,dicht=0;for(let k=0;k<1500;k++){G.simulate(.033);for(let t of trains){if(t.wait>0&&t.at){halte++;if(Math.abs(t.s-t.at.s)>.03)fund('Halt daneben',t.s)}}if(k%50===0)for(let a of trains)for(let b of trains)if(a!==b&&a.dir===b.dir&&Math.abs(a.s-b.s)<25)dicht++}
sag('Haltebilder '+halte+', Züge zu dicht '+dicht);
// 3. Mitfahrt ganze Strecke, beide Richtungen, Kamera innen und außen
let c=G.camera.position,steps=0,naechst=9;for(let aussen of [false,true])for(let dir of [1,-1]){let st=dir>0?W.stations[0]:W.stations.at(-1),T=st.seiten[0].treppe;G.land({x:T.fuss.x,z:T.fuss.z,y:T.fuss.y});let t=trains[0];P.train=t;P.mode='bahn';P.aussen=aussen;t.dir=dir;t.s=st.s;t.last=st;t.wait=0;t.kam=undefined
let ende=dir>0?W.stations.at(-1).s-3:W.stations[0].s+3,alt=null;while((ende-t.s)*dir>0){t.s+=dir*3.4;t.wait=0;t.last=null;t.v=12;trains.forEach(o=>{if(o!==t){o.s=dir>0?60:L-60;o.wait=9}});G.simulate(.033);P.hp=100;steps++;if(P.mode!=='bahn'){fund('Fahrt abgebrochen',t.s,P.mode);break}
let g=W.amGleis(c.x,c.z,20),n=(aussen?'außen ':'innen ');if(haus(c.x,c.z,c.y-.3))fund('Kamera '+n+'im Haus',t.s);if(c.y<W.height(c.x,c.z)+1)fund('Kamera '+n+'im Boden',t.s);let d=W.deckAt(c.x,c.z,c.y+.5);if(d>c.y-.3||W.deckAt(c.x,c.z)>c.y-.3&&W.deckAt(c.x,c.z)<c.y+1.1)fund('Kamera '+n+'in Brücke',t.s)
if(g){let y=c.y-g.y,o=Math.abs(g.o);if(!aussen&&(o>.75||y>-1.7||y<-4))fund('Kamera innen neben der Spur',t.s,o.toFixed(1)+' '+y.toFixed(1));if(aussen){let h=W.stations.find(h=>Math.abs(h.s-g.s)<18);if(y<1.9&&o<2.5&&y>-.6)fund('Kamera außen im Träger',t.s);if(h&&o<h.w+.9&&y>-4.6&&y<.5)fund('Kamera außen im Bahnsteig oder Dach',t.s,o.toFixed(1)+' '+y.toFixed(1))}}
if(alt){let sp=Math.hypot(c.x-alt[0],c.y-alt[1],c.z-alt[2]);if(sp>9)fund('Kamerasprung',t.s,sp.toFixed(0)+' m')}alt=[c.x,c.y,c.z]}
await sag('Fahrt '+(aussen?'außen':'innen')+' '+dir+' fertig, '+steps+' Schritte')}
// 4. Alles, was gezeichnet wird (Bäume, Laternen, Dächer, Brücken): kein Eckpunkt im Wagenraum
let fertig=new Set(),ecken=0,stuecke=0;for(let s=0;s<L;s+=170){let p=W.onRail(s);W.view.near=60;W.view.mid=80;W.view.far=260;W.view.props=230;for(let k=0;k<30&&W.stream(p.x,p.z,200);k++);
// Häuser liegen im gemeinsamen Speicher der Grafikkarte (becken.js): Stücke in Gleisnähe von dort zurücklesen
{let gl=G.renderer.getContext(),bl=new Set();G.scene.traverse(o=>{let b=o.userData.block;if(b&&b.werte.lage)bl.add(b)});for(let b of bl)for(let i=0;i<b.n;i++){if(!b.an[i])continue;let x=b.K[i*4],z=b.K[i*4+2],r=Math.abs(b.K[i*4+3]),key=[x,b.K[i*4+1],z,b.Z[i]].join();if(fertig.has(key)||Math.hypot(x-p.x,z-p.z)>110+r)continue;fertig.add(key);stuecke++
let I=new Uint32Array(b.Z[i]);gl.bindBuffer(gl.COPY_READ_BUFFER,b.i);gl.getBufferSubData(gl.COPY_READ_BUFFER,b.A[i]*4,I);let a=1e9,e=0;for(let q of I){if(q<a)a=q;if(q>e)e=q}let V=new Float32Array((e-a+1)*8);gl.bindBuffer(gl.COPY_READ_BUFFER,b.v);gl.getBufferSubData(gl.COPY_READ_BUFFER,a*32,V);gl.bindBuffer(gl.COPY_READ_BUFFER,null)
for(let k=0;k<V.length;k+=8){ecken++;if(Math.abs(V[k+1]-p.y)>30)continue;let g=W.amGleis(V[k],V[k+2],4);if(!g)continue;let y=V[k+1]-g.y;if(y>-5.1&&y<1.6&&Math.abs(g.o)<3.6)fund('Haus im Wagenraum',g.s,g.o.toFixed(1)+' '+y.toFixed(1))}}}
G.scene.traverse(o=>{if(!o.isMesh||!o.userData.city||o.userData.becken||fertig.has(o)||!o.geometry.attributes.color||o.geometry.attributes.lage===undefined)return;fertig.add(o);let a=o.geometry.attributes.position.array;for(let i=0;i<a.length;i+=3){ecken++;if(Math.abs(a[i+1]-p.y)>30)continue;let g=W.amGleis(a[i],a[i+2],4);if(!g)continue;let y=a[i+1]-g.y;if(y>-5.1&&y<1.6&&Math.abs(g.o)<3.6)fund('Gezeichnetes im Wagenraum',g.s,g.o.toFixed(1)+' '+y.toFixed(1))}})
if(s%1700<170)await new Promise(r=>setTimeout(r))}sag(fertig.size+' Netze, davon '+stuecke+' Hausstücke, '+ecken+' Eckpunkte geprüft');
let n=0;for(let k in F){n+=F[k].length;await sag(k+': '+F[k].length+' -> '+[...new Set(F[k])].slice(0,14).join('; '))}await sag('SUMME '+n);
