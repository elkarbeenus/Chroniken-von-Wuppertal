// Karte, Marken, Wegpunkt:  python3 werk/pruef.py werk/test_karte.js --spiel
const W2=(a,b)=>{const r=G.W.route(a,b);return r&&[r.pts.length,r.length]};let schlecht=0;const soll=(n,ok,x='')=>{if(!ok){schlecht++;sag('NICHT OK: '+n+' '+JSON.stringify(x))}},b=n=>{const r=G.renderer.render;G.renderer.render=()=>{};for(let i=0;i<n;i++)G.zeichne(1/30);G.renderer.render=r}// ohne Malen, sonst staut sich die Software-Grafik
globalThis.WESTEND_AUTO=true;const {P,S}=G,V=G.wegweiser;while(G.movie)G.next(true)
G.marken.push({id:'t1',art:'wohnung',x:P.x+30,z:P.z+20,name:'Testwohnung'});soll('Marke da',V.marken(true).some(m=>m.name==='Testwohnung'))
const z={};for(const m of V.marken(true))z[m.art]=(z[m.art]||0)+1;await sag(z)
G.land(G.stelle('doeppersberg'));G.klar();b(3);G.rufAuto(true);G.einsteigen(G.getaway);b(3)
G.pause(true);const t=V.naechste('tanke');G.kartenKlick(t.x+2,t.z,.5);soll('Klick trifft Marke',V.wp?.name===t.name,V.wp);soll('Knöpfe',document.querySelectorAll('#kziel button').length===3&&document.querySelectorAll('#kfilter button').length>6)
{const f=document.querySelector('#kfilter button');f.click();soll('Filter aus',G.kartenAus('tanke')&&!V.treffer(t.x,t.z,.5));f.click();soll('Filter an',!G.kartenAus('tanke'))}
{const s=document.getElementById('ksuche');s.value='zoo';s.oninput();soll('Suche',document.querySelectorAll('#kfund button').length>0)}
G.sicht.k=.3;G.sicht.x=P.x;G.sicht.z=P.z;G.bigMap();{const c=document.getElementById('karte');await fetch('/_foto?karte',{method:'POST',body:c.toDataURL('image/jpeg',.8)})}
G.pause(false);G.paused=true;{const t=performance.now(),r=G.route(P,V.wp);await sag('Weg '+Math.round(performance.now()-t)+' ms, '+r?.length)}b(52);soll('Weg da',G.navi?.length>1);{const l=G.navi,[x,z]=l[2],[u,w]=l[3];P.car.x=P.x=x;P.car.z=P.z=z;P.car.angle=P.yaw=Math.atan2(u-x,-(w-z));P.car.y=P.y=G.W.ground(x,z);b(8)}V.legePfeile();soll('Pfeile',V.pfeile.visible);await foto('pfeile');{const c=document.getElementById('radar');await fetch('/_foto?radar',{method:'POST',body:c.toDataURL('image/jpeg',.9)})}
P.car.x=V.wp.x+5;P.car.z=V.wp.z;b(2);soll('angekommen',!V.wp&&!S.wegpunkt)
V.setze(500,500);soll('Name',V.wp.name.length>1);V.weg();soll('gelöscht',!G.wegpunkt);G.marken.length=0
await sag(schlecht?schlecht+' schlecht':'ALLES GUT')
