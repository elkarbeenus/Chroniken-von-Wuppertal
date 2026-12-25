#!/usr/bin/env python3
"""Führt eine Prüfung im Hintergrund auf der CPU aus (ohne Grafikkarte, niedrigste Priorität).
pruef.py SKRIPT.js [--spiel] [--sek 60] [--bild ziel.jpg] [--gross 960x540]
Das Skript läuft als Modul im Browser. Ausgabe mit  await sag(wert).  Relative Importe zeigen auf dist/.
ohne --spiel: nur leere Seite, z.B.  const W=await import('./tal.js')   (schnell, für Geometrie)
mit --spiel:  das ganze Spiel ist geladen, globalThis.WESTEND ist da und angehalten (rund 20-40 s Ladezeit)
Bilder: im Skript  await foto('name')  speichert werk/bilder/name.jpg (nur mit --spiel, Software-Grafik, langsam)
--eilig: eigener Platz, nur für den Hauptagenten.
Es läuft höchstens eine Prüfung gleichzeitig, weitere warten."""
import sys,os,time,subprocess,threading,functools,fcntl,urllib.parse,base64,shutil,signal
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=R+'/dist';a=sys.argv[1:]
opt=lambda n,d:a[a.index(n)+1] if n in a else d
sek=int(opt('--sek','60'))*2;spiel='--spiel' in a;g=opt('--gross','960x540');skript=open(a[0],encoding='utf8').read()
os.makedirs(R+'/werk/bilder',exist_ok=True);fertig=threading.Event();start=time.time()
KOPF='''{const g=document.createElement('canvas').getContext('webgl2'),e=g?.getExtension('WEBGL_debug_renderer_info'),n=g?g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER):'';if(g&&!/llvmpipe|swiftshader/i.test(n)){fetch('/_sag',{method:'POST',body:'FEHLER Prüfung läuft auf der echten Grafikkarte, abgebrochen: '+n}).then(()=>fetch('/_sag',{method:'POST',body:'__ENDE__'}));throw Error('echte Grafikkarte')}g?.getExtension('WEBGL_lose_context')?.loseContext()}
const sag=x=>fetch('/_sag',{method:'POST',body:typeof x==='string'?x:JSON.stringify(x)});globalThis.sag=sag;
addEventListener('error',async e=>{await sag('FEHLER '+e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno);if(e.error instanceof SyntaxError)sag('__ENDE__')});addEventListener('unhandledrejection',e=>sag('FEHLER '+(e.reason?.stack||e.reason)));
{const ce=console.error;console.error=(...a)=>{sag('KONSOLE '+a.map(x=>x?.stack||x).join(' ').slice(0,600));ce(...a)}}
'''
SP='''localStorage.setItem('chroniken-1',JSON.stringify(globalThis.STAND||{q:0,fertig:['q01','q02','q03','q04','q05','q05b'],flags:{anzug:true},lauf:null,ton:false,musik:false}));
await import('./funk.js');while(!globalThis.WESTEND||!document.getElementById('load').hidden)await new Promise(r=>setTimeout(r,100));const G=WESTEND;G.paused=true;while(G.movie)G.next(true);
globalThis.foto=async n=>{G.zeichne(1/60);const c=document.getElementById('screen'),o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);await fetch('/_foto?'+n,{method:'POST',body:o.toDataURL('image/jpeg',.7)})}
'''
class H(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.gz':'application/octet-stream'}
    def do_POST(s):
        b=s.rfile.read(int(s.headers['Content-Length'] or 0)).decode()
        if s.path.startswith('/_foto?'):
            n=os.path.basename(urllib.parse.unquote(s.path[7:]))+'.jpg';open(R+'/werk/bilder/'+n,'wb').write(base64.b64decode(b.split(',')[1]));print('Bild werk/bilder/'+n,flush=True)
        elif b=='__ENDE__':fertig.set()
        elif s.path=='/_sag':print(b,flush=True)
        s.send_response(204);s.end_headers()
    def do_GET(s):
        if s.path=='/_da':s.send_response(204);s.end_headers();return
        if s.path.split('?')[0]=='/_pruef':
            t=open(D+('/funk.html' if os.path.exists(D+'/funk.html') else '/index.html'),encoding='utf8').read();i=t.index('<script type="module">')
            t=t[:i]+'<script>'+KOPF+'</script><script type="module">'+(SP if spiel else '')+'try{\n'+skript+"\n}catch(e){await sag('FEHLER '+(e.stack||e))}\nawait sag('__ENDE__')</script></body></html>"
            b=t.encode();s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b);return
        super().do_GET()
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def log_message(s,*a):pass
halt=None
spielt=lambda:subprocess.run(['pgrep','-x','pengvin'],stdout=subprocess.DEVNULL).returncode==0
while not halt:
    for i in ((1,) if spielt() else (1,2,3)):# spielt der Besitzer, läuft nur eine Prüfung
        f=open(f'/tmp/chroniken-pruef{i}.sperre','w')
        try:fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);halt=f;break
        except OSError:f.close()
    else:time.sleep(.5)
def ende(*x):raise SystemExit('beendet')
for q in (signal.SIGTERM,signal.SIGINT,signal.SIGHUP):signal.signal(q,ende)
def waisen():# Browser wegräumen, deren pruef.py nicht mehr lebt
    for p in os.listdir('/proc'):
        if p.isdigit():
            try:
                c=open(f'/proc/{p}/cmdline','rb').read().decode(errors='replace');i=c.find('/cache/chroniken-pruef-')
                if i>=0:
                    v=c[i+23:].split('\0')[0].split('/')[0]
                    if v.isdigit() and not os.path.exists('/proc/'+v):os.kill(int(p),signal.SIGKILL)
            except OSError:pass
waisen()
s=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));threading.Thread(target=s.serve_forever,daemon=True).start()
prof=os.path.expanduser(f'~/.var/app/com.brave.Browser/cache/chroniken-pruef-{os.getpid()}')
kern={1:{7,15},2:{6,14},3:{5,13}}[i];kerne=','.join(map(str,kern))# je Prüfung ein Kern
spielt_jetzt=False
def leise():# Brave setzt die Seitenprozesse selbst wieder auf normale Priorität, darum laufend zurückstufen
    global spielt_jetzt
    while not fertig.is_set():
        spielt_jetzt=spielt()
        for p in os.listdir('/proc'):
            if p.isdigit():
                try:
                    if prof.encode() in open(f'/proc/{p}/cmdline','rb').read():
                        for t in os.listdir(f'/proc/{p}/task'):
                            if os.sched_getscheduler(int(t))!=os.SCHED_IDLE:os.sched_setscheduler(int(t),os.SCHED_IDLE,os.sched_param(0))
                            os.sched_setaffinity(int(t),{7,15} if spielt_jetzt else kern)
                except OSError:pass
        time.sleep(.5)
threading.Thread(target=leise,daemon=True).start()
b=subprocess.Popen(['taskset','-c',kerne,'nice','-n','19','flatpak','run','--nodevice=all','--nodevice=dri','com.brave.Browser','--headless=new','--user-data-dir='+prof,'--no-first-run','--mute-audio','--disable-gpu','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size='+g.replace('x',','),f'http://127.0.0.1:{s.server_port}/_pruef'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
try:ok=fertig.wait(sek)
except SystemExit:ok=False
fertig.set()
if not ok:print(f'ABBRUCH nach {sek} s')
subprocess.run(['pkill','-f','--','--user-data-dir='+prof]);time.sleep(.5);subprocess.run(['pkill','-9','-f','--','--user-data-dir='+prof]);shutil.rmtree(prof,ignore_errors=True)
print(f'[{time.time()-start:.0f} s]');sys.exit(0 if ok else 1)
