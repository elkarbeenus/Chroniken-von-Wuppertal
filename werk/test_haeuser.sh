#!/bin/sh
# Alle Häuser in 8 Teilen prüfen und zusammenzählen
cd "$(dirname "$0")/.." || exit 1
o=${TMPDIR:-/tmp}/haeuser-$$;mkdir -p "$o"
for i in ${1:-0 1 2 3 4 5 6 7};do (echo "globalThis.TEIL_=$i;globalThis.VON_=8;";cat werk/test_haeuser.js) >"$o/t$i.js";python3 werk/pruef.py "$o/t$i.js" --sek 100 >"$o/e$i";grep -v ERG "$o/e$i"|cut -c1-1500;done
python3 - "$o" <<'P'
import sys,glob,json
s={};n=0
for f in glob.glob(sys.argv[1]+'/e*'):
    for l in open(f):
        if l.startswith('ERG '):
            n+=1
            for k,v in json.loads(l[4:]).items():
                if k!='hi':s[k]=s.get(k,0)+v
                else:s['hi>1.5']=s.get('hi>1.5',0)+v[2]
print(n,'Teile',json.dumps(s,indent=0))
P
