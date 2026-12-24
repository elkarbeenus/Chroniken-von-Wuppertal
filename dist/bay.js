import {T,scene,renderer,group,mat,flat,texture,mesh,box,cyl,rod,plane,ground,bake,fence,PI,TAU,sin,cos,dist,clamp,tree,facades,shadow} from './world.js'
export const zones=[['Elberfeld',0,0,187],['Uellendahl',0,-438,159],['Luisenviertel',-438,0,159],['Engelnberg',438,0,159],['Johannisberg',0,438,159]]
export const land=(x,z,m=0)=>Math.max(Math.abs(x),Math.abs(z))<596-m
export function district(x,z){
if(x>=169&&z<=-14&&z>=-24)return 'Engelnberg'
if(Math.max(Math.abs(x),Math.abs(z))<185)return 'Elberfeld'
if(Math.abs(x)>Math.abs(z))return x<0?'Luisenviertel':'Engelnberg'
return z<0?'Uellendahl':'Johannisberg'}
const teal=0x235c59,iron=0x163b40,warm=flat(0xffdf8d),slate=0x383845,ivory=0xf5dfba
const chunks=[],trains=[]
let seed=317
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rise=n=>clamp((n-186)/96,0,1)
export function elevation(x,z){
let n=rise(-z)*21+rise(z)*15+rise(x)*18+rise(-x)*4
if(x>186&&x<282&&z>=-24&&z<=-14)n=Math.ceil((x-186)*.75)*.25
return n}
export function inWater(x,z){return Math.abs(z)<6.65&&Math.abs(x)<172&&Math.abs(x-60*Math.round(x/60))>10.9}
function board(msg,w,color='#173a47',ink='#fff6d8'){
return flat(0xffffff,texture(768,128,c=>{
c.fillStyle=color;c.fillRect(0,0,768,128);c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(7,7,754,114);c.font='bold 78px sans-serif';c.textAlign='center';c.fillText(msg,384,91,727)}))}
function sign(p,text,x,y,z,w,ang=0){
let m=plane(p,board(text),x,y,z,w,w/6);m.rotation.y=ang;return m}
function chunk(p,x,z,d){bake(p);chunks.push({p,x,z,d})}
function river(){
let water=texture(512,512,c=>{
c.fillStyle='#336574';c.fillRect(0,0,512,512)
for(let i=0;i<6200;i++){c.fillStyle=rnd()>.25?'#a1e2db32':'#18394d58';c.fillRect(rnd()*512,rnd()*512,2+rnd()*40,.5+rnd()*2.2)}
},true);water.repeat.x=3
let wet=mat(water),stone=0x827875
for(let k=-3;k<3;k++){
let x=k*60+30,p=group(scene,x,0,0)
ground(p,wet,0,-1.62,0,40,13.8)
fence(x,0,38,13.2,1.08)
for(let dir of [-1,1]){
box(p,stone,0,-1,dir*6.92,39,2.1,.42)
box(p,iron,0,.98,dir*6.87,38,.079,.087)
box(p,teal,0,.54,dir*6.87,38,.054,.072)
for(let t=-19;t<=19;t+=1.9)box(p,teal,t,.52,dir*6.87,.078,1.01,.087)
box(p,teal,0,10.96,dir*1.94,60,.49,.59)
box(p,iron,0,10.63,dir*1.94,60,.14,.29)
box(p,teal,0,12.12,dir*1.94,60,.22,.38)
for(let t=-30;t<30;t+=3){
rod(p,teal,[t,11,dir*1.94],[t+1.5,12.16,dir*1.94],.123,4)
rod(p,teal,[t+1.5,12.16,dir*1.94],[t+3,11,dir*1.94],.123,4)}
}
for(let t=-30;t<30;t+=6)box(p,iron,t,11.38,0,.19,.23,4.36)
for(let xx of [-16,16])for(let dir of [-1,1]){
box(p,teal,xx,12.4,0,.69,.66,9.7)
let a=[xx,-1.9,dir*6.43],b=[xx,12.58,dir*4.4]
rod(p,teal,a,b,.51,6,.72)
rod(p,teal,[xx,8,dir*5],[xx,12.25,dir*2.7],.29,5)
box(p,stone,xx,-.75,dir*6.41,1.8,1.8,1.56)
for(let s of [-1,1])rod(p,teal,[xx,6.35,dir*5.31],[xx+s*6.5,12.19,dir*4.47],.16,4)
}
chunk(p,x,0,375)}
// Station at the western crossing
let stop=group(scene,-89,0,0)
for(let s of [-1,1]){
box(stop,slate,0,6.2,s*5.6,32,.54,4.6)
box(stop,teal,0,10.64,s*5.64,33,.52,5.1)
box(stop,warm,0,10.22,s*4.2,29,.11,.13)
for(let i=-15;i<=15;i+=5){box(stop,teal,i,8.52,s*7.5,.28,4.6,.32);box(stop,stone,i,3,s*6.36,.63,6.5,.82)}
sign(stop,'Hauptbahnhof',0,9.4,s*7.83,10,s>0?0:PI)}
chunk(stop,-89,0,350)
let logo=board('WUPPERTAL',5,'#106da3'),dest=board('Vohwinkel',4,'#191a23','#ffe678')
for(let s of [1,-1]){
let tr=group(scene),model=group(tr)
for(let n=-1;n<=1;n++){
let m=group(model,n*7.85,0,0)
box(m,0x138ec1,0,0,0,7.7,2.69,2.29)
box(m,0x1175a6,0,-1.34,0,7.34,.32,2.12)
box(m,0x1b2b42,0,.41,0,7.8,1.56,2.36)
box(m,0x389bc2,0,1.28,0,7.79,.25,2.36)
for(let d of [-1,1]){
box(m,0x66d2ef,0,-.47,d*1.157,7.7,.1,.041)
for(let i=-3;i<=3;i++){
box(m,0x345368,i*1.03,.43,d*1.185,.943,1.21,.04)
box(m,0x71899a,i*1.03,.84,d*1.209,.945,.26,.014)
box(m,warm,i*1.03,1.01,d*1.223,.794,.043,.019)}
for(let i of [-2.7,2.7]){
box(m,0x172b3b,i,-.038,d*1.228,1.44,2.53,.022)
for(let j of [-1,1]){box(m,0x197c9d,i+j*.35,-.061,d*1.251,.64,2.4,.034);box(m,0x203446,i+j*.35,.27,d*1.28,.53,1.57,.026)}
}
plane(m,logo,0,-.89,d*1.19,3.8,.58).rotation.y=d<0?PI:0
box(m,carbon,d*2.63,2.13,0,1.52,.38,.55)
box(m,teal,d*2.63,1.66,0,.4,.7,.5)
}
if(n!==0){
box(m,0x161f35,n*3.89,.32,0,.124,1.77,2.29)
plane(m,dest,n*3.961,.95,0,1.74,.29).rotation.y=n*PI/2
for(let d of [-1,1])box(m,warm,n*3.89,-.82,d*.74,.08,.23,.5)
}else for(let d of [-1,1])box(m,0x263345,d*3.93,0,0,.31,2.65,2.13)
}
bake(model);model.traverse(o=>o.userData.moving=true);tr.position.set(0,8.27,s*1.94);trains.push({tr,s})}
}
const carbon=0x252731
function hillside(){
let grid=[-672,-282,-186,-18,-12,12,18,186,282,672]
let g=new T.PlaneGeometry(1344,1344,grid.length-1,grid.length-1);g.rotateX(-PI/2)
let pos=g.attributes.position
for(let i=0;i<pos.count;i++){
let x=grid[i%grid.length],z=grid[Math.floor(i/grid.length)]
pos.setX(i,x);pos.setZ(i,z);g.attributes.uv.setXY(i,x/1344,z/1344)
pos.setY(i,Math.abs(z)<=12&&Math.abs(x)<=186?-3:elevation(x,z)-.23)}
g.computeVertexNormals()
let grass=texture(256,256,c=>{c.fillStyle='#698149';c.fillRect(0,0,256,256);for(let i=0;i<12000;i++){c.fillStyle=rnd()>.4?'#233b242a':'#a3bc5f42';c.fillRect(rnd()*256,rnd()*256,rnd()*6,3)}},true)
grass.repeat.set(78,78)
mesh(scene,g,mat( grass ),0,0,0).castShadow=false
const hillGeo=new T.SphereGeometry(1,10,7)
let panorama=group(scene)
for(let i=0;i<58;i++){
let a=i*TAU/58,rad=855+rnd()*118
mesh(panorama,hillGeo,[0x315347,0x405c48,0x718765][i%3],sin(a)*rad,-15,cos(a)*rad,184,100+rnd()*125,185)}
bake(panorama);panorama.children.forEach(o=>o.castShadow=false)
for(let x=-510;x<600;x+=204)for(let z=-510;z<600;z+=204){
let p=group(scene)
for(let k=0;k<110;k++){
let X=x+196*rnd()-98,Z=z+196*rnd()-98
if(Math.abs(X)<180||Math.abs(Z)<180)continue
let h=5+rnd()*12
cyl(p,0x563e35,X,elevation(X,Z)+h*.28,Z,.34,h*.65,5)
cyl(p,[0x21493c,0x275941,0x5c773b,0x355d38][k%4],X,elevation(X,Z)+h*.66,Z,h*.33,h*.88,6,.04)}
chunk(p,x,z,490)}
}
function road(p,x,z,w,d){
box(p,0x434658,x,-.145,z,w,.06,d)
let vertical=d>w
for(let i=-Math.max(w,d)/2+5;i<Math.max(w,d)/2;i+=10)box(p,0xfff0cc,x+(vertical?0:i),-.098,z+(vertical?i:0),vertical?.161:4,.016,vertical?4:.161)
}
function links(){
for(let j=1;j<=4;j++){
let [name,x,z]=zones[j],theta=[0,0,PI/2,-PI/2,PI][j],h=elevation(x,z)
let p=group(scene);p.rotation.y=theta
let ramp=group(p,0,h*.5,-234)
ramp.rotation.x=Math.atan2(h,96)
let len=Math.hypot(h,96)
road(ramp,0,0,18,len+.35)
for(let d of [-1,1]){
box(ramp,0xb1aba3,d*10.79,-.08,0,3.6,.16,len)
for(let i=-40;i<=40;i+=20){
box(ramp,iron,d*9.5,3.1,i,.16,6.2,.19)
box(ramp,warm,d*9.5,6.12,i,.53,.27,.54)}
}
box(p,teal,0,h+6.85,-282,20,.32,.5)
for(let d of [-1,1])box(p,teal,d*9.68,h+3.46,-282,.23,6.92,.36)
sign(p,name,0,h+5.88,-281.7,10)
chunk(p,x*.54,z*.54,395)}
// Engelnberg: ascending stair flights with stone arches and twin rails.
let stairs=group(scene,186,0,-19)
for(let i=0;i<72;i++){
let x=(i+.5)*4/3,h=(i+1)*.25
box(stairs,i%12===0?0xb5ab96:0x938b80,x,h-.14,0,1.343,.28,10)
for(let d of [-1,1]){box(stairs,0x776b64,x,h+.19,d*5.2,1.345,.8,.58)
if(i%3===0)box(stairs,iron,x,h+.62,d*4.71,.117,1.3,.114)}}
for(let d of [-1,1]){
rod(stairs,teal,[0,1.33,d*4.71],[96,19.33,d*4.71],.087)
for(let k=0;k<8;k++){
let x=6+k*12,y=x*18/96
box(stairs,0x6a6661,x,y+1,d*5.6,12,5,.5)
mesh(stairs,new T.TorusGeometry(2.27,.33,5,14,PI),0xb9aa93,x,y+.34,d*5.24)
}}
box(stairs,iron,-.35,1.53,4.35,.17,3.54,.18)
sign(stairs,'Am Engelnberg',-.48,3.1,4.35,5.25,-PI/2)
chunk(stairs,233,-19,275)}

function quarter(j){
let [name,X,Z]=zones[j],Y=elevation(X,Z)
let p=group(scene,X,Y,Z)
for(let t=-2;t<=2;t++){road(p,t*64,0,15,256);road(p,0,t*64,256,15)}
if(j===1||j===4)road(p,0,j===1?143:-143,15,32)
else road(p,j===2?143:-143,0,32,15)
for(let t=-2;t<2;t++)for(let k=-2;k<2;k++){
let u=t*64+32,v=k*64+32
for(let d of [-1,1]){
box(p,0x948b7c,u,-.113,v+d*22.9,49,.15,3.25)
box(p,0x948b7c,u+d*22.9,-.113,v,3.25,.15,44)
box(p,teal,u+d*23,2.95,v+21,.13,6,.13)
box(p,warm,u+d*23,6,v+21,.35,.44,.35)
}}
for(let x of [-96,-32,32,96])for(let z of [-96,-32,32,96]){
let forest=j===1&&x<0&&z>0
if(forest){
for(let i=0;i<20;i++)tree(p,x+rnd()*40-20,z+rnd()*40-20,7+rnd()*9,false)
if(x===-32&&z===96){box(p,iron,x,1,z+21,.22,2,.22);sign(p,'Mirker Hain',x,2.4,z+21,7)}
continue}
let tall=j===1,hall=j===4&&x===-32&&z===-96
let w=tall?36:hall?41:35,d=tall?19:hall?33:28,h=tall?16+Math.floor(rnd()*5)*4:hall?18:9+Math.floor(rnd()*3)*3
let b=group(p,x,0,z)
box(b,tall?0xc2c0af:hall?0xb58a5d:0xbe9a78,0,h/2,0,w,h,d)
fence(X+x,Z+z,w+.42,d+.42,h+(tall?1:4.7))
let facade=facades[(Math.abs(x*3+z)/32+j+Math.floor(6*rnd()))%facades.length]
for(let i=0;i<4;i++){
let f=group(b);f.rotation.y=i*PI/2
let W=i%2?d:w,D=(i%2?w:d)*.5
let n=Math.max(1,Math.round(W/16)),rows=tall?2:1
for(let u=0;u<n;u++)for(let v=0;v<rows;v++)plane(f,facade,((u+.5)/n-.5)*W,(v+.5)*h/rows,D+.04,W/n,h/rows)
box(f,slate,0,1.53,D+.14,2.25,3.06,.28)
box(f,ivory,0,3.2,D+.35,3.6,.24,1.14)
if(tall&&i%2===0)for(let y=4;y<h;y+=3.8)for(let s of [-1,1]){
box(f,ivory,9*s,y,D+.64,8,.26,1.32);box(f,0x69768b,9*s,y+.5,D+1.23,8,.86,.17)}
if(!tall)for(let u=-1;u<=1;u++){box(f,ivory,u*(W/2-.22),h*.5,D+.16,.39,h,.3)}
}
if(tall){box(b,0x675e5d,0,h,0,w+.72,.52,d+.72);box(b,slate,-7,h+1,0,8,2,7)}
else{
cyl(b,hall?0x376464:0x504956,0,h+2.25,0,1,4.7,4,.65).scale.set(w*.74,4.7,d*.74)
b.children.at(-1).rotation.y=PI/4
for(let s of [-1,1]){
box(b,slate,s*w*.31,h+4.4,1,1.33,4.7,1.55)
for(let u=-2;u<=2;u++){
box(b,0x414653,u*5,h+2,s*(d/2-1.6),2.6,2.78,2.7)
box(b,0xe3cf9d,u*5,h+2,s*(d/2-.2),1.81,1.87,.2)
box(b,teal,u*5,h+2,s*(d/2-.08),1.36,1.43,.1)}
if(hall)for(let t of [-1,1]){
cyl(b,0xb6895f,s*18,11,t*13,4.7,22,10)
cyl(b,0x35615b,s*18,25,t*13,5.1,7,10,.21)
cyl(b,ivory,s*18,29,t*13,.16,4,7)}
}
if(hall)sign(b,'Historische Stadthalle',0,12,-d/2-.56,21,PI)
}
for(let s of [-1,1])for(let k of [-1,1])tree(p,x+s*20,z+k*19,6+rnd()*5,false)}
chunk(p,X,Z,550)}
export function createBay(){hillside();river();links();for(let j=1;j<=4;j++)quarter(j)}
export function updateBay(x,z,t){
for(let a of chunks)a.p.visible=dist({x,z},a)<a.d
for(let {tr,s} of trains){tr.position.x=s*((t*9.7+(s>0?182:290))%392-196);tr.visible=Math.abs(tr.position.x)<182&&Math.hypot(tr.position.x-x,z)<310}
}
