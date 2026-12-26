#!/usr/bin/env python3
"""Test auf der echten Grafikkarte: gpu.py [SKRIPT.js] [--sek 300] [--dichte 2]. --dichte 2 rechnet auf einem 1080p-Monitor in 4K. Öffnet ein eigenes Brave-Vollbild mit eigenem Testprofil.
STAND='{…}' als Umgebungsvariable: mit diesem Spielstand starten. Startet nicht, solange pengvin läuft. Bricht ab, wenn ein Bild länger als 2,5 s braucht oder die Karte wegfällt."""
import os,sys,re,subprocess,threading,functools,time,base64,urllib.parse,shutil,signal
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
if subprocess.run(['pgrep','-x','pengvin'],stdout=subprocess.DEVNULL).returncode==0:sys.exit('pengvin läuft noch, kein GPU-Test')
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=R+'/dist';a=sys.argv[1:];sek=int(a[a.index('--sek')+1]) if '--sek' in a else 300
skript=open(a[0] if a and a[0].endswith('.js') else R+'/werk/gpu_mess.js',encoding='utf8').read();fertig=threading.Event();os.makedirs(R+'/werk/bilder',exist_ok=True)
src=open(R+'/werk/pruef.py').read();KOPF=re.search(r"KOPF='''(.*?)'''",src,re.S).group(1);KOPF=KOPF[KOPF.index('loseContext()}')+14:];KOPF="globalThis.WESTEND_WARM=1;for(let k of ['keydown','keyup','mousedown','mouseup','mousemove','click','wheel','pointerdown','pointermove','pointerup','gamepadconnected'])addEventListener(k,e=>{if(e.isTrusted){e.stopImmediatePropagation();e.preventDefault()}},{capture:true,passive:false});Object.defineProperty(Navigator.prototype,'getGamepads',{value:()=>[],writable:true,configurable:true});"+KOPF;KOPF=(f"for(let [k,v] of [['devicePixelRatio',{a[a.index('--dichte')+1]}],['innerWidth',1920],['innerHeight',1080]])Object.defineProperty(window,k,{{get:()=>v}});" if '--dichte' in a else '')+KOPF;SP=re.search(r"SP='''(.*?)'''",src,re.S).group(1)
class H(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.gz':'application/octet-stream'}
    def do_POST(s):
        b=s.rfile.read(int(s.headers['Content-Length'] or 0)).decode()
        if s.path.startswith('/_foto?'):open(R+'/werk/bilder/'+os.path.basename(urllib.parse.unquote(s.path[7:]))+'.jpg','wb').write(base64.b64decode(b.split(',')[1]))
        elif b=='__ENDE__':fertig.set()
        elif s.path=='/_sag':print(b,flush=True)
        s.send_response(204);s.end_headers()
    def do_GET(s):
        if s.path.split('?')[0]!='/_gpu':return super().do_GET()
        t=open(D+('/funk.html' if os.path.exists(D+'/funk.html') else '/index.html'),encoding='utf8').read();i=t.index('<script type="module">')
        b=(t[:i]+'<script>'+KOPF+'</script><script type="module">'+('globalThis.STAND='+os.environ['STAND']+';' if os.environ.get('STAND') else '')+SP.replace('{q:0,','{q:2,').replace('while(G.movie)G.next(true)','for(let n=0;n<60&&G.movie;n++)G.next(true)')+'try{\n'+skript+"\n}catch(e){await sag('FEHLER '+(e.stack||e))}\nawait sag('__ENDE__')</script></body></html>").encode()
        s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def log_message(s,*a):pass
def ende(*x):raise SystemExit('beendet')
for q in (signal.SIGTERM,signal.SIGINT,signal.SIGHUP):signal.signal(q,ende)
s=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));threading.Thread(target=s.serve_forever,daemon=True).start()
prof=os.path.expanduser('~/.var/app/com.brave.Browser/cache/chroniken-test-gpu');shutil.rmtree(prof,ignore_errors=True);t0=time.strftime('%Y-%m-%d %H:%M:%S')
b=subprocess.Popen(['flatpak','run','com.brave.Browser','--user-data-dir='+prof,'--no-first-run','--mute-audio','--kiosk','--start-fullscreen',f'--app=http://127.0.0.1:{s.server_port}/_gpu'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
try:ok=fertig.wait(sek)
except SystemExit:ok=False
if not ok:print(f'ABBRUCH nach {sek} s')
subprocess.run(['pkill','-f','--','--user-data-dir='+prof]);time.sleep(1);subprocess.run(['pkill','-9','-f','--','--user-data-dir='+prof]);shutil.rmtree(prof,ignore_errors=True)
k=subprocess.run(['journalctl','-k','--since',t0,'--no-pager'],capture_output=True,text=True).stdout;f=[z for z in k.split('\n') if re.search(r'amdgpu.*(hang|reset|timeout|error|fault)',z,re.I)]
print('Grafiktreiber:',f[:5] or 'keine Fehler');sys.exit(0 if ok else 1)
