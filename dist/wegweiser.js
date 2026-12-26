// Karte und Wegführung: Marken mit Filter und Legende, eigener Wegpunkt, Pfeile auf der Fahrbahn.
// Marken anderer Module: (G.marken??=[]).push({id,art,x,z,name}); m.aus=true blendet eine aus.
import * as W from './tal.js'
import * as AUTO from './orte_auto.js'
const FACH='chroniken-komfort'
let fach={};try{fach=JSON.parse(localStorage.getItem(FACH))||{}}catch{}
/** Einstellungen des Spielers, getrennt vom Spielstand */
export const einst={lies:(k,norm)=>fach[k]??norm,setze(k,v){v===undefined?delete fach[k]:fach[k]=v;try{localStorage.setItem(FACH,JSON.stringify(fach))}catch{}}}
const p=t=>new Path2D(t)// Zeichen im Feld -10..10
export const ARTEN={
tanke:{name:'Tankstellen',ein:'Tankstelle',farbe:'#ff9d3d',z:p('M-6 7V-6H2V7ZM-4 -4V-1H0V-4ZM2 0H4V4A1.5 1.5 0 0 0 7 4V-2L4 -5L3 -4L5 -2V-1')},
werkstatt:{name:'Werkstätten',ein:'Werkstatt',farbe:'#ff6f61',z:p('M-7 5L1 -3A4 4 0 0 1 6 -7L3.500 -4.500L4.500 -3.500L7 -6A4 4 0 0 1 3 -1L-5 7A1.400 1.400 0 0 1 -7 5Z')},
waschen:{name:'Waschanlagen',ein:'Waschanlage',farbe:'#6fd3ff',z:p('M0 -7C4 -2 5 0 5 2.500A5 5 0 0 1 -5 2.500C-5 0 -4 -2 0 -7Z')},
wohnung:{name:'Wohnungen',ein:'Wohnung',farbe:'#8ff0b0',z:p('M0 -7L7 0H5V6H1.500V2H-1.500V6H-5V0H-7Z')},
garage:{name:'Garagen',ein:'Garage',farbe:'#ffdc39',z:p('M-7 -2L0 -6L7 -2V6H5V0H-5V6H-7ZM-4 1.500H4V3H-4ZM-4 4.200H4V5.700H-4Z')},
job:{name:'Jobs',ein:'Job',farbe:'#d7a2ff',z:p('M-3 -3V-6H3V-3H7V5H-7V-3ZM-1.500 -3H1.500V-4.500H-1.500Z')},
polizei:{name:'Polizei',ein:'Polizeiwache',farbe:'#6b8cff',z:p('M0 -7L6 -4.500V0C6 4 3 6 0 7.500C-3 6 -6 4 -6 0V-4.500Z')},
halt:{name:'Schwebebahn',ein:'Haltestelle',farbe:'#5fe3d0',z:p('M-7 -6H7V-4.500H1V-3H5A1.500 1.500 0 0 1 6.500 -1.500V4H-6.500V-1.500A1.500 1.500 0 0 1 -5 -3H-1V-4.500H-7ZM-4.500 -1V1.500H-1V-1ZM1 -1V1.500H4.500V-1Z')},
raum:{name:'Räume',farbe:'#8fe8cf'},krone:{name:'Kronen',farbe:'#ffd76a'}}
const el=(n,o={},...k)=>{let e=document.createElement(n);for(let i in o)i==='text'?e.textContent=o[i]:i in e?e[i]=o[i]:e.setAttribute(i,o[i]);e.append(...k);return e}
const meter=m=>m<950?Math.round(m/10)*10+' m':(m/1000).toLocaleString('de-DE',{maximumFractionDigits:1})+' km'
const STIL=`#kartenteil{min-width:0}#kfilter,#knah,#kfund{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0 0}#kfilter button,#knah button,#kfund button{font-size:15px;padding:6px 10px}#kfilter button{display:flex;align-items:center;gap:7px;background:#20273b;color:#fff}#kfilter button i{width:18px;height:18px;border-radius:50%;background:var(--f)}#kfilter button[aria-pressed=false]{color:#a5aec4;text-decoration:line-through}#kfilter button[aria-pressed=false] i{background:none;box-shadow:inset 0 0 0 2px var(--f)}#kfilter button:hover,#kfilter button:focus-visible{outline:2px solid var(--y)}
#kziel{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px;min-height:42px}#kziel b{flex:1 1 200px;font-size:19px}#kziel small{display:block;font:14px Arial;color:#c8ccd8;letter-spacing:0}
#ksuche{font:16px Arial;background:#0b0d15;color:#fff;border:1px solid #ffffff3a;border-radius:3px;padding:7px 10px;width:190px;user-select:text}#knah>span{align-self:center;font-size:15px}`

export default G=>{
const {P,S,T}=G,{hypot,min,max,sin,cos,PI}=Math,d2=(a,b)=>hypot(a.x-b.x,a.z-b.z),aus=new Set(einst.lies('kartenAus',[]))
G.einst=einst;G.kartenAus=a=>aus.has(a)
let wp=S.wegpunkt||null
Object.defineProperty(G,'wegpunkt',{configurable:true,enumerable:true,get:()=>wp&&!G.Q?.sperre?.()?wp:null})

// ---------- Marken ----------
const haltestellen=W.stations.map(s=>{let q=W.onRail(s.s);return {art:'halt',x:q.x,z:q.z,name:s.name}}),grob={}
const ROH={tanke:['tanken','TANKEN'],werkstatt:['werkstaetten','WERKSTAETTEN'],waschen:['waschen','WASCHEN']}
let alle=haltestellen,alleT=-1e9
/** Alle Marken; Tankstellen und Co. kommen notfalls aus den Rohdaten */
function marken(neu){let n=performance.now();if(!neu&&n-alleT<1000)return alle;alleT=n;let l=[...haltestellen],da=new Set()
for(let m of G.marken||[])if(m&&!m.aus&&isFinite(m.x)&&isFinite(m.z)){l.push(m);da.add(m.art)}
for(let a in ROH)if(!da.has(a)){let g=G.autoorte?.[ROH[a][0]];l.push(...g?.length?g.map(o=>({art:a,x:(o.halt||o).x,z:(o.halt||o).z,name:o.name})):grob[a]??=(AUTO[ROH[a][1]]||[]).map(([x,z,name])=>({art:a,x,z,name})))}
return alle=l}
const sichtbar=()=>marken().filter(m=>!aus.has(m.art))
function zeichen(c,m,x,y,r,dreh=0){let A=ARTEN[m.art]||ARTEN.job;c.save();c.translate(x,y);c.rotate(dreh);c.shadowBlur=0;c.fillStyle='#10131d';c.beginPath();c.arc(0,0,r*1.18,0,7);c.fill();c.fillStyle=A.farbe;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.scale(r/11,r/11);c.fillStyle='#10131d';if(A.z)c.fill(A.z,'evenodd');c.restore()}
function naechste(art){return marken().filter(m=>m.art===art).sort((a,b)=>d2(a,P)-d2(b,P))[0]||null}

// ---------- Wegpunkt ----------
const strasse=(x,z)=>{let r=W.roadAt(x,z,0,true);if(r&&r.d<60&&r.r.name)return r.r.name;let b='',d=1e9;for(let [n,a,c] of G.VIERTEL){let q=hypot(a-x,c-z);if(q<d){d=q;b=n}}return b}
function setze(x,z,name){x=min(W.MINX+W.WX-60,max(W.MINX+60,x));z=min(W.MINZ+W.WZ-60,max(W.MINZ+60,z));wp=S.wegpunkt={x,z,y:W.ground(x,z),name:name||strasse(x,z),r:3};G.save();if(!G.paused)G.say('Wegpunkt: '+wp.name,2);zeige();return wp}
function weg(){wp=null;delete S.wegpunkt;G.save();zeige()}
function hin(){if(!wp)return;let w=wp;weg();G.reise(w.x,w.z)}

/** Wie W.route, probiert aber benachbarte Knoten, wenn einer in einer Sackgasse aus Einbahnstraßen liegt */
function route(a,b){let r=W.route(a,b);if(r)return r
let nahe=o=>{let l=new Map();for(let [x,z] of [[0,0],[90,0],[-90,0],[0,90],[0,-90]])for(let q of W.roadsNear(o.x+x,o.z+z))if(q.kind>0&&q.kind<4&&!q.gang)for(let i of [0,q.pts.length-1]){let p=q.pts[i],d=hypot(p[0]-o.x,p[1]-o.z);if(d<260)l.set(p[0]+'/'+p[1],{x:p[0],z:p[1],d})}return [...l.values()].sort((a,b)=>a.d-b.d).filter((p,i,l)=>!l.slice(0,i).some(q=>hypot(q.x-p.x,q.z-p.z)<18)).slice(0,4)}
let A=nahe(a),B=nahe(b);for(let n=0;n<7;n++)for(let i=0;i<=n;i++){let p=A[i],q=B[n-i];if(p&&q&&(r=W.route(p,q)))return r}return null}
G.route=route

// ---------- Karte im Pausenmenü ----------
const teil=document.getElementById('kartenteil'),leinwand=document.getElementById('karte')
document.head.append(el('style',{text:STIL}))
const ziel=el('div',{id:'kziel'}),nah=el('div',{id:'knah'}),filter=el('div',{id:'kfilter'}),fund=el('div',{id:'kfund'}),suche=el('input',{id:'ksuche',type:'search',placeholder:'Ort suchen'})
suche.setAttribute('aria-label','Ort suchen');ziel.setAttribute('aria-live','polite');teil.querySelector('p').after(ziel,nah,fund,filter)
suche.addEventListener('keydown',e=>{if(!['Escape','Tab','ArrowDown','ArrowUp'].includes(e.code))e.stopPropagation();if(e.code==='Enter')fund.querySelector('button')?.click()})
suche.oninput=()=>{let t=suche.value.trim().toLowerCase();fund.replaceChildren();if(t.length<2)return
let l=[...Object.values(G.ORTE).map(o=>({name:o[0],x:o[1],z:o[2]})),...Object.values(G.RAEUME).map(r=>({name:r.name,x:G.ORTE[r.ort][1],z:G.ORTE[r.ort][2]})),...G.VIERTEL.map(([name,x,z])=>({name,x,z})),...marken().filter(m=>m.name)].filter(o=>o.name.toLowerCase().includes(t)).sort((a,b)=>b.name.toLowerCase().startsWith(t)-a.name.toLowerCase().startsWith(t)||d2(a,P)-d2(b,P)),da=new Set()
for(let o of l){if(da.has(o.name)||da.size>5)continue;da.add(o.name);fund.append(knopf(o.name+' · '+meter(d2(o,P)),()=>{suche.value='';fund.replaceChildren();setze(o.x,o.z,o.name);zentriere(o)}))}
if(!da.size)fund.append(el('span',{text:'Nichts gefunden.'}))}
const knopf=(text,onclick,o)=>el('button',{type:'button',text,onclick,...o})
function zentriere(o){G.sicht.x=o.x;G.sicht.z=o.z;G.sicht.k=max(G.sicht.k,.25);G.bigMap()}
function zeige(){if(document.getElementById('pause').hidden)return
if(wp){let r=route(P,wp),b=el('b',{text:wp.name},el('small',{text:meter(d2(P,wp))+' Luftlinie'+(r?', '+meter(r.length)+' mit dem Auto':'')}));ziel.replaceChildren(b,knopf('Los',()=>G.pause(false)),knopf('Hinreisen',hin),knopf('Löschen',weg))}
else ziel.replaceChildren(el('b',{text:'Kein Wegpunkt gesetzt'},el('small',{text:'Klick auf die Karte. Der Weg erscheint dann auf der Straße.'})))
nah.replaceChildren(el('span',{text:'Nächste:'}),...['tanke','werkstatt','waschen','wohnung','halt'].filter(a=>naechste(a)).map(a=>knopf(ARTEN[a].ein,()=>{let m=naechste(a);setze(m.x,m.z,m.name||ARTEN[a].ein);aus.delete(a);zentriere(m)})),suche)
let zahl={};for(let m of marken())zahl[m.art]=(zahl[m.art]||0)+1;zahl.raum=Object.keys(G.RAEUME).length;zahl.krone=G.crownsAt.length-S.crowns.length
filter.replaceChildren(...Object.entries(ARTEN).filter(([a])=>zahl[a]).map(([a,A])=>{let b=knopf('',()=>{aus.has(a)?aus.delete(a):aus.add(a);einst.setze('kartenAus',[...aus]);b.setAttribute('aria-pressed',!aus.has(a));G.bigMap()});b.append(el('i'),A.name+' '+zahl[a]);b.style.setProperty('--f',A.farbe);b.setAttribute('aria-pressed',!aus.has(a));b.title='Auf der Karte zeigen oder verstecken';return b}));G.bigMap()}
const treffer=(x,z,k)=>{let b=null,d=15/k;for(let m of sichtbar()){let n=hypot(m.x-x,m.z-z);if(n<d){d=n;b=m}}return b}
G.kartenKlick=(x,z,k)=>{let m=treffer(x,z,k);setze(m?.x??x,m?.z??z,m&&(m.name||ARTEN[m.art]?.ein));G.bigMap();return true}
let ueber=null
leinwand.addEventListener('pointermove',e=>{if(e.buttons)return;let r=leinwand.getBoundingClientRect(),k=G.sicht.k,m=treffer(G.sicht.x+((e.clientX-r.left)/r.width-.5)*1000/k,G.sicht.z+((e.clientY-r.top)/r.height-.5)*1000/k,k);if(m!==ueber){ueber=m;leinwand.style.cursor=m?'pointer':'';G.bigMap()}})
function karte(c,X,Z,k){let gross=k>.16,l=sichtbar(),namen=k>.45
c.save();c.textAlign='center'
for(let m of l){let x=X(m.x),y=Z(m.z);if(x<-15||x>1015||y<-15||y>1015)continue;if(gross)zeichen(c,m,x,y,min(13,8+k*10));else{c.shadowBlur=0;c.fillStyle='#10131d';c.beginPath();c.arc(x,y,5.5,0,7);c.fill();c.fillStyle=ARTEN[m.art]?.farbe||'#fff';c.beginPath();c.arc(x,y,4,0,7);c.fill()}if(namen&&m.name){c.shadowBlur=5;c.fillStyle='#fff';c.font='15px sans-serif';c.fillText(m.name,x,y+27)}}
let q=wp&&G.Q?.ziel?.();if(q&&!P.raum){c.shadowBlur=0;c.fillStyle='#10131d';c.beginPath();c.arc(X(q.x),Z(q.z),13,0,7);c.fill();c.fillStyle='#ffdc39';c.beginPath();c.arc(X(q.x),Z(q.z),10,0,7);c.fill()}
let u=ueber;if(u){let t=(u.name||'')+(ARTEN[u.art]?.ein?(u.name?' · ':'')+ARTEN[u.art].ein:'');c.font='bold 18px sans-serif';c.shadowBlur=0;let w=c.measureText(t).width/2+10,x=min(990-w,max(10+w,X(u.x))),y=max(46,Z(u.z)-18);zeichen(c,u,X(u.x),Z(u.z),14);c.fillStyle='#10131df0';c.fillRect(x-w,y-26,w*2,28);c.fillStyle='#fff';c.fillText(t,x,y-6)}
c.restore()}
/** Minikarte: c ist gedreht und in Metern, k = Bildpunkte je Meter, r = Umkreis */
function radarMal(c,k,r){for(let m of sichtbar())if(hypot(m.x-P.x,m.z-P.z)<r*.9)zeichen(c,m,m.x-P.x,m.z-P.z,11/k,P.yaw)}

// ---------- Pfeile auf der Fahrbahn ----------
const N=26,ort=new Float32Array(N*6*3),farbe=new Float32Array(N*6*4),geo=new T.BufferGeometry(),idx=[]
for(let i=0;i<N;i++){let b=i*6;idx.push(b,b+1,b+4,b,b+4,b+3,b+1,b+2,b+5,b+1,b+5,b+4)}
geo.setAttribute('position',new T.BufferAttribute(ort,3));geo.setAttribute('color',new T.BufferAttribute(farbe,4));geo.setIndex(idx)
const pfeile=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));pfeile.frustumCulled=false;pfeile.visible=false;pfeile.renderOrder=2;pfeile.castShadow=pfeile.receiveShadow=false;G.scene.add(pfeile)
let pfeilT=0
function legePfeile(){let l=G.navi,n=0;if(l&&l.length>1&&hypot(l[0][0]-P.x,l[0][1]-P.z)<160){let [a,b]=l,dx=b[0]-a[0],dz=b[1]-a[1];if((P.x-a[0])*dx+(P.z-a[1])*dz<0)l=[[P.x,P.z],...l]}// gerade Strecke bis zum ersten Knoten
pfeile.visible=false;if(!l||l.length<2||P.mode!=='car'||P.raum||G.movie||!einst.lies('pfeile',true))return
let b=0,bd=1e9,bt=0;for(let i=1;i<min(l.length,40);i++){let [ax,az]=l[i-1],[bx,bz]=l[i],dx=bx-ax,dz=bz-az,t=max(0,min(1,((P.x-ax)*dx+(P.z-az)*dz)/(dx*dx+dz*dz||1))),d=hypot(ax+dx*t-P.x,az+dz*t-P.z);if(d<bd){bd=d;b=i;bt=t}}
if(!b||bd>45)return
let rest=9,y=P.y,i=b,[px,pz]=[l[b-1][0]+(l[b][0]-l[b-1][0])*bt,l[b-1][1]+(l[b][1]-l[b-1][1])*bt]
while(i<l.length&&n<N){let dx=l[i][0]-px,dz=l[i][1]-pz,L=hypot(dx,dz);if(L<rest){rest-=L;[px,pz]=l[i];i++;continue}
let ux=dx/L,uz=dz/L;px+=ux*rest;pz+=uz*rest;rest=6;let a=.75*min(1,(N-n)/9)*min(1,(n+1)/3)
for(let k=0;k<6;k++){let s=(k%3)-1,v=(k<3?1.05:.15)-Math.abs(s)*1.15,x=px+ux*v-uz*s*1.15,z=pz+uz*v+ux*s*1.15,j=n*6+k;y=W.ground(x,z,y+1.6);ort[j*3]=x;ort[j*3+1]=y+.09;ort[j*3+2]=z;farbe[j*4]=1;farbe[j*4+1]=.72;farbe[j*4+2]=.05;farbe[j*4+3]=a}n++}
if(!n)return;geo.setDrawRange(0,n*12);geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;pfeile.visible=true}

G.wegweiser={setze,weg,naechste,marken,ARTEN,zeige,treffer,legePfeile,pfeile,aus,get wp(){return wp}}
return {karte,radarMal,menue(){zeige()},
tick(){if(!wp||P.raum||!G.wegpunkt)return;if(d2(P,wp)<(P.mode==='car'?20:P.mode==='air'?26:8)){let n=wp.name;weg();G.tone(660,.12,.05,'triangle');G.tone(880,.2,.05,'triangle',.1);G.say('Wegpunkt erreicht: '+n,2.4)}},
bild(dt){if((pfeilT-=dt)<=0){pfeilT=.25;legePfeile()}}}}
