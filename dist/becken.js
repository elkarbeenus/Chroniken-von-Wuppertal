// Gemeinsamer Speicher der Stadt: Alle Kacheln liegen in wenigen großen Puffern auf der Grafikkarte. Was im Blick ist, wird mit
// einem einzigen Aufruf je Block gezeichnet statt mit einem je Kachel. Neue Kacheln werden in kleinen Portionen hineingeschrieben.
import {T,renderer,scene} from './world.js'
const EK=1<<19,IK=1<<20,TEIL=8192,TI=32768,RINGE=16,NAH=5// Ecken und Indizes je Block, Portionen, Abstandsringe (die ersten NAH liegen unter 240 m)
let gl,mehr,vorrat=[]
const stand={linien:false};export const beckenLinien=v=>{stand.linien=v}// Drahtgitter im Developer-Modus
const zf=new Float32Array(TEIL*8),z8=new Int8Array(zf.buffer),zu=new Uint8Array(zf.buffer),z16=new Int16Array(zf.buffer),zi=new Uint32Array(TI)
// Freie Stücke eines Puffers, nach Anfang sortiert
class Platz{constructor(n){this.l=[[0,n]]}
nimm(n){for(let i=0;i<this.l.length;i++){let q=this.l[i];if(q[1]<n)continue;let a=q[0];q[0]+=n;q[1]-=n;if(!q[1])this.l.splice(i,1);return a}return -1}
gib(a,n){let l=this.l,i=0,e=l.length;while(i<e){let m=i+e>>1;l[m][0]<a?i=m+1:e=m}let v=l[i-1],h=l[i];if(v&&v[0]+v[1]===a){v[1]+=n;if(h&&v[0]+v[1]===h[0]){v[1]+=h[1];l.splice(i,1)}}else if(h&&a+n===h[0]){h[0]=a;h[1]+=n}else l.splice(i,0,[a,n])}}
const leerer=()=>{gl??=renderer.getContext();mehr??=gl.getExtension('WEBGL_multi_draw');
// Der Browser merkt sich das erste Ziel: Ein Indexpuffer muss zuerst als solcher gebunden werden, aber nicht in ein fremdes Netz hinein
let P=(n,index)=>{let b=gl.createBuffer();if(index){let v=gl.getParameter(gl.VERTEX_ARRAY_BINDING);gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);gl.bindVertexArray(v)}gl.bindBuffer(gl.COPY_WRITE_BUFFER,b);gl.bufferData(gl.COPY_WRITE_BUFFER,n,gl.STATIC_DRAW);gl.bindBuffer(gl.COPY_WRITE_BUFFER,null);return b};return {v:P(EK*32),i:P(IK*4,true)}}
/** Einen Block auf Vorrat anlegen; die Grafikkarte füllt ihn mit Nullen, das soll nicht mitten in einem vollen Bild passieren */
export function beckenVorrat(n=1){if(vorrat.length>=n)return false;vorrat.push(leerer());return true}
// Ein Wert im gemeinsamen Puffer; data zeigt auf sich selbst, damit Three.js Abstand und Anfang benutzt
function feld(b,art,n,bytes,ab,norm){let a=new T.GLBufferAttribute(b,art,n,bytes,EK);a.isInterleavedBufferAttribute=true;a.data=a;a.stride=32/bytes;a.offset=ab/bytes;a.normalized=norm;return a}
const E=new Float32Array(24),kopf=new Int32Array(RINGE),fr=new T.Frustum(),PM=new T.Matrix4()
let ek=null,eb=-1,ex=0,ey=0,ez=0
function ebenen(kam){let b=renderer.info.render.frame;if(ek===kam&&eb===b)return;ek=kam;eb=b;fr.setFromProjectionMatrix(PM.multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse));fr.planes.forEach((p,i)=>{E[i*4]=p.normal.x;E[i*4+1]=p.normal.y;E[i*4+2]=p.normal.z;E[i*4+3]=p.constant});let e=kam.matrixWorld.elements;ex=e[12];ey=e[13];ez=e[14]}
class Block{constructor(bk){let p=vorrat.pop()||leerer();Object.assign(this,p);this.bk=bk;this.pv=new Platz(EK);this.pi=new Platz(IK);this.n=0;this.max=0;this.e=[];this.kam=null;this.bild=-1;this.listen=[{n:0},{n:0}];this.gross(64)
let F=gl.FLOAT,B=gl.BYTE,U=gl.UNSIGNED_BYTE;this.werte={position:feld(this.v,F,3,4,0,false),uv:feld(this.v,F,2,4,12,false)};if(bk.land)this.werte.normal=feld(this.v,gl.SHORT,3,2,20,true);else{this.werte.normal=feld(this.v,B,4,1,20,true);this.werte.color=feld(this.v,U,3,1,24,true);this.werte.lage=feld(this.v,U,4,1,28,false)}
this.index=new T.GLBufferAttribute(this.i,gl.UNSIGNED_INT,1,4,IK)
this.netze=[0,1].map(k=>{let g=this.form(),m=new T.Mesh(g,bk.stoff);g.setDrawRange(0,0);m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=bk.schatten;m.receiveShadow=bk.empfang;m.renderOrder=k?1:-1;m.userData.city=m.userData.becken=true;m.userData.block=this
m.onBeforeRender=(r,s,kam)=>this.sichten(kam);m.onAfterRender=()=>this.zeichne(k);if(bk.schatten){m.onBeforeShadow=(r,o,kam,sk)=>this.sichten(sk);m.onAfterShadow=()=>this.zeichne(k)}scene.add(m);return m})}
form(){let g=new T.BufferGeometry();g.attributes=this.werte;g.index=this.index;g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);return g}
gross(n){let K=new Float32Array(n*4),A=new Uint32Array(n),Z=new Uint32Array(n),an=new Uint8Array(n);if(this.K){K.set(this.K);A.set(this.A);Z.set(this.Z);an.set(this.an)}Object.assign(this,{K,A,Z,an,max:n,nach:new Int32Array(n)});for(let l of this.listen){l.a=new Int32Array(n);l.z=new Int32Array(n)}}
/** Was die Kamera sieht, in zwei Listen: nah und fern, jede ungefähr von vorn nach hinten */
sichten(kam){ebenen(kam);if(this.kam===kam&&this.bild===eb)return;this.kam=kam;this.bild=eb;let {K,A,Z,an,nach,listen:[l0,l1]}=this;kopf.fill(-1)
aussen:for(let i=0,q=0;i<this.n;i++,q+=4){if(!an[i])continue;let x=K[q],y=K[q+1],z=K[q+2],r=-K[q+3];for(let k=0;k<24;k+=4)if(E[k]*x+E[k+1]*y+E[k+2]*z+E[k+3]<r)continue aussen
let dx=x-ex,dy=y-ey,dz=z-ez,d=Math.sqrt(dx*dx+dy*dy+dz*dz)+r*.7,k=d<0?0:d<240?d/48|0:Math.min(RINGE-1,NAH+((d-240)/400|0));nach[i]=kopf[k];kopf[k]=i}
l0.n=l1.n=0;for(let k=0;k<RINGE;k++){let l=k<NAH?l0:l1;for(let i=kopf[k];i>=0;i=nach[i]){l.a[l.n]=A[i]*4;l.z[l.n++]=Z[i]}}}
zeichne(k){let l=this.listen[k],n=l.n;if(!n)return;let art=stand.linien?gl.LINE_STRIP:gl.TRIANGLES,s=0;if(mehr)mehr.multiDrawElementsWEBGL(art,l.z,0,gl.UNSIGNED_INT,l.a,0,n);else for(let i=0;i<n;i++)gl.drawElements(art,l.z[i],gl.UNSIGNED_INT,l.a[i]);for(let i=0;i<n;i++)s+=l.z[i];renderer.info.render.triangles+=s/3}}
export class Becken{
/** schatten: wirft Schatten; land: Gelände (genaue Normalen, keine Farben) */
constructor(stoff,{schatten=false,empfang=true,land=false}={}){stoff.userData.becken=true;Object.assign(this,{stoff,schatten,empfang,land,bloecke:[]})}
platz(n,k){for(let b of this.bloecke){let v=b.pv.nimm(n);if(v<0)continue;let i=b.pi.nimm(k);if(i<0){b.pv.gib(v,n);continue}return [b,v,i]}let b=new Block(this);this.bloecke.push(b);return [b,b.pv.nimm(n),b.pi.nimm(k)]}
/** Schreibt n Ecken und k Indizes hinein, in Portionen (Generator). ecken(von,bis,f32,u8,i8,i16) füllt je Ecke 32 Bytes ab dem Anfang der Zwischenablage. Liefert den Eintrag. */
*lege(n,k,ecken,I,x0,y0,z0,x1,y1,z1){let [b,v,i]=this.platz(n,k),fertig=false;try{
for(let a=0;a<n;a+=TEIL){let e=Math.min(n,a+TEIL);if(a)yield;ecken(a,e,zf,zu,z8,z16);gl.bindBuffer(gl.COPY_WRITE_BUFFER,b.v);gl.bufferSubData(gl.COPY_WRITE_BUFFER,(v+a)*32,zf,0,(e-a)*8)}
for(let a=0;a<k;a+=TI){let e=Math.min(k,a+TI);if(a)yield;for(let q=a;q<e;q++)zi[q-a]=I[q]+v;gl.bindBuffer(gl.COPY_WRITE_BUFFER,b.i);gl.bufferSubData(gl.COPY_WRITE_BUFFER,(i+a)*4,zi,0,e-a)}
gl.bindBuffer(gl.COPY_WRITE_BUFFER,null);fertig=true}finally{if(!fertig){b.pv.gib(v,n);b.pi.gib(i,k)}}// abgebrochen: Platz zurückgeben
if(b.n===b.max)b.gross(b.max*2);let s=b.n++,o={b,s,v,n,i,k,bk:this,r:Math.hypot(x1-x0,y1-y0,z1-z0)/2,x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2};b.e[s]=o;b.K.set([o.x,o.y,o.z,o.r],s*4);b.A[s]=i;b.Z[s]=k;b.an[s]=1;b.bild=-1;return o}
/** Alles auf einmal */
jetzt(...a){let g=this.lege(...a),e;do e=g.next();while(!e.done);return e.value}
zeige(o,an=true){if(o){o.b.an[o.s]=an?1:0;o.b.bild=-1}}
weg(o){if(!o)return;let b=o.b,e=--b.n,s=o.s;b.pv.gib(o.v,o.n);b.pi.gib(o.i,o.k);if(s!==e){let q=b.e[s]=b.e[e];q.s=s;b.K.copyWithin(s*4,e*4,e*4+4);b.A[s]=b.A[e];b.Z[s]=b.Z[e];b.an[s]=b.an[e]}b.e.length=e;b.bild=-1}
/** Ein Netz mit eigenem Stoff, das ein Stück aus dem Becken zeigt */
netz(o,stoff,m){if(!m){m=new T.Mesh(o.b.form(),stoff);m.matrixAutoUpdate=false;m.castShadow=this.schatten;m.receiveShadow=this.empfang;m.userData.city=m.userData.becken=true;scene.add(m)}let g=m.geometry;g.attributes=o.b.werte;g.index=o.b.index;g.setDrawRange(o.i,o.k);g.boundingSphere.center.set(o.x,o.y,o.z);g.boundingSphere.radius=o.r;m.material=stoff;return m}
/** Die Werte gehören dem Becken, darum vor dem Wegwerfen abhängen */
netzWeg(m){scene.remove(m);m.geometry.attributes={};m.geometry.index=null;m.geometry.dispose()}}
export const beckenStand=()=>({mehrfach:!!mehr})
