// Jeden Raum mit der E-Taste betreten und verlassen, danach Stand, Blick und Kamera prüfen; dazu 12 Ladentüren. Braucht --spiel
globalThis.WESTEND_AUTO=true
const {W,P,tap}=G,H=Math.hypot,ids=['bude','seb_bude','werkstatt','garten','kraehe_keller','halle','kiosk','markt','kneipe','klinik','polizei','umspannwerk','talwerk','buero_abschlepp']
const S=(n=1)=>{for(let i=0;i<n;i++)G.simulate(1/30)},FOTO=globalThis.FOTOS||[];let gut=0
async function probe(name,T,frei){let f=[],nx=Math.sin(T.angle),nz=-Math.cos(T.angle);let n=0;while(W.stream(T.x,T.z,60)&&n++<200)
G.land({x:T.x+nx*.4,z:T.z+nz*.4,angle:T.angle+Math.PI});S(6);for(let i=0;i<6;i++)G.zeichne(1/30);let txt=document.getElementById('aktion').textContent;if(T.id&&/auftrag|·/i.test(txt)&&!/Reingehen/.test(txt)){await sag('  '+name+': an der Tür hat Vorrang: '+txt);G.enter(T.id,T)}else{tap.KeyE=1;S(2)}if(!P.raum)return 'kam nicht hinein: '+txt
let r=P.raum;P.x=r.ausgang.x;P.z=r.ausgang.z;tap.KeyE=1;S(2);if(P.raum)return 'kam nicht hinaus'
S(20);let a=P.x-T.x+nx*.92,b=P.z-T.z+nz*.92,vor=a*nx+b*nz;if(W.houseAt(P.x,P.z))f.push('steht im Haus');if(vor<.5||H(P.x-T.x,P.z-T.z)>3)f.push('Abstand '+vor.toFixed(1))
if(Math.abs(P.y-W.ground(P.x,P.z))>.4)f.push('Höhe '+(P.y-W.ground(P.x,P.z)).toFixed(1));let w=Math.acos(Math.cos(P.yaw-T.angle))*57.3;if(w>95)f.push('Blick '+w.toFixed(0)+'° weg von der Straße')
let c=G.camera.position;G.zeichne?.(1/60);if(W.houseAt(c.x,c.z)&&c.y<W.houseAt(c.x,c.z).top)f.push('Kamera im Haus');if(H(c.x-P.x,c.z-P.z)<1.2)f.push('Kamera klebt '+H(c.x-P.x,c.z-P.z).toFixed(1))
let x=P.x,z=P.z;G.keys.KeyW=1;S(45);G.keys.KeyW=0;if(H(P.x-x,P.z-z)<2)f.push('kommt nicht weg '+H(P.x-x,P.z-z).toFixed(1));return f.join(', ')+(f.length?'':'ok')+' (Blick '+w.toFixed(0)+'°)'}
for(let id of ids){let e=await probe(id,G.tuer(id));if(e.startsWith('ok'))gut++;await sag(id+': '+e)}
let l=0,g2=0;for(let k=0;k<4000&&l<12;k++){let x=[-600,120,3520,-4754,2700][k%5]+Math.sin(k*2.4)*Math.sqrt(k)*6,z=[1300,1200,-250,3692,9550][k%5]+Math.cos(k*2.4)*Math.sqrt(k)*6,b=W.houseAt(x,z);if(!b?.shop||b.gesehen)continue;b.gesehen=1;let u=W.plan(b).laeden[0];if(!u)continue
let T=W.ladenTuer(u.x+u.nx,u.z+u.nz,u.y);if(!T)continue;l++;let e=await probe('Laden',T);if(e.startsWith('ok'))g2++;else await sag('Laden '+(T.x|0)+','+(T.z|0)+': '+e)}
await sag('Räume '+gut+'/'+ids.length+', Läden '+g2+'/'+l)
