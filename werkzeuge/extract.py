import json,collections,math
data=json.load(open('data/g0'))['elements']
ways=[(w.get('tags',{}),[(round((p['lon']-7.147)*69800,1),round((51.268-p['lat'])*111250,1)) for p in w['geometry'] if p]) for w in data if 'geometry' in w]
if __name__=='__main__':
 print(len(ways),collections.Counter(t.get('highway') for t,p in ways),collections.Counter(t.get('railway') for t,p in ways))
 for t,p in ways:
  n=t.get('name','')
  if any(k in n for k in ['Lasker','Deweer','Engelnberg','Mirker Hain','Döppersberg','Uellendahler Straße']) and (len(p)>6 or 'Lasker' in n):print(n,t.get('building'),t.get('highway'),p[0],p[-1],len(p))
