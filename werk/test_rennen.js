// Alle Rennen mit einem Autopiloten fahren: gemütlich (22 m/s), flott (30, Turbo). Dazu Sprungstellen und Driftstellen
const {W,P,keys,F}=G,H=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),A=G.fahrspass;A.test=true
Math.random=(r=>()=>{r=(r*16807)%2147483647;return r/2147483647})(11)
await sag('Module '+G.zusatz.map(z=>z.name))
function pilot(vz,mut,turbo){let R=A.rennen,q=R.w.q,c=P.car,i=Math.min(q.length-1,(R.s/3|0)),v=Math.abs(c.speed),z=q[Math.min(q.length-1,i+2+(v*.17|0))],e=wrap(Math.atan2(z.x-c.x,c.z-z.z)-c.angle),soll=vz;for(let n=1;n<18;n++){let a=q[Math.min(q.length-1,i+n)],vk=a.v*mut;soll=Math.min(soll,Math.sqrt(vk*vk+2*16*n*3))}
if(c.r2>0){c.r2-=1/30;keys.KeyW=0;keys.KeyS=1;keys.KeyA=e>0?1:0;keys.KeyD=e>0?0:1;return}
if(v<1&&R.vor<=0){c.f2=(c.f2||0)+1/30;if(c.f2>1.2){c.f2=0;c.r2=1.1;R.hng=(R.hng||0)+1}}else c.f2=0
keys.KeyA=e<-.05?1:0;keys.KeyD=e>.05?1:0;keys.KeyW=v<soll?1:0;keys.KeyS=v>soll+3?1:0;keys.ShiftLeft=turbo&&v<soll-4&&Math.abs(e)<.15&&P.en>25?1:0}
const wahl=globalThis.WAHL||A.RENNEN.map(r=>r.id)
for(let [n,vz,mut,tb] of globalThis.PILOT||[['gemütlich',22,.8,0],['flott',36,1.05,1]])for(let id of wahl){let t0=performance.now();if(!A.los(id)){await sag(id+' startet nicht');continue}let R=A.rennen,t=0,erg=null,ab=0,sprung=0,alt=null,wmax=0;while(A.rennen===R&&t<420){pilot(vz,mut,tb);G.simulate(1/30);t+=1/30;P.heat=0;P.hp=100;ab=Math.max(ab,R.ab||0);if(P.car?.sprung!==alt){alt=P.car?.sprung;if(alt&&alt.zeit>.25){sprung++;wmax=Math.max(wmax,alt.weite)}}if(R.erg){erg=R;break}if(G.movie)break}
let l=R.w.L;await sag(`${n} ${id.padEnd(10)} ${l|0} m, ${R.tore.length} Tore: ${erg?'Platz '+R.erg.p+' '+R.t.toFixed(0)+' s ('+(l/R.t).toFixed(1)+' m/s)':'NICHT im Ziel, Tor '+R.nr+' t '+R.t.toFixed(0)} · Hänger ${R.hng||0} · max ab ${ab.toFixed(0)} · Sprünge ${sprung}/${wmax.toFixed(0)}m · Gegner ${R.gegner.map(g=>g.f.name.split('-')[0]+' '+(g.fertig?g.fertig.toFixed(0)+'s':(g.s/l*100|0)+'%')).join(', ')} [${performance.now()-t0|0} ms]`);A.ende(null,true);for(let k in keys)keys[k]=0}
if(!globalThis.WAHL||globalThis.STELLENTEST){
for(let s of A.STELLEN)if(s.art==='s')for(let vz of [18,30]){let a=s.anlauf;await sag(s.name+' Anlauf Straße '+(W.roadAt(a.x,a.z,0)?.d??99).toFixed(1)+' '+(W.roadAt(a.x,a.z,0)?.r.name||'')+' Haus '+!!W.houseAt(a.x,a.z));G.stellWagen({x:a.x,z:a.z,y:W.ground(a.x,a.z),angle:a.w});let c=P.car;for(let t=0;t<9;t+=1/30){for(let o of G.traffic)if(o!==c&&H(o.x-c.x,o.z-c.z)<60)o.live=false;let e=wrap(a.w-c.angle);keys.KeyA=e<-.03?1:0;keys.KeyD=e>.03?1:0;keys.KeyW=c.speed<vz?1:0;keys.ShiftLeft=vz>20?1:0;G.simulate(1/30)}for(let k in keys)keys[k]=0;await sag('  '+vz+' m/s: '+JSON.stringify(A.daten.stellen[s.id])+' letzter '+JSON.stringify(c.sprung))}
await sag(A.daten)}
