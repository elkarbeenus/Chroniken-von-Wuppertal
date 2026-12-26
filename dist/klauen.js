// Autos klauen, verkaufen, behalten, tanken, reparieren, waschen. Wird von funk.js geladen, G = globalThis.WESTEND
// Fahrwerte und Tafel kommen aus fahrspass.js, Orte aus haeuser (G.autoorte) oder als Rohdaten aus orte_auto.js.
import {TANKEN,WERKSTAETTEN,WASCHEN} from './orte_auto.js'
import {autoNetz,parkSelten,parkFarbe} from './autos.js'
import {TYPEN} from './fahrspass.js'
const {sin,cos,hypot:hyp,PI,min,max,abs,random}=Math,clamp=(n,a,b)=>max(a,min(b,n)),d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),pick=a=>a[random()*a.length|0],zahl=n=>Math.round(n).toLocaleString('de-DE'),f5=n=>max(5,Math.round(n/5)*5)
const REICH=26000,PLATZ=8,LITER=50 // Meter je Tank, Garagenplätze, Liter
const FAHRER_RAUS=['Ey! Das ist MEIN Stau!','Hilfe! Meine Kuchenplatte ist noch drin!','Nicht den! Der hat noch zwei Raten!','Das ist der Wagen meiner Schwiegermutter! … Moment. Nimm ihn.','Ich hab mir das Kennzeichen gemerkt! Ich wohn da drin!','Du kleiner Lümmel! Ich kenn deine Oma!','Vorsicht, die Kupplung ist empfindlich! HILFE!','Mein Kind ist … nee, das ist in der Schule. TROTZDEM!','Der dritte Gang hakt! Und du auch!','Ich ruf die Polizei! Hat wer Netz?']
const FAHRER_FROH=['Endlich! Die Versicherung zahlt mehr als der Händler. Tschüss!','Nimm ihn. Der frisst mir die Haare vom Kopf.','Bitte, bitte bring ihn NICHT zurück.','Du klaust den freiwillig? Respekt. Viel Glück.','Super, dann lauf ich. Sagt mein Arzt eh.']
const FUND=[['Handschuhfach: Kleingeld und ein halbes Mettbrötchen',12,30],['Unterm Sitz klebt ein Schein. Und noch was. Nicht fragen',20,50],['Parkmünzen für ein ganzes Leben',8,22],['Umschlag „Für den Zahnarzt“. Zähne werden überbewertet',40,90],['Pfandflaschen, sauber sortiert',6,14]]
const ALARM=['Tatütata! Die Karre petzt.','Alarm! Aber die Tür ist auf.','Die Hupe singt. Der ganze Berg hört mit.']
const KLASSE={klein:'Kleinwagen',alt:'Altblech',familie:'Familienkutschen',sport:'Sportwagen',edel:'Edelkarossen'},KL=Object.keys(KLASSE)
const FARBWORT=['rot','blau','grün','gelb','schwarz','weiß','grau','silbern'],WEISS=0xb4b8bd
const GRUSS=['Den hast du gefunden, ja? Auf der Straße. Logisch.','Ich frag nix, du sagst nix, wir trinken einen Kaffee.','Papiere? Ach komm, Papier ist geduldig.','Schönes Ding. Schade, wenn da mal einer nach fragt.','Fahr rein, Tor zu, dann reden wir.']
const HANDEL_JA=['Du bist ein Halsabschneider. Gut, meinetwegen.','Weil du es bist. Und weil meine Frau nicht zuhört.','Na schön. Aber den Duftbaum lässt du drin.'],HANDEL_NEIN=['Jetzt wirst du frech. Kaffee ist gestrichen.','Für das Geld kauf ich deinen gelben gleich mit. Nein.','Ich hab drei Kinder und einen Kredit. Letztes Wort.']
const LACKE=[['Kirmesrot',0xb3141c],['Wupperblau',0x1d3f8a],['Nordparkgrün',0x1f6a3d],['Senf',0xc79a1a],['Kohlenkeller',0x17181d],['Frisch gespült',0xf2f4f5],['Regenwolke',0x7c848c],['Zinkeimer',0xb4b8bd]]
const hash=s=>{let h=7;for(let c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
export default G=>{
const {T,P,S,W,F,tap,traffic,getaway,say,act,tone,geraeusch}=G,FS=()=>G.fahrspass
const K=S.klauen??={};for(let [k,v] of Object.entries({uhr:0,zahl:{klau:0,knack:0,verkauft:0,verdient:0},typen:{},kunden:{},satt:{},gesuche:[],garage:[],dabei:null,gelb:{tank:1,schaden:0,dreck:0},nr:1}))K[k]??=v
const auto=()=>!!globalThis.WESTEND_AUTO&&!api.test,auftrag=()=>!!G.Q?.aktiv,frei=()=>!auftrag()&&!G.movie&&!G.credits&&!G.spielt&&!auto(),el=(t,c,x)=>{let e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
const geld=n=>{S.cash+=n},blase=(a,t,s)=>G.blase?G.blase(a,t,s):G.untertitel(null,t,s)

// ---------- Farbe in Worten ----------
const fc=new T.Color(),hsl={};function farbwort(hex){fc.setHex(hex).getHSL(hsl,T.SRGBColorSpace);let {h,s,l}=hsl;if(l<.14)return 'schwarz';if(s<.22)return l>.82?'weiß':l>.62?'silbern':'grau';h*=360;return h<20||h>300?'rot':h<70?'gelb':h<185?'grün':'blau'}
const beugt=(w,g)=>w+{m:'er',f:'e',n:'es'}[g],nenne=(w)=>beugt(farbwort(w.farbe),TYPEN[w.typ].g)+' '+TYPEN[w.typ].name

// ---------- Zustand am Auto: tank, schaden, dreck 0..1 ----------
const netze=(c,f)=>c.model.traverse(o=>{if(o.isMesh&&o.material?.userData?.weh)f(o)})
/** Karosserie und Lack wechseln, Form aus dem Typ */
function kleide(c,typ,farbe){let t=TYPEN[typ];c.typ=typ;c.farbe=farbe;if(c===getaway)return;let b=c.model.children[0],m=b.children.find(o=>o.material?.userData?.weh);if(m&&c.art!==t.art){m.removeFromParent();m.material.dispose();b.add(autoNetz(farbe===0xffc21a?0xffc21b:farbe,t.art));c.art=t.art}else netze(c,o=>o.material.color.setHex(farbe));zeigeZustand(c)}
function zeigeZustand(c){let s=c.schaden||0;netze(c,o=>o.material.userData.weh.set(s*(c.hinten?.55:1),s*(c.hinten?1:.55),c.dreck||0,0))}
function frisch(c,alt){c.tank=.4+random()*.55;c.schaden=alt?.2+random()*.3:random()<.25?random()*.25:0;c.dreck=random()*.5;c.hinten=random()<.5;c.heiss=false;c.mein=null;c.teile=null;c.fw=undefined;zeigeZustand(c)}
const zieh=()=>{let l=TYPEN.map((t,i)=>t.selten?0:t.oft),s=l.reduce((a,b)=>a+b)*random(),i=0;if(random()<.03)return 7+(random()*3|0);while((s-=l[i])>0)i++;return i}
const SELTENLACK=[0x8f1a4a,0x3a2a6a,0x1a1326]
function neuerWagen(c){let t=zieh();kleide(c,t,TYPEN[t].selten?SELTENLACK[t-7]:pick(G.colors));frisch(c,t===1)}
function ausGelb(){Object.assign(getaway,{tank:K.gelb.tank,schaden:K.gelb.schaden,dreck:K.gelb.dreck});zeigeZustand(getaway)}ausGelb()
const inGelb=()=>{K.gelb={tank:getaway.tank,schaden:getaway.schaden,dreck:getaway.dreck}}
/** Fahrwerte mit Tuning, Schaden und leerem Tank */
function werte(c){let g=c===getaway,b=g?FS()?.eigen?.()||G.FW:TYPEN[c.typ??0],t=c.teile;if(!g&&t)b={...b,kraft:b.kraft+t.motor*1.15,vmax:b.vmax+t.motor*2.6,grip:b.grip+t.reifen*.05,brems:b.brems+t.bremsen*.12,turbo:b.turbo+t.turbo*.16,lenk:b.lenk+t.fahrwerk*.025,feder:b.feder+t.fahrwerk*.28}
if(ruhig())return b;let s=max(0,(c.schaden||0)-.35)/.65;if(s)b={...b,kraft:b.kraft*(1-.22*s),vmax:b.vmax*(1-.25*s),turbo:b.turbo*(1-.4*s)}
if(c.tank<=0)b={...b,kraft:7,vmax:max(6.5,abs(c.speed)*.8),turbo:.01};return b}
const ruhig=()=>auftrag()||auto()||!!FS()?.rennen
const rest=w=>Object.values(w.teile||{}).reduce((a,b)=>a+b,0)
function wert(w){let t=TYPEN[w.typ??0];return t.wert*(1+rest(w)*.07)*(1-.55*(w.schaden||0))*(1-.08*(w.dreck||0))}
const reparaturPreis=c=>c.schaden>.01?f5(c.schaden*(c===getaway?240:60+TYPEN[c.typ??0].wert*.22)):0
function heile(c=P.car){if(!c)return;c.schaden=0;zeigeZustand(c);if(c===getaway)inGelb()}
G.reparieren=heile
G.auto={tank:()=>P.car?.tank??1,schaden:()=>P.car?.schaden??0,tanke(l=LITER){let c=P.car;if(!c)return 0;let a=c.tank??1;c.tank=min(1,a+l/LITER);if(c===getaway)inGelb();return (c.tank-a)*LITER},repariere:()=>heile(),geklaut:()=>!!P.car&&P.car!==getaway&&!P.car.mein,wert:()=>P.car&&P.car!==getaway?Math.round(wert(P.car)):0,werte,
stoss(c,n){if(ruhig()||!(n>4.5))return;let a=c.schaden||0;c.hinten=c.speed<0;c.schaden=min(1,a+min(.16,(n-4)*.0052));zeigeZustand(c);if(a<.75&&c.schaden>=.75)say(pick(['Es qualmt. Das ist kein Grillfest. Ab in die Werkstatt!','Der Motor hustet. Reparieren geht in jeder Werkstatt und an jeder Tanke.']),3)}}

// ---------- Orte ----------
let orte=null,quelle=null
function alleOrte(){let q=G.autoorte||'roh';if(orte&&quelle===q)return orte;quelle=q;orte=[];if(q==='roh')for(let [art,l] of [['tanke',TANKEN],['werkstatt',WERKSTAETTEN],['waschen',WASCHEN]])l.forEach(([x,z,name,strasse],i)=>orte.push({id:art+i,art,x,z,name,strasse}))
else for(let [art,l] of [['tanke',q.tanken],['werkstatt',q.werkstaetten],['waschen',q.waschen]])for(let o of l||[])orte.push({...o,art})
let m=G.marken??=[];if(q==='roh')for(let o of orte)if(!m.some(k=>k.art===o.art&&d2(k,o)<30))m.push({id:o.id,art:o.art,x:o.x,z:o.z,name:o.name});return orte}
function halt(o){if(!o.halt){let s=W.safe(o.x,o.z,1);o.halt={x:s.x,z:s.z,y:W.ground(s.x,s.z,W.height(s.x,s.z)+1),angle:s.angle}}return o.halt}
const naechste=(art,n=1,p=P)=>alleOrte().filter(o=>o.art===art).sort((a,b)=>d2(a,p)-d2(b,p)).slice(0,n),strecke=o=>{let d=d2(o,P);return d<950?Math.round(d/10)*10+' m':(d/1000).toFixed(1).replace('.',',')+' km'}
const wirt=o=>o.name.split(' ').slice(0,-1).join(' ').replace(/s$/,'')||'Der Meister'
/** Eigenheiten einer Werkstatt, fest aus dem Namen */
const eigen={};function vorliebe(o){return eigen[o.name]??=(()=>{let h=hash(o.name),a=h%5,b=(a+1+(h>>4)%4)%5;return {mag:KL[a],nicht:KL[b],farbe:FARBWORT[(h>>7)%8],grund:.82+(h>>11)%16/100}})()}

// ---------- Gesuche ----------
function neuesGesuch(nah){let l=naechste('werkstatt',nah?6:45),o=pick(l.filter(o=>!K.gesuche.some(g=>g.name===o.name)))||l[0],t=random()<.12?7+(random()*3|0):random()*7|0,mitFarbe=!TYPEN[t].selten&&random()<.65;return {name:o.name,x:o.x,z:o.z,typ:t,farbe:mitFarbe?FARBWORT[random()*8|0]:null,mal:+(mitFarbe?1.7+random()*.5:1.4+random()*.3).toFixed(2),bis:K.uhr+1500+random()*1200}}
function gesuche(){K.gesuche=K.gesuche.filter(g=>g.bis>K.uhr&&TYPEN[g.typ]);while(K.gesuche.length<4)K.gesuche.push(neuesGesuch(K.gesuche.length<2));return K.gesuche}
const gText=g=>(g.farbe?beugt(g.farbe,TYPEN[g.typ].g)+' ':'')+TYPEN[g.typ].name,passt=(g,w)=>g.typ===w.typ&&(!g.farbe||g.farbe===farbwort(w.farbe))
function angebot(o,c){let v=vorliebe(o),t=TYPEN[c.typ],g=gesuche().find(g=>g.name===o.name&&passt(g,c)),n=K.kunden[o.name]||0,p=wert(c)*v.grund,l=[]
if(g){p*=g.mal;l.push('Genau der wird gesucht!')}
if(t.klasse===v.mag){p*=1.2;l.push('mag '+KLASSE[v.mag])}else if(t.klasse===v.nicht){p*=.8;l.push('hält nichts von '+KLASSE[v.nicht])}
if(farbwort(c.farbe)===v.farbe){p*=1.06;l.push('Lieblingsfarbe')}
if(n){p*=1+min(.2,n*.03);l.push('Stammkunde')}let s=K.satt[o.name]||0;if(s>.05){p*=1-min(.35,s*.12);l.push('Hof ist gerade voll')}
if(c.heiss&&!c.mein){p*=.88;l.push('heiße Ware')}if(c.schaden>.3)l.push('Beulen');return {p:f5(p),g,l}}

// ---------- Klauen ----------
let schloss=null,griff=null,zeugen=[]
const DICH=.3
/** Geparkter Wagen: Typ und Farbe hängen am Zufallswert der Instanz, stehen also fest */
function parkTyp(ob){let u=ob.wa?.[4]??.5,art=ob.wa?.art??0,s=parkSelten(u);if(s)return {0:7,2:8,1:9}[art];let l=TYPEN.map((t,i)=>[t,i]).filter(([t])=>t.art===art&&!t.selten),n=(u*1531%1)*l.reduce((a,[t])=>a+t.oft,0);for(let [t,i] of l)if((n-=t.oft)<=0)return i;return l[0][1]}
function parkNah(){let b=null,bd=2.7;for(let [a,c] of [[0,0],[3,0],[-3,0],[0,3],[0,-3]])for(let o of W.parkedNear(P.x+a,P.z+c)){let x=P.x-o.x,z=P.z-o.z,l=clamp(x*o.ux+z*o.uz,-1.6,1.6),d=hyp(x-o.ux*l,z-o.uz*l);if(d<bd&&abs(W.height(o.x,o.z)-P.y)<2){bd=d;b=o}}return b}
function freierPlatz(){let l=traffic.filter(c=>c!==getaway&&c!==P.car&&!c.mein&&!c.halt&&!c.polizei);return l.find(c=>!c.live&&!c.stolen)||l.filter(c=>!c.stolen).sort((a,b)=>d2(b,P)-d2(a,P))[0]||l.sort((a,b)=>d2(b,P)-d2(a,P))[0]}
function stelle(c,p){Object.assign(c,{x:p.x,z:p.z,y:W.ground(p.x,p.z,(p.y??W.height(p.x,p.z))+1),angle:p.angle,drift:p.angle,speed:0,steer:0,live:true,stolen:true,r:null,fall:0,_l:true});G.seat(c,1);c.model.visible=true;return c}
function melde(art='diebstahl'){if(G.polizei)G.polizei.melde?.(art,{x:P.x,z:P.z});else G.wanted(1)}
const gesehen=()=>G.peds.some(a=>a.live&&!a.ko&&d2(a,P)<22)||traffic.some(c=>c.live&&!c.stolen&&d2(c,P)<18)
function starteSchloss(ob){let t=parkTyp(ob);schloss={ob,typ:t,n:0,von:TYPEN[t].stifte+1,fehl:0,t:0,x:P.x,z:P.z};stift();geraeusch('schalter')}
function stift(){let s=schloss;s.breit=clamp(DICH-TYPEN[s.typ].stifte*.025-s.n*.012+min(.09,K.zahl.knack*.004),.12,.36);s.mitte=.14+random()*.72;s.tempo=1.5+TYPEN[s.typ].stifte*.22+s.n*.18}
const nadel=s=>.5+.5*sin(s.t*s.tempo*2)
function stich(){let s=schloss;if(abs(nadel(s)-s.mitte)<=s.breit/2+.012){s.n++;tone(560+s.n*130,.1,.06,'triangle');if(s.n>=s.von)offen(false);else stift()}else{s.fehl++;tone(150,.14,.06,'square');if(s.fehl>=3)offen(true)}}
function offen(laut){let s=schloss,ob=s.ob,c=freierPlatz();schloss=null;if(!c)return;let u=ob.wa?.[4]??.5,rot=ob.wa?.[3]??Math.atan2(-ob.ux,-ob.uz);W.parkWeg(ob);kleide(c,s.typ,parkFarbe(u).getHex());frisch(c,s.typ===1);stelle(c,{x:ob.x,z:ob.z,angle:-rot});K.zahl.knack++
let z=laut||gesehen()&&random()<.45;if(laut){for(let i=0;i<6;i++)tone(i%2?620:880,.16,.06,'square',i*.2);say(pick(ALARM),2.6)}else tone(980,.2,.06,'triangle');nimm(c,z,laut?'':z?'Einer guckt. Jetzt aber zügig.':'Leise wie eine Schwebebahn im Schuppen.')}
/** Fahrer aussteigen lassen und übernehmen */
function ziehRaus(c){c.stolen=true;c.speed=0;c.halt=false;let froh=random()<.16;griff={c,t:.75,x:c.x-cos(c.angle)*1.45,z:c.z-sin(c.angle)*1.45,froh};geraeusch('tuer')}
function fahrerRaus(c,froh){let a=G.peds.filter(a=>a.steht&&!a.regie&&!a.ko&&(!a.live||d2(a,P)>45)).sort((x,y)=>x.live-y.live)[0]||G.peds.find(a=>!a.live&&!a.regie),t=pick(froh?FAHRER_FROH:FAHRER_RAUS);if(!a){G.untertitel(null,t,3.4);return}
let x=c.x-cos(c.angle)*2.6-sin(c.angle)*1.2,z=c.z-sin(c.angle)*2.6+cos(c.angle)*1.2,o={x,z};W.collide(o,.35,c.y);Object.assign(a,{x:o.x,z:o.z,y:W.ground(o.x,o.z,c.y+1),live:true,fresh:false,ko:0,down:0,alt:0,flee:0,plausch:froh?4:2.4,hp:60});if(a.steht){a._klAlt=a.halt;a.halt=froh?'jubeln':'reden'}a.angle=Math.atan2(P.x-a.x,a.z-P.z);a.model.visible=true;blase(a,t,3.4);zeugen.push({a,t:froh?4:2.4,froh})}
function nimm(c,gemeldet,text){c.klau=true;c.heiss=!!gemeldet;K.zahl.klau++;let neu=!K.typen[c.typ];G.einsteigen(c);if(gemeldet)melde();let t=TYPEN[c.typ]
if(t.selten)G.karte('Seltener Fang',t.name,t.info+' · rund '+zahl(f5(wert(c)))+' €',3.6)
else if(random()<.3&&!api.test){let [w,a,b]=pick(FUND),n=Math.round(a+random()*(b-a));geld(n);setTimeout(()=>say(w+' · +'+n+' €',3.2),1500)}
if(text)say(text,2.4);if(K.zahl.klau===1)setTimeout(()=>say('Verkaufen geht in jeder Werkstatt. Handy: Autobörse zeigt, wer was sucht.',5),4200);merkDabei();G.save()}
function klau(){// Haken in actions(): zu Fuß, nichts Wichtigeres in der Nähe
if(!frei()||P.mode!=='foot'||P.raum)return false
if(griff)return true
if(schloss){let s=schloss;if(hyp(P.x-s.x,P.z-s.z)>1.1){schloss=null;say('Abgebrochen.',1.2);return false}act('Jetzt! Stift '+(s.n+1)+' von '+s.von+(s.fehl?' · Patzer '+s.fehl+' von 3':'')+' · weggehen bricht ab');if(tap.KeyE){tap.KeyE=0;stich()}return true}
let c=traffic.filter(c=>c.live&&!c.polizei&&d2(c,P)<3.6&&abs(c.y-P.y)<2).sort((a,b)=>d2(a,P)-d2(b,P))[0]
if(c){if(c.stolen||c===getaway){if(c.typ===undefined||c===getaway)return false;act((c.mein?'Einsteigen · dein ':'Einsteigen · ')+TYPEN[c.typ].name);if(tap.KeyE){tap.KeyE=0;G.einsteigen(c)}return true}
act('Auto klauen · '+TYPEN[c.typ??0].name);if(tap.KeyE){tap.KeyE=0;ziehRaus(c)}return true}
let ob=parkNah();if(!ob)return false;let t=TYPEN[parkTyp(ob)];act('Schloss knacken · '+t.name+' · '+(t.selten?'SELTEN · ':'')+'um '+zahl(f5(t.wert*.85))+' €');if(tap.KeyE){tap.KeyE=0;starteSchloss(ob)}return true}

// ---------- Mein Zeug: Garage und der Wagen, der gerade dabei ist ----------
const satz=c=>({typ:c.typ,farbe:c.farbe,tank:c.tank,schaden:c.schaden,dreck:c.dreck,teile:c.teile||null,heiss:!!c.heiss})
let letzter=null
function merkDabei(){let c=P.mode==='car'&&P.car!==getaway?P.car:letzter;if(!c||!c.live||!c.stolen||!(c.klau||c.mein)){K.dabei=null;return}letzter=c;K.dabei={...satz(c),x:c.x,z:c.z,y:c.y,angle:c.angle,mein:c.mein?.nr||0};if(c.mein)Object.assign(c.mein,satz(c))}
/** Nach dem Laden: der Wagen von vorhin steht noch da */
function lade(){let d=K.dabei;for(let g of K.garage)g.draussen=false;if(!d||!TYPEN[d.typ]||d2(d,P)>600)return K.dabei=null;let c=freierPlatz();if(!c)return null;ausDaten(c,d);c.mein=K.garage.find(g=>g.nr===d.mein)||null;if(c.mein)c.mein.draussen=true;c.klau=!c.mein;stelle(c,d);letzter=c;return c}
function ausDaten(c,d){kleide(c,d.typ,d.farbe);Object.assign(c,{tank:d.tank,schaden:d.schaden,dreck:d.dreck,teile:d.teile?{...d.teile}:null,heiss:d.heiss,fw:undefined});zeigeZustand(c)}
function weg(c){if(P.car===c){P.car=null;P.mode='foot';let o={x:c.x-cos(c.angle)*2,z:c.z-sin(c.angle)*2};W.collide(o,.35,c.y);P.x=o.x;P.z=o.z;P.y=W.floor(o.x,o.z,c.y+.5);P.vx=P.vy=P.vz=0}c.live=c.stolen=c.klau=false;c.mein=null;c.model.visible=false;c.speed=0;if(letzter===c)letzter=null;K.dabei=null}
function parkeEin(c){Object.assign(c.mein,satz(c));c.mein.draussen=false;weg(c)}
/** Wagen aus der Garage bringen lassen */
function hole(g){if(!frei()||P.raum||P.mode==='bahn'||P.mode==='air')return 'Hier kann ihn keiner hinbringen.';if(g.draussen){let c=traffic.find(c=>c.mein===g);if(c)parkeEin(c)}let s=W.safe(P.x,P.z,1);if(!s||d2(s,P)>260)return 'Hier kommt kein Auto hin.';let c=freierPlatz();if(!c)return 'Gerade ist alles zugeparkt.';for(let o of traffic)if(o!==c&&o!==getaway&&o!==P.car&&d2(o,s)<7&&!o.mein)o.live=false
ausDaten(c,g);c.mein=g;c.klau=false;g.draussen=true;if(c.tank<.2)c.tank=.2;stelle(c,s);letzter=c;merkDabei();G.save();say('Dein '+TYPEN[g.typ].name+' steht '+strecke(s)+' weiter.',2.6);return ''}
function verkaufe(o,c,p,g){let t=TYPEN[c.typ],name=nenne(c);geld(p);K.kunden[o.name]=(K.kunden[o.name]||0)+1;K.satt[o.name]=(K.satt[o.name]||0)+1;K.zahl.verkauft++;K.zahl.verdient+=p;if(g)K.gesuche=K.gesuche.filter(q=>q!==g)
if(c.mein)K.garage=K.garage.filter(q=>q!==c.mein);let neu=!K.typen[c.typ];K.typen[c.typ]=1;G.blende(.5);weg(c);geraeusch('kasse');G.karte(g?'Gesuch erfüllt':'Verkauft',name,'+'+zahl(p)+' €'+(K.kunden[o.name]===5?' · Jetzt Stammkunde bei '+wirt(o):''),3.4)
if(neu){let n=Object.keys(K.typen).length;if(n===TYPEN.length){geld(3000);G.karte('Wagenkunde komplett','Alle zehn verkauft!','Die Werkstätten legen zusammen · +3.000 €',5);geraeusch('jubel')}else setTimeout(()=>say('Wagenkunde: '+n+' von '+TYPEN.length+' Sorten verkauft.',2.6),3600)}G.save()}

// ---------- Tafeln an Werkstatt, Tanke, Waschstraße ----------
let hier=null,stumm=null,nahe=null
const zu=()=>FS().zu(),kosten=n=>n?zahl(n)+' €':'',zahle=n=>FS().zahle(n),info=t=>{let o=FS().offen;if(o)o.info=t}
function autoText(c){return c===getaway?'Der Gelbe':nenne(c)}
const RAUS=c=>({name:'Aussteigen',info:'und Beine vertreten',wert:'',tu(){stumm=hier;zu();tap.KeyE=0;let o={x:c.x-cos(c.angle)*1.9,z:c.z-sin(c.angle)*1.9};G.P.car.speed=0;c.stolen=true;P.car=null;W.collide(o,.35,c.y);P.mode='foot';P.x=o.x;P.z=o.z;P.vx=P.vz=P.vy=0;P.y=W.floor(o.x,o.z,c.y+.5);geraeusch('tuer')}}),FERTIG={name:'Weiterfahren',info:'Escape',wert:'',tu:()=>zu()}
function repZeile(c){let p=reparaturPreis(c);return {name:'Reparieren',info:p?'Schaden '+Math.round(c.schaden*100)+' %'+(p>S.cash?' · auch halb, für alles was du hast':''):'Alles heil. Klopf auf Holz.',wert:kosten(p),tu(){if(!p)return;if(S.cash>=p){zahle(p);heile(c);info('Wie neu. Fast.')}else if(S.cash>=5){c.schaden*=1-S.cash/p;S.cash=0;zeigeZustand(c);geraeusch('kasse');info('Den Rest hält Klebeband.')}else{c.schaden=min(c.schaden,.6);zeigeZustand(c);info('Pleite? Komm her, ich zieh die Schraube fest. Geht aufs Haus.')}}}}
function tankZeile(c){let f=1-c.tank,p=Math.ceil(f*LITER);return {name:'Volltanken',info:Math.round(c.tank*LITER)+' von '+LITER+' Litern'+(f<.02?' · randvoll':''),wert:f<.02?'':kosten(p),tu(){if(f<.02)return;if(S.cash>=p){zahle(p);c.tank=1;info('Voll bis zum Hals.')}else if(S.cash>=5){c.tank=min(1,c.tank+S.cash/LITER);S.cash=0;geraeusch('kasse');info('Für dein ganzes Vermögen. Reicht.')}else{c.tank=max(c.tank,.2);info('Blank? Zehn Liter auf den Deckel. Aber nur heute. Wie immer.')}if(c===getaway)inGelb()}}}
function tankTafel(o,c){return {titel:o.name,wagen:c,text:()=>autoText(c)+': Tank '+Math.round(c.tank*100)+' %, Schaden '+Math.round(c.schaden*100)+' %.',zeilen(){let t=tankZeile(c),r=repZeile(c),p=(c.tank<.98?Math.ceil((1-c.tank)*LITER):0)+reparaturPreis(c);return [{name:'Einmal alles',info:'tanken und reparieren, Enter genügt',wert:kosten(p),tu(){if(!p){info('Alles voll, alles heil.');return}if(S.cash>=p){zahle(p);c.tank=1;heile(c);info('Voll und heil. Gute Fahrt, Peitscher.')}else{t.tu();r.tu()}}},t,r,{name:'Scheiben und Lack abwischen',info:c.dreck>.05?'Eimer, Schwamm, Liebe':'Glänzt schon',wert:c.dreck>.05?'5 €':'',tu(){if(c.dreck>.05&&zahle(5)){c.dreck=0;zeigeZustand(c);info('Man sieht wieder raus.')}}},{name:'Kaffee und Mettbrötchen',info:'füllt dich auf statt den Wagen',wert:'4 €',tu(){if(zahle(4)){P.hp=P.en=100;info('Zwiebeln extra. Du riechst jetzt nach Arbeit.')}}},RAUS(c),FERTIG]}}}
function waschTafel(o,c){return {titel:'Waschstraße',wagen:c,text:()=>c.dreck>.5?'Ist das Lack oder Acker?':'Fenster zu, Antenne rein.',zeilen:()=>[{name:'Einmal durch',info:c.dreck>.05?'Dreck '+Math.round(c.dreck*100)+' %':'Schon sauber. Geht trotzdem, ist schön.',wert:'8 €',tu(){if(zahle(8)){zu();waesche={c,t:0,von:c.dreck};geraeusch('schalter')}}},RAUS(c),FERTIG]}}
// Waschgang: zwei stehende und eine liegende Bürste fahren einmal vor und zurück
let waesche=null,buersten=null
function buerstenBau(){let t=G.scene,g=new T.Group(),m=[0xc22a2a,0x1d5fae].map(c=>new T.MeshLambertMaterial({color:c})),geo=new T.CylinderGeometry(.42,.42,1,14,1);g.userData.l=[];for(let i=0;i<3;i++){let b=new T.Group();for(let k=0;k<5;k++){let z=new T.Mesh(geo,m[k%2]);z.scale.set(k%2?1:.86,.42,k%2?.86:1);z.position.y=(k-2)*.42;b.add(z)}if(i<2)b.position.set(i?1.42:-1.42,1.1,0);else{b.rotation.z=PI/2;b.position.set(0,2.05,0)}g.add(b);g.userData.l.push(b)}t.add(g);return g}
function waschen(dt){let w=waesche,c=w.c,D=5.2;if(P.car!==c||auftrag()){c.halt=false;waesche=null;if(buersten)buersten.visible=false;return}buersten??=buerstenBau();w.t+=dt;c.halt=true;c.speed=0;let u=sin(c.angle),z=-cos(c.angle),f=cos(min(1,w.t/D)*PI*2)*2.3;buersten.visible=true;buersten.position.set(c.x+u*f,c.y,c.z+z*f);buersten.rotation.y=-c.angle;let [a,b,o]=buersten.userData.l;a.rotation.y+=dt*9;b.rotation.y-=dt*9;o.rotation.x+=dt*9
c.dreck=w.von*max(0,1-w.t/D);zeigeZustand(c);if((w.p=(w.p||0)-dt)<=0){w.p=.07;let s=(random()-.5)*2.4;FS()?.puff?.(c.x+u*f-z*s,c.y+.6+random()*1.3,c.z+z*f+u*s,.5,.96);G.burst?.(.09,.02,3200,0,'bandpass')}
if(w.t>=D){waesche=null;buersten.visible=false;c.halt=false;c.dreck=0;c.sauber=600;zeigeZustand(c);P.hp=min(100,P.hp+20);if(c===getaway)inGelb();say('Blitzblank. Sauber verkauft es sich besser.',2.6)}}
function werkstattTafel(o,c){let handel={p:0,mal:1,runden:0,aus:false},gelb=c===getaway,seite='',v=vorliebe(o),lackI=0
const verk=()=>{let a=angebot(o,c);a.p=f5(a.p*handel.mal);return a}
const feilsch=(plus,chance)=>()=>{if(handel.aus)return;handel.runden++;if(random()<chance+min(.15,(K.kunden[o.name]||0)*.03)){handel.mal*=1+plus;if(handel.runden>=2)handel.aus=true;info(wirt(o)+': „'+pick(HANDEL_JA)+'“')}else{handel.mal*=1-plus*.4;handel.aus=true;info(wirt(o)+': „'+pick(HANDEL_NEIN)+'“')}}
const T0=()=>[...(gelb?[{name:'Verkaufen',info:'Den Gelben? Eher friert die Hölle zu.',wert:'',tu(){info('Der Gelbe ist Familie. Familie verkauft man nicht.')}}]:(()=>{let a=verk();return [{name:'Verkaufen',info:a.l.join(' · ')||'Fairer Kurs für '+KLASSE[TYPEN[c.typ].klasse],wert:zahl(a.p)+' €',tu(){let p=a.p;zu();verkaufe(o,c,p,a.g)}},...(handel.aus?[]:[{name:'„Da geht noch was, Bruder.“',info:'etwas mehr verlangen, klappt meistens',wert:'+ 8 %',tu:feilsch(.08,.68)},{name:'„Willst du mich beleidigen?“',info:'viel mehr verlangen, klappt selten',wert:'+ 22 %',tu:feilsch(.22,.3)}])]})()),
repZeile(c),
...(gelb?[{name:'Tunen und lackieren',info:'die ganze Werkstatt für den Gelben',wert:'K',tu(){zu();setTimeout(()=>FS().auf(),30)}}]:[{name:'Umlackieren: ‹ '+LACKE[lackI][0]+' ›',info:(farbwort(LACKE[lackI][1])===v.farbe?wirt(o)+' mag die Farbe · ':'')+'neue Farbe, neue Schilder, keine Fragen',wert:'<u style="background:#'+LACKE[lackI][1].toString(16).padStart(6,'0')+'"></u> 60 €',seite(d){lackI=(lackI+d+LACKE.length)%LACKE.length},tu(){if(!zahle(60))return;kleide(c,c.typ,LACKE[lackI][1]);c.heiss=false;if(P.heat&&P.heat<=3)P.heat=0;handel.mal=max(.9,handel.mal);info('Trocknet noch. Offiziell war der immer schon so.');if(c.mein)Object.assign(c.mein,satz(c))}},
c.mein?{name:'In die Garage stellen',info:'das Handy bringt ihn dir überall hin',wert:'',tu(){zu();G.blende(.5);let n=TYPEN[c.typ].name;parkeEin(c);say(n+' steht trocken. T ruft den Gelben.',3);G.save()}}:{name:'Behalten',info:'saubere Papiere · Garage '+K.garage.length+' von '+PLATZ,wert:zahl(f5(TYPEN[c.typ].wert*.18))+' €',tu(){if(K.garage.length>=PLATZ){info('Die Garage ist voll. Verkauf erst einen.');return}if(!zahle(f5(TYPEN[c.typ].wert*.18)))return;let g={nr:K.nr++,...satz(c),heiss:false,draussen:true};c.heiss=c.klau=false;c.mein=g;K.garage.push(g);merkDabei();info('Gehört jetzt dir. Schon immer gewesen.')}},
...(c.mein?[{name:'Tunen',info:'Motor, Reifen, Bremsen, Turbo, Fahrwerk',wert:'<span class="st">'+'■'.repeat(rest(c)/4|0)+'□'.repeat(5-(rest(c)/4|0))+'</span>',tu(){seite='tun';let O=FS().offen;O.i=0}}]:[])]),RAUS(c),FERTIG]
const tun=()=>[...FS().TEILE.map(t=>{let l=c.teile??={motor:0,reifen:0,bremsen:0,turbo:0,fahrwerk:0},n=l[t.id],p=t.preis[n]&&Math.round(t.preis[n]*.8);return {name:t.name,info:t.stufen[n]+(p?' → '+t.stufen[n+1]:' · mehr geht nicht'),wert:'<span class="st">'+'■'.repeat(n)+'□'.repeat(4-n)+'</span><br>'+(p?zahl(p)+' €':'Maximum'),tu(){if(p&&zahle(p)){l[t.id]++;c.fw=werte(c);Object.assign(c.mein,satz(c));info(t.name+': '+t.stufen[n+1]+'.')}}}}),{name:'Zurück',info:'',wert:'',tu(){seite=''}}]
return {titel:o.name,wagen:c,text:()=>wirt(o)+': „'+(GRUSS[hash(o.name+K.zahl.verkauft)%GRUSS.length])+'“ Mag '+KLASSE[v.mag]+', am liebsten in '+v.farbe+'.',zeilen:()=>seite==='tun'?tun():T0()}}
function oeffne(o,c=P.car){if(o.art==='werkstatt')K.besucht=1;c.typ??=0;c.farbe??=WEISS;return FS()?.tafel?.({tanke:tankTafel,werkstatt:werkstattTafel,waschen:waschTafel}[o.art](o,c))}
const RUF={tanke:'Tanken und reparieren',werkstatt:'Werkstatt',waschen:'Waschen'}
function anOrt(){if(waesche){act('Kein Aussteigen im Schaum');return true}if(P.mode!=='car'||!P.car||!frei()||FS()?.sperre)return false;let o=hier;if(!o||o===stumm||abs(P.car.speed)>3)return false;act(RUF[o.art]+' · '+o.name);if(tap.KeyE){tap.KeyE=0;P.car.speed=0;oeffne(o)}return true}

// ---------- Autobörse: Handy-App und Pausenmenü ----------
let ziel=null,weg_=null,wegT=0
function fuehre(o){ziel={x:halt(o).x,z:halt(o).z,name:o.name};weg_=null;wegT=0;say('Weg nach '+o.name+' ist gelegt.',2.4);if(P.mode==='car')zeigWeg()}
function zeigWeg(){if(!ziel||auftrag()||P.mode!=='car'||P.raum)return null;if(d2(ziel,P)<16){ziel=weg_=null;return null}
if(weg_){let d=1e9,i0=0;weg_.forEach((p,i)=>{let n=hyp(p[0]-P.x,p[1]-P.z);if(n<d){d=n;i0=i}});if(d<45||weg_.length<3){if(i0>1)weg_=weg_.slice(i0-1);return weg_}}
weg_=W.route({x:P.x+P.vx*.6,z:P.z+P.vz*.6},ziel)?.pts||null;return weg_}
function boerse(e,zurueck,nach){let male=()=>{e.replaceChildren();let st=el('style');st.textContent='.kb{font:15px/1.35 Arial;color:#dfe3ee}.kb h3{font:19px/1 Bar,Arial;color:#ffdc39;margin:14px 0 5px}.kb p{margin:2px 0 6px}.kb button{display:grid;grid-template-columns:1fr auto;width:100%;gap:0 10px;text-align:left;margin:4px 0;padding:7px 10px;font-size:16px}.kb button small{grid-column:1/3;font:12.5px Arial;letter-spacing:0;opacity:.8}.kb button em{font-style:normal}';e.append(st);let b=el('div','kb');e.append(b)
let kopf=t=>b.append(el('h3','',t)),kn=(t,i,r,tu)=>{let k=el('button');k.append(el('span','',t),el('em','',r||''),el('small','',i));k.onclick=()=>{let x=tu();if(x===0)return;male()};b.append(k)},hin=(o,tx)=>()=>{fuehre(o);nach?.();return tx},m=t=>b.append(el('p','',t))
if(!frei()){m('Erst der Auftrag, dann das Geschäft.');if(zurueck)kn('Zurück','','',()=>{zurueck();return 0});return}
kopf('Gesucht');for(let g of gesuche()){let o=alleOrte().find(o=>o.name===g.name)||g;kn(gText(g),g.name+' · '+strecke(o)+' · noch '+Math.max(1,Math.round((g.bis-K.uhr)/60))+' Minuten','bis '+zahl(f5(TYPEN[g.typ].wert*g.mal*vorliebe(g).grund))+' €',hin(o))}
let c=P.mode==='car'&&P.car!==getaway?P.car:letzter;if(c?.live&&c.typ!==undefined){let l=naechste('werkstatt',14).map(o=>[o,angebot(o,c).p]).sort((a,b)=>b[1]-a[1]).slice(0,3);kopf('Für deinen '+TYPEN[c.typ].name+' zahlen');for(let [o,p] of l)kn(o.name,(o.strasse?o.strasse+' · ':'')+strecke(o)+' · mag '+KLASSE[vorliebe(o).mag],zahl(p)+' €',hin(o))}
kopf('In der Nähe');for(let a of ['tanke','werkstatt','waschen']){let o=naechste(a)[0];if(o)kn(o.name,{tanke:'Tanken und reparieren',werkstatt:'Verkaufen, lackieren, behalten',waschen:'Waschen'}[a]+(o.strasse?' · '+o.strasse:''),strecke(o),hin(o))}
kopf('Garage · '+K.garage.length+' von '+PLATZ);if(!K.garage.length)m('Leer. In jeder Werkstatt gibt es saubere Papiere: „Behalten“.');for(let g of K.garage)kn(nenne(g),'Tank '+Math.round(g.tank*100)+' % · Schaden '+Math.round(g.schaden*100)+' %'+(g.draussen?' · steht draußen':''),'Bringen',()=>{let x=hole(g);if(x)say(x,2.4);else nach?.();return x?1:0})
kopf('Wagenkunde · '+Object.keys(K.typen).length+' von '+TYPEN.length);m(TYPEN.map((t,i)=>K.typen[i]?t.name:t.selten?'???':t.name+' fehlt').join(' · '));m(K.zahl.verkauft+' verkauft, '+zahl(K.zahl.verdient)+' € verdient. Alle Sorten bringen 3.000 €.')
if(ziel)kn('Wegführung beenden',ziel.name,'',()=>{ziel=weg_=null});if(zurueck)kn('Zurück','','',()=>{zurueck();return 0})};male()}
;(G.apps??=[]).push({id:'autoboerse',name:'Autobörse',farbe:'#ffb52e',info:()=>{let g=gesuche()[0];return 'Gesucht: '+gText(g)},oeffne:(e,zurueck)=>boerse(e,zurueck)})

// ---------- Anzeige ----------
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#kl-auto{right:calc(var(--p) + 226px);bottom:calc(var(--p) + 50px);width:86px;font:11px/1.1 Bar,Arial}#kl-auto span{display:grid;grid-template-columns:34px 1fr;gap:5px;align-items:center;margin-top:3px}#kl-auto i{display:block;height:5px;background:#0008}#kl-auto u{display:block;height:100%;background:#ffdc39}#kl-auto .rot u{background:#ff4b4e}#kl-auto .s u{background:#8fd0ff}
#kl-schloss{left:50%;top:56%;transform:translateX(-50%);width:min(380px,70vw);background:#14131be8;border-left:5px solid var(--y);padding:12px 18px;text-align:center;font:17px Bar}#kl-schloss div{position:relative;height:20px;background:#2b3350;margin-top:9px}#kl-schloss i{position:absolute;top:0;bottom:0;background:#39c46f}#kl-schloss b{position:absolute;top:-6px;bottom:-6px;width:4px;margin-left:-2px;background:#fff}#kl-schloss.weh{border-color:#ff4b4e}
@media(max-width:900px),(max-height:620px){#kl-auto{right:calc(var(--p) + 166px);bottom:calc(var(--p) + 48px);width:74px}}`}))
const HUD={};for(let k of ['auto','schloss']){let e=el('div');e.id='kl-'+k;e.hidden=true;document.getElementById('hud').append(e);HUD[k]=e}
HUD.auto.innerHTML='<span>TANK<i><u></u></i></span><span class="s">HEIL<i><u></u></i></span>';HUD.schloss.innerHTML='<em style="font-style:normal"></em><div><i></i><b></b></div>'
const zeig=(e,v)=>{if(e.hidden===v)e.hidden=!v}
const ring=new T.Mesh(new T.RingGeometry(2.7,3.1,40),new T.MeshBasicMaterial({color:0xffb52e,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));ring.rotation.x=-PI/2;ring.visible=false;G.scene.add(ring)

let sekT=0,start=false,reserve=false,lx=0,lz=0,qualmT=0,vorQ=null
const api={get schloss(){return schloss},get waesche(){return waesche},get griff(){return griff},get hier(){return hier},get ziel(){return ziel},get letzter(){return letzter},daten:K,TYPEN,test:false,alleOrte,halt,naechste,angebot,wert,vorliebe,gesuche,farbwort,parkTyp,oeffne,starteSchloss,stich,nadel,ziehRaus,verkaufe,hole,lade,kleide,frisch,zeigeZustand,neuerWagen,boerse,fuehre,merkDabei,freierPlatz,stelle,
klau,zuerst:anOrt,
tick(dt){if(auto())return;K.uhr+=dt
if(!start){start=true;alleOrte();if(!auftrag())lade()}
// Neu eingesetzter Verkehr bekommt Typ, Lack, Zustand; eigene Wagen gehen von selbst zurück in die Garage
for(let c of traffic)if(c!==getaway&&!c.polizei){if(c.mein&&(!c.live||!c.stolen)){c.mein.draussen=false;c.mein=null;if(letzter===c)letzter=null;K.dabei=null}let l=c.live&&!c.stolen;if(l&&!c._l)neuerWagen(c);if(l)c.klau=false;c._l=c.live}
for(let i=zeugen.length;i--;){let z=zeugen[i];if((z.t-=dt)<=0){zeugen.splice(i,1);if(z.a._klAlt)z.a.halt=z.a._klAlt;z.a._klAlt=null;z.a.plausch=0;if(!z.froh)z.a.flee=7}}
if(schloss){schloss.t+=dt;if(P.mode!=='foot'||P.raum||auftrag())schloss=null}
if(waesche)waschen(dt)
if(griff){let g=griff;P.x+=(g.x-P.x)*min(1,dt*12);P.z+=(g.z-P.z)*min(1,dt*12);P.vx=P.vz=0;g.c.speed=0;if((g.t-=dt)<=0){griff=null;if(P.mode==='foot'){fahrerRaus(g.c,g.froh);nimm(g.c,!g.froh,g.froh?'Der war froh, ihn los zu sein.':'')}}}
let c=P.mode==='car'?P.car:null
if(c){c.tank??=c===getaway?1:.7;c.schaden??=0;c.dreck??=0;if(!ruhig()){let d=hyp(c.x-lx,c.z-lz);if(d<5){let a=c.tank;c.tank=max(0,a-d/REICH*(c.turbo?1.8:1));if(a>.15&&c.tank<=.15||a>0&&!c.tank){let o=naechste('tanke')[0];say((c.tank?'Reserve! ':'Tank leer. Er rollt aus Mitleid weiter. ')+(o?'Nächste Tanke: '+o.name+', '+strecke(o)+'. Handy: Autobörse führt hin.':''),4.5)}
if(!(c.sauber>0))c.dreck=clamp(c.dreck+(S.welt.wetter==='regen'?-d/9000:d/16000),0,1);else c.sauber-=dt}}
lx=c.x;lz=c.z;if(c.schaden>.75&&!ruhig()&&(qualmT-=dt)<=0){qualmT=.14;let u=sin(c.angle),z=-cos(c.angle);FS()?.puff?.(c.x+u*1.9,c.y+.95,c.z+z*1.9,.5,.28)}
if(!c.tank||ruhig()!==vorQ){vorQ=ruhig();c.fw=werte(c)}}
if((sekT-=dt)<=0){sekT=.4;let b=null,bd=1e9;for(let o of alleOrte()){let d=d2(o,P);if(d<90){let n=min(d2(halt(o),P),max(0,d-4));if(n<bd){bd=n;b=o}}}nahe=bd<75?b:null;hier=bd<9?b:null;if(stumm&&(!b||b!==stumm||bd>15))stumm=null;for(let k in K.satt)if((K.satt[k]-=.4/600)<=0)delete K.satt[k]
if(c){c.fw=werte(c);if(c!==getaway&&c!==letzter&&(c.klau||c.mein))letzter=c;zeigeZustand(c);if(c===getaway)inGelb()}else if(getaway.live&&getaway.tank<.12)getaway.tank=.12// der Gelbe bleibt nie ganz trocken liegen
merkDabei()}},
aktion(){if(P.mode!=='foot'||!frei()||P.raum||!nahe||nahe.art!=='werkstatt'||d2(halt(nahe),P)>5)return false;let o=nahe,v=vorliebe(o);act('Mit '+wirt(o)+' reden');if(tap.KeyE){tap.KeyE=0;let g=gesuche().find(g=>g.name===o.name);G.untertitel(null,wirt(o)+': „'+(g?'Ich such dringend: '+gText(g)+'. Zahl ich gut für.':'Bring mir '+KLASSE[v.mag]+', am besten in '+v.farbe+'. Mit '+KLASSE[v.nicht]+' brauchst du mir nicht kommen.')+'“',5)}return true},
weg:()=>zeigWeg(),
radar(){let l=[];if(ziel)l.push({x:ziel.x,z:ziel.z,farbe:'#ffb52e',s:10});if(letzter?.live&&P.car!==letzter)l.push({x:letzter.x,z:letzter.z,farbe:'#fff',s:7});return l},
karte(c,X,Z){if(!ziel)return;c.save();c.strokeStyle='#ffb52e';c.lineWidth=5;c.beginPath();c.arc(X(ziel.x),Z(ziel.z),15,0,7);c.stroke();c.restore()},
bild(){let f=nahe&&!G.movie&&!P.raum&&frei();ring.visible=!!f;if(f){let h=halt(nahe);ring.position.set(h.x,(h.y??W.height(h.x,h.z))+.09,h.z)}
if((schloss||griff)&&!P.raum&&P.mode==='foot'){let h=G.figur('lakuee');h.geste='schrauben';let o=schloss?.ob||griff?.c;if(o)h.angle=Math.atan2(o.x-P.x,P.z-o.z)}},
hud(){let c=P.mode==='car'?P.car:null;zeig(HUD.auto,!!c&&!auto());if(c&&!HUD.auto.hidden){let [a,b]=HUD.auto.children,t=Math.round((c.tank??1)*100),h=Math.round((1-(c.schaden||0))*100);if(a._w!==t){a._w=t;a.querySelector('u').style.width=t+'%';a.className=t<=15?'rot':''}if(b._w!==h){b._w=h;b.querySelector('u').style.width=h+'%';b.className=h<=25?'s rot':'s'}}
zeig(HUD.schloss,!!schloss);if(schloss){let s=schloss,[t,d]=HUD.schloss.children;t.textContent='Drück E, wenn der Dietrich im Grünen ist';d.children[0].style.left=(s.mitte-s.breit/2)*100+'%';d.children[0].style.width=s.breit*100+'%';d.children[1].style.left=nadel(s)*100+'%';HUD.schloss.className=s.fehl?'weh':''}},
menue(e){let d=el('details','fs-liste');d.append(el('summary','','Autobörse und Garage'));let l=el('div');d.append(l);d.ontoggle=()=>{if(d.open&&!l.firstChild)boerse(l,null,()=>G.pause(false))};e.append(d)}}
G.klauen=api;return api}
