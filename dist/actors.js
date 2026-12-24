import {elevation} from './bay.js'
import {T,renderer,scene,group,mesh,bake,mat,flat,box,oval,plane,cyl,rod,ground,texture,shadow,PI,TAU,sin,cos,pick,r} from './world.js'
const black=0x171728,ivory=0xffeed3,yellow=0xffb826,steel=0xc4bebe
function loft(parent,col,arr,n=20){
let g=new T.BufferGeometry(),v=[],uv=[],idx=[]
for(let j=0;j<arr.length;j++){
let [y,x,z,off=0,dx=0]=arr[j]
for(let i=0;i<=n;i++){let t=i/n,a=t*TAU-PI
v.push(sin(a)*x+dx,y,cos(a)*z+off);uv.push(t,(y-arr[0][0])/(arr.at(-1)[0]-arr[0][0]))
let k=v.length/3-1;if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}}
g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(parent,g,col,0,0,0)}
const jacket=mat(texture(1536,768,(c,w,h)=>{
c.fillStyle='#242133';c.fillRect(0,0,w,h)
for(let i=0;i<38000;i++){c.fillStyle='#ffffff0b';c.fillRect(r()*w,r()*h,2,2)}
c.textAlign='center';c.lineJoin='round'
c.translate(768,0)
function print(t,y,size,width){c.font='900 '+size+'px sans-serif';c.lineWidth=17;c.strokeStyle='#ffbc2d';c.strokeText(t,0,y,width);c.lineWidth=10;c.strokeStyle='#211d2b';c.strokeText(t,0,y,width);c.fillStyle='#fff4d8';c.fillText(t,0,y,width)}
c.fillStyle='#ffbf2c';c.beginPath();c.moveTo(-60,83);c.lineTo(-27,113);c.lineTo(0,69);c.lineTo(27,113);c.lineTo(60,83);c.lineTo(45,147);c.lineTo(-45,147);c.fill();c.fillRect(-45,153,90,8)
print('WESTEND',295,117,398);print('07',560,305,289);c.font='900 48px sans-serif';c.fillStyle='#ffba2d';c.fillText('★  K I N G S  ★',643,286)
for(let i of [-1,1]){c.fillStyle='#ffca44';c.fillRect(i*658-20,210,47,146);c.fillRect(i*658-48,245,102,38)}
}),{side:T.DoubleSide})
const people=[]
export function person(kind='ped',x=0,z=0){
let hero=kind==='hero',cop=kind==='cop',rival=kind==='rival',rico=kind==='rico',skin=hero?0x995738:pick([0x864531,0xb36a44,0x6a392a,0xe29d74])
let shirt=hero?jacket:cop?0x233555:rival?0x9d1839:rico?0x0b9587:pick([0xda6a55,0xebd2a3,0x337769,0x584584,0x2d4064,0xe0aa31]),sleeve=hero?ivory:shirt,pants=hero?0x263552:cop?0x1c253b:pick([0x26263b,0x354260,0x504552])
let model=group(scene,x,0,z),body=group(model),torso=group(body,0,.96,0),arms=[],legs=[],h=hero?24:10
loft(torso,shirt,[[-.12,.195,.146],[-.08,.226,.166],[-.02,.224,.165],[.03,.256,.172],[.09,.254,.178],[.16,.241,.168],[.37,.285,.186],[.48,.295,.176],[.535,.255,.148],[.59,.131,.116],[.6,0,0]],hero?48:12)
if(hero){
for(let y of [-.099,-.059])loft(torso,yellow,[[y,.226,.168],[y+.018,.228,.169]])
for(let y of [.546,.571])cyl(torso,yellow,0,y,0,.161,.014,24)
for(let i=0;i<6;i++)oval(torso,steel,.01,.46-i*.084,-.18,.012,.012,.012)
}
if(cop||rico)box(torso,yellow,-.133,.396,-.169,.08,.092,.02)
cyl(torso,skin,0,.604,0,.103,.18,h)
loft(torso,skin,[[.616,.048,.077,-.059],[.65,.105,.114,-.042],[.732,.135,.145,-.017],[.838,.143,.151,-.016],[.933,.117,.127],[.975,.04,.046]],h)
oval(torso,0x271c24,0,.881,.014,.15,.142,.159)
for(let s of [-1,1]){
oval(torso,skin,s*.135,.763,-.001,.029,.048,.028)
box(torso,black,s*.061,.788,-.154,.043,.014,.021)
if(hero)oval(torso,ivory,s*.154,.742,.018,.012,.012,.012)}
oval(torso,skin,0,.749,-.16,.028,.03,.027)
if(hero||cop||rival||rico){
let cap=cop?0x22304a:rico?0xf0ac2e:rival?0x601837:0x151522
loft(torso,cap,[[.833,.166,.183,-.008],[.866,.174,.19,-.008],[.948,.162,.178],[1.003,.125,.139],[1.025,.069,.073],[1.03,0,0]],h)
oval(torso,cap,0,.849,-.198,.161,.018,.137)
if(hero){oval(torso,0x0d0e18,0,.866,.174,.073,.047,.01)
box(torso,0x353039,0,.843,.185,.146,.022,.012);box(torso,yellow,.036,.844,.194,.019,.023,.005)
oval(torso,yellow,0,1.028,0,.024,.011,.024)
for(let s of [-1,1])rod(torso,0x353047,[0,1.027,.007],[s*.12,.889,.125],.005)}
}
bake(torso)
for(let s of [-1,1]){
let arm=group(body,s*.285,1.397,0),leg=group(body,s*.121,.897,0)
loft(arm,sleeve,[[-.508,.069,.069,.002,s*.067],[-.472,.082,.08,.014,s*.066],[-.433,.094,.084,.032,s*.065],[-.375,.081,.083,.05,s*.065],[-.299,.105,.099,.056,s*.057],[-.206,.095,.102,.049,s*.043],[-.11,.105,.113,.025,s*.033],[.012,.115,.129],[.075,.095,.104],[.105,.056,.058],[.113,0,0]],h)
if(hero){for(let j=0;j<3;j++)cyl(arm,j===1?yellow:black,s*.067,-.494+j*.021,.007,.078,.023,16)
for(let j=0;j<2;j++)cyl(arm,j?black:yellow,s*.032,-.147+j*.042,.03,.113,.034,18)}
oval(arm,skin,s*.067,-.568,-.015,.065,.09,.078)
oval(arm,skin,s*.025,-.56,-.061,.039,.061,.037)
let jeans=group(leg)
loft(jeans,pants,[[-.774,.105,.111,0,s*.044],[-.724,.112,.123,.01,s*.041],[-.685,.099,.099,0,s*.04],[-.654,.108,.122,.01,s*.037],[-.558,.094,.113,0,s*.032],[-.437,.102,.124,-.012,s*.025],[-.38,.107,.116,-.024,s*.022],[-.311,.116,.127,-.016,s*.017],[-.144,.125,.14,.006],[.006,.125,.15],[.045,.066,.079]],h)
if(hero){box(leg,0x344463,0,-.116,.132,.16,.154,.019).rotation.y=s*.15
box(leg,0x93654b,s*.02,-.058,.147,.05,.024,.01)}
let shoe=group(leg,s*.044,-.852,-.038)
loft(shoe,ivory,[[-.035,.089,.157],[-.027,.105,.184],[.016,.107,.187],[.068,.102,.175],[.094,.091,.119,.046],[.139,.084,.1,.049]],h)
box(shoe,black,0,.059,.112,.155,.053,.085)
box(shoe,yellow,0,.07,.155,.089,.024,.009)
bake(leg);bake(arm);arms.push(arm);legs.push(leg)}
let blob=ground(model,shadow,0,.021,0,1.27,.85)
let actor={model,body,torso,arms,legs,blob,kind,x,z,angle:0,hp:100,pace:r()*6,punch:0,hit:0,down:0,wait:0}
people.push(actor);return actor}
export function pose(a,dt,v,jump=0){
let {model,body,torso,arms,legs}=a;model.position.set(a.x,Math.abs(a.x-Math.round(a.x/60)*60)<7||Math.abs(a.z-Math.round(a.z/60)*60)<7?-.125:0,a.z)
model.position.y+=elevation(a.x,a.z);model.rotation.y=-a.angle
a.pace+=dt*(v>4?12:7);let amp=Math.min(v*.31,.91)
let swing=sin(a.pace)*amp
body.rotation.x=a.down?1.51:0
body.position.y=jump+(a.down?.16:Math.abs(cos(a.pace))*amp*.083)
torso.rotation.x=-amp*.19+(a.hit>0?.29:0);torso.rotation.z=.012*sin(performance.now()*.002)
torso.rotation.y=swing*.14+(a.punch>0?.43:0)
for(let i=0;i<2;i++){let s=i===0?-1:1
legs[i].rotation.x=jump?s*.52:s*swing
arms[i].rotation.x=a.punch>.1&&i===1?1.56:jump?.78:-s*swing*.89+.04+amp*.34
arms[i].rotation.z=s*(jump?.94:.058+amp*.12)}
a.punch=Math.max(0,a.punch-dt);a.hit=Math.max(0,a.hit-dt)}
const lamp=flat(0xff3f38),beam=flat(0xfff0a5)
const plate=mat(texture(256,72,(c,w,h)=>{c.fillStyle='#fff1bc';c.fillRect(0,0,w,h);c.fillStyle='#211e36';c.textAlign='center';c.font='900 51px sans-serif';c.fillText('WST • 07',128,56)}))
const gloss=new Map()
function paint(col,shine){
if(renderer.software)return col
if(!gloss.has(col))gloss.set(col,new T.MeshPhongMaterial({color:col,specular:0xffcb98,shininess:shine,side:T.DoubleSide}))
return gloss.get(col)}
export function car(x,z,angle,col){
col=paint(col,38)
let model=group(scene,x,0,z),b=group(model),tire=0x151320,window=paint(0x28263e,14)
box(b,col,0,.6,0,2.01,.5,4.52)
box(b,col,0,.84,0,1.96,.21,4.29)
box(b,black,0,.35,0,1.91,.127,4.56)
box(b,col,0,1.376,.098,1.68,.112,1.85)
box(b,window,0,1.131,.09,1.77,.441,1.88)
for(let s of [-1,1]){
box(b,window,0,1.127,.106+s*1.206,1.74,.07,.83).rotation.x=s*.615
box(b,col,s*.882,1.136,.09,.053,.46,.115)
box(b,col,s*.862,1.14,.097+s*1.194,.102,.103,.881).rotation.x=s*.615
box(b,col,s*1.01,1,-.815,.32,.114,.19)
box(b,steel,s*1.013,.804,.377,.035,.038,.257)
box(b,black,s*1.01,.433,0,.036,.091,3.54)
for(let k of [-1,1]){
cyl(b,tire,s*.981,.41,k*1.46,.412,.255,24).rotation.z=PI/2
cyl(b,steel,s*1.111,.41,k*1.46,.275,.025,20).rotation.z=PI/2
cyl(b,black,s*1.129,.41,k*1.46,.219,.014,20).rotation.z=PI/2
for(let j=0;j<5;j++){let a=j*PI/5;box(b,steel,s*1.14,.41,k*1.46,.02,.039,.454).rotation.x=a}
}
box(b,black,0,.707,s*2.265,1.93,.268,.062)
for(let j of [-1,1]){box(b,s>0?lamp:beam,j*.67,.737,s*2.304,.544,.117,.017)
box(b,s>0?lamp:beam,j*.67,.631,s*2.306,.544,.026,.016)}
box(b,black,0,.408,s*2.28,1.16,.17,.04)
box(b,black,s*.328,.96,-1.653,.283,.022,.91)
cyl(b,steel,s*.69,.315,2.278,.081,.18).rotation.x=PI/2
box(b,black,s*.643,1,1.941,.08,.17,.26)}
box(b,black,0,1.103,1.94,1.97,.073,.29)
plane(b,plate,0,.49,2.31,.453,.126)
bake(b);ground(model,shadow,0,.023,0,3.6,6.6)
model.rotation.y=-angle;model.position.y=elevation(x,z)-.121
return {x,z,angle,model,speed:0}}

