"""Baut karte.gz, haus.gz und boden.gz aus OSM, LoD2-Gebäuden und DGM1 (Geobasis NRW).
Aufruf: python data/karte.py <ordner mit osm_*.json, lod_*.gml, dgm_*.tif> <dist>   (braucht numpy, tifffile, imagecodecs, pyproj)"""
import json,sys,os,glob,math,random,re,collections,gzip,heapq,multiprocessing as mp
import xml.etree.ElementTree as ET
import numpy as np, tifffile
from pyproj import Transformer
random.seed(7)
G,OUT=sys.argv[1],sys.argv[2]
MINX,MINZ,WX,WZ,STEP,OFF,SIZE=-7104,-3552,15360,16128,6,136,192
MAXX,MAXZ=MINX+WX,MINZ+WZ
ll=lambda lon,lat:((lon-7.147)*69800,(51.268-lat)*111250)
toLL=Transformer.from_crs(25832,4326,always_xy=True);toU=Transformer.from_crs(4326,25832,always_xy=True)
inside=lambda p,m=12:MINX+m<p[0]<MAXX-m and MINZ+m<p[1]<MAXZ-m
# ---------- Gelände ----------
nx,nz=WX//STEP+1,WZ//STEP+1
X,Z=np.meshgrid(MINX+np.arange(nx)*STEP,MINZ+np.arange(nz)*STEP)
E,N=toU.transform(7.147+X/69800,51.268-Z/111250)
H=np.full(X.shape,np.nan)
def tile(e,n):
    f=f'{G}/dgm_{e}_{n}.tif';return tifffile.imread(f).astype(float) if os.path.exists(f) else None
full={}
for e in range(int(E.min()//1000),int(E.max()//1000)+1):
    for n in range(int(N.min()//1000),int(N.max()//1000)+1):
        a=tile(e,n)
        if a is None:continue
        a[a<-50]=np.nan;full[e,n]=a.astype(np.float32)
        m=(E//1000==e)&(N//1000==n)
        c=np.clip((E[m]-e*1000).astype(int),0,999);r=np.clip((999-(N[m]-n*1000)).astype(int),0,999)
        # 3x3-Mittel gegen Rauschen
        s=sum(a[np.clip(r+i,0,999),np.clip(c+j,0,999)] for i in(-1,0,1) for j in(-1,0,1))/9
        H[m]=s
print('Gelände',H.shape,'fehlend',int(np.isnan(H).sum()),np.nanmin(H),np.nanmax(H))
for _ in range(400):# Randlücken vom Nachbarn füllen
    b=np.isnan(H)
    if not b.any():break
    for ax,sh in((0,1),(0,-1),(1,1),(1,-1)):
        q=np.roll(H,sh,ax);H=np.where(np.isnan(H),q,H)
H-=OFF
def h(x,z):
    u=min(max((x-MINX)/STEP,0),nx-1.001);v=min(max((z-MINZ)/STEP,0),nz-1.001);i,j=int(u),int(v);u-=i;v-=j
    return (H[j,i]*(1-u)+H[j,i+1]*u)*(1-v)+(H[j+1,i]*(1-u)+H[j+1,i+1]*u)*v
def fine(x,z):# exakte Höhe aus dem 1-m-Raster
    e,n=toU.transform(7.147+x/69800,51.268-z/111250);a=full.get((int(e//1000),int(n//1000)))
    if a is None:return h(x,z)
    v=a[min(999,max(0,int(999-(n%1000)))),min(999,int(e%1000))];return h(x,z) if np.isnan(v) else v-OFF
# ---------- OSM ----------
els=[];seen=set();stand=''
for f in sorted(glob.glob(G+'/osm_*.json')):
    D=json.load(open(f));stand=max(stand,stand)
    for e in D['elements']:
        if e['type']=='relation' and 'members' not in e:continue
        k=e['type'],e['id']
        if k not in seen:seen.add(k);els.append(e)
print('OSM',len(els),stand)
def pts(g):return [tuple(round(c,1) for c in ll(p['lon'],p['lat'])) for p in g if p]
def num(v):
    m=re.match(r'\s*([\d.,]+)',str(v or ''));return float(m.group(1).replace(',','.')) if m else None
R=[];A=[];river=[];mono=[];ST={};osmB=[];POI=[];trees=[];rows=[]
W0=dict(primary=11,primary_link=5.5,secondary=9,secondary_link=5.5,motorway=11,motorway_link=6,tertiary=7.5,tertiary_link=5,residential=6.2,living_street=5,unclassified=6,pedestrian=5,footway=2,steps=2.2,path=1.5,service=3.6,cycleway=2.2,track=2.8)
GREEN={'park','garden','grass','forest','meadow','recreation_ground','cemetery','allotments','village_green','wood','scrub','grassland','shrubbery','golf_course','orchard','plant_nursery'}
def area(t,p):
    ks=[t.get(q) for q in('landuse','natural','leisure')];k=next((q for q in ks if q in GREEN or q in('forest','wood','pitch','playground','track','sports_centre')),None) or next((q for q in ks if q),'')
    if len(p)<4:return
    if t.get('natural')=='water' or t.get('waterway')=='riverbank':A.append([5,t.get('water',''),p])
    elif k in('forest','wood'):A.append([4,t.get('name',''),p])
    elif k in GREEN:A.append([2,t.get('name',''),p])
    elif k in('pitch','playground','track','sports_centre'):A.append([6 if k!='playground' else 7,t.get('name',''),p])
    elif k in('education','commercial','retail','industrial','garages','construction') or t.get('amenity')=='parking':A.append([8,t.get('name',''),p])
def poly(e):
    ps=[pts(m['geometry']) for m in e.get('members',[]) if m.get('role')=='outer' and 'geometry' in m];out=[]
    while ps:
        c=ps.pop()
        go=True
        while go and c[0]!=c[-1]:
            go=False
            for q in ps:
                if q[0]==c[-1]:c=c+q[1:];ps.remove(q);go=True;break
                if q[-1]==c[-1]:c=c+q[::-1][1:];ps.remove(q);go=True;break
        out.append(c)
    return out
for e in els:
    t=e.get('tags',{});ty=e['type']
    if ty=='node':
        p=tuple(round(c,1) for c in ll(e['lon'],e['lat']))
        if not inside(p):continue
        if t.get('natural')=='tree':trees.append(p)
        else:
            k=t.get('shop') or t.get('amenity') or t.get('highway') or t.get('tourism') or t.get('historic')
            if k:POI.append([k,*p,t.get('name','')])
        continue
    if ty=='relation':
        for p in poly(e):area(t,p)
        continue
    p=pts(e.get('geometry',[]))
    if len(p)<2 or not any(inside(q,-300) for q in p):continue
    k,n=t.get('highway'),t.get('name','')
    if t.get('building'):osmB.append((t,p))
    if t.get('natural')=='tree_row':rows.append(p)
    if k and k not in('elevator','platform','corridor','construction','proposed','rest_area','services','raceway','bus_stop'):
        if t.get('area')=='yes' or k=='pedestrian' and p[0]==p[-1]:
            if t.get('bridge')!='yes' and not t.get('layer','0').startswith('-'):A.append([1,n,p])
            continue
        if t.get('tunnel') in('yes','avalanche_protector') or t.get('indoor')=='yes' or t.get('layer','0').startswith('-') and t.get('tunnel')!='building_passage' and k in('footway','steps','service'):continue
        w=W0.get(k,4);ln=num(t.get('lanes'));wt=num(t.get('width'))
        if ln and k not in('footway','service','path'):w=max(3.2,ln*3.15+.6)
        if wt and wt<30:w=wt
        kind=3 if k.startswith('motorway') else 2 if k.split('_')[0] in('primary','secondary','tertiary') else 1 if k in('residential','living_street','unclassified') else 4 if k=='steps' else 0
        one={'yes':1,'-1':-1}.get(t.get('oneway'),1 if k.startswith('motorway') else 0)
        br=t.get('bridge') not in(None,'no')
        R.append(dict(w=round(w,1),k=kind,o=one,b=int(br),n=n,p=p,l=int(num(t.get('layer')) or (1 if br else 0)) if not str(t.get('layer','')).startswith('-') else -1,g=int(t.get('tunnel')=='building_passage' or t.get('covered')=='yes'),s=int(num(t.get('step_count')) or 0),pf=k in('footway','path','cycleway','track') ))
    elif n=='Wupper' and t.get('waterway')=='river':river.append(p)
    elif n=='Schwebebahn' and t.get('railway')=='monorail':mono.append(p)
    elif t.get('railway')=='platform' and n:
        q=(sum(a[0] for a in p)/len(p),sum(a[1] for a in p)/len(p));ST.setdefault(n,[]).append(q)
    elif t.get('railway') in('rail','light_rail') and t.get('tunnel')!='yes':
        if t.get('bridge'):R.append(dict(w=4.4,k=5,o=0,b=1,n='',p=p,l=int(num(t.get('layer')) or 1),g=0,s=0,pf=False))
        else:A.append([3,'',p])
    elif not t.get('building'):area(t,p)
R=[r for r in R if any(inside(q,0) for q in r['p'])]
# ---------- Brückenprofile ----------
def dens(p,step=4):
    out=[]
    for a,b in zip(p,p[1:]):
        l=math.dist(a,b);n=max(1,math.ceil(l/step));out+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    return out+[p[-1]]
br=[r for r in R if r['b']];gr=set()
for r in R:
    if not r['b']:
        for q in r['p']:gr.add(q)
for k,_,p in A:
    if k==3:gr.update(p)
V={};adj=collections.defaultdict(list);fix={}
def vid(q):return V.setdefault((round(q[0],1),round(q[1],1)),len(V))
cells=collections.defaultdict(list)
for r in R:
    if r['b'] and r['l']<1:continue
    for a,b in zip(r['p'],r['p'][1:]):
        for i in range(int(min(a[0],b[0])//40),int(max(a[0],b[0])//40)+1):
            for j in range(int(min(a[1],b[1])//40),int(max(a[1],b[1])//40)+1):cells[i,j].append((r,a,b))
for k,_,p in A:
    if k==3:
        rr=dict(b=0,l=0,k=5,pf=False)
        for a,b in zip(p,p[1:]):
            for i in range(int(min(a[0],b[0])//40),int(max(a[0],b[0])//40)+1):
                for j in range(int(min(a[1],b[1])//40),int(max(a[1],b[1])//40)+1):cells[i,j].append((rr,a,b))
def cross(a,b,c,d):
    f=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    return f(a,b,c)*f(a,b,d)<0 and f(c,d,a)*f(c,d,b)<0
low={}
for r in br:
    d=dens(r['p']);r['d']=d;ids=[vid(q) for q in d];r['i']=ids
    for a,b,i,j in zip(d,d[1:],ids,ids[1:]):
        w=1/max(.3,math.dist(a,b));adj[i].append((j,w));adj[j].append((i,w))
        for q,c,e in {id(x):x for x in cells[int(a[0]//40),int(a[1]//40)]+cells[int(b[0]//40),int(b[1]//40)]}.values():
            if q is r or q['b'] and q['l']>=r['l'] or not cross(a,b,c,e):continue
            clear=2.7 if q['pf'] or q['k']==4 else 5.6 if q['k']==5 else 4.9
            if r['pf'] and q['k']==0:clear=2.6
            m=((c[0]+e[0])/2,(c[1]+e[1])/2)
            for v,pp in((i,a),(j,b)):low[v]=(max(clear+(5*q['l'] if q['b'] else 0),low.get(v,(0,))[0]),fine(*pp))
P=[None]*len(V)
for (x,z),i in V.items():P[i]=(x,z)
cnt=collections.Counter(q for r in br for q in(r['p'][0],r['p'][-1]))
y=np.array([fine(*q) if inside(q,2) else h(*q) for q in P]);ground=y.copy();free=np.ones(len(P),bool)
for q,i in V.items():
    if q in gr or cnt[q]==1:free[i]=False
for r in br:# Startwert: gerade Linie zwischen den Enden statt Talboden
    i=r['i'];n=len(i)-1
    for k,v in enumerate(i):
        if free[v]:y[v]=y[i[0]]+(y[i[-1]]-y[i[0]])*k/n
mn=np.full(len(P),-1e9)
for i,(c,g) in low.items():mn[i]=min(g,ground[i])+c
order=[i for i in range(len(P)) if free[i]]
for it in range(900):
    for i in order:
        s=t=0
        for j,w in adj[i]:s+=y[j]*w;t+=w
        v=s/t;y[i]+= (v-y[i])*1.6
        if y[i]<mn[i]:y[i]=mn[i]
    if it%300==0:print('Brücken Durchgang',it)
hid=sum(1 for i in order if y[i]<ground[i]-.3)
print(len(br),'Brücken',len(P),'Punkte, unter Gelände',hid)
for r in br:r['y']=[round(float(max(y[i],ground[i]-.1 if free[i] and i not in low else y[i])),2) for i in r['i']]
# ---------- Trasse ----------
def chains(parts):# Flussabschnitte in Fließrichtung verketten
    parts=[list(p) for p in parts];out=[]
    st={p[0]:p for p in parts}
    for p in parts:
        if any(q is not p and q[-1]==p[0] for q in parts):continue
        c=list(p);n=st.get(c[-1]);k=0
        while n and k<500:c+=n[1:];n=st.get(c[-1]);k+=1
        out.append(c)
    return sorted(out,key=len,reverse=True)
def clip(l):
    out=[[]]
    for q in l:
        if inside(q,2):out[-1].append(q)
        elif out[-1]:out.append([])
    return [c for c in out if len(c)>3]
used=set();rivers=[]
for c in chains(river):
    c=[q for q in c if q not in used];used.update(c)
    rivers+=clip(c)
rivers=[c for c in rivers if sum(math.dist(a,b) for a,b in zip(c,c[1:]))>400]
g=collections.defaultdict(list)
for p in mono:
    for a,b in zip(p,p[1:]):g[a].append(b);g[b].append(a)
def close(q):return min(g,key=lambda p:math.dist(p,q))
sv=[(n,v) for n,v in ST.items()]
def path(a,b):
    d={a:0};pr={};hp=[(0,a)]
    while hp:
        l,q=heapq.heappop(hp)
        if q==b:break
        if l>d[q]:continue
        for m in g[q]:
            k=l+math.dist(q,m)
            if k<d.get(m,1e9):d[m]=k;pr[m]=q;heapq.heappush(hp,(k,m))
    out=[b]
    while out[-1]!=a:out.append(pr[out[-1]])
    return out[::-1]
mst=[(n,q) for n,v in sv for q in v if min(math.dist(q,p) for p in g)<25]
W1=min(mst,key=lambda s:s[1][0]);E1=max(mst,key=lambda s:s[1][0]);print('Schwebebahn',W1,E1)
rail=path(close(W1[1]),close(E1[1]))
stations=[[n,round(sum(q[0] for q in v)/len(v),1),round(sum(q[1] for q in v)/len(v),1)] for n,v in ST.items()]
stations=[s for s in stations if min(math.dist(s[1:],q) for q in rail)<30 and inside(s[1:],30)]
if not any('Hauptbahnhof' in q[0] for q in stations):stations.append(['Hauptbahnhof',98,1343])
print('Wupper',[len(r) for r in rivers],'Trasse',len(rail),round(sum(math.dist(a,b) for a,b in zip(rail,rail[1:]))),len(stations),[s[0] for s in stations])
# ---------- Häuser ----------
def ctr(p):return sum(a[0] for a in p)/len(p),sum(a[1] for a in p)/len(p)
def cont(p,x,z):
    c=False;j=len(p)-1
    for i in range(len(p)):
        if (p[i][1]>z)!=(p[j][1]>z) and x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0]:c=not c
        j=i
    return c
bc=collections.defaultdict(list)
names={}
for t,p in osmB:
    xs=[q[0] for q in p];zs=[q[1] for q in p]
    if t.get('name') and inside(ctr(p)):names.setdefault(t['name'],[round(v,1) for v in ctr(p)])
    for i in range(int(min(xs)//50),int(max(xs)//50)+1):
        for j in range(int(min(zs)//50),int(max(zs)//50)+1):bc[i,j].append((t,p))
SHOP={'hairdresser':0,'beauty':0,'bakery':1,'pastry':1,'kiosk':2,'convenience':2,'tobacco':2,'optician':3,'hearing_aids':3,'florist':4,'books':5,'stationery':5,'bicycle':6,'car_repair':6,'motorcycle':6,'tyres':6,'cafe':7,'ice_cream':7,'restaurant':8,'fast_food':9,'supermarket':10,'variety_store':10,'chemist':10,'pharmacy':11,'doctors':11,'pub':12,'bar':12,'nightclub':12,'gambling':12,'clothes':13,'shoes':13,'jewelry':13,'department_store':13,'mobile_phone':14,'computer':14,'electronics':14}
q={'g':'{http://www.opengis.net/gml}','b':'{http://www.opengis.net/citygml/building/1.0}'}
# Schnelle Umrechnung UTM -> Spielmeter (Polynom 3. Grades, Fehler im mm-Bereich)
ge,gn=np.meshgrid(np.linspace(362500,380500,30),np.linspace(5667500,5686500,30));ge,gn=ge.ravel(),gn.ravel()
lo_,la_=toLL.transform(ge,gn);tx,tz=(lo_-7.147)*69800,(51.268-la_)*111250
ue,un=(ge-371500)/9000,(gn-5677000)/9000
B_=lambda u,v:[1,u,v,u*u,u*v,v*v,u*u*u,u*u*v,u*v*v,v*v*v]
M_=np.array([B_(a,b) for a,b in zip(ue,un)]);cX=np.linalg.lstsq(M_,tx,rcond=None)[0].tolist();cZ=np.linalg.lstsq(M_,tz,rcond=None)[0].tolist()
print('Umrechnung max. Fehler',np.abs(M_@cX-tx).max(),np.abs(M_@cZ-tz).max())
def ring(txt):
    f=[float(q) for q in txt.split()];out=[]
    for i in range(0,len(f),3):
        t=B_((f[i]-371500)/9000,(f[i+1]-5677000)/9000);a=(sum(p*q for p,q in zip(cX,t)),sum(p*q for p,q in zip(cZ,t)),f[i+2]-OFF)
        if not out or abs(a[0]-out[-1][0])+abs(a[1]-out[-1][1])+abs(a[2]-out[-1][2])>.12:out.append(a)
    if len(out)>1 and abs(out[0][0]-out[-1][0])+abs(out[0][1]-out[-1][1])+abs(out[0][2]-out[-1][2])<.12:out.pop()
    return out
def tidy(p):# kollineare Punkte entfernen
    i=0
    while len(p)>3 and i<len(p):
        a,b,c=p[i-1],p[i],p[(i+1)%len(p)];ux,uy,uz=b[0]-a[0],b[1]-a[1],b[2]-a[2];vx,vy,vz=c[0]-a[0],c[1]-a[1],c[2]-a[2]
        if math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)<.07*(math.hypot(vx,vy,vz)+1e-9):p.pop(i)
        else:i+=1
    return p
enc=lambda v,o:min(65535,max(0,int(round((v-o)*20))))
poiB=collections.defaultdict(list)
for k,x,z,n in POI:
    if k in SHOP:poiB[int(x//30),int(z//30)].append((SHOP[k],x,z))
def work(f):
    random.seed(f);nh=skip=0;info=[];cnts=collections.Counter();out=[]
    for ev,el in ET.iterparse(f):
        tag=el.tag.split('}')[1]
        if tag not in('Building',):continue
        ns=el.tag[:el.tag.index('}')+1];fn=el.findtext(ns+'function') or ''
        for part in [el]+[c for c in el.iter(ns+'BuildingPart')]:
            wa,ro,gd=[],[],[]
            for bb in part.findall(ns+'boundedBy'):
                for s in bb:
                    kind=s.tag.split('}')[1];tgt={'WallSurface':wa,'RoofSurface':ro,'GroundSurface':gd}.get(kind)
                    if tgt is None:continue
                    for pl in s.iter(q['g']+'Polygon'):
                        ex=pl.find(q['g']+'exterior')
                        for pos in ex.iter(q['g']+'posList'):
                            v=tidy(ring(pos.text))
                            if len(v)>2:tgt.append(v)
            if not gd or not ro:continue
            g=max(gd,key=len) if len(gd)==1 else max(gd,key=lambda p:abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))))
            xz=[(a[0],a[1]) for a in g];ar=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(xz,xz[1:]+xz[:1])))/2
            if ar<9 or not all(inside(a,6) for a in xz):skip+=1;continue
            cx,cz=ctr(xz);t={}
            for tt,p in bc[int(cx//50),int(cz//50)]:
                if cont(p,cx,cz):t=tt;break
            top=max(a[2] for r in ro for a in r);eave=min(a[2] for r in ro for a in r);base=min(a[2] for a in g);hh=top-base
            hs=[h(*a) for a in xz];b=t.get('building','');c=int((fn.split('_')+['0'])[1][:4] or 0) if '_' in fn else 0
            old=800<cz<1900 and -1700<cx<1500 or -1900<cz<700 and 2600<cx<6200
            if c in(3041,3042,3043) or b in('church','chapel') or t.get('amenity')=='place_of_worship':s=7
            elif c in(3020,3021,3023,3065) or b in('school','kindergarten','university') or 256<cx<390 and 645<cz<780 and ar>300:s=5
            elif c in(2463,2460,2461,2723,2700,2140,2143,2120,2100,2110,2111) or b in('garage','garages','industrial','warehouse','shed','hangar') or hh<3.7:s=6
            elif 2000<=c<2100 or 3000<=c<3100 or b in('office','commercial','retail') or hh>30 or ar>1500:s=4
            elif hh<9.5:s=random.choice((2,2,3,3,1))
            else:s=random.choice((0,0,0,1,1,2,3)) if old or cz>300 else random.choice((0,1,2,3,3))
            sh=0
            if s in(0,1,2,3,4) and hh>5:
                best=99
                for i in(-1,0,1):
                    for j in(-1,0,1):
                        for k2,x,z in poiB[int(cx//30)+i,int(cz//30)+j]:
                            d=0 if cont(xz,x,z) else min(math.dist((x,z),a) for a in xz)
                            if d<min(best,7):best=d;sh=k2+1
                if not sh and s!=2 and old and hh>9 and random.random()<.16:sh=random.randint(1,15)
            ti,tj=int((cx-MINX)//SIZE),int((cz-MINZ)//SIZE);ox,oz=MINX+ti*SIZE-1000,MINZ+tj*SIZE-1000;buf=[]
            buf+=[s,sh,enc(max(hs),-100),enc(min(hs),-100),enc(top,-100),enc(eave,-100),len(g)]
            for a in g:buf+=[enc(a[0],ox),enc(a[1],oz)]
            for grp in(wa,ro):
                buf.append(len(grp))
                for p in grp:
                    buf.append(len(p))
                    for a in p:buf+=[enc(a[0],ox),enc(a[1],oz),enc(a[2],-100)]
            buf.insert(0,len(buf)+1);out.append((ti+tj*(WX//SIZE),np.array(buf,np.uint16).tobytes()));nh+=1;cnts[s]+=1
            if hh>40:info.append((round(hh),round(cx),round(cz),t.get('name','')))
        el.clear()
    return out,cnts,info,skip
per=collections.defaultdict(list);cnts=collections.Counter();info=[];skip=0
with mp.get_context('fork').Pool(8) as pool:
    # NUR=karte überspringt die langsame Häuserumrechnung und lässt haus.gz stehen
    for n,(o,c,i,k) in enumerate(pool.imap_unordered(work,[] if os.environ.get('NUR')=='karte' else sorted(glob.glob(G+'/lod_*.gml')))):
        for t,b in o:per[t].append(b)
        cnts+=c;info+=i;skip+=k
        if n%40==0:print(n,sum(cnts.values()),'Häuser',flush=True)
idx=[0];blob=[];nt=(WX//SIZE)*(WZ//SIZE)
for t in range(nt):
    l=per.get(t,[]);blob+=l;idx.append(idx[-1]+sum(len(b) for b in l)//2)
print(sum(cnts.values()),'Häuser',cnts,'weggelassen',skip,len(info))
def pack(n,b):
    with gzip.open(OUT+'/'+n,'wb',6) as f:f.write(b)
    print(n,len(b)//1000,'kB ->',os.path.getsize(OUT+'/'+n)//1000,'kB')
if per:pack('haus.gz',np.array(idx,np.uint32).tobytes()+b''.join(blob))
pack('boden.gz',np.clip(np.round((H+100)*50),0,65535).astype(np.uint16).tobytes())
A=[a for a in A if any(inside(p,-200) for p in a[2])]
roads=[[r['w'],r['k'],r['o'],r['b'],r['n'],r['p'],r['g'],r['s']]+([[ [round(a,1),round(b,1),c] for (a,b),c in zip(r['d'],r['y'])]] if r['b'] else []) for r in R]
keep=set(SHOP)|{'traffic_signals','bus_stop','crossing','bench','waste_basket','post_box','recycling','hospital','police','fire_station','fuel','school','theatre','cinema','bank','place_of_worship','viewpoint','artwork','memorial','monument'}
out=dict(roads=roads,areas=A,rivers=rivers,rail=rail,stations=stations,names=names,poi=[p for p in POI if p[0] in keep],trees=trees,rows=rows,stand=stand)
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
pack('karte.gz',s.encode())
print(len(roads),'Wege',len(A),'Flächen',len(trees),'Bäume',len(out['poi']),'Orte',{k:v for k,v in names.items() if re.search('Stadthalle|Klinik|Polizei|Sparkasse|Opern|Rathaus|Stadion|Allee|Lasker',k)})
