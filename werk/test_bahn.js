// Prüft die ganze Schwebebahn: python3 werk/pruef.py werk/test_bahn.js
const W=await import('./tal.js'),t0=performance.now();W.bahnPlan();sag('Planung '+(performance.now()-t0|0)+' ms');
const L=W.railLength,F={},fund=(art,s,x='')=>{let h=W.stations.reduce((a,b)=>Math.abs(a.s-s)<Math.abs(b.s-s)?a:b);(F[art]??=[]).push(h.name+' '+(s-h.s).toFixed(0)+' '+x)}
const haus=(x,z,y)=>W.haeuserBei(x,z).find(b=>W.imHaus(b,x,z)&&W.roofY(b,x,z)>y),strasse=(x,z)=>{let r=W.roadAt(x,z,1);return r&&!r.r.bridge?r.d:99};
// 1. beide Gleise, Wagenumriss plus 0,6 m
for(let s=0;s<L;s++)for(let dir of [-1,1]){let g=W.gleis(s,dir),h=0,d=0,e=0;for(let o=-1.75;o<=1.76;o+=.35){let p=W.onRail(s,g+o);if(haus(p.x,p.z,p.y-5.25))h=1;let k=W.deckAt(p.x,p.z);if(k>p.y-5.25&&k-1<p.y+2)d=1;k=W.deckAt(p.x,p.z,p.y-5);if(k>p.y-5.25&&Math.abs(o)<1.35)e=1;if(W.height(p.x,p.z)>p.y-5.25-2.5)fund('Gelände',s)}if(h)fund('Haus im Gleis',s);if(d){let p=W.onRail(s);fund('Brücke im Gleis',s,(W.deckAt(p.x,p.z)-p.y).toFixed(1)+' '+[-3,3].map(o=>{let q=W.onRail(s,o);return (W.deckAt(q.x,q.z)-p.y).toFixed(1)}))};if(e)fund('Eigener Steg im Gleis',s)}
// 2. Haltestellen
let ohne=[],info=[];
for(let st of W.stations)for(let S of st.seiten){
for(let k=0;k<S.breit.length;k++)for(let f=W.KANTE;f<=S.breit[k]+.6;f+=.4){let s=st.s-17+k*2,p=W.onRail(s,S.v*f);if(haus(p.x,p.z,p.y-4.9))fund(f>S.breit[k]?'Dachkante im Haus':'Bahnsteig im Haus',s);let d=W.deckAt(p.x,p.z);if(d>p.y-6.5)fund('Brücke im Bahnsteig',s);let g=W.amGleis(p.x,p.z);if(Math.abs(g.o)<3.2)fund('Bahnsteig zu nah am Zug',s,g.o.toFixed(2))}
for(let q of S.saeulen){let p=W.onRail(st.s+q.d,S.v*q.f);if(haus(p.x,p.z,-999)||strasse(p.x,p.z)<.5)fund('Säule falsch',st.s+q.d)}
let t=S.treppe;if(!t){ohne.push(st.name+S.v);continue}
info.push(st.name+S.v+' ds'+t.ds+' A'+t.A.toFixed(0)+' e'+t.e+' k'+t.kost.toFixed(0));
for(let l of [t.weg,t.auf])for(let i=1;i<l.length;i++)for(let k=0;k<=1;k+=.1){let a=l[i-1],b=l[i],x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k,y=a.y+(b.y-a.y)*k;if(haus(x,z,y-.5))fund('Treppe im Haus',st.s);if(strasse(x,z)<.3&&y-W.height(x,z)<4.5)fund('Treppe auf Straße',st.s)}
// hinuntergehen wie ein Spieler: Bahnsteig bis Fuß, ohne zu fallen oder hängen zu bleiben
for(let rauf of [0,1]){let a=W.onRail(st.s,S.v*4.6),r=W.onRail(st.s+Math.max(-15,Math.min(15,t.ds)),S.v*4.6),ziele=[{x:r.x,z:r.z},...t.weg,...t.auf.slice(1),t.fuss],o={x:a.x,z:a.z,y:a.y+W.STEIG};if(rauf){ziele.reverse();ziele.push(o);o={...t.fuss}}
let hoch=Math.max(...t.auf.map(p=>p.y)),ok=true,fall=0;for(let z of ziele){let n=0;while(Math.hypot(z.x-o.x,z.z-o.z)>.4&&++n<900){let d=Math.hypot(z.x-o.x,z.z-o.z);o.x+=(z.x-o.x)/d*.12;o.z+=(z.z-o.z)/d*.12;W.collide(o,.34,o.y);let y=W.floor(o.x,o.z,o.y);if(y<o.y-.5)fall=Math.max(fall,o.y-y);o.y=y}if(n>=900){ok=false;break}}
if(!ok)fund('Weg blockiert',st.s,(rauf?'hinauf ':'hinunter ')+S.v);if(fall)fund('Absturz auf dem Weg',st.s,fall.toFixed(1))}}
// 3. Stützen
let einl=[],weit=0,alt=0,ein=0;for(let q of W.stuetzen){let h=W.stations.some(st=>Math.abs((alt+q.s)/2-st.s)<19);if(!h){if(q.s-alt>41)fund('Lücke zwischen Stützen',q.s,(q.s-alt).toFixed(0)+' m');weit=Math.max(weit,q.s-alt)}alt=q.s;
q.f.forEach((f,i)=>{if(!f){ein++;einl.push(q.s.toFixed(0)*(i?1:-1));return}let v=i?1:-1;for(let a of [-1,0,1])for(let b of [-1,0,1]){let p=W.onRail(q.s+a,v*(f+b));if(haus(p.x,p.z,-999))fund('Stütze im Haus',q.s);if(strasse(p.x,p.z)<.2)fund('Stütze auf Straße',q.s);if(W.deckAt(p.x,p.z)>-1e8)fund('Stütze in Brücke',q.s)}})}
// 4. Kamera außen folgt später im Spieltest; Aussteigen
for(let st of W.stations)for(let dir of [-1,1]){let a=W.ausstieg(st,dir),y=a.y??W.height(a.x,a.z),o={x:a.x,z:a.z};W.collide(o,.34,y);if(Math.hypot(o.x-a.x,o.z-a.z)>.01||Math.abs(W.floor(a.x,a.z,y)-y)>.3||haus(a.x,a.z,y-.5))fund('Ausstieg nicht frei',st.s,'Richtung '+dir)}
sag('Stützen '+W.stuetzen.length+', einseitig '+ein+', größter Abstand '+weit.toFixed(0)+' m, Haltestellenseiten ohne Treppe '+ohne.length+': '+ohne.join(', '));sag(info.join(' | '));
sag('einseitig '+einl.join(' '));sag('Nah am Gleis (Türspalt '+(W.KANTE-3.165).toFixed(2)+' m)');
let n=0;for(let k in F){n+=F[k].length;await sag(k+': '+F[k].length+' -> '+[...new Set(F[k])].slice(0,14).join('; '))}await sag('SUMME '+n);
