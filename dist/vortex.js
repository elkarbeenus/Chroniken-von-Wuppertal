import {T,scene,group,mesh,bake,mat,flat,box,oval,cyl,rod,ground,texture,shadow,PI,TAU,sin,cos,clamp} from './world.js'
const armor=0x202641,carbon=0x0d1020,trim=0xff7227,silver=0x8798ba,cyan=flat(0x36efff),ice=flat(0xe5ffff),hot=flat(0xff3166),plasma=flat(0x2782fe),fire=flat(0xffba39)
function tor(p,m,x,y,z,r,w,n=36){return mesh(p,new T.TorusGeometry(r,w,5,n),m,x,y,z)}
export function exo(){
let root=group(scene),body=group(root),core=group(body),arms=[],legs=[],jets=[]
root.visible=false
function thruster(p,x,y,z){
let j=group(p,x,y,z)
cyl(j,plasma,0,-.5,0,.012,1,7,8)
cyl(j,cyan,0,-.31,0,.01,.62,8,11)
cyl(j,ice,0,-.12,0,.027,.24,7,4.4)
bake(j);jets.push(j)}
oval(core,carbon,0,0,0,.258,.441,.176)
for(let i=0;i<4;i++)cyl(core,i%2?carbon:armor,0,-.22+i*.099,0,.237+i*.009,.128,8,1.08).scale.z=.183
oval(core,armor,0,.275,0,.363,.26,.23)
oval(core,carbon,0,.653,-.018,.194,.232,.199)
oval(core,armor,0,.702,-.007,.205,.208,.207)
box(core,cyan,0,.702,-.196,.29,.047,.05)
box(core,trim,0,.79,.162,.061,.16,.048).rotation.x=-.48
box(core,carbon,0,.333,.207,.396,.44,.17)
cyl(core,silver,0,.32,.294,.215,.056,12).rotation.x=PI/2
cyl(core,carbon,0,.32,.33,.191,.044,16).rotation.x=PI/2
tor(core,cyan,0,.32,.369,.156,.016)
for(let j=0;j<3;j++){let a=j*TAU/3;box(core,ice,.077*sin(a),.32+.077*cos(a),.369,.037,.083,.012).rotation.z=-a}
for(let s of [-1,1]){
box(core,trim,s*.179,.682,0,.073,.155,.19)
box(core,carbon,s*.219,.68,.007,.029,.094,.16)
box(core,cyan,s*.195,.677,.094,.049,.026,.057)
box(core,trim,s*.247,.305,.194,.095,.46,.089).rotation.z=-s*.32
let fin=group(core,s*.286,.275,.152);fin.rotation.z=-s*.93
box(fin,armor,0,.276,0,.16,.695,.13)
box(fin,trim,s*.067,.285,.001,.044,.7,.14)
box(fin,cyan,0,.312,.072,.036,.562,.02)
// Shoulder-mounted launch cells, ceramic plate, piping, vernier nozzles.
let pod=group(core,s*.39,.495,.157);pod.rotation.z=-s*.18
box(pod,carbon,0,0,0,.259,.26,.48)
box(pod,silver,0,.119,0,.277,.05,.461)
box(pod,trim,s*.127,0,.012,.034,.177,.426)
for(let r of [-1,1])for(let t of [-1,1]){
cyl(pod,carbon,r*.061,t*.061,-.249,.055,.05,8).rotation.x=PI/2
cyl(pod,ice,r*.061,t*.061,-.281,.031,.04,8,.28).rotation.x=-PI/2
box(pod,cyan,r*.06,t*.057,.246,.076,.027,.014)}
box(fin,silver,-s*.049,.39,.069,.056,.39,.053)
for(let i=0;i<4;i++)box(fin,carbon,s*.039,.19+i*.076,.097,.073,.028,.024)
rod(core,silver,[s*.175,.62,.06],[s*.222,.942,-.093],.019,6,.22)
box(core,silver,s*.235,.057,.168,.103,.155,.132).rotation.z=s*.32
let l=group(body,s*.128,-.197,0);legs.push(l)
oval(l,armor,0,-.18,0,.138,.26,.15);cyl(l,carbon,0,-.453,0,.096,.313,8)
cyl(l,armor,0,-.609,0,.119,.342,8,1.18)
box(l,trim,0,-.606,.108,.073,.275,.055)
cyl(l,cyan,0,-.741,0,.127,.039,10)
box(l,carbon,0,-.84,-.044,.238,.169,.337)
for(let k=0;k<3;k++)box(l,silver,s*.078,-.55-k*.068,.12,.081,.029,.03)
box(l,trim,s*.123,-.39,0,.061,.17,.171).rotation.z=s*.24
bake(l);thruster(l,0,-.901,.021)
let a=group(body,s*.353,.357,0);arms.push(a)
cyl(a,carbon,0,-.274,0,.102,.573,8)
oval(a,armor,0,-.027,0,.169,.165,.172)
box(a,trim,0,-.018,.136,.207,.093,.069)
cyl(a,armor,0,-.46,0,.12,.27,8,1.19)
box(a,silver,0,-.44,.113,.126,.19,.042)
cyl(a,cyan,0,-.582,0,.125,.043,8)
oval(a,carbon,0,-.679,0,.108,.123,.119);bake(a);thruster(a,0,-.75,.02)
}
bake(core)
function animate(a,t){
root.position.set(a.x,a.y+1+.058*sin(t*4.2),a.z);root.rotation.y=-a.heading
body.rotation.order='ZXY';body.rotation.x=-a.lean*1.21;body.rotation.z=a.bank+a.roll
for(let i=0;i<2;i++){let s=i?1:-1
legs[i].rotation.x=.075+s*(.085+.08*sin(t*2.7));legs[i].rotation.z=.103*s
arms[i].rotation.z=s*(.22+.12*a.lean)
arms[i].rotation.x=a.shoot>.118&&i===1?1.54+a.lean: -.15}
for(let j of jets)j.scale.y=(.46+a.lean*.42+(a.boost?1.33:0))*(1+.19*sin(46*t+j.id))}
return {root,animate}}
export function drone(boss=false){
let g=group(scene),b=group(g)
oval(b,carbon,0,0,0,1.43,.68,1.15);oval(b,armor,0,.24,0,1.23,.57,.99)
for(let s of [-1,1]){
box(b,silver,s*1.58,0,0,1.65,.23,.55)
tor(b,carbon,s*2.14,0,0,1.04,.177,18).rotation.x=PI/2
tor(b,hot,s*2.14,0,0,.81,.079,18).rotation.x=PI/2
cyl(b,armor,s*2.14,0,0,.36,.48,8)
cyl(b,hot,s*2.14,-.27,0,.26,.182,8)
let side=group(b,s*1.14,.28,0);side.rotation.z=-s*.34
box(side,armor,0,.104,0,.57,.72,1.3)
box(side,silver,0,.44,0,.61,.119,1.32)
for(let k of [-1,1])cyl(side,carbon,.117*k,.11,.73,.11,.56,7).rotation.x=PI/2
if(boss){
let boom=group(b,s*1.64,.52,-.65)
boom.rotation.z=-s*.5
box(boom,carbon,0,1.02,0,.73,3.8,1.39)
box(boom,trim,0,1.28,.72,.26,2.77,.16)
box(boom,silver,0,2.96,0,.74,.28,1.4)
for(let k=0;k<4;k++)box(boom,hot,0,1.43+k*.37,.85,.57,.084,.08)
let gun=group(b,s*1.48,-.77,0)
box(gun,armor,0,0,0,.96,1.24,2.62)
for(let k of [-1,1]){
cyl(gun,silver,k*.23,-.27,1.49,.19,1.8,9).rotation.x=PI/2
cyl(gun,hot,k*.23,-.27,2.42,.155,.14,9).rotation.x=PI/2}
let w=group(b,s*2.57,.14,0);w.rotation.z=s*.32
box(w,armor,s*1.93,0,0,4,.63,1.91)
box(w,hot,s*1.93,.12,.99,4,.14,.12)
box(w,carbon,s*3.79,.65,0,.53,1.89,2.77)
for(let n=0;n<6;n++)box(w,silver,s*(.42+n*.48),.39,0,.19,.28,1.74)
tor(w,hot,s*3.79,0,1.51,.49,.078,14)
}}
box(b,hot,0,0,1.042,1.6,.21,.162);tor(b,hot,0,.06,1.155,.347,.056,18)
oval(b,ice,0,.06,1.17,.179,.17,.184);bake(b)
g.scale.setScalar(boss?3.5:1);g.visible=false;return g}
export function hoop(){
let g=group(scene),frame=group(g)
tor(frame,carbon,0,0,0,9.42,.385,48)
tor(frame,cyan,0,0,0,9,.207,52)
tor(frame,ice,0,0,0,8.78,.061,52)
for(let i=0;i<16;i++){
let a=i*TAU/16,m=group(frame);m.rotation.z=a
box(m,trim,0,9.48,0,.86,1.14,.86)
box(m,ice,0,9.62,.445,.55,.237,.037)}
bake(frame);g.visible=false;return g}
const pool=[],v=new T.Vector3(),up=new T.Vector3(0,1,0)
function particle(kind,col,t){
let f=pool.find(f=>f.tt<=0&&f.kind===kind)
if(!f){let o=kind===1?tor(scene,col,0,0,0,1,.038,32):kind===2?cyl(scene,col,0,0,0,1,1,6):box(scene,col,0,0,0,1,1,1)
pool.push(f={kind,o})}
f.o.material=col;f.tt=f.tt0=t;f.o.visible=true;return f}
export function pulse(x,y,z,r,red=false){
let f=particle(1,red?hot:cyan,.53);f.o.position.set(x,y,z);f.o.rotation.x=PI/2;f.radius=r
for(let i=0;i<22;i++){
let p=particle(0,i%3===0?ice:red?fire:cyan,.29+Math.random()*.38),a=i*2.4,k=r*(.33+Math.random())
p.o.position.set(x,y,z);p.vx=sin(a)*k;p.vy=Math.random()*k;p.vz=cos(a)*k;p.size=.065+r*.013}}
export function beam(a,b,red=false,thick=.145,life=.118){
let f=particle(2,red?hot:cyan,life);f.o.position.set(a.x,a.y,a.z)
v.set(b.x-a.x,b.y-a.y,b.z-a.z);f.o.position.addScaledVector(v,.5)
f.length=v.length();f.o.quaternion.setFromUnitVectors(up,v.normalize());f.size=thick
}
export function effects(dt){
for(let f of pool)if(f.tt>0){
let o=f.o,k=(f.tt-=dt)/f.tt0
if(k<=0){o.visible=false;continue}
if(f.kind===1)o.scale.setScalar(f.radius*(1-k*k))
else if(f.kind===2)o.scale.set(f.size*k,f.length,f.size*k)
else{o.position.x+=f.vx*dt;o.position.z+=f.vz*dt;o.position.y+=f.vy*dt;f.vy-=22*dt;o.rotation.z+=dt*8;o.scale.setScalar(f.size*k)}
}}

