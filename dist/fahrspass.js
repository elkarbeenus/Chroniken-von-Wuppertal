// Fahrgefühl, Drift, Rennen, Tuning. Wird von funk.js geladen, G = globalThis.WESTEND
// Die Fahrphysik selbst steht in funk.js (wheel), hier liegen Fahrwerte, Punkte, Spuren, Rennen und die Werkstatt (K).
import {group,box,cyl,flat,bake,texture} from './world.js'
const {sin,cos,hypot:hyp,PI,min,max,abs,random}=Math,clamp=(n,a,b)=>max(a,min(b,n)),wrap=a=>Math.atan2(sin(a),cos(a)),d2=(a,b)=>hyp(a.x-b.x,a.z-b.z),pick=a=>a[random()*a.length|0]
const zahl=n=>Math.round(n).toLocaleString('de-DE'),uhr=t=>(t/60|0)+':'+(t%60).toFixed(1).padStart(4,'0').replace('.',',')
const MED=['','Bronze','Silber','Gold'],MFARB=['#8b93a8','#d08a4a','#c9d3e0','#ffdc39']
// ---------- Werkstattliste ----------
const TEILE=[
{id:'motor',name:'Motor',stufen:['1989er Serienherz','Offener Luftfilter','Nockenwelle vom Hinterhof','Ayhmeds Spezialchip','Peitsch-Aggregat'],preis:[300,700,1500,3000]},
{id:'reifen',name:'Reifen',stufen:['Baumarkt, rund','Fast neu','Sportgummi','Semi-Slicks','Klebt wie Kaugummi'],preis:[200,500,1100,2200]},
{id:'bremsen',name:'Bremsen',stufen:['Hoffnung','Frische Beläge','Belüftete Scheiben','Vier Kolben','Anker geworfen'],preis:[150,400,900,1700]},
{id:'turbo',name:'Turbo',stufen:['Pustet nett','Großer Lader','Doppelt geladen','Lachgas (nicht lachen)','Schwebebahn-Verfolger'],preis:[300,800,1600,3200]},
{id:'fahrwerk',name:'Fahrwerk',stufen:['Hüpfburg','Straffe Federn','Sportfahrwerk','Gewinde, tief','Bordsteinfeind'],preis:[200,500,1000,2000]}]
const LACK=[['Dottergelb',0xffc21a],['Kirmesrot',0xd3202c],['Feuerwache',0xff3b1f],['Glühwein',0x7a1230],['Apfelsine',0xff7a18],['Senf mittelscharf',0xc79a1a],['Giftgrün',0x5fd12a],['Nordpark',0x1f7a3d],['Schwebebahntürkis',0x1fb5a8],['Wupper bei Sonne',0x2f8fc4],['Wupper bei Regen',0x35546b],['Blaumann',0x1d3fae],['Nachtschicht',0x141a3a],['Lila Pause',0x7a3fd0],['Kaugummi',0xff5fa8],['Omas Tapete',0xc98a9a],['Milchkaffee',0xb89272],['Kohlenkeller',0x17181d],['Schiefer',0x4a515c],['Regenwolke',0x8e98a4],['Frisch gespült',0xf2f4f5],['Büdchenbeige',0xe2d3b0],['Kupferdach',0x3fa07c],['Rost, aber gewollt',0x8a4a24]]
const LICHT=[['Aus',0],['Türkis',0x20ffe0],['Lila',0xa040ff],['Pink',0xff3aa8],['Blau',0x2a70ff],['Grün',0x40ff50],['Rot',0xff2a20],['Bernstein',0xffa020],['Weiß',0xe8f0ff]]
const FLUEGEL=[['Ohne',0],['Lippe',200],['Bügelbrett',450],['Biertheke',900]]
const SCHILD=['W LK 1989','W UP 42','W EG 1','W UT 100','W IE 1','W ENN 5','W OW 7','W ILD 3']
// Fremde Wagen: jeder fährt sich anders. art = Form (autos.js), klasse und wert für klauen.js, g = Geschlecht, stifte = Schloss
export const TYPEN=[
{name:'Stadtfloh',g:'m',klasse:'klein',art:0,wert:240,stifte:2,oft:5,info:'klein, wendig, oben raus müde',kraft:12.6,vmax:38,grip:1,brems:1.05,turbo:.9,lenk:1.14,feder:.9},
{name:'Rostlaube',g:'f',klasse:'alt',art:0,wert:130,stifte:1,oft:4,info:'der TÜV weint, aber sie rollt',kraft:10.6,vmax:39,grip:.9,brems:.82,turbo:.85,lenk:1,feder:.6},
{name:'Familienkombi',g:'m',klasse:'familie',art:2,wert:340,stifte:2,oft:6,info:'Kofferraum voller Ausreden',kraft:11.4,vmax:43,grip:.96,brems:.95,turbo:.95,lenk:.92,feder:.75},
{name:'Heckschleuder',g:'f',klasse:'sport',art:1,wert:520,stifte:3,oft:3,info:'das Heck hat eine eigene Meinung',kraft:14.4,vmax:47,grip:.86,brems:1,turbo:1.1,lenk:1.06,feder:1.1},
{name:'Dienstwagen',g:'m',klasse:'edel',art:2,wert:560,stifte:3,oft:4,info:'bezahlt die Firma',kraft:13,vmax:49,grip:1.02,brems:1.1,turbo:1,lenk:.96,feder:1},
{name:'Tiefflieger',g:'m',klasse:'sport',art:1,wert:980,stifte:3,oft:2,info:'tief, laut, keine Rückbank',kraft:14.8,vmax:52,grip:1.08,brems:1.15,turbo:1.15,lenk:1.04,feder:1.5},
{name:'Chefsessel',g:'m',klasse:'edel',art:2,wert:860,stifte:3,oft:2,info:'Leder, Duftbaum, schlechtes Gewissen',kraft:13.8,vmax:50,grip:1,brems:1.08,turbo:1.05,lenk:.9,feder:.7},
{name:'Knutschkugel',g:'f',klasse:'alt',art:0,wert:1900,stifte:4,selten:1,info:'Omas erste Liebe, Baujahr damals',kraft:12,vmax:41,grip:1.04,brems:.9,turbo:1,lenk:1.2,feder:.55},
{name:'Bergisches Schlachtross',g:'n',klasse:'edel',art:2,wert:2400,stifte:4,selten:1,info:'zwei Tonnen Meinung, null Gnade',kraft:15.2,vmax:49,grip:1.06,brems:1.1,turbo:1.2,lenk:.94,feder:.9},
{name:'Nachtfalter',g:'m',klasse:'sport',art:1,wert:3200,stifte:4,selten:1,info:'gibt es offiziell gar nicht',kraft:16.2,vmax:56,grip:1.12,brems:1.2,turbo:1.3,lenk:1.06,feder:1.6}]
// ---------- Rennen ----------
// v = Spitze, k = Mut in Kurven, z = Zug, patzer = Fehler je Minute
const FAHRER={
volker:{name:'Vollgas-Volker',farbe:0xc22a2a,v:1.1,k:.86,z:1.15,patzer:2.4,spruch:'Kurven sind für Leute mit Zeit.'},
uschi:{name:'Kurven-Uschi',farbe:0x8a3fc4,v:.95,k:1.17,z:1,patzer:.6,spruch:'Gerade kann jeder, Schätzken.'},
bernd:{name:'Blitzer-Bernd',farbe:0x2f6fc4,v:1.05,k:1,z:1,patzer:.4,bremst:1,spruch:'Da vorne stand mal einer. 2009.'},
hilde:{name:'Oma Hildegard',farbe:0xe6dcc4,v:.95,k:1.02,z:.92,patzer:0,spruch:'Ich fahr nur schnell zum Bäcker.'},
rudi:{name:'Rückwärts-Rudi',farbe:0x3f8f4a,v:.99,k:.95,z:1.04,patzer:1.8,spruch:'Den Führerschein hab ich in echt. Fast.'},
jacky:{name:'Jacky Zylinder',farbe:0x20242c,v:1.03,k:1.06,z:1.08,patzer:1,spruch:'Sechs Töpfe, ein Deckel, kein Plan.'}}
const RENNEN=[
{id:'oelberg',name:'Ölberg, aber zackig',weg:['oelberg','luise','feuerwache'],tempo:.98,preis:220,wer:['hilde','rudi','bernd']},
{id:'uelle',name:'Volle Uelle',weg:['mirke','uellendahl'],tempo:1,preis:200,wer:['rudi','hilde','volker']},
{id:'zoo',name:'Zoomanöver',weg:['sonnborn','zoo','stadion'],tempo:.97,preis:240,wer:['uschi','rudi','bernd']},
{id:'vohwinkel',name:'Vohwinkeladvokaten',weg:['vohwinkel','vohwinkel_markt','sonnborn'],tempo:1,preis:280,wer:['volker','hilde','jacky']},
{id:'uni',name:'Semesterspurt',weg:['arrenberg','klinik','uni'],tempo:1,preis:320,wer:['jacky','bernd','rudi']},
{id:'barmen',name:'Kein Erbarmen',weg:['nordpark','barmen','opernhaus'],tempo:1.03,preis:340,wer:['uschi','volker','bernd']},
{id:'toelle',name:'Toelle Kiste',weg:['toelleturm','barmer_anlagen','opernhaus'],tempo:1.04,preis:380,wer:['uschi','jacky','rudi']},
{id:'schrott',name:'Schrott sei Dank',weg:['langerfeld','schrottplatz','oberbarmen'],tempo:.99,preis:400,wer:['volker','jacky','hilde']},
{id:'remscheid',name:'Remscheidungskampf',weg:['remscheid_hbf','remscheid','hasten'],tempo:1.07,preis:480,wer:['bernd','uschi','jacky']},
{id:'leitung',name:'Die lange Leitung',weg:['cronenberg','lichtscheid'],tempo:.87,preis:700,wer:['volker','uschi','jacky']}]
// ---------- Drift- und Sprungstellen ----------
// s: Treppen und Kuppen, anlauf = Startplatz beim Hinfahren; d: kurvige Straßen von x,z bis x2,z2
const sprung=(id,name,ax,az,bx,bz,ziele)=>{let l=hyp(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;return {id,art:'s',name,x:ax,z:az,ziele,anlauf:{x:ax-ux*44,z:az-uz*44,w:Math.atan2(ux,-uz)}}}
const STELLEN=[sprung('hansa','Hansatreppe, abwärts',31,-160,46,-156,[13,20,27]),sprung('schleswig','Schleswiger Luftweg',320,80,306,74,[8,11,13]),sprung('eiche','Eichenstraße ohne Straße',2371,-91,2334,-52,[12,20,28]),
{id:'boettinger',art:'d',name:'Boettinger Kringel',x:-2830,z:3194,x2:-2527,z2:3348,ziele:[600,1500,2600]},{id:'gelpe',art:'d',name:'Quer durch die Gelpe',x:644,z:5471,x2:1070,z2:5156,ziele:[600,1500,2600]},{id:'damaschke',art:'d',name:'Damaschke-Dreher',x:-1768,z:504,x2:-1934,z2:214,ziele:[250,550,1000]}]
export default G=>{
const {T,P,S,W,F,keys,tap,traffic,getaway,renner,scene,say,act,tone,burst,geraeusch,ORTE,camera}=G,FW=G.FW
const vor=(z,q)=>{for(let k in q)if(z[k]===undefined)z[k]=q[k];else if(q[k]&&typeof q[k]==='object'&&!Array.isArray(q[k]))vor(z[k],q[k]);return z}
const D=vor(S.fahr??={},{rekord:{drift:0,serie:0,sprung:0,gegen:0},rennen:{},stellen:{},teile:{motor:0,reifen:0,bremsen:0,turbo:0,fahrwerk:0},lack:0,licht:0,fluegel:0,schild:SCHILD[0],hat:{}})
const auto=()=>!!globalThis.WESTEND_AUTO&&!api.test,geld=n=>{S.cash+=n},el=(t,c,x)=>{let e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
const frei=()=>!G.Q?.aktiv&&!G.movie&&!G.credits&&!G.spielt&&!P.raum&&!G.job&&!auto()
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#fs-kette{right:var(--p);bottom:calc(var(--p) + 148px);text-align:right;font:20px/1.15 Bar;opacity:0;transition:opacity .25s;transform-origin:right bottom}#fs-kette.an{opacity:1}#fs-kette b{display:block;font:40px/1 Fat;color:var(--y)}#fs-kette i{display:block;height:4px;margin-top:5px;background:var(--y);margin-left:auto}#fs-kette.weg b,#fs-kette.weg i{color:#ff5b5e;background:none}
#fs-gang{right:calc(var(--p) + 178px);bottom:calc(var(--p) + 46px);font:30px Fat;color:#fff}#fs-gang small{display:block;font-size:12px}#fs-gang.turbo{color:#5dffff}
#fs-rennen{top:var(--p);left:50%;transform:translateX(-50%);display:flex;gap:26px;align-items:center;background:#111726d8;padding:9px 24px;border-bottom:3px solid var(--y);white-space:nowrap;font:19px Bar}#fs-rennen b{font:34px/1 Fat}#fs-rennen small{display:block;font-size:12px}
body.fs-r aside{visibility:hidden}
#fs-start{top:34%;left:50%;transform:translateX(-50%);font:clamp(70px,13vw,190px)/1 Fat;color:var(--y);text-shadow:0 6px 18px #000}
#fs-frage{left:50%;bottom:21%;transform:translateX(-50%);background:#14131bea;border-left:5px solid var(--y);padding:9px 18px;font-size:19px;text-align:center}#fs-frage small{display:block}
#fs-werk{position:absolute;inset:0 auto 0 0;width:min(480px,94vw);background:linear-gradient(90deg,#0e111cf2 82%,#0e111c00);padding:26px 60px 20px 26px;overflow:auto;z-index:2}#fs-werk h1{margin:0}#fs-werk p{margin:5px 0 12px;font:15px/1.4 Arial;color:#d5d9e4}#fs-werk button{display:grid;grid-template-columns:1fr auto;gap:1px 12px;width:100%;margin:5px 0;padding:8px 13px;text-align:left;font-size:18px}#fs-werk button small{font:13px Arial;color:#aeb6c8;letter-spacing:0;grid-column:1}#fs-werk button em{font-style:normal;grid-row:1/3;grid-column:2;align-self:center;text-align:right}#fs-werk button.an{background:var(--y);color:#111726}#fs-werk button.an small{color:#2a2f3f}#fs-werk .st{letter-spacing:2px}#fs-werk u{display:inline-block;width:20px;height:20px;vertical-align:-4px;margin-right:8px;border:2px solid #fff8}#fs-werk input{font:22px Fat;width:210px;padding:3px 9px;text-transform:uppercase}
.fs-liste{border-top:1px solid #fff3;margin:8px 0}.fs-liste summary{font:19px Bar;color:var(--y);padding:8px 4px;cursor:pointer}.fs-liste>div{max-height:32vh;overflow:auto}
@media(max-width:900px),(max-height:620px){#fs-kette{font-size:15px;bottom:calc(var(--p) + 105px)}#fs-kette b{font-size:27px}#fs-gang{right:calc(var(--p) + 125px);font-size:22px}#fs-rennen{gap:14px;padding:6px 14px;font-size:15px}#fs-rennen b{font-size:24px}}`}))
const HUD={};for(let k of ['kette','gang','rennen','start','frage']){let e=el('div');e.id='fs-'+k;e.hidden=true;document.getElementById('hud').append(e);HUD[k]=e}
const setze=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},zeig=(e,v)=>{if(e.hidden===v)e.hidden=!v}

// ---------- Fahrwerte ----------
function eigen(){let t=D.teile;return {kraft:FW.kraft+t.motor*1.15,vmax:FW.vmax+t.motor*2.6,grip:1+t.reifen*.05,brems:1+t.bremsen*.12,turbo:1+t.turbo*.16,lenk:1+t.fahrwerk*.025,feder:1+t.fahrwerk*.28}}
let sitz=null
function einstieg(c){sitz=c;if(!c)return;if(c===getaway){c.fw=eigen();return}let t=TYPEN[c.typ??=max(0,traffic.indexOf(c))%6];c.fw=G.auto?.werte?.(c)||t;if(!auto())say(t.name+' · '+t.info,3.2)}

// ---------- Eigenes Auto: Lack, Licht, Flügel, Schild ----------
const ORIG=0xffc21a,lackM=[],lackV=[],col=new T.Color(ORIG)
getaway.model.traverse(o=>{if(!o.isMesh)return;let m=o.material;if(m.color&&m.color.getHex()===ORIG&&!m.vertexColors){o.material=m.clone();lackM.push(o.material)}else if(m.vertexColors&&o.geometry.attributes.color){let a=o.geometry.attributes.color,l=[];for(let i=0;i<a.count;i++)if(abs(a.getX(i)-col.r)+abs(a.getY(i)-col.g)+abs(a.getZ(i)-col.b)<.02)l.push(i);if(l.length)lackV.push([a,l])}})
const fluegelM=new T.MeshPhongMaterial({color:ORIG,specular:0x888888,shininess:40}),anbau=group(getaway.model.children[0]||getaway.model)
function lacke(hex){col.setHex(hex);for(let m of lackM)m.color.copy(col);fluegelM.color.copy(col);for(let [a,l] of lackV){for(let i of l)a.setXYZ(i,col.r,col.g,col.b);a.needsUpdate=true}}
const fluegel=[null,1,2,3].map(n=>{if(!n)return null;let g=group(anbau);if(n===1)box(g,fluegelM,0,1.17,2.1,1.8,.06,.3).rotation.x=-.25;else{let h=n===2?1.42:1.62,w=n===2?1.9:2.25;box(g,fluegelM,0,h,2.02,w,.06,n===2?.42:.56).rotation.x=-.12;for(let s of [-1,1]){box(g,0x171728,s*.62,(h+1.05)/2,2,.07,h-1.02,.16);box(g,fluegelM,s*w/2,h+.02,2.02,.05,n===2?.24:.36,.6)}}g.visible=false;return g})
const scheinT=texture(128,128,c=>{let g=c.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.45,'#fffa');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,128,128)})
const scheinM=flat(0xffffff,scheinT,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.85,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),schein=new T.Mesh(new T.PlaneGeometry(3.7,6.4),scheinM);schein.rotation.x=-PI/2;schein.position.y=.07;schein.visible=false;getaway.model.add(schein)
const schildC=document.createElement('canvas');schildC.width=256;schildC.height=64;const schildT=new T.CanvasTexture(schildC);schildT.colorSpace=T.SRGBColorSpace;const schildM=flat(0xffffff,schildT)
for(let s of [1,-1]){let p=new T.Mesh(new T.PlaneGeometry(.54,.135),schildM);p.position.set(0,.49,s*2.335);if(s<0)p.rotation.y=PI;anbau.add(p)}
function schild(t){let c=schildC.getContext('2d');c.fillStyle='#f4f4ee';c.fillRect(0,0,256,64);c.strokeStyle='#16171d';c.lineWidth=5;c.strokeRect(2,2,252,60);c.fillStyle='#1c3fa8';c.fillRect(5,5,24,54);c.fillStyle='#16171d';c.textAlign='center';c.font='900 41px sans-serif';c.fillText(t,142,47,214);schildT.needsUpdate=true}
function ausstatten(v={}){let l=v.lack??D.lack,f=v.fluegel??D.fluegel,u=v.licht??D.licht;lacke(LACK[l]?.[1]??ORIG);fluegel.forEach((g,i)=>{if(g)g.visible=i===f});schein.visible=!!u;if(u)scheinM.color.setHex(LICHT[u][1]);schild(v.schild??D.schild);getaway.fw=eigen()}
ausstatten()

// ---------- Reifenspuren, Rauch, Flammen: feste Pools ----------
const NS=420,sp=new Float32Array(NS*12),spG=new T.BufferGeometry();{let ix=[];for(let i=0;i<NS;i++)ix.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);spG.setAttribute('position',new T.BufferAttribute(sp,3).setUsage(T.DynamicDrawUsage));spG.setIndex(ix)}
const spuren=new T.Mesh(spG,flat(0x0f0e13,null,{transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));spuren.frustumCulled=false;spuren.visible=false;scene.add(spuren)
let spN=0;const alt=[null,null]
function spur(c,an){for(let i of [0,1]){if(!an){alt[i]=null;continue}let s=i?.95:-.95,u=sin(c.angle),v=-cos(c.angle),x=c.x-u*1.46-v*s,z=c.z-v*1.46+u*s,a=alt[i];if(a&&hyp(x-a.x,z-a.z)<.45)continue
let dx=a?x-a.x:u,dz=a?z-a.z:v,l=hyp(dx,dz)||1,nx=-dz/l*.13,nz=dx/l*.13,y=F.ground(x,z,c.y+.6)+.035,n={x,z,e:[x-nx,y,z-nz,x+nx,y,z+nz]};if(a&&l<3){sp.set(a.e,spN*12);sp.set(n.e,spN*12+6);spN=(spN+1)%NS;spG.attributes.position.needsUpdate=true;spuren.visible=true}alt[i]=n}}
const NR=90,rp=new Float32Array(NR*3),rc=new Float32Array(NR*4),rg=new Float32Array(NR),rG=new T.BufferGeometry(),rauch=Array.from({length:NR},()=>({t:0}));rG.setAttribute('position',new T.BufferAttribute(rp,3).setUsage(T.DynamicDrawUsage));rG.setAttribute('color',new T.BufferAttribute(rc,4).setUsage(T.DynamicDrawUsage));rG.setAttribute('gross',new T.BufferAttribute(rg,1).setUsage(T.DynamicDrawUsage))
const rM=new T.PointsMaterial({map:scheinT,size:1,transparent:true,depthWrite:false,vertexColors:true});rM.onBeforeCompile=s=>{s.vertexShader='attribute float gross;\n'+s.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*gross;')}
const rauchP=new T.Points(rG,rM);rauchP.frustumCulled=false;rauchP.visible=false;scene.add(rauchP);let rN=0,rLeb=0
function puff(x,y,z,g,dunkel=.82,v=1){let r=rauch[rN++%NR];Object.assign(r,{t:1,x,y,z,g,h:dunkel,vx:(random()-.5)*1.6*v,vy:.7+random()*.8,vz:(random()-.5)*1.6*v})}
function rauchen(dt){rLeb=0;for(let i=0;i<NR;i++){let r=rauch[i];if(r.t>0){r.t-=dt*1.15;r.g+=dt*2.6;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;rLeb++}let a=max(0,r.t);rp[i*3]=r.x||0;rp[i*3+1]=r.y||-999;rp[i*3+2]=r.z||0;rc[i*4]=rc[i*4+1]=rc[i*4+2]=r.h||0;rc[i*4+3]=a*a*.34;rg[i]=a?r.g:0}
rauchP.visible=rLeb>0;if(rLeb)for(let k in rG.attributes)rG.attributes[k].needsUpdate=true}
const flamme=group(scene);for(let s of [-1,1]){let m=cyl(flamme,flat(0x6fe8ff,null,{transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}),s*.69,.315,2.62,.09,.6,7,.2);m.rotation.x=-PI/2;m.userData.skip=true}flamme.visible=false

// ---------- Punkte: Drift, Sprung, Haarscharf, Gegenverkehr ----------
const K={p:0,f:0,t:0,text:'',drift:0,ruhe:0,gegen:0,sprung:null,weg:0};let nahT=0,seiteT=0,links=false
function dazu(p,text){if(p<1)return;K.p+=p;K.f=min(8,K.f+1);K.t=2.8;K.text=text;tone(520+K.f*70,.09,.035,'triangle',0,1.2)}
function kasse(){let n=K.p*max(1,K.f);if(n>=400){let e=min(160,Math.round(n/70));geld(e);say((n>9000?pick(['Brudaaa, Weltklasse! ','Junge, der Asphalt kündigt! ']):n>3500?pick(['Sauber gepeitscht! ','Oha, Führerschein im Lotto gewonnen? ']):'')+zahl(n)+' Punkte · +'+e+' €',2.4)}if(n>D.rekord.serie){D.rekord.serie=Math.round(n);G.save()}K.p=K.f=K.t=0;K.text=''}
function patzer(){if(K.p*max(1,K.f)>600)say(pick(['Serie im Eimer. Die Wand war zuerst da.','Vergeigt! Die Punkte liegen auf der Straße.','Autsch. Das zahlt keine Versicherung.']),2);K.p=K.f=K.t=K.drift=K.gegen=0;K.weg=.6}
function punkte(c,dt){
let v=abs(c.speed),slip=abs(wrap(c.angle-(c.drift??c.angle))),luft=c.luft>0
if(c.stoss>7&&K.p+K.drift>0)patzer();if(c.stoss)G.auto?.stoss?.(c,c.stoss);c.stoss=0
if(slip>.24&&v>8&&!luft&&c.speed>0){let n=v*min(slip,1)*dt*11;K.drift+=n;K.ruhe=0;K.t=max(K.t,2);if(zone)zone.p+=n}else if(K.drift){K.ruhe+=dt;if(K.ruhe>.45){if(K.drift>60){dazu(K.drift,'Drift '+zahl(K.drift));if(K.drift>D.rekord.drift)D.rekord.drift=Math.round(K.drift)}K.drift=0}}
if(c.sprung&&c.sprung!==K.sprung){let s=K.sprung=c.sprung;if(s.zeit>.4&&s.weite>8&&s.weite<150){dazu(s.weite*14,'Sprung '+s.weite.toFixed(1).replace('.',',')+' m');if(s.weite>D.rekord.sprung)D.rekord.sprung=+s.weite.toFixed(1);satz(c,s)}if(s.hart>3)for(let i=0;i<min(8,s.hart);i++)puff(c.x+(random()-.5)*2,c.y+.2,c.z+(random()-.5)*2,.7,.6)}
let u=sin(c.angle),z0=-cos(c.angle)
if(v>13&&!c.bump)for(let l of [traffic,renner])for(let o of l)if(o!==c&&o.live&&o.model.visible){let x=o.x-c.x,z=o.z-c.z;if(abs(x)>5||abs(z)>5||abs(o.y-c.y)>2)continue;let f=x*u+z*z0,s=abs(x*z0-z*u),eng=cos(o.angle-c.angle)<-.4;if(abs(f)<1.6&&s>1.7&&s<3.1&&!(o.nahT>P_zeit)&&v-(o.speed||0)*cos(o.angle-c.angle)>9){o.nahT=P_zeit+4;o.nahP=P_zeit;nah.push({o,t:.35,eng})}}
for(let i=nah.length;i--;){let n=nah[i];if(c.bump||n.o.rempler){nah.splice(i,1);n.o.rempler=0}else if((n.t-=dt)<=0){nah.splice(i,1);dazu(n.eng?140:80,n.eng?'Haarscharf im Gegenverkehr!':'Haarscharf!')}}
if((seiteT-=dt)<=0){seiteT=.15;links=false;let r=W.roadAt(c.x,c.z,1);if(r&&r.r.kind>=2&&!r.r.one&&r.d<-1&&r.r.w>=6.5){let q=r.s,l=hyp(q.bx-q.ax,q.bz-q.az)||1,a=(q.bx-q.ax)/l,b=(q.bz-q.az)/l,g=u*a+z0*b;links=abs(g)>.8&&((c.x-q.ax)*-b+(c.z-q.az)*a)*Math.sign(g)<-.9}}
if(links&&v>15){K.gegen+=dt;if(K.gegen>1)K.t=max(K.t,1.5)}else if(K.gegen){if(K.gegen>1.6){dazu(K.gegen*70,'Geisterfahrer '+K.gegen.toFixed(1).replace('.',',')+' s');if(K.gegen>D.rekord.gegen)D.rekord.gegen=+K.gegen.toFixed(1)}K.gegen=0}
if(K.t>0&&!K.drift&&(K.t-=dt)<=0&&K.p)kasse()}
const nah=[];let P_zeit=0

// ---------- Strecken ----------
const plaetze={},start=id=>plaetze[id]??=(()=>{let o=ORTE[id],s=W.safe(o[1],o[2],1);return {x:s.x,z:s.z,angle:s.angle,y:W.ground(s.x,s.z)}})()
const grob=id=>plaetze[id]||{x:ORTE[id][1],z:ORTE[id][2]}
/** Fahrweg über mehrere Orte: ohne Wendestellen, alle 3 m ein Punkt, geglättet, mit Kurventempo */
function strecke(p){let l=[];for(let i=1;i<p.length;i++){let r=W.route(p[i-1],p[i]);if(!r)return null;l.push(...r.pts.slice(l.length?1:0).map(q=>[q[0],q[1]]))}
for(let i=1;i<l.length-1;i++)if(hyp(l[i-1][0]-l[i+1][0],l[i-1][1]-l[i+1][1])<1.5){l.splice(i,2);i=max(0,i-2)}
let q=[{x:l[0][0],z:l[0][1]}],rest=3;for(let i=1;i<l.length;i++){let [ax,az]=l[i-1],[bx,bz]=l[i],d=hyp(bx-ax,bz-az),s=rest;while(s<=d){q.push({x:ax+(bx-ax)*s/d,z:az+(bz-az)*s/d});s+=3}rest=s-d}
for(let n=0;n<3;n++)q=q.map((a,i)=>{let b=q[i-1],c=q[i+1];return b&&c?{x:(b.x+a.x*2+c.x)/4,z:(b.z+a.z*2+c.z)/4}:a})
q.forEach((a,i)=>{let b=q[max(0,i-1)],c=q[min(q.length-1,i+1)],n=hyp(c.x-b.x,c.z-b.z)||1;a.ux=(c.x-b.x)/n;a.uz=(c.z-b.z)/n;a.w=Math.atan2(a.ux,-a.uz)})
q.forEach((a,i)=>{let b=q[max(0,i-2)],c=q[min(q.length-1,i+2)];a.k=wrap(c.w-b.w)/12;a.v=Math.sqrt(13/max(abs(a.k),.004))});return {q,L:(q.length-1)*3}}
const lage=(r,s)=>{let i=clamp(s/3,0,r.q.length-1.001),n=i|0,t=i-n,a=r.q[n],b=r.q[n+1];return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,w:a.w+wrap(b.w-a.w)*t,ux:a.ux,uz:a.uz,n}}

// ---------- Tore und Startsäulen ----------
const torM=[flat(0xffdc39),flat(0xffa028,null,{transparent:true,opacity:.5})],zielT=texture(256,64,c=>{for(let x=0;x<16;x++)for(let y=0;y<4;y++){c.fillStyle=(x+y)%2?'#111':'#fff';c.fillRect(x*16,y*16,16,16)}}),zielM=flat(0xffffff,zielT,{side:T.DoubleSide})
const tore=[0,1].map(i=>{let g=group(scene),m=torM[i];for(let s of [-1,1]){box(g,m,s*4.4,2.1,0,.16,4.2,.16);box(g,m,s*4.4,.1,0,.7,.2,.7)}for(let k=-2;k<=2;k++){let a=box(g,m,k*1.7,4.5+(2-abs(k))*.22,0,1.5,.12,.12);a.rotation.z=-Math.sign(k)*.13}g.traverse(o=>{if(o.isMesh)o.castShadow=false});bake(g);g.visible=false;return g})
const banner=new T.Mesh(new T.PlaneGeometry(8.8,1.1),zielM);banner.position.y=4.1;tore[0].add(banner)
function torHin(g,p,ende){g.visible=!!p;if(!p)return;g.position.set(p.x,p.y,p.z);g.rotation.y=-p.w;if(g===tore[0])banner.visible=ende}
const saeulen=new Map(),symT={}
function zeichen(k){return symT[k]??=flat(0xffffff,texture(128,128,c=>{c.fillStyle='#10131df0';c.beginPath();c.arc(64,64,60,0,7);c.fill();c.lineWidth=7;c.strokeStyle={r:'#ffdc39',d:'#ff7a3a',s:'#5fe3d0'}[k];c.stroke();c.fillStyle='#fff'
if(k==='r')for(let x=0;x<6;x++)for(let y=0;y<4;y++){if((x+y)%2)continue;c.fillRect(30+x*11,34+y*11,11,11)}
if(k==='r')c.fillRect(26,30,5,70);if(k==='d'){c.lineWidth=9;c.strokeStyle='#fff';for(let o of [0,18]){c.beginPath();c.moveTo(34+o,96);c.bezierCurveTo(34+o,60,82+o,72,72+o,30);c.stroke()}}
if(k==='s'){c.beginPath();c.moveTo(24,92);c.lineTo(74,92);c.lineTo(74,62);c.fill();c.lineWidth=7;c.strokeStyle='#fff';c.beginPath();c.moveTo(66,46);c.quadraticCurveTo(88,20,104,56);c.stroke();c.beginPath();c.moveTo(110,42);c.lineTo(105,60);c.lineTo(90,52);c.fill()}}),{transparent:true,side:T.DoubleSide,depthWrite:false})}
function saeule(id,k,p){let s=saeulen.get(id);if(!s){let g=group(scene,p.x,p.y,p.z),f=k==='r'?0xffdc39:k==='d'?0xff7a3a:0x5fe3d0,m=new T.Mesh(new T.CylinderGeometry(k==='r'?4:2.4,k==='r'?4:2.4,.5,28,1,true),flat(f,null,{transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false})),b=new T.Mesh(new T.PlaneGeometry(2.2,2.2),zeichen(k));m.position.y=.3;b.position.y=4;g.add(m,b);saeulen.set(id,s={g,b,p})}return s}

// ---------- Rennen fahren ----------
let R=null,zone=null,frage=null,fragT=0
const best=id=>D.rennen[id]
const autos={};function rennwagen(id){if(!autos[id]){autos[id]=Object.assign(G.car(0,0,0,FAHRER[id].farbe),{live:false,y:0,renn:true});autos[id].model.visible=false;renner.push(autos[id])}return autos[id]}
function los(id){let r=RENNEN.find(r=>r.id===id);if(!r||R||!frei()&&!api.test)return false
let w=strecke(r.weg.map(start));if(!w){say('Die Straße ist weg. Frag nicht.',2);return false}
kasse();G.blende(.5);let q=lage(w,3);if(P.mode==='car'&&P.car){let c=P.car;c.x=P.x=q.x;c.z=P.z=q.z;c.y=P.y=W.ground(q.x,q.z,W.height(q.x,q.z)+1);c.angle=c.drift=P.yaw=q.w;c.speed=0}else G.stellWagen({x:q.x,z:q.z,y:W.ground(q.x,q.z,W.height(q.x,q.z)+1),angle:q.w})
P.look=0;P.en=100;G.warm()
let n=max(4,Math.round(w.L/270)),tore=[];for(let i=1;i<=n;i++){let s=i===n?w.L-4:w.L*i/n,p=lage(w,s);tore.push({s,x:p.x,z:p.z,w:p.w,y:W.ground(p.x,p.z,W.height(p.x,p.z)+1)})}
R={r,w,tore,nr:0,t:0,vor:3.6,s:3,letzte:3,fern:0,platz:4,fertig:0,gegner:r.wer.map((id,i)=>{let c=rennwagen(id),f=FAHRER[id];Object.assign(c,{live:true,s:11+i*8,off:i%2?1.5:-1.5,ziel:i%2?1.5:-1.5,speed:0,patz:0,patzT:20+random()*30,fertig:0,f,rempler:0,y:0,nahT:0});return c})}
for(let g of R.gegner)stelleHin(g,.1)
for(let c of traffic)if(c!==P.car&&d2(c,P)<90){c.live=false}
G.karte('Rennen',r.name,r.wer.map(i=>FAHRER[i].name).join(' · ')+' · '+(w.L/1000).toFixed(1).replace('.',',')+' km',2.6);let f=FAHRER[pick(r.wer)];G.funk([{wer:null,t:f.name+': „'+f.spruch+'“'}]);return true}
function stelleHin(c,dt){let p=lage(R.w,c.s),nx=-p.uz,nz=p.ux;c.x=p.x+nx*c.off;c.z=p.z+nz*c.off;let v=clamp((c.lx??c.off)-c.off,-.2,.2);c.lx=c.off;let w=p.w-v*1.2+(c.quer||0);c.angle=dt>=.1?w:c.angle+wrap(w-c.angle)*min(1,dt*9)
let d=d2(c,P);c.model.visible=d<320&&!P.raum;if(d<320){if(d>160||dt>=.1)c.y=W.ground(c.x,c.z,(dt>=.1?W.height(c.x,c.z):c.y)+1.5);G.seat(c,dt)}}
function gegnerFahren(c,dt){let f=c.f,q=R.w.q,i=min(q.length-1,c.s/3|0),tempo=R.r.tempo
if(c.fertig){c.speed*=Math.exp(-dt*.9);c.s=min(R.w.L-.5,c.s+c.speed*dt);stelleHin(c,dt);return}
// Gummiband: wer weit vorn ist, wird etwas müde, wer hinten liegt, wach
let band=1+clamp((R.s-c.s)/500,-.1,.13),vz=31.5*f.v*tempo*band;for(let n=0;n<22;n+=2){let a=q[min(q.length-1,i+n)],vk=a.v*f.k*(.72+.28*tempo)*band;vz=min(vz,Math.sqrt(vk*vk+2*13*n*3*.8))}
if((c.patzT-=dt)<=0){c.patzT=60/max(.01,f.patzer+(f.bremst?2:0))*(.6+random()*.8);c.patz=f.bremst&&random()<.75?1.1:1.5}
if(c.patz>0){c.patz-=dt;vz*=f.bremst?.5:.68;c.quer=f.bremst?0:sin(c.patz*8)*.4}else c.quer=(c.quer||0)*.9-clamp(q[i].k*c.speed*.05,-.3,.3)*.1*-1
// Platz machen: Verkehr, Kollegen und du
let u=q[i],nx=-u.uz,nz=u.ux,neu=clamp(u.k*-22,-1,1)*.8+((c.f.name.length%3)-1)*.8
for(let l of [traffic,renner,[P.car||P]])for(let o of l)if(o!==c&&o&&(o.live||o===P.car)){let x=o.x-c.x,z=o.z-c.z;if(abs(x)>22||abs(z)>22||abs(o.y-c.y)>3)continue;let vorn=x*u.ux+z*u.uz,s=x*nx+z*nz;if(vorn>-1&&vorn<6+c.speed*.55&&abs(s)<2.2&&(o.speed||0)<c.speed+1){neu=clamp(c.off+s+(s>0?-2.7:2.7),-3,3);if(abs(neu-c.off)<1.6&&vorn<7&&abs(s)<1.7)vz=min(vz,(o.speed||0)*max(0,cos(o.angle-c.angle))+2)}
let d=hyp(x,z);if(d<2.2&&d>.01&&l===traffic&&o!==P.car){o.x+=x/d*.3;o.z+=z/d*.3;o.speed*=.6;c.speed*=.93}}
c.ziel+=(neu-c.ziel)*min(1,dt*3);
if(c.rempler){c.rempler=0;let p=lage(R.w,c.s),x=c.x-p.x-nx*c.off,z=c.z-p.z-nz*c.off;c.off+=clamp(x*nx+z*nz,-.5,.5);c.s+=clamp(x*u.ux+z*u.uz,-.5,.5);c.ziel=c.off}
c.off=clamp(c.off+clamp(c.ziel-c.off,-3.4*dt,3.4*dt),-3.2,3.2)
c.speed+=clamp(vz-c.speed,-17*dt,11.5*f.z*max(.12,1-c.speed/(42*f.v))*dt);c.s+=max(0,c.speed)*dt;stelleHin(c,dt)
if(c.s>=R.w.L-5)c.fertig=R.t}
function rennen(dt){let c=P.car
if(P.mode!=='car'){R.raus=(R.raus||0)+dt;act('Zurück ins Auto! · '+max(0,Math.ceil(8-R.raus))+' s');if(R.raus>8||P.raum)return ende('Zu Fuß gewinnt man hier nichts.')}else R.raus=0
if(G.Q?.aktiv&&!api.test)return ende()
if(R.vor>0){let n=Math.ceil(R.vor-.6);R.vor-=dt;if(c){(R.auto=c).halt=true;P.en=100}if(n!==R.n&&n>0&&n<4){R.n=n;tone(440,.16,.07,'square',0,1)}if(R.vor<=.6){if(c)c.halt=false;R.vor=0;R.jetzt=1.1;tone(880,.5,.08,'square',0,1);burst(.4,.12,900)}for(let g of R.gegner)G.seat(g,dt);return}
if(R.jetzt>0)R.jetzt-=dt
if(!R.fertig)R.t+=dt;else if((R.fertig-=dt)<=0)return ende(null,true)
for(let g of R.gegner)gegnerFahren(g,dt)
if(R.fertig&&R.erg)return
let i0=R.s/3|0,b=1e9,bi=i0;for(let i=max(0,i0-12);i<min(R.w.q.length,i0+45);i++){let q=R.w.q[i],d=hyp(q.x-P.x,q.z-P.z);if(d<b){b=d;bi=i}}R.ab=b;if(b<30)R.s=bi*3
let t=R.tore[R.nr];if(t&&hyp(t.x-P.x,t.z-P.z)<11+(R.nr===R.tore.length-1?0:3)||t&&R.s>t.s&&R.s<t.s+35&&b<9){R.letzte=t.s;R.nr++;R.s=max(R.s,t.s);if(c)P.en=min(100,P.en+18);tone(740+R.nr*24,.12,.05,'triangle',0,1.3)
if(R.nr>=R.tore.length)return ziel()}
R.platz=1+R.gegner.filter(g=>g.fertig||g.s>R.s).length
if(b>45||t&&hyp(t.x-P.x,t.z-P.z)>R.w.L/R.tore.length*1.7+120)R.fern+=dt;else R.fern=0
if(R.fern>5){R.fern=1;say('Falsche Baustelle, Bruder. T setzt dich zurück auf die Strecke.',3)}}
function zurueck(){if(!R||R.vor>0||R.fertig||P.mode!=='car')return;let c=P.car,q=lage(R.w,max(3,R.letzte));G.blende(.35);c.x=P.x=q.x;c.z=P.z=q.z;c.y=P.y=W.ground(q.x,q.z,W.height(q.x,q.z)+1);c.angle=c.drift=P.yaw=q.w;c.speed=8;R.s=R.letzte;R.fern=0;G.warm();for(let o of traffic)if(o!==c&&d2(o,c)<14)o.live=false}
function ziel(){let r=R.r,p=1+R.gegner.filter(g=>g.fertig).length,m=max(0,4-p),alt=D.rennen[r.id]||{platz:9,zeit:0,med:0},neu=!alt.zeit||R.t<alt.zeit,preis=p===1?r.preis:p===2?r.preis*.55:p===3?r.preis*.3:15;if(m<=alt.med)preis*=.5;preis=Math.round(preis/5)*5
D.rennen[r.id]={platz:min(alt.platz,p),zeit:neu?+R.t.toFixed(1):alt.zeit,med:max(alt.med,m)};geld(preis);R.fertig=7;R.erg={p,m};R.platz=p;G.save();geraeusch('kasse');if(p===1)geraeusch('jubel')
G.karte(p+'. Platz'+(m?' · '+MED[m]:''),p===1?pick(['Gepeitscht!','Stadtmeister!','Tal gehört dir!']):p===4?pick(['Schöne Aussicht?','Mit Anhänger gefahren?']):pick(['Ehrenplatz!','Da geht noch was!']),uhr(R.t)+(neu&&alt.zeit?' · Bestzeit!':'')+' · +'+preis+' €',4.5)}
function ende(text,still){if(!R)return;for(let g of R.gegner){g.live=false;g.model.visible=false}if(R.auto)R.auto.halt=false;if(P.car)P.car.halt=false;R=null;for(let g of tore)g.visible=false;if(!still)say(text||'Rennen abgebrochen.',2.4)}

// ---------- Drift- und Sprungstellen ----------
const satzStelle=s=>D.stellen[s.id]||{wert:0,med:0}
function werte(s,w,text){let m=s.ziele.filter(z=>w>=z).length,a=satzStelle(s),neu=m>a.med,e=neu?[0,60,140,280].slice(a.med+1,m+1).reduce((x,y)=>x+y,0):0;D.stellen[s.id]={wert:max(a.wert,+w.toFixed(1)),med:max(a.med,m)};if(e){geld(e);geraeusch('kasse')}G.save();if(neu)G.karte(s.name,MED[m]+'!',text+' · +'+e+' €',3);else say(s.name+': '+text+(m<3?' · '+MED[m+1]+' ab '+zahl(s.ziele[m])+(s.art==='s'?' m':''):''),3)}
function satz(c,s){if(!frei()&&!api.test||R)return;let o=STELLEN.find(o=>o.art==='s'&&hyp(o.x-c.ax,o.z-c.az)<28);if(o)werte(o,s.weite,s.weite.toFixed(1).replace('.',',')+' m geflogen')}
function driftZone(c,dt){if(!zone){if(R)return;for(let s of STELLEN)if(s.art==='d'){let n=hyp(s.x-c.x,s.z-c.z)<9?0:hyp(s.x2-c.x,s.z2-c.z)<9?1:-1;if(n<0||s.sperr>P_zeit)continue;let a={x:s.x,z:s.z},b={x:s.x2,z:s.z2},w=strecke(n?[b,a]:[a,b]);if(!w)continue;let q=w.q[4];if(cos(wrap(q.w-c.angle))<.2||c.speed<5)continue;zone={s,w,p:0,t:0,i:0};say(s.name+' · Quer ist kürzer. Los!',2);tone(700,.2,.06);return}return}
zone.t+=dt;let b=1e9;for(let i=max(0,zone.i-5);i<min(zone.w.q.length,zone.i+30);i++){let q=zone.w.q[i],d=hyp(q.x-c.x,q.z-c.z);if(d<b){b=d;zone.i=i}}if(b>32||zone.t>90){zone.s.sperr=P_zeit+3;zone=null;say('Driftstelle verlassen.',1.6)}else if(zone.i>=zone.w.q.length-4){let z=zone;zone=null;z.s.sperr=P_zeit+6;werte(z.s,z.p,zahl(z.p)+' Driftpunkte')}}
const alle=()=>[...RENNEN.map(r=>({id:r.id,art:'r',name:r.name,med:best(r.id)?.med||0,...grob(r.weg[0]),r})),...STELLEN.map(s=>({...s,med:satzStelle(s).med}))]

// ---------- Werkstatt (K) ----------
let offen=null
const darfTunen=()=>P.raum?.id==='werkstatt'||P.mode==='car'&&P.car===getaway&&abs(P.car.speed)<1.5||P.mode==='foot'&&!P.raum&&getaway.live&&d2(getaway,P)<7
function zahle(n){if(S.cash<n){if(!offen)return false;say('');offen.info='Fehlen dir '+zahl(n-S.cash)+' €. Fahr Rennen, Bruder.';tone(160,.2,.05,'square');return false}S.cash-=n;geraeusch('kasse');return true}
const wechsel=(k,n,d)=>{offen.v[k]=((offen.v[k]??D[k])+d+n)%n;ausstatten(offen.v)}
function kaufe(k,id,preis){let i=offen.v[k]??D[k],h=k+i;if(i&&!D.hat[h]){if(!zahle(preis(i)))return;D.hat[h]=1}D[k]=i;delete offen.v[k];offen.info='Sitzt. Steht dir.';G.save();ausstatten(offen.v)}
const reihe=(k,l,preis)=>{let i=offen.v[k]??D[k],da=!i||D.hat[k+i];return {wert:(l[i][1]>9&&k!=='fluegel'?'<u style="background:#'+l[i][1].toString(16).padStart(6,'0')+'"></u>':'')+'‹ '+l[i][0]+' ›',info:i===D[k]?'Dran.':da?'Gehört dir · Enter montiert':'Enter kauft · '+preis(i)+' €'}}
const ZEILEN=()=>[...TEILE.map(t=>{let n=D.teile[t.id],p=t.preis[n];return {name:t.name,info:t.stufen[n]+(p?' → '+t.stufen[n+1]:' · mehr geht nicht'),wert:'<span class="st">'+'■'.repeat(n)+'□'.repeat(4-n)+'</span><br>'+(p?zahl(p)+' €':'Maximum'),tu(){if(!p)return;if(zahle(p)){D.teile[t.id]++;offen.info=t.name+': '+t.stufen[n+1]+'.';getaway.fw=eigen();G.save()}}}}),
{name:'Lack',...reihe('lack',LACK,()=>80),seite:d=>wechsel('lack',LACK.length,d),tu:()=>kaufe('lack',0,()=>80)},
{name:'Unterbodenlicht',...reihe('licht',LICHT,()=>250),seite:d=>wechsel('licht',LICHT.length,d),tu:()=>kaufe('licht',0,()=>250)},
{name:'Heckflügel',...reihe('fluegel',FLUEGEL,i=>FLUEGEL[i][1]),seite:d=>wechsel('fluegel',FLUEGEL.length,d),tu:()=>kaufe('fluegel',0,i=>FLUEGEL[i][1])},
{name:'Kennzeichen',info:'Pfeile blättern · Enter: selber tippen',wert:'‹ '+D.schild+' ›',seite(d){let i=SCHILD.indexOf(D.schild);D.schild=SCHILD[(i+d+SCHILD.length)%SCHILD.length];ausstatten(offen.v);G.save()},tu(){offen.tippt=true}},
{name:'Fertig',info:'K oder Escape',wert:'',tu:()=>zu()}]
function auf(){if(offen||G.movie||G.credits||G.spielt||R)return false;if(!darfTunen()){if(P.mode==='car'&&P.car!==getaway)say('An dem hier schraubt nur eine Werkstatt. K ist für den Gelben.',2.6);else if(P.mode==='car')say('Erst anhalten, dann schrauben.',2);else say('Schrauben geht am eigenen Auto oder in Lakrümelis Werkstatt.',2.6);return true}return tafel(null)}
/** Seitentafel mit kreisendem Auto. q = null: Tuning am Gelben, sonst {titel,text(),zeilen(),wagen} aus klauen.js */
function tafel(q){if(offen||G.movie||G.credits||G.spielt||R)return false
offen={q,w:el('div'),i:0,v:{},info:'',dreh:P.yaw+2.4,z:performance.now(),pad:{}};offen.w.id='fs-werk';document.body.append(offen.w);document.getElementById('hud').hidden=true;G.paused=true;document.exitPointerLock?.();male();requestAnimationFrame(schleife);return true}
function zu(){if(!offen)return;let q=offen.q;offen.w.remove();offen=null;q?.zu?.();ausstatten();for(let k in keys)keys[k]=0;document.getElementById('hud').hidden=false;G.paused=false;G.save();try{document.getElementById('screen').requestPointerLock()?.catch?.(()=>{})}catch{}}
function male(){let w=offen.w;w.replaceChildren(el('h1','',offen.q?offen.q.titel:'Werkstatt'),el('p','','Kontostand '+zahl(S.cash)+' €. '+(offen.info||offen.q?.text?.()||'Lakrümeli sagt: Was wackelt, war vorher schon so.')))
liste().forEach((z,i)=>{let b=el('button',i===offen.i?'an':'');b.innerHTML='<span></span><em>'+(z.wert||'')+'</em><small></small>';b.children[0].textContent=z.name;b.children[2].textContent=z.info||'';b.onclick=e=>{offen.i=i;let r=b.getBoundingClientRect();if(z.seite&&e.clientX>r.right-150&&e.clientX)z.seite(e.clientX>r.right-75?1:-1);else z.tu();if(offen)male()};w.append(b);if(i===offen.i&&!offen.tippt)b.scrollIntoView({block:'nearest'})})
if(offen.tippt){let e=el('input');e.maxLength=9;e.value=D.schild;let fertig=ok=>{if(!offen?.tippt)return;offen.tippt=false;let t=e.value.toUpperCase().replace(/[^A-ZÄÖÜ0-9 -]/g,'').trim();if(ok&&t){D.schild=t;G.save();ausstatten(offen.v)}male()};e.onkeydown=k=>{k.stopPropagation();if(k.code==='Enter')fertig(true);if(k.code==='Escape')fertig(false)};w.append(e);e.focus();e.select()}}
const liste=()=>{let l=offen.q?offen.q.zeilen():ZEILEN();offen.i=min(offen.i,l.length-1);return l}
function druck(k){if(offen.tippt)return;let l=liste(),z=l[offen.i];if(['Escape','KeyK','KeyP'].includes(k)){zu();return}if(k==='ArrowDown'||k==='KeyS')offen.i=(offen.i+1)%l.length;else if(k==='ArrowUp'||k==='KeyW')offen.i=(offen.i+l.length-1)%l.length;else if(k==='ArrowLeft'||k==='KeyA')z.seite?.(-1);else if(k==='ArrowRight'||k==='KeyD')z.seite?.(1);else if(['Enter','Space','KeyE'].includes(k))z.tu();else return;tone(420,.04,.02,'triangle');if(offen)male()}
function schleife(t){if(!offen)return;if(!G.paused){zu();return}let dt=min(.1,(t-offen.z)/1000);offen.z=t;requestAnimationFrame(schleife)
let p=null;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}
if(p){let b=i=>p.buttons[i]?.pressed,n={ArrowUp:b(12)||p.axes[1]<-.6,ArrowDown:b(13)||p.axes[1]>.6,ArrowLeft:b(14)||p.axes[0]<-.6,ArrowRight:b(15)||p.axes[0]>.6,Enter:b(0),Escape:b(1)||b(9)},a=offen.pad;offen.pad=n;if(offen.erst)for(let k in n)if(n[k]&&!a[k]){if(offen.tippt){offen.tippt=false;male()}druck(k);if(!offen)return}offen.erst=true}
if(P.raum||offen.q&&!offen.q.wagen||!offen.q&&!getaway.live){return}zeigAuto(dt);G.nach.render(dt)}
function zeigAuto(dt){offen.dreh+=dt*.28;let c=offen.q?.wagen||getaway,w=offen.dreh,l=6.4,z={x:c.x,y:c.y+1.1,z:c.z},a={x:c.x+sin(w)*l,y:c.y+2.3,z:c.z-cos(w)*l},k=max(.45,F.ray(z,a,.3,.4)*.97);camera.position.set(z.x+(a.x-z.x)*k,z.y+(a.y-z.y)*k,z.z+(a.z-z.z)*k);camera.fov=50;camera.updateProjectionMatrix();let rx=cos(w),rz=sin(w);camera.lookAt(c.x+rx*1.4,c.y+.75,c.z+rz*1.4);c.model.visible=true}

// ---------- Anschluss an das Spiel ----------
let rAn=false,quietschT=0,karteT=0,nahT2=0
const api={
/** Werte für Tests */ get rennen(){return R},get kette(){return K},get zone(){return zone},los,ende,strecke,start,lage,auf,zu,ausstatten,FAHRER,RENNEN,STELLEN,TEILE,TYPEN,LACK,get offen(){return offen},druck,tafel,zahle,puff,get sperre(){return !!offen||!!R},daten:D,test:false,eigen,zeigAuto,
tick(dt){P_zeit+=dt;let c=P.mode==='car'?P.car:null;if(c!==sitz)einstieg(c)
if(c){let v=abs(c.speed),slip=abs(wrap(c.angle-(c.drift??c.angle))),quer=c.luft<=0&&v>6&&(slip>.2||c.rutsch>.6),brems=c.luft<=0&&v>12&&(c.nick||0)<-.07
spur(c,quer||brems);if(quer){if(random()<dt*34){let s=random()<.5?-.9:.9,u=sin(c.angle),z=-cos(c.angle);puff(c.x-u*1.6-z*s,c.y+.25,c.z-z*1.6+u*s,.6+slip)}if((quietschT-=dt)<=0){quietschT=.085;burst(.13,min(.075,.018+slip*.06),1500+v*22+random()*250,0,'bandpass')}}
if(!auto()){if(!G.Q?.sperre?.()||api.test)punkte(c,dt);else{K.p=K.f=K.t=K.drift=0;c.stoss=0}if(frei()||api.test)driftZone(c,dt);else zone=null}}
else{alt[0]=alt[1]=null;if(K.p)kasse();K.drift=K.gegen=0;zone=null}
K.weg=max(0,K.weg-dt);if(R)rennen(dt)
frage=null;if(!R&&c&&abs(c.speed)<16&&frei())for(let r of RENNEN){let o=grob(r.weg[0]);if(hyp(o.x-P.x,o.z-P.z)<160&&d2(start(r.weg[0]),P)<11){frage=r;if(tap.JoyX){tap.JoyX=0;los(r.id)}break}}},
aktion(){if(P.mode!=='foot'||!frei()||R)return false;for(let r of RENNEN){let o=grob(r.weg[0]);if(hyp(o.x-P.x,o.z-P.z)<160&&d2(start(r.weg[0]),P)<4.5){act('Rennen: '+r.name);if(tap.KeyE){tap.KeyE=0;los(r.id)}return true}}return false},
taste(k){if(offen){druck(k);return true}if(G.paused)return false;if(k==='KeyK')return auf();if(P.mode!=='car')return false
if(k==='KeyF'&&frage&&!R){los(frage.id);return true}if(R&&k==='KeyT'){zurueck();return true}if(R&&k==='KeyX'){if(R.fertig){ende(null,true);return true}if(R.weg>P_zeit)ende();else{R.weg=P_zeit+2.5;say('Noch mal X: Rennen abbrechen.',2.4)}return true}return false},
pad(k){if(!R||P.mode!=='car')return false;if(k==='KeyT'||k==='KeyX')return api.taste(k);return false},
weg(){if(!R||R.fertig)return null;return R.w.q.slice(R.s/3|0,(R.s/3|0)+260).map(q=>[q.x,q.z])},
radar(){let l=[];if(R){for(let g of R.gegner)if(!g.fertig)l.push({x:g.x,z:g.z,farbe:'#ff6a4d',s:7});let t=R.tore[R.nr];if(t)l.push({x:t.x,z:t.z,farbe:'#ffdc39',s:10});return l}if(!frei())return l;for(let a of alle())if(hyp(a.x-P.x,a.z-P.z)<400)l.push({x:a.x,z:a.z,farbe:{r:'#fff27a',d:'#ff7a3a',s:'#5fe3d0'}[a.art],s:7});return l},
karte(c,X,Z,k){if(!frei()&&!R)return;c.save();c.textAlign='center';for(let a of alle()){let x=X(a.x),z=Z(a.z);c.fillStyle='#10131d';c.beginPath();c.arc(x,z,12,0,7);c.fill();c.strokeStyle=a.med?MFARB[a.med]:{r:'#fff',d:'#ff7a3a',s:'#5fe3d0'}[a.art];c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.font='bold 14px sans-serif';c.fillText({r:'R',d:'D',s:'S'}[a.art],x,z+5);if(k>.22){c.font='15px sans-serif';c.fillText(a.name,x,z-17)}}c.restore()},
bild(dt){rauchen(dt);let c=P.mode==='car'?P.car:null,t=!!c?.turbo&&c.luft<=0||!!c?.turbo;flamme.visible=t&&!G.movie;if(flamme.visible){let o=c.model.children[0]||c.model;if(flamme.parent!==o)o.add(flamme);let f=.7+random()*.6;flamme.scale.set(1,1,1);flamme.children.forEach(m=>m.scale.y=.6*f);flamme.children.forEach(m=>m.position.z=2.3+.3*f)}
let zeigen=!G.movie&&!G.credits&&!P.raum;if(R&&zeigen){let a=R.tore[R.nr],b=R.tore[R.nr+1];torHin(tore[0],a,R.nr===R.tore.length-1);torHin(tore[1],b)}else for(let g of tore)g.visible=false
if((karteT-=dt)<=0){karteT=.4;let f=frei()&&!R;for(let a of alle()){let d=hyp(a.x-P.x,a.z-P.z);if(f&&d<260){let p=a.art==='r'?start(a.r.weg[0]):{x:a.x,z:a.z,y:a.y??=W.ground(a.x,a.z,W.height(a.x,a.z)+1)};saeule(a.id,a.art,p).an=true}else if(saeulen.has(a.id))saeulen.get(a.id).an=false}}
for(let s of saeulen.values()){s.g.visible=!!s.an&&zeigen;if(s.g.visible)s.b.rotation.y=Math.atan2(camera.position.x-s.p.x,camera.position.z-s.p.z)}},
hud(){let c=P.mode==='car'?P.car:null;zeig(HUD.gang,!!c);if(c){setze(HUD.gang,(c.speed<-.3?'R':c.gang+1)+'<small>GANG</small>');HUD.gang.className=c.turbo?'turbo':''}
let n=K.p+K.drift,an=!!c&&(K.t>0&&n>0||K.weg>0);zeig(HUD.kette,!!c);HUD.kette.className=an?K.weg>0?'an weg':'an':'';if(an)setze(HUD.kette,K.weg>0?'<b>Autsch</b>':(K.drift>20?'Drift':K.gegen>1?'Geisterfahrer':K.text)+'<b>'+zahl(n)+(K.f>1?' × '+K.f:'')+'</b><i style="width:'+Math.round(min(1,K.t/2.8)*130)+'px"></i>')
zeig(HUD.rennen,!!R||!!zone);if(rAn!==!!R)document.body.classList.toggle('fs-r',rAn=!!R);if(R)setze(HUD.rennen,'<span><small>PLATZ</small><b>'+R.platz+' / '+(R.gegner.length+1)+'</b></span><span><small>TOR</small>'+min(R.nr,R.tore.length)+' / '+R.tore.length+'</span><span><small>ZEIT</small>'+uhr(R.t)+'</span><span><small>BESTZEIT</small>'+(best(R.r.id)?.zeit?uhr(best(R.r.id).zeit):'keine')+'</span><span><small>T ZURÜCKSETZEN</small>X abbrechen</span>');else if(zone){let z=zone.s.ziele.find(q=>q>zone.p);setze(HUD.rennen,'<span><small>DRIFTSTELLE</small><b>'+zahl(zone.p)+'</b></span><span><small>NÄCHSTE MEDAILLE</small>'+(z?zahl(z):'alle da')+'</span>')}
let st=R&&(R.vor>0&&R.vor<3.6?String(clamp(Math.ceil(R.vor-.6),1,3)):R.jetzt>0?'PEITSCH!':'');zeig(HUD.start,!!st);if(st)setze(HUD.start,st)
zeig(HUD.frage,!!frage&&!R);if(frage&&!R){let b=best(frage.id);setze(HUD.frage,'<kbd>F</kbd> Rennen: '+frage.name+'<small>'+(b?MED[b.med]+' '+uhr(b.zeit):'noch nicht gefahren')+' · Sieg '+frage.preis+' € · Controller X</small>')}},
menue(e){let d=el('details','fs-liste');d.open=!!R;d.append(el('summary','','Straßenrennen, Drift und Sprung'));let l=el('div'),zeile=(t,i,k,tu,f)=>{let a=el('div','auf'+(f?' fertig':'')),b=el('b','',t);a.append(b);if(k){let n=el('button','',k);n.onclick=tu;a.append(n)}a.append(el('span','',i));l.append(a)}
if(R)zeile('Rennen läuft: '+R.r.name,'Platz '+R.platz+' von '+(R.gegner.length+1),'Abbrechen',()=>{G.pause(false);ende()})
let r=D.rekord;l.append(el('p','','Rekorde: Serie '+zahl(r.serie)+' · Drift '+zahl(r.drift)+' · Sprung '+String(r.sprung).replace('.',',')+' m · Geisterfahrer '+String(r.gegen).replace('.',',')+' s. Tuning mit K am eigenen Auto.'))
let f=frei()&&!R;if(!f&&!R)l.append(el('p','','Während eines Auftrags wird nicht um die Wette gefahren.'))
for(let r of RENNEN){let b=best(r.id);zeile(r.name,ORTE[r.weg[0]][0]+' bis '+ORTE[r.weg.at(-1)][0]+' · '+(b?(MED[b.med]||'ohne Medaille')+' · '+uhr(b.zeit):'Sieg '+r.preis+' €'),f&&'Hin und los',()=>{G.pause(false);los(r.id)},b?.med===3)}
for(let s of STELLEN){let b=satzStelle(s);zeile((s.art==='s'?'Sprung: ':'Drift: ')+s.name,(b.wert?'Rekord '+zahl(b.wert)+(s.art==='s'?' m':'')+' · ':'')+(b.med<3?MED[b.med+1]+' ab '+zahl(s.ziele[b.med])+(s.art==='s'?' m':' Punkten'):'Gold'),f&&'Hinfahren',()=>{G.pause(false);let p=s.anlauf||s;G.blende(.5);G.stellWagen({x:p.x,z:p.z,y:W.ground(p.x,p.z,W.height(p.x,p.z)+1),angle:p.w??0});G.klar()},b.med===3)}
d.append(l);e.append(d)}}
G.fahrspass=api;return api}
