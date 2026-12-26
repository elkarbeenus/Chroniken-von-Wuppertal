// Autos: runde Karosserie aus Querschnitten, alles Feine (Scheiben, Fugen, Lichter, Kennzeichen, Felgen) rechnet der Stoff.
// Ein Wagen = ein Zeichenaufruf. Vorne ist -z, Räder stehen auf y=0.
import {T} from './world.js'
import {grund,L,rauschen,RUHIG} from './licht.js'
const {sin,cos,sqrt}=Math,PI=Math.PI,RZ=1.36,RX=.8,RR=.335
function kurve(l){return z=>{if(z<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(z<=l[i][0]){let a=l[i-1],b=l[i],p=l[i-2]||a,q=l[i+1]||b,h=b[0]-a[0],t=(z-a[0])/h,s=(a[1]-p[1])/((a[0]-p[0])||1),m=(b[1]-a[1])/h,e=(q[1]-b[1])/((q[0]-b[0])||1);let m0=s*m>0?2*s*m/(s+m):0,m1=e*m>0?2*e*m/(e+m):0;if(i===1)m0=m;if(i===l.length-1)m1=m;let t2=t*t,t3=t2*t;return a[1]*(2*t3-3*t2+1)+m0*h*(t3-2*t2+t)+b[1]*(3*t2-2*t3)+m1*h*(t3-t2)}return l.at(-1)[1]}}
// Haube = Gürtellinie, dach, halbe Breite, halbe Dachbreite; A..D = Scheiben: vorn unten/oben, hinten oben/unten
const ARTEN=[
{haube:[[-2.13,.60],[-2.06,.71],[-1.8,.80],[-1.4,.88],[-.98,.95],[0,.98],[1.4,1.01],[1.85,1.0],[2.02,.92],[2.1,.74]],dach:[[-1.0,.95],[-.62,1.18],[-.25,1.39],[.1,1.47],[.8,1.475],[1.4,1.41],[1.72,1.24],[1.95,.98]],breit:[[-2.13,.60],[-2.06,.72],[-1.85,.82],[-1.4,.89],[0,.905],[1.4,.895],[1.85,.85],[2.02,.77],[2.1,.66]],dw:.61,s:[-.97,-.27,1.44,1.93]},
{haube:[[-2.24,.58],[-2.17,.69],[-1.9,.77],[-1.4,.85],[-.86,.93],[0,.955],[1.2,.98],[1.7,1.0],[2.1,.985],[2.21,.90],[2.26,.72]],dach:[[-.9,.93],[-.5,1.15],[-.1,1.34],[.25,1.415],[.75,1.405],[1.15,1.30],[1.5,1.12],[1.76,.99]],breit:[[-2.24,.58],[-2.17,.73],[-1.95,.84],[-1.4,.905],[0,.905],[1.4,.915],[1.95,.86],[2.18,.77],[2.26,.64]],dw:.58,s:[-.86,-.12,1.08,1.70]},
{haube:[[-2.2,.66],[-2.12,.80],[-1.85,.93],[-1.4,.99],[-1.02,1.04],[0,1.07],[1.4,1.10],[1.95,1.09],[2.1,.98],[2.16,.76]],dach:[[-1.06,1.04],[-.72,1.29],[-.36,1.52],[0,1.62],[1.0,1.635],[1.6,1.60],[1.88,1.43],[2.08,1.06]],breit:[[-2.2,.66],[-2.12,.78],[-1.85,.87],[-1.4,.93],[0,.94],[1.4,.935],[1.9,.90],[2.08,.82],[2.16,.70]],dw:.68,s:[-1.03,-.38,1.63,2.05]}]
function karosse(art,fein){let a=ARTEN[art],H=kurve(a.haube),Dk=kurve(a.dach),Bk=kurve(a.breit),za=a.haube[0][0],ze=a.haube.at(-1)[0],d0=a.dach[0][0],d1=a.dach.at(-1)[0]
let o={p:[],n:[],u:[],k:[],i:[]},Z=[]
if(fein){for(let z=za;z<ze;z+=.11)if(Math.abs(Math.abs(z)-RZ)>.46)Z.push(z);for(let s of [-1,1])for(let i=-9;i<=9;i++)Z.push(s*RZ+.415*sin(i/9*PI/2));Z.push(za+.04,ze-.04,ze,...a.s)}else Z=[za,za+.09,za+.42,-RZ,a.s[0],a.s[0]+.35,a.s[1],.3,a.s[2]-.4,a.s[2],a.s[3]-.12,ze-.1,ze]
Z=[...new Set(Z.map(z=>+z.toFixed(3)))].sort((x,y)=>x-y)
let J=fein?[0,1,2,3,4,5,6,7,8,9,10,11]:[0,2,4,6,8,11],spalten=J.length*2-1
let ring=(z,schrumpf=0)=>{let b=Bk(z),h=H(z),d=z>d0&&z<d1?Math.max(h,Dk(z)):h,g=Math.min(1,Math.max(0,(d-h)/.14));g=g*g*(3-2*g);let u=.21+.07*Math.max(0,Math.abs(z)-1.8);if(fein)for(let s of [-1,1]){let q=z-s*RZ;if(Math.abs(q)<.415)u=Math.max(u,RR+sqrt(Math.max(0,.172-q*q))*.98)}
let dw=a.dw*(b/.905),m=(x,y,t)=>x+(y-x)*t,pr=[[b-.07,u],[b-.012,u+.035],[b,m(u+.035,h,.36)],[b+.012,m(u+.035,h,.64)],[b-.004,m(u+.035,h,.86)],[b-.04,h-.004],[m(b*.82,b-.075,g),m(h+.012,h+.02,g)],[m(b*.64,m(b-.075,dw,.52)+.014,g),m(h+.026,m(h,d,.52),g)],[m(b*.46,dw+.012,g),m(h+.036,d-.065,g)],[m(b*.3,dw-.055,g),m(h+.042,d-.016,g)],[m(b*.15,dw*.5,g),m(h+.046,d,g)],[0,m(h+.048,d+.006,g)]]
for(let q=0;q<spalten;q++){let j=J[q<J.length?q:spalten-1-q],s=q<J.length?1:-1,[x,y]=pr[j];if(schrumpf){x*=1-schrumpf*.35;y=y+(.46-y)*schrumpf*.45}o.p.push(x*s,y,z+(schrumpf?Math.sign(z)*.035*schrumpf:0));o.u.push(j,g);o.k.push(0)}}
Z.forEach((z,i)=>{if(!i)ring(z,1);ring(z);if(i===Z.length-1)ring(z,1)})
let zeilen=o.p.length/3/spalten;for(let r=0;r<zeilen-1;r++)for(let q=0;q<spalten-1;q++){let k=r*spalten+q;o.i.push(k,k+1,k+spalten,k+1,k+spalten+1,k+spalten)}
for(let r of [0,zeilen-1]){let m=o.p.length/3,b=r*spalten;o.p.push(0,.46,r?ze+.045:za-.045);o.u.push(2,0);o.k.push(0);for(let q=0;q<spalten;q++){let e=b+(q+1)%spalten;r?o.i.push(b+q,e,m):o.i.push(e,b+q,m)}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setIndex(o.i);g.computeVertexNormals();o.n=[...g.attributes.normal.array]
let teil=(geo,art,x,y,z,sx=1,sy=1,sz=1,uv=null)=>{let p=geo.attributes.position,n=geo.attributes.normal,b=o.p.length/3;for(let i=0;i<p.count;i++){o.p.push(p.getX(i)*sx+x,p.getY(i)*sy+y,p.getZ(i)*sz+z);let v=new T.Vector3(n.getX(i)/sx,n.getY(i)/sy,n.getZ(i)/sz).normalize();o.n.push(v.x,v.y,v.z);uv?o.u.push(...uv(p.getX(i),p.getY(i),p.getZ(i))):o.u.push(3,0);o.k.push(art)}for(let i=0;i<geo.index.count;i++)o.i.push(geo.index.getX(i)+b)}
teil(new T.BoxGeometry(),3,0,.42,0,1.42,.42,(ze-za)*.92)
if(fein){for(let s of [-1,1]){teil(new T.SphereGeometry(1,8,6),0,s*(ARTEN[art].breit[4][1]+.075),H(-.6)+.075,a.s[0]+.36,.10,.065,.055);teil(new T.BoxGeometry(),3,s*(ARTEN[art].breit[4][1]-.01),H(-.6)+.035,a.s[0]+.36,.1,.03,.04)
for(let e of [-1,1]){let r=new T.LatheGeometry([[.2,-.105],[.30,-.108],[RR-.008,-.085],[RR,-.05],[RR,.05],[RR-.008,.085],[.30,.108],[.225,.10]].map(q=>new T.Vector2(...q)),20);r.rotateZ(-PI/2*s);teil(r,1,s*RX,RR,e*RZ);let f=new T.CircleGeometry(.228,20);f.rotateY(s*PI/2);teil(f,2,s*(RX+.088),RR,e*RZ,1,1,1,(x,y,z)=>[z/.228,y/.228])}
teil(new T.CylinderGeometry(.032,.032,.1,8).rotateX(PI/2),4,s*.52,.27,ze-.02)}}
g=new T.BufferGeometry();let A=(k,v,w)=>g.setAttribute(k,new T.Float32BufferAttribute(v,w));A('position',o.p,3);A('normal',o.n,3);A('uv',o.u,2);A('teil',o.k,1);g.setIndex(o.i);g.computeBoundingSphere();return g}
const formen=[]
/** art 0 Kompakt, 1 Sport, 2 Kombi/SUV */
export const autoForm=(art,fein=true)=>(formen[art*2+(fein?0:1)]??=karosse(art,fein))
const FE=ARTEN.map(a=>new T.Vector4(...a.s)),EN=ARTEN.map(a=>new T.Vector4(a.haube[0][0],a.haube.at(-1)[0],a.dw,0)),OHNE=EN[1].clone().setW(1)// das eigene Auto trägt ein Wunschkennzeichen aus fahrspass.js
/** Lackstoff. lage: x Raddrehung, y Lenkwinkel, z Bremse 0..1, w Licht an */
// innen: 1 = Karosserie mit offenen Fenstern und dunklem Innenraum, 2 = nur die Scheiben, durchsichtig (wenn Freunde mitfahren)
export function autoStoff(farbe,art=0,grob=false,innen=0){let m=new T.MeshLambertMaterial(innen===1?{color:farbe,side:T.DoubleSide}:innen?{color:farbe,transparent:true,depthWrite:false}:{color:farbe}),un={lage:{value:new T.Vector4(0,0,0,0)},fe:{value:FE[art]},en:{value:farbe===0xffc21a||farbe?.ohne?OHNE:EN[art]},rn:{value:rauschen()},weh:{value:new T.Vector4(0,0,0,0)}};m.userData.lage=un.lage.value;m.userData.weh=un.weh.value// weh: Schaden vorn, hinten, Schmutz, frei (klauen.js)
m.onBeforeCompile=q=>{grund(q);Object.assign(q.uniforms,un)
q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float teil;uniform vec4 lage,weh;varying vec3 vO,vON;varying vec3 vK;').replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal;vec3 pos=position;if(teil<.5&&weh.x+weh.y>0.){float d=weh.x*smoothstep(.1,-1.9,pos.z)+weh.y*smoothstep(-.1,1.9,pos.z),n=.5+.5*sin(pos.z*5.3+pos.x*3.7)*sin(pos.y*9.1+pos.x*4.3+1.3);pos-=normal*d*n*.17;objectNormal=normalize(normal+d*.5*vec3(sin(pos.z*11.),cos(pos.y*13.+pos.x*7.),sin(pos.x*9.+pos.y*5.)));}vec2 dr=vec2(cos(lage.y),sin(lage.y));bool rad=teil>.5&&teil<2.5;if(rad&&position.z<0.){vec2 c=vec2(sign(position.x)*.8,-1.36),e=pos.xz-c;pos.xz=c+vec2(e.x*dr.x-e.y*dr.y,e.x*dr.y+e.y*dr.x);objectNormal.xz=vec2(objectNormal.x*dr.x-objectNormal.z*dr.y,objectNormal.x*dr.y+objectNormal.z*dr.x);}`)
.replace('#include <begin_vertex>','vec3 transformed=pos;vO=position;vON=normal;vK=vec3(uv,teil);')
q.fragmentShader=q.fragmentShader.replace('void main() {',`uniform vec4 lage,fe,en,weh;uniform sampler2D rn;varying vec3 vO,vON,vK;
float kasten(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float an_(float d,float w){return clamp(.5-d/w,0.,1.);}
void main() {`).replace('#include <color_fragment>',`#include <color_fragment>
vec3 lack=diffuseColor.rgb,glut=vec3(0.),o=vO;float F0=.045,glatt=.97,teil=floor(vK.z+.5),ax=abs(o.x),w=max(length(fwidth(o)),.0012),scheibe=0.;diffuseColor.rgb=lack;
if(teil<.5){float j=vK.x,g=vK.y,seit=smoothstep(.35,.6,abs(vON.x)),jw=fwidth(j)+1e-4;
// Scheiben: Seite, vorn, hinten
float vo=fe.x+.13+(j-6.)*.20,hi=fe.w-.16-(j-6.)*.17;float sg=min(min(o.z-vo,hi-o.z),abs(o.z-.30)-.035);sg=an_(-sg,w)*clamp((j-6.18)/jw+.5,0.,1.)*clamp((7.86-j)/jw+.5,0.,1.);
float rand=en.z+(8.-j)*.055,mg=an_(-min(min(o.z-fe.x-.035,fe.y-.02-o.z),1.),w)*clamp((j-7.9)/jw+.5,0.,1.),hg=an_(-min(o.z-fe.z-.03,fe.w-.05-o.z),w)*clamp((j-7.9)/jw+.5,0.,1.);
scheibe=max(max(sg,max(mg,hg))*step(.35,g),0.);
float fuge=min(min(abs(o.z-fe.x-.10),abs(o.z-.30)),abs(o.z-1.02-.10*smoothstep(.5,.9,o.y)))+step(5.9,j)*9.+step(o.y,.27)*9.;fuge=min(fuge,abs(o.y-.275)+9.*step(1.05,abs(o.z)));fuge=min(fuge,abs(o.z-fe.x+.035)+9.*step(j,5.));
float f=an_(fuge-.004,w)*min(1.,.011/w);lack*=1.-.85*f*(.2+.8*max(seit,step(5.,j)));
float griff=an_(kasten(vec2(o.z-.16,o.y-.80),vec2(.085,.013),.012),w)+an_(kasten(vec2(o.z-.92,o.y-.82),vec2(.085,.013),.012),w);lack=mix(lack,lack*.45+.12,griff*seit*step(j,5.));
lack=mix(lack,vec3(.018),an_(o.y-.255,w));
if(o.z<en.x+.55){float l=kasten(vec2(ax-.62,o.y-.665-.05*(ax-.6)),vec2(.165,.058),.05),k=an_(kasten(vec2(ax,o.y-.44),vec2(.46,.10),.05),w);lack=mix(lack,vec3(.012+.05*step(.5,fract(o.y*26.))),k);F0=mix(F0,.02,k);
float s=an_(l,w)*step(.2,-vON.z);if(s>0.){float ganz=1.-step(.55,weh.x)*step(0.,o.x);float r=length(vec2(ax-.56,o.y-.665)),r2=length(vec2(ax-.70,o.y-.672));vec3 c=mix(vec3(.10),vec3(.75),smoothstep(.055,.03,min(r,r2)));lack=mix(lack,c,s);F0=mix(F0,.18,s);glut+=ganz*s*lage.w*vec3(1.,.93,.80)*(1.2+11.*smoothstep(.050,.015,min(r,r2)));}
lack=mix(lack,vec3(.55),an_(length(vec2(o.x,o.y-.615))-.036,w)*.9);}
if(o.z>en.y-.60){float l=kasten(vec2(ax-.665,o.y-.80),vec2(.125,.075),.03),s=an_(l,w)*step(.12,vON.z+.35*step(.6,ax));float b=an_(abs(o.y-.80)-.018,w);if(s>0.){lack=mix(lack,mix(vec3(.22,.008,.008),vec3(.5,.45,.42),b*.6),s);glut+=s*vec3(1.,.035,.02)*(lage.w*.9+lage.z*5.)*(1.-.5*b);F0=mix(F0,.10,s);}
lack=mix(lack,vec3(.02),an_(o.y-.37,w)*.9);}
float km=max(an_(kasten(vec2(o.x,o.y-(o.z<0.?.42:.60)),vec2(.255,.055),.008),w)*step(.4,abs(vON.z))*step(1.9,abs(o.z)),0.)*(1.-en.w);if(km>0.){vec2 q=vec2(o.x*(o.z<0.?-1.:1.),o.y-(o.z<0.?.42:.60));float z=step(.45,texture2D(rn,floor(vec2(q.x*62.,q.y*75.))/256.+en.xy*.13).r)*step(.32,fract(q.x*15.5))*step(abs(q.y),.032)*step(-.19,q.x);lack=mix(lack,mix(q.x<-.215?vec3(.02,.09,.45):vec3(.72),vec3(.02),z*smoothstep(.02,.004,w)),km);glut*=1.-km;glut+=km*lage.w*.05*step(0.,o.z);F0=mix(F0,.03,km);}
#ifdef GROB
for(int e=0;e<2;e++){float r=length(vec2(o.z-(e==0?-1.36:1.36),o.y-.335)),s=an_(r-.40,w)*step(.3,abs(vON.x))*step(j,4.5);lack=mix(lack,r<.215?vec3(.30):vec3(.015),s);F0=mix(F0,.02,s);}
#endif
diffuseColor.rgb=mix(lack,vec3(.010,.012,.013),scheibe);F0=mix(F0,.07,scheibe);glatt=mix(glatt,1.,scheibe);
#if INNEN==1
if(scheibe>.5)discard;
#elif INNEN==2
if(scheibe<.5)discard;
#endif
// Kratzer und Beulenrost, feiner Straßenschmutz unten
if(weh.x+weh.y>0.){float d=weh.x*smoothstep(.3,-1.9,o.z)+weh.y*smoothstep(-.3,1.9,o.z),r=texture2D(rn,vec2(o.z*.10+o.x*.16,o.y*1.1+o.x*.3)).r,k=smoothstep(.90-.32*d,.94-.26*d,r)*(1.-scheibe)*min(1.,d*3.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.29,.28),vec3(.16,.07,.03),texture2D(rn,o.zy*.37).r),k*.8);F0*=1.-.5*k;float s=scheibe*step(.6,d)*smoothstep(.02,.0,abs(fract((o.x*1.3+o.y*2.1+o.z*.7+texture2D(rn,o.xy*.2).r*.35)*3.)-.5));diffuseColor.rgb+=s*.35;}
float sch=min(1.,smoothstep(.62+weh.z*.75,.22,o.y)*(.35+weh.z*.95))*(.5+texture2D(rn,o.zy*.11).r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.09,.075),sch*(1.-scheibe));F0*=1.-sch*.8;}
else if(teil<1.5){diffuseColor.rgb=vec3(.016)*(.7+.6*texture2D(rn,vec2(atan(o.y-.335,o.z)*2.,o.x*3.)).r);F0=.02;glatt=.45;}
else if(teil<2.5){vec2 q=vK.xy;float a=atan(q.y,q.x)-lage.x*sign(o.x),r=length(q),sp=abs(fract(a*.7957747)-.5)*2.,k=smoothstep(.30+.22*r,.40+.22*r,sp)*smoothstep(.93,.88,r)*smoothstep(.20,.26,r);diffuseColor.rgb=mix(vec3(.34,.35,.36),vec3(.012),k);F0=mix(.42,.02,k);glatt=.82;}
else if(teil<3.5){diffuseColor.rgb=vec3(.012);F0=.015;glatt=.5;gOffen=.3;}
else{diffuseColor.rgb=vec3(.3);F0=.5;glatt=.85;}
#if INNEN==1
if(!gl_FrontFacing){diffuseColor.rgb=vec3(.022,.022,.025);F0=.0;glatt=.2;glut=vec3(0.);}
#elif INNEN==2
if(teil>.5)discard;
#endif
{float n=uLicht.w*(1.-float(INNEN==2))*smoothstep(.45,.85,vON.y)*step(teil,.5)*.85;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9),n);F0*=1.-n;}`)
.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=glut;')
.replace('#include <envmap_fragment>',`{vec3 V=normalize(vViewPosition),R=reflect(-V,normal);float c=max(dot(V,normal),0.),fr=F0+(1.-F0)*pow(1.-c,5.)*glatt*.9;vec3 rW=welt3(R),N=welt3(normal);
vec3 hi=mix(vec3(.35),textureLod(uHimmel,rW,(1.-glatt)*6.).rgb*mix(.34,1.,smoothstep(.04,.30,rW.y+.10*texture2D(rn,vec2(atan(rW.x,rW.z)*.18,.3)).r)),uLicht.x);
#if NUM_DIR_LIGHTS>0
hi+=directLight.color*pow(max(dot(R,directLight.direction),0.),mix(40.,900.,glatt))*mix(.4,7.,glatt);
#endif
hi+=laternen(welt3(-vViewPosition)+cameraPosition,rW)*.35*max(rW.y,0.);
outgoingLight=outgoingLight*(1.-fr)+hi*fr*mix(1.,.35,1.-gOffen);
#if INNEN==2
diffuseColor.a=.22+.7*fr;
#endif
}`)
q.fragmentShader='#define INNEN '+innen+'\n'+q.fragmentShader
if(grob)q.fragmentShader='#define GROB\n'+q.fragmentShader;if(m.userData.steht)q.fragmentShader=q.fragmentShader.replace('#include <dithering_fragment>',RUHIG)}
m.clone=()=>{let n=autoStoff(farbe,art,grob);n.color.copy(m.color);n.userData.weh.copy(m.userData.weh);return n}// eigener Lack fürs Tuning, sonst ginge der Stoff verloren
m.userData.glas=true;m.userData.fenster=()=>[1,2].map(i=>{let n=autoStoff(farbe,art,grob,i);n.color.copy(m.color);n.userData.lage.copy(m.userData.lage);n.userData.weh.copy(m.userData.weh);return n})
m.customProgramCacheKey=()=>'auto'+(grob?1:0)+(m.userData.steht?1:0)+innen;return m}

// ---------- Fahrende Wagen ----------
const vor=new T.Vector3()
/** Netz eines Wagens: dreht Räder, lenkt und bremst sichtbar von selbst, je nach Bewegung. */
export function autoNetz(farbe,art=0){let s=autoStoff(farbe,art),m=new T.Mesh(autoForm(art),s),ax=0,az=0,aw=0,v=0,t=0;m.castShadow=m.receiveShadow=true
m.onBeforeRender=(r,sc,kam)=>{if(!kam.isPerspectiveCamera)return;let l=m.material.userData.lage,e=m.matrixWorld.elements,jetzt=performance.now(),dt=Math.min(.2,(jetzt-t)/1000);if(dt<.001)return;t=jetzt;vor.set(-e[8],-e[9],-e[10]).normalize();let dx=e[12]-ax,dz=e[14]-az,w=dx*vor.x+dz*vor.z,g=Math.atan2(vor.x,-vor.z),dg=Math.atan2(sin(g-aw),cos(g-aw));ax=e[12];az=e[14];aw=g
if(Math.abs(w)<4&&Math.hypot(dx,dz)<5){l.x=(l.x+w/RR)%(PI*2);let n=w/dt;let ab=(Math.abs(v)-Math.abs(n))/dt;v+=(n-v)*.3;l.z+=((ab>2.2||Math.abs(v)<.25?1:0)-l.z)*.25;let k=Math.abs(w)>.004?Math.max(-.55,Math.min(.55,Math.atan(2.72*dg/w))):l.y;l.y+=(k-l.y)*.18}
l.w=L.uLicht.value.y>0?1:0}
return m}

// ---------- Parkende Wagen: Instanzen je Kachel ----------
const FARBEN=[[.52,.53,.55],[.015,.016,.02],[.36,.02,.02],[.02,.06,.22],[.74,.74,.72],[.02,.13,.09],[.20,.21,.23],[.30,.24,.16],[.02,.18,.26]].map(c=>new T.Color(...c)),SELTEN=new T.Color(.30,.012,.09),alle=new Set(),M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),SK=new T.Vector3()
let steht=null
const stehStoff=(art,grob)=>{steht??=[];return steht[art*2+(grob?1:0)]??=(()=>{let s=autoStoff(0xffffff,art,grob);s.userData.steht=true;return s})()}
/** Ein seltener Wagen unter 45 parkenden: tiefes Himbeerrot */
export const parkSelten=u=>u*977%1<.022,parkFarbe=u=>parkSelten(u)?SELTEN:FARBEN[u*211%1*FARBEN.length|0]
/** Geklaut: diese eine Instanz unsichtbar machen */
export function parkWeg(e){if(!e?.m)return;e.m.setMatrixAt(e.i,M.makeScale(0,0,0));e.m.instanceMatrix.needsUpdate=true;e.m=null}
export class Parkplatz{constructor(){this.l=[[],[],[]]}
/** nick, roll = Neigung der Straße */
setze(x,y,z,rot,zufall,nick=0,roll=0){let art=zufall*97%1<.5?0:zufall*97%1<.72?1:2,e=[x,y,z,rot,zufall,nick,roll];e.art=art;this.l[art].push(e);return e}
bauen(par,mx,mz){let o={teile:[],mx,mz,fein:null};this.l.forEach((l,art)=>{if(!l.length)return;let m=new T.InstancedMesh(autoForm(art,false),stehStoff(art,true),l.length);l.forEach((e,i)=>{let [x,y,z,rot,u,ni,ro]=e;e.m=m;e.i=i;m.setMatrixAt(i,M.compose(P.set(x,y+.01,z),Q.setFromEuler(E.set(ni,rot,ro)),SK.set(1,.98+.05*(u*31%1),.97+.07*(u*53%1))));m.setColorAt(i,parkFarbe(u))});m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.city=true;m.userData.art=art;par.add(m);o.teile.push(m)});if(o.teile.length)alle.add(o);return o}}
export function raeumen(o){if(!o)return;alle.delete(o);for(let m of o.teile){m.removeFromParent();m.dispose()}}
export function parkStufe(kam,grob){for(let o of alle){let f=!grob&&Math.hypot(Math.max(0,Math.abs(kam.x-o.mx)-96),Math.max(0,Math.abs(kam.z-o.mz)-96))<45;if(f!==o.fein){o.fein=f;for(let m of o.teile){m.geometry=autoForm(m.userData.art,f);m.material=stehStoff(m.userData.art,!f)}}}}
/** Je Wagenstoff ein winziges Netz, damit alle Fassungen beim Laden übersetzt werden und nicht beim ersten Einsteigen. Stoffe behalten! */
export function autoProben(){let l=[];for(let grob of [false,true]){for(let innen of [0,1,2])l.push(new T.Mesh(autoForm(0,!grob),autoStoff(0xffffff,0,grob,innen)));l.push(new T.InstancedMesh(autoForm(0,!grob),stehStoff(0,grob),1))}
for(let m of l){m.scale.setScalar(.001);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(m.isInstancedMesh){m.setMatrixAt(0,M.identity());m.setColorAt(0,FARBEN[0])}}return l}
