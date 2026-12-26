// Alle Menschen der Geschichte: Kleidung, Gesichter, Gelenke und Haltungen.
// Jede Figur ist EIN geskinntes Mesh (18 Gelenke) + Schattenfleck, dazu nur bei Bedarf Pad, Kippe, Schlüssel, Kiste.
import {T,renderer,scene,group,ground,shadow,flat,PI,TAU,sin,cos,clamp} from './world.js'

// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║  ELEFANTENBANDE (Nebenauftrag „Vier Neue“): hier die vier Namen ändern.       ║
// ║  Der Name steht danach automatisch auch hinten auf dem Shirt.                ║
// ╚══════════════════════════════════════════════════════════════════════════════╝
const FREUNDE=['Jojo','Nuri','Piet','Toni']

export const LEUTE={
lakuee:{name:'El Laküe',rolle:'Das bist du',farbe:'#ffc84a'},
seb:{name:'Seb',rolle:'Bastler, immer am Peitschen',farbe:'#5fd8ff'},
lakruemeli:{name:'Lakrümeli',rolle:'Dein bester Freund, Autoschrauber und Schnäppchenjäger',farbe:'#7fa8ff'},
ziege:{name:'Ziege',rolle:'Kleingärtner und Philosoph',farbe:'#9fdc6a'},
kraehe:{name:'Lord Super Krähe',rolle:'König der Nachtschicht',farbe:'#c79bff'},
ayhmed:{name:'Ayhmed',rolle:'Abschleppwagen und Organisation',farbe:'#ff9d45'},
mike:{name:'Mike',rolle:'Boxhalle, größtes Herz',farbe:'#ff6f6f'},
platz1:{name:FREUNDE[0],rolle:'Elefantenbande',farbe:'#ffd9a0'},
platz2:{name:FREUNDE[1],rolle:'Elefantenbande',farbe:'#a8f0d0'},
platz3:{name:FREUNDE[2],rolle:'Elefantenbande',farbe:'#f5b0e0'},
platz4:{name:FREUNDE[3],rolle:'Elefantenbande',farbe:'#c8d8ff'},
mira:{name:'Mira',rolle:'Schwebebahnfahrerin, Sebs Schwester',farbe:'#6ff0e0'},
erna:{name:'Oma Erna',rolle:'Seele des Hauses, 84',farbe:'#ffb3c8'},
kralle:{name:'Kralle',rolle:'Geldeintreiber',farbe:'#e0a040'},
torben:{name:'Torben',rolle:'Kralles Mann',farbe:'#c0ccd8'},
stahl:{name:'Dr. Viktoria Stahl',rolle:'Chefin von TALWERK Energie',farbe:'#e8eef8'},
polizist:{name:'Hauptkommissarin Brandt',rolle:'Polizei',farbe:'#7f9fe8'},
sani:{name:'Sani',rolle:'Rettungsdienst',farbe:'#ff8a5a'},
schlaeger:{name:'Schläger',rolle:'Ärger',farbe:'#b0a0a0'},
passant:{name:'Passant',rolle:'Wuppertal',farbe:'#e0d8d0'},
streife1:{name:'Wachtmeister Pütz',rolle:'Streife',farbe:'#7f9fe8'},streife2:{name:'Wachtmeisterin Kowalski',rolle:'Streife',farbe:'#9fb8ff'},streife3:{name:'Anwärter Lütkemeier',rolle:'Streife',farbe:'#a8d0f0'}}

const zuf=Math.random,aus=a=>a[Math.floor(zuf()*a.length)],glatt=t=>(t=clamp(t,0,1))*t*(3-2*t)
const mix=(a,b,t)=>new T.Color(a).lerpColors(new T.Color(a),new T.Color(b),t).getHex(),licht=(c,f=1.35)=>new T.Color(c).multiplyScalar(f).getHex()
const schwarz=0x171728,creme=0xffeed3,gelb=0xffb826,stahlgrau=0xc4bebe

// ---------- Ein gemeinsamer Aufdruck-Atlas für alle ----------
const blatt=document.createElement('canvas');blatt.width=blatt.height=2048
const cx=blatt.getContext('2d'),rechteck=(x,y,w,h,r=9)=>[(x+r)/2048,1-(y+h-r)/2048,(x+w-r)/2048,1-(y+r)/2048]
cx.fillStyle='#fff';cx.fillRect(0,0,2048,2048)
const WEISS=[.875,.94,.875,.94],JACKE=rechteck(0,0,1536,768,2)
let zellen=0
function zelle(grund,malen){let i=zellen++,x=i%8*256,y=768+(i>>3)*256;cx.save();cx.beginPath();cx.rect(x,y,256,256);cx.clip();cx.translate(x,y)
cx.fillStyle='#'+grund.toString(16).padStart(6,'0');cx.fillRect(0,0,256,256);cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';malen(cx);cx.restore();return rechteck(x,y,256,256)}
const wort=(c,t,y,px,farbe,rand)=>{c.font='900 '+px+'px sans-serif';if(rand){c.lineWidth=px*.16;c.strokeStyle=rand;c.strokeText(t,128,y,236)}c.fillStyle=farbe;c.fillText(t,128,y,236)}
cx.save();cx.beginPath();cx.rect(0,0,1536,768);cx.clip();{let c=cx,w=1536,h=768
c.fillStyle='#242133';c.fillRect(0,0,w,h)
for(let i=0;i<22000;i++){c.fillStyle='#ffffff0d';c.fillRect(zuf()*w,zuf()*h,2,2)}
c.textAlign='center';c.lineJoin='round';c.translate(768,0)
let druck=(t,y,g,b)=>{c.font='900 '+g+'px sans-serif';c.lineWidth=17;c.strokeStyle='#ffbc2d';c.strokeText(t,0,y,b);c.lineWidth=10;c.strokeStyle='#211d2b';c.strokeText(t,0,y,b);c.fillStyle='#fff4d8';c.fillText(t,0,y,b)}
c.fillStyle='#ffbf2c';c.beginPath();c.moveTo(-60,83);c.lineTo(-27,113);c.lineTo(0,69);c.lineTo(27,113);c.lineTo(60,83);c.lineTo(45,147);c.lineTo(-45,147);c.fill();c.fillRect(-45,153,90,8)
druck('WESTEND',295,117,398);druck('07',560,305,289);c.font='900 48px sans-serif';c.fillStyle='#ffba2d';c.fillText('★  K I N G S  ★',0,650)
c.font='900 120px sans-serif';for(let [t,x] of [['07',-640],['W',640]]){c.lineWidth=16;c.strokeStyle='#fff4d8';c.strokeText(t,x,300,110);c.fillStyle='#ffb826';c.fillText(t,x,300,110)}}
cx.restore()
const PLATZ=[0x2f7fa8,0x3f8f5f,0x9a4a86,0xb8683a]
const DRUCK={
platz:PLATZ.map(g=>zelle(g,c=>{wort(c,'TUFFI',128,84,'#fff6dc','#1b1a28')})),
platzname:PLATZ.map((g,i)=>zelle(g,c=>{wort(c,FREUNDE[i].toUpperCase(),108,64,'#fff6dc','#1b1a28');wort(c,'WUPPERTAL',172,34,'#ffcf5a')})),
seb:zelle(0x2b3547,c=>{c.strokeStyle='#5fe0ff';c.lineWidth=9;c.strokeRect(68,58,120,120);for(let i=0;i<4;i++)for(let [x,y,w,h] of [[82+i*26,30,9,26],[82+i*26,180,9,26],[40,72+i*26,26,9],[190,72+i*26,26,9]]){c.fillStyle='#5fe0ff';c.fillRect(x,y,w,h)}
c.fillStyle='#ffd34a';c.beginPath();c.moveTo(142,68);c.lineTo(96,126);c.lineTo(124,126);c.lineTo(112,168);c.lineTo(160,108);c.lineTo(132,108);c.fill();wort(c,'VOLLGAS',230,38,'#f2f6ff')}),
werkstatt:zelle(0x2d5089,c=>{wort(c,'LAKRÜMELI',92,48,'#fff3d8');wort(c,'KFZ · VOHWINKEL',142,28,'#ffc23c');c.fillStyle='#1118';for(let i=0;i<9;i++){c.beginPath();c.ellipse(zuf()*256,180+zuf()*70,8+zuf()*22,5+zuf()*12,zuf()*3,0,TAU);c.fill()}}),
name:zelle(0xf4ead2,c=>{c.strokeStyle='#a3262e';c.lineWidth=18;c.strokeRect(9,9,238,238);wort(c,'L.',134,150,'#a3262e')}),
krone:zelle(0x1b1826,c=>{c.fillStyle='#e8bd45';c.beginPath();c.moveTo(48,70);c.lineTo(88,118);c.lineTo(128,48);c.lineTo(168,118);c.lineTo(208,70);c.lineTo(192,166);c.lineTo(64,166);c.fill();wort(c,'LORD',210,56,'#e8bd45')}),
vorne:zelle(0xff7a1f,c=>{wort(c,'ABSCHLEPP',96,46,'#20202c');wort(c,'DIENST',150,56,'#20202c')}),
box:zelle(0xa8232f,c=>{wort(c,'BOXHALLE',72,50,'#fff');wort(c,'MIKE',136,82,'#ffd35a','#54101a');wort(c,'WUPPERTAL',202,38,'#fff')}),
bahn:zelle(0x1d4f7c,c=>{c.strokeStyle='#ff9a3c';c.lineWidth=12;c.beginPath();c.moveTo(30,76);c.lineTo(226,76);c.stroke();c.fillStyle='#fff';c.beginPath();c.roundRect(52,96,152,54,20);c.fill();c.fillStyle='#1d4f7c';for(let i=0;i<4;i++)c.fillRect(66+i*33,106,24,20);wort(c,'SCHWEBEBAHN',194,32,'#fff')}),
polizei:zelle(0x1f3157,c=>wort(c,'POLIZEI',128,66,'#f4f8ff')),
rettung:zelle(0xe8452c,c=>{wort(c,'RETTUNGS',92,50,'#fffbe0');wort(c,'DIENST',150,60,'#fffbe0')}),
kittel:zelle(0x6d86c0,c=>{for(let i=0;i<46;i++){let x=(i*83)%256,y=(i*57+i*i*3)%256;for(let k=0;k<5;k++){c.fillStyle=i%3?'#fff1f5':'#ffc6d2';c.beginPath();c.arc(x+cos(k*1.257)*6,y+sin(k*1.257)*6,4.4,0,TAU);c.fill()}c.fillStyle='#ffd04a';c.beginPath();c.arc(x,y,3.6,0,TAU);c.fill()}}),
pulli:zelle(0x9c2230,c=>{c.fillStyle='#f4efe2';for(let i=0;i<16;i++){c.fillRect(i*16+4,14,8,8);c.fillRect(i*16+4,234,8,8)}c.fillRect(20,86,216,8);for(let x of [70,186])c.fillRect(x-3,94,6,20);c.beginPath();c.roundRect(34,112,188,66,22);c.fill();c.fillStyle='#9c2230';for(let i=0;i<5;i++)c.fillRect(48+i*34,124,24,22);c.fillStyle='#e8bd45';for(let i=0;i<9;i++){c.beginPath();c.arc(36+i*23,196+(i%2)*9,6,0,TAU);c.fill()}wort(c,'OH DU WUPPER',58,30,'#f4efe2')}),
zehn:zelle(0x2f62a8,c=>{wort(c,'LAKÜE',58,50,'#fff');wort(c,'10',158,140,'#fff','#1c3f74')}),
tuffi:zelle(0x9aa3b0,c=>{c.fillStyle='#4a5468';let o=(x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};o(142,104,62,44);o(80,88,34,32);for(let x of [104,132,164,188])c.fillRect(x-9,130,18,44);c.lineWidth=15;c.lineCap='round';c.strokeStyle='#4a5468';c.beginPath();c.moveTo(54,96);c.quadraticCurveTo(30,140,58,152);c.stroke();c.fillStyle='#6a758c';o(96,90,18,26);c.fillStyle='#fff';o(70,82,4,4);wort(c,'TUFFI',216,54,'#f6f1e2','#4a5468')}),
karo:zelle(0xb0453a,c=>{for(let i=0;i<8;i++){c.fillStyle='#2018285a';c.fillRect(i*32,0,15,256);c.fillRect(0,i*32,256,15);c.fillStyle='#ffe9c04a';c.fillRect(i*32+22,0,3,256);c.fillRect(0,i*32+22,256,3)}})}
// Shirts der Passanten: [Stofffarbe, Aufdruck]
const SHIRTS=[
[0xebd2a3,'TAL','#7a2f3a'],[0x337769,'421','#ffe9b0'],[0x584584,'NACHT\nEULE','#ffd35a'],[0x2d4064,'WSV','#fff',1],[0xe0aa31,'KAFFEE\nZUERST','#3a2230'],[0xda6a55,'BERGISCH','#fff2d8'],[0x2a2a36,'LAUT','#ff5f7a'],[0xe9e4da,'ÖLBERG','#2c5f86'],[0x7c8f5a,'MOIN','#fff6d8'],[0x9b3d57,'♥ W','#ffe0e8']
].map(([g,t,f],i)=>[g,zelle(g,c=>{if(i===3){c.fillStyle='#fff';c.fillRect(0,96,256,64);c.fillStyle='#c33';c.fillRect(0,118,256,20);return}let z=t.split('\n');z.forEach((w,j)=>wort(c,w,128+(j-(z.length-1)/2)*62,z.length>1?54:76,f))})])
const atlas=new T.CanvasTexture(blatt);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
const stoff=new T.MeshLambertMaterial({vertexColors:true,map:atlas,side:T.DoubleSide}),glutstoff=flat(0xff7a2a)

// ---------- Baukasten: sammelt alle Teile in ein einziges Mesh ----------
const [BODY,TORSO,KOPF,MUND,LID,BRAUE,ARM,ELLE,,,BEIN,KNIE,FUSS,,,,HUND,PFA,PFB,SCHIRM,LIPPE]=Array.from({length:21},(_,i)=>i)
// Arm links/rechts = ARM/ARM+2, Elle +1; Bein links/rechts = BEIN/BEIN+3, Knie +1, Fuß +2
let B,fein=true
const kugel=[new T.SphereGeometry(1,8,6),new T.SphereGeometry(1,16,12)],wuerfel=new T.BoxGeometry(),rohre={},ringe={}
const hilf=new T.Vector3(),hilf2=new T.Vector3(),eul=new T.Euler(),qua=new T.Quaternion(),mtx=new T.Matrix4(),farb=new T.Color(),hoch=new T.Vector3(0,1,0)
const neuB=ruhe=>B={v:[],n:[],c:[],u:[],si:[],sw:[],i:[],ruhe}
function add(k,g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,wf,zell=WEISS,q){
let p=g.attributes.position.array,m=g.attributes.normal.array,uv=g.attributes.uv.array,o=B.ruhe[k],ab=B.v.length/3
mtx.makeRotationFromQuaternion(q||qua.setFromEuler(eul.set(rx,ry,rz)));let e=mtx.elements;farb.set(c)
for(let j=0,t=0;j<p.length;j+=3,t+=2){
let a=p[j]*w,b=p[j+1]*h,f=p[j+2]*d,X=e[0]*a+e[4]*b+e[8]*f+x,Y=e[1]*a+e[5]*b+e[9]*f+y,Z=e[2]*a+e[6]*b+e[10]*f+z
B.v.push(X+o[0],Y+o[1],Z+o[2])
a=m[j]/w;b=m[j+1]/h;f=m[j+2]/d;let nx=e[0]*a+e[4]*b+e[8]*f,ny=e[1]*a+e[5]*b+e[9]*f,nz=e[2]*a+e[6]*b+e[10]*f,l=1/(Math.hypot(nx,ny,nz)||1);ny*=l
B.n.push(nx*l,ny,nz*l);let s=1-.17*Math.max(0,-ny);B.c.push(farb.r*s,farb.g*s,farb.b*s)
B.u.push(zell[0]+(zell[2]-zell[0])*uv[t],zell[1]+(zell[3]-zell[1])*uv[t+1])
let g4=wf?wf(X,Y,Z):null
if(!g4){B.si.push(k,0,0,0);B.sw.push(1,0,0,0)}
else{g4=g4.filter(q=>q[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4);let su=g4.reduce((a,q)=>a+q[1],0);for(let i=0;i<4;i++){B.si.push(g4[i]?.[0]||0);B.sw.push(g4[i]?g4[i][1]/su:0)}}}
if(g.index)for(let i of g.index.array)B.i.push(i+ab);else for(let i=0;i<p.length/3;i++)B.i.push(ab+i)}
// kleine und sehr flache Teile brauchen keine feine Kugel, Augen schon
const oval=(k,c,x,y,z,w,h,d,rx,ry,rz,wf)=>add(k,kugel[+(fein&&Math.max(w,h,d)>(k===KOPF||k===LID||k===MUND||k===LIPPE?.011:.034)&&(k!==TORSO||Math.min(w,h)>.023))],c,x,y,z,w,h,d,rx,ry,rz,wf),kiste=(k,c,x,y,z,w,h,d,rx,ry,rz,wf,zell)=>add(k,wuerfel,c,x,y,z,w,h,d,rx,ry,rz,wf,zell)
const rohr=(n,v)=>rohre[n+'/'+v]??=new T.CylinderGeometry(v,1,1,n)
const walze=(k,c,x,y,z,rad,h,rx,ry,rz,n=fein?14:7,v=1,wf)=>add(k,rohr(n,v),c,x,y,z,rad,h,rad,rx,ry,rz,wf)
function stab(k,c,a,b,rad,wf,n=fein?6:4,v=1){hilf.set(...a);hilf2.set(...b).sub(hilf);let l=hilf2.length();hilf.addScaledVector(hilf2,.5);add(k,rohr(n,v),c,hilf.x,hilf.y,hilf.z,rad,l,rad,0,0,0,wf,WEISS,qua.setFromUnitVectors(hoch,hilf2.normalize()))}
const ring=(k,c,x,y,z,rad,dick,rx=0,ry=0,rz=0,bogen=TAU,sy=1)=>add(k,ringe[rad+'/'+dick+'/'+bogen+'/'+fein]??=new T.TorusGeometry(rad,dick,fein?6:4,fein?18:9,bogen),c,x,y,z,1,sy,1,rx,ry,rz)
// Querschnitt [y,x,z,vor/zurück,seitlich] an beliebiger Höhe
function schnitt(rows,y){for(let i=1;i<rows.length;i++)if(y<=rows[i][0]||i===rows.length-1){let a=rows[i-1],b=rows[i],t=clamp((y-a[0])/(b[0]-a[0]),0,1);return [y,...[1,2,3,4].map(j=>(a[j]||0)*(1-t)+(b[j]||0)*t)]}}
// Haut über Querschnitte. mitte 0 = Rücken, PI = vorn; w0/w1 = halbe Winkelbreite unten/oben
function huelle(k,c,rows,{mitte=0,w0=PI,w1=w0,lift=0,n=0,zell,wf}={}){
let rund=w0===PI&&w1===PI;n=n||(rund?(fein?22:9):fein?10:4);let v=[],uv=[],idx=[],y0=rows[0][0],y1=rows.at(-1)[0]
rows.forEach(([y,x,z,off=0,dx=0],j)=>{let f=(y-y0)/(y1-y0||1),w=w0+(w1-w0)*f
for(let i=0;i<=n;i++){let t=i/n,a=mitte-w+2*w*t;v.push(sin(a)*(x+lift)+dx,y,cos(a)*(z+lift)+off);uv.push(t,f);let q=v.length/3-1;if(i&&j)idx.push(q-n-2,q-n-1,q,q-n-2,q,q-1)}})
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
if(rund){let m=g.attributes.normal;for(let j=0;j<rows.length;j++){let a=j*(n+1),b=a+n,x=m.getX(a)+m.getX(b),y=m.getY(a)+m.getY(b),z=m.getZ(a)+m.getZ(b),l=1/(Math.hypot(x,y,z)||1);for(let i of [a,b])m.setXYZ(i,x*l,y*l,z*l)}}
add(k,g,c,0,0,0,1,1,1,0,0,0,wf,zell)}
// Flicken/Band, das genau auf einer Hülle liegt
function flicken(k,c,rows,y0,y1,opt){huelle(k,c,[schnitt(rows,y0),...rows.filter(q=>q[0]>y0+.001&&q[0]<y1-.001),schnitt(rows,y1)],{lift:.004,...opt})}
function netz(eltern,knochen){
let g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s))
if(knochen&&renderer.software){ // Notfall ohne WebGL: je Gelenk ein starres Teil
for(let k=0;k<knochen.length;k++){let neu=new Map(),d={v:[],n:[],c:[],u:[],i:[]};for(let i=0;i<B.i.length;i+=3)if(B.si[B.i[i]*4]===k)for(let j=0;j<3;j++){let q=B.i[i+j];if(!neu.has(q)){neu.set(q,neu.size);for(let e=0;e<3;e++){d.v.push(B.v[q*3+e]-B.ruhe[k][e]);d.n.push(B.n[q*3+e]);d.c.push(B.c[q*3+e])}d.u.push(B.u[q*2],B.u[q*2+1])}d.i.push(neu.get(q))}
if(!d.i.length)continue;g=new T.BufferGeometry();f('position',d.v,3);f('normal',d.n,3);f('color',d.c,3);f('uv',d.u,2);g.setIndex(d.i);knochen[k].add(new T.Mesh(g,stoff))}
return null}
f('position',B.v,3);f('normal',B.n,3);f('color',B.c,3);f('uv',B.u,2);g.setIndex(B.i)
let m
if(knochen){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(B.si,4));f('skinWeight',B.sw,4);m=new T.SkinnedMesh(g,stoff);eltern.add(m);eltern.updateMatrixWorld(true);m.bind(new T.Skeleton(knochen));m.boundingSphere=new T.Sphere(new T.Vector3(0,1.05,0),2.1)}
else{m=new T.Mesh(g,stoff);eltern.add(m)}
m.castShadow=m.receiveShadow=true;return m}

// ---------- Körper ----------
const HUEFT=.897,OB=.42,UN=.36,SOHLE=.107,GRIFF=[.017,-.298,-.065]
const armW=s=>{let a=s<0?ARM:ARM+2,o=B.ruhe[a][1];return (x,y)=>{let t=glatt((-.205-y)/.13);return [[a,1-t],[a+1,t]]}}
const beinW=s=>{let a=s<0?BEIN:BEIN+3;return (x,y)=>{let t=glatt((-.35-y)/.14);return [[a,1-t],[a+1,t]]}}
const rockW=lang=>(x,y)=>{let t=glatt((.0-y)/.3)*.98,re=glatt(.5+x/.26),u=glatt((-.4-y)/.2);return [[TORSO,1-t],[BEIN,t*(1-re)*(1-u)],[KNIE,t*(1-re)*u],[BEIN+3,t*re*(1-u)],[KNIE+3,t*re*u]]}
const RUMPF=[[-.12,.238,.178],[-.08,.247,.185],[-.02,.239,.177],[.03,.24,.168],[.09,.246,.168],[.16,.241,.166],[.27,.262,.176],[.37,.285,.183],[.48,.297,.172],[.54,.25,.146],[.575,.16,.125],[.6,.1,.1]]
const AERMEL=[[-.509,.001,.001,.002,.067],[-.508,.062,.062,.002,.067],[-.488,.072,.07,.008,.066],[-.433,.084,.078,.03,.065],[-.375,.08,.082,.05,.065],[-.299,.092,.09,.056,.057],[-.206,.093,.099,.049,.043],[-.11,.101,.11,.025,.033],[.0,.105,.12],[.055,.092,.104],[.088,.056,.062],[.097,.001,.001]]
const HOSE=[[-.782,.098,.108,.004,.044],[-.724,.107,.119,.01,.041],[-.685,.098,.1,.002,.04],[-.64,.103,.117,.008,.037],[-.558,.096,.114,0,.032],[-.437,.102,.122,-.012,.025],[-.38,.106,.118,-.02,.022],[-.311,.114,.127,-.014,.017],[-.144,.118,.138,.004],[.0,.11,.14],[.04,.062,.076],[.06,.001,.001]]
const SCHAEDEL=[[-.024,.001,.001,-.07],[-.018,.05,.058,-.066],[.012,.09,.104,-.046],[.055,.117,.13,-.029],[.11,.135,.144,-.018],[.2,.145,.152,-.014],[.265,.14,.148,-.006],[.32,.11,.121,.002],[.35,.06,.066],[.36,.001,.001]]
const mal=(rows,x,z=x,dz=0)=>rows.map(([y,a,b,o=0,d=0])=>[y,a*x,b*z,o+dz,d])
const seite=(rows,s)=>rows.map(([y,a,b,o=0,d=0])=>[y,a,b,o,d*s])

function kopf(o){
let h=o.haut,r=mal(SCHAEDEL,o.kopfb||1),haar=o.haar??0x2a1c20,lippe=o.lippen??mix(h,0x8c2f38,.42)
huelle(KOPF,h,r)
for(let s of [-1,1]){oval(KOPF,h,s*.141,.145,.004,.024,.045,.03,0,s*.3);if(fein)oval(KOPF,mix(h,0x4a1c18,.35),s*.154,.147,-.004,.011,.027,.016)}
if(!o.maske){oval(KOPF,h,0,.148,-.163,.015,.042,.017,-.14);oval(KOPF,h,0,.122,-.176,.022,.018,.022)
if(fein)for(let s of [-1,1])oval(KOPF,mix(h,0x5a2420,.12),s*.016,.118,-.169,.012,.012,.015)}
for(let s of [-1,1]){
if(fein){
oval(KOPF,mix(h,0x5a2a2a,.2),s*.056,.176,-.139,.034,.026,.019)
oval(KOPF,0xfffaf2,s*.056,.176,-.1425,.0265,.017,.019)
oval(KOPF,o.augen??0x4a3024,s*.055,.176,-.1565,.0118,.0125,.006);oval(KOPF,0x0c0a10,s*.055,.176,-.1597,.0058,.0062,.0038)
oval(KOPF,0xffffff,s*.055+.004,.1805,-.1632,.0024,.0024,.0012)
oval(LID,mix(h,0x4a1c1c,.12),s*.056,-.019,-.1423,.0295,.021,.0245);kiste(LID,o.wimpern?0x120c12:mix(h,0x1a0c10,.7),s*.056,-.037,-.163,.05,.007,.006,0,s*-.16)
}else{oval(KOPF,0xfff6ec,s*.056,.176,-.143,.024,.015,.017);oval(KOPF,0x1a1218,s*.055,.176,-.156,.011,.012,.006)}
kiste(BRAUE,o.braue??mix(haar,0x1a1014,.35),s*.058,0,-.157,.055,fein&&!o.wimpern?.014:.01,.015,0,s*-.3,s*(o.boese?.3:.03))}
if(o.maske)return
let lach=o.laecheln??.5
if(fein){
oval(KOPF,lippe,0,.0745,-.154,.034,.0065,.0105);oval(MUND,0x3a1016,0,0,-.154,.028,.0042,.0085)
if(o.laecheln!==undefined)kiste(MUND,0xf4ece0,0,.0022,-.1595,.036,.0017,.005);oval(LIPPE,lippe,0,-.0085,-.1525,.029,.0068,.0115)
for(let s of [-1,1])oval(KOPF,mix(lippe,0x3a1418,.15),s*.0345,.0685+lach*.006,-.1475,.0075,.0045,.006,0,0,s*lach*.7)
}else kiste(KOPF,lippe,0,.068,-.157,.055,.012,.01)}
function bart(art,c,h){
if(art==='stoppeln'){let d=mix(h,0x2a1c22,.13);huelle(KOPF,d,mal(SCHAEDEL.slice(0,4),1.012));flicken(KOPF,d,SCHAEDEL,.055,.12,{mitte:0,w0:2.55,w1:2.1,lift:.002,n:18});return}
if(art==='voll'){huelle(KOPF,c,[[-.045,.001,.001,-.075],[-.038,.055,.06,-.072],[.0,.1,.112,-.05],[.042,.123,.137,-.032]]);flicken(KOPF,c,SCHAEDEL,.04,.13,{mitte:0,w0:2.6,w1:1.85,lift:.007,n:18});oval(KOPF,c,0,.091,-.163,.043,.009,.012)}
if(art==='ziege'){oval(KOPF,c,0,.022,-.158,.034,.025,.018);oval(KOPF,c,0,-.02,-.16,.03,.045,.024,-.15);walze(KOPF,c,0,-.082,-.168,.024,.1,PI+.15,0,0,8,.15);for(let s of [-1,1])oval(KOPF,c,s*.022,.0915,-.163,.024,.0068,.009,0,0,s*-.22)}
if(art==='schnauz')for(let s of [-1,1])oval(KOPF,c,s*.021,.0925,-.164,.026,.0105,.012,0,0,s*-.24)}
const KAPPE=[[.165,.146,.13,.03],[.21,.152,.146,.016],[.262,.151,.155,.004],[.31,.128,.138,.002],[.352,.084,.09,.002],[.378,.04,.042],[.384,.001,.001]]
function frisur(art,c){
if(art==='glatze')return
if(art==='locken'){let n=fein?46:15;huelle(KOPF,c,KAPPE);for(let i=0;i<n;i++){let y=1-i/n*1.05,q=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,x=cos(a)*q,z=sin(a)*q;if(z<-.25&&y<.52)continue;oval(KOPF,i%3?c:licht(c),x*.148,.235+y*.14,z*.152+.012,fein?.044:.062,fein?.044:.06,fein?.044:.062)}return}
let k=art==='hut'?.97:art==='glatt'||art==='dutt'?1:1.03;huelle(KOPF,c,mal(KAPPE,k))
for(let s of [-1,1])kiste(KOPF,c,s*.139*k,.185,-.052,.014,.07,.04,0,s*.25)
if(art==='kurz'&&fein)for(let i=0;i<11;i++){let a=-1.15+i*.23;oval(KOPF,i%2?c:licht(c),sin(a)*.112,.318+.012*(i%3),-cos(a)*.112,.034,.03,.045,-.5,-a)}
if(art==='kurz'&&!fein)oval(KOPF,c,0,.32,-.085,.1,.04,.06)
if(art==='glatt'){oval(KOPF,c,-.03,.318,-.098,.1,.034,.052,-.25,0,.12);if(fein)for(let i=0;i<7;i++)stab(KOPF,licht(c,1.6),[-.075+i*.025,.352-.006*Math.abs(i-3),-.09],[-.08+i*.027,.33,.1],.0035)}
if(art==='dutt'){oval(KOPF,c,0,.345,.1,.082,.072,.078);ring(KOPF,mix(c,0x503848,.3),0,.315,.082,.058,.011,PI/2-.6);for(let s of [-1,1])oval(KOPF,c,s*.07,.3,-.098,.075,.032,.04,-.4,0,s*-.42)}
if(art==='lang'||art==='bob'){let u=art==='bob'?.0:-.17;huelle(KOPF,c,[[u,.13,.04,.085],[u+.05,.157,.085,.07],[.12,.168,.12,.045],[.24,.162,.15,.016],[.3,.14,.142,.006]],{mitte:0,w0:2.0,w1:2.25});for(let s of [-1,1])oval(KOPF,c,s*.066,.302,-.1,.078,.032,.045,-.4,0,s*-.5)}
if(art==='zopf'){oval(KOPF,c,0,.29,.158,.045,.045,.05);oval(KOPF,c,0,.2,.2,.042,.11,.045,-.25);oval(KOPF,c,0,.09,.205,.026,.085,.03,.12);ring(KOPF,0xc94f63,0,.272,.17,.034,.012,.6);for(let s of [-1,1])oval(KOPF,c,s*.06,.3,-.1,.07,.028,.04,-.4,0,s*-.45)}}
function hut(art,c,c2=gelb){
if(art==='kappe'||art==='polizei'||art==='rueckwaerts'){let v=art==='rueckwaerts'?-1:1
huelle(KOPF,c,[[.213,.158,.174,-.006],[.25,.168,.182,-.006],[.325,.158,.172],[.383,.122,.135],[.405,.069,.073],[.41,.001,.001]])
oval(KOPF,c,0,.23,v*-.19,.152,.016,.13,v*.09);if(fein){oval(KOPF,c2,0,.41,0,.022,.01,.022);for(let i=0;i<3;i++){let a=i*PI/3;for(let q of [0,PI])stab(KOPF,mix(c,0,.3),[0,.41,0],[sin(a+q)*.15,.27,cos(a+q)*.165],.004)}}
if(art==='polizei'){huelle(KOPF,0xf0f3f8,[[.29,.172,.186],[.35,.21,.222,-.012],[.385,.2,.212,-.012],[.41,.001,.001]]);oval(KOPF,0xd8dde8,0,.3,-.182,.028,.032,.012);oval(KOPF,0x10131f,0,.236,-.17,.15,.014,.09,.2)}}
if(art==='bucket'){huelle(KOPF,c,[[.185,.262,.268],[.192,.262,.268],[.25,.178,.186],[.258,.17,.178]]);huelle(KOPF,c,[[.25,.171,.18],[.37,.142,.15],[.388,.11,.118],[.392,.001,.001]]);flicken(KOPF,c2,[[.25,.171,.18],[.37,.142,.15]],.258,.285,{lift:.005})}
if(art==='muetze'){huelle(KOPF,c,[[.215,.158,.166],[.225,.17,.178],[.275,.17,.178],[.285,.16,.168],[.36,.128,.135],[.4,.062,.066],[.41,.001,.001]]);flicken(KOPF,c2,[[.225,.17,.178],[.275,.17,.178]],.236,.262,{lift:.004})}
if(art==='krone'){huelle(KOPF,0xe8b93c,[[.33,.105,.105],[.338,.11,.11],[.372,.112,.112]]);for(let i=0;i<7;i++){let a=i*TAU/7+PI;walze(KOPF,0xf2c84c,sin(a)*.108,.403,cos(a)*.108,.03,.075,cos(a)*.12,0,-sin(a)*.12,5,.1);oval(KOPF,i%2?0xc9304a:0x4f7fe0,sin(a)*.117,.445,cos(a)*.117,.012,.012,.012);oval(KOPF,i%2?0x4f7fe0:0xc9304a,sin(a)*.114,.356,cos(a)*.114,.012,.012,.008,0,a)}}
if(art==='kapuze'){let r=[[-.05,.15,.13,.03],[.03,.176,.18,.004],[.15,.186,.196,0],[.27,.18,.192,.004],[.35,.13,.145,.016],[.395,.06,.07,.03],[.402,.001,.001,.03]];huelle(KOPF,c,r,{w0:2.35,w1:2.35,n:fein?20:9})}
if(art==='sturm'){huelle(KOPF,c,mal(SCHAEDEL.slice(0,5),1.05).concat([[.142,.148,.156,-.0165]]));huelle(KOPF,c,[[.205,.152,.159,-.014],[.265,.147,.155,-.006],[.32,.116,.127,.002],[.36,.06,.066],[.372,.001,.001]]);flicken(KOPF,c,mal(SCHAEDEL,1.04),.13,.21,{mitte:0,w0:2.05,w1:2.05,n:14});oval(KOPF,c,0,.122,-.172,.026,.022,.024)}}
function kopfhoerer(k,c,c2,hals){
if(hals){ring(TORSO,c,0,.6,.01,.142,.016,PI/2-.25,0,0,PI);for(let s of [-1,1]){oval(TORSO,c,s*.135,.578,-.075,.036,.055,.05,.3,s*.5);oval(TORSO,c2,s*.155,.578,-.09,.02,.038,.034,.3,s*.5)}return}
ring(k,c,0,.17,.01,.172,.016,0,0,0,PI,1.26);for(let s of [-1,1]){oval(k,c,s*.168,.15,.006,.032,.062,.056);oval(k,c2,s*.19,.15,.006,.016,.04,.036)}
stab(k,c,[-.18,.115,-.03],[-.105,.055,-.185],.006);oval(k,schwarz,-.095,.052,-.187,.018,.014,.014)}
function brille(c,dunkel){for(let s of [-1,1]){ring(KOPF,c,s*.056,.174,-.172,.036,.0042,0,s*-.2);if(dunkel)oval(KOPF,0x101018,s*.056,.174,-.17,.036,.03,.006,0,s*-.2);stab(KOPF,c,[s*.092,.18,-.163],[s*.146,.175,.0],.004)}stab(KOPF,c,[-.021,.18,-.179],[.021,.18,-.179],.0042)}
function hand(s,c,faust){
let k=s<0?ELLE:ELLE+2,x=s*GRIFF[0],y=GRIFF[1],z=GRIFF[2]
if(!fein){oval(k,c,x,y,z,.045,.074,.055);oval(k,c,x-s*.02,y+.004,z-.05,.018,.04,.02);return}
if(faust){oval(k,c,x-s*.006,y-.006,z,.054,.062,.066);oval(k,c,x-s*.03,y-.01,z-.05,.025,.036,.022);return}
oval(k,c,x,y+.012,z,.03,.054,.05)
for(let i=0;i<4;i++){let q=z-.034+i*.0225,l=[.92,1,.96,.78][i];stab(k,c,[x,y-.022,q],[x-s*.006,y-.022-.052*l,q],.0125);stab(k,c,[x-s*.006,y-.07*l,q],[x-s*.03,y-.02-.082*l,q],.0115);oval(k,c,x-s*.006,y-.022-.052*l,q,.0125,.0125,.0125);oval(k,c,x-s*.031,y-.021-.082*l,q,.0115,.0115,.0115)}
stab(k,c,[x,y+.02,z-.035],[x-s*.018,y-.022,z-.07],.0145);oval(k,c,x-s*.018,y-.022,z-.07,.0145,.0145,.0145);stab(k,c,[x-s*.018,y-.022,z-.07],[x-s*.03,y-.052,z-.066],.0125)}
function schuhe(art,c,c2){for(let s of [-1,1]){let k=s<0?FUSS:FUSS+3,y=-.072,z=-.038
if(art==='haus'){huelle(k,c,[[y-.035,.075,.14,z],[y+.01,.085,.15,z],[y+.06,.075,.1,z-.03],[y+.075,.05,.06,z-.03]]);oval(k,c2,0,y+.075,z-.085,.035,.025,.035);continue}
huelle(k,c2,[[y-.035,.084,.157,z],[y-.028,.096,.18,z],[y-.003,.097,.182,z]]);huelle(k,c,[[y-.004,.094,.178,z],[y+.03,.095,.172,z],[y+.068,.09,.14,z+.018],[y+.1,.083,.105,z+.036],[y+(art==='stiefel'?.2:.135),.085,.1,z+.042]])
if(fein){for(let i=0;i<3;i++)kiste(k,art==='stiefel'?0x3a3030:creme,0,y+.068+i*.02,z-.098+i*.024,.07,.008,.016,.6);if(art!=='stiefel')oval(k,c2,0,y+.015,z-.135,.07,.028,.045)}}}

function koerper(o){
let {br=1,bauch=0,haut}=o,f=o.frau,x=o.stoff??0x584584,ae=o.aermel??x,ho=o.hose??0x263552
let R=RUMPF.map(([y,a,b])=>{let t=f?(y>.3?.89:y>-.03&&y<.2?.86:.97):1,c=bauch*Math.max(0,1-Math.abs(y-.08)/.24);return [y,a*br*t+c*.35,b*(.6+.4*br)*(f&&y>-.03&&y<.2?.9:1)+c*.6+(f&&y>.24&&y<.42?.012:0),-c*.55-(f&&y>.24&&y<.42?.012:0)]})
if(o.stepp){let q=[];for(let i=0;i<=22;i++){let y=-.1+i*.03,a=schnitt(R,y),p=i%2?.026:.006;q.push([y,a[1]+p,a[2]+p,a[3]])}R=[...q.filter(a=>a[0]<.55),...R.filter(a=>a[0]>.55)]}
if(o.weit)R=R.map(([y,a,b,c])=>[y,a+o.weit*(y<.5?1:.4),b+o.weit*(y<.5?1:.4),c])
huelle(TORSO,x,R,{n:fein?28:10,zell:o.zell})
oval(BODY,ho,0,.885,0,.2*(.5+.5*br)+bauch*.2,.1,.152+bauch*.2)
walze(TORSO,haut,0,.6,.004,f?.076:.09*(.7+.3*br),.19)
if(o.ausschnitt)flicken(TORSO,haut,R,.5,.59,{mitte:PI,w0:.05,w1:.8,lift:.005})
let P=(c,y0,y1,opt)=>flicken(TORSO,c,R,y0,y1,opt)
// Arme
for(let s of [-1,1]){let k=s<0?ARM:ARM+2,wf=armW(s),A=seite(mal(AERMEL,.55+.45*br*(f?.88:1)),s),ob=B.ruhe[k][1],w=(X,Y)=>wf(X,Y)
if(o.kurz){huelle(k,haut,A.map(([y,a,b,c,d])=>[y,a*(y<-.4?.8:.84),b*(y<-.4?.8:.8),c,d]),{wf:w});huelle(k,ae,[schnitt(A,-.21),...A.filter(q=>q[0]>-.2)],{wf:w,lift:.006,zell:o.aermelzell})}
else huelle(k,ae,A,{wf:w,zell:o.aermelzell})
if(o.aermeltraeger)huelle(k,haut,A.map(([y,a,b,c,d])=>[y,a*.9,b*.9,c,d]),{wf:w})
for(let [y0,y1,c] of o.armband||[])flicken(k,c,A,y0,y1,{wf:w,lift:.006})
if(!o.kurz&&fein)flicken(k,o.bund??mix(ae,0,.22),A,-.508,-.478,{wf:w,lift:.004})
stab(k+1,o.haende??haut,[s*GRIFF[0],-.2,-.045],[s*GRIFF[0],GRIFF[1]+.02,GRIFF[2]],f?.034:.04*(.6+.4*br),null,fein?10:5);hand(s,o.haende??haut,o.faust)}
// Beine
let H=mal(HOSE,(o.beine??1)*(.62+.38*br)*(f?.93:1))
for(let s of [-1,1]){let k=s<0?BEIN:BEIN+3,wf=beinW(s),L=seite(H,s);huelle(k,ho,L,{wf});if(o.streifen)for(let m of [s*PI/2-.09,s*PI/2+.09])flicken(k,o.streifen,L,-.77,-.0,{wf,mitte:m,w0:.045,lift:.004,n:2})
if(o.taschen&&fein)kiste(k,mix(ho,0,.12),s*.118,-.26,.0,.035,.17,.13,0,0,s*.05,wf);if(o.reflex)flicken(k,0xf2f4e8,L,-.62,-.57,{wf,lift:.005})
if(fein&&!o.rock)flicken(k,mix(ho,0,.2),L,-.782,-.762,{wf,lift:.003})}
schuhe(o.schuhart||'turn',o.schuh??creme,o.sohle??0xf5efe4)
// Oberteil-Details
let zu=mix(x,0,.3),hell=licht(x,1.3)
if(o.druck)P(0xffffff,o.dy0??.17,o.dy1??.44,{mitte:PI,w0:o.dw??.62,zell:o.druck,lift:.005})
if(o.ruecken)P(0xffffff,.12,.47,{mitte:0,w0:.78,zell:o.ruecken,lift:.005})
if(o.saum!==undefined)P(o.saum,-.12,-.07,{lift:.006})
if(o.offen!==undefined){P(zu,R[0][0],.565,{mitte:PI,w0:.4,w1:.3,lift:.005});P(o.offen,R[0][0],.575,{mitte:PI,w0:.33,w1:.24,lift:.009,zell:o.offenzell})}
if(o.zip){P(zu,-.115,.57,{mitte:PI,w0:.035,lift:.006,n:2});P(stahlgrau,-.115,.57,{mitte:PI,w0:.013,lift:.009,n:2})}
if(o.kragen!==undefined)huelle(TORSO,o.kragen,[[.545,.17,.142],[.585,.132,.128],[.632,.13,.128,.004],[.636,.12,.118,.004]],{w0:PI-.18,w1:PI-.5})
if(o.sakko){let h=o.sakko;P(zu,-.0,.58,{mitte:PI,w0:.02,w1:.72,lift:.006});P(h,.04,.585,{mitte:PI,w0:.015,w1:.48,lift:.01});if(o.krawatte)P(o.krawatte,.05,.56,{mitte:PI,w0:.08,w1:.05,lift:.016,n:2});for(let i=0;i<2;i++)oval(TORSO,zu,.0,-.02-i*.07,schnitt(R,-.02)[3]-schnitt(R,-.02)[2]-.007,.011,.011,.006);for(let s of [-1,1])P(zu,.0,.02,{mitte:PI+s*.85,w0:.24,lift:.006,n:4})}
if(o.hoodie){oval(TORSO,x,0,.565,.115,.17,.066,.1,-.25);ring(TORSO,hell,0,.578,.02,.142,.026,PI/2-.2,0,0,TAU,.95);P(zu,-.05,.135,{mitte:PI,w0:.72,w1:.45,lift:.012});P(hell,-.044,.128,{mitte:PI,w0:.68,w1:.42,lift:.016});for(let s of [-1,1])stab(TORSO,creme,[s*.05,.55,-.145],[s*.058,.41,-.2],.006)}
if(o.guertel!==undefined){P(o.guertel,-.1,-.065,{lift:.009});kiste(TORSO,stahlgrau,0,-.082,-.176-bauch*.2,.05,.036,.014)}
if(o.rock){let l=o.rock,w=o.rockweit??.05;huelle(TORSO,x,[[-l,.235*br+w,.19+w],[-l*.66,.232*br+w*.7,.182+w*.7],[-.16,.232*br+w*.2,.172+w*.3],[-.02,.235*br*(f?.9:1),.172],[.06,.236*br*(f?.86:1),.168]],{wf:rockW(),n:fein?28:10,zell:o.zell,...(o.rockoffen?{w0:PI-.28,w1:PI-.2}:{})})}
return R}

// Kette, die auf der Brust aufliegt
function kette(R,c,tief,rad,n=26){let q=[];for(let i=0;i<=n;i++){let a=i/n*TAU,y=.593-tief*Math.pow(.5-.5*cos(a),6),[,x,z,o]=schnitt(R,y);q.push([sin(a)*(x+rad),y,cos(a)*(z+rad)+o])}for(let i=0;i<n;i++)stab(TORSO,c,q[i],q[i+1],rad)}
// ---------- Kleiderschrank ----------
const HAUT=[0x995738,0xdba880,0xb87650,0xe6b894] // reihum verteilt, sagt nichts über irgendwen aus
// Was El Laküe anziehen kann; Namen, Preise und Fundorte stehen in sammeln.js
const goldkette=R=>kette(R,0xe9b93c,.13,.0085),schalrund=(c,c2)=>R=>{for(let j=0;j<2;j++)ring(TORSO,j?c2:c,0,.585+j*.032,-.01,.13-j*.006,.028,PI/2+.15);for(let i=0;i<5;i++)kiste(TORSO,i%2?c2:c,.075,.5-i*.055,schnitt(R,.5-i*.055)[3]-schnitt(R,.5-i*.055)[2]-.016,.075,.057,.022)}
const bommel=(c,c2,b)=>()=>{hut('muetze',c,c2);oval(KOPF,b,0,.43,.0,.042,.04,.042)}
export const GARDEROBE={
jacke:{
kings:[{zell:JACKE,stoff:0xffffff,aermel:creme,armband:[[-.508,-.49,schwarz],[-.49,-.474,gelb],[-.474,-.456,schwarz],[-.17,-.135,gelb],[-.128,-.095,schwarz]],bund:schwarz,saum:gelb},R=>{kette(R,gelb,.0,.013);for(let i=0;i<6;i++)oval(TORSO,stahlgrau,.012,.46-i*.084,schnitt(R,.46-i*.084)[3]-schnitt(R,.46-i*.084)[2]-.004,.012,.012,.008);goldkette(R)}],
regen:[{stoff:0xf2c418,rock:.2,rockweit:.03,kragen:0xd9ab10,zip:1,armband:[[-.45,-.42,0xf4f6e8]]},R=>flicken(TORSO,0xf4f6e8,R,.02,.06,{lift:.007})],
winter:[{stoff:0xb3262e,stepp:1,zip:1,kragen:0x8c1c24}],
leder:[{stoff:0x1d1b21,offen:0xe9e4da,kragen:0x2a2730,saum:0x121016,bund:0x121016,guertel:0x2a2730},goldkette],
hoodie:[{stoff:0x337769,hoodie:1,druck:SHIRTS[1][1],dy0:.19,dy1:.46,dw:.55}],
pulli:[{stoff:0x9c2230,saum:0x1f5a38,bund:0x1f5a38,kragen:0x1f5a38,aermel:0x9c2230,armband:[[-.3,-.27,0xf4efe2],[-.2,-.17,0x1f5a38]],druck:DRUCK.pulli,dy0:.1,dy1:.46,dw:.75}],
karo:[{stoff:0xffffff,zell:DRUCK.karo,aermel:0xffffff,aermelzell:DRUCK.karo,offen:0x24242e}],
trikot:[{stoff:0x2f62a8,kurz:1,ausschnitt:1,aermel:0xc8353a,saum:0xc8353a,druck:DRUCK.zehn,dy0:.1,dy1:.46,dw:.65,ruecken:DRUCK.zehn}],
blaumann:[{stoff:0x2d5089,hose:0x2d5089,kragen:0x27457a,zip:1,taschen:1,ruecken:DRUCK.werkstatt},R=>flicken(TORSO,0xffffff,R,.33,.42,{mitte:PI-.55,w0:.18,zell:DRUCK.name,lift:.007})],
tuffi:[{stoff:0x9aa3b0,hoodie:1,druck:DRUCK.tuffi,dy0:.17,dy1:.48,dw:.62}],
gold:[{stoff:0xd8a62c,sakko:0x1c1822,krawatte:0x7a1c2a,aermel:0xd8a62c},goldkette]},
kopf:{kappe(){hut('kappe',0x151522);oval(KOPF,0x0d0e18,0,.246,.172,.073,.04,.014);kiste(KOPF,gelb,.036,.224,.19,.019,.023,.008)},ohne(){},
rueck:()=>hut('rueckwaerts',0xb3262e,0xf4efe2),muetze:()=>hut('muetze',0x2b3f6e,gelb),bommel:bommel(0x2f6b4a,0xf4efe2,0xf4efe2),bucket:()=>hut('bucket',0xd8cdb4,0x2b3f6e),
weihnacht(){huelle(KOPF,0xf6f3ec,[[.2,.158,.166],[.212,.178,.186],[.262,.178,.186],[.274,.158,.166]]);huelle(KOPF,0xc4202c,[[.262,.16,.168],[.33,.137,.146,.012],[.39,.096,.106,.04],[.43,.058,.066,.085],[.445,.03,.034,.13],[.448,.001,.001,.14]]);stab(KOPF,0xc4202c,[0,.42,.1],[.07,.33,.2],.03);oval(KOPF,0xffffff,.082,.305,.21,.04,.04,.04)},
krone:()=>hut('krone'),kopfhoerer:()=>kopfhoerer(KOPF,0x20222e,0xff7a28)},
brille:{sonne:()=>brille(0x14141a,true),gold:()=>brille(0xe0b040,true),lese:()=>brille(0x7a3a24,false),ski(){flicken(KOPF,0xf28a1c,mal(SCHAEDEL,1.09),.125,.225,{mitte:PI,w0:1.05,lift:.012});flicken(KOPF,0x22304a,mal(SCHAEDEL,1.09),.14,.21,{mitte:PI,w0:.9,lift:.018});flicken(KOPF,0x1a1a22,mal(SCHAEDEL,1.05),.16,.19,{mitte:0,w0:2.2,lift:.01})}},
schuhe:{turn:{},rot:{schuh:0xc4202c,sohle:0xffffff},stiefel:{schuhart:'stiefel',schuh:0x6d4424,sohle:0x2a1c14},haus:{schuhart:'haus',schuh:0x8c5a78,sohle:0xf4e6ee},gold:{schuh:0xe2b13a,sohle:0xfff4d0}},
hose:{jeans:{hose:0x263552},jogger:{hose:0x1c1c24,streifen:0xf4efe2},cargo:{hose:0x5a5f3e,taschen:1},karohose:{hose:0x6e2f38,streifen:0xe0b040}},
hals:{ernas:schalrund(0xc9466a,0xf0d9a0),blau:schalrund(0x2f62a8,0xf4efe2)}}
const KLEIDER={
lakuee:k=>{k=k||{};let j=GARDEROBE.jacke[k.jacke]||GARDEROBE.jacke.kings,h=GARDEROBE.hose[k.hose]||GARDEROBE.hose.jeans,s=GARDEROBE.schuhe[k.schuhe]||GARDEROBE.schuhe.turn
return [{haar:0x1c1418,bart:'stoppeln',frisur:['muetze','bommel','bucket','weihnacht','rueck'].includes(k.kopf)?'hut':'kurz',...h,...s,...j[0]},R=>{(GARDEROBE.kopf[k.kopf]||GARDEROBE.kopf.kappe)();GARDEROBE.brille[k.brille]?.();GARDEROBE.hals[k.hals]?.(R);j[1]?.(R)
for(let q of [-1,1])oval(KOPF,creme,q*.158,.115,.0,.009,.009,.009)}]},
seb:()=>[{gr:.97,stoff:0x2b3547,hose:0x3d4450,schuh:0x25a0c0,haar:0x4a2f22,frisur:'kurz',bart:'stoppeln',hoodie:1,druck:DRUCK.seb,dy0:.19,dy1:.47,dw:.6,taschen:1,laecheln:.8,steh:'werkzeug',augen:0x3c6a86},()=>{
kopfhoerer(0,0x20222e,0x3fd4ff,true)
walze(TORSO,0xd8a83a,.235,-.02,.0,.045,.05,PI/2,0,0,12);stab(TORSO,0x2a2a34,[-.21,-.12,-.09],[-.23,.03,-.07],.012);for(let i=0;i<3;i++)walze(ELLE,[0x3fd4ff,schwarz,0xffd34a][i],-.017,-.2+i*.014,-.045,.066,.01)}],
lakruemeli:()=>[{gr:.98,br:1.07,bauch:.06,stoff:0x2d5089,hose:0x2d5089,beine:1.08,schuh:0x4a3328,sohle:0x1c1a1e,schuhart:'stiefel',haar:0x33241f,bart:'voll',frisur:'kurz',haende:mix(0xb87650,0x181418,.62),kragen:0x27457a,zip:1,ruecken:DRUCK.werkstatt,laecheln:.9,taschen:1,steh:'huefte'},R=>{
hut('kappe',0x8f2830,0xf0d9a0);flicken(TORSO,0xffffff,R,.33,.42,{mitte:PI-.55,w0:.18,zell:DRUCK.name,lift:.007})
for(let [a,y] of [[2.6,.1],[3.7,.02],[2.9,-.05],[3.6,.27]])flicken(TORSO,0x1c2436,R,y,y+.05,{mitte:a,w0:.12,w1:.07,lift:.006})
oval(KOPF,0x3a2a2a,.092,.105,-.122,.02,.012,.012,0,-.6);oval(TORSO,0xc8392f,-.15,-.12,.14,.06,.1,.03,.2);kiste(TORSO,stahlgrau,.17,-.12,-.1,.03,.16,.02,0,0,.15)
stab(TORSO,0xe8e0cc,[.13,.36,-.182],[.13,.46,-.185],.008)}],
ziege:()=>[{gr:1,br:.97,stoff:0x4f6236,aermel:0x4f6236,hose:0x6d5a44,schuh:0x8a5a34,sohle:0x3a2a22,schuhart:'stiefel',haar:0x6a4a2c,bart:'ziege',frisur:'lang',weit:.022,offen:0xd8c9a0,rock:.36,rockoffen:1,rockweit:.035,laecheln:.7,augen:0x5f7a3c,steh:'taschen',schlaefrig:.35},R=>{
hut('bucket',0xc9b27a,0x4a7a3a);oval(TORSO,0x4f6236,0,.56,.12,.18,.07,.105,-.25);ring(TORSO,0x9a7a52,0,.58,.02,.152,.03,PI/2-.2)
for(let s of [-1,1]){flicken(TORSO,0x43542e,R,-.02,.1,{mitte:PI+s*.85,w0:.28,lift:.014});flicken(TORSO,0x5c7040,R,.075,.105,{mitte:PI+s*.85,w0:.3,lift:.02});flicken(TORSO,0x43542e,R,.3,.4,{mitte:PI+s*.75,w0:.2,lift:.012})}
for(let i=0;i<9;i++){let a=PI+(i-4)*.17;oval(TORSO,i%2?0xb8703a:0x3f6a8a,sin(a)*.15,.52-.055*cos((i-4)*.36),-.12-.075*cos((i-4)*.3),.012,.012,.012)}
for(let i=0;i<3;i++)oval(KOPF,0x5fa040,.17,.285+i*.018,-.05+i*.02,.012,.034,.007,.3,0,-.5+i*.4)}],
kraehe:()=>[{gr:1.02,br:.98,stoff:0x1b1826,hose:0x15141e,schuh:0x22202c,sohle:0x100f16,schuhart:'stiefel',haar:0x12101a,frisur:'lang',weit:.02,offen:0x1b1826,rock:.72,rockoffen:1,rockweit:.085,laecheln:.35,augen:0x7a4fc0,steh:'huefte'},R=>{
flicken(TORSO,0xffffff,R,.2,.44,{mitte:PI,w0:.3,zell:DRUCK.krone,lift:.013});for(let s of [-1,1])flicken(TORSO,0x6a3fae,R,-.12,.56,{mitte:PI+s*.38,w0:.03,lift:.016,n:2})
hut('krone');kopfhoerer(KOPF,0x23202e,0x9a5cff)
let n=30;for(let j=0;j<3;j++)for(let i=0;i<n-j*4;i++){let t=i/(n-j*4-1),a=-2.55+5.1*t,r=.2+j*.045,w=[0x0d0c14,0x201c30,0x2c2542][(i+j)%3];oval(TORSO,w,sin(a)*(r+.05),.6-j*.045,cos(a)*(r-.02)+.01,.02,.012+.004*(i%3),.078,.55+.3*j,a,0)}
for(let i=0;i<9;i++){let a=-1.5+3*i/8;oval(TORSO,0x15121e,sin(a)*.21,.665,cos(a)*.16+.03,.022,.075,.012,-.5*cos(a),a,-sin(a)*.4)}
oval(TORSO,0xe8b93c,0,.535,-.165,.026,.026,.012);oval(TORSO,0xa03048,0,.535,-.176,.014,.014,.008)}],
ayhmed:()=>[{gr:.96,br:1.02,bauch:.035,stoff:0xff7a1f,aermel:0x30384a,hose:0x2c3240,schuh:0x3a3034,sohle:0xd8a040,schuhart:'stiefel',haar:0x201a1c,frisur:'glatt',bart:'stoppeln',laecheln:1,taschen:1,ruecken:DRUCK.vorne,guertel:0x1c1a22,weit:.014,steh:'telefon',reflex:1},R=>{
for(let y of [-.02,.075])flicken(TORSO,0xf2f4e4,R,y,y+.045,{lift:.007});for(let s of [-1,1])flicken(TORSO,0xf2f4e4,R,.12,.56,{mitte:PI+s*.62,w0:.1,w1:.14,lift:.007,n:3})
flicken(TORSO,0x30384a,R,-.12,.585,{mitte:PI,w0:.07,w1:.38,lift:.008});flicken(TORSO,0xe8e2d4,R,.42,.59,{mitte:PI,w0:.05,w1:.3,lift:.012})
let x=.225,z=-.12;ring(TORSO,stahlgrau,x,-.13,z,.034,.005,0,.6);for(let i=0;i<5;i++){let a=-.5+i*.25;stab(TORSO,i%2?0xe0b040:stahlgrau,[x,-.155,z],[x+sin(a)*.07,-.155-cos(a)*.085,z-.01*i],.0075);oval(TORSO,i%2?0xe0b040:0xc04040,x+sin(a)*.02,-.17,z-.01*i,.014,.014,.006)}
walze(ELLE,0xd8b040,-.017,-.215,-.045,.066,.02);kiste(ELLE,0x14141c,-.082,-.215,-.045,.012,.035,.04)}],
mike:()=>[{gr:1.1,br:1.24,bauch:.02,stoff:0xa8232f,hose:0x20222e,streifen:0xf5f0e8,schuh:0xf4f0e8,haar:0x241a1a,frisur:'kurz',bart:'voll',kopfb:1.04,laecheln:1,zip:1,kragen:0xf5f0e8,saum:0x7c1722,ruecken:DRUCK.box,haende:0xf0e6d2,faust:1,bund:0xf0e6d2,armband:[[-.5,-.44,0xf0e6d2],[-.44,-.425,0xd8c8a8],[-.425,-.36,0xf0e6d2]],steh:'stark'},R=>{
for(let s of [-1,1]){flicken(TORSO,0xf5f0e8,R,.4,.56,{mitte:s*1.35,w0:.05,w1:.05,lift:.006});let k=s<0?ELLE:ELLE+2;for(let i=0;i<4;i++)ring(k,i%2?0xd8c8a8:0xfaf2e2,s*.013,-.27-i*.022,-.058,.052,.0085,PI/2+.2*(i%2?1:-1));for(let i=0;i<4;i++)oval(k,mix(0xb87650,0xf0e6d2,.15),s*.02,-.355,-.095+i*.024,.014,.014,.013)}
kette(R,0xe9b93c,.15,.01)
flicken(TORSO,0xffffff,R,.33,.43,{mitte:PI-.62,w0:.16,zell:DRUCK.box,lift:.007})}],
mira:()=>[{gr:.94,frau:1,stoff:0x1d4f7c,hose:0x22304a,schuh:0x20202c,sohle:0x14141c,haar:0x4a2f22,frisur:'zopf',lippen:0xb8505a,wimpern:1,augen:0x3c6a86,sakko:0xf0f4f8,krawatte:0xff8a2c,ruecken:DRUCK.bahn,armband:[[-.45,-.43,0xff9a3c],[-.42,-.4,0xff9a3c]],laecheln:.8},R=>{
hut('kappe',0x1d4f7c,0xff9a3c);flicken(KOPF,0xff9a3c,[[.213,.158,.174,-.006],[.25,.168,.182,-.006]],.218,.236,{lift:.004});for(let s of [-1,1])kiste(TORSO,0xff9a3c,s*.2,.527,0,.08,.012,.07,0,0,s*-.45)
flicken(TORSO,0xe8edf4,R,.33,.36,{mitte:PI-.75,w0:.17,lift:.009});stab(TORSO,schwarz,[-.12,.5,-.15],[-.13,.36,-.18],.01);kiste(TORSO,0x20222e,-.135,.35,-.19,.045,.07,.025)}],
erna:()=>[{gr:.86,br:1.02,frau:1,bauch:.05,haut:0xdba888,stoff:0xffffff,zell:DRUCK.kittel,aermel:0xd9c6dd,hose:mix(0xdba888,0xb08a70,.5),beine:.8,schuhart:'haus',schuh:0xa8485e,sohle:0xffe6ee,haar:0xc9c6cc,braue:0xa8a2a8,frisur:'dutt',rock:.5,rockweit:.04,laecheln:1,wimpern:1,lippen:0xb8606a,augen:0x4f7fa0,steh:'schuerze',kragen:0xfdf6ee,buckel:.16},R=>{
brille(0xb08a3c);for(let s of [-1,1]){flicken(TORSO,0x8fa4d4,R,-.09,.04,{mitte:PI+s*.62,w0:.26,lift:.012});for(let q of [0,1,2])stab(KOPF,mix(0xdba888,0x7a4038,.35),[s*.094,.17-q*.008,-.13+q*.002],[s*.115,.178-q*.014,-.105],.0018);stab(KOPF,mix(0xdba888,0x7a4038,.35),[s*.034,.112,-.163],[s*.048,.075,-.148],.0022);oval(KOPF,0xe8a898,s*.082,.112,-.128,.026,.02,.012,0,s*-.6);oval(KOPF,0xf6f0e4,s*.158,.108,0,.011,.011,.011)}
for(let i=0;i<6;i++)oval(TORSO,0xfdf6ee,0,.5-i*.095,schnitt(R,.5-i*.095)[3]-schnitt(R,.5-i*.095)[2]-.007,.012,.012,.006)
kiste(TORSO,0xfaf4ea,-.12,.05,-.215,.07,.05,.01,.0,.3,.2);for(let i=0;i<9;i++){let a=PI+(i-4)*.21;oval(TORSO,0xf6f0e4,sin(a)*.125,.558,cos(a)*.135,.012,.012,.012)}}],
kralle:()=>[{gr:1.03,br:1.14,bauch:.05,stoff:0x3a2420,hose:0x1e1c24,schuh:0x4a2a1c,sohle:0x140f10,haar:0x2a1c18,frisur:'glatze',bart:'schnauz',boese:1,laecheln:-.6,weit:.015,offen:0xe8e2d8,rock:.62,rockoffen:1,rockweit:.06,steh:'verschraenkt',guertel:undefined},R=>{
for(let s of [-1,1]){flicken(TORSO,0x4d322b,R,.2,.575,{mitte:PI+s*.52,w0:.1,w1:.32,lift:.018});oval(KOPF,0xe9b93c,s*.158,.108,0,.01,.014,.01)}
huelle(TORSO,0x4d322b,[[.54,.19,.155],[.6,.155,.145,.01],[.645,.165,.155,.014]],{w0:2.3,w1:2.2})
for(let i=0;i<15;i++){let a=PI+(i-7)*.15;oval(TORSO,i%2?0xf2c84c:0xd9a02c,sin(a)*.17,.51-.1*cos((i-7)*.21),-.115-.098*cos((i-7)*.2),.017,.014,.012,0,0,i%2?.6:-.6)}oval(TORSO,0xf2c84c,0,.385,-.222,.032,.036,.012)
for(let i=0;i<3;i++)oval(ELLE+2,0xf2c84c,.02,-.335,-.095+i*.024,.016,.01,.013);stab(KOPF,0xe0a08c,[.095,.21,-.125],[.105,.09,-.135],.0035)}],
torben:()=>[{gr:.99,br:.96,stoff:0x2c4a66,stepp:1,aermel:0xf0f3f7,hose:0xb7a078,schuh:0x7a4a30,sohle:0xf0e8da,haar:0xa5824e,frisur:'glatt',laecheln:1,augen:0x6a8a9a,zip:0,steh:'reiben',armband:[]},R=>{
flicken(TORSO,0xf0f3f7,R,.1,.585,{mitte:PI,w0:.04,w1:.42,lift:.02});flicken(TORSO,0x16283a,R,-.1,.1,{mitte:PI,w0:.02,lift:.024,n:2});for(let s of [-1,1])kiste(TORSO,0xffffff,s*.055,.575,-.135,.075,.014,.06,.7,s*.5,s*-.5)
walze(ELLE,0xd9dde4,-.017,-.215,-.045,.07,.022);oval(ELLE,0x1b2434,-.09,-.215,-.045,.01,.024,.024);flicken(TORSO,0xe8b040,R,.35,.38,{mitte:PI-.8,w0:.08,lift:.03})}],
stahl:()=>[{gr:.99,frau:1,br:.98,haut:0xe2b294,stoff:0x5a6372,hose:0x5a6372,beine:.96,schuh:0x16161e,sohle:0x16161e,haar:0xf0e2ba,braue:0xb09a70,frisur:'bob',lippen:0xb02a3c,wimpern:1,augen:0x6a9ac0,laecheln:-.3,sakko:0xfafafa,steh:'verschraenkt'},()=>{
oval(TORSO,0xdfe6f0,.12,.4,-.188,.02,.02,.008);kiste(TORSO,0x36c0a0,.12,.4,-.196,.01,.026,.006,0,0,.5);for(let s of [-1,1]){oval(KOPF,0xf4f6fa,s*.158,.103,0,.009,.016,.009);walze(s<0?FUSS:FUSS+3,0x16161e,0,-.078,.09,.022,.07)}}],
polizist:()=>[{gr:.98,frau:1,br:1.04,stoff:0x1f3157,hose:0x182440,schuh:0x14141c,sohle:0x0c0c12,schuhart:'stiefel',haar:0x6a3a24,frisur:'zopf',wimpern:1,laecheln:.1,druck:DRUCK.polizei,dy0:.28,dy1:.46,dw:.56,ruecken:DRUCK.polizei,guertel:0x14141c,kragen:0x1f3157,taschen:1,weit:.01,steh:'huefte'},R=>{
hut('polizei',0x1f3157);for(let s of [-1,1]){kiste(TORSO,0x8fb0e8,s*.2,.532,0,.08,.012,.06,0,0,s*-.45);kiste(TORSO,0x14141c,s*.21,-.11,-.09,.05,.1,.05,0,s*-.6)}
walze(TORSO,0x14141c,-.23,-.12,.05,.02,.2);kiste(TORSO,0x20222c,-.13,.47,-.175,.04,.075,.03);flicken(TORSO,0xe4eaf4,R,.04,.075,{lift:.007})}],
streife1:()=>{let [o,z]=KLEIDER.polizist();return [{...o,gr:1,frau:0,br:1.1,bauch:.09,wimpern:0,haar:0x6a5a50,frisur:'kurz',bart:'schnauz',haut:0xe29d74},z]},
streife2:()=>{let [o,z]=KLEIDER.polizist();return [{...o,gr:.95,haar:0xc9a060,frisur:'bob',laecheln:.6,haut:0xd6a07c},z]},
streife3:()=>{let [o,z]=KLEIDER.polizist();return [{...o,gr:1.05,frau:0,br:.9,wimpern:0,haar:0x33241f,frisur:'locken',laecheln:.9,haut:0x864531},z]},
sani:()=>[{gr:.98,stoff:0xe8452c,hose:0xe8452c,schuh:0x20202a,sohle:0x101018,schuhart:'stiefel',haar:0x2c2020,frisur:'kurz',druck:DRUCK.rettung,dy0:.24,dy1:.46,dw:.6,ruecken:DRUCK.rettung,haende:0x5a8fe0,reflex:1,kragen:0xf6f060,taschen:1,weit:.012,laecheln:.5,armband:[[-.42,-.38,0xf4f6e8]]},R=>{
for(let y of [.0,.1])flicken(TORSO,0xf4f6e8,R,y,y+.05,{lift:.007});kette(R,0x20242e,.11,.01);oval(TORSO,0xd0d6e0,0,.475,-.185,.024,.024,.012)}],
schlaeger:i=>[[
{gr:1.03,br:1.12,stoff:0x24242e,hose:0x3a3f34,schuhart:'stiefel',schuh:0x1a181e,sohle:0x0c0c10,maske:1,frisur:'glatze',boese:1,taschen:1,zip:1},
{gr:1.0,stoff:0x5a2630,hose:0x20222c,streifen:0xe8e2da,schuh:0xe8e2da,haar:0x2a1c18,frisur:'kurz',bart:'stoppeln',boese:1,laecheln:-.7,hoodie:1},
{gr:1.06,br:1.2,stoff:0xd8d2c8,aermel:0xd8d2c8,kurz:1,hose:0x2c3448,schuhart:'stiefel',schuh:0x3a2a22,sohle:0x100e10,haar:0x1c1418,frisur:'glatze',bart:'voll',boese:1,laecheln:-.8,guertel:0x1a181e,bauch:.05},
{gr:.97,br:1.03,stoff:0x43542e,hose:0x24242c,schuh:0x30303a,haar:0x8a5a34,frisur:'kurz',boese:1,laecheln:-.5,offen:0x1a1a22,weit:.015,kragen:0x35431f,bart:'stoppeln'},
{gr:.98,frau:1,br:1.05,stoff:0x20202a,hose:0x3a3444,schuhart:'stiefel',schuh:0x18161c,sohle:0x0c0c10,haar:0xb03a4a,frisur:'zopf',boese:1,wimpern:1,laecheln:-.6,offen:0x8a8a92,kragen:0x20202a,saum:0x14141a}][i%5],R=>{
i%=5;if(i===0)hut('sturm',0x1a1a22);if(i===1)hut('kapuze',0x5a2630);if(i===3){hut('muetze',0x1e1e28,0x9a2a30);for(let j=0;j<2;j++)ring(TORSO,0x30303c,0,.585+j*.03,-.01,.128,.026,PI/2+.15)}
if(i===2){for(let s of [-1,1])for(let j=0;j<4;j++)ring(s<0?ELLE:ELLE+2,0x2c3f52,s*.012,-.07-j*.035,-.012-j*.008,.069-j*.003,.0035,PI/2+.3*(j%2?1:-1));stab(KOPF,0xd88a78,[-.09,.24,-.122],[-.1,.1,-.138],.0035)}
if(i===4||i===1)brille(0x101016,i===4);for(let s of [-1,1])oval(s<0?ELLE:ELLE+2,0x1a1a20,s*GRIFF[0],GRIFF[1]+.005,GRIFF[2],.036,.05,.055)}]}
for(let i=0;i<4;i++)KLEIDER['platz'+(i+1)]=()=>[{gr:[.98,1.01,.95,1][i],br:[1,1.05,.96,1.1][i],stoff:PLATZ[i],kurz:1,ausschnitt:1,druck:DRUCK.platz[i],dy0:.08,dy1:.46,dw:.68,ruecken:DRUCK.platzname[i],hose:[0x2c3a58,0x3a3a42,0x5a5262,0x30465a][i],schuh:creme,haar:[0x33241f,0x5a3a26,0x1f181c,0x7a5a38][i],frisur:['kurz','locken','glatt','kurz'][i],bart:[0,'stoppeln',0,'voll'][i],laecheln:.8}]

// ---------- Zusammenbau ----------
function ruhe(br){let s=.285*br,r=[];r[BODY]=[0,0,0];r[TORSO]=[0,.96,0];r[KOPF]=[0,1.58,0];r[MUND]=[0,1.6485,0];r[LID]=[0,1.7755,0];r[BRAUE]=[0,1.791,0]
for(let i of [0,1]){let k=i?1:-1,a=ARM+i*2,b=BEIN+i*3;r[a]=[k*s,1.397,0];r[a+1]=[k*(s+.05),1.127,.045];r[b]=[k*.121*(.6+.4*br),HUEFT,0];r[b+1]=[r[b][0]+k*.025,HUEFT-OB,-.01];r[b+2]=[r[b][0]+k*.044,HUEFT-OB-UN,0]}
r[16]=[-.62,.42,-.25];r[17]=[-.62,.4,-.25];r[18]=[-.62,.4,-.25];r[19]=[.17,1.22,-.27];r[20]=[0,1.6485,0];return r}
const ELTERN=[-1,0,1,2,2,2,1,6,1,8,0,10,11,0,13,14,-1,16,16,1,2]
const leute=new Map();let schlaegerNr=0,haltNr=0
function bauen(id,o,zusatz,detail){
fein=detail;let br=(o.br||1)*(o.frau?.92:1),r=ruhe(br);neuB(r);o.haut??=HAUT[0]
let R=koerper(o);kopf(o);if(o.bart)bart(o.bart,mix(o.haar??0,0x1a1014,.15),o.haut);if(o.frisur)frisur(o.frisur,o.haar??0x2a1c20);zusatz?.(R)
let model=group(scene),K=r.map((p,i)=>{let k=new T.Bone(),e=ELTERN[i],q=e<0?[0,0,0]:r[e];k.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);return k})
K.forEach((k,i)=>(ELTERN[i]<0?model:K[ELTERN[i]]).add(k));let haut=netz(model,K)
let gr=o.gr||1;K[BODY].scale.setScalar(gr)
let blob=ground(model,shadow,0,.021,0,1.2*br,.85)
let hand=[ELLE,ELLE+2].map((k,i)=>group(K[k],(i?1:-1)*GRIFF[0],GRIFF[1],GRIFF[2]))
model.visible=false
let a={model,body:K[BODY],torso:K[TORSO],head:K[KOPF],arms:[K[ARM],K[ARM+2]],elle:[K[ELLE],K[ELLE+2]],legs:[K[BEIN],K[BEIN+3]],knie:[K[KNIE],K[KNIE+3]],fuss:[K[FUSS],K[FUSS+3]],hand,blob,kind:id,name:LEUTE[id]?.name,x:0,z:0,angle:0,hp:100,pace:zuf()*6,punch:0,hit:0,down:0,wait:0,
haut,gr,spricht:false,steh:o.steh||'normal',schlaefrig:o.schlaefrig||0,buckel:o.buckel||0,_k:K,_uhr:zuf()*20,_seit:0,_name:'',_req:{},_stil:haltNr++%3}
K[SCHIRM].scale.setScalar(.0001);haltung(a,0,'stehen');return a}
/** Spielfigur umziehen: neues Netz auf dieselben Knochen, k = {jacke,kopf,brille,schuhe,hose,hals} */
export function umziehen(a,k){
let alt=a.haut;if(!alt)return;let [o,zusatz]=KLEIDER.lakuee(k);fein=true;neuB(ruhe(1));o.haut??=HAUT[0]
let R=koerper(o);kopf(o);bart(o.bart,mix(o.haar,0x1a1014,.15),o.haut);frisur(o.frisur,o.haar);zusatz(R)
let g=group(a.model),neu=netz(g,a._k);g.remove(neu);a.model.remove(g);neu.skeleton.dispose();neu.bind(alt.skeleton,alt.bindMatrix);alt.removeFromParent();alt.geometry.dispose();a.model.add(neu);a.haut=neu}
export function figur(id,neu=false){
if(id==='passant')return passant()
if(!KLEIDER[id])id='platz1'
if(!neu&&leute.has(id))return leute.get(id)
let [o,z]=KLEIDER[id](id==='schlaeger'?schlaegerNr++:0),n=Object.keys(LEUTE).indexOf(id);o.haut??=HAUT[(id==='schlaeger'?schlaegerNr:n)%4]
let a=bauen(id,o,z,true);if(!neu)leute.set(id,a);return a}

const PHAUT=[0x864531,0xb36a44,0x6a392a,0xe29d74,0xc98a62,0xd6a07c],PHAAR=[0x1c1418,0x33241f,0x5a3a26,0x8a5a34,0xc9a060,0x9a969c,0xa04a30],PHOSE=[0x26263b,0x354260,0x504552,0x3c4a3a,0x6d5a44,0x22242c,0x4a5a78],PJACKE=[0x2d4064,0x7a3440,0x4f6236,0x2a2a34,0xa0743c,0x3c6a6e,0x6a4a72,0xc0b49c]
let regnet=false
export function regen(an){regnet=!!an} // Passanten mit Schirm spannen ihn auf
export function passant(){
let frau=zuf()<.5,alt=zuf()<.16,art=aus(['shirt','shirt','hoodie','jacke','jacke','mantel','stepp',frau?'kleid':'karo']),[g,druck]=aus(SHIRTS),j=aus(PJACKE)
let o={frau,gr:(frau?.93:.99)*(.94+zuf()*.1),br:.94+zuf()*.18,bauch:zuf()<.3?zuf()*.09:0,haut:aus(PHAUT),haar:alt?aus([0xc9c6cc,0x9a969c]):aus(PHAAR),hose:aus(PHOSE),schuh:aus([creme,0x30303a,0x7a4a30,0xa03a44,0x3c6a8a]),frisur:frau?aus(['lang','bob','zopf','locken','dutt']):aus(['kurz','kurz','locken','glatt','glatze']),bart:!frau&&zuf()<.35?aus(['voll','schnauz','stoppeln']):0,wimpern:frau,buckel:alt?.12:0,steh:aus(['normal','taschen','verschraenkt','handy','normal'])}
if(o.bart==='stoppeln'||o.frisur==='locken'&&zuf()<.3)o.bart=0
if(art==='shirt')Object.assign(o,{stoff:g,kurz:1,druck,dw:.55})
if(art==='hoodie')Object.assign(o,{stoff:g,hoodie:1,druck,dy0:.18,dy1:.44,dw:.5})
if(art==='jacke')Object.assign(o,{stoff:j,offen:g,kragen:mix(j,0,.2),saum:mix(j,0,.25)})
if(art==='mantel')Object.assign(o,{stoff:j,rock:.45+zuf()*.2,rockweit:.07,kragen:mix(j,0,.2),zip:1})
if(art==='stepp')Object.assign(o,{stoff:j,stepp:1,aermel:zuf()<.5?j:g,zip:1,kragen:j})
if(art==='kleid')Object.assign(o,{stoff:g,kurz:1,rock:.42,rockweit:.07,hose:zuf()<.5?o.haut:0x22242c,beine:.8,ausschnitt:1})
if(art==='karo')Object.assign(o,{stoff:0xffffff,aermel:0xffffff,bund:0x7a3028,zell:DRUCK.karo,aermelzell:DRUCK.karo,kragen:0xb0453a})
let extra=zuf(),hund=zuf()<.09,schirm=zuf()<.55,ding=aus([0xb0453a,0x2d4064,0x3f7a5a,0xd8a83a,0x30303a,0x8a5aa0]),deckel=zuf(),bril=zuf()<.2
let a=bauen('passant',o,()=>{
if(deckel<.13)hut('kappe',ding,creme);else if(deckel<.2)hut('muetze',ding,creme);else if(deckel<.24)hut('bucket',ding,creme);else if(deckel<.3)kopfhoerer(KOPF,0x20222e,ding)
if(bril)brille(0x18161c)
if(extra<.24){oval(TORSO,ding,0,.27,.245,.17,.215,.095);oval(TORSO,mix(ding,0,.25),0,.18,.31,.12,.095,.05);for(let s of [-1,1]){stab(TORSO,mix(ding,0,.3),[s*.15,.53,.1],[s*.16,.5,-.165],.022);stab(TORSO,mix(ding,0,.3),[s*.16,.5,-.165],[s*.19,.12,-.15],.022)}}
else if(extra<.4){stab(TORSO,mix(ding,0,.3),[-.15,.55,-.09],[.24,.0,-.13],.013);stab(TORSO,mix(ding,0,.3),[-.15,.55,.09],[.24,.0,.13],.013);kiste(TORSO,ding,.27,-.06,0,.09,.2,.26)}
else if(extra<.55&&!hund){kiste(ELLE,aus([0xf2ead8,0xd8a83a,0x4a90b0]),-.02,-.52,-.065,.12,.27,.24);for(let z of [-.05,.05])stab(ELLE,creme,[-.02,-.39,-.065+z],[-.017,-.32,-.065],.008)}
if(schirm){stab(SCHIRM,0x3a3034,[0,-.06,0],[0,.72,.05],.011);walze(SCHIRM,ding,0,.7,.05,.56,.2,0,0,0,8,.03);walze(SCHIRM,0x3a3034,0,.82,.05,.012,.08)}
if(hund){let c=aus([0x6a4a30,0x2a2426,0xc8a878,0xe8e0d4,0x9a5a34]),c2=aus([c,0xf0e8dc,0x2a2426]),s=PFA
oval(HUND,c,0,0,0,.1,.115,.23);oval(HUND,c2,0,-.02,-.15,.085,.1,.1);oval(HUND,c,0,.13,-.27,.075,.075,.09);oval(HUND,c2,0,.105,-.36,.042,.038,.065);oval(HUND,0x141018,0,.12,-.42,.016,.013,.013);stab(HUND,c,[0,.0,-.16],[0,.13,-.25],.062);stab(HUND,c,[0,.05,.2],[0,.2,.32],.022)
for(let q of [-1,1]){oval(HUND,c2,q*.062,.17,-.25,.018,.055,.03,0,0,q*.4);oval(HUND,0x141018,q*.03,.15,-.34,.01,.011,.01);for(let v of [-1,1]){let k=q*v>0?PFA:PFB;stab(k,c,[q*.055,0,v*.15],[q*.055,-.35,v*.16],.028);oval(k,c2,q*.055,-.375,v*.16-.015,.032,.022,.045)}}
walze(HUND,0xc93a44,0,.055,-.2,.07,.022,1.0)
stab(HUND,0xc93a44,[0,.08,-.18],[.255,.4,.19],.008,(X,Y)=>[[Y>.25?ELLE:HUND,1]],4)}
},false)
a.hund=hund;a.frau=frau;a.oma=alt;a.schirm=schirm;a.steh=hund&&a.steh==='verschraenkt'?'normal':a.steh;return a}

// ---------- Requisiten, erst gebaut wenn gebraucht ----------
function ding(eltern,malen){fein=true;neuB([[0,0,0]]);let g=group(eltern);malen();netz(g);return g}
let rauchbild
const REQ={
zigarette:a=>{let g=ding(a.hand[1],()=>{stab(0,0xf6efe2,[0,0,0],[0,0,-.075],.0062);stab(0,0xd9a05a,[0,0,.026],[0,0,0],.0066);stab(0,0x8a8488,[0,0,-.075],[0,0,-.083],.0058)})
g.glut=new T.Mesh(kugel[0],glutstoff);g.glut.position.z=-.086;g.glut.scale.setScalar(.0068);g.add(g.glut);return g},
rauch:a=>{let g=group(a.torso);if(renderer.software)return g
if(!rauchbild){let c=document.createElement('canvas');c.width=c.height=64;let x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#fffc');q.addColorStop(.5,'#fff5');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(0,0,64,64);rauchbild=new T.CanvasTexture(c)}
for(let i=0;i<5;i++)g.add(new T.Sprite(new T.SpriteMaterial({map:rauchbild,color:0xe6e2ea,transparent:true,depthWrite:false,opacity:0})));return g},
pad:a=>ding(a.torso,()=>{let c=0x262736;oval(0,c,0,0,0,.085,.028,.05);for(let s of [-1,1]){oval(0,c,s*.078,-.008,.025,.034,.03,.06,-.2,s*.35);walze(0,0x0f1018,s*.034,.03,.012,.014,.02);oval(0,0x3a3c50,s*.034,.041,.012,.016,.007,.016);kiste(0,0x14151f,s*.07,.012,-.045,.045,.018,.02)}
for(let i=0;i<4;i++)oval(0,[0x57d98a,0xff5f6a,0x5f9aff,0xffd24a][i],.07+[0,.015,-.015,0][i],.028,-.008+[-.015,0,0,.015][i],.007,.006,.007);kiste(0,0x14151f,-.07,.027,-.008,.034,.008,.011);kiste(0,0x14151f,-.07,.027,-.008,.011,.008,.034);oval(0,0x9a5cff,0,.028,-.012,.01,.004,.01)}),
schluessel:a=>ding(a.hand[1],()=>{stab(0,stahlgrau,[-.01,0,.07],[-.01,0,-.17],.012);walze(0,stahlgrau,-.01,0,-.19,.032,.02,0,0,0,12);kiste(0,0x3a3840,-.01,0,-.208,.022,.024,.035);ring(0,stahlgrau,-.01,0,.082,.016,.008,PI/2)}),
schrauber:a=>ding(a.hand[1],()=>{stab(0,0xffc23c,[-.012,0,.05],[-.012,0,-.055],.017,null,8);stab(0,0x1c1c26,[-.012,0,.052],[-.012,0,.062],.015,null,8);stab(0,stahlgrau,[-.012,0,-.055],[-.012,0,-.17],.0055);kiste(0,stahlgrau,-.012,0,-.175,.012,.004,.016)}),
handy:a=>ding(a.hand[1],()=>{kiste(0,0x14141c,0,0,0,.012,.15,.074);kiste(0,0x7fd0ff,-.0068,.0,0,.001,.134,.064)}),
karton:a=>ding(a.torso,()=>{kiste(0,0xb98a58,0,0,0,.46,.32,.34);kiste(0,0xd9b98a,0,.0,0,.07,.324,.344);kiste(0,0x8a6238,.14,.05,-.171,.09,.07,.003);for(let s of [-1,1])kiste(0,0xa87a4c,s*.115,.163,0,.225,.006,.34,0,0,s*.03)})}
const zeig=(a,n)=>{let g=a._req[n]??=REQ[n](a);g.visible=g._an=true;return g}

// ---------- Gelenke ----------
const e1=new T.Vector3(),h1=new T.Vector3(),z1=new T.Vector3(),p1=new T.Vector3(),u1=new T.Vector3(),u2=new T.Vector3(),w1=new T.Vector3(),w2=new T.Vector3(),m1=new T.Matrix4(),m2=new T.Matrix4(),qi=new T.Quaternion()
// Hand i (0 links, 1 rechts) greift nach einem Punkt im Oberkörper-Raum; Ellbogen zeigt nach (seitlich, hoch, hinten)
function greif(a,i,x,y,z,px=.7,py=-1,pz=.3){
let s=i?1:-1,A=a.arms[i],E=a.elle[i];e1.copy(E.position);h1.set(s*GRIFF[0],GRIFF[1],GRIFF[2]);z1.set(x,y,z).sub(A.position)
let d=clamp(z1.length(),.13,.572),b=e1.y*h1.y+e1.z*h1.z,c=e1.z*h1.y-e1.y*h1.z,k=(d*d-e1.lengthSq()-h1.lengthSq())/2-e1.x*h1.x,f=Math.atan2(c,b)+Math.acos(clamp(k/Math.hypot(b,c),-1,1))
if(f>PI)f-=TAU
p1.set(h1.x,h1.y*cos(f)-h1.z*sin(f),h1.y*sin(f)+h1.z*cos(f)).add(e1).normalize();u1.copy(e1).addScaledVector(p1,-e1.dot(p1)).normalize();w1.crossVectors(p1,u1)
z1.normalize();u2.set(s*px,py,pz);u2.addScaledVector(z1,-u2.dot(z1)).normalize();w2.crossVectors(z1,u2)
m1.makeBasis(p1,u1,w1).transpose();m2.makeBasis(z1,u2,w2).multiply(m1);A.quaternion.setFromRotationMatrix(m2);E.rotation.set(f,0,0)}
const arm=(a,i,x,z=.07,e=.2,y=0)=>{let s=i?1:-1;a.arms[i].rotation.set(x,s*y,s*z);a.elle[i].rotation.set(e,0,0)}
const bein=(a,i,h,k=0,sp=.03,f)=>{let s=i?1:-1;a.legs[i].rotation.set(h,0,s*sp);a.knie[i].rotation.set(-k,0,0);a.fuss[i].rotation.set(f??k-h,0,-s*sp)}
// Füße auf den Boden stellen
function boden(a,plus=0){let t=0;for(let i=0;i<2;i++){let h=a.legs[i].rotation.x,k=h+a.knie[i].rotation.x;t=Math.max(t,OB*cos(h)+UN*cos(k)+SOHLE+.1*Math.max(0,-sin(k+a.fuss[i].rotation.x)))}a.body.position.y=(t-OB-UN-SOHLE+plus)*a.gr}
function setzen(a){let g=a.gr,h=PI/2-Math.asin(clamp((.5-(UN+SOHLE)*g)/(OB*g),-.5,.8));a.body.position.y=.5-HUEFT*g;for(let i=0;i<2;i++)bein(a,i,h,h+(i?.0:.12),.1,i?0:.12);return h}
const welle=(t,a=1)=>sin(t*1.7*a)*.5+sin(t*2.9*a+1.3)*.3+sin(t*4.3*a+4)*.2

function gang(a,dt,v){
let lauf=glatt((v-2.4)/1.6),om=v<.05?0:4.2+1.9*Math.min(v,2.6)+.62*Math.max(0,v-2.6);a.pace=(a.pace+dt*om)%(TAU*100)
if(!om)return 0
let w=Math.asin(clamp(PI*v/(2*om*.87),0,.72)),kf=.95+lauf*.75
for(let i=0;i<2;i++){let p=a.pace+i*PI,h=sin(p)*w+lauf*.18+.03,k=.07+lauf*.25+Math.pow(Math.max(0,cos(p+.35)),1.4)*kf*Math.min(1,w*2.2)
bein(a,i,h,k,.02,(k-h)*(.55-lauf*.15)-Math.max(0,-sin(p))*w*.5)}
boden(a,lauf*.07*Math.abs(cos(a.pace)));a.body.rotation.y=sin(a.pace+PI)*w*-.12
return w}
const PROP={telefon:'handy',handy:'handy',werkzeug:'schrauber'}
function ruhig(a,t){ // die eigene Art zu stehen
let w=welle(t*.35),x=a._k[ARM+2].position.x;a.head.rotation.set(-.03+.03*sin(t*.7),w*.38,.03*sin(t*.43));bein(a,0,.05,.06,.05);bein(a,1,-.03,.02,.06);boden(a);a.torso.rotation.set(.012*sin(t*1.8),w*.06,0)
arm(a,0,.03+.015*sin(t*1.8),.08,.2);arm(a,1,.03+.015*sin(t*1.8+.4),.08,.24)
let s=a.steh
if(s==='taschen')for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*(x*.4+.125),-.12,-.035,1,-.1,.5)
if(s==='verschraenkt'){greif(a,0,.11,.235,-.255,1,-.75,-.05);greif(a,1,-.11,.29,-.275,1,-.75,-.05);a.head.rotation.x=.05}
if(s==='huefte')for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*(x*.45+.14),.0,-.05,1,-.05,.35)
if(s==='stark'){for(let i=0;i<2;i++)arm(a,i,.05+.02*sin(t*1.8),.24,.32,.25);bein(a,0,.02,.03,.12);bein(a,1,-.02,.02,.12);boden(a)}
if(s==='schuerze')for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*.045,.09,-.27,1,-.6,.2)
if(s==='reiben')for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*.032,.2+(i?1:-1)*.012*sin(t*7)*Math.max(0,sin(t*.6)),-.3,1,-.7,.1)
if(s==='werkzeug'){greif(a,0,-.24,-.08,-.1,1,-.2,.6);greif(a,1,.19,.17+.02*sin(t*2),-.31,.6,-1,.3)}
if(s==='telefon'){let ohr=glatt((sin(t*.45)+.55)*3);greif(a,1,.13+.05*ohr,.2+.52*ohr,-.33+.29*ohr,1,-.6,-.25*ohr);a.head.rotation.z=-.13*ohr;if(!ohr)a.head.rotation.set(-.35,-.1,0);greif(a,0,-.27+.03*w,.12+.07*sin(t*3)*ohr,-.27,.8,-1,.3)}
if(s==='handy'){greif(a,1,.08,.27,-.31,.7,-1,.2);a.head.rotation.set(-.42,-.1+w*.08,0)}}

const HALTUNGEN={
stehen(a,t){ruhig(a,t)},
gehen(a,t,dt,v){let w=gang(a,dt,v);if(!w)return ruhig(a,t);let l=glatt((v-2.4)/1.6),p=a.pace
a.torso.rotation.set(-.035-l*.2,-sin(p+PI)*w*.22,sin(p)*.015);a.head.rotation.set(.02+l*.14,sin(p+PI)*w*.14+welle(t*.3)*.18*(1-l),0)
for(let i=0;i<2;i++)arm(a,i,-sin(p+i*PI)*w*(.85+l*.35)+l*.1,.09+l*.05,.22+l*1.25+Math.max(0,-sin(p+i*PI))*w*.45,l*.25)
if(a.steh==='telefon'&&v<2.2){greif(a,1,.18,.72,-.04,1,-.6,-.25);a.head.rotation.z=-.1}if(a.steh==='taschen'&&v<2)for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*(a._k[ARM+2].position.x*.4+.125),-.12,-.035,1,-.1,.5)
if(a.steh==='handy'&&v<1.3){greif(a,1,.08,.27,-.31,.7,-1,.2);a.head.rotation.x=-.4}},
reden(a,t,dt,v){if(v>0)HALTUNGEN.sitzen(a,t,dt,0);else{ruhig(a,t*.7);bein(a,0,.09,.1,.06);bein(a,1,-.05,.03,.07);boden(a)}
let b=welle(t*1.15),c=welle(t*.95+7),g=glatt((sin(t*.8)+.35)*1.6),h=glatt((sin(t*.62+2)+.2)*1.6),x=a._k[ARM+2].position.x-.285
greif(a,1,.2+x+.09*b,.12+.2*g+.07*c,-.27-.09*g,.8,-1,.25);if(h>.02||v<=0)greif(a,0,-.2-x-.08*c,.08+.19*h+.06*b,-.25-.09*h,.8,-1,.25)
a.torso.rotation.set(-.05+.035*c,.1*b,.02*c);a.head.rotation.set(.02+.07*sin(t*3.1)*Math.abs(b)+.05*c,.17*welle(t*.6+3),.075*b);a._mund=1;a._braue=.007*b},
sitzen(a,t){setzen(a);let w=welle(t*.3);a.torso.rotation.set(.09+.012*sin(t*1.7),w*.05,0);a.head.rotation.set(-.07,w*.35,.03*w);for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*.165,.115,-.335,1,-.5,.35)},
rauchen(a,t,dt,v){if(v>0)HALTUNGEN.sitzen(a,t);else{ruhig(a,t*.6);greif(a,0,-(a._k[ARM+2].position.x*.4+.125),-.12,-.035,1,-.1,.5)}
let c=a._seit%6.2,auf=glatt((c-.5)/.9)*(1-glatt((c-2.7)/.8)),zug=glatt((c-1.5)/.3)*(1-glatt((c-2.5)/.25)),pust=c>3.1&&c<4.7?(c-3.1)/1.6:0,ru=v>0?[.21,.17,-.36]:[.27,.02,-.25]
let m=[.092,.6,-.232];greif(a,1,...ru.map((q,i)=>q+(m[i]-q)*auf),.75,-1,.1)
a.torso.rotation.x+=.03*zug;a.head.rotation.set(-.05*auf+(pust?.24*sin(pust*PI):0),.1*welle(t*.3)*(1-auf),0);if(pust)a._offen=.55*sin(pust*PI)
let z=zeig(a,'zigarette');qi.copy(a.arms[1].quaternion).multiply(a.elle[1].quaternion).invert();z.quaternion.copy(qi);z.rotateY(-.18);z.rotateX(.05);z.position.set(-.074,.078,.048).applyQuaternion(qi).lerp(p1.set(-.026,-.085,-.012),1-auf);z.glut.scale.setScalar(.0066+.005*zug)
let r=zeig(a,'rauch');if(r.children.length){let H=a._k[ARM+3];m1.compose(a.arms[1].position,a.arms[1].quaternion,e1.set(1,1,1));p1.copy(a.hand[1].position).applyQuaternion(H.quaternion).add(H.position).applyMatrix4(m1);z1.copy(z.position).applyQuaternion(qi.invert());p1.add(z1);p1.z-=.095;p1.x+=.015
r.children.forEach((s,i)=>{if(i<3){let f=(t*.42+i/3)%1;s.position.set(p1.x+sin(t*2+i*2+f*4)*.02*(1+f),p1.y+f*.42,p1.z);s.scale.setScalar(.022+f*.12);s.material.opacity=.75*(1-f)*Math.min(1,f*9)}
else{let f=clamp(pust*1.25-(i-3)*.22,0,1);s.position.set(sin(t+i)*.02,.7+f*.2,-.2-f*.42);s.scale.setScalar(.04+f*.34);s.material.opacity=pust?.8*sin(f*PI)*(1-f*.4):0}})}},
zocken(a,t,dt,v){if(v>0)setzen(a);else{ruhig(a,t*.5);bein(a,0,.12,.2,.09);bein(a,1,.0,.12,.09);boden(a)}
let w=welle(t*1.3),k=welle(t*4),x=.02*w,y=.235+.012*k,z=-.335;a.torso.rotation.set(v>0?-.16:-.07,.06*w,.05*w);a.head.rotation.set((v>0?.02:-.06)+.03*k,-.05*w,-.08*w)
let p=zeig(a,'pad');p.position.set(x,y,z);p.rotation.set(.42,0,-.18*w);for(let i=0;i<2;i++){let s=i?1:-1;greif(a,i,x+s*.108,y-.005-s*.018*w,z+.052+.005*sin(t*13+i*2),1,-.8,.15)}
a._braue=-.004;a._offen=Math.max(0,welle(t*.8))*.25},
schrauben(a,t,dt,v){let d=sin(t*3.4),x=-.02,y=v>0?.24:.14
if(v>0){ruhig(a,t*.4);bein(a,0,.14,.2,.08);bein(a,1,-.06,.08,.08);boden(a)}else{bein(a,0,1.5,1.55,.12,.05);bein(a,1,-.08,1.5,.08,-.05);a.body.position.y=(.405-HUEFT+.08)*a.gr}
a.torso.rotation.set(v>0?-.22:-.3,.07*d,0);a.head.rotation.set(-.3,.04*d,.09);greif(a,0,-.1,y+.03,-.4,1,-.6,.2);greif(a,1,.13+.055*d,y+.085-.05*Math.abs(d),-.37,1,-.6,.2)
let s=zeig(a,'schluessel');qi.copy(a.arms[1].quaternion).multiply(a.elle[1].quaternion).invert();s.quaternion.copy(qi);s.rotateY(.75+.4*d);a._braue=-.005},
tanzen(a,t,dt,v){let b=t*TAU*1.0,s=sin(b),c=cos(b*2),st=a._stil,kn=.16+.13*c
for(let i=0;i<2;i++){let q=i?1:-1;bein(a,i,kn+q*s*.1,kn*2+Math.max(0,q*s)*.35,.1)}boden(a);a.body.position.x=s*.045;a.body.rotation.set(0,s*.16,0);a.torso.rotation.set(-.05+.05*c,-s*.3,s*.09);a.head.rotation.set(.09*c,s*.18,-s*.1)
if(st===0)for(let i=0;i<2;i++){let q=i?1:-1;greif(a,i,q*(.3+.05*s),.62+.17*sin(b*2+i*PI),-.26,1,-.5,.1)}
if(st===1)for(let i=0;i<2;i++){let q=i?1:-1;greif(a,i,q*.2+s*.14,.2+.07*sin(b*2+i*PI),-.33,1,-.8,.2)}
if(st===2){greif(a,1,.24+.03*s,.88+.07*c,-.16,1,-.3,0);greif(a,0,-.23,.12+.05*c,-.24,1,-.6,.3)}a._offen=.2+.2*c},
liegen(a,t,dt,v){let g=a.gr;a.body.rotation.x=PI/2;a.body.position.set(0,.185,-.92*g);bein(a,0,.05,.09,.1,-.25);bein(a,1,.14,.3,.09,-.25);a.torso.rotation.set(.0,0,.02);a.head.rotation.set(-.12,.22+.03*sin(t*.4),0);arm(a,0,-.02,.42,.35);greif(a,1,.03,.16+.012*sin(t*1.6),-.225,1,-.2,.1);a._zu=v>0?0:1},
jubeln(a,t){let b=t*7,h=Math.max(0,sin(b)),d=Math.max(0,-sin(b));for(let i=0;i<2;i++)bein(a,i,.05+.28*d+.1*h,.08+.55*d+.35*h,.1,.28*d-.35*h);boden(a,h*.17);a.torso.rotation.set(.07-.09*d,.09*sin(b*.5),0);a.head.rotation.set(.2,.1*sin(b*.5),0)
for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*(a._k[ARM+2].position.x+.11+.05*sin(b+i)),.9+.07*h,-.07,1,-.2,-.35);a._offen=.8;a._braue=.008},
traurig(a,t){let s=sin(t*.9);bein(a,0,.07,.13,.02);bein(a,1,.01,.07,.02);boden(a);a.torso.rotation.set(-.17+.02*s,.03*sin(t*.3),0);a.head.rotation.set(-.46+.03*s,.1*sin(t*.37),.05);arm(a,0,.17,.0,.18,.15);arm(a,1,.17,.0,.18,.15);a._halb=.45;a._braue=.004},
boxen(a,t,dt){let c=(a._seit*1.05)%3,z=[0,0],b=sin(t*8),kn=.2+.05*b;let hieb=q=>glatt(q/.09)*(1-glatt((q-.13)/.2))
z[0]=Math.max(hieb(c-.3),hieb(c-.72));z[1]=Math.max(hieb(c-1.05),hieb(c-2.3));if(a.punch>0)z=[0,glatt(a.punch*6)]
bein(a,0,kn+.18,kn*2+.05,.1);bein(a,1,kn-.42,kn*2+.05,.12,.35);boden(a);let dr=z[1]*.55-z[0]*.4;a.torso.rotation.set(-.15,.22*-1+dr,0);a.torso.rotation.y=dr-.16;a.head.rotation.set(.0,-a.torso.rotation.y*.8,.03*b)
let x=a._k[ARM+2].position.x-.285;for(let i=0;i<2;i++){let s=i?1:-1,q=z[i],g=[s*(.12+x*.4),.5+.015*b,i?-.26:-.31];greif(a,i,g[0]+(s*.02-g[0])*q,g[1]+.04*q,g[2]-.42*q,.55+.45*q,-1+.6*q,.15)}a._braue=-.007},
tragen(a,t,dt,v){let w=gang(a,dt,Math.min(v,3));if(!w){bein(a,0,.1,.13,.07);bein(a,1,-.02,.06,.07);boden(a)}a.torso.rotation.set(.09,-sin(a.pace+PI)*w*.06,.012*sin(t*1.5));a.head.rotation.set(-.02,.16*welle(t*.3),0)
let k=zeig(a,'karton'),y=.13+.008*sin(t*1.8);k.position.set(0,y,-.4);for(let i=0;i<2;i++)greif(a,i,(i?1:-1)*.215,y-.13,-.42,1,-.7,.4);a._braue=-.003},
getroffen(a,t){let s=a._seit,k=Math.exp(-s*2.4)*glatt(s/.07),b=glatt((s-.5)/.8);bein(a,0,.3*k+.12,.35*k+.24,.08);bein(a,1,-.45*k,.3*k+.2,.13);boden(a);a.body.rotation.set(.2*k,.25*k,0);a.torso.rotation.set(.42*k-.24*b,.4*k,.12*k+.05*sin(t*2)*b);a.head.rotation.set(.5*k-.25*b,.5*k,.16*k)
arm(a,0,.5*k+.1,.95*k+.1,.7*k+.2);arm(a,1,.2*k+.1,1.1*k+.1,.5*k+.2);if(b>0){greif(a,1,.02,.12,-.24,1,-.5,.2);arm(a,0,.1,.12,.25)}a._offen=.7*k+.2;a._halb=.3+.6*k;a._braue=.006*k-.006*b}}
const PLATZHALTER=new T.Vector3()
export function haltung(a,dt,name,v=0){
if(a.down)name='liegen';let H=HALTUNGEN[name]?name:'stehen',sitz=v>0&&(H==='reden'||H==='rauchen'||H==='zocken'||H==='schrauben'),s=H+(sitz?'+':''),K=a._k
if(s!==a._name){ // weich überblenden statt springen
if(a._name&&dt>0){a._alt??=K.map(()=>new T.Quaternion());K.forEach((k,i)=>a._alt[i].copy(k.quaternion));(a._pos??=new T.Vector3()).copy(a.body.position);a._misch=0}else a._misch=1
a._name=s;a._seit=0;for(let q in a._req)a._req[q].visible=false}
a._uhr+=dt;a._seit+=dt;let t=a._uhr;a._mund=a._offen=a._braue=a._halb=a._zu=0
a.body.position.set(0,0,0);a.body.rotation.set(0,0,0)
let p=PROP[a.steh];if(p&&a.kind!=='passant'){let an=H==='stehen'||H==='gehen'||H==='reden'&&!sitz;if(an)zeig(a,p);else if(a._req[p])a._req[p].visible=false}
HALTUNGEN[H](a,t,dt,v)
if(p&&a.kind!=='passant'&&a._req[p]?.visible){let g=a._req[p];qi.copy(a.arms[1].quaternion).multiply(a.elle[1].quaternion).invert();if(p==='schrauber'){g.rotation.set(-.2,0,0);g.position.set(-.012,-.03,-.012)}else{g.position.set(-.034,-.03,.0);g.rotation.set(0,0,.05)}}
if(a.buckel&&H!=='liegen'){a.torso.rotation.x-=a.buckel;a.head.rotation.x+=a.buckel*.75}
if(H==='stehen'||H==='gehen'){if(a.punch>0){let q=glatt(a.punch*6);a.torso.rotation.y+=.45*q;greif(a,1,.06,.54,-.26-.42*q,.9,-.5,.1)}}
if(a.hit>0&&H!=='getroffen'&&H!=='liegen'){let q=Math.min(1,a.hit*4);a.torso.rotation.x+=.3*q;a.head.rotation.x+=.25*q;a._offen=.5}
a.punch=Math.max(0,a.punch-dt);a.hit=Math.max(0,a.hit-dt)
if(a.schirm){let auf=regnet&&H!=='liegen'&&H!=='zocken'&&H!=='tragen'&&H!=='boxen';K[SCHIRM].scale.setScalar(auf?1:.0001);if(auf)greif(a,1,.17,.25,-.265,.8,-1,.2)}
if(a.hund){let q=(H==='gehen'||H==='tragen')&&v>.05,w=q?.5:0;K[HUND].position.y=.42+(q?Math.abs(sin(a.pace*1.3))*.015:.004*sin(t*4));K[HUND].rotation.set(0,q?.04*sin(a.pace*1.3):.06*sin(t*.6),0);K[PFA].rotation.x=sin(a.pace*1.3)*w;K[PFB].rotation.x=-sin(a.pace*1.3)*w}
if(a._misch<1){a._misch=Math.min(1,a._misch+dt*3.6);let q=glatt(a._misch);for(let i=0;i<HUND;i++)if(i!==MUND&&i!==LID&&i!==BRAUE)K[i].quaternion.slerpQuaternions(a._alt[i],qua.copy(K[i].quaternion),q);PLATZHALTER.copy(a.body.position);a.body.position.lerpVectors(a._pos,PLATZHALTER,q)}
// Gesicht: Mund, Blinzeln, Brauen
let red=a._mund||a.spricht?clamp(.25+.55*sin(t*12.5)+.45*sin(t*19.3+1)+.3*sin(t*5.1),0,1):0,o=Math.max(red,a._offen);K[MUND].scale.set(1-.15*o,1+2.4*o,1);K[MUND].position.y=.0685-.0085*o;K[LIPPE].position.y=.0685-.0175*o;K[LIPPE].scale.x=1-.12*o
let bl=t%3.7,zu=a._zu?1:Math.max(a._halb,a.schlaefrig,bl<.16?sin(bl/.16*PI):0);K[LID].scale.set(1,.16+.84*zu,1);K[BRAUE].position.y=.211+a._braue
let l=H==='liegen';a.blob.scale.set(l?1.1:1.2,l?2.3*a.gr:H==='sitzen'||sitz&&H!=='schrauben'?1.2:.85,1)}
