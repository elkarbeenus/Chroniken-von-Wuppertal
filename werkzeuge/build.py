from extract import *
from PIL import Image,ImageFilter
import glob,random,numpy as np
random.seed(12)
exec(open('data/dem.py').read().split('def get')[0])
im=Image.new('RGB',(1024,1024))
for fn in glob.glob('data/dem*.png'):
 i,j=map(int,fn[8:-4].split('_'));im.paste(Image.open(fn),((i-8516)*256,(j-5464)*256))
a=np.array(im,dtype=float);a=a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
a=np.array(Image.fromarray(np.uint8(np.clip(a-100,0,255))).filter(ImageFilter.GaussianBlur(2)))
def elev(i,j):
 v,u=xy(51.268-j/111250,7.147+i/69800)
 return int(a[round((u-5464)*256),round((v-8516)*256)])-36
D=[elev(x,z) for z in range(-2112,2113,12) for x in range(-1344,1537,12)]
print(min(D),max(D),[elev(*p) for p in [(-940,1520),(315,736),(0,-436)]])
B=[];R=[];T=[];L=[];P=[]
for fn in glob.glob('data/gg*')[:1]:
 for w in json.load(open(fn))['elements']:
  def pt(v):return (round((v['lon']-7.147)*69800,1),round((51.268-v['lat'])*111250,1))
  if w['type']=='node':T.append(pt(w))
  elif 'geometry' in w:
   if w['tags'].get('amenity')=='school':
    if 'Lasker' in w['tags'].get('name',''):print(w['bounds'])
   else:ways.append((w['tags'],list(map(pt,w['geometry']))))
for t,p in ways:
 if len(p)<2:continue
 x,z=p[0];b=t.get('building');k=t.get('highway');n=t.get('name','')
 if b and len(p)>3 and -1185<x<1390 and -2060<z<1990:
  if p[0]==p[-1]:p.pop()
  s=256<x<390 and 645<z<780 and max(q[0] for q in p)-min(q[0] for q in p)>22
  try:h=float(t['height'].replace(' m','')) if 'height' in t else float(t['building:levels'])*3.25+1
  except:h=4 if b in ('garage','garages','shed','roof','hut') else random.choice([11,14,17,14,18]) if z>230 else random.choice([8,10,13,16])
  B.append([round(min(105,h),1),5 if s else random.randrange(5),p])
 elif k and k not in ('elevator','platform','corridor','construction') and not t.get('tunnel')=='yes':
  w=dict(primary=10,secondary=9,motorway=11,tertiary=7,residential=6,footway=1.8,steps=2,path=1.6,service=3,cycleway=2,track=3).get(k,4.5)
  R.append([w,p,n])
 elif t.get('waterway')=='river' and n=='Wupper':R.append([-22,p,n])
 elif t.get('railway')=='monorail' and p[0][0]<p[-1][0]:L.extend(p)
 elif t.get('leisure')=='park' or t.get('landuse') or t.get('natural')=='wood':R.append([0,p,n])
print(len(B),len(R),len(T),len(L))
L=sorted(set((x,z) for x,z in L if -1230<x<1350))
for name,d in [('city',[B,sorted(R,key=lambda v:v[0]),T,L]),('relief',D)]:
 with open('dist/'+name+'.js','w') as f:f.write('// '+('© OpenStreetMap contributors • ODbL 1.0 • https://www.openstreetmap.org/copyright' if name=='city' else 'Mapzen terrain tiles • AWS Open Data')+'\nexport default '+json.dumps(d,ensure_ascii=False,separators=(',',':')))
for t,p in ways:
 if t.get('name')=='Else-Lasker-Schüler-Straße' and len(p)>8 or t.get('building') and len(p)==34 and 260<=min(x for x,z in p)<261:print(p)

