// Stoffe und Bild: hochaufgelöste Oberflächen für Stadt und Boden sowie die Nachbearbeitung. Alles wird beim Start gerechnet, keine fremden Bilder.
// Bauteile (Fenster, Läden, Räume) malt ein Canvas, Mauerwerk und Böden rechnet die Grafikkarte einmalig in Textur-Arrays.
import {T,renderer} from './world.js'
export const naesse={value:0},uhr={value:0}// Regen 0..1 und laufende Zeit, setzt bild().render
const PI=Math.PI,TAU=PI*2,atem=()=>new Promise(r=>setTimeout(r))
let saat=4711
const z=()=>((saat=Math.imul(saat,1664525)+1013904223>>>0)/4294967296),aus=a=>a[z()*a.length|0]

// ---------- Rechnen auf der Grafikkarte ----------
const flaeche=new T.BufferGeometry();flaeche.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));flaeche.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2))
const buehne=new T.Scene(),auge=new T.OrthographicCamera(-1,1,1,-1,0,1),tafel=new T.Mesh(flaeche);tafel.frustumCulled=false;buehne.add(tafel);buehne.matrixWorldAutoUpdate=false
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const pass=(fragmentShader,uniforms,mehr={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'precision highp sampler2D;varying vec2 v;\n'+fragmentShader,uniforms,depthTest:false,depthWrite:false,toneMapped:false,...mehr})
function male(m,ziel,ebene=0){tafel.material=m;renderer.setRenderTarget(ziel,ebene);renderer.render(buehne,auge)}
function stapel(n,lagen,farbe){
let r=new T.WebGLArrayRenderTarget(n,n,lagen,{depthBuffer:false}),t=r.texture;t.colorSpace=farbe?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=false;t.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());return r}
function stufen(r){let gl=renderer.getContext(),t=renderer.properties.get(r.texture).__webglTexture;renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);renderer.state.unbindTexture()}
let rausch
function rauschen(){if(rausch)return rausch;let d=new Uint8Array(256*256*4);for(let i=0;i<d.length;i++)d[i]=z()*256;rausch=new T.DataTexture(d,256,256);rausch.wrapS=rausch.wrapT=T.RepeatWrapping;rausch.magFilter=T.LinearFilter;rausch.minFilter=T.LinearMipmapLinearFilter;rausch.generateMipmaps=true;rausch.needsUpdate=true;return rausch}

// ---------- Mauerwerk, Dächer, Böden als Höhen- und Farbfunktionen (kachelbar) ----------
const NOISE=`
float H(vec2 p,float s){uvec2 q=uvec2(ivec2(floor(p+.5))+4096);uint n=q.x*1597334673u^q.y*3812015801u^uint(s*131.+7.)*2654435769u;n=(n^(n>>15))*2246822519u;n=(n^(n>>13))*3266489917u;n^=n>>16;return float(n&0xffffffu)/16777215.;}
float N(vec2 x,vec2 per,float s){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(H(a,s),H(vec2(b.x,a.y),s),f.x),mix(H(vec2(a.x,b.y),s),H(b,s),f.x),f.y);}
float FB(vec2 u,float f,float s){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*N(u*f,vec2(f),s+float(i));f*=2.;a*=.5;}return r/.97;}
vec4 Z(vec2 u,float n,float s,float jit){vec2 p=u*n,i=floor(p);float a=9.,b=9.;vec2 id=vec2(0.),dd=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y),m=mod(c,n),o=.5+jit*(vec2(H(m,s),H(m,s+1.))-.5)-(p-c);float d=dot(o,o);if(d<a){b=a;a=d;id=m;dd=o;}else b=min(b,d);}a=sqrt(a);b=sqrt(b);return vec4(a,b-a,H(id,s+2.),atan(dd.y,dd.x));}
float strich(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
`
const STOFF=NOISE+`
void stoff(int l,vec2 u,out vec3 c,out float h,out float s){
c=vec3(.5);h=0.;s=.03;float g=FB(u,3.,3.),k=FB(u,48.,9.);
if(l==0){c=vec3(.5)*(.84+.2*g+.14*k);h=.16*k+.5*g;
vec4 q=Z(u+.05*vec2(FB(u,6.,21.),FB(u,6.,31.)),3.,5.,.9);float w=smoothstep(.45,.62,FB(u,2.,41.)),r=smoothstep(.016,.002,q.y)*w;c*=1.-.5*r;h-=.35*r;
float ab=smoothstep(.73,.75,FB(u,5.,61.));c=mix(c,vec3(.36,.31,.26)*(.8+.4*k),ab*.75);h-=.5*ab;}
else if(l==1){float r=floor(u.y*40.),n=mod(r,2.)<.5?12.:24.,x=u.x*n+(mod(r,4.)<1.5?0.:.5)+(n>20.?.5:0.);vec2 id=vec2(mod(floor(x),n),r),f=vec2(fract(x),fract(u.y*40.));float w=300./n,d=min(min(f.x,1.-f.x)*w,min(f.y,1.-f.y)*7.5)+.5*(FB(u,40.,3.)-.5);
float a=smoothstep(.3,.75,d),q=H(id,4.),q2=H(id,5.);vec3 b=mix(vec3(.30,.082,.045),vec3(.46,.17,.10),q);b=mix(b,vec3(.17,.06,.05),step(.86,q2)*.75);b=mix(b,vec3(.52,.27,.17),step(q2,.08)*.6);b*=.72+.55*k;
c=mix(vec3(.42,.37,.31)*(.75+.5*k),b,a);h=a*(.75+.25*q)+.25*k*a-.1*(1.-a);s=.04;}
else if(l==2){float Y=u.y*24.,q=floor(Y)+1.,o=mod(q,2.)*.5,x=u.x*14.+o,fx=fract(x),t=.55*sqrt(max(0.,1.-pow(abs(2.*fx-1.),2.6))),e=Y-(q-t);vec2 id;float y;if(e>0.){id=vec2(mod(floor(x),14.),mod(q,24.));y=e;}else{o=.5-o;x=u.x*14.+o;fx=fract(x);t=.55*sqrt(max(0.,1.-pow(abs(2.*fx-1.),2.6)));id=vec2(mod(floor(x),14.),mod(q-1.,24.));y=Y-(q-1.-t);}
float a=H(id,7.),b=H(id,8.);c=mix(vec3(.055,.065,.085),vec3(.115,.125,.15),a)*(.72+.6*FB(u*vec2(1.,1.),24.,11.));c=mix(c,vec3(.10,.095,.115),step(.8,b));float kante=e>0.?1.:smoothstep(0.,.16,-e);c*=.35+.65*kante;c*=1.+.5*smoothstep(.09,.0,y);
h=1.3*(1.-y*.62)+.18*k+(a-.5)*.5;s=.2+.12*b;}
else if(l==3){float r=N(u*150.,vec2(150.),2.),r2=N(u*75.,vec2(75.),3.);float f=FB(vec2(u.x,u.y*.25),16.,13.);c=vec3(.5)*(.80+.16*r+.12*g+.14*f);h=.4*r+.3*r2;}
else if(l==4){vec2 q=u*vec2(2.,4.),f=fract(q);float d=min(min(f.x,1.-f.x)*150.,min(f.y,1.-f.y)*75.),a=smoothstep(.5,.9,d);c=mix(vec3(.03),vec3(.42,.45,.47)*(.93+.1*H(mod(floor(q),vec2(2.,4.)),3.)+.05*g),a);h=a*1.2+.6*g;s=.36*a;}
else if(l==5){vec2 q=u*2.,f=fract(q);float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*150.,a=smoothstep(.4,1.1,d);vec2 o=abs(f-.5)-.3;float loch=smoothstep(2.4,1.7,length(o)*150.);float br=H(vec2(floor(u.x*24.),1.),5.);vec4 bl=Z(u,40.,7.,1.);float p=smoothstep(.16,.08,bl.x)*step(.72,bl.z);
c=vec3(.5,.49,.46)*(.8+.2*g+.1*k+.06*br)*(1.-.45*loch)*(1.-.35*p)*mix(.45,1.,a);h=a*.8-1.5*loch-.35*p+.15*br+.1*k;}
else if(l==6){float f=fract(u.x*16.),r=smoothstep(.08,.2,f)*smoothstep(.72,.6,f);float dr=FB(vec2(u.x*4.,u.y*.5),8.,3.);c=vec3(.5,.48,.45)*(.85+.12*r+.12*dr);float ro=smoothstep(.68,.8,FB(u,6.,17.));c=mix(c,vec3(.25,.12,.06),ro*.35);h=r*3.;s=.16;}
else if(l==7){float r=floor(u.y*10.),n=5.+floor(H(vec2(r,0.),3.)*3.),x=u.x*n+H(vec2(r,1.),4.);vec2 id=vec2(mod(floor(x),n),r),f=vec2(fract(x),fract(u.y*10.));float d=min(min(f.x,1.-f.x)*300./n,min(f.y,1.-f.y)*30.)+1.4*(FB(u,20.,5.)-.5),a=smoothstep(.4,1.4,d),q=H(id,6.);vec3 b=mix(vec3(.33,.27,.19),vec3(.52,.44,.32),q);b=mix(b,vec3(.27,.25,.23),step(.8,H(id,8.))*.7);b*=.66+.45*k+.25*g;b=mix(b,vec3(.2,.2,.16),smoothstep(.6,.75,FB(u,7.,71.))*.4);c=mix(vec3(.44,.40,.33)*(.7+.4*k),b,a);h=a*(1.4+.8*smoothstep(0.,6.,d))+1.1*FB(u,24.,9.);}
else if(l==8){vec2 q=vec2(u.x*10.,u.y*8.),id=vec2(mod(floor(q.x),10.),mod(floor(q.y),8.)),f=fract(q);float a=H(id,3.),b=H(id,4.),p=.5+.5*cos((f.x-.34)*TAU_),w=pow(p,1.6);c=vec3(.5)*(.74+.34*a)*(.78+.36*k);c=mix(c,vec3(.3,.29,.27),step(.9,b)*.5);c*=mix(.38,1.,smoothstep(.0,.11,1.-f.y))*(.72+.28*w);c*=mix(.55,1.,smoothstep(.0,.05,f.x)*smoothstep(1.,.95,f.x));
float moos=smoothstep(.56,.74,FB(u,6.,23.))*(.4+.6*k);c=mix(c,vec3(.20,.24,.12),moos*.5);h=2.6*w+2.4*(1.-f.y)+(a-.5)*.6+.2*k+moos*.4;s=.07;}
else if(l==9){float f=fract(u.x*4.),n=smoothstep(.0,.012,f)*smoothstep(1.,.985,f);vec4 q=Z(u,110.,3.,.9);float ki=smoothstep(.42,.5,FB(u,2.,5.));vec3 b=vec3(.40)*(.8+.3*k+.15*g)*mix(.6,1.,n),y=vec3(.52,.5,.47)*(.55+.7*q.z)*smoothstep(0.,.25,q.y);c=mix(b,y,ki);h=mix(.3*k+.5*(1.-n),.9*(1.-q.x),ki);float nass=smoothstep(.63,.7,FB(u,3.,77.))*(1.-ki);c*=1.-.35*nass;s=.05+.5*nass;}
else if(l==10||l==16){vec4 q=Z(u,l==16?130.:120.,3.,.95),p=Z(u,54.,9.,1.);float kr=smoothstep(.5,.25,q.x);vec3 st=mix(vec3(.34,.33,.33),vec3(.62,.6,.57),pow(q.z,2.));c=mix(vec3(.30,.30,.31),st,kr*.75)*(.85+.25*k+.12*g);c=mix(c,vec3(.68,.65,.6),step(.93,p.z)*smoothstep(.3,.2,p.x)*.7);h=.32*kr*(.4+q.z)+.25*k-.45*step(.88,p.z)*smoothstep(.45,.2,p.x);s=.05;}
else if(l==17){float r=floor(u.y*10.),x=u.x*10.+mod(r,2.)*.5;vec2 id=vec2(mod(floor(x),10.),r),f=vec2(fract(x),fract(u.y*10.));float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*40.+.5*(FB(u,30.,4.)-.5),a=smoothstep(.35,.95,d),q=H(id,3.);vec4 t=Z(u,210.,5.,1.),kg=Z(u,17.,8.,1.);c=vec3(.5,.49,.47)*(.8+.22*q+.12*g)*(.82+.3*t.z);c*=1.-.3*step(.8,kg.z)*smoothstep(.17,.13,kg.x);float moos=smoothstep(.5,.7,FB(u,5.,33.));c=mix(mix(vec3(.17,.16,.14),vec3(.13,.17,.07),moos),c,a);h=a*(.9+.35*q)+.12*t.z;s=.05;}
else if(l==18){vec4 q=Z(u,38.,3.,.42);float a=smoothstep(.05,.24,q.y);c=mix(vec3(.15,.145,.12),mix(vec3(.31,.31,.33),vec3(.56,.54,.5),q.z)*(.75+.45*k),a);h=a*1.1+1.2*smoothstep(.05,.7,q.y)+.25*k;s=.12*a;}
else if(l==19){float b=0.,hh=0.;vec3 col=vec3(.10,.125,.045)*(.6+.7*k);for(int i=0;i<6;i++){float n=44.+float(i)*7.,fi=float(i);vec2 p=u*n,e=floor(p);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 m=e+vec2(x,y),w=mod(m,n);float a=H(w,fi*4.+1.)*6.283,le=.45+.5*H(w,fi*4.+2.),q=H(w,fi*4.+3.);vec2 o=m+vec2(H(w,fi*4.+4.),q),r=vec2(cos(a),sin(a))*le;float t=clamp(dot(p-o,r)/dot(r,r),0.,1.),d=length(p-o-r*t),br=.085*(1.-t*.8);float j=smoothstep(br,br*.4,d);if(j>0.){vec3 g1=mix(vec3(.12,.20,.05),vec3(.33,.42,.13),q*.6+t*.4);g1=mix(g1,vec3(.45,.40,.2),step(.9,H(w,fi+50.)));col=mix(col,g1*(.55+.1*fi),j);hh=max(hh,j*(fi*.25+t*1.6));}}}
float erd=smoothstep(.60,.76,FB(u,4.,91.)+.12*(k-.5));col=mix(col,vec3(.20,.15,.09)*(.6+.8*k),erd*.8);c=col*(.8+.4*g);h=hh*(1.-erd)+k*.6;s=.02;}
else if(l==20){c=vec3(.13,.10,.055)*(.5+k);h=k*.8;for(int i=0;i<4;i++){float n=44.+float(i)*9.,fi=float(i);vec2 p=u*n,e=floor(p);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 m=e+vec2(x,y),w=mod(m,n);float a=H(w,fi*5.+1.)*6.283,q=H(w,fi*5.+2.);vec2 o=p-m-vec2(H(w,fi*5.+3.),H(w,fi*5.+4.));o=mat2(cos(a),-sin(a),sin(a),cos(a))*o;float d=length(o*vec2(1.,2.1+q)),j=smoothstep(.44,.38,d);if(j>0.){vec3 b=q<.35?vec3(.30,.16,.05):q<.6?vec3(.38,.25,.08):q<.85?vec3(.21,.13,.06):vec3(.24,.27,.08);b*=.65+.5*H(w,fi+60.);b*=1.-.35*smoothstep(.05,.0,abs(o.y));c=mix(c,b,j);h=mix(h,.9+fi*.35+o.y*1.1,j);}}}
for(int i=0;i<14;i++){vec2 a=vec2(H(vec2(i,1),80.),H(vec2(i,2),80.)),r=.09*vec2(cos(float(i)*2.4),sin(float(i)*2.4));vec2 q=fract(u-a+.5)-.5;float d=strich(q,-r,r+.02*vec2(k)),j=smoothstep(.0028,.0015,d);c=mix(c,vec3(.12,.08,.05)*(.7+.7*k),j);h=mix(h,2.6,j);}
float moos=smoothstep(.55,.7,FB(u,4.,19.));c=mix(c,vec3(.12,.18,.05)*(.5+k),moos*.6);}
else if(l==21){vec4 q=Z(u,46.,3.,1.),p=Z(u,120.,5.,1.);vec3 e=vec3(.30,.24,.16)*(.6+.8*k);float a=smoothstep(.03,.14,p.y)*step(.3,p.z),b=smoothstep(.10,.3,q.y)*step(.88,q.z);c=mix(e,vec3(.48,.43,.35)*(.5+.7*p.z),a*.8);c=mix(c,vec3(.56,.53,.48)*(.55+.6*q.z),b);h=.5*k+a*.4+b*(1.2-q.x);}
else if(l==22){// Straßen-Flickwerk, 16 m: Farbe = Ton, g = Risse
vec2 q=u*4.;float t=1.;for(int i=0;i<7;i++){vec2 a=vec2(H(vec2(i,3),11.),H(vec2(i,4),11.)),b=vec2(.03+.09*H(vec2(i,5),11.),.02+.05*H(vec2(i,6),11.));vec2 o=abs(fract(u-a+.5)-.5)-b;float d=max(o.x,o.y),j=smoothstep(.0006,-.0006,d),f=smoothstep(.0016,.0006,abs(d));t=mix(t,.72+.4*H(vec2(i,7),11.),j);t*=1.-.45*f;}
vec4 r=Z(u+.02*vec2(FB(u,12.,3.),FB(u,12.,7.))+.004*vec2(FB(u,60.,5.),FB(u,60.,6.)),7.,13.,1.);float ri=smoothstep(.007,.001,r.y)*smoothstep(.42,.58,FB(u,3.,29.)),te=smoothstep(.03,.02,r.y)*step(.8,r.z);c=vec3(clamp(t*.5*(.9+.25*g),0.,1.)*(1.-.42*ri)*(1.-.28*te));h=-1.4*ri+.4*te+(t-1.)*.8;}
else if(l==23){h=0.;for(int i=0;i<9;i++){float a=float(i)*2.399,f=floor(2.+float(i)*1.7);vec2 r=floor(vec2(cos(a),sin(a))*f+.5);h+=sin(dot(u,r)*6.28318+float(i)*1.7+3.*g)/(1.+float(i)*.35);}h=h*1.6+2.*g+.5*k;c=vec3(.5);s=.9;}
}
`.replace('TAU_','6.28318')
const backen=art=>pass(STOFF+`uniform int l;uniform float n,cm,kraft;void main(){vec3 c;float h,s;stoff(l,v,c,h,s);${art==='f'?'gl_FragColor=vec4(clamp(c,0.,1.),1.);':`
vec3 d;float hx,hy,q,e=1./n;stoff(l,v+vec2(e,0.),d,hx,q);stoff(l,v+vec2(0.,e),d,hy,q);vec3 m=normalize(vec3(vec2(h-hx,h-hy)/(cm/n)*kraft,1.));gl_FragColor=vec4(m.xy*.5+.5,clamp(h*.25+.5,0.,1.),s);`}}`,{l:{value:0},n:{value:1},cm:{value:300},kraft:{value:.6}})
let bf,bn
function schichten(n,liste){// [Nummer, Kantenlänge in cm, Reliefstärke]
bf??=backen('f');bn??=backen('n');let F=stapel(n,liste.length,true),D=stapel(n,liste.length,false)
liste.forEach(([l,cm,kraft],i)=>{for(let [m,r] of [[bf,F],[bn,D]]){m.uniforms.l.value=l;m.uniforms.n.value=n;m.uniforms.cm.value=cm;m.uniforms.kraft.value=kraft;male(m,r,i)}})
stufen(F);stufen(D);return {F:F.texture,D:D.texture}}

// ---------- Maler: Farbe und Tiefe gleichzeitig. a = Farbe mit Deckung, h = rot Höhe (128 = Wand, 5 je cm), grün Leuchten (1 = offener Raum), blau Spiegelung ----------
function maler(n){
let A=document.createElement('canvas'),B=document.createElement('canvas');A.width=A.height=B.width=B.height=n;let a=A.getContext('2d'),h=B.getContext('2d')
let stil=(col,cm,g,s)=>{a.fillStyle=a.strokeStyle=col;h.fillStyle=h.strokeStyle=`rgb(${Math.max(0,Math.min(255,128+cm*5|0))},${g*255|0},${s*255|0})`}
let M={A,B,a,h,
neu(){for(let c of [a,h]){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1}a.clearRect(0,0,n,n);h.fillStyle='rgb(128,0,0)';h.fillRect(0,0,n,n);for(let c of [a,h])c.scale(n/512,n/512)},
beide(f){f(a);f(h)},
R(x,y,w,H,col,cm=0,g=0,s=0){stil(col,cm,g,s);a.fillRect(x,y,w,H);h.fillRect(x,y,w,H)},
F(f,col,cm=0,g=0,s=0){stil(col,cm,g,s);for(let c of [a,h]){c.beginPath();f(c);c.fill()}},
S(f,col,lw,cm=0,g=0,s=0){stil(col,cm,g,s);for(let c of [a,h]){c.lineWidth=lw;c.beginPath();f(c);c.stroke()}},
V(x,y,w,H,oben,unten){let q=a.createLinearGradient(0,y,0,y+H);q.addColorStop(0,oben);q.addColorStop(1,unten);a.fillStyle=q;a.fillRect(x,y,w,H)},
text(t,x,y,font,col,cm=1,g=0,s=0,max){stil(col,cm,g,s);for(let c of [a,h]){c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,max)}},
in(x,y,sx,sy,f){for(let c of [a,h]){c.save();c.translate(x,y);c.scale(sx,sy)}f();for(let c of [a,h])c.restore()},
schnitt(x,y,w,H,f){for(let c of [a,h]){c.save();c.beginPath();c.rect(x,y,w,H);c.clip()}f();for(let c of [a,h])c.restore()}}
return M}
const kreis=(x,y,r)=>c=>{c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)},eck=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
const stoffe=['#cfc4b2','#e4dccb','#b8a58c','#8f5a4a','#6f7f86','#a98d5c','#d8cfc6','#7a8a6a','#9c6f78']
function falten(M,x,y,w,h,col,t,g=.5){M.R(x,y,w,h,col,t,g,.75);let n=Math.max(3,w/2.6|0),a=M.a;for(let i=0;i<n;i++){let b=w/n;a.fillStyle='rgba(20,12,8,.28)';a.fillRect(x+i*b,y,b*.35,h);a.fillStyle='rgba(255,250,240,.22)';a.fillRect(x+i*b+b*.55,y,b*.25,h)}}
function pflanze(M,x,y,g,t){M.R(x-g*.5,y-g*.8,g,g*.8,aus(['#a4583a','#d9d2c4','#49545c','#8b6a3e']),t,.12,.6);for(let i=0;i<13;i++){let w=-PI/2+(z()-.5)*2.4,l=g*(1+z()*1.3),X=x+Math.cos(w)*l,Y=y-g*.8+Math.sin(w)*l;M.F(c=>{c.moveTo(x,y-g*.7);c.quadraticCurveTo((x+X)/2-l*.18,(y+Y)/2-g*.8,X,Y);c.quadraticCurveTo((x+X)/2+l*.18,(y+Y)/2-g*.1,x,y-g*.7)},aus(['#3d5c2e','#54783a','#6b8c44','#2f4d2c']),t,.1,.6)}}
function glas(M,x,y,w,h,t,vor=1){// Scheibe mit Leben dahinter
M.R(x,y,w,h,'#0a0c10',t,1,1);let k=z()
M.schnitt(x,y,w,h,()=>{
if(vor){if(k<.2)falten(M,x,y,w,h,aus(['#d9d4c8','#e6e1d5','#cfd2cf']),t,.55)
else if(k<.52){let b=w*(.17+z()*.12),c=aus(stoffe);falten(M,x,y,b,h,c,t);falten(M,x+w-b,y,b,h,c,t);if(z()<.5)falten(M,x,y,w,h*.14,c,t)}
else if(k<.64){let q=h*(.25+z()*.4);M.R(x,y,w,q,aus(['#d8ccb0','#c9c5bb','#b9a68a','#8d9aa0']),t,.55,.7);M.R(x,y+q-1.4,w,1.4,'#6b6154',t,.2,.5)}
else if(k<.74)for(let q=0,H=h*(.4+z()*.6);q<H;q+=2.6)M.R(x,y+q,w,1.7,'#c9c8c2',t,.45,.6)
if(z()<.36)pflanze(M,x+w*(.2+z()*.6),y+h,Math.min(w,h)*.13,t)
if(z()<.12){let X=x+w*(.3+z()*.4),Y=y+h;M.F(c=>{c.ellipse(X,Y-4.6,3.3,5,0,0,TAU);c.moveTo(X+2.4,Y-10);c.arc(X,Y-10,2.5,0,TAU);c.moveTo(X-2.4,Y-11);c.lineTo(X-1.6,Y-14.4);c.lineTo(X-.4,Y-12);c.moveTo(X+2.4,Y-11);c.lineTo(X+1.6,Y-14.4);c.lineTo(X+.4,Y-12)},'#17151a',t,.05,.6)}}
M.V(x,y,w,Math.min(12,h*.2),'rgba(0,0,0,.55)','rgba(0,0,0,0)')})}
function fenster(M,x,y,w,h,o={}){
let t=o.tief??-12,r=o.rahmen??'#ece7dc',b=o.b??2.6,leiste=(X,Y,W,H)=>{M.R(X,Y,W,H,r,t+5,0,.12);M.a.fillStyle='rgba(255,255,255,.35)';M.a.fillRect(X,Y,Math.min(W,.7),H);M.a.fillStyle='rgba(30,20,10,.3)';W<H?M.a.fillRect(X+W-.6,Y,.6,H):M.a.fillRect(X,Y+H-.6,W,.6)}
M.R(x-b-1,y-b-1,w+b*2+2,h+b*2+2,'#463f36',t+2);glas(M,x,y,w,h,t,o.vor??1)
leiste(x-b,y-b,b,h+b*2);leiste(x+w,y-b,b,h+b*2);leiste(x,y-b,w,b);leiste(x,y+h,w,b)
if(o.teil==='T'){leiste(x,y+h*.28,w,b*1.1);leiste(x+w/2-b*.65,y+h*.28,b*1.3,h*.72);if(z()<.5)leiste(x+w/2-b*.4,y,b*.8,h*.28)}
else if(o.teil==='spross'){leiste(x+w/2-b*.6,y,b*1.2,h);for(let k of [1/3,2/3])leiste(x,y+h*k,w,b*.5)}
else if(o.teil==='zwei')leiste(x+w*(o.wo??.5)-b*.6,y,b*1.2,h)
if(o.griff!==0&&o.teil){let X=x+w*(o.teil==='zwei'?o.wo??.5:.5);M.R(X-.5,y+h*.58,1,4.6,'#a5a19a',t+7,0,.4)}}
const bank=(M,x,y,w,col='#cfc6b6',cm=7)=>{M.R(x,y,w,4.2,col,cm);M.a.fillStyle='rgba(255,255,255,.35)';M.a.fillRect(x,y,w,.8);M.a.fillStyle='rgba(0,0,0,.28)';M.a.fillRect(x,y+3.3,w,.9)}
function blumen(M,x,y,w){M.R(x,y,w,6.5,aus(['#7a3f2c','#5b6b52','#8a8378']),13);for(let i=0;i<w*2.2;i++){let X=x+z()*w,Y=y+1-z()*6;M.F(kreis(X,Y,.8+z()*1.4),z()<.45?aus(['#c23a3f','#e07a9a','#e8c24a','#f0e6ea']):aus(['#3e6230','#557c3b']),14)}}
const FASSADEN=[
(M,x,y,i,j)=>{// Gründerzeit
if(j===2)for(let k=0;k<9;k++){M.R(x,y+8+k*16,128,1.5,'rgba(60,45,30,.5)',-3);M.a.fillStyle='rgba(255,250,235,.25)';M.a.fillRect(x,y+9.5+k*16,128,.8)}
M.R(x,y+153,128,13,'#d9cdb6',5);M.R(x,y+153,128,3.4,'#eee4cf',12);M.R(x,y+163.5,128,2.5,'#c8ba9f',7);for(let k=0;k<16;k++)M.R(x+k*8+1.5,y+157.4,4.6,4,'#e8dcc4',9)
M.R(x+25,y+24,78,120,'#e9decb',4);M.R(x+28.5,y+27,71,114,'#ddd0b9',2.5);fenster(M,x+36,y+38,56,95,{teil:'T',tief:-13,rahmen:i===3?'#5d4a38':'#ece7dc'})
if(j===0){M.F(c=>{c.moveTo(x+19,y+29);c.quadraticCurveTo(x+64,y-8,x+109,y+29);c.closePath()},'#eee4d0',11);M.F(c=>{c.moveTo(x+29,y+26);c.quadraticCurveTo(x+64,y+1,x+99,y+26);c.closePath()},'#d2c4a9',5)}
else if(j===1){M.F(eck(x+18,y+29,x+64,y+7,x+110,y+29),'#eee4d0',11);M.F(eck(x+34,y+26.5,x+64,y+12.5,x+94,y+26.5),'#d2c4a9',5);M.F(kreis(x+64,y+21,3.6),'#efe5d1',10)}
else{M.R(x+22,y+17,84,9,'#e6dac4',7);M.F(eck(x+57,y+13,x+71,y+13,x+68,y+31,x+60,y+31),'#f0e6d3',12)}
M.R(x+18,y+27.5,92,4,'#f1e8d6',14);for(let s of [24,96])M.F(c=>{c.moveTo(x+s,y+31);c.lineTo(x+s+8,y+31);c.quadraticCurveTo(x+s+7,y+40,x+s+2,y+44);c.lineTo(x+s,y+44)},'#e2d5bd',9)
bank(M,x+22,y+138,84,'#e7dcc7',11);for(let s of [28,92])M.R(x+s,y+142,8,8,'#dccfb7',7);if(z()<.25)blumen(M,x+36,y+131,56)},
(M,x,y,i,j)=>{// Ziegel mit Sandstein
M.R(x,y+158,128,8.6,'#cdb893',5);M.R(x,y+158,128,2,'#e0cda9',8)
for(let k=0;k<7;k++)for(let s of [0,1]){let b=k%2?8:12;M.R(s?x+97:x+31-b,y+36+k*14.6,b,14,'#cfb98f',3.5);M.a.fillStyle='rgba(60,40,20,.4)';M.a.fillRect(s?x+97:x+31-b,y+49.7+k*14.6,b,.9)}
M.F(c=>{c.moveTo(x+22,y+37);c.quadraticCurveTo(x+64,y+12,x+106,y+37);c.lineTo(x+97,y+41);c.quadraticCurveTo(x+64,y+27,x+31,y+41);c.closePath()},'#d2bc93',5);for(let k=-4;k<=4;k++)M.S(c=>{c.moveTo(x+64+k*9.4,y+27+k*k*.62);c.lineTo(x+64+k*8,y+34+k*k*.5)},'rgba(70,45,25,.55)',.9,2)
M.F(eck(x+57,y+16,x+71,y+16,x+68.5,y+37,x+59.5,y+37),'#e3d0a8',9);fenster(M,x+35,y+41,58,93,{teil:'T',tief:-14,rahmen:['#e9e2d2','#4f3527','#e9e2d2','#3d5147'][i]});bank(M,x+24,y+138,80,'#d6c199',10);if(z()<.35)blumen(M,x+37,y+130.5,54)
if(i===3)M.R(x+122,y,3.4,170.67,'#6b6f6c',9,0,.2)},
(M,x,y,i,j)=>{// Schiefer, weiße Fenster, grüne Läden
for(let s of [9,97]){M.R(x+s,y+37,22,98,'#2f5743',5);M.R(x+s+2.5,y+40,17,92,'#27493a',3);for(let k=0;k<20;k++){M.R(x+s+3,y+41+k*4.5,16,2.9,'#3d6c54',5.2);M.a.fillStyle='rgba(0,0,0,.35)';M.a.fillRect(x+s+3,y+43.3+k*4.5,16,1)}M.R(x+s+2,y+83,18,3.4,'#33604a',5.6);for(let k of [48,120])M.R(x+s+(s<50?17:0),y+k,6,2.4,'#1b1f1e',7,0,.2)}
M.R(x+31,y+32,66,107,'#f2eee3',5);M.R(x+29,y+30,70,5,'#fbf8ef',8);fenster(M,x+39,y+41,50,90,{teil:'spross',tief:-7,rahmen:'#fbf8f0'});bank(M,x+29,y+135,70,'#f6f2e7',10);if(z()<.4)blumen(M,x+36,y+128,56);if(j===2)M.R(x,y+163,128,4,'#e9e4d7',5)},
(M,x,y,i,j)=>{// Nachkrieg
M.R(x,y+165,128,1.6,'rgba(50,45,40,.35)',-1)
if(i%2){M.R(x+4,y+14,120,152,'#8f8778',-24);M.V(x+4,y+14,120,60,'rgba(0,0,0,.62)','rgba(0,0,0,.12)');M.R(x+4,y+10,120,6,'#d8d1c3',6)
fenster(M,x+12,y+34,62,120,{teil:'zwei',wo:.42,tief:-25,rahmen:'#e9e6dd'});fenster(M,x+84,y+34,32,70,{tief:-25,rahmen:'#e9e6dd'});M.R(x+100,y+18,5,3,'#f6e6bd',-20,.6)
if(z()<.6)pflanze(M,x+18+z()*20,y+122,12,2);if(z()<.5){M.R(x+88,y+100,24,3,'#d9d4c8',-8);M.F(c=>c.ellipse(x+100,y+96,13,3,0,0,TAU),'#eceae4',-6)}
let c=['#7f929b','#b08a55','#7d9479'][j];M.R(x+1,y+116,126,42,c,20);for(let k=0;k<9;k++){M.R(x+1+k*14,y+118,1,38,'rgba(0,0,0,.35)',18);M.a.fillStyle='rgba(255,255,255,.16)';M.a.fillRect(x+2+k*14,y+118,1,38)}M.R(x-1,y+108,130,3,'#dcd9d2',22,0,.45);for(let k=0;k<5;k++)M.R(x+2+k*30.5,y+108,2,9,'#c8c5be',21,0,.4);M.R(x,y+157,128,8,'#cfc8ba',22);M.V(x+1,y+146,126,12,'rgba(40,34,26,0)','rgba(40,34,26,.35)')
if(z()<.45){let q=aus(['#b5473a','#3f6f7c','#c08a34']);for(let k=0;k<12;k++)M.R(x+6+k*9.7,y+16,9.7,17,k%2?'#e9e2d2':q,18);for(let k=0;k<12;k++)M.F(kreis(x+10.8+k*9.7,y+33,4.8),k%2?'#e9e2d2':q,18)}
if(z()<.3){M.F(kreis(x+20,y+103,9),'#c9c9c6',24,0,.15);M.S(c=>{c.moveTo(x+20,y+103);c.lineTo(x+27,y+97)},'#7b7b78',1.2,25)}if(z()<.4)blumen(M,x+60,y+104,50)}
else{M.R(x+18,y+34,92,9,'#c2bcae',3);let q=z();fenster(M,x+22,y+45,84,74,{teil:'zwei',wo:.36,tief:-12});if(q<.45){let H=20+z()*48;for(let k=0;k<H;k+=3.6){M.R(x+22,y+44+k,84,3.2,'#d2cec3',-7);M.a.fillStyle='rgba(0,0,0,.28)';M.a.fillRect(x+22,y+46.6+k,84,.8)}}bank(M,x+17,y+122,94,'#a9a69f',7)}},
(M,x,y,i,j)=>{// Büro
M.R(x,y+122,128,49,'#c3c8c9',2,0,.3);for(let k=0;k<2;k++){M.R(x+k*64+1.5,y+125,61,41,'#cfd4d4',3.5,0,.34);M.V(x+k*64+1.5,y+125,61,41,'rgba(255,255,255,.10)','rgba(20,25,30,.14)')}
M.R(x,y,128,16,'#aeb5b8',2,0,.3);for(let k=0;k<2;k++){let X=x+k*64+3;M.R(X-1,y+16,61,106,'#23282d',-5,0,.4);glas(M,X+1,y+19,57,74,-9,0);glas(M,X+1,y+96,57,24,-9,0)
let q=z();if(q<.55){let H=q<.2?74:14+z()*40;for(let b=0;b<H;b+=2.7)M.R(X+1,y+19+b,57,1.7,'#cfd3d2',-9,.5,.75)}if(z()<.2)pflanze(M,X+12+z()*30,y+93,9,-9)}
for(let k of [0,64])M.R(x+k-1.6,y,3.2,171,'#8c959a',9,0,.45);M.R(x+126.4,y,1.6,171,'#8c959a',9,0,.45);M.R(x,y+119,128,3.4,'#7f888d',8,0,.45)},
(M,x,y,i,j)=>{// Schule
let c=['#c0563e','#d59c38','#4b8485'][j];M.R(x,y+122,128,46,c,2,0,.08);for(let k=0;k<2;k++){M.R(x+k*64+3,y+126,58,38,'rgba(255,255,255,.10)',4,0,.08);M.S(q=>q.rect(x+k*64+3,y+126,58,38),'rgba(0,0,0,.25)',.8,3)}
M.R(x,y+12,128,8,'#e6e1d3',5);for(let k=0;k<2;k++){fenster(M,x+5+k*63,y+26,55,60,{tief:-10,rahmen:'#e8e6de',vor:0});fenster(M,x+5+k*63,y+93,55,24,{tief:-10,rahmen:'#e8e6de',vor:0,teil:'zwei'})
let q=z();if(q<.3){let H=18+z()*36;for(let b=0;b<H;b+=2.8)M.R(x+5+k*63,y+26+b,55,1.8,'#d8d6cc',-10,.5,.7)}else if(q<.7)for(let b=0;b<6;b++){let X=x+12+k*63+z()*42,Y=y+46+z()*34,r=2+z()*2.6,co=aus(['#e8c33e','#d6503f','#5ba0c8','#e9e4d8','#74ab55']);M.F(p=>{for(let a=0;a<10;a++){let w=a*PI/5,R=a%2?r*.45:r;p.lineTo(X+Math.sin(w)*R,Y-Math.cos(w)*R)}},co,-10,.4,.6)}}
M.R(x,y+119,128,4,'#efece2',7);M.R(x-1.5,y+20,3,102,'#dcd8cc',4);M.R(x+126.5,y+20,1.5,102,'#dcd8cc',4)},
(M,x,y,i,j)=>{// Garage und Halle: nur die unterste Reihe ist zu sehen
if(j!==2)return;M.R(x,y,128,7,'#7c7a75',6,0,.15);M.R(x,y+160,128,11,'#6d6a64',3)
if(i===3){M.R(x+72,y+56,42,115,'#3c4448',-3);M.R(x+75,y+59,36,112,'#56666b',-5,0,.12);M.R(x+80,y+66,26,24,'#0a0c10',-8,1,1);M.R(x+102,y+116,5,3,'#c9c5bb',1,0,.5);M.R(x+84,y+42,18,7,'#e8dcae',10,.6);for(let k=0;k<2;k++)glas(M,x+8+k*28,y+26,24,24,-8,0);M.S(c=>{c.rect(x+8,y+26,24,24);c.rect(x+36,y+26,24,24);c.moveTo(x+20,y+26);c.lineTo(x+20,y+50);c.moveTo(x+48,y+26);c.lineTo(x+48,y+50)},'#d5d2c9',2.4,-2)}
else{let c=['#5f6f73','#7b4a3a','#c4c0b6'][i];M.R(x+7,y+28,114,143,'#3a3a3a',-2);for(let k=0;k<7;k++){let Y=y+33+k*19.7;M.R(x+11,Y,106,18.6,c,-7,0,.12);M.V(x+11,Y,106,18.6,'rgba(255,255,255,.13)','rgba(0,0,0,.2)');if(k===1&&i!==1)for(let q=0;q<4;q++)M.R(x+18+q*25,Y+4,18,10.5,'#0a0c10',-9,1,1)}M.R(x+58,y+132,12,3,'#222',-3,0,.4);M.V(x+11,y+140,106,31,'rgba(50,40,30,0)','rgba(50,40,30,.45)')
if(i===2){M.R(x+44,y+14,40,11,'#eceadf',2);M.text('EINFAHRT FREI',x+64,y+19.8,'700 4.6px sans-serif','#a02a24',2)}}},
(M,x,y,i,j)=>{// Kirche: mittlere Reihe über die ganze Höhe, senkrecht gestaucht (1 m = 51 breit, rund 14 hoch)
if(j!==1)return;M.R(x,y,128,7,'#c9b994',14);M.R(x,y+7,128,2.4,'#a99874',9);M.R(x,y+158,128,13,'#8f8268',10);M.R(x,y+156,128,2.4,'#c6b691',14)
if(i%2){M.R(x+44,y+20,40,151,'#b5a47f',24);M.F(eck(x+40,y+22,x+64,y+13,x+88,y+22),'#d0c09a',25);M.R(x+40,y+96,48,3,'#cbbb95',25)}
else{let bogen=(b,o)=>c=>{c.moveTo(x+64-b,y+146+o);c.lineTo(x+64-b,y+52);c.quadraticCurveTo(x+64-b,y+30-o,x+64,y+22-o*1.4);c.quadraticCurveTo(x+64+b,y+30-o,x+64+b,y+52);c.lineTo(x+64+b,y+146+o);c.closePath()}
M.F(bogen(41,4),'#dccba4',7);M.F(bogen(35,2),'#b9a883',-4);M.F(bogen(30,0),'#14161c',-15,.5,.6);for(let c of [M.a,M.h]){c.save();c.beginPath();bogen(30,0)(c);c.clip()}
for(let q=0;q<34;q++)for(let k=0;k<8;k++)M.R(x+34+k*7.6+(q%2)*2,y+22+q*3.7,6.8,3,aus(['#4a1a22','#1c2f52','#6b5220','#1f4433','#3c2147','#77705a','#1e3a63','#54231c']),-15,.6,.55)
for(let q=-1;q<=1;q++)M.R(x+62.5+q*20,y+20,3,128,'#d8c79f',-9);M.S(c=>{c.moveTo(x+34,y+62);c.quadraticCurveTo(x+44,y+42,x+54,y+62);c.quadraticCurveTo(x+64,y+42,x+74,y+62);c.quadraticCurveTo(x+84,y+42,x+94,y+62)},'#d8c79f',2.4,-9);M.S(c=>c.ellipse(x+64,y+40,13,3.8,0,0,TAU),'#d8c79f',2,-9);for(let c of [M.a,M.h])c.restore();M.R(x+26,y+148,76,4,'#dccba4',12)}}]

// ---------- Läden: 6 m breit, 3,5 m hoch, gemalt in Metern ----------
const LAEDEN=[
['FRISEUR','Salon Ölberg','#1d2b33','#e9d9b0',0,'neon'],['BÄCKEREI','seit 1921 · täglich frisch','#5a3420','#f3dfb4',1,'gold'],['TRINKHALLE','Kaltes · Heißes · Zeitungen','#8f2a22','#fff1cf',2,'tafel'],
['OPTIK','Brillen am Berg','#e6e4dc','#1f3a48',3,'metall'],['BLUMEN','Sträuße und Töpfe','#2c4a38','#f0e3c0',4,'gold'],['BÜCHER','neu und gelesen','#203349','#e8d3a0',5,'gold'],
['KAISER RAD','Werkstatt und Verkauf','#24272b','#e2b23c',6,'metall'],['TALKAFFEE','Rösterei','#38261d','#ecd9b8',7,'neon'],['PIZZERIA','aus dem Steinofen','#25402f','#f6ecd4',8,'neon'],
['TAL DÖNER','frisch vom Spieß','#7e2420','#ffe9b8',9,'tafel'],['SUPERMARKT','bis 22 Uhr','#1e5a4c','#ffffff',10,'tafel'],['APOTHEKE','','#eceae2','#a3242a',11,'metall'],
['KNEIPE','Zum letzten Schluck','#33271c','#e6bf62',12,'gold'],['MODE','Schnitt und Stoff','#d9d1c4','#2a2622',13,'metall'],['PC & HANDY','Reparatur sofort','#16202e','#8fd6ea',14,'neon']]
function laden(M,[name,unter,grund,schrift,k,art]){
let {R,F,S,text,a}=M,dunkel=parseInt(grund.slice(1,3),16)<130,holz=dunkel?grund:'#4b4a48',t=-14
R(0,0,6,3.5,'#8a8174',0);R(0,0,6,.12,'#d8cfbe',12);R(0,.12,6,.05,'#a59b89',8)
for(let x of [0,5.72]){R(x,.17,.28,3.33,'#b9ae9a',9);R(x+.05,.95,.18,2.2,'#a89d88',6);R(x,.82,.28,.09,'#d3c8b3',13);R(x,3.2,.28,.3,'#8b8172',12)}
// Schild
R(.28,.17,5.44,.68,holz,6,0,.1);R(.36,.22,5.28,.57,grund,9,0,art==='metall'?.3:.12);M.V(.36,.22,5.28,.57,'rgba(255,255,255,.10)','rgba(0,0,0,.18)')
S(c=>c.rect(.42,.27,5.16,.47),art==='gold'||art==='neon'?schrift:'rgba(0,0,0,.3)',.018,10,0,.3)
let font=art==='gold'?'700 .37px Georgia,"Times New Roman",serif':art==='metall'?'600 .33px Stoffschrift,"Arial Narrow",sans-serif':art==='neon'?'italic 700 .36px Georgia,serif':'800 .37px Stoffschrift,Arial,sans-serif',Y=unter?.455:.515
for(let c of [a,M.h])try{c.letterSpacing=art==='metall'?'.07px':'.02px'}catch{}
// Buchstaben groß malen und verkleinern: kleine Schriftgrade rundet der Browser
let schreib=(s,x,y,f,col,cm,g,sp,max)=>M.in(x,y,.01,.01,()=>text(s,0,0,f.replace(/\.(\d+)px/,(_,d)=>+('.'+d)*100+'px'),col,cm,g,sp,max*100))
schreib(name,3.015,Y+.015,font,'rgba(0,0,0,.55)',10,0,.1,4.7);schreib(name,3,Y,font,schrift,14,.62,art==='gold'?.35:.1,4.7);if(unter)schreib(unter,3,.695,'400 .1px Georgia,serif',schrift,11,.4,.1,4)
for(let x of [1.2,3,4.8]){R(x-.012,.02,.024,.16,'#2a2a2c',20);F(c=>{c.moveTo(x-.1,.23);c.lineTo(x-.05,.16);c.lineTo(x+.05,.16);c.lineTo(x+.1,.23)},'#2a2a2c',22);R(x-.08,.225,.16,.012,'#ffe8b8',21,.6)}
// Schaufenster und Tür
R(.28,.85,5.44,2.65,holz,1,0,.1);R(.36,3.06,4.24,.44,dunkel?grund:'#6b6963',5,0,.1);for(let x=0;x<4;x++){S(c=>c.rect(.44+x*1.04,3.12,.96,.3),'rgba(0,0,0,.35)',.02,2);a.fillStyle='rgba(255,255,255,.08)';a.fillRect(.45+x*1.04,3.13,.94,.03)}
R(.4,.93,4.16,2.09,'#0a0c10',t,1,1);R(4.72,.93,.92,.42,'#0a0c10',t,1,1);R(4.72,1.42,.92,2.08,holz,-9,0,.1);R(4.83,1.52,.7,1.62,'#0a0c10',t,1,1);R(4.83,3.2,.7,.22,dunkel?grund:'#5a5955',-7,0,.1)
R(4.86,2.25,.035,.5,'#cbb98a',0,0,.6);R(5.24,1.72,.24,.3,'#f2eee2',-12,.4,.5);for(let q=0;q<6;q++){a.fillStyle='#3a3632';a.fillRect(5.27,1.76+q*.04,.18*(.6+z()*.4),.014)}
auslage(M,k,t)
for(let x of [.4,2.46,4.52])R(x-.03,.9,.06,2.15,holz,-6,0,.15);R(.4,.9,4.16,.05,holz,-6,0,.15);R(.4,3.01,4.16,.07,holz,-2,0,.15);R(.4,1.4,4.16,.035,holz,-7,0,.15)
M.V(.4,.95,4.16,.22,'rgba(0,0,0,.5)','rgba(0,0,0,0)')
if([1,2,4,8,9].includes(k)){let q=['','#b98b4a','#b23a30','','#4d7a55','','','','#a8322b','#c98a2a'][k];for(let x=0;x<16;x++){R(.34+x*.27,.86,.27,.32,x%2?'#efe6d3':q,24);F(c=>c.arc(.475+x*.27,1.18,.135,0,PI),x%2?'#e4dac5':q,24)}M.V(.34,.86,4.32,.32,'rgba(0,0,0,.22)','rgba(0,0,0,0)')}
R(0,3.42,6,.08,'#5d574e',10)}
function auslage(M,k,t){// was direkt hinter der Scheibe steht
let {R,F,S,a}=M,g=.35,s=.75,y=3.01,B=(x,Y,w,h,c)=>R(x,Y,w,h,c,t,g,s),K=(x,Y,r,c)=>F(kreis(x,Y,r),c,t,g,s),L=(p,c,w)=>S(p,c,w,t,g,s)
let brett=(Y,c='#6b4a30')=>B(.42,Y,4.1,.035,c)
if(k===0){for(let x of [.9,1.9,3.1,4])
{F(c=>c.ellipse(x,2.45,.13,.18,0,0,TAU),'#d9b99c',t,g,s);F(c=>{c.ellipse(x,2.36,.2,.2,0,PI,0);c.lineTo(x+.19,2.6);c.lineTo(x+.12,2.42);c.lineTo(x-.12,2.42);c.lineTo(x-.19,2.6)},aus(['#3a2418','#b5702e','#d8b46a','#1b1718','#7a2f24']),t,g,s);B(x-.05,2.6,.1,.22,'#d9b99c');B(x-.14,2.8,.28,.2,'#2c2c2e')}}
else if(k===1){brett(2.5);for(let q=0;q<2;q++)for(let i=0;i<15;i++){let x=.6+i*.27,Y=(q?2.98:2.48);q?F(c=>c.ellipse(x,Y-.1,.13,.09,0,0,TAU),aus(['#b0702e','#8d5122','#c98f48']),t,g,s):K(x,Y-.05,.07,aus(['#c98f48','#d9aa62','#a5682c']));a.strokeStyle='rgba(255,235,190,.5)';a.lineWidth=.012;a.beginPath();a.moveTo(x-.05,Y-.12);a.lineTo(x+.04,Y-.07);a.stroke()}for(let i=0;i<4;i++)B(.7+i*.95,2.05,.09,.45,'#b87a38')}
else if(k===2){for(let r=0;r<3;r++){brett(2.98-r*.34,'#8b8a86');for(let i=0;i<24;i++)B(.48+i*.17,2.98-r*.34-.26,.1,.25,aus(['#3f7a3c','#8a4a1c','#c8372d','#e3c23a','#3a6fae','#e9e4d8']))}for(let i=0;i<5;i++)B(.5+i*.32,1.5,.27,.36,aus(['#e9e4d5','#d8d0bc','#c94f3d','#e6cf62']))}
else if(k===3){for(let r=0;r<3;r++){brett(1.95+r*.42,'#dfe3e3');for(let i=0;i<10;i++){let x=.68+i*.4,Y=1.88+r*.42;L(c=>{c.arc(x-.065,Y,.05,0,TAU);c.moveTo(x+.115,Y);c.arc(x+.065,Y,.05,0,TAU);c.moveTo(x-.015,Y);c.lineTo(x+.015,Y)},aus(['#1b1b1e','#7a4a22','#a3242a','#c0a868']),.016)}}}
else if(k===4){for(let i=0;i<13;i++){let x=.6+i*.32,h=.3+z()*.45;B(x-.09,y-.22,.18,.22,aus(['#8f9aa0','#a4583a','#4d5a52','#d8d2c4']));for(let q=0;q<9;q++){let X=x+(z()-.5)*.32,Y=y-.22-h*z()-.05;L(c=>{c.moveTo(x,y-.22);c.lineTo(X,Y)},'#41672f',.012);K(X,Y,.035+z()*.035,aus(['#d8434a','#f0a7bd','#f1d24a','#f3efe8','#a861b5','#ef8a3c','#5b8c3e']))}}}
else if(k===5){for(let r=0;r<2;r++){brett(2.98-r*.5);let x=.46;while(x<4.4){let w=.03+z()*.05,h=.24+z()*.16;B(x,2.98-r*.5-h,w,h,aus(['#7a2f28','#2f4a63','#c9b27c','#3e5c44','#d8d2c2','#6b4a6d','#b5702e','#1f2226']));x+=w+.004}}for(let i=0;i<4;i++)B(.7+i*1,1.72,.34,.46,aus(['#c94f3d','#e0c56a','#40718a','#efe8d8']))}
else if(k===6){for(let x of [1.1,2.9]){for(let d of [0,.98])L(kreis(x+d,2.68,.3),'#17171a',.04);for(let d of [0,.98])for(let q=0;q<8;q++)L(c=>{c.moveTo(x+d,2.68);c.lineTo(x+d+Math.cos(q*PI/4)*.28,2.68+Math.sin(q*PI/4)*.28)},'#a7abad',.006);L(c=>{c.moveTo(x,2.68);c.lineTo(x+.3,2.2);c.lineTo(x+.82,2.2);c.lineTo(x+.45,2.68);c.lineTo(x,2.68);c.moveTo(x+.45,2.68);c.lineTo(x+.27,2.08);c.moveTo(x+.98,2.68);c.lineTo(x+.8,2.05);c.lineTo(x+.92,2)},x<2?'#c0392b':'#2f7fa8',.045);B(x+.16,2.04,.22,.045,'#1d1a18')}}
else if(k===7){B(.42,2.62,4.1,.05,'#7a5433');for(let i=0;i<8;i++){let x=.7+i*.5;F(c=>{c.moveTo(x-.12,3);c.lineTo(x-.14,2.72);c.lineTo(x+.14,2.72);c.lineTo(x+.12,3)},'#b99460',t,g,s);B(x-.05,2.8,.1,.1,'#38261d');B(x-.06,2.52,.11,.1,'#efe9dc');L(kreis(x+.06,2.57,.025),'#efe9dc',.014)}}
else if(k===8){B(.42,2.5,4.1,.5,'#8d3a2a');for(let i=0;i<5;i++){let x=.8+i*.8;F(c=>c.ellipse(x,2.46,.3,.07,0,0,TAU),'#d9a75c',t,g,s);F(c=>c.ellipse(x,2.45,.25,.05,0,0,TAU),'#c4482c',t,g,s);for(let q=0;q<7;q++)F(c=>c.ellipse(x+(z()-.5)*.4,2.45+(z()-.5)*.05,.03,.012,0,0,TAU),aus(['#f1e2ae','#4b7a36','#f1e2ae']),t,g,s)}}
else if(k===9){F(c=>{c.moveTo(1,1.6);c.lineTo(1.5,1.6);c.lineTo(1.37,2.7);c.lineTo(1.13,2.7)},'#9a5a2c',t,.5,s);for(let q=0;q<12;q++){a.fillStyle=q%2?'rgba(70,30,10,.45)':'rgba(240,180,100,.35)';a.fillRect(1.03+q*.004,1.66+q*.085,.42-q*.012,.04)}B(1.23,1.42,.03,1.5,'#b9bcbc');B(2,2.45,2.45,.55,'#a9adad');for(let i=0;i<7;i++)B(2.06+i*.34,2.38,.3,.12,aus(['#c0392b','#6fa045','#e9e2c4','#8e4a7a','#e0a43a']))}
else if(k===10){for(let i=0;i<4;i++){B(.5+i*1.02,1.5,.86,.62,aus(['#d8362c','#f0c22e','#f3f1ea','#3b8a4d']));B(.6+i*1.02,1.62,.5,.09,'#ffffffcc');B(.6+i*1.02,1.8,.34,.2,'#ffffffaa')}for(let i=0;i<9;i++){B(.46+i*.45,2.72,.42,.28,'#8a6236');for(let q=0;q<9;q++)K(.52+i*.45+z()*.3,2.71-z()*.05,.045,['#c8372d','#e58a2c','#6a9b3a','#e8c93a'][i%4])}}
else if(k===11){L(c=>c.rect(2.02,1.66,.62,.62),'#a3242a',.05);B(2.26,1.72,.14,.5,'#d2363c');B(2.08,1.9,.5,.14,'#d2363c');for(let r=0;r<2;r++){brett(2.98-r*.36,'#e8ebea');for(let i=0;i<20;i++)B(.5+i*.2,2.98-r*.36-.12-z()*.1,.13,.24,aus(['#f3f3ef','#cfe3ea','#d9ead3','#f0d9d6','#9fb9c9']))}}
else if(k===12){for(let i=0;i<8;i++){let x=.45+i*.52;for(let q=0;q<2;q++){B(x,1.9+q*.55,.48,.52,(i+q)%2?'#a87a2c':'#7f8f4a');a.strokeStyle='#241a10';a.lineWidth=.022;a.strokeRect(x,1.9+q*.55,.48,.52);a.beginPath();a.moveTo(x,1.9+q*.55);a.lineTo(x+.48,2.42+q*.55);a.moveTo(x+.48,1.9+q*.55);a.lineTo(x,2.42+q*.55);a.stroke()}}}
else if(k===13){for(let i=0;i<4;i++){let x=.95+i*1.02,c=aus(['#7a2f3a','#2f4a63','#c9b27c','#3c3a3e','#b56a4a','#5c7a6a']);K(x,1.78,.085,'#d8cbb8');B(x-.03,1.84,.06,.1,'#d8cbb8');F(p=>{p.moveTo(x-.2,1.94);p.lineTo(x+.2,1.94);p.lineTo(x+.15,2.35);p.lineTo(x+(i%2?.3:.17),2.86);p.lineTo(x-(i%2?.3:.17),2.86);p.lineTo(x-.15,2.35)},c,t,g,s);B(x-.012,2.86,.024,.14,'#8a8a88')}}
else{for(let i=0;i<4;i++){let x=.55+i*1;B(x,2.2,.78,.5,'#121318');R(x+.03,2.23,.72,.42,aus(['#2f8ac0','#7a3fb0','#27a57a','#d06a2c']),t,.6,s);B(x+.33,2.7,.12,.12,'#2a2b30');B(x+.2,2.82,.38,.03,'#2a2b30')}for(let i=0;i<14;i++){R(.52+i*.28,2.88,.09,.12,'#1a1b20',t,.2,s);R(.53+i*.28,2.89,.07,.09,aus(['#63c7e8','#e8a24a','#8fe07a']),t,.6,s)}}}

// ---------- Rückwände der Räume hinter den Scheiben, 5 x 5 Bilder ----------
function innen(M,k){
let {a}=M,B=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)},K=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,TAU);a.fill()}
let regal=(x,y,w,h,n,cs,holz='#6b4a30')=>{B(x,y,w,h,holz);for(let r=0;r<n;r++){let H=h/n;B(x+1,y+r*H+1,w-2,H-2,'#2a211b');let X=x+1.5;while(X<x+w-3){let b=1+z()*2.6,q=(H-3)*(.55+z()*.42);B(X,y+r*H+H-1-q,b,q,aus(cs));X+=b+.3}}}
let bunt=['#c8372d','#e3c23a','#3a6fae','#e9e4d8','#3f7a3c','#8a4a1c','#7c4a86'],lampe=(x,y)=>{B(x-.3,0,.6,y,'#333');K(x,y+2,4,'#fff0c8')}
let wand=['#d9cdb8','#d8b07c','#b9b1a4','#e8ebea','#cfd8c4','#b99b74','#8f9498','#8a6a4c','#c99a72','#d8c6a8','#e6e8e4','#eef0ee','#6a4630','#e4dcd0','#3a4454','#dccfb6','#c5d0cb','#d8bfb0','#cdd3b8','#e2d6bd','#b8c4cf','#d4d6d4','#dfe2e0','#d9dcc6','#d8d0c0'][k]
B(0,0,100,100,wand);let q=a.createLinearGradient(0,0,0,100);q.addColorStop(0,'rgba(255,244,214,.35)');q.addColorStop(1,'rgba(40,20,10,.35)');a.fillStyle=q;a.fillRect(0,0,100,100)
if(k===0)for(let i=0;i<4;i++){B(6+i*24,28,17,34,'#caa552');B(7.5+i*24,30,14,30,'#9fb3bb');B(5+i*24,64,19,3,'#e8e2d6');B(8+i*24,72,13,16,'#1f1f22');B(12+i*24,86,5,10,'#8a8a8a')}
else if(k===1){for(let r=0;r<3;r++){B(4,18+r*18,92,2,'#7a5433');for(let i=0;i<11;i++)K(10+i*8,14+r*18,4,aus(['#b0702e','#8d5122','#c98f48']))}B(0,72,100,28,'#7a5433');B(0,70,100,3,'#e2cfa8')}
else if(k===2){regal(2,12,60,60,5,bunt,'#8b8a86');B(66,14,32,66,'#c9d6da');for(let r=0;r<4;r++)for(let i=0;i<7;i++)B(68+i*4.2,18+r*15,3,11,aus(bunt));B(0,78,100,22,'#8f2a22')}
else if(k===3)for(let r=0;r<4;r++){B(5,20+r*15,90,1.4,'#b9c4c8');for(let i=0;i<13;i++)B(8+i*6.8,16+r*15,4.6,2,aus(['#1b1b1e','#7a4a22','#a3242a']))}
else if(k===4){B(0,60,100,3,'#7a5433');for(let i=0;i<70;i++)K(z()*100,30+z()*62,2+z()*4,aus(['#3d6b30','#5b8c3e','#d8434a','#f0a7bd','#f1d24a','#a861b5','#2f5528']))}
else if(k===5){regal(0,8,48,88,7,['#7a2f28','#2f4a63','#c9b27c','#3e5c44','#d8d2c2','#6b4a6d','#b5702e']);regal(52,8,48,88,7,['#7a2f28','#2f4a63','#c9b27c','#3e5c44','#d8d2c2'])}
else if(k===6){for(let i=0;i<4;i++){a.strokeStyle='#17171a';a.lineWidth=2;for(let d of [0,13]){a.beginPath();a.arc(10+i*24+d,30+(i%2)*14,5.6,0,TAU);a.stroke()}a.strokeStyle=aus(bunt);a.lineWidth=1.5;a.strokeRect(12+i*24,24+(i%2)*14,9,6)}B(0,70,100,30,'#5b4632');for(let i=0;i<18;i++)B(4+i*5.2,60,2,9,'#b9bcbc')}
else if(k===7){B(0,14,100,20,'#2a2320');for(let i=0;i<4;i++)for(let r=0;r<4;r++)B(6+i*24,17+r*4,14+z()*5,1.3,'#e8dfc8');regal(4,38,92,22,2,['#b99460','#e9e4d8','#5a3a26']);B(0,68,100,32,'#5a3a26');B(56,56,20,13,'#c9cccc')}
else if(k===8){B(10,20,40,44,'#8d5a42');K(30,50,14,'#2a1510');K(30,54,9,'#f08a2c');B(0,72,100,28,'#ece4d2');for(let i=0;i<12;i++)B(i*9,72+(i%2)*9,8,8,'#c4482c');lampe(75,26)}
else if(k===9){for(let i=0;i<4;i++){B(3+i*24.5,8,22,24,'#f3ead0');B(5+i*24.5,10,18,12,aus(['#a35a2a','#c98a3a','#7a3f22']));B(5+i*24.5,25,13,2,'#a3242a')}B(14,40,10,34,'#9a5a2c');B(0,74,100,26,'#a9adad')}
else if(k===10)for(let i=0;i<3;i++)regal(1+i*33,14,31,82,6,bunt,'#d9dcda')
else if(k===11){regal(2,10,96,58,6,['#f3f3ef','#cfe3ea','#d9ead3','#f0d9d6','#9fb9c9'],'#f4f6f5');B(0,74,100,26,'#dfe4e2');B(46,78,8,18,'#a3242a');B(41,83,18,8,'#a3242a')}
else if(k===12){B(6,12,88,44,'#2e1f14');for(let q=0;q<3;q++){B(7,13+q*14.5,86,13,'#1d1510');for(let i=0;i<24;i++){let X=8+i*3.55,c=aus(['#a87a2c','#3f7a3c','#c9c2b0','#8a2f22','#d8a24a','#5a3a1c']),h=6+z()*2.4,Y=26+q*14.5;B(X,Y-h,2.5,h,c);B(X+.8,Y-h-3,.9,3.2,c);B(X+.3,Y-h*.65,1.9,h*.35,'#e9dfc4')}};B(0,66,100,34,'#432c1a');B(0,64,100,3,'#a87a4a');for(let i=0;i<3;i++)lampe(20+i*30,20)}
else if(k===13){for(let r=0;r<2;r++){B(4,20+r*38,92,1.2,'#8a8a88');for(let i=0;i<20;i++)B(6+i*4.4,21+r*38,3.6,20+z()*10,aus(['#7a2f3a','#2f4a63','#c9b27c','#3c3a3e','#b56a4a','#5c7a6a','#e9e4d8']))}}
else if(k===14){for(let r=0;r<3;r++)for(let i=0;i<4;i++){B(4+i*24,12+r*20,20,14,'#111318');B(5+i*24,13+r*20,18,11,aus(['#2f8ac0','#7a3fb0','#27a57a','#d06a2c','#c9d6e4']))}B(0,76,100,24,'#232a36');B(0,75,100,1.4,'#63c7e8')}
else if(k<21){// Wohnungen
if(k===15){regal(4,18,34,74,5,['#7a2f28','#2f4a63','#c9b27c','#3e5c44','#d8d2c2']);B(46,64,48,26,'#7f4a3c');B(44,58,6,32,'#6d3e32');B(92,58,6,32,'#6d3e32');B(56,24,28,20,'#5a4632');B(58,26,24,16,'#c9b98a')}
if(k===16){B(0,18,100,24,'#efece2');for(let i=0;i<5;i++)B(1+i*20,19,18,22,'#e2ddcf');B(0,62,100,38,'#cfc8b8');B(0,60,100,3,'#8a6a4a');B(20,52,8,8,'#c0392b');B(60,48,14,12,'#c9cccc');B(80,54,4,7,'#4b7a36')}
if(k===17){B(12,66,76,34,'#8f9db0');B(12,56,76,12,'#efeae0');B(8,46,84,14,'#6b4a30');K(50,28,9,'#c9a24a');B(4,62,8,20,'#6b4a30');K(8,56,5,'#fff0c8')}
if(k===18){B(8,58,54,30,'#2f3236');B(14,30,42,26,'#111');B(16,32,38,22,'#3f7fb0');for(let i=0;i<16;i++)K(80+(z()-.5)*22,40+z()*30,5,aus(['#3d6b30','#5b8c3e','#2f5528']));B(75,70,11,20,'#a4583a')}
if(k===19){for(let i=0;i<7;i++){B(8+i*13,18+(i%3)*9,10,12,'#4a3626');B(9+i*13,19+(i%3)*9,8,10,aus(['#c9b98a','#7fa0b0','#b56a4a','#e9e4d8']))}B(30,64,40,3,'#6b4a30');for(let x of [33,64])B(x,66,3,28,'#6b4a30');for(let x of [16,76])B(x,60,9,34,'#8a5a36');lampe(50,20)}
if(k===20){B(60,14,34,80,'#8a6a4a');B(61,15,16,78,'#9c7a56');B(78,15,15,78,'#9c7a56');B(6,70,46,30,'#5a6b7a');a.save();a.translate(28,40);a.rotate(.1);B(-12,-13,24,26,'#c94f3d');B(-8,-6,16,3,'#fff');a.restore()}}
else if(k<23){for(let i=0;i<3;i++){B(3+i*33,64,28,3,'#e6e3da');B(8+i*33,48,16,13,'#15171b');B(9+i*33,49,14,10,k===21?'#7fb4d4':'#d8dde0');B(5+i*33,67,2,28,'#8a8f92');B(27+i*33,67,2,28,'#8a8f92')}if(k===21)B(20,12,60,24,'#f4f5f2');else regal(4,8,92,30,2,['#2f4a63','#8a8f92','#c0392b','#e9e4d8'],'#c9cdce')}
else if(k===23){B(12,18,76,34,'#24443a');for(let i=0;i<5;i++)B(18+i*13,24+(i%2)*7,9,1.4,'#e9eee9');for(let i=0;i<4;i++){B(4+i*25,72,19,3,'#c49a5a');B(6+i*25,75,1.6,22,'#7a7f80');B(20+i*25,75,1.6,22,'#7a7f80')}}
else{B(20,20,60,70,'#6b4a30')}}

// ---------- Stadt ----------
const FLACH=['#dccdb6','#a4604a','#4c5058','#cfc6b4','#9da4a8','#d9d4c6','#a9a195','#b3a285'].map((c,i)=>new T.Color(c).multiplyScalar(i===2?1.15:1)).concat([new T.Color(.79,.78,.77),new T.Color(.97,.97,.97),new T.Color(.9,.9,.9)])
const HIMMEL=`
vec3 himmel(vec3 r,float berg){vec3 h=vec3(.8,.5,.33);
#ifdef USE_FOG
h=fogColor;
#endif
vec3 o=mix(h*1.05,h*vec3(.16,.55,1.35)+.01,smoothstep(.0,.6,r.y));return mix(h*vec3(.20,.19,.23),o,smoothstep(berg-.05,berg+.05,r.y));}
`
let fertigBoden=null
export async function stadtStoff({licht={value:.85},stufe=1}={}){
if(renderer.software)return new T.MeshLambertMaterial({vertexColors:true})
let alt=renderer.getRenderTarget(),n=[512,1024,2048][stufe],nd=stufe?1024:512,nw=stufe?1024:512,rn=rauschen();saat=4711
try{let f=new FontFace('Stoffschrift','url(heavy.woff2)');await Promise.race([f.load().then(()=>document.fonts.add(f)),new Promise(r=>setTimeout(r,400))])}catch{}
let W=schichten(nw,[[0,300,.9],[1,300,.75],[2,300,.8],[3,300,.7],[4,300,.6],[5,300,.7],[6,300,.55],[7,300,.6],[8,300,.6],[9,400,.8],[10,400,.7]]);await atem()
// Bauteile: Farbe wird mit Deckung vormultipliziert, dazu Schmutzläufer, Eckenschatten und Normalen aus der Höhe
let M=maler(n),bild=(c,srgb)=>{let t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;return t},ta=bild(M.A,true),tb=bild(M.B,false),F=stapel(n,15,true),D=stapel(nd,15,false)
let u={a:{value:ta},b:{value:tb},n:{value:n},roh:{value:0},xy:{value:new T.Vector2(1,1)}}
let farbe=pass(NOISE+`uniform sampler2D a,b;uniform float n,roh;uniform vec2 xy;
void main(){vec4 m=texture2D(a,v);if(roh>.5){gl_FragColor=vec4(m.rgb,1.);return;}
vec4 d=texture2D(b,v);float h=d.r,ao=0.,lauf=0.;vec2 e=xy/512.;
for(int i=0;i<16;i++){float w=float(i)*2.399,r=1.+float(i)*.75;ao+=clamp((textureLod(b,v+vec2(cos(w),sin(w)*1.)*r*e,1.).r-h-.02)*4.,0.,1.);}ao=1.-.62*ao/16.*1.6;
for(int i=1;i<14;i++){float y=float(i)*3.2;float q=textureLod(b,v+vec2(0.,y)*e,1.).r-h;lauf=max(lauf,smoothstep(.10,.2,q)*(1.-y/46.));}
float st=N(v*vec2(160.,5.),vec2(160.,5.),3.)*.6+N(v*vec2(60.,3.),vec2(60.,3.),5.)*.6;lauf*=smoothstep(.45,1.,st)*(1.-smoothstep(.3,.8,d.b))*(1.-smoothstep(.1,.4,d.g));
float k=FB(v,24.,2.),kk=FB(v,128.,6.);vec3 c=m.rgb*mix(1.,.80+.18*k+.22*kk,1.-smoothstep(.2,.7,max(d.g,d.b)));
float hell=mix(ao,1.,smoothstep(.2,.8,d.g)*.6);vec3 p=c*m.a*hell;float deck=1.-(1.-m.a)*hell;
vec3 dreck=vec3(.035,.030,.024);float x=lauf*.5;p=mix(p,dreck,x);deck=mix(deck,1.,x);gl_FragColor=vec4(p,deck);}`,u)
let tiefe=pass(`uniform sampler2D b;uniform float n,roh;void main(){if(roh>.5){gl_FragColor=vec4(.5,.5,0.,0.);return;}
float e=1./n;vec4 d=texture2D(b,v);float x=texture2D(b,v+vec2(e,0.)).r-texture2D(b,v-vec2(e,0.)).r,y=texture2D(b,v+vec2(0.,e)).r-texture2D(b,v-vec2(0.,e)).r;
vec3 m=normalize(vec3(-vec2(x,y)*n/1024.*5.,1.));gl_FragColor=vec4(m.xy*.5+.5,d.g,d.b);}`,{b:u.b,n:{value:nd},roh:u.roh})
for(let l=0;l<15;l++){M.neu()
if(l<8)for(let j=0;j<3;j++)for(let i=0;i<4;i++)FASSADEN[l](M,i*128,j*512/3,i,j)
else if(l<13)for(let k=0;k<3;k++)M.in(k*512/3,0,512/18,512/3.5,()=>M.schnitt(0,0,6,3.5,()=>laden(M,LAEDEN[(l-8)*3+k])))
else if(l===14)for(let k=0;k<25;k++){let c=M.a;c.save();c.translate(k%5*102.4,(k/5|0)*102.4);c.scale(1.024,1.024);c.beginPath();c.rect(0,0,100,100);c.clip();innen(M,k);c.restore()}
if(l===13)continue
u.roh.value=l===14?1:0;u.xy.value.set(l>7&&l<13?.55:1,l>7&&l<13?2:1);ta.needsUpdate=tb.needsUpdate=true;male(farbe,F,l);male(tiefe,D,l);renderer.setRenderTarget(alt);await atem()}
stufen(F);stufen(D);ta.dispose();tb.dispose();farbe.dispose();tiefe.dispose();M.A.width=M.B.width=1
fertigBoden??=boden(stufe);renderer.setRenderTarget(alt);await atem()
let m=new T.MeshLambertMaterial({vertexColors:true}),un={fF:{value:F.texture},fD:{value:D.texture},wF:{value:W.F},wD:{value:W.D},rn:{value:rn},strom:licht,nass:naesse,flach:{value:FLACH}}
m.defines={STUFE:stufe};m.userData.stoff={F,D,W}
m.onBeforeCompile=q=>{Object.assign(q.uniforms,un)
q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float lage;varying vec3 vT,vP,vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=vec3(uv,lage);vP=(modelMatrix*vec4(position,1.)).xyz;vG=mat3(modelMatrix)*normal;')
q.fragmentShader=q.fragmentShader.replace('void main() {',`precision highp sampler2DArray;varying vec3 vT,vP,vG;uniform sampler2DArray fF,fD,wF,wD;uniform sampler2D rn;uniform float strom,nass;uniform vec3 flach[11];
${HIMMEL}
vec3 bildwand(float k,vec2 q,float lod){vec2 p=(vec2(mod(k,5.),4.-floor(k/5.))+clamp(q,.015,.985)*.976+vec2(0.,.024))/5.;return textureLod(fF,vec3(p,14.),lod).rgb;}
// Zimmer hinter der Scheibe: Strahl gegen einen Kasten
vec3 zimmer(vec2 f,vec2 g,float tief,vec3 d,float k,vec3 ton,float lod){vec3 p=vec3((f-.5)*g,0.);vec3 i=1./(abs(d)+1e-4),t=vec3((g*.5-p.xy*sign(d.xy))*i.xy,tief*i.z);float s=min(t.x,min(t.y,t.z));vec3 h=p+d*s,c;float w=h.z/tief;
if(s==t.z)c=bildwand(k,h.xy/g+.5,lod);else if(s==t.x)c=k<15.?bildwand(k,vec2(d.x>0.?1.-w:w,h.y/g.y+.5),lod)*.8:ton*(.8-.25*w)*(.92+.08*step(.5,fract(h.z*1.7)));else if(d.y>0.)c=vec3(.75,.72,.66)+2.*smoothstep(.45,.2,length(h.xz-vec2(0.,tief*.5)));else c=vec3(.26,.17,.10)*(.8+.4*step(.5,fract(h.x*3.)));
return c*(1.-.45*w*w)*(.65+.35*smoothstep(-.5,.2,h.y/g.y));}
void main() {`)
.replace('#include <map_fragment>',`
int L=int(vT.z+.5);vec3 gN=normalize(vG),V=normalize(vP-cameraPosition);bool eben=abs(gN.y)>.985;vec3 gT=eben?vec3(1.,0.,0.):normalize(vec3(gN.z,0.,-gN.x)),gB=eben?vec3(0.,0.,1.):cross(gN,gT);
vec2 ux=dFdx(vT.xy),uy=dFdy(vT.xy);vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition);float meter=length(px)+length(py),ferne=length(vViewPosition);bool leer=length(ux)+length(uy)<meter*2e-3;
vec2 nt=vec2(0.);float spiegel=0.,welle=0.;vec3 glut=vec3(0.),spuk=vec3(0.);diffuseColor.rgb*=vColor;
if(!(L==14&&leer)){
int w=L<8?L:L<13?0:L==13?(vColor.r-vColor.b<.05?2:8):L==14?9:10;vec2 wu=L==13?vT.xy:eben?vP.xz*.25:vec2(dot(vP,gT),dot(vP,gB))/3.;
vec3 wf=texture(wF,vec3(wu,w)).rgb/max(textureLod(wF,vec3(wu,w),12.).rgb,.01);vec4 wd=texture(wD,vec3(wu,w));
vec2 gr=(eben?vP.xz:vec2(dot(vP.xz,gT.xz),vP.y));float n1=texture2D(rn,gr/5000.+.13).r,n2=texture2D(rn,gr*vec2(1.,.6)/1100.).g,n3=texture2D(rn,gr*vec2(1.6,.22)/420.).b;
vec3 wand=diffuseColor.rgb*(L<13||L==15?flach[w]:flach[8])*mix(wf,vec3(1.),.08);if(L==14)wand=diffuseColor.rgb*wf;
wand*=(.84+.34*n1)*(.93+.14*n2);if(L<8)wand*=1.-.22*smoothstep(.5,.95,n3);wand*=mix(vec3(1.),vec3(1.05,1.,.93),n2-.5);
nt=(wd.xy*2.-1.)*(L==14||L==15?.6:1.);spiegel=wd.a*(L==14?.5:1.);diffuseColor.rgb=wand;
if(L==13||L==14||L==15){diffuseColor.rgb*=1.-.4*nass;spiegel=mix(spiegel,.55,nass*max(gN.y,0.));}
if(L<13&&!leer){
vec3 fu=vec3(vT.xy,L);vec4 f=texture(fF,fu),d=texture(fD,fu);vec2 gi=L<8?vec2(4.,3.):vec2(3.,1.),zu=vT.xy*gi;float je=length(vec2(length(ux*gi),length(uy*gi))),fern=smoothstep(.2,.85,je);
if(fern>0.){f=mix(f,textureLod(fF,fu,${Math.log2(n)-1}.),fern*.85);d=mix(d,textureLod(fD,fu,${Math.log2(nd)-1}.),fern*.85);}
vec3 tT=(viewMatrix*vec4(gT,0.)).xyz,tB=(viewMatrix*vec4(gB,0.)).xyz;vec2 mp=vec2(length(vec2(dot(px,tT),dot(py,tT)))/max(length(vec2(ux.x,uy.x)),1e-7),length(vec2(dot(px,tB),dot(py,tB)))/max(length(vec2(ux.y,uy.y)),1e-7));
vec2 fz=fract(zu),groesse=clamp(mp/gi,1.5,14.);vec3 mitte=vP+(gT*(.5-fz.x)*groesse.x+gB*(.5-fz.y)*groesse.y);
vec4 zf=textureLod(rn,vec2(mitte.x+mitte.y*.37,mitte.z+mitte.y*.71)*1.7/256.,0.);// Zufall je Fenster, stetig und damit flimmerfrei
float an=L>7?smoothstep(.12,.2,zf.r):smoothstep(.54,.62,zf.r+(L==4||L==5?.05:0.)+(L==7?.5:0.));an=mix(an,L>7?.95:.33,fern);
vec3 warm=mix(vec3(1.,.60,.27),vec3(1.,.84,.62),smoothstep(.25,.75,zf.g));if(L==4||L==5)warm=vec3(1.,.93,.80);if(L<4&&zf.b>.74)warm=vec3(.45,.62,1.);if(L>7)warm=vec3(1.,.80,.55);
float offen=smoothstep(.7,.95,d.b)*(1.-fern),leucht=d.b;vec3 raum=vec3(.16,.13,.10);
#if STUFE>0
if(offen>.01&&ferne<140.){vec3 vt=vec3(dot(V,gT),dot(V,gB),max(-dot(V,gN),.03));float k=L>7?float((L-8)*3)+floor(fract(vT.x)*3.):L==4?21.+step(.5,zf.b):L==5?23.:L==6?24.:15.+floor(clamp(zf.a*1.5-.25,0.,.999)*6.);
vec3 zi=zimmer(fz,groesse,L>7?3.6:3.4,vt,k,mix(vec3(.55,.42,.30),vec3(.50,.52,.50),zf.b),log2(max(meter*${(n/5).toFixed(1)}/groesse.x,1.)));raum=mix(zi,raum,smoothstep(80.,140.,ferne));}
#endif
diffuseColor.rgb=wand*(1.-f.a)+f.rgb*mix(vec3(dot(vColor,vec3(.33))),vColor,.35)*(L>7?1.:1.08);
diffuseColor.rgb+=raum*offen*.20*(1.-.5*an);
glut=strom*an*(raum*offen*warm*1.25+f.rgb*(1.-offen)*leucht*(L>7?vec3(1.35+1.6*smoothstep(.75,.8,fz.y)):warm*1.5)+warm*fern*leucht*.10);
nt=nt*(1.-f.a)+(d.xy*2.-1.);spiegel=mix(spiegel*(1.-f.a),d.a,step(.0001,f.a));spiegel=max(spiegel,d.a);welle=d.a*smoothstep(.6,.9,d.a);
spuk=(gT*(zf.g-.5)+gB*(zf.b-.5))*.09*welle*(1.-fern);spiegel*=1.-.5*fern;}
}
`).replace('#include <color_fragment>','')
.replace('#include <normal_fragment_maps>',`vec3 weltN=normalize(gN*sqrt(max(.04,1.-dot(nt,nt)))+gT*nt.x+gB*nt.y);if(L!=14||!leer)normal=normalize((viewMatrix*vec4(weltN,0.)).xyz);`)
.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=glut;')
.replace('#include <envmap_fragment>',`
if(spiegel>.01){vec3 rN=normalize(weltN+spuk),R=reflect(V,rN);float c=max(dot(-V,rN),0.),glatt=smoothstep(.5,.95,spiegel),fr=mix(.05,1.,pow(1.-c,5.))+.09*glatt;
vec3 hi=himmel(R,glatt>.2?.05+.22*texture2D(rn,vec2(atan(R.x,R.z)*.9+vP.x*.004,vP.z*.004)*.12).r:.0);
#if NUM_DIR_LIGHTS>0
vec3 so=directLight.color*pow(max(dot((viewMatrix*vec4(R,0.)).xyz,directLight.direction),0.),mix(24.,700.,glatt))*mix(.12,5.,glatt);
#else
vec3 so=vec3(0.);
#endif
outgoingLight=outgoingLight*(1.-fr*spiegel)+(hi*fr+so*(.2+fr))*spiegel;}`)}
m.customProgramCacheKey=()=>'stadt-hd'+stufe
return m}

// ---------- Boden ----------
function boden(stufe){return schichten(stufe?1024:512,[[16,400,.8],[17,400,.8],[18,400,.8],[19,400,.55],[20,400,.5],[21,400,.7],[22,1600,.9],[23,600,.5]])}
export function bodenStoff(m,{stufe=1}={}){
if(renderer.software)return m
if(!fertigBoden){let alt=renderer.getRenderTarget();fertigBoden=boden(stufe);renderer.setRenderTarget(alt)}
let {F,D}=fertigBoden,un={bF:{value:F},bD:{value:D},rn:{value:rauschen()},nass:naesse,uhr}
m.onBeforeCompile=q=>{Object.assign(q.uniforms,un)
q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;')
q.fragmentShader=q.fragmentShader.replace('void main() {',`precision highp sampler2DArray;varying vec3 vP;uniform sampler2DArray bF,bD;uniform sampler2D rn;uniform float nass,uhr;
${HIMMEL}
vec2 gx,gy;vec3 bF_(float l,vec2 u,float s){return textureGrad(bF,vec3(u*s,l),gx*s,gy*s).rgb/max(textureLod(bF,vec3(u*s,l),12.).rgb,.01);}
vec4 bD_(float l,vec2 u,float s){return textureGrad(bD,vec3(u*s,l),gx*s,gy*s);}
void main() {`).replace('#include <map_fragment>',`#include <map_fragment>
vec2 W=vP.xz;gx=dFdx(W);gy=dFdy(W);float ferne=length(vViewPosition),nah=smoothstep(170.,50.,ferne);vec2 bn=vec2(0.);float glanz=.03,rand=0.;
if(nah>0.){// nah: weich (B-Spline) statt treppig auslesen, dann Kanten schärfen
vec2 gr=vec2(textureSize(map,0)),q=vMapUv*gr-.5,f=fract(q);q-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,g0=w0+w1,g1_=1.-g0,h0=(q-.5+w1/g0)/gr,h1=(q+1.5+w3/g1_)/gr;
vec3 b=(texture2D(map,h0).rgb*g0.x+texture2D(map,vec2(h1.x,h0.y)).rgb*g1_.x)*g0.y+(texture2D(map,vec2(h0.x,h1.y)).rgb*g0.x+texture2D(map,h1).rgb*g1_.x)*g1_.y;
float w=nah*smoothstep(1.2,.5,length(fwidth(vMapUv))*gr.x);b=mix(diffuseColor.rgb,b,w);vec3 u=b-texture2D(map,vMapUv,2.2).rgb;rand=w*smoothstep(.02,.07,abs(u.g)/(b.g+.12));diffuseColor.rgb=max(b+u*.9*w,b*.6);}
vec3 s=pow(diffuseColor.rgb,vec3(.4545));float hell=dot(s,vec3(.3,.59,.11)),bunt=max(s.r,max(s.g,s.b))-min(s.r,min(s.g,s.b));
float wasser=smoothstep(.12,.2,s.b-s.r),gruen=smoothstep(.02,.055,s.g-.7*s.r-.3*s.b)*(1.-wasser),hart=(1.-wasser)*(1.-gruen),wald=gruen*smoothstep(.41,.36,hell),gras=gruen-wald;
float erde=hart*smoothstep(.10,.15,bunt),fest=hart-erde,strasse=fest*(1.-smoothstep(.39,.43,hell)+smoothstep(.81,.84,hell)),platte=fest*smoothstep(.57,.60,hell)*(1.-smoothstep(.81,.84,hell)),pflaster=max(0.,fest-strasse-platte);// Mischfarben an Kanten sind kein eigener Belag
strasse+=pflaster*rand;pflaster*=1.-rand;
float g1=texture2D(rn,W/9000.).r,g2=texture2D(rn,W/1500.+.3).g,g3=texture2D(rn,W/310.).b;vec3 mal=vec3(0.);
if(strasse>.01){vec3 a=bF_(0.,W,.25),f=bF_(6.,W,.0625);vec4 d=bD_(0.,W,.25),e=bD_(6.,W,.0625);mal+=strasse*mix(a,vec3(1.),.15)*mix(vec3(1.),f,.75)*(.9+.2*g2);bn+=strasse*((d.xy*2.-1.)*.7+(e.xy*2.-1.)*.6);glanz+=strasse*.03;}
if(platte>.01){vec4 d=bD_(1.,W,.25);mal+=platte*bF_(1.,W,.25)*(.88+.24*g2);bn+=platte*(d.xy*2.-1.);}
if(pflaster>.01){vec4 d=bD_(2.,W,.25);mal+=pflaster*bF_(2.,W,.25)*(.88+.24*g2);bn+=pflaster*(d.xy*2.-1.);glanz+=pflaster*.05;}
if(gras>.01){mat2 r=mat2(.8,.6,-.6,.8);vec3 a=mix(bF_(3.,W,.25),bF_(3.,r*W,.11),.35+.3*g3);vec4 d=bD_(3.,W,.25);mal+=gras*mix(a,vec3(1.),.12)*mix(vec3(.80,.86,.78),vec3(1.22,1.12,1.02),g2*.6+g3*.4);bn+=gras*(d.xy*2.-1.)*.85;}
if(wald>.01){mat2 r=mat2(.8,.6,-.6,.8);vec3 b=bF_(4.,W,.25),b2=bF_(4.,r*W,.13);vec4 d=bD_(4.,W,.25);mal+=wald*mix(b,b2,.35)*mix(vec3(1.95,1.05,.75),vec3(1.05,.95,.8),g2)*(.85+.3*g3);bn+=wald*(d.xy*2.-1.)*.9;}
if(erde>.01){vec4 d=bD_(5.,W,.25);mal+=erde*mix(bF_(5.,W,.25),vec3(1.),.15)*(.85+.3*g2);bn+=erde*(d.xy*2.-1.);}
if(wasser>.01){vec2 a=bD_(7.,W+vec2(uhr*.35,uhr*.2),.1667).xy+bD_(7.,W.yx*1.7-vec2(uhr*.3,-uhr*.25),.1667).xy-1.;bn+=wasser*a*.5;mal+=wasser*vec3(.55,.62,.66);glanz=mix(glanz,1.,wasser);}
mal*=.94+.12*g1;mal=mix(mal,vec3(1.),rand*hart*.5);bn*=1.-rand*hart*.8;float pf=smoothstep(.55,.75,g2*.6+g3*.4)*nass*hart;diffuseColor.rgb*=mal*(1.-.42*nass*(1.-wasser));glanz=mix(glanz,.35,nass*hart*.8);glanz=mix(glanz,.95,pf);bn*=1.-pf*.9;`)
.replace('#include <normal_fragment_maps>','vec3 weltN=normalize(inverseTransformDirection(normal,viewMatrix)+vec3(bn.x,0.,bn.y));normal=normalize((viewMatrix*vec4(weltN,0.)).xyz);')
.replace('#include <envmap_fragment>',`{vec3 V=normalize(vP-cameraPosition),R=reflect(V,weltN);R.y=abs(R.y);float c=max(dot(-V,weltN),0.),glatt=smoothstep(.3,.9,glanz),fr=(.04+.96*pow(1.-c,5.)*mix(.25,.72,glatt))*glanz;
#if NUM_DIR_LIGHTS>0
vec3 so=directLight.color*pow(max(dot((viewMatrix*vec4(R,0.)).xyz,directLight.direction),0.),mix(20.,420.,glatt))*mix(.25,3.,glatt)*glanz;
#else
vec3 so=vec3(0.);
#endif
outgoingLight=outgoingLight*(1.-fr)+himmel(R,.02+.1*glatt)*fr+so;}`)}
m.customProgramCacheKey=()=>'boden-hd';return m}

// ---------- Bild ----------
export function bild(renderer,scene,camera){
let stufe=1,w=0,h=0,rt=null,ao=null,ao2=null,kette=[],G=new T.Vector2(),ort={raum:false,strom:true,regen:0,zeit:0},ist={strom:1,raum:0,regen:0,zeit:0},P={}
let halb=(b,H,o={})=>new T.WebGLRenderTarget(Math.max(1,b|0),Math.max(1,H|0),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false,...o})
const TIEF='uniform sampler2D tiefe;uniform vec4 lin;uniform vec2 px;float zl(vec2 u){float d=texture2D(tiefe,u).r;return lin.x*lin.y/(lin.y-d*(lin.y-lin.x));}vec3 ort(vec2 u){u=(floor(u/px+.01)+.5)*px;float q=zl(u);return vec3((u*2.-1.)*lin.zw*q,q);}\n'
function weg(){for(let r of [rt,ao,ao2,...kette])r?.dispose();rt?.depthTexture?.dispose();rt=ao=ao2=null;kette=[]}
function bauen(){weg();if(!w||!h||stufe<1)return
rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
let eins={type:T.UnsignedByteType,format:T.RedFormat};ao=halb(w/2,h/2,eins);ao2=halb(w/2,h/2,eins);for(let i=1,b=w/2,H=h/2;i<=5;i++,b/=2,H/=2)kette.push(halb(b,H))}
function passe(){if(P.end)return
let t=()=>({value:null}),p=()=>({value:new T.Vector2()}),lin={value:new T.Vector4()}
P.ao=pass(TIEF+`uniform float radius;void main(){float q=zl(v);if(q>150.){gl_FragColor=vec4(1.);return;}vec3 p=ort(v),a=ort(v+vec2(px.x,0.))-p,b=p-ort(v-vec2(px.x,0.)),c=ort(v+vec2(0.,px.y))-p,d=p-ort(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(dot(n,p)>0.)n=-n;
float w=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;float r=clamp(radius/q/lin.w*.5,px.y*3.,.12);
for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,e=w+float(i)*2.39996;vec2 o=vec2(cos(e)*lin.w/lin.z,sin(e))*r*sqrt(k);vec3 t=ort(v+o)-p;float l=length(t);s+=max(0.,dot(n,t)/(l+1e-4)-.12-.0015*q)*smoothstep(radius*1.6,radius*.4,l);}
gl_FragColor=vec4(mix(clamp(1.-s*.24,0.,1.),1.,smoothstep(60.,150.,q)));}`,{tiefe:t(),lin,px:p(),radius:{value:1.3}})
P.glatt=pass(TIEF+`uniform sampler2D a;void main(){float q=zl(v),s=0.,g=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 u=v+(vec2(x,y)+.5)*px;float w=1./(.02+abs(zl(u)-q)/q);s+=texture2D(a,u).r*w;g+=w;}gl_FragColor=vec4(s/g);}`,{tiefe:t(),lin,px:p(),a:t()})
P.ab=pass(`uniform sampler2D a;uniform vec2 px;uniform float schwelle;vec3 g(vec2 o){vec3 c=min(texture2D(a,v+o*px).rgb,vec3(12.));if(schwelle>0.){float m=max(c.r,max(c.g,c.b));c*=max(0.,m-schwelle)/max(m,1e-3)/(1.+.15*m);}return c;}void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(-1.))+g(vec2(1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.)))/8.,1.);}`,{a:t(),px:p(),schwelle:{value:0}})
P.auf=pass(`uniform sampler2D a;uniform vec2 px;vec3 g(vec2 o){return texture2D(a,v+o*px).rgb;}void main(){gl_FragColor=vec4((g(vec2(-1.,0.))+g(vec2(1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))/12.*1.+(g(vec2(-.5))+g(vec2(.5))+g(vec2(.5,-.5))+g(vec2(-.5,.5)))/6.,1.);}`,{a:t(),px:p()},{blending:T.AdditiveBlending,transparent:true})
P.end=pass(`uniform sampler2D a,ao,glanz;uniform vec2 px;uniform vec4 lage;uniform float mitAo,uhr;
vec3 k(vec3 c){return mix(c,.8+.2*(1.-exp(-(c-.8)/.2)),step(.8,c));}
vec3 ton(vec3 c){c=max(c,0.);float m=max(c.r,max(c.g,c.b)),f=k(vec3(m)).r;return mix(c*f/max(m,1e-4),k(c),smoothstep(.9,2.5,m)*.8);}// unten unverändert, oben filmische Schulter statt hartem Abschneiden
void main(){vec3 c=texture2D(a,v).rgb,n=texture2D(a,v+vec2(0.,px.y)).rgb,s=texture2D(a,v-vec2(0.,px.y)).rgb,o=texture2D(a,v+vec2(px.x,0.)).rgb,w=texture2D(a,v-vec2(px.x,0.)).rgb;
vec3 lo=min(c,min(min(n,s),min(o,w))),hi=max(c,max(max(n,s),max(o,w)));c=clamp(c+(c*4.-n-s-o-w)*.06,lo,hi);
float k=mix(1.,texture2D(ao,v).r,mitAo);float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(k,1.,smoothstep(.6,1.4,l));
c+=texture2D(glanz,v).rgb*.055*(1.+.5*lage.w);
l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.05-.22*lage.z);c*=mix(vec3(1.),vec3(.93,.98,1.06),lage.z*.7+lage.w*.5*(1.-lage.y));c*=mix(vec3(1.),vec3(.90,.97,1.10),(1.-lage.x)*.5*(1.-lage.y));
c=ton(c);vec2 q=v-.5;c*=1.-.20*smoothstep(.25,.75,dot(q,q)*1.6);
c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41667))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.05);
c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+uhr,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`,{a:t(),ao:t(),glanz:t(),px:p(),lage:{value:new T.Vector4(1,0,0,0)},mitAo:{value:1},uhr:{value:0}})}
let zug=(m,ziel)=>{tafel.material=m;renderer.setRenderTarget(ziel);renderer.render(buehne,auge)}
return {ort,
stufe(n){n=Math.max(0,Math.min(2,n|0));if(n!==stufe){stufe=n;bauen()}return stufe},
groesse(b,H){b=Math.round(b);H=Math.round(H);if(b!==w||H!==h){w=b;h=H;bauen()}},
/** dt in Sekunden */
render(dt=.016){
uhr.value=(uhr.value+dt)%3600;let f=Math.min(1,dt*3);ist.strom+=((ort.strom?1:0)-ist.strom)*f;ist.raum+=((ort.raum?1:0)-ist.raum)*Math.min(1,dt*12);ist.regen+=(ort.regen-ist.regen)*f;ist.zeit+=(ort.zeit-ist.zeit)*f;naesse.value=ist.regen
if(stufe<1||renderer.software){renderer.setRenderTarget(null);renderer.render(scene,camera);return}
renderer.getDrawingBufferSize(G);if(G.x!==w||G.y!==h){w=G.x;h=G.y;bauen()}if(!rt)bauen();passe()
let info=renderer.info,auto=info.autoReset,klar=renderer.autoClear;info.autoReset=false;info.reset();renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.autoClear=false
let ty=Math.tan(camera.fov*PI/360)/camera.zoom,lin=P.ao.uniforms.lin.value.set(camera.near,camera.far,ty*camera.aspect,ty),u=P.ao.uniforms
u.tiefe.value=rt.depthTexture;u.px.value.set(1/w,1/h);u.radius.value=1.4-.7*ist.raum;zug(P.ao,ao);u=P.glatt.uniforms;u.tiefe.value=rt.depthTexture;u.a.value=ao.texture;u.px.value.set(2/w,2/h);zug(P.glatt,ao2)
let von=rt;kette.forEach((k,i)=>{let q=P.ab.uniforms;q.a.value=von.texture;q.px.value.set(1/von.width,1/von.height);q.schwelle.value=i?0:.82;zug(P.ab,k);von=k})
for(let i=kette.length-1;i>0;i--){let q=P.auf.uniforms,k=kette[i];q.a.value=k.texture;q.px.value.set(1/k.width,1/k.height);zug(P.auf,kette[i-1])}
u=P.end.uniforms;u.a.value=rt.texture;u.ao.value=ao2.texture;u.glanz.value=kette[0].texture;u.px.value.set(1/w,1/h);u.lage.value.set(ist.strom,ist.raum,ist.regen,ist.zeit);u.uhr.value=(uhr.value*60|0)%8;zug(P.end,null)
renderer.autoClear=klar;info.autoReset=auto},
weg(){weg();for(let k in P)P[k].dispose()}}}
