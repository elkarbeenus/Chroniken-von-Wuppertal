// Fahrwerte messen: freie ebene Fläche ohne Häuser und Verkehr. Läuft mit altem und neuem wheel()
globalThis.WESTEND_AUTO=true
const {W,F,P,keys}=G,D=1/60,V=c=>Math.abs(c.speed)*3.6,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const Y=200;F.ground=()=>Y;F.floor=()=>Y;F.height=()=>Y;F.collide=()=>false;F.riverAt=()=>null;F.parked=()=>[]
let best=null;for(let x=-6500;x<7600;x+=100)for(let z=-3000;z<12000;z+=100){let h=W.height(x,z),m=0;for(let a=0;a<12;a++)for(let r of [60,130,220,300])m=Math.max(m,Math.abs(W.height(x+Math.sin(a*.5236)*r,z+Math.cos(a*.5236)*r)-h));if(!best||m<best.m)best={x,z,m}}
await sag('Messplatz '+JSON.stringify(best))
const flach=G.flach=v=>{if(W.height)for(let c of G.traffic)if(c!==G.getaway){c.live=false;c.x=1e6}}
let T=1e9;function neu(v=0,w=0){for(let k in keys)keys[k]=0;G.stellWagen({x:best.x,z:best.z,y:Y,angle:w});let c=P.car;c.speed=v;c.steer=0;c.gier=0;c.rutsch=0;c.luft=0;c.vy=0;c.drift=w;P.en=100;for(let t of G.traffic)if(t!==c)t.live=false;for(let p of G.peds)p.live=false;return c}
function lauf(sek,k,je){for(let x in keys)keys[x]=0;for(let x in k)keys[x]=k[x];let c=P.car;for(let t=0;t<sek;t+=D){for(let o of G.traffic)if(o!==c){o.live=true;o.stolen=true;o.speed=0;o.x=P.x+500;o.z=P.z;o.model.visible=false}G.simulate(D);P.heat=0;if(je?.(t+D,c)===false)break}for(let x in keys)keys[x]=0;return c}
for(let tb of [0,1]){let c=neu(),z={};lauf(16,{KeyW:1,ShiftLeft:tb},(t,c)=>{for(let g of [50,100,150])if(!z[g]&&V(c)>=g)z[g]=+t.toFixed(2)});await sag((tb?'mit Turbo':'ohne Turbo')+' 0-50/100/150 '+JSON.stringify(z)+' Spitze '+V(c).toFixed(0)+' km/h')}
{let c=neu(27.8),x=c.x,z=c.z,t0;lauf(6,{KeyS:1},(t,c)=>{if(c.speed<=.3){t0=t;return false}});await sag('Bremsen aus 100: '+t0?.toFixed(2)+' s, '+Math.hypot(c.x-x,c.z-z).toFixed(1)+' m')}
for(let v of [5,10,15,22,30,38]){let c=neu(v),a0,ts=0,schw=0,al=c.angle;lauf(3.2,{KeyD:1},(t,c)=>{c.speed=v;if(t>1){ts+=wrap(c.angle-al)}al=c.angle;schw=Math.abs(wrap(c.angle-(c.drift??c.angle)))});let w=ts/2.2;await sag(`Kreis bei ${(v*3.6).toFixed(0)} km/h: Radius ${(v/w).toFixed(1)} m, quer ${(v*w/9.81).toFixed(1)} g, Schräglauf ${(schw*57.3).toFixed(0)} Grad`)}
{// Drift: anfahren, Handbremse mit Lenkung 0.6 s, dann Gas und einlenken, dann gegenlenken
let c=neu(22),log=[];const S=(sek,k)=>{let m=0,g=0;lauf(sek,k,(t,c)=>{let s=wrap(c.angle-c.drift)*57.3;m=Math.max(m,Math.abs(s));g=s});log.push(`${JSON.stringify(k).replace(/"|:1|Key/g,'')} ${sek}s: max ${m.toFixed(0)} Ende ${g.toFixed(0)} Grad, ${V(c).toFixed(0)} km/h`)}
S(.6,{KeyW:1,KeyD:1,Space:1});S(2,{KeyW:1,KeyD:1});S(.5,{KeyW:1});S(.6,{KeyW:1,KeyA:1});S(1,{KeyW:1});await sag('Drift\n  '+log.join('\n  '))}
{let c=neu(22),m=0;lauf(4,{KeyD:1,Space:1},(t,c)=>{m=Math.max(m,Math.abs(wrap(c.angle-c.drift))*57.3)});await sag('Handbremse 4 s voll eingelenkt: größter Winkel '+m.toFixed(0)+' Grad, Rest '+V(c).toFixed(0)+' km/h')}
{// Sprung: künstliche Kuppe über F.ground (neues wheel) – alt nutzt W.ground, dort 0
let g=F.ground;F.ground=(x,z,y)=>{let d=best.z-z-60;return g(x,z,y)+(d>0&&d<14?d*.16:0)};for(let v of [14,20,28,36]){let c=neu(v),l=0,zu=0,z0;lauf(6,{KeyW:1},(t,c)=>{c.speed=Math.min(c.speed,v);let h=c.y-F.ground(c.x,c.z,c.y);if(h>.15){z0??=c.z;l=Math.max(l,Math.abs(c.z-z0));zu=Math.max(zu,h)}else if(z0!==undefined)return false});await sag(`Rampe 16 % bei ${(v*3.6).toFixed(0)}: ${l.toFixed(1)} m weit, ${zu.toFixed(1)} m hoch`)}F.ground=g}
{// Wand schräg streifen: Wand bei x = best.x+8
for(let gr of [10,25,45,80]){let w=gr/57.3;F.collide=(o,r)=>{if(o.x>best.x+8-r){o.x=best.x+8-r;return true}return false};let c=neu(20,w),v0,al;lauf(1.6,{KeyW:1});await sag(`Wand unter ${gr} Grad mit 72 km/h: danach ${V(c).toFixed(0)} km/h, Winkel zur Wand ${(wrap(c.angle)*57.3).toFixed(0)} Grad, ${(best.z-c.z).toFixed(0)} m weiter`)}F.collide=()=>false}
