import * as T from './three.js'
export {T}
export const $=id=>document.getElementById(id), PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let seed=782387
export const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)]
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,980)
import {cpu} from './cpu.js'
let renderer
// Nur die Stufe Eco zeichnet direkt auf die Leinwand und braucht dort Kantenglättung, sonst kostet sie bei 4K nur Speicher
let eck=true;try{eck=JSON.parse(localStorage.getItem('chroniken-1')||'{}').q===0||/\/_(?!gpu|pruef)/.test(location.pathname)/* Hilfsseiten ohne eigene Glättung */}catch{}
if($('screen').getContext('webgl2',{alpha:false,antialias:eck,powerPreference:'high-performance'})){renderer=new T.WebGLRenderer({canvas:$('screen'),antialias:eck,powerPreference:'high-performance'})}else renderer=cpu($('screen'))
export {renderer}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xffbf93);scene.fog=new T.FogExp2(0xe4bdac,.0066)
scene.add(new T.HemisphereLight(0xfff3e7,0xaca8bd,1.83))
export const sun=new T.DirectionalLight(0xffdfa9,2.46)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:210})
sun.shadow.bias=-.00023;sun.shadow.normalBias=.027
scene.add(sun,sun.target)
export function light(x,z){x=Math.round(x/4)*4;z=Math.round(z/4)*4;sun.target.position.set(x,0,z);sun.position.set(x+42,53,z-89)}
export const group=(par,x=0,y=0,z=0)=>{let g=new T.Group();par.add(g);g.position.set(x,y,z);return g}
export function texture(w,h,draw,repeat=false){
let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
return t}
export const mat=(map,opts={})=>new T.MeshLambertMaterial({map,...opts}),flat=(color,map=null,opts={})=>new T.MeshBasicMaterial({map,color,...opts})
const colors=new Map(),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10),sheet=new T.PlaneGeometry(),tubes={}
function paint(c){if(c.isMaterial)return c;if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}));return colors.get(c)}
export function mesh(parent,geo,c,x,y,z,w=1,h=1,d=1){
let o=new T.Mesh(geo,paint(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial;parent.add(o);return o}
export const box=(p,c,x,y,z,w,h,d)=>mesh(p,cube,c,x,y,z,w,h,d),oval=(p,c,x,y,z,w,h,d)=>mesh(p,ball,c,x,y,z,w,h,d),plane=(p,c,x,y,z,w,h)=>mesh(p,sheet,c,x,y,z,w,h),ground=(p,c,x,y,z,w,d)=>{let m=plane(p,c,x,y,z,w,d);m.rotation.x=-PI/2;m.castShadow=false;return m}
export function cyl(p,c,x,y,z,rad,h,n=10,ratio=1){let id=n+'/'+ratio;return mesh(p,tubes[id]??=new T.CylinderGeometry(ratio,1,1,n),c,x,y,z,rad,h,rad)}
let up=new T.Vector3(0,1,0)
export function rod(p,c,a,b,rad,n=6,ratio=1){let v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);v.addScaledVector(d,.5);let m=cyl(p,c,v.x,v.y,v.z,rad,d.length(),n,ratio);m.quaternion.setFromUnitVectors(up,d.normalize());return m}
// Merge local rigid parts into a few color and texture batches
const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
export function bake(root){
root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert(),batches=new Map(),del=[]
root.traverse(o=>{if(!o.isMesh||o.userData.skip)return
let m=o.material, dest=m.map||m.isMeshBasicMaterial||m.isMeshPhongMaterial||m.vertexColors?m:solid
if(!batches.has(dest))batches.set(dest,{v:[],n:[],c:[],u:[],i:[]})
let {v,n,c,u,i}=batches.get(dest),g=o.geometry,at=g.attributes,off=v.length/3,mx=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mx),pt=new T.Vector3()
for(let j=0;j<at.position.count;j++){pt.fromBufferAttribute(at.position,j).applyMatrix4(mx);v.push(pt.x,pt.y,pt.z);pt.fromBufferAttribute(at.normal,j).applyNormalMatrix(nm);n.push(pt.x,pt.y,pt.z)
if(dest.vertexColors)c.push(m.color.r,m.color.g,m.color.b)
if(dest.map)u.push(at.uv.getX(j),at.uv.getY(j))}
if(g.index)for(let k of g.index.array)i.push(k+off);else for(let j=0;j<at.position.count;j++)i.push(off+j)
del.push(o)})
del.forEach(o=>o.removeFromParent());for(let o of [...root.children])if(o.isGroup&&!o.children.some(k=>k.userData.skip))o.removeFromParent()
for(let [m,b] of batches){let g=new T.BufferGeometry()
for(let [k,d,size] of [['position',b.v,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])if(d.length)g.setAttribute(k,new T.Float32BufferAttribute(d,size))
g.setIndex(b.i);mesh(root,g,m,0,0,0)}
return root}
export const shadow=flat(0x190f21,texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000c');g.addColorStop(.55,'#0006');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)}),{transparent:true,depthWrite:false})
const sky=new T.Mesh(new T.SphereGeometry(890,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 dir;
float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(125.1,312.7)))*43758.34);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(dir);float h=max(v.y,0.);float d=distance(v,normalize(vec3(.246,.161,-1.)));
vec3 col=mix(vec3(1.,.68,.37),vec3(.71,.46,.39),smoothstep(.0,.26,h));
col=mix(col,vec3(.07,.24,.46),smoothstep(.16,.59,h));
col=mix(col,vec3(.017,.077,.21),smoothstep(.5,.92,h));
vec2 p=v.xz/(h+.035)*vec2(1.7,5.);float n=noise(p)*.54+noise(p*2.7)*.26+noise(p*6.)*.14+noise(p*16.)*.06;
col=mix(col,mix(vec3(1.,.55,.39),vec3(.4,.14,.32),smoothstep(.25,.68,h)),smoothstep(.5,.72,n)*.65*smoothstep(0.,.16,h));
col+=vec3(.72,.42,.09)*exp(-d*6.)+vec3(.6,.64,.29)*exp(-d*20.)+vec3(2.,2.,1.)*(1.-smoothstep(.046,.049,d));gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`}))
sky.renderOrder=-2;scene.add(sky);export {sky}
export const obstacles=[],streets=[],lots=[]
export function fence(x,z,w,d,h=4){obstacles.push({x,z,w:w/2,d:d/2,h})}
function noise(c,w,h,n){let data=c.getImageData(0,0,w,h),a=data.data;for(let i=0;i<a.length;i+=4){let k=(r()-.5)*n;a[i]+=k;a[i+1]+=k;a[i+2]+=k}c.putImageData(data,0,0)}
function floorTex(sidewalk){return mat(texture(512,512,(c,w,h)=>{
c.fillStyle=sidewalk?'#a69991':'#484353';c.fillRect(0,0,w,h)
for(let i=0;i<1300;i++){c.fillStyle=r()<.5?'#120d210d':'#ffeecc0c';c.fillRect(r()*w,r()*h,r()*55,r()*4)}
if(sidewalk)for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=pick(['#ffffff0d','#ffffff18','#24172111']);c.fillRect(i*128,j*128,128,128);c.strokeStyle='#493f48';c.strokeRect(i*128,j*128,128,128);c.strokeStyle='#dfcebc';c.strokeRect(i*128+1,j*128+1,126,126)}
for(let i=0;i<8;i++){let x=r()*w,y=r()*h;c.strokeStyle='#2614276b';c.beginPath();c.moveTo(x,y);for(let j=0;j<8;j++)c.lineTo(x+=r()*13-4,y+=r()*22-9);c.stroke()}
noise(c,w,h,sidewalk?23:33)},true))}
let asphalt=floorTex(false),concrete=floorTex(true);asphalt.map.repeat.set(43,43);concrete.map.repeat.set(6,6)
const wood=0x533841,metal=0x302a3d,cream=0xffecd4,glass=0x282639
let signs=['TALKAFFEE','PLATTENLADEN','LEIHAUS','KAISER RAD','BLUMEN','CLUB 42','TAL DÖNER','TRINKHALLE','BERGISCH','WERKSTATT','PIZZA','BÄCKEREI']
const fronts=['#e6a688','#d3c4af','#9b7280','#ba6653','#bd9d90','#8d978f','#deac72','#967583'].map((col,id)=>mat(texture(512,512,(c,w,h)=>{
c.fillStyle=col;c.fillRect(0,0,w,h)
c.fillStyle='#2c1a3017';for(let i=0;i<48;i++){c.fillRect(0,i*11,w,1);if(id%3===0)for(let j=-1;j<17;j++)c.fillRect(j*32+(i%2)*16,i*11,1,11)}
for(let i=0;i<4;i++)for(let j=0;j<4;j++){let x=22+128*i,y=22+j*128
c.fillStyle='#4b25384a';c.fillRect(x-6,y-5,95,103)
c.fillStyle='#f9d1ad';c.fillRect(x-4,y-4,90,90)
let g=c.createLinearGradient(0,y,0,y+83);g.addColorStop(0,'#201e36');g.addColorStop(1,pick(['#79556a','#deb699','#4d4865','#f59759','#4d4557']))
c.fillStyle=g;c.fillRect(x,y,82,82);c.fillStyle='#28283b';c.fillRect(x+39,y,4,82);c.fillRect(x,y+24,82,4)
if(r()<.4){c.fillStyle='#e7c2a461';for(let k=0;k<8;k++)c.fillRect(x,y+5*k,82,3)}
c.fillStyle='#ddac8d';c.fillRect(x-9,y+84,100,6)}
noise(c,w,h,22)},true)))
export const facades=fronts
const shopMats=signs.map((s,i)=>mat(texture(1024,256,(c,w,h)=>{
let a=pick(['#192536','#21555a','#912f4a','#312436','#e55229']);c.fillStyle=a;c.fillRect(0,0,w,h)
c.fillStyle='#fbd190';c.fillRect(0,4,w,6);c.fillRect(0,90,w,5)
c.textAlign='center';c.font='italic 900 78px sans-serif';c.fillStyle=pick(['#fff9ce','#ffbd40','#ff92b7']);c.fillText(s,512,77,950)
for(let j=0;j<10;j++){let x=j*102;c.fillStyle='#121224';c.fillRect(x,104,101,152)
let g=c.createLinearGradient(x,120,x+60,250);g.addColorStop(0,'#17192a');g.addColorStop(1,'#705065');c.fillStyle=g;c.fillRect(x+4,108,94,128)
c.fillStyle='#e6ac793a';c.fillRect(x,120,100,7);c.fillRect(x,185,100,2)
if(r()<.45){c.fillStyle=pick(['#9b353e','#ca8b52','#26808a']);c.fillRect(x+15,146,52,55);c.fillStyle='#fff1b0';c.font='bold 14px sans-serif';c.fillText(pick(['ANGEBOT','OFFEN','24/7','9,99 €']),x+41,175)}}
noise(c,w,h,16)})))
const kiosk=flat(0xffffff,texture(768,128,(c,w,h)=>{c.fillStyle='#ad2735';c.fillRect(0,0,w,h);c.fillStyle='#ffcf5a';c.fillRect(0,10,w,6);c.fillRect(0,112,w,6);c.textAlign='center';c.font='italic 900 98px sans-serif';c.fillStyle='#fff2ca';c.fillText("RICO’S  24/7",384,97)}))
const tags=['TAL','WUP','421!'].map((t,i)=>mat(texture(512,218,(c,w,h)=>{c.fillStyle=['#77375b','#377574','#bf6338'][i];c.fillRect(0,0,w,h)
for(let j=0;j<140;j++){c.fillStyle=pick(['#1c1c38','#df80a8','#ffb43b','#ffee98']);c.beginPath();c.arc(r()*w,r()*h,r()*35,0,TAU);c.fill()}
c.save();c.translate(20,178);c.transform(.96,-.13,-.29,1,0,0);c.font='900 154px sans-serif';c.strokeStyle='#fff8c6';c.lineWidth=28;c.strokeText(t,0,0,458);c.strokeStyle='#221d34';c.lineWidth=19;c.strokeText(t,0,0,458);c.fillStyle='#ffcd4c';c.fillText(t,0,0,458);c.restore();noise(c,w,h,26)})))
function building(p,x,z,sx,sz,id){
let special=x===-30&&z===-30&&sx===1&&sz===1
let height=special?12:pick([11,13,14,15,16,17,19]),w=17+r()*1.8,d=17+r()*1.8,X=x+sx*(18.7-w/2),Z=z+sz*(18.7-d/2)
if(Math.abs(X)<35&&Math.abs(Z)<35)height=Math.min(height,14)
let b=group(p,X,0,Z),color=pick([0xc78a78,0xad6c66,0xe9b585,0xd4c1a5,0xa47776])
box(b,color,0,height/2,0,w,height,d)
box(b,metal,0,height,0,w+.45,.29,d+.45);box(b,color,0,height+.24,0,w+.32,.26,d+.32)
let roof=cyl(b,id%5===0?0x854d40:0x43455a,0,height+1.87,0,1,3.7,4,.58)
roof.scale.set(w*.74,3.7,d*.74);roof.rotation.y=PI/4
box(b,0x854f42,3,height+4,-3,1.35,3.13,1.41)
box(b,metal,3,height+5.57,-3,1.55,.21,1.61)
fence(X,Z,w+.15,d+.15,height+3.85);lots.push([X,Z,w,d])
for(let a of [sx*PI/2,sz>0?0:PI]){
let f=group(b),W=a===sx*PI/2?d:w,D=(a===sx*PI/2?w:d)/2;f.rotation.y=a
if(height>6)plane(f,pick(fronts),0,(height+4)/2,D+.025,W-.1,height-4)
for(let k of [-1,0,1]){
let xx=k*4.8
box(f,metal,xx,height+1.48,D-.88,2.4,2.22,2.16)
box(f,cream,xx,height+1.47,D+.224,1.83,1.86,.13)
box(f,glass,xx,height+1.47,D+.308,1.55,1.61,.14)
box(f,cream,xx,height+1.47,D+.395,.11,1.61,.08)
box(f,metal,xx,height+2.56,D-.69,2.69,.2,2.54)}
for(let k of [-1,1]){box(f,cream,k*(W*.5-.38),height*.5,D+.076,.48,height,.22)
for(let t=0;t<6;t++)box(f,0xd1ad8c,k*(W*.5-.38),.36+t*.67,D+.205,.65,.56,.14)}
box(f,0xffddb5,0,height-.41,D+.193,W+.2,.32,.49)
let store=special?7:(id+Math.floor(r()*4))%12
plane(f,shopMats[store],0,2.06,D+.039,W-.1,4.05)
box(f,metal,0,4.15,D+.14,W+.26,.18,.57)
if(special)plane(f,kiosk,0,3.35,D+.095,12,1.43)
if(r()<.6||special){
let aw=pick([0x286264,0xb83f44,0xd1883f,0x47405b])
for(let j=0;j<12;j++){let col=special&&j%2?cream:aw;box(f,col,(j-5.5)*W/12,2.58,D+.65,W/12,.12,1.42).rotation.x=.26;box(f,col,(j-5.5)*W/12,2.31,D+1.31,W/12,.25,.12)}
}
if(!special&&r()<.36)plane(f,pick(tags),W*.28,1.43,D+.083,W*.37,2.72)
if(height>9&&r()<.48)for(let j=0;j<2;j++){
let y=5+j*3;box(f,metal,0,y,D+.62,6,.12,1.22);box(f,metal,0,y+.87,D+1.22,6,.084,.085)
for(let k=-3;k<=3;k+=.5)box(f,metal,k,y+.45,D+1.2,.055,.86,.06)}
}
}
const crown=new T.SphereGeometry(1,7,5)
export function tree(p,x,z,h,solid=true){
let trunk=0x594239
cyl(p,trunk,x,h*.33,z,.185,h*.66,7,.6)
for(let j=0;j<4;j++){
let a=j*2.39,u=j===3?0:cos(a)*h*.135,v=j===3?0:sin(a)*h*.135
if(j!==3)rod(p,trunk,[x,h*.36,z],[x+u,h*.67,z+v],.118,5,.39)
mesh(p,crown,[0x485c30,0x667936,0x305b3f,0x768643][j],x+u,h*(j===3?.85:.64),z+v,h*.19,h*.237,h*.187).rotation.y=a}
if(solid){fence(x,z,.38,.38,h*.6);box(p,0x36333d,x,.032,z,1.28,.05,1.28)}
}
const gold=flat(0xffcd6e),red=flat(0xff4332),green=flat(0x6bffb5)
function lamp(p,x,z,s){
cyl(p,metal,x,3.35,z,.107,6.7);cyl(p,metal,x,.5,z,.21,1)
rod(p,metal,[x,6.63,z],[x+s*1.1,7.24,z],.087);box(p,metal,x+s*1.76,7.24,z,1.36,.15,.32)
box(p,gold,x+s*1.76,7.14,z,1.26,.08,.28);fence(x,z,.25,.25,7)
}
function pole(p,x,z){
cyl(p,wood,x,4.8,z,.173,9.6,9,.65);box(p,wood,x,9,z,2.6,.15,.18)
for(let j of [-1,0,1]){let xx=x+j*1.02;cyl(p,metal,xx,9.19,z,.084,.33,6)
let prev=[xx,9.3,z];for(let k=1;k<=10;k++){let next=[xx,9.3-1.42*sin(k*PI/10),z+30*k/10];rod(p,metal,prev,next,.025,4);prev=next}}
fence(x,z,.3,.3,9)}
function lightPost(p,x,z,s){
cyl(p,metal,x,2.85,z,.118,5.7);box(p,metal,x+2.7*s,5.65,z,5.5,.13,.14);box(p,metal,x+5.33*s,5.12,z,.54,1.56,.46)
for(let k of [-1,0,1])for(let dir of [-1,1])cyl(p,k===s?(k>0?red:green):0x493543,x+5.33*s,5.13+k*.44,z+.236*dir,.174,.065).rotation.x=PI/2
fence(x,z,.26,.26,6)}
function block(x,z,id){
let p=group(scene)
box(p,0x918689,x,-.105,z,46,.2,46)
ground(p,concrete,x,.003,z,45.9,45.9)
for(let s of [-1,1]){
box(p,0xc8afa0,x+s*22.85,-.055,z,.34,.14,46);box(p,0xc8afa0,x,-.055,z+s*22.85,46,.14,.34)
for(let k of [-1,1])building(p,x,z,s,k,id++)
let xx=x+s*22
tree(p,xx,z-6,7+r()*5);tree(p,xx,z+17,8+r()*5);tree(p,x-7,z+s*22,7+r()*5)
lamp(p,xx,z+3,s)
lightPost(p,xx,z+21*s,s)

for(let k of [-1,1]){
let zz=z+7*k;box(p,0x284647,xx,.48,zz,.7,.98,.79);box(p,metal,xx,.98,zz,.77,.13,.88);box(p,cream,xx,.61,zz+.405,.4,.16,.02);fence(xx,zz,.7,.8,1)}
let fire=x-16;let zz=z+s*22;cyl(p,0xb9362c,fire,.43,zz,.155,.86);cyl(p,0xfd633b,fire,.84,zz,.195,.2,8,.55);cyl(p,0xdc4638,fire,.56,zz,.11,.58).rotation.z=PI/2
}
bake(p);streets.push({p,x,z})}
export function makeWorld(){
asphalt.map.repeat.set(43,21)
for(let d of [-1,1])ground(scene,asphalt,0,-.126,d*97,374,180)
for(let x=-180;x<=180;x+=60)box(scene,0x484456,x,-.32,0,22,.388,14.01)

for(let i=-3;i<=3;i++){
let a=i*60,lines=group(scene)
for(let j=-3;j<=3;j++){
let b=j*60
if(j<3)for(let s of [-1,1]){
box(lines,0xf1dfcb,a+s*.15,-.115,b+30,.091,.012,39)
if(a!==0)box(lines,0xf1dfcb,b+30,-.115,a+s*.15,39,.012,.091)
box(lines,0xe8d8c0,a+s*4.85,-.115,b+30,.095,.012,39)
if(a!==0)box(lines,0xe8d8c0,b+30,-.115,a+s*4.85,39,.012,.095)
}
for(let s of [-1,1])for(let k=-5;k<=5;k++){
box(lines,0xeedbc0,a+k*1.12,-.114,b+s*8.46,.57,.012,2.48);if(b!==0)box(lines,0xeedbc0,a+s*8.46,-.114,b+k*1.12,2.48,.012,.57)}
if(i<3&&j<3)block(a+30,b+30,(i+3)*6+(j+3))
}
bake(lines);lines.children.forEach(o=>o.castShadow=false)
}
for(let a of streets){
let proxy=group(scene)
for(let [x,z,w,d] of lots)if(Math.abs(x-a.x)<30&&Math.abs(z-a.z)<30){
let h=obstacles.find(o=>o.x===x&&o.z===z)?.h||9
box(proxy,0xbf9782,x,h*.5,z,w,h,d);box(proxy,0x646177,x,h,z,w+.5,.4,d+.5)
box(proxy,0x45415a,x+1,h+.9,z,2.2,2,2.5)
box(proxy,0x2d3144,x,1.9,z,w+.14,3.8,d+.15)
box(proxy,0xe39c62,x,3.5,z,w+.39,.26,d+.39)
for(let y=5;y<h-1;y+=3)box(proxy,0x54475a,x,y,z,w+.13,1.3,d+.13)}
bake(proxy);a.proxy=proxy}
}
export function updateWorld(x,z,low,alt=0){
sky.position.copy(camera.position)
scene.fog.density=.0066-.00465*clamp(Math.max(alt/26,(Math.max(Math.abs(x),Math.abs(z))-120)/110),0,1)
for(let a of streets){let d=Math.hypot(x-a.x,z-a.z,alt)
a.p.visible=d<(low?(alt>17?58:86):127)
a.proxy.visible=!a.p.visible&&d<(renderer.software?340:600)}
}
