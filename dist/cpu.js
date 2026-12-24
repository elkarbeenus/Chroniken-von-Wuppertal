// Portable triangle renderer for browsers without a WebGL context.
import * as T from './three.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function cpu(canvas){
const ctx=canvas.getContext('2d',{alpha:false}),cache=new WeakMap(),textures=new WeakMap()
let staticImage,staticDepth,staticKey='',W,H,F,image,depth,pix,ratio=1,clear,skyKey='',frustum=new T.Frustum(),pv=new T.Matrix4(),mv=new T.Matrix4(),norm=new T.Matrix3()
let white=new Uint8ClampedArray([255,255,255,255])
function makeSky(cam){
let sx=.246,sy=.161,sz=-1,rot=cam.rotation,ax=rot.y,ay=rot.x
let key=[ax,ay,F,W,H].join()
if(key===skyKey)return;skyKey=key
let h=H/2+F*Math.tan(ay),g=ctx.createLinearGradient(0,h-F*.7,0,h+F*.2)
for(let [s,c] of [[0,'#315a93'],[.31,'#6997c1'],[.57,'#ec9b86'],[.76,'#ffc177'],[1,'#ffad85']])g.addColorStop(s,c)
ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
let p=new T.Vector3(sx,sy,sz).applyQuaternion(cam.quaternion.clone().invert())
if(p.z<-.1){
let x=W*.5-F*p.x/p.z,y=H*.5+F*p.y/p.z
g=ctx.createRadialGradient(x,y,0,x,y,F*.51)
for(let [s,c] of [[0,'#fffed4'],[.092,'#fffde0'],[.096,'#ffeb8efe'],[.19,'#ffbd5ca6'],[.49,'#ff774f55'],[1,'#ff7b4700']])g.addColorStop(s,c)
ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
// Distant rooftops beyond the playable area.
let step=F*.049,offset=(ax*F)%step
for(let i=-1;i<W/step+1;i++){
let j=i-Math.floor(ax*F/step),u=.5+.5*Math.sin(j*51.7+Math.sin(j*19.7))
let height=F*(.016+.088*u),x=i*step+offset
ctx.fillStyle='rgba(153,81,109,'+(.21+u*.16)+')'
ctx.fillRect(x,h-height,step*.98,height+2)
ctx.fillRect(x+step*.18,h-height-5,step*.55,5)
if(u>.76)ctx.fillRect(x+step*.57,h-height-20,1.3,17)
}
clear=ctx.getImageData(0,0,W,H).data
}
function drawTri(A,B,C,R,G,L,tex,tw,th,transparent){
let ax=A.x,ay=A.y,bx=B.x,by=B.y,cx=C.x,cy=C.y
let area=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
if(Math.abs(area)<.12)return
let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
if(x0>x1||y0>y1)return
let da=(by-cy)/area,db=(cy-ay)/area,ea=(cx-bx)/area,eb=(ax-cx)/area
let qa=A.q-C.q,qb=B.q-C.q,ua=A.u-C.u,ub=B.u-C.u,va=A.v-C.v,vb=B.v-C.v
let dz=da*qa+db*qb,du=da*ua+db*ub,dv=da*va+db*vb
let fog=1-Math.exp(-.000009*Math.pow(3/(A.q+B.q+C.q),2)),red=224*fog,gr=185*fog,bl=168*fog
R*=1-fog;G*=1-fog;L*=1-fog
for(let y=y0;y<=y1;y++){
let a=(x0-cx)*da+(y-cy)*ea,b=(x0-cx)*db+(y-cy)*eb
let start=0,end=x1-x0
if(da>0)start=Math.max(start,-a/da);else if(da<0)end=Math.min(end,-a/da);else if(a<0)continue
if(db>0)start=Math.max(start,-b/db);else if(db<0)end=Math.min(end,-b/db);else if(b<0)continue
if(da+db>0)end=Math.min(end,(1-a-b)/(da+db));else if(da+db<0)start=Math.max(start,(1-a-b)/(da+db));else if(a+b>1)continue
start=Math.ceil(start-.00001);end=Math.floor(end+.00001)
if(start>end)continue
let q=C.q+a*qa+b*qb+start*dz,u=C.u+a*ua+b*ub+start*du,v=C.v+a*va+b*vb+start*dv
let j=y*W+x0+start
for(let x=start;x<=end;x++,j++,q+=dz,u+=du,v+=dv){
if(q<=depth[j])continue
let k=j*4,t=0
if(tw>1){
let xx=u/q,yy=v/q
t=4*((((yy-Math.floor(yy))*th)|0)*tw+(((xx-Math.floor(xx))*tw)|0))}
if(transparent){let f=1-tex[t+3]*.00255;pix[k]*=f;pix[k+1]*=f;pix[k+2]*=f;continue}
depth[j]=q;pix[k]=red+tex[t]*R;pix[k+1]=gr+tex[t+1]*G;pix[k+2]=bl+tex[t+2]*L
}}}
const near=.09
function project(p){let k=p.q=1/p.Z;p.x=W*.5+F*p.X*k;p.y=H*.5-F*p.Y*k;p.u=p.U*k;p.v=p.V*k;return p}
function clip(a,b){let t=(near-a.Z)/(b.Z-a.Z);return project({X:a.X+(b.X-a.X)*t,Y:a.Y+(b.Y-a.Y)*t,Z:near,U:a.U+(b.U-a.U)*t,V:a.V+(b.V-a.V)*t})}
function draw(o,camera){
let g=o.geometry,m=o.material,at=g.attributes
if(m.isShaderMaterial||!g.index||!frustum.intersectsObject(o))return
let E=mv.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld).elements
let N=norm.getNormalMatrix(o.matrixWorld).elements
let v=at.position.array,idx=g.index.array,uv=at.uv?.array,n=at.normal.array
let batch=cache.get(g)
if(!batch){
let colors=at.color?.array,cr=colors?Float32Array.from(colors,q=>Math.pow(q,.455)):null
batch={cr,p:Array.from({length:v.length/3},()=>({X:0,Y:0,Z:0,x:0,y:0,u:0,v:0,U:0,V:0,mask:0,q:0}))}
cache.set(g,batch)}
let p=batch.p,cr=batch.cr,tw=1,th=1,tex=white,ru=1,rv=1,ou=0,ov=0
if(m.map){let c=m.map.image;tw=c.width;th=c.height
if(!textures.has(c))textures.set(c,c.getContext('2d').getImageData(0,0,tw,th).data)
tex=textures.get(c);ru=m.map.repeat.x;rv=m.map.repeat.y;ou=m.map.offset.x;ov=m.map.offset.y}
let fr=W/(2*F),ft=H/(2*F)
for(let j=0,k=0;j<v.length;j+=3,k++){
let a=p[k],x=v[j],y=v[j+1],z=v[j+2]
let X=a.X=x*E[0]+y*E[4]+z*E[8]+E[12],Y=a.Y=x*E[1]+y*E[5]+z*E[9]+E[13],Z=a.Z=-(x*E[2]+y*E[6]+z*E[10]+E[14])
a.mask=(Z<near?1:0)|(X< -Z*fr?2:0)|(X>Z*fr?4:0)|(Y< -Z*ft?8:0)|(Y>Z*ft?16:0)|(Z>425?32:0)
if(tw>1){a.U=uv[k*2]*ru+ou;a.V=1-uv[k*2+1]*rv-ov}
if(Z>=near)project(a)}
let r0=Math.pow(m.color.r,.455),g0=Math.pow(m.color.g,.455),b0=Math.pow(m.color.b,.455)
for(let j=0;j<idx.length;j+=3){
let i=idx[j],a=p[i],b=p[idx[j+1]],c=p[idx[j+2]]
if(a.mask&b.mask&c.mask)continue
let R=r0,G=g0,B=b0,k=i*3
if(cr){R=cr[k];G=cr[k+1];B=cr[k+2]}
if(!m.isMeshBasicMaterial){
let nx=n[k],ny=n[k+1],nz=n[k+2],x=N[0]*nx+N[3]*ny+N[6]*nz,y=N[1]*nx+N[4]*ny+N[7]*nz,z=N[2]*nx+N[5]*ny+N[8]*nz
let inv=1/Math.sqrt(x*x+y*y+z*z+.00000001),d=Math.max(0,(.39*x+.49*y-.78*z)*inv),u=.66+y*inv*.11
R*=u+.62*d;G*=u+.39*d;B*=u+.11+.16*d}
if((a.mask|b.mask|c.mask)&1){
let pts=[]
for(let [x,y] of [[a,b],[b,c],[c,a]]){if(x.Z>=near)pts.push(x);if((x.Z<near)!==(y.Z<near))pts.push(clip(x,y))}
for(let t=2;t<pts.length;t++)drawTri(pts[0],pts[t-1],pts[t],R,G,B,tex,tw,th,m.transparent&&tw>1)
}else drawTri(a,b,c,R,G,B,tex,tw,th,m.transparent&&tw>1)
}}
return {software:true,shadowMap:{},setPixelRatio(q){ratio=q},setSize(w,h){let s=ratio
W=canvas.width=Math.floor(w*s);H=canvas.height=Math.floor(h*s)
image=ctx.createImageData(W,H);pix=image.data;depth=new Float32Array(W*H);skyKey='';staticKey=''},
render(scene,camera){camera.updateMatrixWorld();scene.updateMatrixWorld()
F=H*.5*camera.projectionMatrix.elements[5]
frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
let key=pv.elements.join(),rebuild=key!==staticKey
if(rebuild){
makeSky(camera);pix.set(clear);depth.fill(0)
scene.traverseVisible(o=>{if(o.isMesh&&o.userData.city)draw(o,camera)})
staticImage=pix.slice();staticDepth=depth.slice();staticKey=key
}else{pix.set(staticImage);depth.set(staticDepth)}
let trans=[];scene.traverseVisible(o=>{if(o.isMesh&&!o.userData.city){if(o.material.transparent)trans.push(o);else draw(o,camera)}})
for(let m of trans)draw(m,camera)
ctx.putImageData(image,0,0)}}
}
