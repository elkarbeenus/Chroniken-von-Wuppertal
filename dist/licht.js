// Licht, Luft und Bildaufbau: Himmelslicht aus einem kleinen Himmelswürfel, zwei Schattenstufen, Laternenlicht als Karte,
// Dunst nach Höhe, zeitliche Kantenglättung mit Hochrechnung, dynamische Auflösung, Belichtung und Tonwerte.
import {T,renderer,scene,sun} from './world.js'
import {jetzt,buche} from './messer.js'
const PI=Math.PI,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)

/** Schalter: jeder teure Effekt lässt sich im laufenden Spiel an- und ausstellen (Developer-Modus). Zahlen sind Regler. */
export const grafik={schatten:true,fernschatten:true,weicheSchatten:true,ao:true,spiegel:true,himmelslicht:true,laternen:true,nebel:true,relief:true,raeume:true,glaettung:true,schaerfe:true,leuchten:true,belichtung:true,wind:true,schnee:true,regler:true,ziel:60,kleinste:.6,fest:0}
export const grafikInfo={
schatten:{name:'Sonnenschatten',text:'Schatten rund um dich. Kostet viel.'},
fernschatten:{name:'Fernschatten',text:'Zweite, größere Schattenkarte für Straßenzüge bis rund 200 m.'},
weicheSchatten:{name:'Weiche Schattenkanten',text:'Die Kante wird weicher, je weiter das Hindernis weg ist.'},
ao:{name:'Dunkle Ecken',text:'Fugen, Ecken und Ränder werden dunkler, wo wenig Himmel hinkommt.'},
spiegel:{name:'Spiegelungen',text:'Pfützen, nasse Straßen und die Wupper spiegeln Häuser und Lichter.'},
himmelslicht:{name:'Himmelslicht',text:'Schattenseiten bekommen die Farbe des Himmels aus ihrer Richtung.'},
laternen:{name:'Laternenlicht',text:'Laternen und Scheinwerfer beleuchten Straße, Wände und Leute.'},
nebel:{name:'Dunst nach Höhe',text:'Dunst liegt im Tal dichter als auf den Bergen.'},
relief:{name:'Fassadentiefe',text:'Fensterlaibungen, Simse und Balkone mit echter Tiefe und eigenem Schatten.'},
raeume:{name:'Zimmer hinter Fenstern',text:'Räume mit Möbeln hinter den Scheiben.'},
glaettung:{name:'Zeitliche Kantenglättung',text:'Glättet Kanten und Flimmern über mehrere Bilder. Aus: vierfache Abtastung, braucht viel Speicher.'},
schaerfe:{name:'Nachschärfen',text:'Holt nach dem Glätten die Schärfe zurück.'},
leuchten:{name:'Lichthöfe',text:'Helle Lampen und Fenster überstrahlen leicht.'},
belichtung:{name:'Auge passt sich an',text:'Die Helligkeit stellt sich langsam auf dunkle und helle Orte ein.'},
wind:{name:'Wind in den Bäumen',text:'Blätter und Äste bewegen sich.'},
schnee:{name:'Schneedecke',text:'Bei Schneewetter werden Straßen, Dächer und Bäume weiß.'},
regler:{name:'Dynamische Auflösung',text:'Senkt die innere Auflösung kurz, wenn die Bildrate unter das Ziel fällt.'},
ziel:{name:'Zielbildrate',text:'Diese Bildrate hält der Regler.',min:30,max:144,schritt:5},
kleinste:{name:'Kleinste Auflösung',text:'So weit darf der Regler heruntergehen (Anteil je Kante).',min:.4,max:1,schritt:.05},
fest:{name:'Feste Auflösung',text:'Größer als 0 schaltet den Regler aus und hält diesen Anteil.',min:0,max:1,schritt:.05}}
/** Nur lesen: innere Auflösung, Zeit der Grafikkarte in ms (0 = Browser misst nicht), Bildzeit in ms */
export const grafikStand={skala:1,gpu:0,bild:16.7,breite:0,hoehe:0}

// ---------- Rechnen auf der Grafikkarte ----------
const flaeche=new T.BufferGeometry();flaeche.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));flaeche.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2))
const buehne=new T.Scene(),auge=new T.OrthographicCamera(-1,1,1,-1,0,1),tafel=new T.Mesh(flaeche);tafel.frustumCulled=false;buehne.add(tafel);buehne.matrixWorldAutoUpdate=false
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
export const pass=(fragmentShader,uniforms,mehr={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'precision highp sampler2D;varying vec2 v;\n'+fragmentShader,uniforms,depthTest:false,depthWrite:false,toneMapped:false,...mehr})
export function male(m,ziel,ebene=0){tafel.material=m;renderer.setRenderTarget(ziel,ebene);renderer.render(buehne,auge)}
let saat=90011,rausch
export function rauschen(){if(rausch)return rausch;let z=()=>((saat=Math.imul(saat,1664525)+1013904223>>>0)/4294967296),d=new Uint8Array(256*256*4);for(let i=0;i<d.length;i++)d[i]=z()*256;rausch=new T.DataTexture(d,256,256);rausch.wrapS=rausch.wrapT=T.RepeatWrapping;rausch.magFilter=T.LinearFilter;rausch.minFilter=T.LinearMipmapLinearFilter;rausch.generateMipmaps=true;rausch.needsUpdate=true;return rausch}

// ---------- Gemeinsame Werte aller Stoffe ----------
export const naesse={value:0},uhr={value:0}// Regen 0..1 und laufende Zeit
const leer1=new T.DataTexture(new Uint8Array(4),1,1);leer1.needsUpdate=true
const HF={type:T.HalfFloatType,depthBuffer:false}
const wuerfel=renderer.software?{texture:null}:new T.WebGLCubeRenderTarget(128,{...HF,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})
export const L={
uHimmel:{value:wuerfel.texture},// Himmel samt Boden als Würfel, grobe Stufen = weiches Licht
uSonne:{value:V3(.4,.4,-.8)},uStadt:{value:V3()},// Streulicht der Stadt bei Nacht
uLicht:{value:new T.Vector4(1,0,0,0)},// draußen, Laternen, nass, Schnee
uLuft:{value:new T.Vector4(.0003,.012,0,0)},// Dunst: Dichte, Abfall je m Höhe, Bezugshöhe, Himmelsfarbe statt Nebelfarbe
uBild:{value:new T.Vector4(0,0,1,1)},// Rauschversatz je Bild, Schärfe der Texturstufen, Fassadentiefe, Zimmer
uSchatten:{value:new T.Vector4(1,1,1,0)},// weich, fern, an
uLampen:{value:leer1},uLampenLage:{value:new T.Vector4(0,0,0,0)},uWind:{value:new T.Vector4(0,0,1,600)}}
/** Nur für Boden und Wasser: Bild und Tiefe des letzten Bildes zum Spiegeln */
export const S={uAltVP:{value:new T.Matrix4()},uAltBild:{value:leer1},uAltTief:{value:leer1},uAltInfo:{value:new T.Vector4(0,1,1,0)}}
export const SPIEGEL=`
uniform mat4 uAltVP;uniform highp sampler2D uAltBild,uAltTief;uniform highp vec4 uAltInfo;
// Strahl im letzten Bild verfolgen: 14 wachsende Schritte, danach dreimal halbieren
vec4 spiegelbild(vec3 P,vec3 R){if(uAltInfo.x<.5)return vec4(0.);vec4 a=uAltVP*vec4(P,1.),b=uAltVP*vec4(R,0.);float n=ign(gl_FragCoord.xy+3.7),t0=0.,t=.25*(.4+n);vec2 q=uAltInfo.yz;
for(int i=0;i<14;i++){vec4 c=a+b*t;if(c.w<.15)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float d=c.w-textureLod(uAltTief,u*q,0.).g;
if(d>0.&&d<.35+t*.5){float lo=t0,hi=t;for(int k=0;k<3;k++){float m=(lo+hi)*.5;vec4 e=a+b*m;vec2 w=e.xy/e.w*.5+.5;if(e.w>textureLod(uAltTief,w*q,0.).g)hi=m;else lo=m;}
c=a+b*hi;u=c.xy/c.w*.5+.5;vec2 r=smoothstep(vec2(.5),vec2(.40),abs(u-.5));return vec4(min(textureLod(uAltBild,u,0.).rgb,vec3(12.)),r.x*r.y);}
t0=t;t*=1.46;}
return vec4(0.);}
`

// ---------- Bausteine der Bibliothek anpassen: gilt für alle Lambert-, Phong- und einfachen Stoffe ----------
const B=T.ShaderChunk
B.common+=`
uniform highp samplerCube uHimmel;uniform highp sampler2D uLampen;uniform highp vec3 uSonne,uStadt;uniform highp vec4 uLicht,uLuft,uBild,uSchatten,uLampenLage,uWind;
float gRelief=1.,gOffen=1.,gDurch=0.;
vec3 welt3(vec3 a){return (vec4(a,0.)*viewMatrix).xyz;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p+uBild.x,vec2(.06711056,.00583715))));}
vec3 himmelslicht(vec3 N){vec3 c=textureLod(uHimmel,N,5.4).rgb*3.1416;return mix(vec3(dot(c,vec3(.25,.6,.15)))*vec3(1.03,1.,.95),c,.45)+uStadt;}
// Laternen: r = Stärke, g = Höhe, ba = Richtung zur Lampe, alles mit der Stärke gewichtet
vec3 laternen(vec3 P,vec3 N){if(uLicht.y<=0.)return vec3(0.);vec2 u=(P.xz-uLampenLage.xy)*uLampenLage.z,r=abs(u-.5);if(max(r.x,r.y)>.497)return vec3(0.);
vec4 t=textureLod(uLampen,u,0.);if(t.r<.003)return vec3(0.);vec3 l=vec3(t.b/t.r,t.g/t.r+uLampenLage.w-P.y,t.a/t.r);float n=dot(N,l)/(length(l)+.3);return vec3(1.,.70,.40)*(t.r*uLicht.y*max(0.,n*.82+.18)*smoothstep(-1.2,1.,l.y));}
`
{let a=B.lights_fragment_begin,i=a.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),j=a.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'),alt='irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );'
if(i<0||j<0||!a.includes(alt))console.error('Lichtbaustein passt nicht')
else B.lights_fragment_begin=(a.slice(0,i)+`#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
{DirectionalLight dl=directionalLights[0];getDirectionalLightInfo(dl,directLight);float nl=dot(geometryNormal,directLight.direction),da=gRelief;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
if(receiveShadow&&uSchatten.z>.5&&da>0.&&(nl>0.||gDurch>0.)&&directLight.color.r>.001)da*=schattenSonne(max(nl,.02));
#endif
directLight.color*=da;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
if(gDurch>0.){float d=max(dot(geometryViewDir,-directLight.direction),0.);reflectedLight.directDiffuse+=directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(1.05,1.12,.45)*gDurch*(max(-nl,0.)*.55+.9*d*d*d*d);}}
#endif
`+a.slice(j)).replace(alt,'{vec3 wN=welt3(geometryNormal);irradiance+=mix(getHemisphereLightIrradiance(hemisphereLights[ i ],geometryNormal),himmelslicht(wN),uLicht.x)*gOffen+laternen(welt3(geometryPosition)+cameraPosition,wN)*(.5+.5*gOffen);}')}
B.shadowmap_pars_fragment+=`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
// shadowRadius trägt die halbe Kantenlänge der Karte in Metern
float tiefeS(sampler2D m,vec2 u){return unpackRGBAToDepth(textureLod(m,u,0.));}
float schattenSonne(float nl){
vec3 a=vDirectionalShadowCoord[0].xyz;float w=ign(gl_FragCoord.xy)*6.2832,hang=min(sqrt(1.-nl*nl)/nl,5.),s=1.,e=max(abs(a.x-.5),abs(a.y-.5))*2.,n=smoothstep(.97,.88,e);mat2 D=mat2(cos(w),sin(w),-sin(w),cos(w));
if(n>0.){float m=.5/directionalLightShadows[0].shadowRadius,tx=1./directionalLightShadows[0].shadowMapSize.x,z=a.z+directionalLightShadows[0].shadowBias,r=1.6*tx;const float RG=899.;
if(uSchatten.x>.5){float g=.42*m,b=0.,k=0.;for(int i=0;i<5;i++){float f=float(i);vec2 o=D*vec2(cos(f*2.4),sin(f*2.4))*g*sqrt((f+.3)/5.);float d=tiefeS(directionalShadowMap[0],a.xy+o);if(d<z-length(o)/m*hang/RG){b+=d;k+=1.;}}
r=k<.5?tx*1.4:clamp((z-b/k)*RG*.021*m,1.4*tx,g);}
float su=0.;for(int i=0;i<8;i++){float f=float(i);vec2 o=D*vec2(cos(f*2.39996),sin(f*2.39996))*r*sqrt((f+.5)/8.);su+=step(z-length(o)/m*hang*.8/RG,tiefeS(directionalShadowMap[0],a.xy+o));}s=su/8.;}
if(n<1.){float q=1.;if(uSchatten.y>.5){vec3 b=vDirectionalShadowCoord[1].xyz;float e2=max(abs(b.x-.5),abs(b.y-.5))*2.;if(e2<.99){float tx=1./directionalLightShadows[1].shadowMapSize.x,z=b.z+directionalLightShadows[1].shadowBias;q=0.;for(int i=0;i<5;i++){float f=float(i);vec2 o=D*vec2(cos(f*2.39996),sin(f*2.39996))*2.1*tx*sqrt((f+.5)/5.);q+=step(z,tiefeS(directionalShadowMap[1],b.xy+o));}q=mix(q/5.,1.,smoothstep(.85,.99,e2));}}s=mix(q,s,n);}
return s;}
#endif
`
B.fog_pars_vertex=`#ifdef USE_FOG
varying vec3 vFogOrt;
#endif`
B.fog_vertex=`#ifdef USE_FOG
vFogOrt=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;
#endif`
B.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor;varying vec3 vFogOrt;uniform float fogDensity;
vec3 dunst(vec3 c,vec3 r){float l=length(r);vec3 d=r/max(l,.001);float t=uLuft.y*r.y,h=uLuft.x*l*exp(clamp(-uLuft.y*(cameraPosition.y-uLuft.z),-4.,2.))*(abs(t)>.001?(1.-exp(-clamp(t,-8.,8.)))/t:1.),q=fogDensity*l;
float f=1.-exp(-q*q-h);vec3 n=mix(fogColor,textureLod(uHimmel,vec3(d.x,max(d.y,.03),d.z),3.2).rgb,uLuft.w);return mix(c,n,f);}
#endif`
B.fog_fragment=`#ifdef USE_FOG
gl_FragColor.rgb=dunst(gl_FragColor.rgb,vFogOrt);
#endif`
// Tonwerte: draußen filmisch (weiche Schulter, satte Tiefen), drinnen wie gemalt
const TON=`
vec3 tonDrin(vec3 c){float m=max(c.r,max(c.g,c.b));vec3 k=mix(c,.8+.2*(1.-exp(-(c-.8)/.2)),step(.8,c));float f=m>.8?.8+.2*(1.-exp(-(m-.8)/.2)):m;return mix(c*f/max(m,1e-4),k,smoothstep(.9,2.5,m)*.8);}
vec3 kurve(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 tonAussen(vec3 c){c=max(c,0.);const mat3 a=mat3(.61,.072,.03,.34,.905,.115,.05,.023,.855),b=mat3(1.72,-.137,-.042,-.632,1.16,-.152,-.088,-.023,1.194);return clamp(b*kurve(a*c),0.,1.);}
`
B.tonemapping_pars_fragment=B.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',TON+'uniform float uBelichtung;uniform float uDrin;\nvec3 CustomToneMapping(vec3 color){return mix(tonAussen(color*uBelichtung),tonDrin(max(color,0.)),uDrin);}')
const bel={uBelichtung:{value:1},uDrin:{value:0}}
/** Gemeinsame Werte an einen Stoff hängen; eigene onBeforeCompile rufen das zuerst auf. */
export const grund=q=>{Object.assign(q.uniforms,L,bel)}
T.Material.prototype.onBeforeCompile=function(q){if(this.isShaderMaterial)Object.assign(q.uniforms,bel);else grund(q)}
renderer.toneMapping=T.CustomToneMapping
/** Alphakanal 0 = unbewegt: die zeitliche Glättung rechnet solche Flächen sicher zurück. */
export const RUHIG='#include <dithering_fragment>\ngl_FragColor.a=0.;'
const WEISS=`float weiss=uLicht.w*smoothstep(.35,.75,welt3(normal).y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.83,.88),weiss*.92);`
/** Ferne Landschaft: unbewegt, mit Schnee */
export function ruhig(m){m.onBeforeCompile=q=>{grund(q);q.fragmentShader=q.fragmentShader.replace('#include <dithering_fragment>',RUHIG).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+WEISS)};m.customProgramCacheKey=()=>'ruhig';return m}

// ---------- Himmel ----------
const HU='uniform vec3 zenit,rand,glut,wolke,sonne,bodenlicht;uniform float nacht,dicht,zeit;uniform highp sampler2D rn;\n'
const HIMMEL=`
vec3 himmelsfarbe(vec3 v,float scheibe){float h=max(v.y,0.),s=max(dot(v,sonne),0.);
vec3 c=mix(zenit,rand,pow(exp(-h*3.2),1.5));c=mix(c,rand*1.06,pow(1.-h,14.)*.6);
c+=glut*(pow(s,5.)*.35+pow(s,28.)*.55+pow(s,260.)*1.2)*(1.-h*.7);
c+=vec3(1.,.90,.72)*smoothstep(.99990,.99996,s)*(1.-nacht)*scheibe*(1.-smoothstep(.75,1.,dicht));
float mo=max(dot(v,normalize(vec3(-.4,.55,-.7))),0.);c+=vec3(.75,.82,.95)*(smoothstep(.99985,.99992,mo)*2.2+pow(mo,220.)*.10)*nacht*(1.-smoothstep(.6,1.,dicht)*.8);
return c;}
float rausch(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return textureLod(rn,(i+f+.5)/256.,0.).r;}
float fb(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<6;i++){if(i>=n)break;s+=a*rausch(p);p=mat2(.8,.6,-.6,.8)*p*2.03+17.3;a*=.5;}return s;}
vec3 wolken(vec3 c,vec3 v,int n){float h=max(v.y,0.);if(h<.004)return c;vec2 p=v.xz/(h+.14)*1.35+zeit*.0035;float s=max(dot(v,sonne),0.);
vec2 p1=p*1.5+2.*fb(p*.45,2);float f=fb(p1,n),deck=smoothstep(1.-dicht,1.42-dicht*.62,f+.26);if(deck<=0.)return c;
float l=fb(p1+sonne.xz*.22,3),licht=clamp((f-l)*2.4+.55,0.,1.4),dicke=smoothstep(.45,.95,f+dicht*.18);
vec3 w=mix(wolke*(.62+.75*licht),wolke*.52+zenit*.10,dicke*.6)+glut*(pow(s,6.)*.9*(1.-dicke)+.10);
return mix(c,w,deck*smoothstep(.0,.16,h)*.94);}
`
let hu=null,wuerfelM=null,seite=0,erst=true
/** Himmelskuppel: wird zuletzt gezeichnet, also nur dort gerechnet, wo er zu sehen ist. */
export function himmelBau(u){hu=u;u.rn={value:rauschen()};u.bodenlicht={value:new T.Color()}
wuerfelM=pass(HU+HIMMEL+`uniform int seite;void main(){vec2 q=v*2.-1.;vec3 d=seite==0?vec3(1.,-q.y,-q.x):seite==1?vec3(-1.,-q.y,q.x):seite==2?vec3(q.x,1.,q.y):seite==3?vec3(q.x,-1.,-q.y):seite==4?vec3(q.x,-q.y,1.):vec3(-q.x,-q.y,-1.);d=normalize(d);vec3 o=vec3(d.x,abs(d.y),d.z);
vec3 c=wolken(himmelsfarbe(o,0.),o,4);c=mix(c,bodenlicht,smoothstep(.02,-.12,d.y));gl_FragColor=vec4(min(c,vec3(8.)),1.);}`,{...u,seite:{value:0}})
let m=new T.Mesh(new T.SphereGeometry(880,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
fragmentShader:HU+'varying vec3 d;\n'+HIMMEL+`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=himmelsfarbe(v,14.);
if(nacht>.01){vec2 g=v.xz/(v.y+.45)*210.,i=floor(g),f=fract(g)-.5;float a=h2(i),r=length(f-vec2(h2(i+7.),h2(i+13.))*.6+.3);c+=vec3(.85,.92,1.)*step(.972,a)*smoothstep(.2,.03,r)*(.35+1.8*h2(i+3.))*nacht*smoothstep(.03,.3,h)*(1.-smoothstep(.45,.8,dicht));}
gl_FragColor=vec4(wolken(c,v,6),0.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));m.renderOrder=90;m.frustumCulled=false;m.castShadow=false;return m}
const c0=new T.Color(),c2=new T.Color()
function himmelswuerfel(){if(!wuerfelM)return
let h=hu.sonne.value,b=hu.bodenlicht.value,w=1+1.6*L.uLicht.value.w;c0.copy(hu.rand.value).lerp(hu.zenit.value,.4).multiplyScalar(.85);c2.copy(sun.color).multiplyScalar(sun.intensity/PI*Math.max(0,h.y));b.copy(c0).add(c2);b.r*=.26*w;b.g*=.24*w;b.b*=.20*w
for(let i=0;i<(erst?6:1);i++){seite=(seite+1)%6;wuerfelM.uniforms.seite.value=seite;male(wuerfelM,wuerfel,seite)}erst=false}
/** Nach einem Wetter- oder Zeitsprung den ganzen Himmel sofort neu rechnen */
export const himmelNeu=()=>erst=true

// ---------- Sonne: nahe und ferne Schattenkarte ----------
export const fern=new T.DirectionalLight(0xffffff,0)
fern.castShadow=true;fern.shadow.autoUpdate=false;fern.shadow.bias=-.00012;fern.shadow.normalBias=.16;sun.shadow.bias=-.00004;sun.shadow.normalBias=.035;scene.add(fern,fern.target)
renderer.shadowMap.type=T.BasicShadowMap
if(renderer.shadowMap.render){let alt=renderer.shadowMap.render;renderer.shadowMap.render=(...a)=>{let t=jetzt();alt.apply(renderer.shadowMap,a);buche('Zeichnen · Schatten',t)}}
const xa=V3(),ya=V3(),za=V3(),mitte=V3(),UP=V3(0,1,0),letzte=V3(1e9);let takt=0,fernS=0
function setze(l,s,x,y,z,h){let sh=l.shadow,c=sh.camera;if(c.right!==s||c.near!==1){Object.assign(c,{left:-s,right:s,top:s,bottom:-s,near:1,far:900});c.updateProjectionMatrix();sh.radius=s}
// Auf ganze Kartenpunkte runden, sonst kriechen die Schattenkanten beim Laufen
za.copy(h);za.y=Math.max(.22,za.y);za.normalize();xa.crossVectors(UP,za).normalize();ya.crossVectors(za,xa);mitte.set(x,y,z);let t=2*s/sh.mapSize.x,a=Math.round(mitte.dot(xa)/t)*t,b=Math.round(mitte.dot(ya)/t)*t,d=Math.round(mitte.dot(za))
l.target.position.set(0,0,0).addScaledVector(xa,a).addScaledVector(ya,b).addScaledVector(za,d);l.position.copy(l.target.position).addScaledVector(za,430);l.target.updateMatrixWorld()}
/** x,y,z = Mitte des Geschehens, nah/weit = halbe Kantenlängen in m, h = Richtung zur Sonne */
export function sonnenstand(x,y,z,yaw,nah,weit,h){let sx=Math.sin(yaw),sz=-Math.cos(yaw);setze(sun,nah,x+sx*nah*.55,y,z+sz*nah*.55,h)
let fx=x+sx*weit*.45,fz=z+sz*weit*.45;if(!grafik.fernschatten||!grafik.schatten)return;if(++takt%3===0||fernS!==weit||Math.hypot(fx-letzte.x,fz-letzte.z)>30){fernS=weit;letzte.set(fx,y,fz);setze(fern,weit,fx,y,fz,h);fern.updateMatrixWorld();fern.shadow.needsUpdate=true}}
export function schattenStufe(stufe){renderer.shadowMap.enabled=stufe>0;sun.castShadow=fern.castShadow=stufe>0
let m=[1024,2048,4096][stufe];for(let l of [sun,fern])if(l.shadow.mapSize.x!==m){l.shadow.mapSize.set(m,m);l.shadow.map?.dispose();l.shadow.map=null}fernS=0}

// ---------- Laternen: alle Lampen der Umgebung als Lichtkarte von oben, dazu Lichthöfe ----------
const kacheln=new Map(),KN=1024,PM=1.5,AUTOS=64;let neu=true,karte=null,lx=1e9,lz=1e9,karteAlt=true,warWagen=false
/** Lampen einer Kachel anmelden: [x,y,z, x,y,z, ...] in Metern (Höhe des Lampenkopfs); null = Kachel ist weg */
export function lampenKachel(k,liste){if(liste?.length)kacheln.set(k,liste);else if(!kacheln.delete(k))return;neu=true}
const punktG=new T.BufferGeometry(),autoG=new T.BufferGeometry()
autoG.setAttribute('position',new T.BufferAttribute(new Float32Array(AUTOS*9),3).setUsage(T.DynamicDrawUsage));autoG.setAttribute('vers',new T.BufferAttribute(new Float32Array(AUTOS*12),4).setUsage(T.DynamicDrawUsage));autoG.setDrawRange(0,0)
const DAZU={depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,toneMapped:false}
const karteM=new T.ShaderMaterial({uniforms:{lage:L.uLampenLage,groesse:{value:KN},auto:{value:0}},vertexShader:'attribute vec4 vers;uniform vec4 lage;uniform float groesse,auto;varying vec4 q;varying float r;void main(){vec2 u=(position.xz-lage.xy)*lage.z;r=auto>.5?vers.w:23.;gl_PointSize=2.*r*lage.z*groesse;q=vec4(auto>.5?vers.xyz:vec3(0.),position.y-lage.w);gl_Position=vec4(u*2.-1.,0.,1.);}',
fragmentShader:'varying vec4 q;varying float r;void main(){vec2 d=vec2(.5-gl_PointCoord.x,gl_PointCoord.y-.5)*2.*r;float l=dot(d,d)/(r*r);if(l>=1.)discard;float i=(1.-l)*(1.-l)/(1.+l*9.)*(q.y>0.?q.y:1.);gl_FragColor=vec4(1.,q.w,d.x+q.x,d.y+q.z)*i;}',depthTest:false,...DAZU})
const punkte=new T.Points(punktG,karteM),autoP=new T.Points(autoG,karteM),kb=new T.Scene(),kb2=new T.Scene();punkte.frustumCulled=autoP.frustumCulled=false;kb.add(punkte);kb2.add(autoP);kb.matrixWorldAutoUpdate=kb2.matrixWorldAutoUpdate=false
const hofM=new T.ShaderMaterial({uniforms:{hoehe:{value:900},staerke:{value:0},dicht:{value:0}},vertexShader:'uniform float hoehe,staerke,dicht;varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z-=.0004*gl_Position.w;float d=-p.z,g=hoehe*projectionMatrix[1][1]*(1.1+dicht*1.6)/max(d,.5);gl_PointSize=clamp(g,2.5,460.);a=staerke*smoothstep(1.,6.,d)*exp(-d*(.0016+dicht*.005))*min(1.,g/2.5)*(.55+.45*smoothstep(90.,20.,g));}',
fragmentShader:'varying float a;void main(){vec2 d=gl_PointCoord-.5;float l=length(d)*2.;if(l>1.)discard;float k=1.-l;gl_FragColor=vec4(vec3(1.,.70,.40)*a*(k*k*k*.55+exp(-l*l*46.)*1.6),0.);}',...DAZU})
const hoefe=new T.Points(punktG,hofM);hoefe.frustumCulled=false;hoefe.visible=false;hoefe.renderOrder=95;scene.add(hoefe)
/** Scheinwerfer: Liste aus {x,y,z,angle}; höchstens 64 Wagen */
export function scheinwerfer(liste){let p=autoG.attributes.position,v=autoG.attributes.vers,n=0;for(let c of liste){if(n>=AUTOS*3)break;let u=Math.sin(c.angle),w=-Math.cos(c.angle);for(let [d,r,s] of [[4.5,3.4,1.1],[9,5.6,.62],[16,8.5,.24]]){p.setXYZ(n,c.x+u*d,c.y+2.6,c.z+w*d);v.setXYZW(n,-u*d*.8,s,-w*d*.8,r);n++}}autoG.setDrawRange(0,n);p.needsUpdate=v.needsUpdate=true}
const kf=new T.Color()
function lampenkarte(x,y,z,an){
if(neu){neu=false;let n=0,o=0;for(let l of kacheln.values())n+=l.length;let a=new Float32Array(Math.max(3,n));for(let l of kacheln.values()){a.set(l,o);o+=l.length}punktG.dispose();punktG.setAttribute('position',new T.BufferAttribute(a,3));punktG.setAttribute('vers',new T.BufferAttribute(new Float32Array(a.length/3*4),4));punktG.setDrawRange(0,n/3);karteAlt=true}
hoefe.visible=an>0;if(!an)return
if(!karte){karte=new T.WebGLRenderTarget(KN,KN,{...HF,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});L.uLampen.value=karte.texture;karteAlt=true}
if(Math.hypot(x-lx,z-lz)>(karteAlt?2:70)){lx=Math.round(x/PM)*PM;lz=Math.round(z/PM)*PM;let g=KN*PM;L.uLampenLage.value.set(lx-g/2,lz-g/2,1/g,Math.round(y));karteAlt=true}
let wagen=autoG.drawRange.count>0;if(!karteAlt&&!wagen&&!warWagen)return;karteAlt=false;warWagen=wagen
let auto=renderer.autoClear,ka=renderer.getClearAlpha();renderer.getClearColor(kf);renderer.setClearColor(0,0);renderer.autoClear=true;karteM.uniforms.auto.value=0;renderer.setRenderTarget(karte);renderer.render(kb,auge)
renderer.autoClear=false;if(wagen){karteM.uniforms.auto.value=1;renderer.render(kb2,auge)}renderer.autoClear=auto;renderer.setClearColor(kf,ka)}

// ---------- Bild ----------
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r}
export function bild(renderer,scene,camera){
let stufe=1,w=0,h=0,rt=null,ao=null,ao2=null,alt=[],zi=0,kette=[],auge1=[],G=new T.Vector2(),P={},n=0,frisch=true,msaa=false
let ort={raum:false,strom:true,regen:0,zeit:0,schnee:0,laternen:0,belichtung:1,dunst:.0003,neblig:0,folgt:null},ist={strom:1,raum:0,regen:0,zeit:0,schnee:0,laternen:0,belichtung:1}
let altVP=new T.Matrix4(),VP=new T.Matrix4(),inv=new T.Matrix4(),zur=new T.Matrix4(),zur2=new T.Matrix4(),M=new T.Matrix4(),altKam=V3(1e9),altFolgt=V3(),delta=V3(),altRaum=null
let halb=(b,H,o={})=>new T.WebGLRenderTarget(Math.max(1,b|0),Math.max(1,H|0),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false,...o})
function weg(){for(let r of [rt,ao,ao2,...kette,...alt,...auge1])r?.dispose();rt?.depthTexture?.dispose();rt=ao=ao2=null;kette=[];alt=[];auge1=[];S.uAltBild.value=S.uAltTief.value=leer1;S.uAltInfo.value.x=0}
function bauen(){weg();if(!w||!h||stufe<1)return;msaa=!grafik.glaettung
rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:msaa?4:0,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
let zwei={format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter};ao=halb(w/2,h/2,zwei);ao2=halb(w/2,h/2,zwei);alt=[halb(w,h),halb(w,h)];auge1=[halb(1,1),halb(1,1)]
for(let i=1,b=w/2,H=h/2;i<=6;i++,b/=2,H/=2)kette.push(halb(b,H));frisch=true}
// gr = gerade benutzte Bildgröße (dynamische Auflösung ohne Neuanlegen der Bilder)
const TIEF=`uniform sampler2D tiefe;uniform vec4 lin,gr;
float zl(vec2 u){float d=texelFetch(tiefe,ivec2(clamp(u,vec2(0.),vec2(.99999))*gr.xy),0).r;return lin.x*lin.y/(lin.y-d*(lin.y-lin.x));}
vec3 ort(vec2 u){u=(floor(u*gr.xy)+.5)*gr.zw;float q=zl(u);return vec3((u*2.-1.)*lin.zw*q,q);}
`
function passe(){if(P.end)return
let t=()=>({value:null}),v2=()=>({value:new T.Vector2()}),v4=()=>({value:new T.Vector4()}),lin=v4(),gr=v4()
// Verdeckung nach Horizonten: zwei Schnitte, je Seite drei Proben
P.ao=pass(TIEF+`uniform float radius,an,dreh;void main(){vec2 m0=(floor(v*gr.xy-.5)+.5)*gr.zw;float q=zl(m0);if(q>180.||an<.5){gl_FragColor=vec4(1.,q,0.,1.);return;}
vec2 px=gr.zw;vec3 p=ort(m0),a=ort(m0+vec2(px.x,0.))-p,b=p-ort(m0-vec2(px.x,0.)),c=ort(m0+vec2(0.,px.y))-p,d=p-ort(m0-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)),V=normalize(-p);if(dot(n,V)<0.)n=-n;
float w=fract(52.9829189*fract(dot(gl_FragCoord.xy+dreh,vec2(.06711056,.00583715)))),w2=fract(w*7.31+.37),sum=0.,r=clamp(radius/q/lin.w*.5,px.y*4.,.16);
for(int s=0;s<2;s++){float f=(float(s)+w)*1.5707963;vec2 o=vec2(cos(f),sin(f));vec3 D=vec3(o,0.),oD=D-V*dot(D,V),ax=normalize(cross(D,V)),pn=n-ax*dot(n,ax);float ln=length(pn)+1e-5,cn=clamp(dot(pn,V)/ln,-1.,1.),g=sign(dot(oD,pn))*acos(cn);vec2 ho=vec2(-1.);
for(int k=0;k<3;k++){float m=(float(k)+w2)/3.;vec2 z=o*vec2(lin.w/lin.z,1.)*(r*m*m+px.y*1.2);for(int e=0;e<2;e++){vec3 u=ort(m0+(e==0?-z:z))-p;float l=length(u),c=dot(u,V)/max(l,1e-4);c=mix(-1.,c,clamp(1.25-l*l/(radius*radius)*1.25,0.,1.));if(e==0)ho.x=max(ho.x,c);else ho.y=max(ho.y,c);}}
float h1=g+max(-acos(ho.x)-g,-1.5707963),h2=g+min(acos(ho.y)-g,1.5707963);sum+=ln*.25*(-cos(2.*h1-g)+cn+2.*h1*sin(g)-cos(2.*h2-g)+cn+2.*h2*sin(g));}
gl_FragColor=vec4(mix(clamp(sum*.5,0.,1.),1.,smoothstep(70.,180.,q)),q,0.,1.);}`,{tiefe:t(),lin,gr,radius:{value:1.6},an:{value:1},dreh:{value:0}})
P.glatt=pass(`uniform sampler2D a;uniform vec2 rand;void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec2 m=texelFetch(a,i,0).rg;float s=0.,g=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 t=texelFetch(a,clamp(i+ivec2(x,y),ivec2(0),ivec2(rand)),0).rg;float w=1./(.015+abs(t.g-m.g)/m.g);s+=t.r*w;g+=w;}gl_FragColor=vec4(s/g,m.g,0.,1.);}`,{a:t(),rand:v2()})
// Zeitliche Glättung mit Hochrechnung auf die volle Bildgröße
P.zeit=pass(`uniform sampler2D a,tiefe,alt,ao;uniform vec4 gr,ganz,lin;uniform vec2 jit;uniform mat4 zur,zur2;uniform float frisch,mitAo,an,hellE;
vec3 yc(vec3 c){c=max(c,0.);c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 cy(vec3 c){float t=c.x-c.z;vec3 r=max(vec3(t+c.y,c.x+c.z,t-c.y),0.);return r/max(1.-max(r.r,max(r.g,r.b)),.004);}
vec3 frueher(vec2 u){vec2 q=u*ganz.xy,c=floor(q-.5)+.5,f=q-c,f2=f*f,f3=f2*f,w0=-.5*f3+f2-.5*f,w1=1.5*f3-2.5*f2+1.,w3=.5*f3-.5*f2,w2=1.-w0-w1-w3,w12=w1+w2,t0=(c-1.)*ganz.zw,t3=(c+2.)*ganz.zw,t12=(c+w2/w12)*ganz.zw;
vec4 r=vec4(textureLod(alt,vec2(t12.x,t0.y),0.).rgb,1.)*w12.x*w0.y+vec4(textureLod(alt,vec2(t0.x,t12.y),0.).rgb,1.)*w0.x*w12.y+vec4(textureLod(alt,t12,0.).rgb,1.)*w12.x*w12.y+vec4(textureLod(alt,vec2(t3.x,t12.y),0.).rgb,1.)*w3.x*w12.y+vec4(textureLod(alt,vec2(t12.x,t3.y),0.).rgb,1.)*w12.x*w3.y;return max(r.rgb/r.a,0.);}
void main(){vec2 p=v*gr.xy+jit;ivec2 i0=ivec2(p),gz=ivec2(gr.xy)-1;float k=1.;
if(mitAo>.5){float d=texelFetch(tiefe,clamp(i0,ivec2(0),gz),0).r,z=lin.x*lin.y/(lin.y-d*(lin.y-lin.x));vec2 q=v*gr.xy*.5-.5;ivec2 b=ivec2(floor(q));vec2 f=q-vec2(b);float s=0.,g=0.;for(int e=0;e<4;e++){ivec2 o=ivec2(e&1,e>>1);vec2 t=texelFetch(ao,clamp(b+o,ivec2(0),gz/2),0).rg;float w=((o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y)+.03)/(.02+abs(t.g-z)/z);s+=t.r*w;g+=w;}k=s/g;}
if(an<.5){vec3 c=textureLod(a,v*gr.xy*ganz.zw,0.).rgb;gl_FragColor=vec4(c*mix(k,1.,smoothstep(.7*hellE,1.8*hellE,dot(c,vec3(.21,.72,.07)))),1.);return;}
vec3 s=vec3(0.),m1=vec3(0.),m2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);float g=0.,g0=0.,best=2.,bew=0.;vec2 vor=vec2(0.);
for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 i=clamp(i0+ivec2(x,y),ivec2(0),gz);vec4 t=texelFetch(a,i,0);vec3 c=yc(t.rgb);vec2 d=vec2(i)+.5-p;float w=exp(-2.29*dot(d,d));s+=c*w;g+=w;g0=max(g0,w);m1+=c;m2+=c*c;lo=min(lo,c);hi=max(hi,c);bew=max(bew,t.a);float q=texelFetch(tiefe,i,0).r;if(q<best){best=q;vor=d;}}
vec3 c=s/g;m1/=9.;vec3 sd=sqrt(max(m2/9.-m1*m1,0.)),li=cy(m1);
if(k<.999){float e=mix(k,1.,smoothstep(.7*hellE,1.8*hellE,dot(li,vec3(.21,.72,.07)))),u=yc(li*e).x/max(yc(li).x,1e-5);c*=u;m1*=u;sd*=u;lo*=u;hi*=u;}
vec2 u=(p+vor-jit)*gr.zw;vec4 e=vec4(u*2.-1.,best*2.-1.,1.),r=zur*e;vec2 weg=u-(r.xy/r.w*.5+.5),ua=v-weg;vec3 h=yc(frueher(ua));
if(bew>.3){r=zur2*e;vec2 w2=u-(r.xy/r.w*.5+.5);vec3 h2=yc(textureLod(alt,v-w2,0.).rgb),q1=(h-m1)*vec3(1.,.6,.6),q2=(h2-m1)*vec3(1.,.6,.6);if(dot(q2,q2)<dot(q1,q1)){h=h2;weg=w2;ua=v-w2;}}
float tempo=length(weg*ganz.xy),ga=mix(1.5,1.,clamp(tempo*.08,0.,1.));lo=max(lo,m1-ga*sd);hi=min(hi,m1+ga*sd);
vec3 mi=(lo+hi)*.5,ha=(hi-lo)*.5+1e-4,dq=abs(h-mi)/ha;float mx=max(dq.x,max(dq.y,dq.z));if(mx>1.)h=mi+(h-mi)/mx;
float al=mix(.075,.16,clamp(tempo*.05,0.,1.))*mix(.35,1.,g0);al=mix(al,min(1.,al*2.5),bew*.5*clamp(tempo*.2,0.,1.));if(any(greaterThan(abs(ua-.5),vec2(.5)))||frisch>.5)al=1.;
gl_FragColor=vec4(cy(mix(h,c,al)),1.);}`,{a:t(),tiefe:t(),alt:t(),ao:t(),gr,lin,ganz:v4(),jit:v2(),zur:{value:zur},zur2:{value:zur2},frisch:{value:1},mitAo:{value:1},an:{value:1},hellE:{value:1}})
P.ab=pass(`uniform sampler2D a;uniform vec2 px;uniform float erst;vec3 g(vec2 o){vec3 c=min(texture2D(a,v+o*px).rgb,vec3(24.));if(erst>0.){float m=max(c.r,max(c.g,c.b));c/=1.+m*erst*.12;}return c;}void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(-1.))+g(vec2(1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.)))/8.,1.);}`,{a:t(),px:v2(),erst:{value:0}})
P.auf=pass(`uniform sampler2D a;uniform vec2 px;vec3 g(vec2 o){return texture2D(a,v+o*px).rgb;}void main(){gl_FragColor=vec4(((g(vec2(-1.,0.))+g(vec2(1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))/12.+(g(vec2(-.5))+g(vec2(.5))+g(vec2(.5,-.5))+g(vec2(-.5,.5)))/6.)*.85,1.);}`,{a:t(),px:v2()},{blending:T.AdditiveBlending,transparent:true})
P.mess=pass(`uniform sampler2D a,alt;uniform float k;void main(){float s=0.,g=0.;for(int y=0;y<8;y++)for(int x=0;x<8;x++){vec2 u=(vec2(x,y)+.5)/8.;float w=1.-.6*length(u-.5);s+=log(.02+dot(texture2D(a,u).rgb,vec3(.2126,.7152,.0722)))*w;g+=w;}gl_FragColor=vec4(mix(texture2D(alt,vec2(.5)).r,exp(s/g),k),0.,0.,1.);}`,{a:t(),alt:t(),k:{value:1}})
P.end=pass(TON+`uniform sampler2D a,glanz,mess;uniform vec2 px;uniform vec4 lage,stark;uniform float uhr;
void main(){vec3 c=texture2D(a,v).rgb;
if(stark.x>0.){vec3 n=texture2D(a,v+vec2(0.,px.y)).rgb,s=texture2D(a,v-vec2(0.,px.y)).rgb,o=texture2D(a,v+vec2(px.x,0.)).rgb,w=texture2D(a,v-vec2(px.x,0.)).rgb,lo=min(c,min(min(n,s),min(o,w))),hi=max(c,max(max(n,s),max(o,w)));
vec3 am=sqrt(clamp(min(lo,2./(1.+hi))/max(hi,1e-3),0.,1.));float ke=-dot(am,vec3(.3,.5,.2))*stark.x;c=clamp((c+(n+s+o+w)*ke)/(1.+4.*ke),lo*.75,hi*1.3);}
c=mix(c,texture2D(glanz,v).rgb*.30,stark.y);
float be=lage.x;if(stark.z>.5)be*=clamp(pow(.19/max(texture2D(mess,vec2(.5)).r*be,.004),.42),mix(.72,.94,lage.w),1.75);
float drin=lage.y;vec3 x=c*be;float l=dot(x,vec3(.2126,.7152,.0722));x=mix(vec3(l),x,1.02-.18*lage.z);
c=mix(tonAussen(x),tonDrin(c),drin);c*=mix(vec3(1.),vec3(.95,.985,1.04),lage.z*.6);
float hell=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(c*vec3(.93,.99,1.09),c*vec3(1.02,1.,.975),smoothstep(.0,.55,hell)),(1.-drin)*.55);
vec2 q=v-.5;c*=1.-.26*smoothstep(.22,.8,dot(q,q)*1.6);
c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41667))-.055,step(.0031308,c));
c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+uhr*5.588,vec2(.06711056,.00583715))))-.5)*(1.2+2.2*(1.-hell)*(1.-drin))/255.;gl_FragColor=vec4(c,1.);}`,{a:t(),glanz:t(),mess:t(),px:v2(),lage:v4(),stark:v4(),uhr:{value:0}})}
// Nahes von vorn nach hinten zeichnen, damit teure Fassaden nicht mehrfach gerechnet werden; Fernes nach Stoff, das spart Wechsel.
// Die Kacheln liegen alle im Ursprung, darum zählt die Hüllkugel und nicht die Lage des Netzes.
let kugel=V3(),weite=i=>{if(i.nr!==n){i.nr=n;let s=i.object.boundingSphere||i.geometry.boundingSphere;i.d=s?kugel.copy(s.center).applyMatrix4(i.object.matrixWorld).distanceTo(altKam)-s.radius*.7:0}return i.d}
renderer.setOpaqueSort((a,b)=>{let r=a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder;if(r)return r;let x=weite(a),y=weite(b),k=(y<220)-(x<220);return k||(x<220?x-y:a.material.id-b.material.id||x-y)||a.id-b.id})
let zug=(m,ziel)=>{tafel.material=m;renderer.setRenderTarget(ziel);renderer.render(buehne,auge)}
// Regler: hält die Zielbildrate über die innere Auflösung. Misst die Grafikkarte direkt, wenn der Browser das erlaubt.
let skala=1,mittel=0,fragen=[],offen=null,gemessen=false,ruhe=60,start=null,bildAlt=0,gl=renderer.getContext?.(),ext=gl?.getExtension?.('EXT_disjoint_timer_query_webgl2')
function abholen(){while(fragen.length){let q=fragen[0];if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break;fragen.shift();if(!gl.getParameter(ext.GPU_DISJOINT_EXT)){let ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;if(ms>.05&&ms<400){grafikStand.gpu=gemessen?grafikStand.gpu+(ms-grafikStand.gpu)*.12:ms;gemessen=true}}gl.deleteQuery(q)}}
function regeln(){let jetzt=performance.now(),dt=jetzt-bildAlt;bildAlt=jetzt;if(dt<250)grafikStand.bild+=(dt-grafikStand.bild)*.08
if(grafik.fest>0)skala=Math.min(1,Math.max(.4,grafik.fest));else if(!grafik.regler)skala=1
else{let soll=1000/grafik.ziel,f=gemessen?soll*.84:soll*1.04,ms=gemessen?grafikStand.gpu:grafikStand.bild;mittel=mittel?mittel+(ms-mittel)*.1:ms;let unten=Math.min(1,Math.max(.4,grafik.kleinste))
if(--ruhe<0){if(mittel>f&&skala>unten){start??={s:skala,ms:mittel};skala=Math.max(unten,skala*Math.max(.93,Math.sqrt(f/mittel)));ruhe=14
// Bringt weniger Auflösung nichts, bremst nicht die Grafikkarte: zurück zur vollen Schärfe
if(!gemessen&&skala<start.s*.82){if(mittel>start.ms*.95){skala=start.s;ruhe=1200}start=null}}
else if(mittel<f*(gemessen?.8:.97)&&skala<1){skala=Math.min(1,skala*1.015);ruhe=20;start=null}}skala=Math.max(unten,skala)}
grafikStand.skala=skala}
return {ort,stand:grafikStand,
stufe(k){k=Math.max(0,Math.min(2,k|0));if(k!==stufe){stufe=k;bauen()}return stufe},
groesse(b,H){b=Math.round(b);H=Math.round(H);if(b!==w||H!==h){w=b;h=H;bauen()}},
/** Nächstes Bild ohne Vergangenheit rechnen (nach Schnitten und Sprüngen) */
schnitt(){frisch=true},
/** Alle weichen Übergänge sofort ans Ziel setzen */
sofort(){for(let k of ['regen','zeit','schnee','laternen','belichtung'])ist[k]=ort[k];ist.strom=ort.strom?1:0;frisch=true;himmelNeu()},
/** Alle Stoffe übersetzen, solange noch der Ladebildschirm steht: sonst steht das Bild, wenn ein Stoff zum ersten Mal auftaucht. proben = Netze, die erst später gebraucht werden */
vorwaermen(proben=[]){if(renderer.software||!renderer.compile)return;let g=new T.Group();g.position.copy(camera.position);g.position.y-=3;g.add(...proben);scene.add(g);let ziel=renderer.getRenderTarget();if(stufe>0){this.render(.001);renderer.setRenderTarget(rt)}else renderer.setRenderTarget(null)
{let z=renderer.getRenderTarget(),h=hoefe.visible,n=autoG.drawRange.count;autoG.setDrawRange(0,1);lampenkarte(camera.position.x,camera.position.y,camera.position.z,1);autoG.setDrawRange(0,n);hoefe.visible=h;renderer.setRenderTarget(z)}// Lampenkarte gibt es sonst erst bei Nacht
renderer.compile(scene,camera);for(let p of renderer.info.programs)p.getUniforms();renderer.setRenderTarget(ziel);this.render(.001);scene.remove(g);frisch=true},
/** dt in Sekunden */
render(dt=.016){
let f=Math.min(1,dt*3),g=grafik;uhr.value=(uhr.value+dt)%3600;ist.strom+=((ort.strom?1:0)-ist.strom)*f;ist.raum=ort.raum?1:0;ist.regen+=(ort.regen-ist.regen)*Math.min(1,dt*.8);ist.zeit+=(ort.zeit-ist.zeit)*f;ist.schnee+=(ort.schnee-ist.schnee)*Math.min(1,dt*.5);ist.laternen+=(ort.laternen-ist.laternen)*f;ist.belichtung+=(ort.belichtung-ist.belichtung)*f;naesse.value=ist.regen
if(renderer.software){renderer.setRenderTarget(null);renderer.render(scene,camera);return}
let info=renderer.info,auto=info.autoReset,klar=renderer.autoClear,lam=ist.raum||!g.laternen||ist.laternen<.01?0:ist.laternen,kp=camera.position,sch=stufe>0&&g.schatten&&!ist.raum;info.autoReset=false;info.reset();camera.updateMatrixWorld()
L.uLicht.value.set(ist.raum||!g.himmelslicht?0:1,lam,ist.regen,g.schnee?ist.schnee:0);L.uLuft.value.x=g.nebel&&!ist.raum?ort.dunst:0;L.uLuft.value.w=ist.raum?0:.85;if(hu){L.uSonne.value.copy(hu.sonne.value).normalize();let z=ist.zeit*ist.zeit*(.05+(.33+.15*ist.regen)*ist.strom);L.uStadt.value.set(z,z*.95,z*1.02)}
L.uSchatten.value.set(g.weicheSchatten?1:0,g.fernschatten?1:0,sch?1:0,0);sun.shadow.autoUpdate=sch
L.uWind.value.x=uhr.value;L.uWind.value.y=g.wind?1:0;hofM.uniforms.hoehe.value=(rt?rt.height*skala:renderer.domElement.height)*.5;hofM.uniforms.staerke.value=lam*1.1;hofM.uniforms.dicht.value=Math.max(ist.regen,ist.schnee*.6,ort.neblig||0)
if(ist.raum)hoefe.visible=false;else{himmelswuerfel();let q=ort.folgt||kp;lampenkarte(q.x,q.y,q.z,lam)}
bel.uBelichtung.value=ist.belichtung;bel.uDrin.value=ist.raum
if(stufe<1){L.uBild.value.set(0,0,0,0);renderer.autoClear=true;renderer.setRenderTarget(null);renderer.render(scene,camera);renderer.autoClear=klar;info.autoReset=auto;return}
renderer.getDrawingBufferSize(G);if(G.x!==w||G.y!==h){w=G.x;h=G.y;bauen()}if(!rt||msaa===g.glaettung)bauen();passe()
if(ext){abholen();if(fragen.length<4){offen=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,offen)}}regeln()
let taa=!msaa,rb=Math.max(2,Math.round(w*skala)),rh=Math.max(2,Math.round(h*skala));n++;grafikStand.breite=rb;grafikStand.hoehe=rh
if(altRaum!==ist.raum||kp.distanceTo(altKam)>9)frisch=true;altRaum=ist.raum;altKam.copy(kp)
// Matrizen ohne Versatz merken, dann das Bild um Bruchteile eines Punktes verschieben
VP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);if(frisch)altVP.copy(VP);inv.copy(VP).invert();zur.multiplyMatrices(altVP,inv);let fo=ort.folgt||kp;delta.set(fo.x,fo.y,fo.z).sub(altFolgt);altFolgt.set(fo.x,fo.y,fo.z);if(delta.length()>9)delta.set(0,0,0);M.makeTranslation(-delta.x,-delta.y,-delta.z);zur2.multiplyMatrices(altVP,M).multiply(inv)
let phasen=skala<.99?24:12,jx=taa?halton(n%phasen+1,2)-.5:0,jy=taa?halton(n%phasen+1,3)-.5:0,pe=camera.projectionMatrix.elements,p8=pe[8],p9=pe[9];pe[8]-=2*jx/rb;pe[9]-=2*jy/rh;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
L.uBild.value.set(taa?n%32*5.588238:0,taa?Math.log2(skala)-.45:0,g.relief?1:0,g.raeume?1:0);S.uAltVP.value.copy(altVP);S.uAltInfo.value.x=g.spiegel&&!frisch?1:0
renderer.autoClear=true;rt.viewport.set(0,0,rb,rh);renderer.setRenderTarget(rt);{let t=jetzt();renderer.render(scene,camera);buche('Zeichnen · Stadt',t)}renderer.autoClear=false
pe[8]=p8;pe[9]=p9;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
let ty=Math.tan(camera.fov*PI/360)/camera.zoom,hb=Math.max(1,rb>>1),hh=Math.max(1,rh>>1),u=P.ao.uniforms;u.lin.value.set(camera.near,camera.far,ty*camera.aspect,ty);u.gr.value.set(rb,rh,1/rb,1/rh);u.tiefe.value=rt.depthTexture;u.radius.value=ist.raum?.7:1.9;u.an.value=g.ao?1:0;u.dreh.value=taa?n%16*5.588238:0;ao.viewport.set(0,0,hb,hh);zug(P.ao,ao)
u=P.glatt.uniforms;u.a.value=ao.texture;u.rand.value.set(hb-1,hh-1);ao2.viewport.set(0,0,hb,hh);zug(P.glatt,ao2)
let von=alt[zi],nach=alt[zi^=1];u=P.zeit.uniforms;u.a.value=rt.texture;u.tiefe.value=rt.depthTexture;u.alt.value=von.texture;u.ao.value=ao2.texture;u.ganz.value.set(w,h,1/w,1/h);u.jit.value.set(jx,jy);u.frisch.value=frisch?1:0;u.mitAo.value=g.ao?1:0;u.an.value=taa?1:0;u.hellE.value=1/ist.belichtung;zug(P.zeit,nach)
S.uAltBild.value=nach.texture;S.uAltTief.value=ao2.texture;S.uAltInfo.value.y=hb/ao2.width;S.uAltInfo.value.z=hh/ao2.height;altVP.copy(VP)
if(g.leuchten){let q=nach;kette.forEach((k,i)=>{let z=P.ab.uniforms;z.a.value=q.texture;z.px.value.set(1/q.width,1/q.height);z.erst.value=i?0:ist.belichtung;zug(P.ab,k);q=k})
for(let i=kette.length-1;i>0;i--){let z=P.auf.uniforms,k=kette[i];z.a.value=k.texture;z.px.value.set(1/k.width,1/k.height);zug(P.auf,kette[i-1])}}
if(g.belichtung&&!ist.raum){auge1.reverse();u=P.mess.uniforms;u.a.value=nach.texture;u.alt.value=auge1[1].texture;u.k.value=frisch?1:1-Math.exp(-dt*1.3);zug(P.mess,auge1[0])}
u=P.end.uniforms;u.a.value=nach.texture;u.glanz.value=kette[0].texture;u.mess.value=auge1[0].texture;u.px.value.set(1/w,1/h);u.lage.value.set(ist.belichtung,ist.raum,ist.regen,ist.zeit);u.stark.value.set(g.schaerfe?(taa?.105+.05*(1-skala):.05):0,g.leuchten?(ist.raum?.05:.055+.03*ist.zeit+.03*hofM.uniforms.dicht.value):0,g.belichtung&&!ist.raum?1:0,0);u.uhr.value=n%8;zug(P.end,null)
if(offen){gl.endQuery(ext.TIME_ELAPSED_EXT);fragen.push(offen);offen=null}
frisch=false;renderer.autoClear=klar;info.autoReset=auto},
weg(){weg();for(let k in P)P[k].dispose()}}}
