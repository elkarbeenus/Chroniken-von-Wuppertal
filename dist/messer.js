// Abschnittsmesser: Rechenzeit des Prozessors je Bild und Abschnitt. Kostet fast nichts, läuft darum immer mit.
// let t=jetzt(); …; buche('Name',t)     Abschnitte mit ' · ' sind Teile eines größeren.   bildEnde(dauer) einmal je Bild.
const N=300,teile=new Map(),dauer=new Float32Array(N);let i=0,voll=0,ab=0
export const jetzt=()=>performance.now()
export function buche(name,t0){let p=teile.get(name);if(!p)teile.set(name,p=new Float32Array(N));p[i]+=performance.now()-t0}
/** Die schlimmsten Bilder der letzten Zeit: {um,dauer,teile:{Name:ms}} */
export const spitzen=[]
export let grenze=20
export const setzeGrenze=v=>{grenze=v}
/** dauer = Abstand zum vorigen Bild in ms */
export function bildEnde(ms){dauer[i]=ms;if(++ab>60&&ms>grenze){let l={};for(let [k,p] of teile)if(p[i]>.3)l[k]=+p[i].toFixed(1);spitzen.push({um:performance.now()|0,dauer:+ms.toFixed(1),teile:l});if(spitzen.length>40)spitzen.shift()}
i=(i+1)%N;if(voll<N)voll++;for(let p of teile.values())p[i]=0}
const wert=(p,q)=>{let l=Array.from(p.subarray(0,voll<N?voll:N)).sort((a,b)=>a-b);return l.length?l[Math.min(l.length-1,l.length*q|0)]:0}
/** Auswertung der letzten 300 Bilder, teuerste zuerst: [{name,mittel,p95,p99,max}], dazu erste Zeile "Bild gesamt" */
export function auswertung(){let z=(name,p)=>{let s=0;for(let k=0;k<voll;k++)s+=p[k];return {name,mittel:s/(voll||1),p95:wert(p,.95),p99:wert(p,.99),max:wert(p,1)}}
return [z('Bild gesamt',dauer),...[...teile].map(([k,p])=>z(k,p)).sort((a,b)=>b.p99-a.p99)]}
export function leeren(){voll=i=0;ab=60;dauer.fill(0);for(let p of teile.values())p.fill(0);spitzen.length=0}
