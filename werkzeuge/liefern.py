import re,os,shutil,sys
Q='dev/dist';Z=sys.argv[1]
# alle Dateien einsammeln, die das Spiel wirklich lädt
offen=['funk.html'];da=set()
while offen:
    f=offen.pop()
    if f in da:continue
    da.add(f)
    if not f.endswith(('.js','.html','.css')) or f=='three.js':continue
    t=open(f'{Q}/{f}',errors='replace').read()
    for m in re.findall(r"""['"(`](?:\./)?([\w.-]+\.(?:js|css|gz|woff2|json|png|txt))['")`]""",t):
        if os.path.exists(f'{Q}/{m}') and not m.startswith(('_','stand')):offen.append(m)
da|={'barlow-LICENSE.txt','three-LICENSE.txt'}
print(len(da),sorted(da));print('nicht dabei:',sorted(set(os.listdir(Q))-da))
os.makedirs(f'{Z}/dist',exist_ok=True)
for f in da:shutil.copy2(f'{Q}/{f}',f'{Z}/dist/{"index.html" if f=="funk.html" else f}')
shutil.copy2('dev/server.py',f'{Z}/server.py')
