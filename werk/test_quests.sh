#!/bin/sh
# Alle Aufträge in Teilen, zweimal: erste und letzte Antwort
cd "$(dirname "$0")/.." || exit 1
o=${TMPDIR:-/tmp};for w in ${1:-0 1};do for i in ${2:-0 1 2 3};do (echo "globalThis.TEIL=$i;globalThis.VON=4;globalThis.WAHL=$w;";cat werk/test_quests.js)>"$o/q$w$i.js";echo "Antwort $w Teil $i";python3 werk/pruef.py "$o/q$w$i.js" --spiel --sek 280 --gross 320x180|cut -c1-700;done;done
