#!/bin/sh
# Startet Chroniken von Wuppertal und öffnet das Spiel im Browser. Beenden mit Strg+C.
cd "$(dirname "$0")" || exit 1
(sleep 1; xdg-open http://127.0.0.1:8770/) &
exec python3 server.py 8770
