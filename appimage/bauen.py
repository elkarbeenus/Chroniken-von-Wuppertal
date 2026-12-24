#!/usr/bin/env python3
"""Baut das AppImage. Aufruf: bauen.py SPIELORDNER ZIEL.AppImage RUNTIME
RUNTIME: die offizielle Startdatei runtime-x86_64 (github.com/AppImage/type2-runtime)
oder ein vorhandenes AppImage, aus dem sie übernommen wird. Braucht mksquashfs und rsvg-convert."""
import sys,os,struct,shutil,subprocess,tempfile
spiel,ziel,quelle=sys.argv[1:4];hier=os.path.dirname(os.path.abspath(__file__));N='chroniken-von-wuppertal'
d=open(quelle,'rb').read();so,=struct.unpack_from('<Q',d,40);es,n,si=struct.unpack_from('<HHH',d,58)
if d[:4]!=b'\x7fELF' or d[8:11]!=b'AI\2':sys.exit('Keine AppImage-Startdatei (Typ 2): '+quelle)
kopf=bytearray(d[:so+es*n]);sek=lambda i:struct.unpack_from('<IIQQQQ',d,so+es*i);namen=sek(si)[4]
for i in range(n):# Update-Adresse und Signatur des fremden Pakets leeren
    a,typ,_,_,off,len_=sek(i);name=d[namen+a:d.index(b'\0',namen+a)]
    if name in(b'.upd_info',b'.sha256_sig',b'.sig_key',b'.digest_md5') and typ!=8:kopf[off:off+len_]=bytes(len_)
with tempfile.TemporaryDirectory() as t:
    A=t+'/AppDir';os.makedirs(A+'/spiel')
    shutil.copytree(spiel+'/dist',A+'/spiel/dist');shutil.copy(spiel+'/server.py',A+'/spiel/')
    shutil.copy(hier+'/AppRun',A);os.chmod(A+'/AppRun',0o755);shutil.copy(f'{hier}/{N}.desktop',A)
    subprocess.run(['rsvg-convert','-w','256','-h','256',f'{hier}/{N}.svg','-o',f'{A}/{N}.png'],check=True);shutil.copy(f'{A}/{N}.png',A+'/.DirIcon')
    subprocess.run(['mksquashfs',A,t+'/s','-root-owned','-noappend','-comp','zstd','-quiet','-no-progress'],check=True)
    with open(ziel,'wb') as f:f.write(kopf);f.write(open(t+'/s','rb').read())
os.chmod(ziel,0o755);print(ziel,round(os.path.getsize(ziel)/1e6,1),'MB')
