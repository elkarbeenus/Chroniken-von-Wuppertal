// Tankstellen, Werkstätten und Waschstraßen für alle Module: G.autoorte und Kartenmarken. Gebaut werden sie in hofbau.js.
import {ARTEN} from './hofbau.js'
export default G=>{let {W}=G,o=G.autoorte={tanken:[],werkstaetten:[],waschen:[]},laeden=[];G.marken??=[]
for(let h of W.hof.hoefe){let art=ARTEN[h.art],a=h.halt,id=art+'-'+h.nr,e={id,name:h.name,strasse:h.strasse,x:h.x,z:h.z,y:W.height(h.x,h.z),angle:h.w,halt:{x:a.x,z:a.z,y:W.ground(a.x,a.z),angle:a.angle},typ:h.typ}
if(h.typ===0){let [x,z]=h.von(-.35,10.4);e.shop={x,z,y:W.height(x,z),angle:h.w};laeden.push(e)}
o[art].push(e);G.marken.push({id,art:['tanke','werkstatt','waschen'][h.art],x:a.x,z:a.z,name:h.name})}
return {
bild(){W.hof.licht(G.S.welt.strom?G.S.welt.zeit==='tag'?1:.85:.1)},
aktion(){let {P}=G;if(P.mode!=='foot'||P.raum)return
for(let e of laeden){let s=e.shop;if(Math.abs(s.x-P.x)<2&&Math.hypot(s.x-P.x,s.z-P.z)<2){G.act('Reingehen · Laden der Tankstelle');if(G.tap.KeyE){G.enter('kiosk',s,e.name);G.tap.KeyE=0}return true}}}}}
