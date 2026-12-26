// Lockere Polizei: zwei Streifenwagen und drei Leute zu Fuß. Sie reagieren nur auf das, was sie sehen, rennen kurz hinterher
// und geben schnell auf. Keine Schüsse, kein Game over. G.polizei = Schnittstelle für andere Module.
import {T,group,box,flat,bake,texture,$,sin,cos,clamp,PI} from './world.js'
const Z=a=>{let r=[];return ()=>{if(!r.length)r=[...a].sort(()=>Math.random()-.5);return r.pop()}}
const WER={streife1:'Pütz',streife2:'Kowalski',streife3:'Lütkemeier'}
// ---------- Texte ----------
const TX={
tach:Z(['Tach.','Na, alles senkrecht?','Schön langsam, junger Mann.','Moin. Äh, Tach. Ich komm von woanders.','Ist das Ihr Schuh da offen? Nein? Meiner.']),
reden:Z(['Ruhiger Dienst heute. Gestern hat einer eine Taube als vermisst gemeldet. Wir haben sie gefunden. Es war eine andere.','Ich wollte ja zur Schwebebahn. Aber da kannst du keinen verfolgen, die fährt immer auf derselben Strecke.','Neunzehn Jahre Treppen. Ich kenne jeden Verbrecher hier am Wadenumfang.','Sterne? Wir geben keine Sterne. Wir sind kein Hotel.','Der Funk ist kaputt. Wir rufen uns jetzt an. Meistens ist besetzt.','Wenn Sie was sehen, melden Sie sich. Wenn Sie nichts sehen, auch, dann ist wenigstens einer am Telefon.','Früher hatten wir Drohnen beantragt. Bekommen haben wir einen Regenschirm. Zu dritt.']),
regen:Z(['Bei Regen gibt es keine Verbrechen. Nur nasse Leute.','Die Mütze ist wasserfest. Der Mann darunter nicht.']),schnee:Z(['Bei dem Schnee holen wir keinen ein. Wir winken nur.','Ich hab einen Schneemann verwarnt. Er stand im Halteverbot.']),nacht:Z(['Nachtschicht. Der Kaffee ist älter als der Kollege.','Um die Zeit sind nur wir wach. Und Sie. Interessant.']),
rasen:Z(['He! Das ist die Talachse, nicht der Nürburgring!','Dreißig! Da steht dreißig! Zweimal!','Mein Radargerät hat gerade „Hui“ gesagt.','Wenn Sie so weiterfahren, sind Sie pünktlich. Das fällt hier auf!']),
rempler:Z(['Hallo?! Der wollte da stehen!','Vorsicht! Leute sind keine Kegel!','Haben Sie den Führerschein aus dem Kaugummiautomaten?']),
sachschaden:Z(['Das war ein Laternenmast! Der war im Dienst!','Das zahlt wieder die Stadt. Also Sie. Also ich.','Einparken ist, wenn es leise ist!']),
schlag:Z(['Ey! Hände in die Taschen! In die EIGENEN!','Das hab ich gesehen! Und ich hab gerade Pause!']),
diebstahl:Z(['Halt! Das ist nicht Ihr Auto! Ihr Auto ist gelb!','Moment! Der Schlüssel fehlt, und Sie auch gleich!','He! Ausleihen fragt man vorher!']),
los:Z(['Stehen bleiben! Bitte! Ich hab Knie!','Wir wollen nur reden! Laut!','Bleiben Sie stehen, sonst müssen wir laufen!']),
rennt:Z(['Ich … bin … neunundvierzig!','Können wir das nicht am Telefon klären?','Nicht die Treppe! Bitte nicht die Treppe!','Gleich hab ich Sie! Also gleich im Sinne von später!','Kollege, lauf du! – Nee, du!','Ich hab Seitenstechen! Das ist Widerstand!','Rechts! Er ist rechts! Das andere Rechts!','Ich merke mir Ihre Jacke! Wie heißt die Farbe?']),
funk:Z(['„Verdächtiger flüchtet bergauf. Wir auch. Aber langsamer.“','„Zentrale, brauchen Verstärkung und eine Apfelschorle.“','„Er blinkt sogar! Wer blinkt denn auf der Flucht?“','„Verfolgung läuft. Verfolgung steht. Ampel.“','„Kollege, dein Gurt klemmt in der Tür.“']),
weg:Z(['„Abbrechen. Es gibt Reibekuchen am Döppersberg.“','„Wo ist er hin?“ – „Wer?“ – „Genau.“','„Schreib auf: männlich, Jacke, weg.“','„Wir sagen einfach, er war sehr schnell.“','„Egal. Feierabend war vor zehn Minuten.“']),
bahn:Z(['„Er ist in der Schwebebahn!“ – „Hast du ein Ticket?“ – „Nee.“ – „Ich auch nicht.“']),lack:Z(['„Gesucht wird ein gelbes … ach nee. Falsches Auto. Schönen Tag noch.“','„Der war eben noch anders lackiert.“ – „Du brauchst ne Brille.“']),drin:Z(['„Ist der da rein?“ – „Privatgelände. Und ich hab Hunger.“']),oben:Z(['„Er fliegt.“ – „Schreib ich nicht auf. Glaubt mir keiner.“']),versteckt:Z(['„Hier ist keiner.“ – „Hier riecht es nach Chips.“ – „Ja. Aber hier ist keiner.“']),
wechsel:Z(['„Er ist umgestiegen!“ – „In was?“ – „In ein Auto.“ – „Davon gibts hier mehrere.“']),
zahlt:Z(['So. Quittung? Die ist auf dem Döner von gestern gedruckt.','Danke. Und jetzt fahren Sie wie ein Mensch. Wie ein müder Mensch.','Den Durchschlag kriegt meine Mutter. Die sammelt.']),
doener:Z(['Mit alles? Und scharf? … Ich habe nichts gesehen. Ich sehe gerade nur Soße.','Bestechung? Nein. Mittagessen. Das ist rechtlich was ganz anderes.','Mit extra Zwiebeln. Kollege, wir haben hier gar keinen Fall.']),
gut:Z(['Diesmal hab ich in die andere Richtung geguckt. Der Döner war gut.','Ich hab nichts gesehen. Kräutersoße im Auge.']),
stolpert:Z(['Schnürsenkel! Zeit! Auszeit!','Moment, ich hab was im Schuh!'])}
const GRUND={diebstahl:['Fahren eines Autos, das nicht gelb ist','Ausleihen ohne Fragen','Verdacht auf Sitzheizung'],rempler:['Unerlaubtes Kegeln mit Fußgängern','Anstupsen in der Fußgängerzone'],schlag:['Zu viel Schwung im Arm','Handgreifliches Winken'],rasen:['Zu schnell für die Taube vor uns','Überholen der eigenen Hupe'],sachschaden:['Umarmen einer Laterne mit dem Auto','Parken nach Gehör'],polizei:['Mützenbeleidigung','Fahren unter Blaulicht ohne Ausbildung']}
const AUSREDEN=[['Das war mein Zwillingsbruder.','Der war letzte Woche auch schon Ihr Zwillingsbruder.','Zwilling? Ach so. Dann grüßen Sie den mal.'],['Ich muss Oma Erna den Herd ausmachen!','Oma Erna steht hinter Ihnen. Mit Einkaufstüte.','Oma Erna? Warum stehen Sie dann noch hier?! LAUFEN SIE!'],['Ich hab Laküe im Blut. Das ist erblich.','Dann erben Sie jetzt auch den Zettel.','… Das ist so blöd, das schreib ich nicht auf.'],['Das Navi hat gesagt: Bitte wenden.','Auf dem Gehweg?','Das Navi kenn ich. Das hat mich in die Wupper geschickt.']]
export default G=>{
const {P,S,W,F,peds,traffic}=G,hyp=Math.hypot,d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),wrap=a=>Math.atan2(sin(a),cos(a)),rnd=(a,b)=>a+Math.random()*(b-a)
const K=S.polizei={aus:false,zettel:0,weg:0,doener:0,gut:0,...S.polizei},auto=()=>!!globalThis.WESTEND_AUTO,quest=()=>!!G.Q?.aktiv,name=id=>G.LEUTE[id]?.name||'Polizei',pick=a=>a[Math.random()*a.length|0]
const sagt=(a,t,s)=>{if(G.leben?.blase&&a?.model?.visible&&d2(a,P)<40)G.leben.blase(a,t,s);else G.untertitel(null,'„'+t.replace(/^„|“$/g,'')+'“',s||3)}
// ---------- Wagen und Leute ----------
const schrift=new T.MeshLambertMaterial({map:texture(512,64,c=>{c.fillStyle='#17489c';c.fillRect(0,0,512,64);c.fillStyle='#e8f04a';c.fillRect(0,56,512,8);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 46px sans-serif';c.fillText('POLIZEI',256,30)})}),blau=flat(new T.Color(0x2f6bff).multiplyScalar(2.6)),dunkelblau=flat(0x16306a)
function streifenwagen(){let c=Object.assign(G.car(0,0,0,0xdfe4ea),{live:false,fresh:true,y:0,polizei:true,sirene:false}),g=c.deko=group(c.model.children[0]);c.model.visible=false
for(let s of [-1,1]){let m=new T.Mesh(new T.PlaneGeometry(2.1,.2),schrift);m.position.set(s*.965,.88,.1);m.rotation.y=s*PI/2;g.add(m)}
let hoch=1.655;box(g,0x20242e,0,hoch,.35,1.0,.05,.3);bake(g);let b=c.balken=[-1,1].map(s=>box(c.model.children[0],dunkelblau,s*.3,hoch+.07,.35,.38,.1,.24));for(let m of b)m.castShadow=false
return c}
const wagen=[streifenwagen(),streifenwagen()];traffic.push(...wagen)
const leute=Object.keys(WER).map(id=>Object.assign(G.figur(id),{id,streife:true,live:false,fresh:true,steht:false,ko:0,flee:0}));for(let a of leute)a.model.visible=false;peds.push(...leute)
// ---------- Wer sieht was? ----------
const auge=o=>({x:o.x,y:o.y+1.5,z:o.z}),frei=(o,z)=>F.ray(auge(o),{x:z.x,y:(z.y??P.y)+1.2,z:z.z})>.97
function zeuge(o,weit=1){if(P.raum)return null;let l=[...leute.filter(a=>a.live&&!a.ko).map(a=>[a,32]),...wagen.filter(c=>c.live&&c!==P.car&&!c.stolen).map(c=>[c,48])].map(([a,r])=>[a,d2(a,o),r*weit]).filter(([a,d,r])=>d<r&&Math.abs(a.y-(o.y??P.y))<20).sort((a,b)=>a[1]-b[1]);for(let [a] of l)if(frei(a,o))return a;return null}
// ---------- Meldungen ----------
let jagd=null,ruhe=0,merk={},hallo=8,pruefT=0,sireneT=0,sireneN=0,rasT=0,letzte='rempler'
const leise=()=>K.aus||quest()||G.movie||P.raum
/** art: diebstahl, rempler, schlag, rasen, sachschaden. Ohne Zeugen passiert nichts. */
function melde(art='rempler',o=P,schwer=1){
if(jagd&&!jagd.quest){if(!zeuge(o,1.5))return false;if(!(jagd.mehrT>0)){jagd.mehrT=6;P.heat=Math.min(5,P.heat+1)}P.hot=7;letzte=art;return true}
if(leise())return false;let a=zeuge(o);if(!a)return false;let m=merk[art]??={n:0,t:0};if(m.t<=0)m.n=0;m.n++;m.t=45;letzte=art
if(K.gut>0&&ruhe<=0){K.gut--;ruhe=12;sagt(a,TX.gut(),3);return true}
let klein=art!=='diebstahl'&&art!=='polizei'&&(m.n<(art==='schlag'?2:3)||ruhe>0);if(ruhe>0||klein){if(!(m.s>0)){m.s=4;sagt(a,(TX[art]||TX.rempler)(),3.2);G.tone(2100,.16,.03,'sine',0,1);if(a.streife&&!a.regie){a.plausch=2.5;a.geste='reden'}}return true}
los(schwer,a);return true}
// ---------- Verfolgung ----------
function einheit(quelle){return {c:null,a:null,v:0,weg:null,wegT:0,stau:0,redeT:rnd(3,6),puste:14,...quelle}}
function platz(min=55,max=95){let l=null;for(let i=0;i<6;i++){let s=G.near(r=>r.kind>=1&&r.kind<=3&&!r.gang,min,max);if(!s)continue;let [r,k]=s,p=r.pts[k],y=W.level(r,p[0],p[1]);if(Math.abs(y-P.y)>25)continue;return {x:p[0],z:p[1],y,r,i:k}}return l}
function holeWagen(u,o){let c=u.c;Object.assign(c,{x:o.x,z:o.z,y:o.y,live:true,stolen:false,speed:8,angle:Math.atan2(P.x-o.x,o.z-P.z),fall:0});c.drift=c.angle;G.seat(c,1);c.model.visible=true}
function verkleide(c,wer){let zivil=wer!=='polizei';c.deko.visible=!zivil;for(let b of c.balken)b.visible=!zivil;c.model.traverse(o=>{if(o.isMesh&&o.material?.userData?.lage){c.lack??=o.material.color.getHex();o.material.color.setHex(zivil?wer==='kralle'?0x5c345a:0x14161c:c.lack)}})}
function los(n=1,a=null,opt={}){
if(jagd)ende('still');jagd={t:0,mehrT:3,seh:true,fang:0,haltT:0,l:[],wer:'polizei',lack:lackVon(P.car),auto:P.car,...opt};P.heat=clamp(Math.round(n),1,5);P.hot=7
let zahl=clamp(jagd.quest?Math.ceil(n/2):P.heat,1,2)
if(a?.streife){a.regie='polizei';jagd.l.push(einheit({a,stau:1.6}))}else if(a)jagd.l.push(einheit({c:a}))
for(let c of wagen){if(jagd.l.length>=zahl)break;if(c===P.car||jagd.l.some(u=>u.c===c))continue;let u=einheit({c});if(!c.live||c.stolen||d2(c,P)>110){let o=platz();if(!o)continue;holeWagen(u,o)}jagd.l.push(u)}
if(!jagd.l.length){let o=platz(30,160);if(o){let c=wagen.find(c=>c!==P.car),u=einheit({c});holeWagen(u,o);jagd.l.push(u)}}
for(let u of jagd.l)if(u.c){u.c.jagt=true;u.c.stolen=false;verkleide(u.c,jagd.wer)}
let z=jagd.wer==='polizei'?a?(TX[letzte]||TX.los)():TX.los():jagd.wer==='kralle'?'Da ist er! Hinterher! Wer hat den Schlüssel?':'Werkschutz! Stehen bleiben! Das ist Firmengelände! Das auch! Und das auch!'
sagt(a||{},z,3.4);if(!jagd.quest)G.say('Die Streife will mit dir reden. Häng sie ab oder halt an.',3.4);else G.say('Häng sie ab: außer Sicht bleiben!',3)}
const lackVon=c=>{let h=null;c?.model?.traverse(o=>{if(h===null&&o.isMesh&&o.material?.userData?.lage)h=o.material.color.getHex()});return h}
/** Verfolgung beenden. grund: weg, bahn, lack, drin, oben, versteckt, wechsel, still */
function ende(grund='weg'){if(!jagd){P.heat=0;return}let j=jagd;jagd=null;P.heat=0;P.hot=0;ruhe=20
for(let u of j.l){if(u.a){if(u.a.streife){u.a.regie=null;let q=nahe(u.a);if(q)Object.assign(u.a,q);else u.a.live=false}else{u.a.model.visible=false}}if(u.c){let c=u.c;c.jagt=false;if(c!==P.car){heim(c);}}}
if(grund==='still')return;if(!j.quest){K.weg++;ruhe=25}if(j.wer==='polizei')G.untertitel(null,(TX[grund]||TX.weg)(),4.5);G.say(j.wer==='polizei'?'Abgehängt!':'Abgehängt! Die suchen jetzt im falschen Tal.',2.2);G.tone(523,.1,.04);G.tone(784,.18,.04,'triangle',.1);G.save()}
/** Fußstreife geht nach der Verfolgung auf dem nächsten Gehweg weiter */
function nahe(a){let r=W.roadAt(a.x,a.z,0);if(!r||r.d>14||!r.r)return null;let i=0,b=1e9;r.r.pts.forEach((p,k)=>{let d=hyp(p[0]-a.x,p[1]-a.z);if(d<b&&k<r.r.pts.length-1){b=d;i=k}});if(b>25)return null;return {r:r.r,i,dir:1,t:0,side:1,speed:1.2,live:true}}
function heim(c){let q=nahe(c);verkleide(c,'polizei');if(q&&d2(c,P)<150){c.r=q.r;c.i=q.i;c.dir=q.r.one||(cos(Math.atan2(q.r.pts[q.i+1][0]-q.r.pts[q.i][0],q.r.pts[q.i][1]-q.r.pts[q.i+1][1])-c.angle)>0?1:-1);if(c.dir<0)c.i++;c.t=0;c.max=9;c.stuck=0;c.live=true;c.stolen=false}else{c.live=false;c.fresh=false;c.model.visible=false}}
function schritt(a,z,v,dt){let w=Math.atan2(z.x-a.x,a.z-z.z);a.angle+=wrap(w-a.angle)*Math.min(1,dt*8);a.x+=sin(a.angle)*v*dt;a.z-=cos(a.angle)*v*dt;W.collide(a,.34,a.y);a.y=W.ground(a.x,a.z,a.y+1);a.live=true;a.model.visible=!P.raum&&d2(a,P)<130;G.poseAt(a,dt,v,a.y)}
function zuFuss(u,dt){let a=u.a,d=d2(a,P);a.flee=0
if(a.ko>0){a.ko-=dt;a.down=1;a.x+=(a.kx||0)*dt;a.z+=(a.kz||0)*dt;a.kx*=.9;a.kz*=.9;G.poseAt(a,dt,0,a.y,'liegen');if(a.ko<=0){a.ko=a.down=0;u.stau=2}return}
if(u.stau>0){u.stau-=dt;a.model.visible=!P.raum;G.poseAt(a,dt,0,a.y,'reden');return}
if((u.redeT-=dt)<0&&jagd.wer==='polizei'){u.redeT=rnd(4,7);if(d<35)sagt(a,TX.rennt(),2.8)}
u.puste-=dt;let v=P.mode==='car'&&P.car.speed>9?0:u.puste>0?6.7:3.4;if(d<1.3)v=0;if(v)schritt(a,P,v,dt);else{a.angle=Math.atan2(P.x-a.x,a.z-P.z);a.model.visible=!P.raum;G.poseAt(a,dt,0,a.y,'reden')}
if(d<1.7&&P.mode==='foot'&&Math.abs(a.y-P.y)<2.2||d<3.4&&P.mode==='car'&&Math.abs(P.car.speed)<2)u.dran=(u.dran||0)+dt;else u.dran=0}
function imWagen(u,dt){let c=u.c,d=d2(c,P);if(c===P.car){u.raus=true;return}
if(!c.live){let o=platz();if(!o)return;holeWagen(u,o)}if(d>(jagd.seh?260:140)){let o=platz(60,110);if(o)holeWagen(u,o)}
if(u.stau>0){if(!u.a)u.stau-=dt;c.speed*=Math.exp(-dt*4);G.seat(c,dt);return}
let zuF=P.mode==='foot'&&!P.raum&&Math.abs(c.y-P.y)<6,ziel=P,halt=zuF?13:7
if(zuF&&d<16&&!u.a){let a=jagd.wer==='polizei'?leute.find(a=>!a.regie&&!a.ko&&(!a.model.visible||d2(a,P)>40)):G.figur('schlaeger');if(a){let o={x:c.x-cos(c.angle)*1.8,z:c.z-sin(c.angle)*1.8};W.collide(o,.4,c.y);Object.assign(a,{x:o.x,z:o.z,y:W.ground(o.x,o.z,c.y+1),live:true,ko:0,down:0,angle:c.angle});if(a.streife)a.regie='polizei';u.a=a;u.puste=14;G.geraeusch('tuer')}}
if(u.a&&!zuF&&P.mode==='car'&&d2(u.a,c)<30&&P.car.speed>9){if(u.a.streife){u.a.regie=null;u.a.live=false}u.a.model.visible=false;u.a=null}
// Weg nur neu suchen, wenn er zu Ende ist oder der Spieler woanders steckt, sonst wendet der Wagen dauernd
if((u.wegT-=dt)<=0){u.wegT=1.4;if(d<22)u.pts=[];else if(!u.pts?.length||d2(u.nach,P)>30||(u.alt=(u.alt||0)+1)>6){u.alt=0;u.nach={x:P.x,z:P.z};u.pts=(W.route(c,P)?.pts||[]).slice(1);while(u.pts.length>1&&hyp(u.pts[1][0]-c.x,u.pts[1][1]-c.z)<hyp(u.pts[1][0]-u.pts[0][0],u.pts[1][1]-u.pts[0][1]))u.pts.shift()}}
while(u.pts?.length&&hyp(u.pts[0][0]-c.x,u.pts[0][1]-c.z)<8)u.pts.shift();if(u.pts?.length&&d>16)ziel={x:u.pts[0][0],z:u.pts[0][1]}
let w=wrap(Math.atan2(ziel.x-c.x,c.z-ziel.z)-c.angle),vz=d<halt?0:clamp(13+Math.abs(P.car?.speed||0)*.42,13,28)*(1-Math.min(.72,Math.abs(w)*.7));if(u.a)vz=0
let ux=sin(c.angle),uz=-cos(c.angle);for(let o of traffic)if(o!==c&&o!==P.car&&o.live){let x=o.x-c.x,z=o.z-c.z,f=x*ux+z*uz,s=x*-uz+z*ux;if(f>0&&f<11&&Math.abs(s)<2.3){w+=(s>0?-.45:.45);vz*=.75;if(f<5&&Math.abs(s)<1.9){vz=Math.min(vz,(o.speed||0)*.8);u.blockT=(u.blockT||0)+dt;if(u.blockT>3&&!o.stolen){o.live=false;u.blockT=0}}}}
for(let b of peds)if(b.live&&!b.ko&&!b.regie){let x=b.x-c.x,z=b.z-c.z,f=x*ux+z*uz;if(f>0&&f<9&&Math.abs(x*-uz+z*ux)<1.6){b.flee=1.2;vz*=.5}}
c.speed+=clamp(vz-c.speed,-17*dt,8.5*dt);c.angle+=clamp(w,-2.3*dt,2.3*dt)*Math.min(1,c.speed/4);let ox=c.x,oz=c.z;c.x+=sin(c.angle)*c.speed*dt;c.z-=cos(c.angle)*c.speed*dt
if(W.collide(c,1,c.y)){c.speed*=1-dt*2;u.klemm=(u.klemm||0)+dt;if(u.klemm>2.5){u.klemm=0;let q=W.safe(c.x,c.z,1);if(q&&d2(q,c)<40&&d2(q,P)>18)Object.assign(c,{x:q.x,z:q.z,angle:q.angle,speed:3,y:W.ground(q.x,q.z,c.y+3)})}}else u.klemm=0
c.y??=W.ground(c.x,c.z);G.seat(c,dt);c.model.visible=d<260;c.drift=c.angle
if(P.mode==='car'&&d<9&&Math.abs(P.car.speed)<2.5)u.dran=(u.dran||0)+dt;else if(!u.a)u.dran=0}
function verfolge(dt){let j=jagd;j.t+=dt;j.mehrT-=dt
if(P.heat<=0)return ende('still');if(!j.quest&&quest()){return ende('still')}
if(P.mode==='bahn')return ende('bahn');if(P.raum){if((j.drin=(j.drin||0)+dt)>1.5)ende('drin');for(let u of j.l)if(u.a)u.a.model.visible=false;return}
for(let u of j.l){if(u.c)imWagen(u,dt);if(u.a)zuFuss(u,dt);if(jagd!==j)return}j.l=j.l.filter(u=>!u.raus)
if((pruefT-=dt)<=0){pruefT=.25;let hoch=P.y-W.height(P.x,P.z)>24;j.hoch=hoch;j.seh=!hoch&&j.l.some(u=>{let o=u.a||u.c;return o.live&&!(o.ko>0)&&d2(o,P)<65&&frei(o,P)})
if(P.car!==j.auto){if(P.car&&j.auto&&!j.seh)return ende('wechsel');j.auto=P.car;j.lack=lackVon(P.car)}else if(P.car){let l=lackVon(P.car);if(l!==j.lack)return ende('lack')}}
if(j.seh){j.gesehen=true;P.hot=Math.max(P.hot,j.quest?5:6)}else if(j.gesehen||j.t>14)P.hot-=dt
if(P.hot<=0&&(!j.quest||j.t>14))return ende(j.hoch?'oben':'weg');if(j.t>(j.quest?75:80))return ende('weg')
if((j.funkT=(j.funkT??9)-dt)<0&&j.wer==='polizei'&&!auto()){j.funkT=rnd(11,16);G.untertitel(null,TX.funk(),4)}
let dran=j.l.find(u=>u.dran>(P.mode==='car'?1.3:.45));if(dran){dran.dran=0;j.quest?losgerissen(dran):erwischt(dran)}}
/** In Aufträgen geht nichts verloren: kurz gestolpert, weiter geht es */
function losgerissen(u){jagd.fang++;for(let x of jagd.l){x.stau=4.5;x.dran=0}P.en=100;if(u.a)sagt(u.a,TX.stolpert(),2.6);G.say('Losgerissen! Jetzt weg hier!',2);if(jagd.fang>=3)ende('weg')}
// ---------- Erwischt: kleine Szene statt Strafe ----------
function zettel(n,grund){let g=pick(GRUND[grund]||GRUND.rempler);n=Math.min(n,Math.max(0,S.cash));S.cash-=n;K.zettel++;G.karte('Strafzettel Nr. '+K.zettel,g,n?'−'+n+' €':'0 €. „Zahlen Sie, wenn Sie groß sind.“',5);G.save()}
const kosten=()=>Math.min(45,15*Math.max(1,P.heat))
function erwischt(u=jagd?.l[0],zeigen=!auto()){let wer=u?.a?.streife?u.a.id:pick(Object.keys(WER)),n=kosten(),art=letzte;if(P.car)P.car.speed=0
let schluss=(t)=>{ende('still');ruhe=40;if(P.car?.polizei)raus();if(t)G.funk([{wer,t}])},zahl=()=>{zettel(n,art);schluss(TX.zahlt())};if(!zeigen){zahl();return}
let aus=pick(AUSREDEN),o=[{t:'Zettel zahlen · '+Math.min(n,Math.max(0,S.cash))+' €',f:zahl},{t:'„'+aus[0]+'“',f(){if(Math.random()<.55)schluss(aus[2]);else{zettel(10,art);schluss(aus[1])}}}]
if(S.cash>=6)o.splice(1,0,{t:'Döner ausgeben · 6 €',f(){doener(wer);schluss(TX.doener())}})
if(!jagd?.weiter&&P.mode==='foot')o.push({t:'„Guck mal, ein Pinguin!“ und weg',f(){if(!jagd)return;jagd.weiter=true;for(let x of jagd.l){x.stau=4;x.dran=0;x.puste=9}P.hot=6;P.en=100;P.heat=Math.min(5,P.heat+1);sagt(u?.a||{},'Wo?! … HE!',2.5)}})
for(let x of jagd?.l||[])if(x.a&&x.a.id!==wer)x.a.model.visible=false;{let a=leute.find(a=>a.id===wer);if(!a.regie)a.regie='szene'}G.frage(wer,pick(['So. Jetzt haben wir uns alle kurz bewegt. Fühlt sich gut an, oder?','Hab … ich … Sie. Moment. Gleich. Ich muss kurz atmen.','Sie wissen, warum ich Sie anhalte? Ich nämlich nicht mehr genau.','Guten Tag, allgemeine Laufkontrolle. Sie sind durchgefallen.']),o,x=>x.f())}
function doener(wer){S.cash-=6;K.doener++;K.gut=Math.min(2,(K.gut||0)+1);G.geraeusch('kasse');G.save()}
function raus(){let c=P.car,o={x:c.x-cos(c.angle)*1.9,z:c.z-sin(c.angle)*1.9};W.collide(o,.35,c.y);G.land({x:o.x,z:o.z,y:W.ground(o.x,o.z,c.y+1),angle:c.angle});c.stolen=false;heim(c)}
// ---------- Reden ----------
let rede=null
function gespraech(a){rede=a;let w=S.welt,l=()=>{let t=Math.random()<.35?w.wetter==='regen'?TX.regen:w.wetter==='schnee'?TX.schnee:w.zeit==='nacht'?TX.nacht:null:null;return (t||TX.reden)()},e=[{t:'„Alles ruhig?“',farbe:'#7f9fe8',tu:()=>G.funk([{wer:a.id,t:l()}])}]
if(S.cash>=6)e.push({t:'Döner ausgeben · 6 €',farbe:'#ffdc39',info:'Die nächste Kleinigkeit wird übersehen',tu(){doener(a.id);G.funk([{wer:a.id,t:TX.doener()}])}})
e.push({t:'„Ich möchte was gestehen.“',farbe:'#c79bff',tu:()=>G.funk(pick([[{wer:'lakuee',t:'Ich hab 2009 ein Buch aus der Stadtbücherei nicht zurückgegeben.'},{wer:a.id,t:'Das waren SIE?! Da war eine Warteliste!'}],[{wer:'lakuee',t:'Ich bin einmal schwarz Schwebebahn gefahren.'},{wer:a.id,t:'Und?'},{wer:'lakuee',t:'War schön.'},{wer:a.id,t:'Ja, ne?'}],[{wer:'lakuee',t:'Ich hab bei Rot die Straße überquert. Nachts. Es kam keiner.'},{wer:a.id,t:'Ich weiß. Ich stand gegenüber. Ich hab auf Grün gewartet. Elf Minuten.'}]]))})
G.leben.zeigeListe({titel:name(a.id),text:'„Ja bitte?“',fest:true,e});a.regie='rede'}
// ---------- Haken ----------
function tick(dt){ruhe-=dt;for(let k in merk){merk[k].t-=dt;merk[k].s=(merk[k].s||0)-dt}
for(let a of leute){a.flee=0;if(a.live&&d2(a,P)>160&&!a.regie)a.live=false;if(a.regie==='polizei'&&!jagd||a.regie==='szene'&&!G.movie){a.regie=null;let q=a.live&&nahe(a);if(q)Object.assign(a,q);else a.live=false}}
if(rede){let a=rede;if(!G.leben.liste||d2(a,P)>5||G.movie||jagd){if(G.leben.liste?.fest&&d2(a,P)>5)G.handy?.zu();a.regie=null;a.plausch=2.5;a.geste='reden';rede=null}else{a.angle=Math.atan2(P.x-a.x,a.z-P.z);G.poseAt(a,dt,0,a.y,'reden')}}
if(P.heat>0&&!jagd&&!G.movie){if(K.aus&&!quest())P.heat=0;else if(!P.raum&&P.mode!=='bahn')los(P.heat,null,{quest:quest()})}
if(jagd)verfolge(dt)
let c=P.mode==='car'?P.car:null;if(c&&!jagd&&!quest()&&!P.raum){let v=Math.abs(c.speed);if((rasT-=dt)<=0){rasT=.5;if(v>25&&!c.polizei&&zeuge(P))melde('rasen',P)}
if(c.polizei&&!c.meins){c.meins=true;G.untertitel(null,'Im Handschuhfach: ein halber Döner und ein Zettel „Bitte volltanken“.',4)}}
if(!jagd&&!quest()&&!K.aus&&!auto()&&P.mode==='foot'&&!P.raum&&(hallo-=dt)<0){hallo=5;let a=leute.find(a=>a.live&&!a.ko&&!a.regie&&d2(a,P)<6);if(a){hallo=45;sagt(a,TX.tach(),2.4)}}
sirene(dt)}
function sirene(dt){let an=jagd&&jagd.wer==='polizei';for(let c of wagen){let l=c.live&&(an&&c.jagt||c===P.car),t=(G.time*4|0)%4;c.balken.forEach((b,i)=>{let m=l&&(t>>1)===i&&t%2===0?blau:dunkelblau;if(b.material!==m)b.material=m})}
if((sireneT-=dt)<=0){sireneT=.52;let d=Math.min(1e9,...wagen.filter(c=>c.live&&(an&&c.jagt||c===P.car)).map(c=>c===P.car?25:d2(c,P)));if(d<170&&!P.raum){sireneN++;G.tone(sireneN%2?440:586,.5,.022*(1-d/180),'triangle',0,1)}}}
function zuerst(){if(P.mode!=='foot'||P.raum||jagd||quest()||G.leben?.liste)return false;let a=leute.filter(a=>a.live&&!a.ko&&!a.regie&&d2(a,P)<2&&Math.abs(a.y-P.y)<2)[0];if(!a)return false;G.act('Reden · '+name(a.id));if(G.tap.KeyE){G.tap.KeyE=0;gespraech(a)}return true}
function anzeige(){if(!jagd)return '';if(jagd.wer!=='polizei')return '<b class="pol zivil">'+(jagd.seh?'Hinter dir!':'Außer Sicht · '+Math.max(1,Math.ceil(P.hot)))+'</b>';return '<b class="pol">'+(jagd.seh?['Streife will reden','Streife rennt','Streife hat Puls','Streife ist beleidigt','Streife erzählt es ihrer Mutter'][P.heat-1]:'Außer Sicht · '+Math.max(1,Math.ceil(P.hot)))+'</b>'}
{let s=document.createElement('style');s.textContent='#sterne .pol{font:19px/26px Bar,Arial;letter-spacing:.3px;color:#fff;background:#17489ce6;border-left:5px solid #6fa0ff;padding:3px 10px;font-weight:400;animation:pol .8s steps(2) infinite}#sterne .zivil{background:#40203ce6;border-color:#e0a040;animation:none}@keyframes pol{50%{border-color:#17489c}}';document.head.append(s)}
function menue(el){let d=document.createElement('div'),b=document.createElement('button'),p=document.createElement('p'),t=()=>{b.textContent='Polizei: '+(K.aus?'aus':'locker');p.textContent=(K.aus?'Die Streifen fahren herum und gucken weg.':'Reagiert nur, wenn sie etwas sieht. Außer Sicht bleiben, Schwebebahn, Haus oder neuer Lack hilft.')+' · '+K.zettel+' Strafzettel · '+K.weg+'-mal abgehängt · '+K.doener+' Döner'};d.className='knopf';b.onclick=()=>{K.aus=!K.aus;if(K.aus&&jagd&&!jagd.quest)ende('still');G.save();t()};t();d.append(b);el.append(d,p)}
{let o=G.ORTE.polizei;(G.marken??=[]).push({id:'wache',art:'polizei',x:o[1],z:o[2],name:o[0]})}
G.polizei={melde,stufe:()=>P.heat,aktiv:()=>!!jagd,frei:(g='still')=>ende(g),umlackiert:()=>jagd&&ende('lack'),anzeige,erwischt,wagen,leute,zeuge,K,get jagd(){return jagd},
/** Fluchtschritt im Auftrag: n = 1 bis 5, wer = polizei, werkschutz oder kralle. Fertig, sobald aktiv() falsch ist. */
flucht(n=2,wer='polizei'){los(n,null,{quest:true,wer});return true}}
return {tick,zuerst,menue,radar:()=>[...(jagd?jagd.l.map(u=>u.a||u.c):[...leute,...wagen.filter(c=>c.live&&!c.stolen)].filter(a=>a.live&&d2(a,P)<90))].map(o=>({x:o.x,z:o.z,farbe:jagd&&jagd.wer!=='polizei'?'#ff4965':'#6fa0ff',s:jagd?8:5}))}}
