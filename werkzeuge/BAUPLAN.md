# CHRONIKEN VON WUPPERTAL – Bauplan (gemeinsamer Vertrag für alle Module)
Das Spiel heißt "Chroniken von Wuppertal" (NICHT "Wuppertal lebt"). "Wuppertal lebt" darf nur noch als Titel von Quest 30 vorkommen.
Browserspiel, reine ES-Module, Three.js r160 lokal (`dist/three.js`, über `dist/world.js` als `T`), kein Build, keine Pakete, kein Netz, keine fremden Assets.
Alles auf Deutsch, Stil des vorhandenen Codes (kompakt). Läuft auf RX 9070 und möglichst Steam Deck. Kein Node auf dem Rechner.
Entwicklungsserver: http://127.0.0.1:8766/ (zeigt `dist/`). NIE Port 8765 anfassen: dort spielt der Besitzer. Nur die eigene(n) Datei(en) anfassen.
Koordinaten: Meter, y hoch, x Ost, z Süd. `angle` a: Blickrichtung (sin a, -cos a); `model.rotation.y=-angle`.

## Ton der Geschichte
El Laküe (Spielfigur, "du") und seine Freunde in Wuppertal. Alle Eigenschaften und Geschichten der Figuren sind frei erfunden. Freundschaft über alles, derber, warmer, komischer Straßenton ("Bruder", "Digga", "peitschen" = etwas mit Vollgas machen, "Dicker"), dazwischen ehrlich ernste Momente. Brutal darf es werden (Schlägerei, Blut, Notaufnahme), nie Splatter, nie sexuell, keine Beleidigungen wegen Herkunft/Religion/Sexualität/Behinderung. Alle Figuren sind erwachsen. Kiffen/Growen ist Komik und Feierabend (legal in Deutschland: drei Pflanzen, erwachsen): keine echten Anbau- oder Drogenanleitungen, kein Verkauf an Jugendliche. Die Freunde sind echte Menschen: liebevoll zeichnen, nie als Verräter, Verbrecher oder Witzfigur; keine Klischees nach Herkunft. Keine echten Firmen/Politiker als Bösewicht. Stromdiebstahl, Einbruch usw. ohne nachmachbare Technik.
Figuren (ids):
- `lakuee` El Laküe: Spielfigur, trockener Humor, hält alle zusammen.
- `seb` Seb: Bastler, PC-Mensch, baut Anzug und Funk, immer am Peitschen, raucht gern einen.
- `lakruemeli` Lakrümeli: Autoschrauber, kramt beim Einkaufen ewig rum, kennt jedes Sonderangebot, auch PC-Kram.
- `ziege` Ziege: tiefenentspannt, Growbox und Kleingarten in Cronenberg, denkt in Bildern, überraschend weise.
- `kraehe` Lord Super Krähe: Zocker, nachtaktiv, großspurig-königlich ("Der Lord hat gesprochen"), raucht mit.
- `ayhmed` Ayhmed: Abschleppwagen, Organisator, redet schnell, kennt überall jemanden, absolut loyal.
- `mike` Mike: Boxhalle in Barmen, groß, ruhig, größtes Herz, lacht am lautesten.
- `platz1`..`platz4`: Jojo, Nuri, Piet und Toni, die erfundene Elefantenbande (Nebenauftrag „Vier Neue“).
Erfunden: `mira` (Sebs Schwester, Schwebebahnfahrerin), `erna` (Oma Erna, 84, Nachbarin, Seele des Hauses), `kralle` (Geldeintreiber), `torben` (Kralles Mann, schleimt sich ein, der Verräter), `stahl` (Dr. Viktoria Stahl, Chefin der erfundenen Firma TALWERK Energie), `polizist` (Hauptkommissarin Brandt), `sani`, `schlaeger`, `passant`.
TALWERK fälscht Zähler, kassiert Leute ab und schaltet Viertel dunkel, um das Netz billig zu bekommen. Ihre Wachdrohnen: MANTIS usw., ihr Riesending: TALWÄCHTER.

## Orte (ids) – mehr gibt es nicht
hbf, doeppersberg, laurentius, luise (Luisenviertel), stadthalle, schwimmoper, sparkasse, uni, zoo, stadion, sonnborn, vohwinkel, vohwinkel_markt, arrenberg, klinik (Krankenhaus Arrenberg), feuerwache (Alte Feuerwache), oelberg, mirke, uellendahl, engelnberg, nordpark, barmen, altermarkt, opernhaus, toelleturm, barmer_anlagen, oberbarmen, langerfeld, ronsdorf, talsperre (Ronsdorfer Talsperre), lichtscheid, cronenberg, muengsten (Müngstener Brücke), remscheid, remscheid_hbf, stadtpark_rs, hasten, luettringhausen, wupperufer, umspannwerk, schrottplatz, polizei, talwerk (Zentrale), funkturm
Türen/Wohnorte: bude (El Laküe + Oma Erna, Ölberg), seb_bude (Luisenviertel), werkstatt (Lakrümeli, Vohwinkel), garten (Ziege, Cronenberg), kraehe_keller (Barmen), halle (Mikes Boxhalle, Oberbarmen), abschlepp (Ayhmeds Hof, Langerfeld), kiosk, markt (Supermarkt, Elberfeld), kneipe (Ölberg)

## Räume (begehbar, `raeume.js`)
bude, seb_bude, werkstatt, garten (Laube mit Growbox), kraehe_keller, halle, kiosk, markt, kneipe, klinik, polizei, umspannwerk, talwerk, buero_abschlepp
```js
export const RAEUME={id:{name,ort}}           // ort = Orte-id der Tür
export function raum(id)                       // baut beim ersten Mal, danach Cache; liefert:
// {id,name,g,y,start:{x,z,angle},ausgang:{x,z},punkte:{name:{x,z,angle}},collide(o,r):bool,ray(a,b):0..1,licht(an:bool),update(t)}
```
Weltkoordinaten: Räume liegen unter der Karte, y=-500, je Raum eigener Platz x=RaumIndex*80, z=0 (Mittelpunkt). `g.visible` schaltet die Engine. Materialien Lambert/Basic mit Vertexfarben, je Raum <25 Draw Calls (`bake` aus world.js), eigene PointLights höchstens 2 (nur sichtbar, solange g sichtbar). Raumhöhe ≥3 m, Decke vorhanden, 8–16 m groß, vollgestellt und erzählerisch (Poster, Pizzakartons, Monitore, Sofas...). `ray` = Anteil bis Wand (für die Kamera). Jeder Raum hat mindestens die Punkte `wirt` (wo die Hauptperson steht), `sofa` oder `sitz`, `tisch`, `a`, `b`, `c` (freie Stehplätze).

## Figuren (`figuren.js`)
```js
export const LEUTE={id:{name,rolle,farbe}}     // alle ids oben; platz1..4 mit gut sichtbarem Kommentar zum Umbenennen
export function figur(id,neu=false)            // Akteur wie person() in actors.js: {model,body,torso,arms[2],legs[2],blob,kind,x,z,angle,hp,pace,punch,hit,down}; ohne neu gecacht; model in scene, anfangs visible=false
export function passant()                      // neue Zufallsfigur (Kleidung, Größe, Haare, Rucksack, Regenschirm, Hund...), billig: höchstens 5 Meshes
export function haltung(a,dt,name,v=0)         // stehen, gehen, reden, sitzen, rauchen, zocken, schrauben, tanzen, liegen, jubeln, traurig, boxen, tragen, getroffen – setzt nur Gelenke/body, NICHT model.position
```
## Minispiele (`minispiele.js`)
```js
export function spiele(name,{titel,schwer=1,wer}={}) // Promise<{ok:boolean,punkte:0..100}>
export const SPIELE={name:{titel,hilfe}}
```
Vollbild-Overlay als eigenes DOM+Canvas (eigenes <style> im Modul), 20–60 s lang, Tastatur+Maus+Controller, Escape = aufgeben (ok:false). Tastendrücke während des Spiels per Capture abfangen (stopImmediatePropagation), danach alles aufräumen. Wenn `globalThis.WESTEND_AUTO` wahr ist: sofort {ok:true,punkte:80}.
Namen: schrauben, pcbau, loeten, sicherung, kabel, hacken, zocken, kochen, giessen, einkaufen, boxen, chillen, funk, schloss, mischpult, generator

## Klang (`klang.js`) – vorhandene Exporte bleiben kompatibel: klang{on,music}, wake, tone, burst, boom, hum(kind,speed), dazu
```js
export function music(stimmung)  // jeden Frame aufgerufen: stadt, auto, flug, chill, kampf, boss, dunkel, traurig, szene, spannung, sieg, abspann, still
```
## Quest-Sprache (`quests1.js`, `quests2.js`, `quests3.js`: `export default [Quest,...]`)
```js
{id:'q01',nr:1,titel:'Licht aus',haupt:true,geber:'erna',ort:'bude',lohn:200,schritte:[Schritt,...]}   // Nebenquests: id 'n01', haupt:false, ab:<Hauptquest-Nr, nach der sie erscheint>
```
Jeder Schritt: `{typ,...}` plus optional `id` (Sprungziel), `zu` (danach zu Schritt-id springen statt weiter), `wenn:{flag:wert}` (sonst überspringen; Wert true/false/Text/Zahl; `{geld:{min:200}}` erlaubt), `setze:{flag:wert}`, `geld:±n`, `welt:{strom:bool,wetter:'klar'|'regen'|'nebel',zeit:'tag'|'abend'|'nacht'}`, `musik:'stimmung'`.
Typen:
- `szene` {bilder:[{wer,t,ort?|raum?,punkt?,mit?:[ids],haltung?,kamera?:'nah'|'halb'|'total'|'schwenk'|'drohne'|'schulter'|'boden',effekt?:'wackeln'|'blitz'|'dunkel'|'zeitlupe'}]} – Cutscene, je Bild ein Satz bis drei Sätze Text (max ~220 Zeichen). `wer:'lakuee'` ist die Spielfigur, `wer:null` = Erzähler/Texttafel.
- `geh` {ort,text,r?:Meter,art?:'fuss'|'auto'|'flug'|'bahn',mit?:[ids],funk?:[{wer,t}],sek?:Zeitlimit} – hinkommen; funk = Gespräch unterwegs
- `raum` {raum,text} – Gebäude betreten; `raus` {text} – wieder raus
- `rede` {wer,ort?|raum?,punkt?,haltung?,zeilen:[{wer,t}],text?} – hingehen und mit E ansprechen
- `wahl` {wer,frage,optionen:[{t,zu?,setze?,geld?}]} – 2 bis 4 Antworten, spürbare Folgen
- `spiel` {spiel,titel,schwer,ok?:'id',fehl?:'id'} – Minispiel, ohne fehl: noch mal versuchen
- `kampf` {ort?|raum?,gegner:[{art:'schlaeger'|'drohne'|'boss',n,name?}],text,mit?:[ids]} – alle besiegen (mit = Freunde kämpfen mit)
- `sammeln` {ort,was,n,r,text} – n Gegenstände im Umkreis r (30..150) finden
- `schalter` {ort,was,n,r,sek?,text} – n Dinge im Umkreis bedienen (E halten)
- `folge` {wer,von,nach,text,fahrzeug?:bool} – jemandem mit 12–60 m Abstand unbemerkt folgen
- `flucht` {sterne:1..5,text} – Verfolger abhängen
- `halte` {ort,sek,r,wellen?:[{art,n}],text} – Ort halten/beschützen
- `rennen` {punkte:[orte],sek,art?:'auto'|'flug',gegner?:id,text} – Strecke auf Zeit (nahe beieinanderliegende Orte wählen!)
- `chillen` {wer:[ids],raum?|ort?,sek?,zeilen:[{wer,t}],text} – zusammen sitzen, Gespräch läuft
- `warte` {sek,text} – Zeit vergeht (max 15)
- `ende` {t} – Quest-Abschluss (letzter Schritt; `zu` von Zweigen führt dorthin oder zu einem früheren gemeinsamen Schritt)
Hauptquests: 14–24 Schritte, mindestens 6 verschiedene Typen, höchstens ein Drittel `geh`, mindestens eine echte `wahl` mit eigenem Zweig von mehreren Schritten, mindestens zwei `szene`. Jeder Sprung muss auf eine vorhandene id zeigen, keine Endlosschleifen.
Flags dürfen später Texte/Zweige ändern. Gemeinsame Flags (Quest, Werte): strom_ehrlich(1 bool), karte_ehrlich(2 bool), golf_name(3 Text 'Gudrun'|'Blitz'), nachbar_freund(4 bool), kraehe_sieg(5 bool), erna_hilfe(6 bool), keller_offen(7 bool: Nachbarn aufgenommen), beweis_zaehler(8 bool), kralle_schuld(9 bool: Schulden übernommen), mike_kampf(10 'sauber'|'dreckig'), platte(11 bool: Festplatte gesichert), seb_vergeben(12 bool), rache(13 bool), klinik_strom(14 bool), couch(16 'seb'|'ziege'|'kraehe'), kraehe_geredet(17 bool), plan(19 'leise'|'laut'), presse(23 bool), torben_gnade(24 bool), kaution(25 'mike'|'ayhmed'), erna_brief(26 bool), demo(28 'friedlich'|'wild')

## Handlung, 30 Hauptquests
Akt 1 Stromsperre: 1 Licht aus (Strom abgeklemmt, Oma Erna sitzt mit im Dunkeln; ehrlich Geld auftreiben oder mit Seb peitschen) · 2 Grafikkarte im Backofen (Sebs Rechner stirbt vor der Abgabe, krummer Kartendeal) · 3 Der Golf lebt (Lakrümelis geerbter Golf, Teile, Probefahrt, TÜV) · 4 Drei Pflanzen (Zieges Pflanzen geklaut, der Nachbar unter Verdacht) · 5 Ping 999 (Krähes Turnier, Internet weg) · 6 Ganz Tal dunkel (erster großer Stromausfall, Erna, Aufzug, Mira hängt in der Schwebebahn; TALWERK taucht auf)
Akt 2 Kohle: 7 Kühlschrank leer (Grillen, bevor alles taut; Plünderer; Nachbarn) · 8 Nachtschicht (El Laküe jobbt bei TALWERK, findet gefälschte Zähler) · 9 Ayhmeds letzter Haken (Kralle will den Abschleppwagen) · 10 Mikes Halle (Miete, Boxkampf, schieben oder nicht) · 11 Flohmarkt Vohwinkel (vertauschte Festplatte mit Beweisen) · 12 Sebs Geheimnis (Seb hat früher unwissend Code für TALWERK geschrieben und es verschwiegen; Streit; vergeben oder nicht)
Akt 3 Bruch: 13 Blut am Ölberg (Überfall, Lakrümeli wird schwer verletzt) · 14 Notaufnahme (Klinik ohne Strom, Generator, die lange Nacht) · 15 Funkstille (alle zerstritten, Alltag allein) · 16 Kündigung (Wohnung weg, wo pennen) · 17 Krähe ausgeflogen (Lord Super Krähe hat alles satt und ist nach Remscheid abgehauen, Suche, Gespräch an der Müngstener Brücke; KEINE Suizidthematik) · 18 Sechs Tassen Kaffee (Versöhnung, Erna zwingt alle an einen Tisch)
Akt 4 Peitschen: 19 Der Plan · 20 Umspannwerk · 21 Schrottplatzkrieg · 22 Nebel über Ronsdorf · 23 Remscheid ruft (Server, Presse) · 24 Einer redet (Torben fliegt auf)
Akt 5 Wuppertal lebt: 25 Zelle 7 (El Laküe verhaftet, Freunde holen ihn raus) · 26 Oma Erna (Abschied, Brief) · 27 Schwarze Nacht (TALWERK schaltet alles ab) · 28 Alle auf die Straße · 29 Talwächter (Finale) · 30 Wuppertal lebt (Fest, je nach Flags; endet mit Abspann)
