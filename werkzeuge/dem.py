import math,urllib.request as u,concurrent.futures as f
def xy(lat,lon):return (lon+180)/360*16384,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)*8192
x,y=xy(51.268,7.147)
def get(pair):
 i,j=pair
 try:u.urlretrieve('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/%d/%d.png'%(i,j),'../dem%d_%d.png'%(i,j))
 except Exception as e:print(e)
with f.ThreadPoolExecutor(12) as t:list(t.map(get,[(int(x)+i,int(y)+j) for i in [-1,0,1,2] for j in [-1,0,1,2]]))
