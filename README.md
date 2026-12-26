# Chroniken von Wuppertal

## Starten

**Am einfachsten:** `Chroniken-von-Wuppertal-x86_64.AppImage` doppelklicken. Das Spiel öffnet sich als eigenes Fenster in Brave, Chrome oder Chromium, sonst im Standardbrowser. Fenster zu, dann beendet sich auch der Server. Python 3 und ein Browser müssen installiert sein.

**Aus dem Ordner:** `./start.sh` ausführen, der Browser öffnet sich von selbst. Beenden mit Strg+C im Terminalfenster.
Von Hand: `python3 server.py` starten und http://127.0.0.1:8770/ öffnen.

**Bitte im normalen Browser spielen** (getestet in Brave), nicht im Vorschaufenster der Claude-App: Dort brachte der Grafiktreiber die RX 9070 mehrmals zum Hängen.

Der Spielstand liegt im Browser (localStorage, Schlüssel `chroniken-1`). Neu anfangen: Pausenmenü, „Geschichte neu starten“.

## Was drin ist

- Wuppertal von Vohwinkel bis Oberbarmen, dazu Cronenberg, Ronsdorf und Remscheid, ohne Ladebildschirm
- 31 Hauptaufträge mit Entscheidungen und 20 Nebenaufträge, Filmszenen, Minispiele, Abspann
- Unterwegs mit dem Auto und der Schwebebahn. Den Fluganzug baust du mit Seb im sechsten Auftrag selbst
- Fünf Weihnachtsmärkte, begehbare Räume, Läden, Wetter, Tag und Nacht, eigene Musik

### Neu in 1.2

- **Lockere Polizei statt Wachflieger:** Streifen reagieren nur auf das, was sie sehen, rennen kurz hinterher und geben schnell auf. Im Pausenmenü abschaltbar
- **Autos klauen und verkaufen:** Knacken, Nummernschild und Farbe wechseln, an Werkstätten in der ganzen Stadt verkaufen oder behalten
- **Tankstellen und Werkstätten:** tanken, reparieren, waschen. Tank und Zustand stehen in der Anzeige
- **Wohnungen mieten:** 18 Wohnungen über die Handy-Seite „Schräglage“ ansehen, besichtigen, mieten und einrichten
- **Handy mit Apps:** Freunde, Wohnungen, Autobörse, Jobs, Navi
- **Jobs auf der Straße:** Taxi, Überführung, Abschleppen, Begegnungen, Blitzerfotos
- **Überarbeitete Story** mit neuen Wendungen und Folgen deiner Entscheidungen
- **Bequemer:** mehrere Spielstände, Schnellreise, Pfeile auf der Straße, Kartenfilter, Tasten frei belegbar
- **Flüssiger:** Häuser und Boden laden in kleinen Portionen, Shader entstehen hinter dem Ladebildschirm

Spielstände aus 1.0 und 1.1 laufen weiter. Ein angefangener Auftrag beginnt von vorn.

### Neu in 1.1

- **Schwebebahn:** freie Trasse, 20 neu gebaute Haltestellen mit Treppen, Dach und Licht
- **Straßen:** geglättete Höhen, saubere Brücken, Stützmauern am Hang, Haltelinien und Zebrastreifen
- **Häuser:** Haustüren und Läden sitzen richtig zur Straße, nur noch einzelne Ausreißer
- **Autofahren:** neues Fahrgefühl mit Drift und Sprüngen, 10 Rennen, Tuning
- **Freunde und Stadtleben:** Handy, Treffen, Straßenereignisse, Fotomodus
- **Sammeln:** 100 Verstecke, 45 Erfolge, Kleidung, Einrichtung für die Bude, Tagebuch
- **Developer-Modus:** Grafik, Wetter, Verkehr, Aufträge und mehr zum Testen umschalten

## Steuerung

| | Zu Fuß | Auto | Fluganzug |
|---|---|---|---|
| WASD / Maus | laufen, umsehen | fahren | fliegen, umsehen |
| Umschalt | Sprint | Turbo | Boost |
| Leertaste / C | springen | Handbremse | hoch / runter |
| E | reden, einsteigen, reingehen | aussteigen | Zielflug |
| F / Maustaste | schlagen / Blaster | F: Rennen starten | feuern |
| T | Auto rufen | | |
| Q | abheben | Anzug anziehen, abheben | landen |
| H | Anzug an- und ablegen | | |
| R | | Radiosender | |
| K | | Tuning am eigenen Auto | |

Schwebebahn: E einsteigen, V Innen- oder Außenansicht. M: Karte, Aufträge, Grafik, Ton, Credits. N: Handy. B: Fotomodus. J: Tagebuch. F9 oder ^: Developer-Modus. Controller wird erkannt, das Steuerkreuz links öffnet das Handy, rechts das Tagebuch.

## Freunde und Namen

Seb, Lakrümeli (bester Freund), Ziege, Lord Super Krähe, Ayhmed und Mike gehören fest zur Geschichte. Ihre angezeigten Namen stehen oben in `dist/figuren.js`, die Credits in `dist/abspann.js`.
Die vier von der Elefantenbande (Nebenauftrag „Vier Neue“) heißen Jojo, Nuri, Piet und Toni und sind erfunden. Umbenennen: `const FREUNDE=[…]` in `dist/figuren.js`, dazu je eine Zeile in `dist/abspann.js` und `dist/minispiele.js`.
Die Hintergrundgeschichten aller Figuren sind frei erfunden.

## Bekannte Grenzen

- Fassaden, Läden, Bäume und Innenräume sind nachempfunden, keine Fotos der echten Häuser.
- Steam Deck und Controller sind nicht getestet. In dunklen Nebengassen ohne Laternen sieht man nachts wenig. Bei Rucklern im Pausenmenü die Grafikstufe senken.

## Testen

`python3 werk/pruef.py werk/test_bahn.js` startet eine Prüfung in einem unsichtbaren Brave, mit `--spiel` im laufenden Spiel. Der eigene Spielstand bleibt unberührt. `werk/test_quests.sh` spielt alle 51 Aufträge zweimal durch.

## Quellen und Lizenzen

- Gebäude (LoD2) und Gelände: Geobasis NRW, [Datenlizenz Deutschland Zero 2.0](https://www.govdata.de/dl-de/zero-2-0)
- Straßen, Wege, Bahn, Gewässer: © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). `dist/karte.gz` ist eine daraus abgeleitete Datenbank unter derselben Lizenz. Hinweis beim Weitergeben erhalten.
- Three.js (MIT) und Schrift Barlow (OFL), Lizenztexte in `dist/`

## AppImage bauen

`python3 appimage/bauen.py . Chroniken-von-Wuppertal-x86_64.AppImage RUNTIME`. RUNTIME ist die Startdatei `runtime-x86_64` von github.com/AppImage/type2-runtime oder irgendein vorhandenes AppImage vom Typ 2.

## Ordner

- `dist/` das Spiel, `server.py` und `start.sh` der Starter
- `appimage/` Bauskript, Icon und Starter fürs AppImage
- `werkzeuge/` so sind Karte und `funk.js` entstanden (`BAUPLAN.md` beschreibt die Auftragssprache). Die Rohkarten (6 GB) liegen nicht im Repo.
- `tests/` automatischer Durchspieler
