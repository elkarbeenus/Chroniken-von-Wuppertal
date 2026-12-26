// Prüft polizei.js: Zeugen, Sprüche, Verfolgung abschütteln, Erwischtwerden, alle Schritte "flucht".
globalThis.WESTEND_AUTO=true
const {P,S,W,peds}=G,B=G.leben,ok=[],aus=[],d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pr=(n,b,x='')=>{(b?ok:aus).push(n);if(!b)sag('NEIN  '+n+' '+x)}
const LB=()=>G.zusatz.find(z=>z.name==='leben').bild(.1);const lauf=async(s,f)=>{let n=Math.ceil(s/.1);for(let i=0;i<n;i++){f?.(i);G.simulate(.1);LB();if(f&&f.fertig)break;if(i%20===0)await 0}}
globalThis.bildAus=async(name,von,nach)=>{let c=G.camera;c.position.set(...von);c.rotation.order='YXZ';c.lookAt(...nach);c.fov=50;c.updateProjectionMatrix();c.updateMatrixWorld();G.wetter(.1);G.lighting();G.bild(.03);let s=document.getElementById('screen'),o=document.createElement('canvas');o.width=s.width;o.height=s.height;o.getContext('2d').drawImage(s,0,0);await fetch('/_foto?'+name,{method:'POST',body:o.toDataURL('image/jpeg',.75)})}
const film=async()=>{let n=0;while(G.movie&&n++<80){G.movie.t=99;G.next();await 0}await new Promise(r=>setTimeout(r,60));while(G.spielt)await new Promise(r=>setTimeout(r,20))}
const hin=(x,z,y)=>{if(P.mode!=='foot')G.land({x,z});P.x=x;P.z=z;P.y=y??W.ground(x,z);P.vx=P.vy=P.vz=0}
const E=async()=>{G.tap.KeyE=1;G.simulate(.05);await 0}
P.heat=0;G.welt({zeit:'tag',wetter:'klar',strom:true});G.land({x:-574,z:828});G.klar();await lauf(1)
pr('Modul geladen',!!B&&G.zusatz.some(z=>z.name==='leben'))
await sag('Start '+(P.x|0)+','+(P.z|0)+' Leute '+peds.filter(a=>a.live).length)

const Z=G.polizei,X=Z.K,lb=G.zusatz.find(z=>z.name==='leben'),neu=()=>{Z.frei();P.heat=0;S.cash=200;X.gut=0;hin(-574,828);G.zusatz.find(z=>z.name==='polizei')},ruhig=()=>lauf(65)
await lauf(4);pr('Drei Leute zu Fuß, zwei Wagen',Z.leute.length===3&&Z.wagen.length===2);pr('Alle unterwegs',Z.leute.filter(a=>a.live).length>=2&&Z.wagen.some(c=>c.live),Z.leute.map(a=>a.live)+' '+Z.wagen.map(c=>c.live))
// Ohne Zeugen
let stell=(a,d,w=0)=>{Object.assign(a,{x:P.x+Math.sin(w)*d,z:P.z-Math.cos(w)*d,live:true,regie:null,ko:0,flee:0});W.collide(a,.4,P.y);a.y=W.ground(a.x,a.z,P.y+2);return a},fort=()=>{for(let a of [...Z.leute,...Z.wagen])a.live=false}
fort();pr('Ohne Zeugen passiert nichts',Z.melde('diebstahl',P)===false&&!Z.aktiv())
// Kleinigkeit vor Zeugen: nur ein Spruch
P.yaw=0;let a=Z.leute[0];for(let w=0;w<6.2;w+=.4){stell(a,7,w);if(Z.zeuge(P))break}pr('Zeuge sieht mich',Z.zeuge(P)===a);pr('Rempler: nur Spruch',Z.melde('rempler',P)===true&&!Z.aktiv()&&P.heat===0)
G.zeichne(.03);{let h=[P.x+Math.sin(P.yaw)*0,P.y];await bildAus('pol_fuss',[(P.x+a.x)/2+2.6,P.y+1.7,(P.z+a.z)/2+2.6],[a.x,a.y+1.1,a.z])}
// Diebstahl vor Zeugen, stehen bleiben
await lauf(.2);stell(a,9,0);for(let w=0;w<6.2&&!Z.zeuge(P);w+=.4)stell(a,9,w);Z.melde('diebstahl',P);pr('Diebstahl: Verfolgung',Z.aktiv()&&P.heat===1);let t=0,c0=S.cash;await lauf(40,Object.assign(function f(){t+=.1;if(!Z.aktiv())f.fertig=true},{}));pr('Stehen bleiben: Zettel',!Z.aktiv()&&S.cash<c0&&c0-S.cash<=45&&P.hp===100&&X.zettel===1,[t,c0-S.cash,X.zettel]);await sag('Erwischt nach '+t.toFixed(1)+' s, Zettel '+(c0-S.cash)+' €')
// Weglaufen und wegfahren auf echten Straßen
const flieh=async(v,wagen)=>{let vor=wagen?{x:P.x-900,z:P.z+500}:{x:P.x+(P.x-a.x)*60,z:P.z+(P.z-a.z)*60},r=W.route(P,vor)?.pts||[],i=1,t=0,tmax=0;await lauf(100,Object.assign(function f(){t+=.1;if(!Z.aktiv()){f.fertig=true;return}let q=r[i];if(q){let o=wagen?P.car:P,dx=q[0]-o.x,dz=q[1]-o.z,l=Math.hypot(dx,dz)||1,n=Math.min(l,v*.1);o.x+=dx/l*n;o.z+=dz/l*n;o.y=W.ground(o.x,o.z,o.y+2);if(l<v*.1+1)i++;if(wagen){o.angle=o.drift=Math.atan2(dx,-dz);o.speed=v;P.x=o.x;P.z=o.z;P.y=o.y}else{P.vx=dx/l*v;P.vz=dz/l*v}}},{}));return t}
await ruhig();neu();P.en=100;stell(a,9,0);for(let w=0;w<6.2&&!Z.zeuge(P);w+=.4)stell(a,9,w);Z.melde('diebstahl',P);pr('Verfolgung zu Fuß',Z.aktiv());let z0=X.zettel;t=await flieh(8,false);pr('Zu Fuß abgehängt',!Z.aktiv()&&X.zettel===z0&&X.weg>0,[t,X.zettel]);await sag('Zu Fuß Ende nach '+t.toFixed(1)+' s')
await ruhig();neu();G.rufAuto(true);G.einsteigen(G.getaway);await lauf(.3);let l=[];for(let v of [15,22,30]){P.heat=2;G.simulate(.05);let n=Z.jagd?.l.length;t=await flieh(v,true);l.push(v*3.6|0,'km/h:',t.toFixed(0)+' s,',n+' Wagen;');if(v>=22)pr('Auto abgehängt '+v,!Z.aktiv()&&t<82)}await sag('Mit dem Auto: '+l.join(' '))
// Bild der Verfolgung
hin(-560,1229);P.heat=2;for(let i=0;i<60;i++){G.simulate(.1);let u=Z.jagd?.l.find(u=>u.a&&d2(u.a,P)<9);if(u)break}if(Z.jagd){let u=Z.jagd.l.find(u=>u.c)||Z.jagd.l[0],o=u.c||u.a;await sag('Wagen steht '+d2(o,P).toFixed(0)+' m entfernt');await bildAus('pol_wagen',[o.x+Math.sin(o.angle+.9)*6,o.y+2,o.z-Math.cos(o.angle+.9)*6],[o.x,o.y+.9,o.z])}Z.frei()
// Bahn, Haus, Lack
await ruhig();neu();P.heat=2;G.simulate(.05);P.mode='bahn';P.train=G.trains[0];G.simulate(.1);pr('Schwebebahn schüttelt ab',!Z.aktiv());G.land({x:-574,z:828});P.heat=2;G.simulate(.05);G.enter('bude');await lauf(2.5);pr('Haus schüttelt ab',!Z.aktiv());G.raus();G.rufAuto(true);G.einsteigen(G.getaway);P.heat=2;G.simulate(.05);let m;P.car.model.traverse(o=>{if(o.isMesh&&o.material?.userData?.lage)m??=o.material});let alt=m.color.getHex();m.color.setHex(0x123456);await lauf(.6);pr('Neuer Lack schüttelt ab',!Z.aktiv());m.color.setHex(alt);hin(-574,828)
// Szene mit allen Antworten
for(let i=0;i<4;i++){hin(-560,1229);P.heat=2;G.simulate(.05);S.cash=200;Z.erwischt(undefined,true);let m=G.movie;pr('Szene '+i,!!m?.wahl&&m.wahl.length===4,m?.wahl?.length);if(!m)continue;if(i===0){for(let k=0;k<12;k++)G.zeichne(.1);await foto('pol_szene')}m.t=5;G.waehle(i);await lauf(.3);pr('Antwort '+m.wahl[i].t.slice(0,16),S.cash>=145&&(i===3?Z.aktiv():!Z.aktiv()),[S.cash,Z.aktiv()]);Z.frei()}
S.cash=3;P.heat=1;G.simulate(.05);Z.erwischt();pr('Ohne Geld auch gut',S.cash===0&&!Z.aktiv())
// Aus-Schalter, Gespräch, Streifenwagen
await ruhig();neu();X.aus=true;stell(a,7,0);pr('Aus: keine Reaktion',!Z.melde('diebstahl',P));P.heat=3;G.simulate(.1);pr('Aus: Zahl geht auf 0',P.heat===0);X.aus=false
hin(-560,1229);await lauf(.3);stell(a,1.4,0);a.regie='x';a.x=P.x+1.2;a.z=P.z;a.y=P.y;a.regie=null;a.plausch=3;G.simulate(.03);await E();pr('Mit Pütz reden',/Pütz/.test(B.liste?.titel||''),[G.actText,a.live,a.ko,a.regie,d2(a,P),a.y-P.y,Z.aktiv(),!!B.schirm,B.liste?.titel]);let geld=S.cash;if(B.liste){B.liste.i=1;B.nimm();pr('Döner hilft',X.gut===1&&S.cash===geld-6)}await lauf(1)
{let c=Z.wagen[0];hin(-574,828);let s=W.safe(P.x,P.z,1);Object.assign(c,{x:s.x,z:s.z,y:W.ground(s.x,s.z),live:true,speed:0});G.einsteigen(c);await lauf(1);pr('Streifenwagen fahrbar',P.car===c&&P.mode==='car');P.heat=1;G.simulate(.05);await lauf(3);Z.erwischt();pr('Wagen wieder abgegeben',P.mode==='foot'&&P.car===null)}
// Alle Fluchtschritte: stehen bleiben und weglaufen
for(let q of G.Q.quests)for(let i=0;i<q.schritte.length;i++){let s=q.schritte[i];if(s.typ!=='flucht')continue;for(let art of ['steht','rennt']){hin(-574,828);await lauf(.2);S.flags.anzug=true;S.lauf={id:q.id,i};G.Q.los();let t=0,ziel=G.Q.stand.i,w=0;await lauf(95,Object.assign(function f(){t+=.1;w=Math.max(w,Z.jagd?.l.length||0);if(G.Q.stand?.i!==ziel||G.Q.stand?.id!==q.id){f.fertig=true;return}if(art==='rennt'&&i%3){}if(art==='rennt'){P.x-=.75;P.y=W.ground(P.x,P.z,P.y+2);W.collide(P,.4,P.y)}},{}));let gut=t<90;pr('Flucht '+q.id+' '+art,gut,t);await sag(q.id+' '+art+' '+t.toFixed(0)+' s, '+w+' Verfolger')
if(G.movie){G.movie.done=()=>{};G.movie.wahl=null;G.next(true);G.next(true);while(G.movie){G.movie.t=99;G.next(true)}}
S.lauf={id:q.id,i:q.schritte.length};let l=G.Q.liste().find(x=>x.knopf==='Abbrechen');if(l)l.tu();Z.frei();for(let n=0;n<60&&G.spielt;n++)await new Promise(r=>setTimeout(r,20))}}
await sag('GUT '+ok.length+'  SCHLECHT '+aus.length+(aus.length?': '+aus.join(', '):''))
