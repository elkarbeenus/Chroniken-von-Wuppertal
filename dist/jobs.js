// Arbeit und Zufall auf der Straße: Taxi, Wagen zur Werkstatt, Blitzerfotos, Begegnungen, Radiosender. Wird von funk.js geladen, G = globalThis.WESTEND
// Spielstand: S.strasse = {geld,zahl:{typ:Anzahl},taxi:{n,sterne},blitz:{id:{kmh,arten:[]}},funk,treffen}. Bilder liegen getrennt in KEY-blitzer.
import {T,scene,group,box,oval,cyl,flat,bake,texture} from './world.js'
import {radio,TRACKS} from './klang.js'
import {GAESTE,HEBAMME,ANHALTER,MACKEN,SCHLEPP,BLITZER,FOTOART,KNIPS,SENDER} from './jobs_texte.js'
import * as ROH from './orte_auto.js'
const {sin,cos,hypot:hyp,PI,min,max,abs,random}=Math,TAU=2*PI,clamp=(n,a,b)=>max(a,min(b,n)),wrap=a=>Math.atan2(sin(a),cos(a)),d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),pick=a=>a[random()*a.length|0],rnd=(a,b)=>a+random()*(b-a)
export default G=>{
const {P,S,W,tap,peds,traffic,renner,getaway,ORTE,say,act,tone,burst,geraeusch}=G
const D=S.strasse=Object.assign({geld:0,zahl:{},taxi:{n:0,sterne:0},blitz:{},funk:true,treffen:true},S.strasse)
const test=()=>api.test,auto=()=>!!globalThis.WESTEND_AUTO&&!test()
const imRennen=()=>!!G.fahrspass?.weg?.(),frei=()=>!G.Q?.aktiv&&!G.movie&&!G.credits&&!G.spielt&&!P.raum&&!G.job&&!auto()&&!imRennen()
const el=(t,c,x)=>{let e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},eur=n=>Math.round(n).toLocaleString('de-DE')+' €'
const E=t=>{act(t);if(tap.KeyE){tap.KeyE=0;return true}return false}
let J=null,Z=0 // laufender Job, eigene Uhr

// ---------- Anzeige ----------
document.head.append(Object.assign(el('style'),{textContent:`
#jb-tafel{top:var(--p);left:50%;transform:translateX(-50%);min-width:300px;max-width:42vw;background:#111726d8;border-bottom:3px solid var(--jf,#ffdc39);padding:8px 20px 9px;text-align:center;font:17px/1.25 Bar}#jb-tafel b{display:block;font:23px/1.1 Fat;color:var(--jf,#ffdc39)}#jb-tafel i{display:block;height:7px;background:#0009;margin-top:7px}#jb-tafel i u{display:block;height:100%;background:var(--jf,#ffdc39)}#jb-tafel small{font-size:14px;letter-spacing:0;color:#d5d9e4}
#jb-ziel{transform:translate(-50%,-100%);background:#111320d8;border-bottom:3px solid #ffdc39;border-radius:4px;padding:3px 9px;font-size:15px;white-space:nowrap}
#jb-funk{right:var(--p);bottom:calc(var(--p) + 262px);width:min(330px,30vw);text-align:right;font:15px/1.35 Arial;opacity:0;transition:opacity .4s}#jb-funk.an{opacity:1}#jb-funk b{display:block;font:17px Bar}
#jb-blitz{inset:0;background:#fff;opacity:0}
#jb-foto{right:var(--p);top:19%;width:246px;background:#f3f1e8;color:#16171d;padding:9px 9px 11px;transform:rotate(2.5deg);text-shadow:none;box-shadow:0 8px 30px #000a;font:14px/1.3 Arial;transition:opacity .3s}#jb-foto canvas{display:block;width:100%;margin-bottom:6px}#jb-foto b{color:#16171d;font:19px/1.15 Bar;display:block}
.jb-liste>p{font:14px/1.45 Arial;color:#d5d9e4;margin:6px 2px 10px}.jb-liste button{display:grid;grid-template-columns:1fr auto;gap:1px 10px;width:100%;margin:5px 0;padding:9px 12px;text-align:left;font-size:17px;text-shadow:none}.jb-liste button small{grid-column:1/3;font:13px/1.3 Arial;color:#aeb6c8;letter-spacing:0}.jb-liste button:hover small,.jb-liste button:focus-visible small{color:#111726}.jb-liste button em{font-style:normal;color:var(--y)}.jb-liste button:hover em,.jb-liste button:focus-visible em{color:#111726}.jb-liste button:disabled{opacity:.5}
.jb-album{display:grid;grid-template-columns:1fr 1fr;gap:8px}.jb-album div{background:#f3f1e8;color:#16171d;padding:5px;font:12px/1.25 Arial}.jb-album div.leer{background:#ffffff14;color:#9aa1b5}.jb-album img{width:100%;display:block;margin-bottom:3px}.jb-album b{color:inherit;display:block;font:13px Bar}
@media(max-width:900px),(max-height:620px){#jb-tafel{min-width:220px;font-size:13px;padding:6px 12px}#jb-tafel b{font-size:17px}#jb-foto{width:170px;font-size:11px}#jb-foto b{font-size:14px}#jb-funk{font-size:12px;bottom:calc(var(--p) + 190px)}}`}))
const H={};for(let k of ['blitz','tafel','ziel','funk','foto']){let e=el('div');e.id='jb-'+k;document.getElementById('hud').append(e);H[k]=e}
H.tafel.hidden=H.ziel.hidden=H.foto.hidden=true
const setze=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}}
const sprich=(wer,t,s)=>G.untertitel(null,(wer?wer+': ':'')+'„'+t+'“',s||2.4+t.length*.05)

// ---------- Orte ----------
const plaetze={}
/** Hängt diese Straße am Straßennetz? (Busbahnhöfe und Höfe sind Inseln) */
const netz=new Map(),amNetz=s=>{if(!s?.r)return false;let n=netz.get(s.r);if(n===undefined){let o=ORTE.altermarkt,z=W.safe(o[1],o[2],1);netz.set(s.r,n=!!W.route(s,z,null))}return n}
/** Fahrweg; steht a auf einer Insel, dann vom nächsten Punkt am Netz aus */
function route(a,b){let r=W.route(a,b);if(r)return r;for(let i=1;i<40;i++){let w=i*2.4,q=12+i*6,s=W.safe(a.x+sin(w)*q,a.z+cos(w)*q,1);if(amNetz(s)&&(r=W.route(s,b)))return {pts:[[a.x,a.z],...r.pts],length:r.length+d2(a,s)}}return null}
/** Punkt auf der Fahrbahn bei einem Ort */
const strasse=id=>plaetze[id]??=(()=>{let o=ORTE[id],s=W.safe(o[1],o[2],1);for(let i=0;i<48&&!amNetz(s);i++){let w=i*2.4,q=25+i*6;s=W.safe(o[1]+sin(w)*q,o[2]+cos(w)*q,1)}return {x:s.x,z:s.z,angle:s.angle,y:W.ground(s.x,s.z,W.height(s.x,s.z)+1),r:s.r,name:o[0],id}})()
/** Punkt am Straßenrand neben s: nicht im Haus, nicht in der Wupper, nicht auf einer Fahrbahn */
function rand(s,b=1.3){for(let e of [1,-1])for(let q of [0,1.5,3]){let k=(s.r.w/2+b+q)*e;for(let v of [0,5,-5,11,-11,18,-18]){let p={x:s.x+cos(s.angle)*k+sin(s.angle)*v,z:s.z+sin(s.angle)*k-cos(s.angle)*v};if(W.houseAt(p.x,p.z)||W.riverAt(p.x,p.z,14)||(W.roadAt(p.x,p.z,1)?.d??9)<.5)continue;p.y=W.ground(p.x,p.z,s.y+1);if(abs(p.y-s.y)>2)continue;let c={x:p.x,z:p.z};if(W.collide(c,.6,p.y))continue;p.angle=Math.atan2(s.x-p.x,p.z-s.z);p.s=s;if(v){let n=W.safe(p.x,p.z,1);if(n?.r&&d2(n,p)<d2(s,p)&&amNetz(n))p.s={x:n.x,z:n.z,angle:n.angle,r:n.r,y:W.ground(n.x,n.z,p.y+1)}}return p}}return null}
/** Zufälliger Straßenpunkt, mn bis mx Meter um a, mit Platz am Rand */
function irgendwo(a,mn,mx,n=30){while(n--){let w=random()*TAU,q=rnd(mn,mx),s=W.safe(a.x+sin(w)*q,a.z-cos(w)*q,1);if(!s?.r||s.r.gang||s.r.bridge||s.r.kind>3)continue;let d=d2(s,a);if(d<mn*.7||d>mx*1.3||!amNetz(s))continue;s={x:s.x,z:s.z,angle:s.angle,r:s.r};s.y=W.ground(s.x,s.z,W.height(s.x,s.z)+1);if((s.rand=rand(s)))return s}return null}
/** Wie irgendwo um den Spieler, aber ohne riesige Umwege */
function nahebei(mn,mx){let best=null,bl=1e9;for(let n=0;n<6;n++){let s=irgendwo(P,mn,mx,8);if(!s)continue;let l=route(P,s)?.length??9e3;if(l<bl){bl=l;best=s}if(l<mx*2)break}return best||irgendwo(P,60,600)}
const werkstatt=(a,mn,mx)=>{let l=(G.autoorte?.werkstaetten||ROH.WERKSTAETTEN.map(([x,z,name],id)=>({id:'w'+id,x,z,name}))).filter(w=>{let d=d2(w,a);return d>mn&&d<mx});for(let n=0;n<14&&l.length;n++){let w=pick(l),h=w.halt||W.safe(w.x,w.z,1);if(!h)continue;let z={x:h.x,z:h.z,y:W.ground(h.x,h.z,W.height(h.x,h.z)+1),name:w.name},r=route(a,z),e=r?.pts.at(-1);if(r&&hyp(e[0]-z.x,e[1]-z.z)<16&&r.length>mn*.8&&r.length<mx*2.2)return {...z,L:r.length}}return null}

// ---------- Marke im Bild ----------
const saeuleM=flat(0xffdc39,null,{transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false}),saeule=new T.Mesh(new T.CylinderGeometry(1,1,1,24,1,true),saeuleM);saeule.visible=false;scene.add(saeule)
const v3=new T.Vector3()
let naviP=null,naviZ=null
function weg(){let z=J&&J.typ!=='hochzeit'&&J.phase!=='angebot'&&J.ziel;if(!z||P.mode!=='car')return null
if(naviP&&naviZ&&d2(naviZ,z)<12){let d=1e9,i0=0;naviP.forEach((p,i)=>{let n=hyp(p[0]-P.x,p[1]-P.z);if(n<d){d=n;i0=i}});if(d<45||naviP.length<3){if(i0>1)naviP=naviP.slice(i0-1);return naviP}}
naviZ={x:z.x,z:z.z};return naviP=route({x:P.x+P.vx*.6,z:P.z+P.vz*.6},z)?.pts||null}

// ---------- Leute und Autos ----------
function leih(f,x,z,y,angle){let l=peds.filter(a=>!a.regie&&(!a.live||!a.model.visible||d2(a,P)>50)),a=l.filter(f)[0]||l[0];if(!a)return null;Object.assign(a,{regie:'jobs',live:true,ko:0,down:0,flee:0,alt:0,plausch:0,geste:null,x,z,y,angle,speed:0});return a}
const gehen=[];function heim(a){if(a)gehen.push({a,t:16,w:a.angle+rnd(-.6,.6)})}
const steh=(a,dt,h)=>{a.model.visible=!P.raum&&d2(a,P)<130;a.y=W.ground(a.x,a.z,a.y+1);G.poseAt(a,dt,0,a.y,h)}
function lauf(a,z,v,dt,nah){let d=d2(a,z);if(d<=nah){steh(a,dt);return true}let w=Math.atan2(z.x-a.x,a.z-z.z);a.angle+=wrap(w-a.angle)*min(1,dt*8);a.x+=sin(w)*min(v*dt,d);a.z-=cos(w)*min(v*dt,d);a.model.visible=!P.raum;a.y=W.ground(a.x,a.z,a.y+1);G.poseAt(a,dt,v,a.y);return false}
const autos=[];function wagen(farbe){let c=autos.find(c=>c.frei&&c.farbe===farbe);if(!c){c=Object.assign(G.car(0,0,0,farbe),{farbe,leih:true});autos.push(c);renner.push(c)}return Object.assign(c,{frei:false,live:true,speed:0,y:0,fall:0,fw:null,wA:null,bump:0,luft:0,weg:0})}
function abgeben(c){if(c&&!c.frei)c.weg=20}
const zug={v:0,bump:0,sprung:null,c:null}
/** Was dem Wagen seit dem letzten Schritt passiert ist: Aufprall in m/s, Sprung, Drift, Bremsen */
function gefuehl(c,dt){if(zug.c!==c){zug.c=c;zug.v=c.speed;zug.bump=c.bump||0;zug.sprung=c.sprung;return {hart:0,satz:0,schief:0,brems:0,quer:0}}
let hart=(c.bump||0)>zug.bump+.01?max(3.5,abs(zug.v)-abs(c.speed),K.stoss):0,satz=c.sprung&&c.sprung!==zug.sprung&&c.sprung.zeit>.35?c.sprung.weite:0,brems=max(0,(abs(zug.v)-abs(c.speed))/max(dt,.001)),r={hart,satz,brems:hart?0:brems,schief:abs(c.speed)>7?abs(wrap(c.angle-(c.drift??c.angle))):0,quer:abs((c.gier||0)*c.speed)}
zug.v=c.speed;zug.bump=c.bump||0;zug.sprung=c.sprung;if(hart){if(Z-(zug.t??-9)<1.1)r.hart=0;else zug.t=Z}return r}
const K={get stoss(){return min(20,P.car?.stoss||0)}}

// ---------- Job: Anfang und Ende ----------
const NAMEN={taxi:'Taxi',ueber:'Autoüberführung',schlepp:'Abschleppdienst',hochzeit:'Hochzeitskorso',ladung:'Verlorene Ladung',hebamme:'Eilige Hebamme',anhalter:'Anhalter mit Palme'}
function ende(text,s=2.6){let j=J;if(!j)return;J=null;naviP=naviZ=null;j.a&&(j.a.model.visible=!P.raum,j.phase==='fahrt'&&P.car&&(j.a.x=P.x+cos(P.yaw)*2.2,j.a.z=P.z+sin(P.yaw)*2.2,j.a.y=P.y),heim(j.a));if(j.c){j.c.schlepp=false;j.c.live=j.c!==P.car;abgeben(j.c)}for(let c of j.autos||[])abgeben(c);for(let g of j.dinge||[])g.removeFromParent();stange.visible=false;if(text)say(text,s)}
function lohn(n,typ){S.cash+=n=Math.round(n);D.geld+=n;D.zahl[typ]=(D.zahl[typ]||0)+1;geraeusch('kasse');G.save();return n}
function starte(typ,o={}){if(!frei()&&!test())return say('Geht gerade nicht. Erst das andere zu Ende bringen.',2.2),false;if(J)ende();if(P.mode==='air'||P.mode==='bahn')return say('Erst mal auf die Straße.',2),false
let ok={taxi,ueber,schlepp,hochzeit,ladung,hebamme:()=>angebotGast('hebamme'),anhalter:()=>angebotGast('anhalter')}[typ]?.(o);if(!ok){J=null;say('Heute ist nichts los hier. Versuch es ein paar Straßen weiter.',2.6);return false}zug.c=null;return true}

// ---------- Taxi ----------
let letzter=[]
function neuerGast(){let l=GAESTE.filter(g=>!letzter.includes(g.id)),g=pick(l),s=nahebei(130,380);if(!s)return false;letzter=[...letzter.slice(-4),g.id];let a=leih(a=>!a.hund&&!!a.oma===!!g.oma,s.rand.x,s.rand.z,s.rand.y,s.rand.angle);if(!a)return false;Object.assign(J,{phase:'hin',g,a,ziel:{x:s.rand.s.x,z:s.rand.s.z,y:s.rand.s.y,name:g.name},z:78,t:0,rede:[...g.rede].sort(()=>random()-.5),frag:0,sprech:0,weg0:0});return true}
function taxi(){if(P.mode==='foot'){G.rufAuto(true);if(d2(getaway,P)>260)return false}J={typ:'taxi',schicht:0};if(!neuerGast())return false;G.karte('Taxi','Schicht beginnt!',J.g.name+' wartet in '+Math.round(d2(P,J.ziel))+' m',3);return true}
/** Wohin will der Gast? */
function fahrziel(a,mn,mx,id){let l=(id?[id]:Object.keys(ORTE).filter(k=>{let d=hyp(ORTE[k][1]-a.x,ORTE[k][2]-a.z);return d>mn&&d<mx})).sort(()=>random()-.5);for(let k of l.slice(0,6)){let s=strasse(k),r=route(a,s);if(r&&r.length>mn*.8&&r.length<mx*2.5)return {x:s.x,z:s.z,y:s.y,name:ORTE[k][0],L:r.length}}let s=irgendwo(a,mn,mx),r=s&&route(a,s);return r?{x:s.x,z:s.z,y:s.y,name:s.r.name||'Um die Ecke',L:r.length}:null}
function einladen(){let g=J.g,z=fahrziel(P,J.typ==='taxi'?600:450,J.typ==='taxi'?2600:3600,J.fest);if(!z)return ende('Der Gast hat sich umentschieden. Er läuft.');J.phase='fahrt';J.ziel=z;J.a.model.visible=false;J.t=0;J.sprech=7;J.frag=0;naviP=null;geraeusch('tuer');if(g.art==='eilig'){J.uhr=z.L/(J.typ==='hebamme'?12.5:12)+16}sprich(g.name,g.ein,4.5);J.fahr0=z.L}
const WUNSCH={sanft:'mag es ruhig',eilig:'hat es eilig',wild:'will was erleben',leise:'bitte leise und glatt',normal:'will heil ankommen'}
function taxiTick(dt){let c=P.car,g=J.g,a=J.a
if(J.phase==='hin'){J.t+=dt;if(a.ko)return ende('Der Fahrgast liegt. So wird das nichts mit dem Trinkgeld.',3);steh(a,dt,d2(a,P)<60?'jubeln':null);a.angle+=wrap(Math.atan2(P.x-a.x,a.z-P.z)-a.angle)*min(1,dt*3)
if(c&&d2(a,P)<16&&abs(c.speed)<1.6){J.phase='rein';J.t=0}else if(J.t>240)return ende('Der Gast ist zu Fuß los. War schneller.');return}
if(J.phase==='rein'){J.t+=dt;if(!c||abs(c.speed)>4){J.phase='hin';J.t=0;return}if(lauf(a,P,3.4,dt,2.3)||J.t>4)einladen();return}
if(J.phase!=='fahrt')return
if(!c){J.raus=(J.raus||0)+dt;if(J.raus>1&&J.raus-dt<=1)sprich(g.name,'Und ich? Hallo? Ich sitz hier noch!',3);if(J.raus>25)ende(g.name+' ist ausgestiegen und nimmt den Bus.');return}J.raus=0
let f=gefuehl(c,dt),v=abs(c.speed),art=g.art,z=0,sag=null
if(f.hart){z-=clamp(f.hart*1.5,5,22)*(art==='wild'?.35:1);sag=art==='wild'?'Autsch! Noch mal!':pick(['Aua! Da war was!','War das ein Haus?','Das war kein Schlagloch. Das war ein Auto!'])}
if(f.satz){let q=art==='wild'?16:art==='leise'||art==='sanft'?-18:-6;z+=q;sag=q>0?'WIR FLIEGEN! Hahaha!':'Waren das alle vier Räder?!'}
if(art==='sanft'){if(v>17)z-=3.2*dt;else if(v>4)z+=.9*dt;if(f.schief>.2)z-=9*dt;if(f.brems>17)z-=5*dt}
else if(art==='eilig'){if(v>15)z+=1.3*dt;else if(v<6)z-=1.5*dt}
else if(art==='wild'){if(f.schief>.25)z+=9*dt;else if(v>24)z+=1.5*dt;else z-=.75*dt}
else if(art==='leise'){if(f.schief>.2)z-=8*dt;if(f.brems>17)z-=5*dt;if(v>4&&v<22)z+=.8*dt}
else{if(f.schief>.35)z-=4*dt;if(v>6)z+=.5*dt}
J.z=clamp(J.z+z,0,100);J.t+=dt
if(J.uhr!==undefined&&(J.uhr-=dt)<=0&&!J.spaet){J.spaet=true;J.z=min(J.z,35);sag='Zu spät! Ach, fahren Sie trotzdem. Jetzt ist es auch egal.'}
if(sag&&Z-(J.sagT||-9)>4){J.sagT=Z;J.sprech=max(J.sprech,5);sprich(g.name,sag,2.6)}
if(J.frag>0&&(J.frag-=dt)<=0){J.frag=-1;sprich(g.name,g.nein,4);J.sprech=9}
else if(!(J.frag>0)&&(J.sprech-=dt)<=0){let d=d2(P,J.ziel);if(!J.gefragt&&g.frage&&J.t>14&&d>150){J.gefragt=true;J.frag=6.5;sprich(g.name,g.frage,6.4)}else if(J.rede.length&&d>60)sprich(g.name,J.rede.shift());J.sprech=rnd(10,14)}
if(d2(P,J.ziel)<15&&v<1.6)absetzen()}
function absetzen(){let g=J.g,stern=clamp(Math.round(J.z/20),1,5),a=J.a,typ=J.typ,basis=typ==='taxi'?clamp(80+J.fahr0*.085,150,380):typ==='hebamme'?170:60,tip=basis*max(0,J.z-50)/50*.55;if(J.spaet)tip=0;let n=lohn(Math.round((basis+tip)/5)*5,typ);sprich(g.name,stern>=3?g.gut:g.schlecht,5.5)
a.x=P.x+cos(P.yaw)*2.2;a.z=P.z+sin(P.yaw)*2.2;a.y=P.y;a.angle=P.yaw+PI/2;W.collide(a,.35,P.y);a.model.visible=true;geraeusch('tuer');J.a=null;heim(a);P.hp=min(100,P.hp+15)
if(typ==='taxi'){D.taxi.n++;D.taxi.sterne+=stern;J.schicht+=n;J.uhr=J.spaet=J.gefragt=undefined;let sum=J.schicht;G.karte('★'.repeat(stern)+'☆'.repeat(5-stern),'+'+eur(n),'Trinkgeld '+eur(tip)+' · Schicht '+eur(sum),3.4);J.phase='pause';J.t=0;J.ziel=null;J.letzt={stern,n,tip}}
else{G.karte(NAMEN[typ],'+'+eur(n),'★'.repeat(stern),3.4);api.letzt={typ,n,stern};ende()}}
const pauseTick=dt=>{J.t+=dt;if(J.t>5&&!neuerGast()&&J.t>14)ende('Feierabend. Schicht: '+eur(J.schicht))}

// ---------- Autoüberführung: Kundenwagen mit Macke heil zur Werkstatt ----------
function ueber(o){let s=nahebei(60,220),m=MACKEN.find(m=>m.id===o.macke)||pick(MACKEN.filter(m=>m.id!==D.macke));if(!s)return false;let z=werkstatt(s,500,2600)||werkstatt(s,300,6000);if(!z)return false;D.macke=m.id;let c=wagen({bremse:0x35546b,zieht:0x1b1c20,suppe:0xd3202c,hupe:0xf0e8d8}[m.id]),k=max(0,s.r.w/2-1.3);Object.assign(c,{x:s.x+cos(s.angle)*k,z:s.z+sin(s.angle)*k,angle:s.angle});let q={x:c.x,z:c.z};if(W.collide(q,1.1,s.y)){c.x=s.x;c.z=s.z}c.y=s.y;G.seat(c,1);c.model.visible=true
J={typ:'ueber',phase:'hin',c,m,ziel:{x:c.x,z:c.z,y:c.y,name:m.auto},werk:z,z:100,t:0,hup:4};G.karte('Autoüberführung',m.auto,'„'+m.text+'“ Ziel: '+z.name,5);return true}
const WERKFW={kraft:12,vmax:42,grip:1,brems:1,turbo:.9,lenk:1,feder:.8}
function ueberTick(dt){let c=J.c;if(J.phase==='hin'){if(P.car===c){J.phase='fahrt';J.ziel=J.werk;naviP=null;c.fw={...WERKFW,...(J.m.id==='bremse'?{brems:.36}:{})};zug.c=null;say(J.m.name+'! '+J.m.text,4)}else if(d2(c,P)<200)G.seat(c,dt);c.model.visible=d2(c,P)<260;return}
if(P.car!==c){J.raus=(J.raus||0)+dt;G.seat(c,dt);c.model.visible=d2(c,P)<260;J.ziel={x:c.x,z:c.z,y:c.y,name:'Kundenwagen'};if(d2(c,P)>300||J.raus>90)ende('Der Kundenwagen steht noch da. Der Kunde ist nicht begeistert.');return}
if(J.raus){J.raus=0;J.ziel=J.werk}
let f=gefuehl(c,dt),v=abs(c.speed);J.t+=dt;if(c.fw?.vmax!==WERKFW.vmax)c.fw={...WERKFW,...(J.m.id==='bremse'?{brems:.36}:{})}
if(f.hart){J.z-=clamp(f.hart,3,14);J.stoesse=(J.stoesse||0)+1}if(f.satz)J.z-=6
if(J.m.id==='zieht'&&!(c.luft>0))c.gier=(c.gier||0)+sin(J.t*.55)*(1-Math.exp(-14*dt))*.13*clamp(v/14,0,1)
if(J.m.id==='suppe'){let s=max(0,f.quer-8)+max(0,f.brems-18)*.3;if(s>0){J.z=max(min(J.z,8),J.z-min(6,s)*dt*.7);J.schwapp=(J.schwapp||0)+min(6,s)*dt*.7;if(Z-(J.sagT||-9)>5){J.sagT=Z;burst(.25,.06,700);say(pick(['Schwapp!','Das war ein Teller. Mindestens.','Es riecht nach Majoran.']),1.6)}}}
if(J.m.id==='hupe'&&(J.hup-=dt)<=0){J.hup=rnd(4,10);hupe();for(let b of peds)if(b.live&&!b.ko&&!b.regie&&d2(b,P)<14)b.flee=max(b.flee,2)}
if(J.z<=0){let n=J.m.id==='suppe'?'Die Suppe ist jetzt überall. Der Metzger weint.':'Totalschaden. Die Werkstatt schickt einen Besen.';burst(.6,.2,500);return ende(n,4)}
if(d2(P,J.ziel)<24&&v<1.6)abliefern(J.m.gut)}
const hupe=()=>{tone(392,.34,.05,'sawtooth',0,1);tone(494,.34,.04,'sawtooth',0,1)}
function abliefern(gut){let j=J,q=clamp(j.z,0,100),n=lohn(Math.round((clamp(150+j.werk.L*.1,200,430)*(j.typ==='schlepp'?1.1:1)*(.3+.7*q/100)+(q>=95?60:0))/5)*5,j.typ);G.karte(j.werk.name,'+'+eur(n),'Zustand '+Math.round(q)+' % · '+(q>=60?gut:'„Das war vorher aber noch EIN Auto, oder?“'),5);api.letzt={typ:j.typ,n,q}
let c=j.c,drin=P.car===c;if(drin){let o={x:P.x-cos(c.angle)*2,z:P.z-sin(c.angle)*2};W.collide(o,.35,P.y);G.land({x:o.x,z:o.z,y:W.ground(o.x,o.z,P.y+1),angle:c.angle})}ende();if(drin){let g=getaway;if(d2(g,P)>70)G.rufAuto(true)}}

// ---------- Abschleppdienst: Stange hinten dran ----------
const stange=group(scene);{let m=box(stange,0xffb02a,0,0,0,.09,.09,1);m.castShadow=false}stange.visible=false
function schlepp(){if(P.mode==='foot'){G.rufAuto(true);if(d2(getaway,P)>260)return false}let s=nahebei(120,420),m=pick(SCHLEPP);if(!s)return false;let z=werkstatt(s,500,2600)||werkstatt(s,300,6000);if(!z)return false;let c=wagen(pick([0x8a3f4a,0x2f6fc4,0x7d8791,0x3f8f4a])),k=max(0,s.r.w/2-1.3);Object.assign(c,{x:s.x+cos(s.angle)*k,z:s.z+sin(s.angle)*k,angle:s.angle});let q={x:c.x,z:c.z};if(W.collide(q,1.1,s.y)){c.x=s.x;c.z=s.z}c.y=s.y;G.seat(c,1);c.model.visible=true
J={typ:'schlepp',phase:'hin',c,m,ziel:{x:c.x,z:c.z,y:c.y,name:m.auto},werk:z,z:100,t:0};G.karte('Abschleppdienst',m.auto,m.text+' Ziel: '+z.name,5);return true}
function dranhaengen(){let c=J.c,a=P.car;J.phase='fahrt';J.ziel=J.werk;naviP=null;J.zug=a;c.live=false;c.schlepp=true;G.blende(.3);c.angle=a.angle;c.x=a.x-sin(a.angle)*6.3;c.z=a.z+cos(a.angle)*6.3;c.y=a.y;J.alt={x:a.x,z:a.z};geraeusch('schalter');zug.c=null;say('Hängt dran. Weite Bögen fahren, hinten kommt noch was!',3.4)}
function schleppTick(dt){let c=J.c,a=P.car;c.model.visible=d2(c,P)<260&&!P.raum
if(J.phase==='hin'){if(d2(c,P)<200)G.seat(c,dt);return}
if(!a){stange.visible=false;G.seat(c,dt);J.raus=(J.raus||0)+dt;if(J.raus>90||d2(c,P)>300)ende('Der Wagen steht noch da, die Stange auch. Du nicht.');return}J.raus=0
if(a!==J.zug){if(abs(a.speed)<2&&d2(a,c)<8)dranhaengen();else{J.ziel={x:c.x,z:c.z,y:c.y,name:'Abschleppwagen'};G.seat(c,dt);stange.visible=false}return}J.ziel=J.werk
if(d2(a,J.alt)>12)dranhaengen();J.alt={x:a.x,z:a.z}
// Hinterachse läuft der Kupplung nach (Schleppkurve)
let ux=sin(a.angle),uz=-cos(a.angle),hx=a.x-ux*2.3,hz=a.z-uz*2.3,rx=c.x-sin(c.angle)*1.3,rz=c.z+cos(c.angle)*1.3,w=Math.atan2(hx-rx,rz-hz),k=wrap(w-a.angle);if(abs(k)>1.15){w=a.angle+Math.sign(k)*1.15;if(a.speed<0)a.speed*=1-min(1,dt*6)}
c.angle=w;let x=hx-sin(w)*4,z=hz+cos(w)*4,q={x,z},y0=c.y;W.collide(q,.95,c.y);let weg=hyp(q.x-x,q.z-z),v=abs(a.speed)
if(weg>.12&&v>3){J.kratz=(J.kratz||0)-dt;if(J.kratz<=0){J.kratz=.6;J.z-=clamp(v*.8,2,12);burst(.16,.12,1100);G.P.shake=.12;if(Z-(J.sagT||-9)>4){J.sagT=Z;say(pick(['Hinten angeeckt!','Das war der andere Wagen.','Die Hauswand ist jetzt auch Kunde.']),1.6)}}a.speed*=1-min(.5,dt*2.5)}
c.x=q.x;c.z=q.z;if(abs(W.ground(c.x,c.z,y0+1.5)-a.y)>4)c.y=a.y;G.seat(c,dt);a.speed*=1-dt*.05
let fx=c.x+sin(w)*2.1,fz=c.z-cos(w)*2.1,l=hyp(hx-fx,hz-fz);stange.visible=true;stange.position.set((hx+fx)/2,(a.y+c.y)/2+.48,(hz+fz)/2);stange.rotation.set(Math.atan2(c.y-a.y,l||1),-Math.atan2(hx-fx,fz-hz),0,'YXZ');stange.scale.z=max(.4,l)
let f=gefuehl(a,dt);if(f.hart)J.z-=clamp(f.hart*.9,3,16);if(f.satz)J.z-=8;J.t+=dt
if(J.z<=0){burst(.6,.2,500);return ende('Du ziehst nur noch die Stange. Der Rest liegt auf der Straße.',4)}
if(d2(P,J.ziel)<24&&v<1.6)abliefern(J.m.gut)}

// ---------- Begegnungen ----------
function angebotGast(typ){let g=typ==='hebamme'?HEBAMME:ANHALTER,s=vorn(70,190)||irgendwo(P,60,170);if(!s?.rand)return false;let fest=typ==='hebamme'?'klinik':undefined;let a=leih(a=>!a.hund&&!a.oma,s.rand.x,s.rand.z,s.rand.y,s.rand.angle);if(!a)return false;J={typ,phase:'angebot',g,a,fest,z:80,t:0,rede:[...g.rede],sprech:0,ziel:{x:s.rand.s.x,z:s.rand.s.z,y:s.rand.s.y,name:typ==='hebamme'?'Winkt wie wild':'Daumen raus'}};return true}
/** Straßenpunkt in Fahrtrichtung */
function vorn(a,b){for(let n=0;n<14;n++){let q=rnd(a,b),w=(P.car?.angle??P.yaw)+rnd(-.5,.5),s=W.safe(P.x+sin(w)*q,P.z-cos(w)*q,1);if(!s?.r||s.r.gang||s.r.bridge)continue;s={x:s.x,z:s.z,angle:s.angle,r:s.r,y:W.ground(s.x,s.z,W.height(s.x,s.z)+1)};let d=d2(s,P);if(d<a*.7||d>b*1.3||!amNetz(s)||(route(P,s)?.length??0)>b*2.2)continue;if((s.rand=rand(s)))return s}return null}
function gastAngebot(dt){J.t+=dt;let a=J.a;if(a.ko)return ende();steh(a,dt,'jubeln');a.angle+=wrap(Math.atan2(P.x-a.x,a.z-P.z)-a.angle)*min(1,dt*3);if(!J.ruf&&d2(a,P)<55){J.ruf=true;sprich(null,J.typ==='hebamme'?'HALT! Bitte! Es ist ein Notfall! Ein kleiner! Dreitausend Gramm!':'Nehmt ihr auch Pflanzen mit?',4)}if(J.t>75||d2(a,P)>260)ende()}
/** Glatter Fahrweg, alle 3 m ein Punkt */
function strecke(a,b){let r=route(a,b);if(!r||r.length<120)return null;let l=r.pts;for(let i=1;i<l.length-1;i++)if(hyp(l[i-1][0]-l[i+1][0],l[i-1][1]-l[i+1][1])<1.5){l=[...l.slice(0,i),...l.slice(i+2)];i=max(0,i-2)}
let q=[{x:l[0][0],z:l[0][1]}],rest=3;for(let i=1;i<l.length;i++){let [ax,az]=l[i-1],[bx,bz]=l[i],d=hyp(bx-ax,bz-az),s=rest;while(s<=d){q.push({x:ax+(bx-ax)*s/d,z:az+(bz-az)*s/d});s+=3}rest=s-d}
for(let n=0;n<3;n++)q=q.map((a,i)=>{let b=q[i-1],c=q[i+1];return b&&c?{x:(b.x+a.x*2+c.x)/4,z:(b.z+a.z*2+c.z)/4}:a})
q.forEach((a,i)=>{let b=q[max(0,i-1)],c=q[min(q.length-1,i+1)],n=hyp(c.x-b.x,c.z-b.z)||1;a.ux=(c.x-b.x)/n;a.uz=(c.z-b.z)/n});return q}
const lage=(q,s,o)=>{let i=clamp(s/3,0,q.length-1.001),n=i|0,t=i-n,a=q[n],b=q[n+1];return {x:a.x+(b.x-a.x)*t-a.uz*o,z:a.z+(b.z-a.z)*t+a.ux*o,w:Math.atan2(a.ux,-a.uz)}}
const schleife=g=>{for(let q of [-1,1]){let b=box(g,0xf6e8ee,q*.42,1.02,-1.5,.9,.03,.1);b.rotation.y=q*.55;oval(g,0xff9fb8,q*.3,1.12,-1.95,.2,.12,.2)}oval(g,0xffffff,0,1.14,-1.75,.28,.16,.28)}
function hochzeit(){let s=vorn(50,130)||irgendwo(P,50,130),w=null;for(let n=0;n<6&&s&&!w;n++){let z=irgendwo(s,500,1100);w=z&&strecke(s,z);if(w&&w.length*3<450)w=null}if(!w)return false
J={typ:'hochzeit',phase:'angebot',t:0,w,s:22,v:0,hups:0,dabei:0,fern:0,autos:[0xfafafa,0xf0d8a8,0x8d9196].map(f=>wagen(f)),ziel:null};let b=J.autos[0];if(!b.schmuck){b.schmuck=group(b.model.children[0]||b.model);schleife(b.schmuck);bake(b.schmuck)}hochzeitTick(.1);return true}
const GASTRUF=['Hoch sollen sie leben! Und zwar im dritten Stock!','Der Bräutigam hat den Ring! Der Hund hat den Bräutigam!','LAUTER! Die Tante in Vohwinkel hört noch nix!','Wer bist du eigentlich? Egal! HUP!','Es gibt Hochzeitssuppe! Mit Hochzeit drin!']
function hochzeitTick(dt){let L=(J.w.length-1)*3;J.t+=dt;J.v+=(8.5-J.v)*min(1,dt*.7);J.s+=J.v*dt;let nah=1e9
J.autos.forEach((c,i)=>{let p=lage(J.w,max(0,J.s-i*9),1.5);c.x=p.x;c.z=p.z;c.speed=J.v;c.angle=dt>=.1&&J.t<.3?p.w:c.angle+wrap(p.w-c.angle)*min(1,dt*6);let d=d2(c,P);nah=min(nah,d);c.model.visible=d<260&&!P.raum;c.y=d<160||!c.y?W.ground(c.x,c.z,(c.y||W.height(c.x,c.z))+1.5):c.y;G.seat(c,dt);for(let o of traffic)if(o!==P.car&&o.live&&d2(o,c)<5){let q=d2(o,c)||1;o.x+=(o.x-c.x)/q*.35;o.z+=(o.z-c.z)/q*.35}})
if((J.hupT=(J.hupT??1)-dt)<=0&&nah<90){J.hupT=rnd(2.5,5);let l=clamp(1-nah/100,.1,1);tone(440,.2,.05*l,'sawtooth',0,1);tone(554,.2,.04*l,'sawtooth',0,1);tone(440,.3,.05*l,'sawtooth',.26,1)}
if(J.phase==='angebot'){if(nah<45&&!J.ruf){J.ruf=true;say('Ein Hochzeitskorso! Reih dich ein und hup mit.',3)}if(P.mode==='car'&&nah<20){J.phase='fahrt';sprich(null,'Da kommt noch einer! HUUUP!',3)}else if(nah>230||J.s>L-20)ende();J&&(J.nah=nah);return}
J.nah=nah;if(nah<30){J.dabei+=dt;J.fern=0}else J.fern+=dt
if(J.fern>12)return ende('Der Korso ist weg. Die Suppe auch.')
if(J.s>L-14||J.dabei>28&&J.hups>=6){let n=lohn(min(200,60+J.hups*12+J.dabei*2),'hochzeit');G.karte('Hochzeitskorso','+'+eur(n),J.hups+' mal gehupt. Du bist jetzt Trauzeuge. Von wem, klärt sich noch.',4.5);tone(660,.3,.05,'triangle');tone(880,.5,.05,'triangle',.18);api.letzt={typ:'hochzeit',n,hups:J.hups};ende()}}
function mithupen(){if(Z-(J.hz||-9)<.35)return;J.hz=Z;J.hups++;hupe();if(J.hups%4===2)sprich(null,pick(GASTRUF),3)}
// Verlorene Ladung: Quietscheenten auf der Fahrbahn
const ente=g=>{oval(g,0xffd21f,0,.34,.05,.32,.27,.42);oval(g,0xffd21f,0,.76,-.2,.23,.23,.23);oval(g,0xff7a18,0,.72,-.45,.12,.05,.13);for(let q of [-1,1])oval(g,0x141018,q*.12,.83,-.38,.04,.05,.03)}
let enten=null
function ladung(){let w=null;for(let n=0;n<8&&!w;n++){let z=vorn(320,560)||irgendwo(P,350,650),s=z&&strecke({x:P.x+P.vx*.6,z:P.z+P.vz*.6},z);if(s&&s.length>95)w=s}if(!w)return false
enten??=Array.from({length:12},()=>{let g=group(scene);ente(g);bake(g);g.visible=false;return g});J={typ:'ladung',phase:'angebot',t:0,uhr:50,n:0,enten:[],ziel:null};enten.forEach((g,i)=>{let p=lage(w,60+i*(min(290,w.length*3)-75)/12,[0,1,-.9,.7,-1,.3][i%6]),y=W.ground(p.x,p.z,W.height(p.x,p.z)+1);g.position.set(p.x,y,p.z);g.rotation.set(0,random()*TAU,0);g.visible=true;J.enten.push({g,x:p.x,z:p.z,y,da:true,vy:0})});J.weg=()=>enten.forEach(g=>g.visible=false);return true}
function ladungTick(dt){J.t+=dt;let l=J.enten.filter(e=>e.da),d=l.length?min(...l.map(e=>d2(e,P))):0
for(let e of J.enten){if(!e.da){if(e.flug>0){e.flug-=dt;e.vy-=14*dt;e.g.position.x+=e.vx*dt;e.g.position.z+=e.vz*dt;e.g.position.y+=e.vy*dt;e.g.rotation.x+=dt*9;if(e.flug<=0)e.g.visible=false}continue}
e.g.rotation.z=sin(Z*3+e.x)*.06;if(d2(e,P)<2.6&&abs(e.y-P.y)<2.5&&P.mode!=='air'){e.da=false;e.flug=.7;e.vy=6;e.vx=P.vx*.5;e.vz=P.vz*.5;J.n++;J.phase='fahrt';tone(900+J.n*45,.09,.05,'square',0,1.9);tone(1500+J.n*45,.08,.04,'square',.09,.6);say('Quietsch! '+J.n+' von 12 Enten',1.4)}}
if(J.phase==='angebot'){if(!J.ruf&&d<70){J.ruf=true;say('Ein Lieferwagen hat seine Quietscheenten verloren. Sammel sie ein!',3.2)}if(J.t>60||d>260)return ende2();return}
J.uhr-=dt;if(J.n>=12||J.uhr<=0||d>220){let n=lohn(J.n*13+(J.n>=12?50:0),'ladung');G.karte('Verlorene Ladung','+'+eur(n),J.n>=12?'Alle zwölf! Der Fahrer weint. Eine Ente darfst du behalten. Sie heißt Rolf.':J.n+' Enten gerettet. Der Rest beginnt ein neues Leben in der Wupper.',4.5);api.letzt={typ:'ladung',n,enten:J.n};ende2()}}
function ende2(){J?.weg?.();ende()}
let warte=130;const BEG=['hochzeit','ladung','hebamme','anhalter'];let letzteBeg=[]
function begegnung(dt){if(!D.treffen||auto()||P.mode!=='car'||P.heat||!frei()||G.leben?.E?.jetzt||G.leben?.tr||abs(P.car.speed)<5)return;if((warte-=dt)>0)return;warte=20;let l=BEG.filter(b=>!letzteBeg.includes(b)&&(b!=='hebamme'||(d=>d>600&&d<3400)(hyp(P.x-ORTE.klinik[1],P.z-ORTE.klinik[2]))));if(!l.length){letzteBeg=[];return}let b=pick(l);J=null;if({hochzeit,ladung,hebamme:()=>angebotGast('hebamme'),anhalter:()=>angebotGast('anhalter')}[b]()){letzteBeg=[...letzteBeg.slice(-1),b];warte=rnd(170,300);G.leben?.E?.pause?.(120)}else J=null}

// ---------- Blitzer ----------
const kasten=[],bildKey=(G.KEY||'chroniken-1')+'-blitzer';let bilder={};try{bilder=JSON.parse(localStorage.getItem(bildKey))||{}}catch{}
for(let [id,name] of BLITZER){let o=ORTE[id];if(o)kasten.push({id,name,x:o[1],z:o[2],fertig:false,sperr:0})}
const tafelT=texture(128,128,c=>{c.fillStyle='#f4f4ee';c.fillRect(0,0,128,128);c.fillStyle='#16171d';c.font='900 40px sans-serif';c.textAlign='center';c.fillText('LÄCHELN',64,56,116);c.font='900 34px sans-serif';c.fillText('50',64,104)})
function baueKasten(k){k.fertig=true;let s=strasse(k.id),p=null;for(let v of [32,-32,48,-48,64,-64,18,-18]){let a=W.safe(s.x+sin(s.angle)*v,s.z-cos(s.angle)*v,1);if(!a?.r||a.r.gang||!amNetz(a))continue;a={...a,y:W.ground(a.x,a.z,W.height(a.x,a.z)+1)};p=rand(a,1);if(p){k.s=a;break}}if(!p){k.aus=true;return}
k.x=p.x;k.z=p.z;k.y=p.y;let g=k.g=group(scene,p.x,p.y,p.z);g.rotation.y=-k.s.angle;box(g,0x5b6270,0,.9,0,.22,1.8,.22);box(g,0x3a414e,0,2.05,0,.56,.95,.5);for(let q of [-1,1]){let l=cyl(g,flat(0x10131d),0,2.27,q*.26,.15,.06,14);l.rotation.x=PI/2;box(g,flat(0xff5a3c),0,1.86,q*.26,.3,.17,.03)}bake(g);let t=new T.Mesh(new T.PlaneGeometry(.5,.5),flat(0xffffff,tafelT,{side:T.DoubleSide}));t.position.set(0,1.32,.14);let u=t.clone();u.position.z=-.14;u.rotation.y=PI;g.add(t,u)}
let foto=null,blitzT=0,fotoT=0
function blitzen(k,c,kmh){let art='normal';if(c.luft>0)art='flug';else if(c.speed<-4)art='rueck';else if(abs(wrap(c.angle-(c.drift??c.angle)))>.33)art='quer';else if(traffic.some(o=>o!==c&&o.live&&o.model.visible&&d2(o,c)<3.6))art='eng';else if(kmh>130)art='tempo';else if(S.welt.wetter==='regen'||S.welt.wetter==='schnee')art='nass'
let b=D.blitz[k.id]??={kmh:0,arten:[]},neu=!b.arten.length,neuArt=!alleArten().has(art),rek=kmh>b.kmh,geld=(neu?40:0)+(neuArt?100:0);if(!b.arten.includes(art))b.arten.push(art);if(rek)b.kmh=kmh
let voll=neu&&kasten.every(q=>D.blitz[q.id]);if(voll)geld+=1000;if(geld){S.cash+=geld;D.geld+=geld}G.save();blitzT=.4;tone(2400,.05,.03,'square');burst(.05,.1,4000,0,'highpass');G.polizei?.melde?.('rasen',{x:c.x,z:c.z})
foto={k,c,kmh,art,geld,neu,neuArt,rek,voll};api.letztesFoto=foto}
const alleArten=()=>new Set(Object.values(D.blitz).flatMap(b=>b.arten))
function blitzer(dt){let c=P.car;for(let k of kasten){let d=hyp(k.x-P.x,k.z-P.z);if(!k.fertig){if(d<420&&!P.raum)baueKasten(k);continue}if(k.aus)continue;k.g.visible=d<320&&!P.raum;k.sperr-=dt;if(!c||d>16||k.sperr>0||auto()||G.Q?.aktiv)continue
let sx=c.x-k.s.x,sz=c.z-k.s.z,l=sx*sin(k.s.angle)-sz*cos(k.s.angle),q=sx*cos(k.s.angle)+sz*sin(k.s.angle),kmh=Math.round(abs(c.speed)*3.6);if(abs(l)<3&&abs(q)<k.s.r.w/2+2&&abs(c.y-k.y)<5&&(kmh>50||c.speed<-4&&kmh>14)){k.sperr=6;blitzen(k,c,kmh)}}}
// Das Foto: ein Bild der echten Szene, klein und grau
const FB=256,FH=168,fotoC=document.createElement('canvas');fotoC.width=FB;fotoC.height=FH;let ziel=null,fcam=null
function knipse(f){let r=G.renderer,c=f.c,alt=r.getRenderTarget(),sh=r.shadowMap.autoUpdate,d=null;try{ziel??=new T.WebGLRenderTarget(FB,FH);fcam??=new T.PerspectiveCamera(34,FB/FH,.2,600);let u=sin(c.angle),v=-cos(c.angle),w=c.speed<0?-1:1;fcam.position.set(c.x+(u*8.2*w-v*2.4),c.y+2.1,c.z+(v*8.2*w+u*2.4));fcam.lookAt(c.x,c.y+.7,c.z);fcam.updateMatrixWorld();r.shadowMap.autoUpdate=false;r.setRenderTarget(ziel);r.clear();r.render(scene,fcam);d=new Uint8Array(FB*FH*4);r.readRenderTargetPixels(ziel,0,0,FB,FH,d)}catch(e){console.warn('Blitzerfoto',e);d=null}r.setRenderTarget(alt);r.shadowMap.autoUpdate=sh
let x=fotoC.getContext('2d'),im=x.createImageData(FB,FH),g=new Float32Array(FB*FH);if(d){for(let i=0;i<g.length;i++)g[i]=Math.sqrt((d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255);let s=[...g].filter((_,i)=>i%37===0).sort((a,b)=>a-b),lo=s[s.length*.02|0],hi=max(lo+.1,s[s.length*.985|0]);for(let y=0;y<FH;y++)for(let q=0;q<FB;q++){let n=clamp((g[(FH-1-y)*FB+q]-lo)/(hi-lo),0,1)*225+15+(random()-.5)*26,o=(y*FB+q)*4;im.data[o]=im.data[o+1]=im.data[o+2]=n;im.data[o+3]=255}}
x.putImageData(im,0,0);x.fillStyle='#000c';x.fillRect(0,0,FB,20);x.fillStyle='#fff';x.font='bold 13px monospace';x.textAlign='left';x.fillText(f.kmh+' km/h  '+(ORTE[f.k.id][0]).slice(0,22),6,14);api.fotoOk=!!d
if(f.rek||f.neuArt||!bilder[f.k.id]){bilder[f.k.id]=fotoC.toDataURL('image/jpeg',.6);try{localStorage.setItem(bildKey,JSON.stringify(bilder))}catch{}}
let e=H.foto;e.replaceChildren(fotoC,el('b','',f.kmh+' km/h · '+FOTOART[f.art][0]),el('span','',f.voll?'ALLE BLITZER! Du bist das Gesicht der Stadt. +'+eur(f.geld):(f.neuArt?'Neue Fotoart! ':f.neu?f.k.name+'. ':f.rek?'Neuer Bestwert! ':'')+(f.geld?'+'+eur(f.geld)+' · ':'')+pick(KNIPS)));e.hidden=false;e.style.opacity=1;fotoT=f.voll?8:4.2}

// ---------- Radiosender ----------
let funkT=25,funkAn=0,funkNr=-1,gesagt=[]
const sender=(nr=radio().nr)=>{let t=TRACKS[nr%TRACKS.length];return SENDER.find(s=>s.titel.includes(t?.id))||SENDER[0]}
function meldungen(){let r=W.roadsNear(P.x,P.z).find(r=>r.name)?.name,w=S.welt,l=[];if(r)l.push('Verkehr: Auf der Straße „'+r+'“ fährt ein gelber Wagen. Das ist die ganze Meldung.','Stau auf der Straße „'+r+'“. Länge: ein Auto. Grund: Meinungsverschiedenheit.')
if(w.wetter==='regen')l.push('Regen im ganzen Tal. Wir melden uns, wenn es was Neues gibt.');if(w.wetter==='schnee')l.push('Schnee! Drei Flocken in Cronenberg, der Unterricht fällt aus.');if(w.zeit==='nacht')l.push('Es ist Nacht. Wer jetzt noch fährt, hat Dienst oder Hunger.');if(!w.strom)l.push('Wir senden heute über eine Kartoffel. Der Strom ist weg.')
let n=Object.keys(D.blitz).length;if(n>2)l.push('Ein Unbekannter wurde schon '+n+' mal geblitzt. Das Amt bittet um ein Foto mit Lächeln.');if(P.heat>0)l.push('Die Polizei sucht ein Auto. Hinweis: Es fährt genau vor ihr weg.');if(D.taxi.n>2)l.push('Taxitest: Ein gelber Wagen bekommt '+(D.taxi.sterne/D.taxi.n).toFixed(1).replace('.',',')+' Sterne. Der Rest ist Wackelpudding.');if(S.fahr?.rekord?.sprung>15)l.push('Ein Auto ist über '+Math.round(S.fahr.rekord.sprung)+' Meter geflogen. Die Schwebebahn prüft rechtliche Schritte.');if(D.zahl.ladung)l.push('Alle vermissten Quietscheenten bitte bei Rolf melden.');return l}
function funken(dt){if(funkAn>0&&(funkAn-=dt)<=0)H.funk.className='';if(!D.funk||auto()||P.mode!=='car'||!S.musik||!S.ton||G.Q?.aktiv||imRennen()){if(funkAn>0){funkAn=0;H.funk.className=''}return}
let nr=radio().nr;if(nr!==funkNr){if(funkNr>=0)funkT=min(funkT,1.6);funkNr=nr}if((funkT-=dt)>0)return;if(document.getElementById('untertitel').className||J?.frag>0){funkT=2;return}ansage()}
function ansage(){let s=sender(),l=[...(random()<.42?meldungen():[]),...s.t].filter(t=>!gesagt.includes(t)),t=random()<.4?l[0]:pick(l);if(!t){gesagt=[];return}gesagt=[...gesagt.slice(-14),t];H.funk.replaceChildren(Object.assign(el('b','',s.name+' · '+s.wer)),el('span','',t));H.funk.firstChild.style.color=s.farbe;H.funk.className='an';funkAn=4+t.length*.06;funkT=rnd(45,85);burst(.12,.025,2400,0,'bandpass');return t}

// ---------- Jobs in der Stadt ----------
const STAND=[['taxi','doeppersberg','Taxistand Döppersberg'],['taxi','altermarkt','Taxistand Alter Markt'],['taxi','vohwinkel_markt','Taxistand Vohwinkel'],['taxi','remscheid','Taxistand Remscheid'],['ueber','arrenberg','Überführung Arrenberg'],['ueber','langerfeld','Überführung Langerfeld'],['schlepp','abschlepp','Abschleppdienst Ayhmed'],['schlepp','sonnborn','Abschleppdienst Sonnborn']].map(([typ,ort,name])=>({typ,ort,name,x:ORTE[ort][1],z:ORTE[ort][2]}))
for(let s of STAND)(G.marken??=[]).push({id:'job-'+s.typ+'-'+s.ort,art:'job',x:s.x,z:s.z,name:s.name})
const FARBE={taxi:'#ffdc39',ueber:'#5fe3d0',schlepp:'#ffa028',hochzeit:'#ff9fb8',ladung:'#ffd21f',hebamme:'#ff7a8a',anhalter:'#9fdc6a'},schildT={}
const schildBild=t=>schildT[t]??=texture(256,128,c=>{c.fillStyle='#111726';c.fillRect(0,0,256,128);c.strokeStyle=c.fillStyle=FARBE[t];c.lineWidth=9;c.strokeRect(6,6,244,116);c.font='900 56px sans-serif';c.textAlign='center';c.fillText({taxi:'TAXI',ueber:'WAGEN',schlepp:'ZIEHEN'}[t],128,70,224);c.font='900 26px sans-serif';c.fillStyle='#fff';c.fillText('Fahrer gesucht',128,104,224)})
function baueStand(s){s.fertig=true;let a=strasse(s.ort),p=null;for(let v of [6,-6,20,-20,35,-35]){let b=W.safe(a.x+sin(a.angle)*v,a.z-cos(a.angle)*v,1);if(!b?.r)continue;b={...b,y:W.ground(b.x,b.z,W.height(b.x,b.z)+1)};p=rand(b,1);if(p){s.s=b;break}}if(!p){s.aus=true;return}Object.assign(s,{x:p.x,z:p.z,y:p.y});let m=G.marken.find(m=>m.id==='job-'+s.typ+'-'+s.ort);if(m){m.x=p.x;m.z=p.z}
let g=s.g=group(scene,p.x,p.y,p.z);g.rotation.y=-s.s.angle;box(g,0x3a414e,0,1.35,0,.12,2.7,.12);box(g,0x20242e,0,.06,0,.6,.12,.6);bake(g);for(let q of [0,PI]){let t=new T.Mesh(new T.PlaneGeometry(1.5,.75),flat(0xffffff,schildBild(s.typ)));t.position.set(0,2.75,q?-.07:.07);t.rotation.y=q;g.add(t)}}
function staende(){for(let s of STAND){let d=hyp(s.x-P.x,s.z-P.z);if(!s.fertig){if(d<300&&!P.raum)baueStand(s)}else if(s.g)s.g.visible=d<260&&!P.raum}}
const STANDTEXT={taxi:'Taxischicht beginnen',ueber:'Wagen überführen',schlepp:'Abschleppdienst übernehmen'}

// ---------- Handy, Pausenmenü, Karte ----------
function liste(e,zu,seite='jobs'){let d=el('div','jb-liste'),knopf=(t,r,i,tu,aus)=>{let b=el('button');b.append(el('span','',t),el('em','',r||''),el('small','',i));b.disabled=!!aus;b.onclick=tu;d.append(b);return b},neu=s=>{d.remove();liste(e,zu,s)},los=t=>{zu?.();if(G.paused)G.pause(false);starte(t)},zahl=t=>D.zahl[t]?D.zahl[t]+' mal':''
if(seite==='album'){let a=alleArten();d.append(el('p','',Object.keys(D.blitz).length+' von '+kasten.length+' Blitzern · Fotoarten: '+Object.entries(FOTOART).map(([k,f])=>(a.has(k)?f[0]:'??? ('+f[1]+')')).join(', ')));let g=el('div','jb-album');for(let k of kasten){let b=D.blitz[k.id],q=el('div',b?'':'leer');if(b&&bilder[k.id]){let i=el('img');i.src=bilder[k.id];q.append(i)}q.append(el('b','',b?k.name:ORTE[k.id][0]),el('span','',b?b.kmh+' km/h':'noch kein Foto'));g.append(q)}knopf('Zurück','','Zu den Jobs',()=>neu('jobs'));d.append(g)}
else{let f=frei()||test(),t=D.taxi.n?(D.taxi.sterne/D.taxi.n).toFixed(1).replace('.',',')+' ★':'neu';if(J&&J.phase!=='angebot')knopf('Abbrechen: '+NAMEN[J.typ],'','Kostet nichts. Keiner ist sauer. Fast keiner.',()=>{zu?.();if(G.paused)G.pause(false);let s=J.schicht;ende(s?'Feierabend. Schicht: '+eur(s):'Abgebrochen. Alles gut.')})
else if(!f)d.append(el('p','','Gerade läuft etwas Wichtigeres. Danach gibt es hier Arbeit.'))
knopf('Taxi fahren',t,'Redselige Leute, Trinkgeld nach Fahrweise. 150 bis 600 €',()=>los('taxi'),!f)
knopf('Autoüberführung',zahl('ueber'),'Kundenwagen mit Macke heil in die Werkstatt. Bis 490 €',()=>los('ueber'),!f)
knopf('Abschleppdienst',zahl('schlepp'),'Liegengebliebene an die Stange nehmen. Bis 535 €',()=>los('schlepp'),!f)
knopf('Blitzeralbum',Object.keys(D.blitz).length+' / '+kasten.length,'Schneller als 50 vorbei, quer, im Sprung oder rückwärts',()=>neu('album'))
let r=S.fahr?.rekord||{},s=sender();knopf('Radio: '+s.name,'♪','Läuft: '+TRACKS[radio().nr].name+' · mit '+s.wer+'. Antippen: nächster Titel',()=>{S.sender=radio(radio().nr+1).nr;G.save();neu('jobs')})
knopf('Moderationen',D.funk?'An':'Aus','Kurze Ansagen als Text beim Fahren',()=>{D.funk=!D.funk;G.save();neu('jobs')})
knopf('Zufallsbegegnungen',D.treffen?'An':'Aus','Korso, Enten, Hebamme, Palme. Immer freiwillig',()=>{D.treffen=!D.treffen;G.save();neu('jobs')})
d.append(el('p','','Verdient: '+eur(D.geld)+' · Bestwerte: Sprung '+String(r.sprung||0).replace('.',',')+' m, Drift '+Math.round(r.drift||0).toLocaleString('de-DE')+', Serie '+Math.round(r.serie||0).toLocaleString('de-DE')))}
e.append(d)}
(G.apps??=[]).push({id:'jobs',name:'Jobs',farbe:'#ffdc39',info(){return J&&J.phase!=='angebot'?'Läuft: '+NAMEN[J.typ]:'Taxi, Werkstattfahrten, Blitzeralbum'},oeffne(e,zurueck){liste(e,()=>{(G.handyZu||G.leben?.handyZu)?.();zurueck?.()})}})

const TICK={taxi:taxiTick,hebamme:taxiTick,anhalter:taxiTick,ueber:ueberTick,schlepp:schleppTick,hochzeit:hochzeitTick,ladung:ladungTick}
const api={test:false,strasse,route,starte,ende(){J?.weg?.();ende()},ansage,sender,kasten,STAND,D,liste,blitzen,autos,get J(){return J},get bilder(){return bilder},set warte(v){warte=v},
tick(dt){Z+=dt
if(J){if((G.Q?.aktiv||imRennen()||P.raum||P.mode==='bahn')&&!api.test)api.ende(J.phase==='angebot'?null:say('Der Job muss warten.',2));else if(P.mode==='air'&&J.phase!=='angebot'&&(J.luft=(J.luft||0)+dt)>12){api.ende();say('Vom Himmel aus fährt man kein Taxi. Job beendet.',2.4)}else{if(P.mode!=='air')J.luft=0;if(J.phase==='angebot'&&J.a)gastAngebot(dt);else if(J.phase==='pause')pauseTick(dt);else TICK[J.typ](dt)}}else begegnung(dt)
for(let i=gehen.length;i--;){let g=gehen[i],a=g.a;g.t-=dt;if(!a.ko){let o={x:a.x+sin(g.w)*1.3*dt,z:a.z-cos(g.w)*1.3*dt},q={...o};if(W.collide(o,.35,a.y)||d2(o,q)>.01)g.w+=1.2;a.angle+=wrap(g.w-a.angle)*min(1,dt*6);if(g.t<13){a.x=o.x;a.z=o.z}a.model.visible=!P.raum&&d2(a,P)<115;a.y=W.ground(a.x,a.z,a.y+1);G.poseAt(a,dt,g.t<13?1.3:0,a.y,g.t<13?null:'jubeln')}if(g.t<=0||a.ko){a.regie=null;if(!a.ko&&d2(a,P)>30){a.live=false;a.model.visible=false}else if(!a.ko&&g.t>-60){a.regie='jobs';g.t=6;continue}gehen.splice(i,1)}}
for(let c of autos)if(c.weg>0&&c!==P.car){c.weg-=dt;c.speed=0;c.model.visible=d2(c,P)<260;if(c.weg<=0||d2(c,P)>200){if(d2(c,P)<60&&c.weg<=0)c.weg=4;else{c.frei=true;c.live=false;c.weg=0;c.model.visible=false}}}
blitzer(dt);staende();funken(dt)},
zuerst(){if(P.raum||P.mode==='air'||P.mode==='bahn')return false
// Kundenwagen lassen sich nicht verkaufen (klauen.js kommt erst danach dran)
if(P.car?.leih&&abs(P.car.speed)<3.2&&(G.autoorte?.werkstaetten||[]).some(w=>d2(w.halt||w,P)<11)){act('Kein Verkauf: Der Wagen gehört einem Kunden');tap.KeyE=0;return !tap.KeyR}
if(J?.frag>0){act('Zustimmen');if(tap.KeyE){tap.KeyE=0;J.frag=0;J.z=clamp(J.z+7,0,100);sprich(J.g.name,J.g.ja,4);J.sprech=9}return P.mode==='car'&&!tap.KeyR}
if(J?.phase==='angebot'&&J.a&&P.mode==='car'&&d2(J.a,P)<16&&abs(P.car.speed)<3){if(E(J.typ==='hebamme'?'Zur Klinik fahren':'Mitnehmen'))einladen();return true}
if(J?.typ==='hochzeit'&&J.phase==='fahrt'&&P.mode==='car'&&J.nah<40&&abs(P.car.speed)>2){if(E('Mithupen'))mithupen();return !tap.KeyR}
if(J?.typ==='ueber'&&P.mode==='foot'&&d2(J.c,P)<3.7&&abs(J.c.y-P.y)<2.5){if(E('Einsteigen · '+J.m.auto))G.einsteigen(J.c);return true}
if(J?.typ==='schlepp'&&J.phase==='hin'&&P.mode==='car'&&d2(J.c,P)<9&&abs(P.car.speed)<2.5){if(E('Abschleppstange einhängen'))dranhaengen();return true}
if(!J&&frei()&&(P.mode==='foot'||abs(P.car?.speed||0)<2.5))for(let s of STAND)if(s.g&&hyp(s.x-P.x,s.z-P.z)<(P.mode==='foot'?2.6:6)&&abs(s.y-P.y)<3){if(E(STANDTEXT[s.typ]))starte(s.typ);return true}
return false},
weg,
radar(){let l=[];if(!P.raum&&!G.Q?.aktiv)for(let k of kasten)if(!D.blitz[k.id]&&hyp(k.x-P.x,k.z-P.z)<300)l.push({x:k.x,z:k.z,farbe:'#ffffff',s:4});if(!J)return l;let f=FARBE[J.typ];if(J.ziel)l.push({x:J.ziel.x,z:J.ziel.z,farbe:f,s:9});if(J.typ==='hochzeit')for(let c of J.autos)l.push({x:c.x,z:c.z,farbe:f,s:6});if(J.typ==='ladung')for(let e of J.enten)if(e.da)l.push({x:e.x,z:e.z,farbe:f,s:5});return l},
karte(c,X,Z,k){c.save();c.textAlign='center';if(k>.09)for(let b of kasten){let x=X(b.x),z=Z(b.z),da=D.blitz[b.id];c.fillStyle='#10131d';c.fillRect(x-8,z-7,16,13);c.fillStyle=da?'#8b93a8':'#fff';c.beginPath();c.arc(x,z,4,0,7);c.fill();if(k>.3){c.font='13px sans-serif';c.fillText(da?b.name:'Blitzer',x,z-11)}}
if(J?.ziel){c.fillStyle=FARBE[J.typ];c.strokeStyle='#10131d';c.lineWidth=3;c.beginPath();c.arc(X(J.ziel.x),Z(J.ziel.z),9,0,7);c.fill();c.stroke()}c.restore()},
menue(e){let d=el('details','fs-liste');d.open=!!J;d.append(el('summary','','Jobs, Blitzeralbum und Radio'));let i=el('div');liste(i,null);d.append(i);e.append(d)},
bild(dt){if(foto){let f=foto;foto=null;knipse(f)}
if(blitzT>0)blitzT-=dt;H.blitz.style.opacity=clamp(blitzT/.4,0,1)*.85;if(fotoT>0&&(fotoT-=dt)<=.4){H.foto.style.opacity=max(0,fotoT/.4);if(fotoT<=0)H.foto.hidden=true}
let z=J?.ziel;saeule.visible=!!z&&!P.raum&&!G.movie;if(saeule.visible){let d=d2(z,G.camera.position),r=J.typ==='schlepp'||J.typ==='ueber'||J.phase==='fahrt'?3:1.4;saeule.scale.set(r,J.phase==='angebot'?14:60,r);saeule.position.set(z.x,(z.y??P.y)+saeule.scale.y/2-1,z.z);saeuleM.color.set(FARBE[J.typ]);saeuleM.opacity=.26*clamp((d-6)/22,.1,1)}},
hud(){let zeig=J&&J.phase!=='angebot'&&!P.raum;H.tafel.hidden=!zeig
if(zeig){let t,u,b=null,d=J.ziel?Math.round(d2(P,J.ziel)):0,w=d>999?(d/1000).toFixed(1).replace('.',',')+' km':d+' m';H.tafel.style.setProperty('--jf',FARBE[J.typ])
if(J.g){if(J.phase==='pause'){t='Taxi · Schicht '+eur(J.schicht);u='Der nächste Gast meldet sich gleich'}else if(J.phase==='hin'||J.phase==='rein'){t=J.g.name;u=J.phase==='rein'?'steigt ein …':'wartet · '+w+(d<45?' · daneben anhalten':'')}else{t=J.ziel.name+' · '+w;u=J.g.name+' '+WUNSCH[J.g.art]+(J.uhr!==undefined&&!J.spaet?' · '+Math.ceil(J.uhr)+' s':'');b=J.z}}
else if(J.typ==='hochzeit'){t='Hochzeitskorso';u='Dranbleiben und hupen · '+J.hups+' mal';b=clamp(J.dabei/28,0,1)*50+clamp(J.hups/6,0,1)*50}
else if(J.typ==='ladung'){t=J.n+' von 12 Enten';u='noch '+Math.ceil(J.uhr)+' s';b=J.n/12*100}
else{t=(J.phase==='hin'?J.m.auto:J.ziel.name)+' · '+w;u=J.phase==='hin'?(J.typ==='schlepp'?'Hinfahren und davor anhalten':'Hingehen und einsteigen'):(J.m.id==='suppe'?'Suppe im Topf ':'Zustand ')+Math.ceil(max(0,J.z))+' %'+(d<60?' · am Ziel anhalten':'');if(J.phase!=='hin')b=J.z}
let p=b===null?null:Math.round(clamp(b,0,100));setze(H.tafel,'<b></b><small></small>'+(p===null?'':'<i><u style="width:'+p+'%"></u></i>'));if(H.tafel._t!==t+u){H.tafel._t=t+u}H.tafel.children[0].textContent=t;H.tafel.children[1].textContent=u}
let z=J?.ziel,e=H.ziel;e.hidden=!z||P.raum;if(z&&!e.hidden){let v=v3.set(z.x,(z.y??P.y)+3.2,z.z).project(G.camera),x=v.x,y=v.y;if(v.z>1){x=-x*9;y=-1}let o=max(abs(x)/.88,abs(y)/.78);if(o>1){x/=o;y/=o}e.style.left=(x+1)*50+'%';e.style.top=(1-y)*50+'%';e.style.borderColor=FARBE[J.typ];let t=z.name+' · '+Math.round(d2(P,z))+' m';if(e._t!==t)e.textContent=e._t=t}}}
G.jobs=api;return api}
