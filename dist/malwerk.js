// Bodentexturen im Hintergrund: Ein eigener Arbeiter malt die Kachel (dieselben Funktionen wie in tal.js, als Text übergeben),
// die Spielschleife lädt das fertige Bild nur noch in Streifen auf die Grafikkarte. Ohne Arbeiter malt tal.js wie früher selbst.
import {T,renderer} from './world.js'
import {jetzt,buche} from './messer.js'
const ARBEIT=`const flaechen={},wege=new Map(),gebiete=new Map(),knoten=r=>r.kn;
onmessage=({data:m})=>{if(m.leer)return
for(let r of m.neu){let k=r.kn.l;r.kn=r.kn.k;r.kn.l=k;wege.set(r.id,r)}for(let a of m.neuA)gebiete.set(a.id,a)
let hs=[],H=m.H;for(let i=0;i<H.length;){let n=H[i++],b={area:H[i++],h:H[i++],p:[]};while(n--)b.p.push([H[i++]+m.x,H[i++]+m.z]);hs.push(b)}
let {R,x,z,G}=m,s=R/G,c=(flaechen[R]??=new OffscreenCanvas(R,R).getContext('2d',{willReadFrequently:true}));c.setTransform(s,0,0,s,-x*s,-z*s);c.fillStyle='#74804f';c.fillRect(x,z,G,G);
for(let i=0;i*3<m.kreise.length;i++){c.fillStyle=['#5f704022','#8c8f5a22','#6d6a4a22'][i%3];c.beginPath();c.arc(m.kreise[i*3],m.kreise[i*3+1],m.kreise[i*3+2],0,Math.PI*2);c.fill()}
for(let _ of malen(c,m.rs.map(i=>wege.get(i)),m.as.map(i=>gebiete.get(i)),hs,m.fine));
for(let z of m.mehr)if(z.length>2)c[z[0]]=z[1];else c[z[0]](...z[1]);
let q=new Uint32Array(c.getImageData(0,0,R,R).data.buffer),t=new Uint32Array(R);for(let a=0,b=R-1;a<b;a++,b--){t.set(q.subarray(a*R,a*R+R));q.copyWithin(a*R,b*R,b*R+R);q.set(t,b*R)}
postMessage({id:m.id,b:q.buffer},[q.buffer])};postMessage({da:1});`
let w=null,geht=false,nr=0,gid=0;const offen=[],gesendet=new Set()
export function malwerkStart(funktionen){try{let u=URL.createObjectURL(new Blob([funktionen+'\n'+ARBEIT],{type:'text/javascript'}));w=new Worker(u);w.onerror=e=>{console.warn('Malen im Hintergrund geht nicht: '+(e.message||''));geht=false;w=null;for(let o of offen.splice(0))o.t.malt=0}
w.onmessage=({data:m})=>{if(m.da){geht=true;return}let o=offen.find(o=>o.id===m.id);if(o)o.b=m.b;else w.postMessage({leer:m.b},[m.b])}}catch{w=null}}
export const malwerkVoll=()=>geht&&offen.length>=3,malwerkFrei=()=>geht&&offen.length<3,malwerkOffen=()=>offen.length
// Schreibt Malbefehle mit, statt zu malen; der Arbeiter führt sie danach aus
const schreiber=l=>new Proxy({},{get:(_,k)=>(...a)=>{l.push([k,a])},set:(_,k,v)=>{l.push([k,v,1]);return true}})
/** dazu(leinwand) malt am Schluss noch mehr. t Kachel, R Bildpunkte je Seite, hs Häuser, kreise [x,z,r,…], knoten(r) Kreuzungen der Straße, fertig(t,R,karte) */
export function malauftrag(t,R,G,hs,kreise,knoten,fertig,dazu){let neu=[],neuA=[]
for(let r of t.rs)if(!gesendet.has(r)){gesendet.add(r);let k=knoten(r);neu.push({id:r.id,w:r.w,kind:r.kind,one:r.one,bridge:r.bridge,pts:r.pts,kn:{k:[...k],l:k.l}})}
for(let a of t.as)if(!gesendet.has(a)){gesendet.add(a);a.id=++gid;neuA.push({id:a.id,k:a.k,p:a.p})}
let mehr=[];dazu?.(schreiber(mehr));let l=0,i=0;for(let b of hs)l+=3+b.p.length*2;let H=new Float32Array(l);for(let b of hs){H[i++]=b.p.length;H[i++]=b.area;H[i++]=b.h;for(let q of b.p){H[i++]=q[0]-t.x;H[i++]=q[1]-t.z}}
let o={id:++nr,t,R,fertig,b:null,y:0,map:null};t.malt=R;offen.push(o);w.postMessage({id:o.id,R,x:t.x,z:t.z,G,fine:R>300,kreise,neu,neuA,rs:t.rs.map(r=>r.id),as:t.as.map(a=>a.id),H,mehr},[H.buffer])}
function wegmit(i){let [o]=offen.splice(i,1);o.t.malt=0;o.map?.dispose();if(o.b)w?.postMessage({leer:o.b},[o.b]);return o}
export function malabbruch(t){let i=offen.findIndex(o=>o.t===t);if(i>=0)wegmit(i)}
export function karteBauen(R){let m=new T.FramebufferTexture(R,R);m.magFilter=T.LinearFilter;m.colorSpace=T.SRGBColorSpace;m.minFilter=T.LinearMipmapLinearFilter;m.wrapS=m.wrapT=T.ClampToEdgeWrapping;m.anisotropy=R>300?8:2;return m}
/** Fertige Bilder in Streifen hochladen, höchstens ms lang. true = etwas getan */
export function malhochladen(ms){let i=offen.findIndex(o=>o.b);if(i<0)return false;let t0=jetzt(),o=offen[i],{R}=o,gl=renderer.getContext(),h=Math.max(64,R/16)
if(!o.map){o.map=karteBauen(R);o.map.generateMipmaps=true;renderer.initTexture(o.map);o.u=new Uint8Array(o.b)}
let id=renderer.properties.get(o.map).__webglTexture;renderer.state.bindTexture(gl.TEXTURE_2D,id);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)
do{gl.texSubImage2D(gl.TEXTURE_2D,0,0,o.y,R,h,gl.RGBA,gl.UNSIGNED_BYTE,o.u,o.y*R*4);o.y+=h}while(o.y<R&&jetzt()-t0<ms)
if(o.y>=R){gl.generateMipmap(gl.TEXTURE_2D);let m=o.map;o.map=null;o.u=null;wegmit(i);o.fertig(o.t,R,m)}
renderer.state.unbindTexture();buche('Laden · Boden hochladen',t0);return true}
