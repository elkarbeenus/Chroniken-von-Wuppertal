// WUPPERTAL LEBT – Klang. Alles entsteht live per WebAudio: keine Dateien, keine Samples von außen, alle Stücke selbst geschrieben.
// Aufbau: 1 Instrumente (werden einmal in Puffer gerechnet) · 2 Stücke (Noten als Text) · 3 werk(ac): Mischpult, Taktgeber, Geräusche · 4 Exporte
export const klang={on:true,music:true,titel:''}
const {sin,cos,exp,PI,min,max,floor,abs,tanh,sqrt}=Math,TAU=PI*2,SR=32000,DR=44100
const hz=m=>440*2**((m-69)/12),klemm=(x,a,b)=>x<a?a:x>b?b:x
let saat=7;const zuf=()=>{saat=saat+0x6D2B79F5|0;let t=Math.imul(saat^saat>>>15,1|saat);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rau=()=>zuf()*2-1

// ---------- 1 Instrumente ----------
const I={} // name -> [{m:Grundton,b:AudioBuffer}]
function puffer(sr,...k){let b=new AudioBuffer({numberOfChannels:k.length,length:k[0].length,sampleRate:sr});k.forEach((d,i)=>b.copyToChannel(d,i));return b}
const lege=(n,m,b,loop)=>(I[n]=I[n]||[]).push({m,b,loop})
function spitze(d,ziel=.8){let p=0;for(let x of d)p=max(p,abs(x));if(p)for(let i=0;i<d.length;i++)d[i]*=ziel/p;return d}
function fft(re,im){let n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
let c=new Float64Array(n/2),s=new Float64Array(n/2);for(let i=0;i<n/2;i++){c[i]=cos(TAU*i/n);s[i]=sin(TAU*i/n)}
for(let l=2;l<=n;l*=2){let h=l/2,st=n/l;for(let i=0;i<n;i+=l)for(let j=0,k=0;j<h;j++,k+=st){let a=i+j,b=a+h,x=re[b]*c[k]-im[b]*s[k],y=re[b]*s[k]+im[b]*c[k];re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
// Flächenklang: Obertöne als verschmierte Bänder im Spektrum, zurückgerechnet. Läuft nahtlos im Kreis und ist von selbst stereo.
function flaeche(name,m,profil,cent){let N=65536,f=hz(m),re=new Float64Array(N),im=new Float64Array(N)
for(let n=1;n*f<SR*.45;n++){let a=profil(n*f,n);if(a<2e-4)continue;let c=n*f*N/SR,b=max(.8,(2**(cent/1200)-1)*c),r=Math.ceil(b*2.5);a/=sqrt(b)
for(let k=floor(c)-r;k<=c+r+1;k++){if(k<1||k>=N/2)continue;let g=a*exp(-(((k-c)/b)**2));for(let q of [k,N-k]){let p=zuf()*TAU;re[q]=g*cos(p);im[q]=g*sin(p)}}}
fft(re,im);let e=0;for(let i=0;i<N;i++)e+=re[i]*re[i]+im[i]*im[i];e=.16/sqrt(e/N/2);let l=new Float32Array(N),R=new Float32Array(N);for(let i=0;i<N;i++){l[i]=re[i]*e;R[i]=im[i]*e}
lege(name,m,puffer(SR,l,R),true)}
// Angeschlagenes: Summe gedämpfter Teiltöne [Verhältnis, Stärke, Abklingen/s]
function anschlag(name,m,sek,teile,nach){let n=SR*sek|0,d=new Float32Array(n),f=hz(m)
for(let [v,a,r] of teile){let w=TAU*f*v/SR;if(w>2.8)continue;let q=exp(-r/SR),c=2*q*cos(w),y1=0,y2=-a*sin(w)/q,qq=q*q;for(let i=0;i<n;i++){let y=c*y1-qq*y2;d[i]+=y;y2=y1;y1=y}}
if(nach)nach(d,f);for(let i=0;i<48;i++)d[i]*=i/48;for(let i=0;i<1600;i++)d[n-1-i]*=i/1600;lege(name,m,puffer(SR,spitze(d)))}
const reihe=(n,f)=>Array.from({length:n},(_,i)=>f(i+1))
function rechne(name,m,sr,sek,f,z=.85){let n=sr*sek|0,d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=f(i/sr,i);for(let i=0;i<200;i++)d[n-1-i]*=i/200;lege(name,m,puffer(sr,spitze(d,z)))}
function tiefpass(fc,sr=DR){let y=0,k=1-exp(-TAU*fc/sr);return x=>y+=(x-y)*k}
const hochpass=(fc,sr=DR)=>{let l=tiefpass(fc,sr);return x=>x-l(x)}
function band(fc,bw,sr=DR){let r=exp(-PI*bw/sr),c=2*r*cos(TAU*fc/sr),a=0,b=0;return x=>{let y=(1-r)*x+c*a-r*r*b;b=a;a=y;return y}}
// Stimme aus Formanten: Schnüre [Zeit,F1,F2,F3,Ton,Zischen]
function stimme(name,m,sek,s,fall=0){let n=DR*sek|0,d=new Float32Array(n),ph=[0,.3,.55,.8,.13],de=[1,1.007,.992,1.014,.5],f0=hz(m),y=new Float64Array(6),k=0,hp=hochpass(2500),co=[[0,0,0],[0,0,0],[0,0,0]],to=0,zi=0,ge=[1,.75,.42],bw=[75,110,170]
for(let i=0;i<n;i++){let t=i/DR;if(i%32===0){while(k<s.length-2&&t>=s[k+1][0])k++;let a=s[k],b=s[k+1],u=klemm((t-a[0])/(b[0]-a[0]),0,1),v=j=>a[j]+(b[j]-a[j])*u;for(let j=0;j<3;j++){let r=exp(-PI*bw[j]/DR);co[j]=[(1-r),2*r*cos(TAU*v(j+1)/DR),r*r]}to=v(4);zi=v(5)}
let x=0,f=f0*(1+.012*sin(TAU*5.4*t)*min(1,t*4)-fall*t)/DR;for(let j=0;j<5;j++){ph[j]+=f*de[j];ph[j]-=floor(ph[j]);x+=ph[j]-.5}
let r=rau();x=x*to*.4+r*.03*to;let o=0;for(let j=0;j<3;j++){let c=co[j],z=c[0]*x+c[1]*y[j*2]-c[2]*y[j*2+1];y[j*2+1]=y[j*2];y[j*2]=z;o+=z*ge[j]*(j+1)}
d[i]=tanh(o*5)+hp(r)*zi*.25}
for(let i=0;i<300;i++)d[n-1-i]*=i/300;lege(name,m,puffer(DR,spitze(d)))}
const huegel=(f,...p)=>p.reduce((s,[c,b,a])=>s+a*exp(-(((f-c)/b)**2)),0)
const metall=(()=>{let f=[2050,3070,4150,5430,6790,8210];return t=>f.reduce((s,x,i)=>s+(((x*t+i*.17)%1)<.5?1:-1),0)/6})()
const BAU=[]
for(let m of [48,60,72]){
BAU.push(()=>flaeche('pad',m,(f,n)=>n**-1.5*(n%2?1:.6)*exp(-f/2200),26))
BAU.push(()=>flaeche('streich',m,(f,n)=>n**-.95*(.5+huegel(f,[320,140,.9],[950,350,.6],[2700,900,.7]))*exp(-f/5200),30))
BAU.push(()=>flaeche('chor',m,(f,n)=>n**-.35*(.02+huegel(f,[620,170,1],[1050,190,.65],[2650,330,.2],[3500,400,.1])),34))
BAU.push(()=>flaeche('saege',m,(f,n)=>n**-.9*exp(-f/6500),24))}
for(let m of [48,60,72,84]){
BAU.push(()=>rechne('rhodes',m,SR,2.8,t=>{let w=TAU*hz(m)*t,v=hz(m)/260;return exp(-t*(.8+v*.55))*(sin(w+1.5*exp(-t*3.2)/(.6+v*.4)*sin(w))+.16*exp(-t*2)*sin(2*w))+.2/(1+v)*exp(-t*16)*sin(w*(m>72?7:14)+.6*sin(w))},.7))
BAU.push(()=>anschlag('klavier',m,3.2,reihe(16,n=>[n*sqrt(1+.00045*n*n),n**-1.15*abs(sin(n*PI/7.6))+.004,(.55+n*.32)*(hz(m)/260)**.55]).flatMap(([v,a,r])=>[[v,a,r],[v*1.0009,a*.6,r*.6]]),d=>{let l=tiefpass(900,SR);for(let i=0;i<900;i++)d[i]+=l(rau())*.35*exp(-i/160)}))}
for(let m of [48,60,72]){
BAU.push(()=>anschlag('zupf',m,1.5,reihe(26,n=>[n*(1+(n%3-1)*.0007),1/n*(n%4?1:.35),2.2+n*1.5])))
BAU.push(()=>anschlag('holz',m,.8,[[1,1,7],[3.93,.45,16],[9.4,.16,34],[2,.12,9]]))}
for(let m of [72,84])BAU.push(()=>anschlag('glocke',m,2.6,[[1,1,1.7],[2.002,.5,2.6],[3.01,.3,4],[4.21,.22,6],[6.83,.13,11],[.5,.12,2]]))
for(let m of [74,84])BAU.push(()=>{let b=band(hz(m)*1.02,260,SR),p=0;rechne('pfeif',m,SR,2.6,t=>{p+=TAU*hz(m)*(1-.05*exp(-t*30)+.0085*sin(TAU*5.3*t)*klemm((t-.18)*3,0,1))/SR;return min(1,t*28)*(sin(p)+.1*sin(2*p)+.03*sin(3*p))+b(rau())*.5},.7)})
BAU.push(()=>anschlag('bass',36,1.8,reihe(12,n=>[n,n**-1.25*(n===1?1.2:1),1.1+n*.75]),d=>{for(let i=0;i<d.length;i++)d[i]=tanh(d[i]*1.1);for(let i=0;i<500;i++)d[i]+=rau()*.06*exp(-i/90)}))
BAU.push(()=>flaeche('reese',36,(f,n)=>n**-.8*exp(-f/1000),32))
BAU.push(()=>{let p=0;rechne('b808',33,DR,2.6,t=>{p+=TAU*55*(1+2.4*exp(-t*60))/DR;return tanh(2.1*exp(-t*1.25)*sin(p))*min(1,(2.6-t)*4)+.1*exp(-t*300)})})
BAU.push(()=>{let p=0,l=tiefpass(4000);rechne('kick',0,DR,.42,t=>{p+=TAU*(46+210*exp(-t*42))/DR;return tanh(1.9*exp(-t*9.5)*sin(p))+l(rau())*.5*exp(-t*320)},.95)
p=0;let l2=tiefpass(2200);rechne('kickbb',0,DR,.3,t=>{p+=TAU*(56+130*exp(-t*48))/DR;return tanh(2.6*exp(-t*15)*sin(p))+l2(rau())*.9*exp(-t*90)},.95)
p=0;rechne('kick4',0,DR,.34,t=>{p+=TAU*(50+330*exp(-t*55))/DR;return tanh(3.2*exp(-t*11)*sin(p))+rau()*.3*exp(-t*500)},.95)})
BAU.push(()=>{let h=hochpass(1400),b=band(1900,1500);rechne('snare',0,DR,.32,t=>{let r=rau();return .8*exp(-t*26)*sin(TAU*(188*t+1.1*(1-exp(-t*60))))+h(r)*.75*exp(-t*17)+b(r)*3*exp(-t*28)})
let h2=hochpass(700),l=tiefpass(6000);rechne('snarebb',0,DR,.3,t=>{let x=.9*exp(-t*22)*sin(TAU*(205*t+.8*(1-exp(-t*70))))+l(h2(rau()))*1.1*exp(-t*20);return Math.round(tanh(x*1.4)*60)/60})})
BAU.push(()=>{let b=band(1250,900),h=hochpass(900);rechne('clap',0,DR,.34,t=>{let e=0;for(let q of [0,.011,.023])if(t>=q)e+=exp(-(t-q)*170);if(t>.03)e+=.75*exp(-(t-.03)*17);return h(b(rau())*6+rau()*.25)*e})
let b2=band(1750,500);rechne('schnipp',0,DR,.18,t=>b2(rau())*4*(exp(-t*55)+(t>.012?exp(-(t-.012)*60):0)))
rechne('rim',0,DR,.09,t=>exp(-t*70)*(sin(TAU*1720*t)+.7*sin(TAU*810*t))+rau()*.2*exp(-t*400),.7)})
BAU.push(()=>{let h=hochpass(6500),h2=hochpass(6500),q=hochpass(6200),q2=hochpass(5000);rechne('hat',0,DR,.08,t=>h2(h(metall(t)+rau()*.7))*exp(-t*62),.7);rechne('hato',0,DR,.42,t=>q2(q(metall(t)+rau()*.8))*exp(-t*8.5),.7)
let s=band(6200,3000);rechne('shaker',0,DR,.12,t=>s(rau())*min(1,t*50)*exp(-t*36),.6)})
BAU.push(()=>{let h=hochpass(3200),n=DR*2.4|0,d=new Float32Array(n);for(let i=0;i<n;i++){let t=i/DR;d[i]=h(metall(t*.83)*.6+rau())*(exp(-t*2.1)+exp(-t*14)*.7)}spitze(d,.7);lege('crash',0,puffer(DR,d));let r=d.slice(0,DR*1.6|0).reverse();lege('rueck',0,puffer(DR,r))})
BAU.push(()=>{let p=0,l=tiefpass(700);rechne('tom',45,DR,.75,t=>{p+=TAU*(82+75*exp(-t*26))/DR;return tanh(1.7*exp(-t*5.5)*sin(p))+l(rau())*1.5*exp(-t*38)});p=0;let l2=tiefpass(180);rechne('wumms',0,DR,2,t=>{p+=TAU*(28+62*exp(-t*3.2))/DR;return exp(-t*2)*sin(p)+l2(rau())*3*exp(-t*4)})
let c=band(1900,500);rechne('knister',0,DR,2.9,()=>{let r=zuf();return c(r>.9996?rau()*30:0)+rau()*.012},.5);I.knister[0].loop=true})
BAU.push(()=>{let n=DR*2|0,d=new Float32Array(n),y=0,z=0;for(let i=0;i<n;i++){let u=i/n,f=TAU*(300+6500*u*u)/DR,x=rau();y+=f*z;z+=f*(x-y-.5*z);d[i]=z*u*u+(.12*u*u*sin(TAU*u*u*900))}lege('riser',0,puffer(DR,spitze(d,.7)))})
// Der Sprechchor: Wup-per-tal lebt
BAU.push(()=>{stimme('wup',50,.34,[[0,290,620,2200,.3,0],[.06,330,740,2300,1,0],[.24,340,800,2300,.9,0],[.3,320,700,2200,0,0],[.34,320,700,2200,0,0]]);stimme('per',53,.32,[[0,500,1100,2400,0,.9],[.025,560,1150,2450,.8,.1],[.07,620,1250,2500,1,0],[.22,580,1250,2500,.8,0],[.32,500,1200,2500,0,0]])})
BAU.push(()=>{stimme('tal',57,.36,[[0,600,1500,2700,0,1.3],[.035,680,1350,2600,.7,.3],[.08,760,1220,2600,1,0],[.22,730,1180,2600,.9,0],[.29,400,1050,2700,.5,0],[.36,350,1000,2700,0,0]]);stimme('lebt',55,.72,[[0,350,1050,2700,.45,0],[.07,400,1900,2650,1,0],[.46,400,2050,2700,.85,0],[.55,330,1500,2500,.1,0],[.58,330,1500,2500,0,0],[.6,330,1500,2500,0,1.2],[.65,330,1500,2500,0,0],[.72,330,1500,2500,0,0]])})
BAU.push(()=>{stimme('hey',52,.4,[[0,450,1500,2500,.1,.6],[.05,540,1750,2550,1,.1],[.18,430,2000,2650,.9,0],[.33,350,2150,2750,.3,0],[.4,350,2150,2750,0,0]],.35);stimme('oh',50,.8,[[0,420,800,2500,.3,0],[.05,480,850,2550,1,0],[.6,430,760,2500,.8,0],[.8,400,700,2500,0,0]],.05)})
let bereit=false
function baue(ms){let t=performance.now();while(BAU.length&&performance.now()-t<ms)try{BAU.shift()()}catch(e){console.warn('Klang',e)}bereit=!BAU.length;return bereit}
function hol(name,m){let z=I[name];if(!z)return null;let b=z[0];for(let x of z)if(abs(x.m-m)<abs(b.m-m))b=x;return b}

// ---------- 2 Stücke ----------
// Noten: a=Grundton der Tonleiter, b=zweite Stufe ... h=Oktave, Z Y X W = darunter, - hält, . Pause, | Takt. Zahlen 1-9 = Anschlagstärke.
// Hauptmotiv "Wup-per-tal lebt": drei Stufen hoch (3+3+2), dann die lange Note, die sich fallen lässt.
const HM='a--c--e-d----c--|c--d--c-a-------|a--c--e-h----g--|g--e--d-b-------',HD='a--c--e-d----c--|c--d--c-a-------|a--c--e-h-------|g--e--d-b-------'
const HV='h--e--d-b-------',HF='a--c--e-d----c--|................|a--c--e-h-------|................'
const HL='a-----c-----e---|d---------c-----|c-----d-----c---|a---------------|a-----c-----e---|h---------g-----|g-----e-----d---|b---------------' // doppelt so lang
const BR='e-------d---c---|f-------e---d---|g-------h---g---|b-----------....',LEITER={moll:[0,2,3,5,7,8,10],dur:[0,2,4,5,7,9,11],phryg:[0,1,3,5,7,8,10],dor:[0,2,3,5,7,9,10],harm:[0,2,3,5,7,8,11]}
const SCHLAG={
bb:{K:'kickbb',S:'snarebb',k:'9......6..8.....9..5......8..6..',s:'....9.......9.......9..2....9..3',h:'7.4.7.4.7.4.7.4.7.4.7.437.4.7.o.'},
bbh:{K:'kickbb',S:'snarebb',k:'9......6..8..5..9..6...5..8..6..',s:'....9..2....9......29..2....9..3',c:'....6.......6.......6.......6...',h:'8.5.8.5.8.538.5.8.5.8.5.8.r.8.o.',m:'..3...3...3...3.'},
trap:{k:'9.....7...5.....9..6......8.....',c:'........9.......',h:'7.5.7.5.7.r.7.5.7.5.t.5.7.5.7.q.'},
traph:{k:'9.....7...8..5..9..6..7...8..6..',s:'........9...............9.....3.',c:'........9.......',h:'8.5.8.r.8.5.t.5.8.5.8.5.q.5.8.r.',o:'..............6.',m:'4.4.4.4.4.4.4.4.'},
drill:{k:'9.....7...8.....9...6......8....',s:'........9...................9...',h:'8..6..5.8..r..5.8..6..t.8..6..q.',r:'...4......4..4..'},
drillh:{k:'9.....7...8..6..9...6..7...8..5.',s:'........9...................9..4',c:'........7...................7...',h:'8..6..r.8..6..5.8.t...5.8..6..q.',o:'..5...............5.............',r:'...4......4..4..'},
vier:{K:'kick4',k:'9...9...9...9...',c:'....8.......8...',o:'..7...7...7...7.',h:'4343434343434343'},
funk:{K:'kickbb',k:'9..5..7...8.....9..5...6..8..5..',c:'....9.......9...',S:'snarebb',s:'....6.......6...',h:'6.6.6.6.6.6.6.6.',m:'5353535353535353',o:'..............5.'},
lofi:{K:'kickbb',S:'snarebb',k:'8......5..7.....8..4......7.....',s:'....6.......6.......6.......6..2',h:'4.2.4.2.4.2.4.2.4.2.4.324.2.4.2.'},
wolke:{k:'9.........6.....9.....5.........',n:'........8.......',h:'5...4...5.r.4...5...4...5...t...',m:'..2...2...2...2.'},
flug:{k:'9.....8.....7...9.....8...7.7...',s:'....8.......8...',c:'....7.......7...',h:'6.4.6.4.6.4.6.4.6.4.6.r.6.4.6.4.',m:'4242424242424242',o:'..............5.'},
kampf:{k:'9..7..9...7.9...9..7..9.7.7.9.7.',s:'....9.......9..4....9..4....9.77',c:'....7.......7...',h:'8.6.8.r.8.6.8.6.8.6.t.6.8.6.q.6.',t:'..........................7..77.'},
boss:{K:'kick4',k:'9.....9...9.....9..9..9...9..9..',s:'........9...............9.....6.',c:'........8.......',t:'9..6..7.....6.779..6..7.9.9.6.77',h:'7.r.7.5.7.t.7.5.7.r.7.5.q.5.7.q.'},
puls:{k:'7...............7.........5.....',r:'....5..3....5...',m:'5.2.3.2.5.2.3.2.',h:'............3.2.'},
herz:{k:'6..4............',r:'............................3...'},
marsch:{k:'8.......8.......',s:'9.336.339.336.539.336.339.336677',t:'8.......8.....5.'}}
const FUELL=[{s:'5...6...7.7.8899',k:'9...9...9.......'},{t:'9.7.7.5.9.7.99.7',k:'9.......9.......',o:'............6...'},{k:'9...............',h:'7...........q.q.',y:'........9.......'},{s:'9...9...8.8.9999',c:'....8.......8...',h:'r.r.r.r.q.q.q.q.'}]
// Bausteine: ['akk',Instrument,Rhythmus,Lage,Töne] ['fl',Instrument,Lage,Töne] ['arp',Instrument,Folge,Lage] ['mel',Instrument,Noten,Lage] ['bass',Instrument,Folge,Lage] ['wort'] ['ruf',Muster] ['lang',Instrument]
const B8='0-----0...0-----0--0------0-.5g-',BD='0-----..0---....0---..0.....3-f-',BB='0--..0-.5.0--.7.0--0.--.5--.7-8.'
const S={
talkessel:{t:'Talkessel',bpm:90,sw:.27,g:45,m:'moll',a:[0,5,2,6],b:[5,3,0,4.5],form:'i4 s8 v4 h8 r8 h8 b8 h8',x:{
i:[0,['lang','knister'],['akk','rhodes','7-----..5---..4-',60,5],['mel','glocke',HF,24,.7]],
s:['bb',['lang','knister'],['akk','rhodes','7--..6-...5--...',60,5],['bass','bass',BB],['mel','zupf','....e-d-c---....|....e-f-e---....|....g-f-e---c---|..d-..b---......',24]],
v:['bb',['fl','streich',62,3],['akk','rhodes','7---....6---....',60,4],['bass','bass','0---..0-0---..5-'],['arp','zupf','0.2.3.2.4.3.2.1.',67]],
h:['bbh',['mel','pfeif',HM,36],['fl','streich',62,4],['akk','rhodes','8--..7-...7--.5.',60,5],['bass','bass',BB],['wort'],['ruf','............7...',4]],
r:['bb',['lang','knister'],['akk','klavier','7--..5-...6--...',62,4],['bass','bass',BB],['mel','rhodes','e---d-c-....c-d-|e-f-e---c-------|....g---f-e-d-c-|d---b-......Z-b-',36],['arp','zupf','..2...3...4...2.',72]],
b:['herz',{p:'b'},['fl','chor',62,3],['arp','klavier','0.1.2.3.4.3.2.1.',57],['mel','streich',BR,24],['bass','bass','0-------0-----5-']]}},
treppen:{t:'Ölbergtreppen',bpm:140,sw:.04,g:38,m:'moll',a:[0,5,2,6],b:[5,6,0,0],form:'i4 s8 w8 h8 s8 h8 b8 h8',x:{
i:[0,['arp','zupf','0..1..2.3..2..1.',64],['fl','pad',58,3],['mel','glocke',HF,36,.8]],
s:['trap',{p:'b'},['arp','zupf','0..1..2.3..2..1.',64],['bass','b808',B8],['fl','pad',58,4],['mel','holz','....h-g-e-------|....h-i-h---e---|....e-d-c-------|....c-d-e-g-e---',24]],
w:['trap',['arp','zupf','0..1..2.3..2..1.',64],['arp','glocke','4.......5...3...',72],['bass','b808',B8],['fl','chor',58,3]],
h:['traph',['mel','saege',HM,24],['mel','glocke',HM,36,.6],['fl','chor',60,3],['arp','zupf','0.1.2.3.4.3.2.1.',67],['bass','b808',B8],['ruf','........8.......',2]],
b:['wolke',{p:'b'},['akk','klavier','7-----6---------',60,4],['mel','pfeif',HL,48],['fl','streich',60,3],['bass','b808','0---------------']]}},
wuppertal:{t:'Wuppertal lebt',bpm:142,sw:0,g:40,m:'moll',a:[0,5,2,6],b:[3,0,5,4.5],form:'i8 s8 v4 h8 r8 v4 h8 b8 h8',x:{
i:[0,['fl','streich',58,3],['akk','klavier','8--7--6-8-------',59,3],['wort']],
s:['trap',['akk','streich','8-......6-......',58,3],['bass','b808',B8],['arp','holz','0..2..1.3..2..1.',64],['mel','klavier','e---..d-c---..b-|c---....a-------|e---..f-g---..e-|d---....b-------',24]],
v:['wolke',{p:'b'},['fl','chor',60,3],['arp','zupf','0.1.2.3.4.5.4.3.',64],['bass','b808','0-------0-------'],['mel','streich',BR,24]],
h:['traph',['wort'],['mel','saege',HM,24],['fl','chor',60,3],['akk','streich','9--8--7-8---..6-',62,3],['bass','b808',B8],['ruf','................9...............',4]],
r:['trap',['akk','rhodes','7-----..6-----..',60,4],['bass','b808',B8],['mel','zupf','e-e-..d-c-c-..b-|c---..a-c-d-c---|g-g-..f-e-e-..c-|d-d-..e-d---b---',24],['arp','glocke','......4.......5.',72]],
b:['marsch',{p:'b'},['fl','chor',58,3],['mel','streich',BR,24],['akk','klavier','8-------7-------',57,3],['bass','reese','0---------------']]}},
kaiserwagen:{t:'Kaiserwagen',bpm:143,sw:0,g:42,m:'phryg',a:[0,0,1,0],b:[5,5,1,0],form:'i4 s8 h8 r8 h8 b8 h8',x:{
i:[0,['arp','klavier','0..2..1.3..2..1.',66],['fl','chor',56,3]],
s:['drill',['arp','klavier','0..2..1.3..2..1.',66],['bass','b808',BD],['fl','pad',56,3]],
h:['drillh',['arp','klavier','0..2..1.3..2..4.',66],['mel','streich',HM.replace('g--e--d-b','g--e--d-a'),24],['bass','b808','0--g..0---..5-..0-----3-f-..0-g-'],['fl','chor',58,3],['ruf','............7...............7...',2]],
r:['drill',['akk','streich','7-......5-......',62,3],['mel','glocke','h--g--h---......|....e--d--c-....|h--g--i---h-....|e--d--b-a-------',24],['bass','b808',BD]],
b:['puls',{p:'b'},['fl','streich',58,3],['mel','klavier',HL,24],['bass','reese','0-------0-------']]}},
trasse:{t:'Nordbahntrasse',bpm:94,sw:.3,g:36,m:'moll',a:[0,3,6,2],b:[5,4.5,0,0],h:[0,5,2,6],form:'i4 s8 h8 r8 h8 b8 h8',x:{
i:['lofi',['lang','knister'],['akk','rhodes','7-...6--..5-....',62,5]],
s:['bb',['lang','knister'],['akk','rhodes','7-...6--..5-....',62,5],['bass','bass','0.0-..5-0--.7.5-0-..0-3-5--.4-5-'],['mel','zupf','..e-g-e-....d-e-|c---....d-c-Z-a-|..f-g-h-....g-f-|e---....c-d-....',36]],
h:['bbh',{p:'h'},['mel','zupf',HM,36],['mel','pfeif',HM,48,.55],['akk','rhodes','8-...7--..6-....',62,5],['bass','bass',BB],['fl','streich',60,3],['ruf','....7.......7...',4]],
r:['bb',['akk','klavier','7-...5--..6-..4-',62,5],['bass','bass','0.0-..5-0--.7.5-0-..0-3-5--.4-5-'],['mel','rhodes','h-g-e---..e-g-e-|d-c-d---....c-d-|e-..e-g-h---g-e-|d-..c-..Z---....',36]],
b:['lofi',{p:'b'},['fl','pad',60,4],['mel','pfeif',BR,48],['akk','rhodes','6-------5-------',60,5],['bass','bass','0-------5-------']]}},
buedchen:{t:'Büdchen bis halb drei',bpm:96,sw:.16,g:43,m:'dor',a:[0,3,0,3],b:[2,3,0,0],form:'i4 s8 h8 r8 h8 b8 h8',x:{
i:['funk',['bass','reese','0--.0.7-..0-5-7-'],['akk','rhodes','..6-..6-..6-..6-',62,4]],
s:['funk',['bass','reese','0--.0.7-..0-5-7-0--.0.3-..5-7-8-'],['akk','rhodes','..6-..6-..6-..6-',62,4],['mel','zupf','........e-d-c-a-|................|......c-d-e-g-e-|................',24]],
h:['funk',['bass','reese','0--.0.7-..0-5-7-0--.0.3-..5-7-8-'],['mel','saege',HM,36],['akk','rhodes','..7-..7-..7-..7-',62,4],['fl','pad',60,4],['wort'],['ruf','....7.......7...',2]],
r:['funk',['bass','reese','0--.0.7-..0-5-7-0--.0.3-..5-7-8-'],['akk','zupf','7..6..5.7..6..5.',67,3],['mel','rhodes','h---g-e---......|e-g-e-d-c---....|h---g-j---h-....|g-e-d-c-d---....',24]],
b:['lofi',{p:'b'},['fl','chor',60,4],['mel','saege','e-------g-------|f-------d-------|e---------------|c-------d-------',36,.8],['bass','reese','0-----5-7-------']]}},
vollgas:{t:'Vollgas durchs Tal',bpm:150,sw:0,g:47,m:'moll',a:[0,5,2,6],b:[5,6,0,0],form:'i8 s8 v4 h8 r8 v4 h8 b8 h8 h8',x:{
i:['vier',['bass','reese','..0-..0-..0-..0-'],['arp','zupf','0.12.01.0.12.31.',60]],
s:['vier',{p:'b'},['bass','reese','..0-..0-..0-..8-'],['arp','zupf','0.12.01.0.12.31.',60],['mel','holz','h-h-..g-..h-..e-|................|h-h-..g-..h-..j-|......h-g-e-....',24]],
v:['marsch',{p:'b'},['fl','saege',62,3],['arp','zupf','0123012301230123',66],['ruf','8.......8.......',1]],
h:['vier',['bass','b808','..0-..0-..0-..8-'],['mel','saege',HM,24],['mel','glocke',HM,36,.6],['akk','saege','..8-..8-..8-..8-',62,3],['fl','chor',60,3],['ruf','....8.......8...',2]],
r:['vier',['bass','reese','..0-..0-..0-..8-'],['akk','klavier','8--8--8---8-8---',62,3],['mel','zupf','e-ee..d-c-cc..b-|c-cc..d-c---a---|g-gg..f-e-ee..c-|d-dd..e-d---b---',36]],
b:[0,['fl','pad',60,4],['mel','klavier',HM,36],['fl','streich',57,3],['wort']]}},
regen:{t:'Regen überm Tal',bpm:78,sw:.24,g:41,m:'dur',a:[0,5,3,4],b:[3,2,1,4],form:'i4 s8 h8 r8 b8 h8',x:{
i:[0,['lang','knister'],['akk','rhodes','6-------4-----..',62,5]],
s:['lofi',['lang','knister'],['akk','rhodes','6--...5-..4-----',62,5],['bass','bass','0----.0-5-----..'],['mel','klavier','....e---g-e-....|....c-d-e-------|....f---e-c-....|d-----..b-------',24,.8]],
h:['lofi',['lang','knister'],['akk','rhodes','6--...5-..4-----',62,5],['bass','bass','0----.0-5-----7-'],['mel','pfeif',HD,36,.8],['fl','pad',60,4]],
r:['lofi',['lang','knister'],['arp','klavier','0.2.4.3.5.4.3.2.',62],['bass','bass','0----.0-5-----..'],['mel','glocke','........h---g---|........e-------|........h---j---|........i---g---',24,.7]],
b:['lofi',{p:'b'},['fl','streich',62,4],['akk','rhodes','6-------5-------',60,5],['bass','bass','0-------5-------'],['mel','rhodes','h---g---e-------|g---e---d-------|f---e---d---c---|d-------e-d-b---',24]]}},
daecher:{t:'Über den Dächern',bpm:124,sw:0,g:40,m:'moll',a:[0,5,2,6],b:[5,6,0,2],c:[3,5,0,6],form:'i4 s8 v4 h8 r8 h8 b8 h8',x:{
i:[0,{p:'b'},['fl','pad',60,4],['arp','zupf','0.2.4.2.5.4.2.1.',62]],
s:['flug',{p:'b'},['fl','pad',60,4],['arp','zupf','0.2.4.2.5.4.2.1.',62],['bass','reese','0-0-0-0-0-0-0-0-'],['mel','streich','c-------d---e---|d-------b-------|e-----------g---|e-------d-------',24]],
v:['marsch',{p:'c'},['fl','chor',60,3],['arp','zupf','0123212301232123',66],['bass','b808','0---------------']],
h:['flug',['mel','saege',HM,24],['mel','streich',HM,36,.8],['fl','chor',62,3],['arp','zupf','0.2.4.2.5.4.2.1.',67],['bass','b808','0--0--0-0--0--5-']],
r:['flug',{p:'b'},['akk','klavier','7--6--6---5-6---',62,4],['fl','pad',60,3],['bass','reese','0-0-0-0-0-0-0-0-'],['mel','glocke','g---..e-..g-h---|i---..h-..g-d---|e---..g-..h-j---|i---..h-..g-e---',24,.8]],
b:['wolke',{p:'c'},['fl','streich',60,3],['mel','pfeif',HL,36],['arp','klavier','0...2...4...2...',62],['bass','b808','0---------------']]}},
laube:{t:'Laube in Cronenberg',bpm:82,sw:.26,g:38,m:'dor',a:[0,3,0,3],b:[6,2,3,0],form:'i4 s8 h8 r8 b8 h8',x:{
i:[0,['lang','knister'],['akk','rhodes','6-----..4-----..',62,5]],
s:['lofi',['lang','knister'],['akk','rhodes','6--..5-..4----..',62,5],['bass','bass','0--...0-..5-7-..'],['mel','zupf','......e-g-e-d-..|c-----..........|......e-g-h-g-..|e-----..........',24,.8]],
h:['lofi',['lang','knister'],['akk','rhodes','6--..5-..4----..',62,5],['bass','bass','0--...0-..5-7-8-'],['mel','pfeif',HM,36,.75],['fl','pad',60,4]],
r:['lofi',['akk','zupf','6..5..4...5.4...',65,4],['bass','bass','0--...0-..5-7-..'],['mel','rhodes','e---....g-e-d-c-|d-------....a-c-|e---....h-g-e-g-|d-------........',36],['fl','pad',60,3]],
b:['lofi',{p:'b'},['fl','chor',60,4],['arp','rhodes','0..2..4...3...2.',62],['bass','bass','0-------5-------'],['mel','glocke','....g---....e---|....d-------....|....f---....g---|....e-------....',24,.7]]}},
asphalt:{t:'Faust auf Asphalt',bpm:150,sw:0,g:40,m:'harm',a:[0,0,5,4.5],b:[3,3,0,4.5],h:[0,5,0,4.5],form:'h8 s8 h8 r8 b8 h8',x:{
s:['kampf',['bass','b808','0--0--0...0-3-f-0--0--0.0-0-g---'],['akk','streich','8.......7..6....',62,3],['arp','holz','0010200130102001',52],['ruf','............7...',2]],
h:['kampf',{p:'h'},['bass','b808','0--0--0...0-3-f-0--0--0.0-0-g---'],['mel','saege','a--c--e-d----c--|c--d--c-a-------|a--c--e-h-------|'+HV,24],['akk','streich','9--8--7-..8-8...',62,3],['fl','chor',57,3],['ruf','8.......8.......',1]],
r:['drillh',['bass','reese','0-0.0-0.0-0.3-1.'],['arp','klavier','0.1.2.1.0.1.2.3.',57],['akk','streich','8-..8-..........',64,3]],
b:['marsch',{p:'b'},['fl','streich',62,3],['bass','reese','0000000000000000'],['arp','zupf','0123012301230123',60],['mel','chor',BR,24]]}},
waechter:{t:'Der Talwächter',bpm:156,sw:0,g:38,m:'harm',a:[0,5,3,4.5],b:[0,1,0,4.5],form:'i4 h8 s8 h8 b8 r8 h8',x:{
i:['marsch',['bass','reese','0---------------'],['fl','chor',57,3],['arp','streich','0010200100102001',57]],
s:['boss',{p:'b'},['bass','b808','0-----0---0---0-0--0--0-..0-f-..'],['arp','streich','0120120120120120',60],['akk','saege','9-..............',50,3]],
h:['boss',['bass','b808','0-----0---0---0-0--0--0-..0-g---'],['mel','saege','a--c--e-d----c--|c--d--c-a-------|a--c--e-h-------|'+HV,12],['mel','chor','a--c--e-d----c--|c--d--c-a-------|a--c--e-h-------|'+HV,24],['arp','streich','0010200130102001',62],['fl','chor',58,3],['ruf','................9...............',2]],
r:['boss',['bass','reese','0-0-0-0-0-0-0-0-'],['akk','streich','9--9--9-..9-9-..',62,3],['mel','glocke','h-------g-------|f-------e-------|f-------d-------|e-------b-------',24],['ruf','8.....8...8.....',1]],
b:['herz',{p:'b'},['fl','chor',60,3],['mel','klavier',HL,24],['bass','reese','0---------------'],['fl','streich',55,3]]}},
stromweg:{t:'Strom weg',bpm:70,sw:0,g:36,m:'moll',a:[0,5,3,4.5],b:[0,1,0,6],form:'i4 s8 h8 r8 b8 h4',x:{
i:[0,['fl','pad',54,3],['lang','knister']],
s:['herz',['fl','pad',54,3],['lang','knister'],['mel','glocke','....e-----......|................|......d---c-....|................',36,.7],['bass','b808','0---------......']],
h:['puls',['fl','pad',54,3],['fl','chor',58,3],['mel','klavier','a--c--e-d-------|................|a--c--e-d----c--|'+HV,24],['bass','b808','0-------0-----..']],
r:['herz',{p:'b'},['fl','streich',55,3],['arp','holz','0.....2.....1...',60],['bass','reese','0---------------']],
b:['puls',{p:'b'},['fl','pad',57,4],['arp','klavier','4...3...2...1...',66],['bass','b808','0---------......'],['mel','streich','e---------------|f---------------|e---------------|d---------------',24]]}},
tassen:{t:'Sechs Tassen Kaffee',bpm:66,sw:0,g:38,m:'moll',a:[0,5,2,6],b:[3,0,5,4.5],form:'i4 s8 h8 r8 b8 h8',x:{
i:[0,['arp','klavier','0...2...3...2...',57]],
s:[0,['arp','klavier','0...2...3...2...',57],['mel','klavier','e-------d---c---|c---------------|e-------f---g---|d-----------b---',36],['fl','pad',57,3]],
h:[0,['arp','klavier','0.1.2.3.4.3.2.1.',57],['mel','streich',HM,24],['fl','streich',57,3],['bass','bass','0-------5-------'],['mel','klavier',HM,36,.6]],
r:['herz',['akk','rhodes','6-------4-------',60,4],['mel','pfeif',HL,48,.6],['fl','pad',57,3],['bass','bass','0---------------']],
b:[0,{p:'b'},['fl','chor',60,3],['arp','klavier','0.1.2.3.4.3.2.1.',57],['mel','streich',BR,24],['bass','bass','0---------------']]}},
kueche:{t:'Küchentisch',bpm:76,sw:.12,g:43,m:'dur',a:[0,5,3,4],b:[3,4,2,5],form:'s8 h8 r8 b8',x:{
s:[0,['akk','rhodes','5-------4-------',60,5],['fl','pad',57,3]],
h:[0,['akk','rhodes','5-----..4-----..',60,5],['mel','klavier',HD,24,.6],['fl','pad',57,3],['bass','bass','0---------5-----']],
r:['lofi',['arp','rhodes','0.2.4...3.2.....',62],['fl','pad',57,4],['bass','bass','0-----5---------']],
b:[0,{p:'b'},['fl','streich',58,3],['arp','klavier','0...2...4...3...',62],['mel','glocke','e-------........|g-------........|e-------d-------|c---------------',36,.5]]}},
sohlen:{t:'Auf leisen Sohlen',bpm:112,sw:.08,g:40,m:'harm',a:[0,0,5,4.5],b:[3,0,1,4.5],form:'i4 s8 h8 r8 b8 h8',x:{
i:['puls',['bass','bass','0.....0...0.....']],
s:['puls',['bass','bass','0..0..5.0.0.3.f.'],['arp','holz','0..2..1.0..3..1.',60],['fl','pad',55,3]],
h:['puls',['bass','bass','0..0..5.0.0.3.f.'],['mel','zupf','a--c--e-d.......|c--d--c-a.......|a--c--e-f.......|'+HV,24],['arp','holz','0..2..1.0..3..1.',60],['akk','streich','............5...',64,3],['fl','streich',55,3]],
r:['puls',['bass','reese','0-0-0-0-0-0-0-0-'],['arp','klavier','....3.......2.1.',69],['fl','chor',55,3]],
b:['marsch',{p:'b'},['arp','streich','0101010101010101',60],['bass','bass','0.......0.......'],['mel','glocke','h-------g-------|e---------------|f-------d-------|e-------b-------',24,.7]]}},
feuerwerk:{t:'Feuerwerk',bpm:140,sw:0,g:36,m:'dur',a:[0,5,3,4],b:[3,4,5,4],form:'h8 s8 h8 b8 r8 h8',x:{
s:['trap',{p:'b'},['arp','glocke','0.2.4.2.3.4.5.4.',72],['bass','b808',B8],['akk','rhodes','7--6--5-........',62,4],['fl','pad',60,3]],
h:['traph',['mel','saege',HD,36],['mel','glocke',HD,48,.5],['akk','streich','9--8--7-8---..7-',64,3],['fl','chor',64,3],['bass','b808',B8],['wort'],['ruf','........8.......',2]],
r:['trap',['akk','klavier','8--7--6-7---6---',62,3],['bass','b808',B8],['mel','pfeif','e-e-g---e-d-c---|c-c-e---d-c-a---|f-f-h---g-f-e---|d-e-f---g-------',36],['ruf','....7.......7...',2]],
b:['marsch',{p:'b'},['fl','streich',62,3],['mel','chor',HD,24],['arp','zupf','0123212301232123',67],['bass','reese','0-------0-------']]}},
abspann:{t:'Wuppertal lebt (alle zusammen)',bpm:138,sw:.03,g:45,m:'moll',a:[0,5,2,6],b:[5,6,0,2],c:[3,0,5,4.5],form:'i8 j8 s8 v4 h8 r8 v4 h8 b8 k8 d8 e8 o8',x:{
i:[0,['arp','klavier','0...2...3...2...',60],['mel','klavier',HM,24]],
j:['herz',['arp','klavier','0.1.2.3.4.3.2.1.',60],['mel','streich',HM,24],['fl','pad',57,3]],
s:['trap',{p:'b'},['bass','b808',B8],['akk','rhodes','7-----6---5-----',62,4],['fl','pad',58,3],['mel','zupf','e---..g-e-------|d---..e-d---b---|c---..d-e---g---|e-----------....',24]],
v:['marsch',{p:'c'},['fl','chor',60,3],['arp','zupf','0123212301232123',66],['mel','streich',BR,24],['bass','reese','0---------------']],
h:['traph',['wort'],['mel','saege',HM,24],['fl','chor',60,3],['akk','streich','9--8--7-8---..6-',64,3],['bass','b808',B8],['ruf','........8.......',2]],
r:['bbh',['akk','klavier','8--7--6-7---6---',62,3],['bass','b808',B8],['mel','pfeif','e---c-e-d-c-a---|c---a-c-d-c-....|e---g-h-g-e-c---|d---b-d-e-d-b---',36],['fl','pad',58,3]],
b:[0,{p:'c'},['fl','streich',57,3],['mel','klavier',HL,24],['fl','chor',62,3]],
k:['marsch',['wort'],['ruf','....7.......7...',1],['bass','b808','0-------0-------'],['fl','chor',60,3]],
d:['traph',{m:'dur',g:48,p:'d'},['wort'],['mel','saege',HD,24],['mel','streich',HD,36,.7],['akk','klavier','9--8--7-8---..7-',64,3],['fl','chor',64,3],['bass','b808',B8],['ruf','........8.......',1]],
e:['traph',{m:'dur',g:50,p:'d'},['wort'],['mel','saege',HD,24],['mel','glocke',HD,36,.6],['fl','chor',64,3],['arp','zupf','0.1.2.3.4.3.2.1.',69],['akk','streich','9--8--7-8---..7-',64,3],['bass','b808',B8],['ruf','....7...8...7...',1]],
o:[0,{m:'dur',g:50,p:'d'},['arp','klavier','0...2...3...2...',60],['mel','pfeif',HD,36,.7],['fl','pad',60,3]]},d:[0,5,3,4]}}
export const TRACKS=['wuppertal','kaiserwagen','trasse','buedchen','vollgas','regen'].map(id=>({name:S[id].t,kuenstler:'WESTEND Allstars',id}))
/** Gefundene Mixtapes: weiterer Titel im Autoradio */
export const titelFrei=id=>{if(S[id]&&!TRACKS.some(t=>t.id===id))TRACKS.push({name:S[id].t,kuenstler:'Mixtape',id});return S[id]?.t}
const LISTE={stadt:['talkessel','treppen'],flug:['daecher'],chill:['laube','regen'],kampf:['asphalt'],boss:['waechter'],dunkel:['stromweg'],traurig:['tassen'],szene:['kueche'],spannung:['sohlen'],sieg:['feuerwerk'],abspann:['abspann'],auto:TRACKS.map(t=>t.id)}
const EILIG={kampf:1,boss:1,still:1,szene:1,sieg:1},VON_VORN={kampf:1,boss:1,sieg:1,abspann:1}
// Mischpult: [Lautstärke, Platz links/rechts, Hall, Echo, duckt sich unter der Kick]
const PULT={kick:[.56,0,.01,0,0],snare:[.5,0,.16,0,0],hat:[.44,.18,.04,0,0],perc:[.36,-.25,.14,.05,0],tom:[.46,-.1,.2,0,0],bass:[.35,0,0,0,.45],fx:[.3,0,.3,0,0],
pad:[.4,0,.3,0,1],streich:[.42,-.12,.36,0,.7],chor:[.42,.1,.5,.05,.8],saege:[.5,0,.24,.22,.5],rhodes:[.3,-.15,.2,.12,.5],klavier:[.42,.08,.26,.06,.3],zupf:[.32,.28,.2,.3,.4],holz:[.32,-.3,.25,.2,.2],glocke:[.25,.3,.4,.3,.2],pfeif:[.27,-.05,.34,.24,.2],stimme:[.21,0,.26,.14,.2],knister:[.16,0,0,0,0]}
const LAUT={talkessel:.92,treppen:.8,wuppertal:.9,buedchen:1.1,vollgas:.84,daecher:.87,laube:.9,asphalt:.84,waechter:.8,stromweg:.85,kueche:.8,sohlen:.92,feuerwerk:.85}
// Notentext -> je Schritt {v,z:Zeichen,l:Länge,r:Rutschen}
const lesen=new Map();function noten(p){let n=lesen.get(p);if(n)return n;let s=p.replaceAll('|','');n=Array(s.length).fill(null);let a=null
for(let i=0;i<s.length;i++){let c=s[i];if(c==='.')a=null;else if(c==='-'){if(a)a.l++}else if((c==='g'||c==='f')&&/^[0-9.gf-]+$/.test(s)){if(a){a.r=[a.l,c==='g'?12:7];a.l++}}else n[i]=a={z:c,v:c>='0'&&c<='9'?+c/9:.8,l:1}}lesen.set(p,n);return n}
const stufe=(s,n)=>{let o=floor(n/7);return s[n-o*7]+o*12}
const buch=c=>c>='a'?c.charCodeAt(0)-97:c.charCodeAt(0)-91
const formen=new Map();function form(s){let f=formen.get(s);if(!f)formen.set(s,f=s.form.split(' ').map(x=>({k:x[0],n:+x.slice(1)})));return f}

// ---------- 3 Werk: alles, was an einem AudioContext hängt ----------
export function werk(ac){
const G=(v,ziel)=>{let g=ac.createGain();g.gain.value=v;if(ziel)g.connect(ziel);return g}
const weich=new Float32Array(2049);for(let i=0;i<2049;i++){let x=(i-1024)/1024*2,a=abs(x);weich[i]=Math.sign(x)*(a<.6?a:.6+.36*tanh((a-.6)/.36))}
// Summe -> Kompressor -> weiche Begrenzung (nie über 0,96)
const grenze=ac.createWaveShaper();grenze.curve=weich;grenze.connect(ac.destination);const vor=G(.5,grenze)
const komp=ac.createDynamicsCompressor();komp.threshold.value=-15;komp.knee.value=14;komp.ratio.value=3.2;komp.attack.value=.006;komp.release.value=.2;komp.connect(vor)
const musik=G(.6,komp),ton=G(1,G(2.6,komp))
const hall=ac.createConvolver(),hallA=G(.9,komp);{let n=ac.sampleRate*2.3|0,b=ac.createBuffer(2,n,ac.sampleRate),v=ac.sampleRate*.019|0;for(let c=0;c<2;c++){let d=b.getChannelData(c),y=0;for(let i=v;i<n;i++){let t=(i-v)/ac.sampleRate,k=.1+.6*exp(-t*2.6);y+=(Math.random()*2-1-y)*k;d[i]=y*exp(-t*3)*min(1,t*90+.15)}for(let r=0;r<9;r++)d[v+(Math.random()*.07*ac.sampleRate|0)]+=(Math.random()-.5)*1.6}hall.buffer=b}hall.connect(hallA)
const rausch=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{let d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
const fxh=G(.16,hall),W={ac,anz:0,spitze:0,solo:null}
const los=(s,...n)=>{W.anz++;W.spitze=max(W.spitze,W.anz);s.onended=()=>{W.anz--;s.disconnect();for(let x of n)x.disconnect()}}
const jetzt=()=>ac.currentTime
W.tone=(f,len,vol=.06,type='sine',delay=0,drop=.6,ziel=ton)=>{if(W.anz>66||!(f>0)||!(len>0)||!(vol>0))return;let o=ac.createOscillator(),g=G(0,ziel),t=jetzt()+max(0,delay);o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(20,f*drop),t+len)
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+min(.003,len/4));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);if(vol>.05&&ziel===ton)g.connect(fxh);o.start(t);o.stop(t+len+.01);los(o,g)}
W.burst=(len,vol=.2,f=900,delay=0,type='lowpass',q=.7,ziel=ton)=>{if(W.anz>66||!(len>0)||!(vol>0))return;let s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=G(0,ziel),t=jetzt()+max(0,delay);s.buffer=rausch;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(type==='lowpass')b.frequency.exponentialRampToValueAtTime(60,t+len)
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+min(.002,len/4));g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b);b.connect(g);if(vol>.08&&ziel===ton)g.connect(fxh);s.start(t,Math.random()*1.9);s.stop(t+len+.01);los(s,b,g)}
W.probe=(name,m,vol,delay=0,rate=1)=>{let z=hol(name,m);if(!z||W.anz>66)return;let s=ac.createBufferSource(),g=G(vol,ton),t=jetzt()+delay;s.buffer=z.b;s.playbackRate.value=(m?hz(m)/hz(z.m):1)*rate;s.connect(g);g.connect(fxh);s.start(t);los(s,g)}

// Plattenspieler: ein laufendes Stück mit eigenen Kanälen, eigenem Echo, eigener Blende
function platte(stim,id,t,ein){let s=S[id],n=[],N=x=>(n.push(x),x),aus=N(G(0,musik)),filt=N(ac.createBiquadFilter());filt.type='lowpass';filt.frequency.value=19000;filt.Q.value=.4;filt.connect(aus)
aus.gain.setValueAtTime(0,t);aus.gain.linearRampToValueAtTime(LAUT[id]||1,t+ein)
let L=15/s.bpm,duck=[.45,.8].map(()=>N(G(1,filt))),dl=N(ac.createDelay(2)),dr=N(ac.createDelay(2)),lp=N(ac.createBiquadFilter()),fb=N(G(.36)),pl=N(ac.createStereoPanner()),pr=N(ac.createStereoPanner()),e=N(G(1))
dl.delayTime.value=dr.delayTime.value=L*3;lp.type='bandpass';lp.frequency.value=1500;lp.Q.value=.35;pl.pan.value=-.7;pr.pan.value=.7;e.connect(lp);lp.connect(dl);dl.connect(pl);dl.connect(dr);dr.connect(pr);dr.connect(fb);fb.connect(lp);pl.connect(filt);pr.connect(filt)
let ha=N(G(1,hall)),kan={},d={stim,id,s,t,t0:t,ein,L,sec:0,st:0,aus,filt,n}
ha.gain.setValueAtTime(0,t);ha.gain.linearRampToValueAtTime(LAUT[id]||1,t+ein);d.ha=ha
d.k=name=>{let k=kan[name];if(k)return k;let p=PULT[name]||[.25,0,.2,0,0];k=kan[name]=N(G(W.solo&&W.solo!==name?0:p[0]));let a=k;if(p[1]){a=N(ac.createStereoPanner());a.pan.value=p[1];k.connect(a);if(name==='rhodes'){let o=ac.createOscillator(),m=N(G(.35));o.frequency.value=s.bpm/60/2;o.connect(m);m.connect(a.pan);o.start(t);d.lfo=o}}
a.connect(p[4]>.6?duck[1]:p[4]>.25?duck[0]:filt);if(p[2])a.connect(N(G(p[2],ha)));if(p[3])a.connect(N(G(p[3],e)));return k}
d.pump=t=>{for(let [i,g] of duck.entries()){g.gain.setTargetAtTime(i?.38:.62,t,.006);g.gain.setTargetAtTime(1,t+.055,i?.1:.07)}}
return d}
function spiel(d,kan,name,m,t,vol,len,o={}){if(W.anz>=(o.w?60:48))return;let z=hol(name,m);if(!z)return;let s=ac.createBufferSource(),g=G(0,d.k(kan)),r=(m?hz(m)/hz(z.m):1)*(o.rate||1);s.buffer=z.b;s.playbackRate.setValueAtTime(r,t)
if(o.rutsch){let [ab,h]=o.rutsch,a=t+ab*d.L;s.playbackRate.setValueAtTime(r,a);s.playbackRate.exponentialRampToValueAtTime(r*2**(h/12),a+d.L*.8)}
if(len){let a=o.a??.004,x=o.x??.06;len=max(len,a+.01);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setValueAtTime(vol,t+len);g.gain.linearRampToValueAtTime(0,t+len+x);if(z.loop)s.loop=true;s.connect(g);s.start(t,z.loop?Math.random()*z.b.duration:0);s.stop(t+len+x+.01)}
else{g.gain.setValueAtTime(vol,t);s.connect(g);s.start(t)}
los(s,g)}
const HUELLE={pad:[.35,.7],streich:[.09,.28],chor:[.12,.4],saege:[.012,.12],reese:[.008,.05],b808:[.002,.05],bass:[.002,.05],pfeif:[.01,.09],rhodes:[.002,.35],klavier:[.002,.45],zupf:[.001,.25],holz:[.001,.3],glocke:[.001,.9]}
const HAT={r:2,t:3,q:4},SANFT={puls:1,herz:1,lofi:1,wolke:1}
function trommel(d,S,name,i,t,L,v=1){let p=S[name];if(!p)return;let c=p[i%p.length];if(c==='.')return
let kraft=(c>='1'&&c<='9'?c/9:.75)*v*(.93+Math.random()*.12)
if(name==='k'){spiel(d,'kick',S.K||'kick',0,t,kraft,0,{w:1});d.pump(t)}
else if(name==='s')spiel(d,'snare',S.S||'snare',0,t,kraft,0,{w:1,rate:.98+Math.random()*.04})
else if(name==='c')spiel(d,'snare','clap',0,t+.004,kraft*.8,0,{w:1})
else if(name==='n')spiel(d,'snare','schnipp',0,t,kraft,0)
else if(name==='r')spiel(d,'perc','rim',0,t,kraft,0)
else if(name==='m')spiel(d,'perc','shaker',0,t,kraft,0,{rate:.95+Math.random()*.1})
else if(name==='t')spiel(d,'tom','tom',0,t,kraft,0,{w:1,rate:i%16>8?.8:1})
else if(name==='y')spiel(d,'stimme','hey',0,t,kraft,0)
else if(name==='o'||c==='o')spiel(d,'hat','hato',0,t,kraft*.8,L*2,{x:.05})
else if(HAT[c]){let n=HAT[c],w=c==='t'?L*2/3:L*2/n/(c==='r'?2:1);if(c==='q')w=L/2;for(let q=0;q<n;q++)spiel(d,'hat','hat',0,t+q*w,kraft*(.6+.4*q/n),0,{rate:c==='q'?1+q*.06:1})}
else spiel(d,'hat','hat',0,t,kraft,0,{rate:.98+Math.random()*.04})}
function toene(sk,g,ch,mitte,n){let dom=ch%1>0,r=floor(ch),x=[0,2,4,6,8].slice(0,n).map((k,i)=>{let m=g+stufe(sk,r+k);if(i===1&&dom)m=g+stufe(sk,r)+4;if(i===3&&dom)m=g+stufe(sk,r)+10;if(i===4&&dom)m=g+stufe(sk,r)+7;return m})
x=x.map(m=>{while(m>=mitte+6)m-=12;while(m<mitte-6)m+=12;return m}).sort((a,b)=>a-b);return x.filter((m,i)=>!i||m!==x[i-1])}
function schritt(d){let s=d.s,F=form(s),f=F[d.sec],x=s.x[f.k],o=x[1]&&!Array.isArray(x[1])?x[1]:{},L=d.L,i=d.st,takt=i>>4,q=i%16,t=max(d.t+(q%2?s.sw*L:0),jetzt()+.002),g=o.g??s.g,sk=LEITER[o.m||s.m],reih=s[o.p||'a'],ch=reih[takt%reih.length],rest=f.n-takt,nf=F[(d.sec+1)%F.length],hook='hde'.includes(f.k)
let B=SCHLAG[x[0]],fuell=B&&rest===1&&q>=8&&f.n>3,stopp=false
if(B){if(fuell){let U=FUELL[(d.sec*7+f.n)%4],V={...U,K:B.K,S:B.S};for(let k in U)trommel(d,V,k,q,t,L,.85);stopp=U.y&&q>=8}
else{for(let k of 'kscnhormt')trommel(d,B,k,i,t,L);if(takt%4===3&&q===14&&B.k)trommel(d,{K:B.K,k:'4'},'k',0,t,L)}}
if(i===0&&B&&!SANFT[x[0]]){spiel(d,'fx','crash',0,t,hook?.8:.45,0);if(hook)spiel(d,'fx','wumms',0,t,.9,0,{w:1})}
if('hde'.includes(nf.k)&&!hook&&q===0&&s.x[nf.k][0]&&!SANFT[s.x[nf.k][0]]){if(rest===2)spiel(d,'fx','riser',0,t,.55,0,{rate:2/(L*32)});if(rest===1){let w=I.rueck?.[0].b.duration||1.6;if(w<L*16)spiel(d,'fx','rueck',0,t+L*16-w,.5,0)}}
for(let y of x){if(!Array.isArray(y))continue;let [typ,ins,p,lage,n]=y
if(typ==='fl'){if(q)continue;let h=HUELLE[ins];for(let m of toene(sk,g,ch,p,lage))spiel(d,ins,ins,m,t,.33,L*16-.05,{a:max(.16,h[0]),x:.5})}
else if(typ==='akk'){let e=noten(p)[i%p.length];if(!e)continue;let h=HUELLE[ins],u=0;for(let m of toene(sk,g,ch,lage,n))spiel(d,ins,ins,m,t+u++*.007+Math.random()*.004,e.v*(ins==='saege'||ins==='streich'?.42:.55),e.l*L*.95,{a:min(h[0],.03),x:min(h[1],.3)})}
else if(typ==='arp'){let e=noten(p)[i%p.length];if(!e||stopp)continue;let a=toene(sk,g,ch,lage,3),k=+e.z,h=HUELLE[ins];spiel(d,ins,ins,a[k%a.length]+12*floor(k/a.length),t+Math.random()*.004,(q%4?.5:.68)*(ins==='streich'?.8:1),max(e.l*L,.1),{a:min(h[0],.02),x:h[1]})}
else if(typ==='mel'){let N=noten(p),e=N[i%N.length];if(!e)continue;let h=HUELLE[ins];spiel(d,ins,ins,g+lage+stufe(sk,buch(e.z)),t+Math.random()*.003,(n||1)*(q%4?.78:.88),e.l*L*.97,{a:h[0],x:h[1]})}
else if(typ==='bass'){let e=noten(p)[i%p.length];if(!e||stopp||fuell&&q>11)continue;let r=g+stufe(sk,floor(ch)),dom=ch%1>0,h={0:0,1:1,3:dom?4:3,4:4,5:7,7:10,8:12}[e.z]??0;while(r>=(ins==='b808'?40:42))r-=12;while(r<28)r+=12;spiel(d,'bass',ins,r+h,t,(ins==='bass'?.95:ins==='reese'?1.6:.88)*(q?.9:1),e.l*L*.93,{a:HUELLE[ins][0],x:.05,w:1,rutsch:e.r})}
else if(typ==='wort'){let k={0:0,3:1,6:2,8:3}[q],b=takt%4;if(k===undefined||b%2)continue;let m=g+stufe(sk,[0,2,4,b?4:3][k]);while(m>59)m-=12;while(m<44)m+=12;spiel(d,'stimme',['wup','per','tal','lebt'][k],m,t,.95,0,{w:1})}
else if(typ==='ruf'){let jede=p||1;if(ins.length<17&&takt%jede!==jede-1)continue;let c=ins[i%ins.length];if(c>'0'&&c<='9')for(let r of [1,1.12])spiel(d,'stimme','hey',0,t+Math.random()*.012,c/12,0,{rate:r})}
else if(typ==='lang'&&!q)spiel(d,ins,ins,0,t,.8,L*16-.01,{a:.02,x:.03})}
d.st++;d.t+=L;if(d.st>=f.n*16){d.st=0;d.sec++;if(d.sec>=F.length){d.sec=0;return true}}return false}
// Taktgeber
let cur=null,alt=[],liste={},merk={}
W.radio=0;W.cur=()=>cur
const id=stim=>stim==='auto'?TRACKS[W.radio].id:LISTE[stim][(liste[stim]||0)%LISTE[stim].length]
function start(stim,t,ein){let n=id(stim);cur=platte(stim,n,t,ein);if(!VON_VORN[stim]&&merk[n]){cur.sec=merk[n]}klang.titel=S[n].t}
function ende(t,aus){if(!cur)return;let d=cur,v=(LAUT[d.id]||1)*klemm((t-d.t0)/d.ein,0,1);merk[d.id]=d.sec;cur=null;for(let p of [d.aus.gain,d.ha.gain]){p.cancelScheduledValues(t);p.setValueAtTime(v,t);p.linearRampToValueAtTime(0,t+aus)}d.filt.frequency.setValueAtTime(19000,t);d.filt.frequency.exponentialRampToValueAtTime(350,t+aus);d.weg=t+aus+.3;alt.push(d);klang.titel=''}
W.takt=(stim,vor=.2)=>{let n=jetzt()
for(let i=alt.length;i--;)if(alt[i].weg<n){let d=alt[i];alt.splice(i,1);try{d.lfo?.stop();d.lfo?.disconnect()}catch{}for(let x of d.n)x.disconnect()}
if(stim==='still'){if(cur)ende(max(n+.02,min(cur.t,n+.2)),1.1);return}
if(cur&&cur.t<n-.02)cur.t=n+.05
if(!cur)start(stim,n+.06,.5)
for(let z=0;z<64&&cur.t<n+vor;z++){let w=cur.stim!==stim||cur.neu,q=cur.st%16
if(w&&(cur.neu||EILIG[stim]||EILIG[cur.stim]||cur.s.bpm<85?q%4===0:q===0)){let t=cur.t;ende(t,EILIG[stim]?.7:1.5);start(stim,t,EILIG[stim]?.03:.5)}
let vorher=cur;if(schritt(cur)&&cur.stim===stim&&!VON_VORN[stim]){if(stim==='auto')W.radio=(W.radio+1)%TRACKS.length;else liste[stim]=(liste[stim]||0)+1
if(id(stim)!==vorher.id){let t=cur.t;ende(t,1.8);merk[vorher.id]=0;start(stim,t,.3)}}}}
W.anders=()=>{if(cur?.stim==='auto')cur.neu=true}

// Motor, Wind, Schwebebahn: laufen immer mit, meist auf null
const O=(typ,ziel)=>{let o=ac.createOscillator();o.type=typ;o.connect(ziel);o.start();return o}
const lauf=G(.45,ton),mg=G(0,lauf),mf=ac.createBiquadFilter(),mz=ac.createWaveShaper();mz.curve=Float32Array.from({length:257},(_,i)=>tanh((i-128)/128*2.6));mf.type='lowpass';mf.frequency.value=300;mf.Q.value=1.2;mz.connect(mf);mf.connect(mg);const m1=O('sawtooth',G(.45,mz)),m2=O('square',G(.3,mz)),m3=O('sawtooth',G(.16,mz))
const sg=G(0,lauf),s1=O('triangle',sg),s2=O('sine',G(.5,sg));const rq=ac.createBufferSource();rq.buffer=rausch;rq.loop=true;rq.start()
const R=(typ,f,q,z=lauf)=>{let b=ac.createBiquadFilter(),g=G(0,z);b.type=typ;b.frequency.value=f;b.Q.value=q;rq.connect(b);b.connect(g);return [b.frequency,g.gain]},[wf,wg]=R('bandpass',300,.6),[rf,rg]=R('lowpass',120,.8),[nf,ng]=R('highpass',3800,.3,ton),[tf,tg]=R('lowpass',900,.3,ton)
let gang=0,alteV=0,alteT=0,gas=.3,schalt=-9,weg=0
W.hum=(kind,v,an)=>{v=klemm(+v||0,0,400);let t=jetzt(),dt=klemm(t-alteT,.001,.2),S=(p,x,k=.07)=>p.setTargetAtTime(x,t,k);gas+=(klemm(.35+(v-alteV)/dt*.09,.1,1)-gas)*min(1,dt*8);alteT=t;alteV=v
S(ton.gain,an?klang.lautT??1:0,.05);S(musik.gain,.6*(klang.lautM??1),.05);if(!an)kind=''
let car=kind==='car',air=kind==='air',bahn=kind==='bahn'
if(car){let U=[0,7,14,22,31,42,64];if(gang<5&&v>U[gang+1]){gang++;schalt=t;W.burst(.09,.045,420)}else if(gang&&v<U[gang]*.8){gang--;schalt=t-.07}
let lo=gang?U[gang]*.6:0,u=klemm(.15+.85*(v-lo)/(U[gang+1]-lo),.13,1.12),f=(24+u*135)*(1+.012*sin(t*31)*(1-u)),leer=t-schalt<.13;S(m1.frequency,f,.045);S(m2.frequency,f/2,.045);S(m3.frequency,f*1.505,.045);S(mf.frequency,220+u*700+gas*800,.06);S(mg.gain,(.024+.03*u+.03*gas)*(leer?.3:1),leer?.02:.06)}else{gang=0;S(mg.gain,0,.1)}
S(wg,air?.03+min(v,130)*.0011:car?min(v,70)*.0011:bahn?.012+v*.0006:kind==='foot'?.006:0,.12);S(wf,240+min(v,160)*11,.12)
S(rg,car?.02+min(v,60)*.0022:bahn?.05+min(v,40)*.003:0,.12);S(rf,car?90+v*4:110+v*3,.15)
if(bahn){S(s1.frequency,96+v*13,.12);S(s2.frequency,(96+v*13)*2.51,.12);S(sg.gain,.012+min(v,20)*.0011,.15);weg+=v*dt;if(weg>12){weg%=12;W.burst(.07,.05,700);W.burst(.06,.035,600,.13);W.tone(190,.06,.02,'triangle',0,.7)}}
else if(air){S(s1.frequency,210+min(v,140)*3.4,.15);S(s2.frequency,430+min(v,140)*9,.15);S(sg.gain,.008+min(v,140)*.00008,.2)}else S(sg.gain,0,.12)}
let si=null
W.regen=an=>{let t=jetzt();ng.setTargetAtTime(an?.02:0,t,.8);tg.setTargetAtTime(an?.032:0,t,.8)}
W.sirene=(an,sek)=>{let t=jetzt();if(si){si.g.gain.cancelScheduledValues(t);si.g.gain.setTargetAtTime(0,t,.15);si.o.stop(t+.8);si=null}if(!an)return
let o=ac.createOscillator(),b=ac.createBiquadFilter(),g=G(0,ton),n=sek?Math.ceil(sek/.62):600;o.type='sawtooth';b.type='bandpass';b.frequency.value=1150;b.Q.value=.6;o.connect(b);b.connect(g);g.connect(fxh);for(let i=0;i<n;i++)o.frequency.setValueAtTime(i%2?587:440,t+i*.62)
g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+.08);if(sek){g.gain.setValueAtTime(.085,t+sek-.4);g.gain.linearRampToValueAtTime(0,t+sek)}o.start(t);o.stop(t+(sek||372));los(o,b,g);if(!sek){si={o,g};o.addEventListener('ended',()=>{if(si?.o===o)si=null})}}
let fuss=0
const {tone,burst,probe}=W,Z=Math.random
W.boom=(big=1)=>{big=klemm(+big||1,.2,4);burst(.5+big*.5,.2+big*.08,1700);burst(.06,.16,2600,0,'bandpass');tone(105,.55+big*.12,.2+big*.03,'sine',0,.25);tone(46,.8+big*.25,.1+big*.02,'triangle',.03,.55);for(let i=0;i<3+big;i++)burst(.05+Z()*.06,.03,900+Z()*2200,.18+Z()*.6,'bandpass',2)}
W.G={
tuer(){burst(.025,.09,2600,0,'bandpass',2);tone(330,.05,.03,'square',.03,.6);for(let i=0;i<5;i++)tone(300+i*38+Z()*30,.07,.007,'sawtooth',.09+i*.055,1.15);burst(.16,.2,520,.42);tone(96,.16,.13,'sine',.42,.5);burst(.02,.07,3100,.5,'bandpass',2)},
schritt(){fuss^=1;let k=.9+Z()*.25;burst(.075,.075*k,fuss?520:440);burst(.03,.02*k,2700+Z()*900,.012,'bandpass');tone(fuss?88:78,.06,.035,'sine',0,.6)},
schlag(){let k=.9+Z()*.2;burst(.11,.26,2300);burst(.035,.16,1500*k,0,'bandpass',1.4);tone(165*k,.17,.24,'sine',0,.32);tone(74,.22,.12,'triangle',.01,.5)},
glas(){burst(.12,.13,4200,0,'highpass');burst(.05,.12,2400,0,'bandpass');for(let i=0;i<14;i++)tone(1900+Z()*5200,.08+Z()*.24,.012+Z()*.02,i%3?'sine':'triangle',i<5?Z()*.03:.05+Z()*.55,.97);burst(.3,.03,6000,.12,'highpass')},
feuerzeug(){for(let i=0;i<3;i++)burst(.03,.07,4300+i*300,i*.018,'bandpass',1.5);tone(2700,.02,.02,'square',.05,.7);burst(.4,.035,900,.09);burst(.3,.012,2500,.12,'bandpass')},
handy(){let n=[76,79,83,81,79],p=[0,.27,.54,.72,1.17];for(let r=0;r<2;r++){n.forEach((m,i)=>{tone(hz(m),.3,.045,'triangle',p[i]+r*1.75,1);tone(hz(m)*2,.16,.014,'sine',p[i]+r*1.75,1)});for(let i=0;i<2;i++)tone(152,.3,.022,'square',r*1.75+i*.45,.98)}},
strom_aus(){burst(.05,.22,1800);tone(120,.12,.2,'square',0,.4);tone(200,1.5,.07,'sawtooth',.04,.1);tone(100,1.9,.1,'triangle',.04,.2);for(let i=0;i<4;i++)burst(.03,.1-.018*i,1400-i*200,.25+i*.19,'bandpass',2);burst(1.4,.05,900,.1)},
strom_an(){burst(.05,.2,1900);tone(130,.1,.18,'square',0,.5);tone(50,.9,.09,'triangle',.05,2);tone(100,1,.035,'sawtooth',.1,1.02);for(let i=0;i<5;i++)burst(.02,.05,3800,.12+i*.07+Z()*.04,'highpass');tone(1318,.5,.022,'sine',.5,1);tone(1976,.7,.016,'sine',.58,1)},
jubel(){for(let i=0;i<7;i++){burst(.9,.035,800+Z()*900,i*.22,'bandpass',.8);burst(.5,.02,2600,i*.25,'bandpass',.8)}for(let i=0;i<12;i++)probe(i%3?'hey':'oh',0,.02+Z()*.03,Z()*1.3,.85+Z()*.9);for(let i=0;i<14;i++)probe('clap',0,.03+Z()*.05,.2+Z()*1.8,.85+Z()*.4);for(let i=0;i<2;i++)tone(1700+Z()*500,.4,.014,'sine',.4+i*.6,1.5)},
kasse(){burst(.03,.1,2200,0,'bandpass',2);tone(1568,.5,.055,'sine',.05,1);tone(2093,.8,.06,'sine',.13,1);tone(4186,.4,.015,'sine',.13,1);burst(.14,.09,900,.22);for(let i=0;i<6;i++)tone(3100+Z()*2300,.09,.018,'triangle',.3+i*.05+Z()*.03,.98)},
sirene(){W.sirene(true,3.72)},regen(){W.regen(true)}}
W.aus=vor
return W}

// ---------- 4 Exporte ----------
let w=null,nass=false,radioNr=0
const sicher=f=>{try{return f()}catch(e){if(!klang.fehler){klang.fehler=String(e);console.warn('Klang',e)}}}
const wach=()=>w&&klang.on&&w.ac.state==='running'
export function wake(){if(!klang.on)return;try{if(!w){let ac=new AudioContext({latencyHint:'interactive'});w=werk(ac);w.radio=radioNr;if(nass)w.regen(true)}if(w.ac.state!=='running'&&w.ac.state!=='closed')w.ac.resume()?.catch?.(()=>{})}catch{}}
export function tone(f,len,vol=.06,type='sine',delay=0,drop=.6){if(w&&klang.on)sicher(()=>w.tone(f,len,vol,type,delay,drop))}
export function burst(len,vol=.2,f=900,delay=0,type='lowpass'){if(w&&klang.on)sicher(()=>w.burst(len,vol,f,delay,type))}
export const boom=(big=1)=>{if(w&&klang.on)sicher(()=>w.boom(big))}
export function hum(kind,speed){if(w)sicher(()=>w.hum(kind,speed,klang.on))}
// Name aus w.G; bei regen und sirene schaltet das zweite Argument an/aus (sirene ohne Argument: einmal kurz)
export function geraeusch(name,an){if(name==='regen'){nass=an===undefined?true:!!an;if(w)sicher(()=>w.regen(nass));return}
if(!w)return;if(name==='sirene'&&an!==undefined){if(!an||klang.on)sicher(()=>w.sirene(!!an));return}if(wach())sicher(()=>w.G[name]?.(an))}
// Jeden Frame: stadt, auto, flug, chill, kampf, boss, dunkel, traurig, szene, spannung, sieg, abspann, still (alt: 0 1 2)
export function music(stimmung){if(!bereit&&!baue(5))return;if(!w||w.ac.state!=='running')return
let s=typeof stimmung==='number'?['stadt','auto','kampf'][klemm(stimmung|0,0,2)]:stimmung;if(s!=='still'&&!Object.hasOwn(LISTE,s))s='stadt';if(!klang.on||!klang.music)s='still'
sicher(()=>{w.takt(s);radioNr=w.radio})}
// radio(n) wählt einen Sender (läuft im Kreis), radio() verrät nur, was gerade läuft
export function radio(n){if(Number.isFinite(n)){let k=TRACKS.length,neu=((n|0)%k+k)%k,anders=neu!==radioNr;radioNr=neu;if(w&&anders)sicher(()=>{w.radio=neu;w.anders();if(w.cur()?.stim==='auto'&&wach()){w.burst(.22,.05,2600,0,'bandpass');w.tone(900,.12,.012,'sine',.04,1.8)}})}return {nr:radioNr,...TRACKS[radioNr]}}
// Instrumente schon beim Laden in kleinen Happen rechnen, damit es später nicht ruckelt
{let weiter=()=>{if(!baue(6))setTimeout(weiter,25)};setTimeout(weiter,400)}
export const _test={S,LISTE,PULT,LAUT,I,TRACKS,form,noten,LEITER,buch,baue}
