// Bäume: Blattbüschel als kleine Karten um mehrere Kronenteile, je Kachel ein Zeichenaufruf mit Instanzen.
// Mit der Entfernung schrumpfen Karten einzeln weg und die übrigen wachsen, darum springt nichts beim Wechsel der Stufe.
import {T,renderer} from './world.js'
import {L,grund,RUHIG,rauschen} from './licht.js'
const PI=Math.PI,TAU=PI*2,{sin,cos}=Math,hyp=Math.hypot
let saat=1789;const z=()=>((saat=Math.imul(saat,1664525)+1013904223>>>0)/4294967296)
const STUFEN=[96,40,14]
// ---------- Bild: zwei Laubbüschel, ein Nadelzweig, Rinde ----------
function blattbild(n=1024){
let A=document.createElement('canvas'),B=document.createElement('canvas');A.width=A.height=B.width=B.height=n;let a=A.getContext('2d',{willReadFrequently:true}),b=B.getContext('2d',{willReadFrequently:true}),s=n/1024
for(let c of [a,b])c.scale(s,s);a.fillStyle='#6f8a4a';a.fillRect(0,0,1024,1024);b.fillStyle='#000';b.fillRect(0,0,1024,1024)
let blatt=(x,y,w,l,br,hell)=>{for(let c of [a,b]){c.save();c.translate(x,y);c.rotate(w);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(br,-l*.25,br*.8,-l*.75,0,-l);c.bezierCurveTo(-br*.8,-l*.75,-br,-l*.25,0,0)}
let v=hell*(.85+z()*.3);a.fillStyle=`rgb(${118*v|0},${146*v|0},${74*v|0})`;a.fill();b.fillStyle='#fff';b.fill();a.strokeStyle='rgba(225,240,170,.35)';a.lineWidth=1.4;a.beginPath();a.moveTo(0,0);a.lineTo(0,-l*.9);a.stroke();a.fillStyle='rgba(20,40,10,.18)';a.beginPath();a.moveTo(0,0);a.bezierCurveTo(br,-l*.25,br*.8,-l*.75,0,-l);a.fill();for(let c of [a,b])c.restore()}
for(let [ox,dicht] of [[256,1],[768,.8]]){for(let lage=0;lage<3;lage++)for(let i=0;i<120*dicht;i++){let r=Math.sqrt(z())*(205-lage*28),w=z()*TAU,x=ox+cos(w)*r,y=256+sin(w)*r*.95,l=23+z()*17;blatt(x,y,w+PI/2+(z()-.5)*1.9,l,l*.36,.55+lage*.24)}}
// Nadelzweig: Mittelast nach rechts, dichte Nadeln
let nadel=(x,y,w,l,h)=>{for(let c of [a,b]){c.strokeStyle=c===b?'#fff':`rgb(${70*h|0},${104*h|0},${72*h|0})`;c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(w)*l,y+sin(w)*l);c.stroke()}}
for(let lage=0;lage<2;lage++)for(let q=0;q<11;q++){let x0=30+q*42,dir=q%2?1:-1;for(let k=0;k<26;k++){let t=k/26,l=205*(1-q/13),x=x0+t*l*.62,y=768+dir*t*l;for(let e of [-1,1])nadel(x,y,Math.atan2(dir,.62)+e*(.75+z()*.4),20+z()*14,.6+lage*.35+z()*.2)}}
for(let k=0;k<90;k++)for(let e of [-1,1])nadel(24+k*5,768,e*(.7+z()*.4),22+z()*12,.8+z()*.2)
b.fillStyle='#fff';b.fillRect(512,512,512,512);a.fillStyle='#6b5a48';a.fillRect(512,512,512,512)
for(let i=0;i<900;i++){let x=512+z()*512,y=512+z()*512,h=14+z()*60;a.fillStyle=z()<.55?`rgba(35,26,18,${.2+z()*.4})`:`rgba(168,150,124,${.12+z()*.28})`;a.fillRect(x,y,2+z()*7,h)}
let p=a.getImageData(0,0,n,n),q=b.getImageData(0,0,n,n).data;for(let i=0;i<q.length;i+=4)p.data[i+3]=q[i]
let t=new T.DataTexture(new Uint8Array(p.data.buffer),n,n);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.flipY=false;t.needsUpdate=true;return t}
// ---------- Formen ----------
function stamm(o,h,r,farbe){let ast=(a,b,r0,r1,n)=>{let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hyp(...d),u=Math.abs(d[1])/l>.9?[1,0,0]:[0,1,0],x=[u[1]*d[2]-u[2]*d[1],u[2]*d[0]-u[0]*d[2],u[0]*d[1]-u[1]*d[0]],m=hyp(...x);x=x.map(q=>q/m);let y=[(d[1]*x[2]-d[2]*x[1])/l,(d[2]*x[0]-d[0]*x[2])/l,(d[0]*x[1]-d[1]*x[0])/l],i0=o.p.length/3
for(let e=0;e<2;e++)for(let i=0;i<=n;i++){let w=i/n*TAU,R=e?r1:r0,nn=[0,1,2].map(k=>x[k]*cos(w)+y[k]*sin(w)),c=e?b:a,q=[0,1,2].map(k=>c[k]+nn[k]*R);o.p.push(...q);o.n.push(...nn);o.u.push(.53+.44*i/n,.52+.46*e);o.m.push(...q,-1);o.f.push(e?.75:.95)}
for(let i=0;i<n;i++){let a=i0+i,b=a+n+1;o.i.push(a,a+1,b,b,a+1,b+1)}}
ast([0,-.35,0],[.04,h*.62,.03],r*1.25,r*.72,7);if(farbe!=='nadel'){ast([.04,h*.5,.03],[.75,h*.98,.4],r*.55,r*.2,5);ast([.04,h*.56,.03],[-.7,h*1.0,-.5],r*.55,r*.2,5);ast([.04,h*.6,.03],[-.05,h*1.15,.1],r*.6,r*.2,5)}else ast([.04,h*.6,.03],[0,h*1.05,0],r*.7,r*.12,5)}
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r}
function karte(o,mitte,nor,n2,gr,u,rang,f,hang){// ein Büschel: Quadrat um die Mitte
let a=Math.abs(nor[1])>.9?[1,0,0]:[0,1,0],x=[a[1]*nor[2]-a[2]*nor[1],a[2]*nor[0]-a[0]*nor[2],a[0]*nor[1]-a[1]*nor[0]],l=hyp(...x);x=x.map(q=>q/l);let y=[nor[1]*x[2]-nor[2]*x[1],nor[2]*x[0]-nor[0]*x[2],nor[0]*x[1]-nor[1]*x[0]],w=hang??z()*TAU,X=[0,1,2].map(k=>x[k]*cos(w)+y[k]*sin(w)),Y=[0,1,2].map(k=>y[k]*cos(w)-x[k]*sin(w)),i0=o.p.length/3
for(let [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let q=[0,1,2].map(k=>mitte[k]+(X[k]*s+Y[k]*t)*gr);o.p.push(...q);let v=[0,1,2].map(k=>n2[k]+(X[k]*s+Y[k]*t)*.22),m=hyp(...v);o.n.push(...v.map(q=>q/m));o.u.push(u[0]+(s*.5+.5)*u[2],u[1]+(t*.5+.5)*u[3]);o.m.push(...mitte,rang);o.f.push(f)}
o.i.push(i0,i0+1,i0+2,i0,i0+2,i0+3)}
function form(art,n){saat=art*977+5;let o={p:[],n:[],u:[],m:[],f:[],i:[]};stamm(o,art?4.6:3.3,art?.17:.19,art?'nadel':'laub')
if(!art){let L=[[0,4.75,0,1.6],[1.05,3.95,.45,1.2],[-.95,4.15,-.55,1.25],[.15,3.9,-1.1,1.1],[-.4,3.75,1.05,1.1]]
for(let i=0;i<n;i++){let [x,y,zz,r]=L[i%5],h=halton(i+3,2)*1.75-.75,w=halton(i+3,3)*TAU,s=Math.sqrt(Math.max(0,1-h*h)),d=[cos(w)*s,h,sin(w)*s],q=.62+.3*halton(i+3,5),m=[x+d[0]*r*q,y+d[1]*r*q,zz+d[2]*r*q],a=[m[0],(m[1]-3.4)*1.05,m[2]],l=hyp(...a)||1,n2=a.map((v,k)=>v/l*.74+d[k]*.26),nor=[d[0]+(z()-.5)*1.5,d[1]+(z()-.5)*1.5+.25,d[2]+(z()-.5)*1.5],nl=hyp(...nor);let hoch=Math.min(1,Math.max(0,(m[1]-2.5)/3.4)),aussen=Math.min(1,l/2.3)
karte(o,m,nor.map(v=>v/nl),n2,.62+z()*.2,[i%3===1?.505:.005,.005,.49,.49],i/96,(.34+.42*hoch+.24*aussen))}}
else for(let i=0;i<n;i++){let t=Math.pow(halton(i+1,2),.8),y=1.1+t*5.9,r=(1-t)*1.75+.18,w=halton(i+1,3)*TAU,d=[cos(w),-.28,sin(w)],m=[cos(w)*r*.56,y,sin(w)*r*.56],gr=r*.62+.16
// Zweig flach nach außen und leicht hängend: Bild-x zeigt vom Stamm weg
let X=[d[0]*.96,-.28,d[2]*.96],Y=[-d[2],0,d[0]],i0=o.p.length/3,ve=(z()-.5)*.5;for(let [s,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){o.p.push(m[0]+X[0]*s*gr+Y[0]*q*gr*.95,m[1]+X[1]*s*gr+ve*q*gr,m[2]+X[2]*s*gr+Y[2]*q*gr*.95);let v=[d[0]*.8+Y[0]*q*.3,.55,d[2]*.8+Y[2]*q*.3],l=hyp(...v);o.n.push(...v.map(k=>k/l));o.u.push(.005+(s*.5+.5)*.49,.505+(q*.5+.5)*.49);o.m.push(...m,i/96);o.f.push((.38+.42*t)*(s>0?1.25:.7))}o.i.push(i0,i0+1,i0+2,i0,i0+2,i0+3)}
let g=new T.BufferGeometry(),A=(k,v,w)=>g.setAttribute(k,new T.Float32BufferAttribute(v,w));A('position',o.p,3);A('normal',o.n,3);A('uv',o.u,2);A('blatt',o.m,4);A('hell',o.f,1);g.setIndex(o.i);return g}
let formen=null,stoff=null
function bereit(){if(stoff)return;formen=[0,1].map(a=>STUFEN.map(n=>form(a,n)))
stoff=new T.MeshLambertMaterial({map:blattbild(),alphaTest:.42,side:T.DoubleSide});stoff.userData.rn=rauschen()
stoff.onBeforeCompile=q=>{grund(q);q.uniforms.rn={value:rauschen()}
q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 blatt;attribute float hell;varying float vHell,vHolz;').replace('#include <begin_vertex>',`
vec3 transformed=position;vHell=hell;vHolz=step(blatt.w,-.5);
{vec3 fuss=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float d=distance(fuss,cameraPosition),f=min(uWind.z,mix(mix(1.,.40,clamp((d-40.)/70.,0.,1.)),.135,clamp((d-110.)/190.,0.,1.))),e=smoothstep(uWind.w,uWind.w-70.,d);
if(blatt.w>=0.)transformed=blatt.xyz+(position-blatt.xyz)*smoothstep(f+.05,f-.03,blatt.w)*pow(f,-.40);
float t=uWind.x,ph=fuss.x*.13+fuss.z*.17,h=transformed.y*.16;h*=h;vec2 w=vec2(sin(t*1.1+ph)+.5*sin(t*2.3+ph*1.7),cos(t*.9+ph*1.3))*.055*h;if(blatt.w>=0.)w+=vec2(sin(t*3.1+blatt.x*4.+ph),cos(t*2.7+blatt.z*4.))*.022;transformed.xz+=w*uWind.y;transformed*=e;}`)
q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHell,vHolz;')
.replace('#include <map_fragment>',`vec4 bl=texture2D(map,vMapUv,uBild.y);vec2 gx=dFdx(vMapUv)*1024.,gy=dFdy(vMapUv)*1024.;bl.a*=1.+max(0.,.5*log2(max(dot(gx,gx),dot(gy,gy))))*.28;
diffuseColor.rgb=bl.rgb*vHell;diffuseColor.a=vHolz>.5?1.:bl.a;if(vHolz<.5){diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.82);gDurch=.42*vHell;}gOffen=.35+.65*vHell;`)
.replace('#include <color_fragment>','if(vHolz<.5)diffuseColor.rgb*=vColor;')
.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;')
.replace('#include <normal_fragment_maps>','if(uLicht.w>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.88),uLicht.w*smoothstep(.15,.7,welt3(normal).y)*(.55+.45*bl.g));')
.replace('#include <dithering_fragment>',RUHIG)}
stoff.customProgramCacheKey=()=>'laub'}
const TON=[[1,1,1],[.72,.86,.85],[1.25,1.08,.78],[1.75,.98,.55],[.66,.86,1.05]].map(c=>new T.Color(...c)),alle=new Set(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),SK=new T.Vector3(),C=new T.Color()
/** Sammelt die Bäume einer Kachel. */
export class Pflanzung{constructor(){this.l=[[],[]]}
/** Art 0-3 Laub, 4 Nadel */
setze(k,x,y,z,rot,s,sy=s){this.l[k===4?1:0].push([k,x,y,z,rot,s,sy])}
bauen(par,mx,mz){bereit();let o={teile:[],mx,mz,stufe:-1};this.l.forEach((l,art)=>{if(!l.length)return;let m=new T.InstancedMesh(formen[art][2],stoff,l.length);l.forEach(([k,x,y,z,rot,s,sy],i)=>{m.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(0,rot,0)),SK.set(s,sy,s)));let v=((x*7.3+z*3.1)%1+1)%1;m.setColorAt(i,C.copy(TON[k]).multiplyScalar(.82+.36*v))})
m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.city=true;m.userData.art=art;par.add(m);o.teile.push(m)});if(o.teile.length)alle.add(o);return o}}
export function rodung(o){if(!o)return;alle.delete(o);for(let m of o.teile){m.removeFromParent();m.dispose()}}
/** Einmal je Bild: Stufe jeder Kachel nach Abstand; grob = Eco */
export function pflanzenStufe(kam,grob){L.uWind.value.z=grob?.4:1;for(let o of alle){let d=hyp(Math.max(0,Math.abs(kam.x-o.mx)-96),Math.max(0,Math.abs(kam.z-o.mz)-96),0),s=grob?(d<60?1:2):d<116?0:d<306?1:2;if(s!==o.stufe){o.stufe=s;for(let m of o.teile)m.geometry=formen[m.userData.art][s]}}}
export const pflanzenZahl=()=>{let n=0;for(let o of alle)for(let m of o.teile)n+=m.count;return n}
