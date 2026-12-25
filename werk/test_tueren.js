// Raumtüren (alle) prüfen: echte Wand, bündig, Bodenhöhe, Straße, 2 m frei, Fußweg, keine Hindernisse. Braucht --spiel
const {W,tuer,maerkte}=G,H=Math.hypot,ids=['bude','seb_bude','werkstatt','garten','kraehe_keller','halle','kiosk','markt','kneipe','klinik','polizei','umspannwerk','talwerk','buero_abschlepp']
let gut=0
for(let id of ids){let T=tuer(id),nx=Math.sin(T.angle),nz=-Math.cos(T.angle),f=[],b=null,ab=0;W.prep(T.x,T.z)
for(let d=0;d<2.5&&!b;d+=.02){b=W.houseAt(T.x-nx*d,T.z-nz*d);ab=d}
if(!b)f.push('keine Wand');else{let best=9,w=0,L=0,e=0;b.p.forEach((a,i)=>{let c=b.p[(i+1)%b.p.length],l=H(c[0]-a[0],c[1]-a[1]),t=((T.x-nx*ab-a[0])*(c[0]-a[0])+(T.z-nz*ab-a[1])*(c[1]-a[1]))/l,q=Math.abs((T.x-nx*ab-a[0])*(c[1]-a[1])-(T.z-nz*ab-a[1])*(c[0]-a[0]))/l;if(t>-.1&&t<l+.1&&q<best){best=q;w=Math.abs((c[0]-a[0])*nx+(c[1]-a[1])*nz)/l;L=l;e=Math.min(t,l-t)}})
let schraeg=Math.asin(Math.min(1,w))*180/Math.PI;if(schraeg>5)f.push('schräg '+schraeg.toFixed(0)+'°');if(e<.75)f.push('über Ecke '+e.toFixed(2))
let g=T.g.position,abst=(g.x-(T.x-nx*ab))*nx+(g.z-(T.z-nz*ab))*nz;if(Math.abs(abst)>.15)f.push('nicht bündig '+abst.toFixed(2))}
for(let s of [-.7,0,.7])for(let d of [.6,1.2,2])if(W.houseAt(T.x-nx*ab+nx*d-nz*s,T.z-nz*ab+nz*d+nx*s)){f.push('davor zu');s=9;break}
let g=W.ground(T.x,T.z);if(Math.abs(T.g.position.y-g)>.6)f.push('Höhe '+(T.g.position.y-g).toFixed(2))
let r=W.roadAt(T.x,T.z);if(!r||r.d>25)f.push('Straße weit '+(r?.d.toFixed(0)));else{let s=r.s,l=(s.bx-s.ax)**2+(s.bz-s.az)**2||1,t=Math.max(0,Math.min(1,((T.x-s.ax)*(s.bx-s.ax)+(T.z-s.az)*(s.bz-s.az))/l)),x=s.ax+(s.bx-s.ax)*t-T.x,z=s.az+(s.bz-s.az)*t-T.z,L=H(x,z);if((x*nx+z*nz)/L<.2)f.push('zeigt von Straße weg');for(let d=.6;d<L;d+=.4)if(W.houseAt(T.x+x*d/L,T.z+z*d/L)){f.push('Weg verbaut');break}}
for(let m of maerkte)for(let q of m.buden)if(H(q.x-T.x,q.z-T.z)<4)f.push('Bude davor')
let n=0;while(W.stream(T.x,T.z,150)&&n++<300);for(let p of W.parkedNear(T.x,T.z))if(H(p.x-T.x-nx*1.2,p.z-T.z-nz*1.2)<2.6)f.push('Auto davor')
// Hindernisse vor der Tür: Strahlen gegen die Ausstattung der Kacheln
let o=T.g.position,hit=0;G.scene.updateMatrixWorld?.();if(globalThis.STRAHL!==false){let {T:X}=await import('./world.js'),rc=new X.Raycaster();for(let s of [-.5,0,.5])for(let y of [.5,1.6]){rc.set(new X.Vector3(o.x+nx*2.6-nz*s,o.y+y+.2,o.z+nz*2.6+nx*s),new X.Vector3(-nx,0,-nz));rc.far=1.9;let h=rc.intersectObjects(G.scene.children.filter(c=>c.visible&&c.children.some(q=>q.userData.city)),true)[0];if(h)hit++}if(hit)f.push('Hindernis davor '+hit)}
if(!f.length)gut++;await sag(id+' ('+(T.x|0)+','+(T.z|0)+') '+(f.join(', ')||'ok')+(b?' H'+b.h.toFixed(0)+' A'+(b.area|0)+' L'+(b.shop||0):''))}
await sag('Raumtüren ok: '+gut+'/'+ids.length)
