#!/usr/bin/env python3
"""Kleiner Spielserver nur für diesen Rechner. Aufruf: server.py [Port] [Ordner] [--auto]
--auto: beendet sich von selbst, wenn kein Spielfenster mehr offen ist."""
import sys,os,time,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
auto='--auto' in sys.argv;arg=[a for a in sys.argv[1:] if a!='--auto']
bis=time.monotonic()+300# so lange darf der Browser beim ersten Start brauchen
class H(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.gz':'application/octet-stream','.woff2':'font/woff2'}
    def leer(self):
        self.send_response(204);self.end_headers()
    def do_GET(self):# /_da = Lebenszeichen des Spielfensters
        global bis
        if self.path=='/_da':bis=time.monotonic()+200;return self.leer()
        if self.path in('/','/index.html'):bis=max(bis,time.monotonic()+200)
        super().do_GET()
    def do_POST(self):# /_weg = Fenster zu oder neu geladen
        global bis
        if self.path!='/_weg':return self.send_error(404)
        bis=time.monotonic()+12;self.leer()
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')# immer die aktuelle Fassung laden
        super().end_headers()
    def log_message(self,*a):pass
port=int(arg[0]) if arg else 8770
ordner=arg[1] if len(arg)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'dist')
try:s=ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=ordner))
except OSError:sys.exit(f'Port {port} ist belegt')
def wache():
    while time.monotonic()<bis:time.sleep(1)
    s.shutdown()
if auto:threading.Thread(target=wache,daemon=True).start()
s.serve_forever()
