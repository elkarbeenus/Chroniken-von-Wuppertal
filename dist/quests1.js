// CHRONIKEN VON WUPPERTAL – Hauptquests 1 bis 10 (mit q05b) und Nebenquests n01 bis n06
// D: ein Gespräch, je Zeile "wer: Text"
const D=s=>s.trim().split('\n').map(l=>{const i=l.indexOf(':');return{wer:l.slice(0,i).trim(),t:l.slice(i+1).trim()}});

export default [

/* ───────────── Akt 1: Stromsperre ───────────── */
{id:'q01',nr:1,titel:'Licht aus',haupt:true,geber:'erna',ort:'bude',lohn:200,schritte:[
 {typ:'szene',musik:'spannung',welt:{strom:true,wetter:'klar',zeit:'nacht'},bilder:[
  {wer:null,ort:'oelberg',kamera:'drohne',t:'Wuppertal. Dienstag, 21:43 Uhr. In jedem Fenster brennt Licht. Noch.'},
  {wer:'erna',raum:'bude',punkt:'tisch',kamera:'nah',t:'Junge? Bei uns im Keller steht einer mit einer Zange. Von TALWERK, sagt er. Ich hab ihm Kekse hingestellt. Die halten ihn vielleicht vier Minuten auf.'},
  {wer:'lakuee',ort:'doeppersberg',kamera:'nah',effekt:'wackeln',t:'Vier Minuten. Einmal den Berg hoch. Mit dem Wagen von deinem Heinz. Halt den Mann fest, Erna!'}]},
 {typ:'rennen',punkte:['doeppersberg','laurentius','oelberg'],start:true,sek:240,art:'auto',musik:'auto',text:'W Gas, S Bremse, A und D lenken, Leertaste Handbremse. Sei am Ölberg, bevor die Kekse alle sind!',funk:D(`
erna: Er hat jetzt den dritten Keks. Er kaut schnell, Junge!
lakuee: Red mit ihm! Erzähl ihm was!
erna: Ich bin bei meiner Hüfte. Er guckt schon auf die Uhr.
lakuee: Dann nimm die andere Hüfte!`)},
 {typ:'szene',musik:'dunkel',bilder:[
  {wer:null,ort:'bude',kamera:'total',effekt:'dunkel',t:'21:47 Uhr. Reifen quietschen. Oben geht ein Fenster aus. Dann noch eins. Dann euer ganzes Haus.'},
  {wer:'schlaeger',ort:'bude',mit:['lakuee'],kamera:'halb',t:'Sperrtrupp, schönen Abend. Der Zettel klebt an der Tür. Richten Sie der Dame aus, die Kekse waren hervorragend.'},
  {wer:null,ort:'bude',kamera:'boden',t:'„Anschluss gesperrt. Wir danken für Ihr Verständnis. TALWERK. Energie ist Vertrauen.“'},
  {wer:'erna',ort:'bude',mit:['lakuee'],kamera:'schulter',t:'Steh da nicht rum wie bestellt und nicht abgeholt. Komm rein. Ich hab die letzte Kerze. Und keine Kekse mehr.'}]},
 {typ:'raum',raum:'bude',text:'Geh ins Haus. Laufen mit W A S D, umsehen mit der Maus, rennen mit Umschalt. An der Tür E drücken'},
 {typ:'rede',wer:'erna',raum:'bude',punkt:'tisch',haltung:'sitzen',text:'Sprich mit Oma Erna: hingehen und E drücken',zeilen:D(`
erna: Vorsicht, dein Wäscheständer. Wir zwei haben uns im Dunkeln schon kennengelernt.
lakuee: Erna. Warum sitzt du in meiner Küche?
erna: Weil es in meiner genauso finster ist und du die besseren Stühle hast. Die haben das ganze Haus abgeklemmt.
erna: Und in meiner Truhe liegt noch eine Portion Rouladen. Die letzte, die mein Heinz gemacht hat. Elf Jahre ist das her.
lakuee: Du hast elf Jahre alte Rouladen?
erna: Die isst doch keiner. Die liegen da nur. Solange die da liegen, hat er sozusagen noch was auf dem Herd.
lakuee: Wie lange hält die Truhe?
erna: Vier Stunden, wenn keiner den Deckel aufmacht. So. Und die Kerze schreib ich ins Heft. Da steht jeder drin, der mir was schuldet.`)},
 {typ:'raus',text:'Vier Stunden für die Rouladen. Raus auf die Straße'},
 {typ:'geh',ort:'seb_bude',art:'auto',text:'E einsteigen. Fahr zu Seb ins Luisenviertel. Wer bastelt nachts um zehn, wenn nicht er',funk:D(`
erna: Lass den Schlüssel ruhig stecken. Heinz’ Wagen klaut keiner, der riecht nach Pfeife.
lakuee: Seb, bist du wach?
seb: Bruder, es ist nicht mal zehn. Ich hab gerade gefrühstückt.
lakuee: Die haben uns den Strom abgedreht. Erna sitzt mit im Dunkeln.
seb: Erna? Okay, jetzt ist es persönlich. Komm rum. Ich brauch noch zwei Minuten.`)},
 {typ:'raum',raum:'seb_bude',text:'Rein zu Seb. Immer dem Lüfterrauschen nach'},
 {typ:'rede',wer:'seb',raum:'seb_bude',punkt:'wirt',haltung:'schrauben',text:'Sprich mit Seb',zeilen:D(`
lakuee: Du hast zwei Minuten gesagt. Du bist im Bademantel und lötest.
seb: Das sind zwei Minuten in Bastelzeit. Zeig mal den Brief. Eintausendneunhundertzwölf Euro vierzig? Für zwei Monate? Betreibst du da ein Freibad?
lakuee: Einen Kühlschrank und eine Lampe.
seb: Unten steht, 180 Euro sofort, dann geht das Licht noch heute wieder an. Der Automat in der Sparkasse nimmt bis Mitternacht. Halt, nicht drauftreten!
lakuee: Eine Bauzeichnung? Das ist ja ein Mann mit einem Nudeltopf auf dem Kopf. Und der hängt in der Luft.
seb: Das wird mal ein Fluganzug. Irgendwann.
lakuee: Der hat ja gar keine Bremse.
seb: Das ist kein Fehler, das ist Beta. Und jetzt fahr, die Rouladen tauen.`)},
 {typ:'raus',text:'Raus zum Wagen'},
 {typ:'geh',ort:'sparkasse',art:'auto',musik:'auto',text:'T holt dein Auto, E steigt ein, M zeigt die Karte. Fahr zum Automaten in der Sparkasse',funk:D(`
seb: Nimm die Talachse, da ist um die Zeit keiner.
lakuee: Hier riecht es wirklich nach Pfeife. Und im Handschuhfach liegt ein Fahrplan von 1987.
seb: Schmeiß den nicht weg. Der stimmt wahrscheinlich noch.
lakuee: Von der Kreuzung sieht man unser Haus. Das einzige schwarze Loch am ganzen Berg.
seb: Dann stopfen wir das jetzt.`)},
 {typ:'szene',musik:'spannung',bilder:[
  {wer:null,ort:'sparkasse',kamera:'halb',t:'Der Automat verlangt 180 Euro. Der Automat zeigt den Kontostand: 4,80 Euro. Der Automat ist taktlos.'},
  {wer:'lakuee',ort:'sparkasse',kamera:'nah',t:'Hundertfünfundsiebzig Euro und zwanzig Cent. Dafür sitzt eine Vierundachtzigjährige im Dunkeln.'},
  {wer:'seb',ort:'sparkasse',mit:['lakuee'],kamera:'schulter',haltung:'reden',t:'Zwei Möglichkeiten. In der Kneipe ist der Koch weg und die Dartliga hat Hunger. Oder wir zwei peitschen das selbst.'}]},
 {typ:'wahl',wer:'seb',frage:'Was sagst du, Bruder? Sauber oder sofort?',optionen:[
  {t:'Ich verdien die 180 Euro. Erna soll ruhig schlafen können.',zu:'ehrlich',setze:{strom_ehrlich:true}},
  {t:'Hol deine Kabeltrommeln. Wir machen selber Licht.',zu:'peitschen',setze:{strom_ehrlich:false}}]},

 {id:'ehrlich',typ:'sammeln',ort:'luise',was:'Pfandflaschen',n:8,r:80,geld:30,musik:'stadt',text:'Erst das Kleingeld: Sammle Pfandflaschen im Luisenviertel'},
 {typ:'rede',wer:'passant',ort:'kneipe',text:'Sprich mit dem Wirt vor der Kneipe',zeilen:D(`
passant: Du bist der Neue in der Küche? Kannst du kochen?
lakuee: Ich kann Hunger. Kochen ist ja nur die andere Richtung.
passant: Vierzig Mann Dartliga. Wenn die in zwanzig Minuten nichts auf dem Teller haben, werfen die auf mich. Hundertfünfzig bar auf die Hand.`)},
 {typ:'spiel',spiel:'kochen',titel:'Vierzig Frikadellen für die Dartliga',schwer:1,geld:150},
 {typ:'rennen',punkte:['oelberg','luise','sparkasse'],sek:180,art:'auto',geld:-180,zu:'heim',musik:'auto',text:'23:52 Uhr. Mit 180 Euro in Fettpapier zum Automaten, bevor er zumacht'},

 {id:'peitschen',typ:'szene',musik:'spannung',bilder:[
  {wer:'seb',ort:'bude',mit:['lakuee'],kamera:'halb',haltung:'tragen',t:'Vier Kabeltrommeln, ein Bollerwagen, null Fragen. Von unserer Seite aus ist das moderne Kunst.'},
  {wer:'lakuee',ort:'bude',kamera:'nah',t:'Und von der anderen Seite aus?'},
  {wer:'seb',ort:'bude',kamera:'nah',effekt:'zeitlupe',t:'Von der anderen Seite aus sind wir Marder.'}]},
 {typ:'schalter',ort:'oelberg',was:'Kabeltrommeln',n:4,r:60,text:'Roll die Kabeltrommeln am Ölberg aus. E gedrückt halten'},
 {typ:'spiel',spiel:'kabel',titel:'Sebs Kabelkunst, Version null Komma neun',schwer:1},
 {typ:'kampf',ort:'oelberg',gegner:[{art:'schlaeger',n:3,name:'Sperrtrupp'}],musik:'kampf',text:'Der Sperrtrupp ist zurück und will eure Trommeln einrollen. F schlägt, Maustaste schießt, Leertaste weicht aus'},

 {id:'heim',typ:'raum',raum:'bude',text:'Nach Hause zu Erna'},
 {typ:'szene',wenn:{strom_ehrlich:true},musik:'chill',bilder:[
  {wer:null,raum:'bude',kamera:'total',effekt:'dunkel',t:'23:59 Uhr. Eine Quittung über 180 Euro, eine Kerze mit einem Zentimeter Rest. Dann knackt es im Treppenhaus.'},
  {wer:'erna',raum:'bude',punkt:'tisch',mit:['seb'],kamera:'nah',haltung:'jubeln',effekt:'blitz',t:'Ha! Es brummt! Hörst du die Truhe? So schön hat hier noch nie einer gebrummt.'},
  {wer:'lakuee',raum:'bude',kamera:'halb',t:'Ich riech nach vierzig Frikadellen und hab wieder vier Euro achtzig. Bester Dienstag seit langem.'}]},
 {typ:'szene',wenn:{strom_ehrlich:false},musik:'chill',bilder:[
  {wer:null,raum:'bude',kamera:'total',effekt:'blitz',t:'Es wird hell. Sehr hell. Der Toaster springt ohne Toast. Irgendwo im Haus fängt eine Klingel an und hört nicht mehr auf.'},
  {wer:'erna',raum:'bude',punkt:'tisch',mit:['seb'],kamera:'nah',t:'Die Truhe brummt. Und ich frag euch nicht, warum im Treppenhaus ein Bollerwagen glüht.'},
  {wer:'seb',raum:'bude',punkt:'a',kamera:'halb',t:'Der glüht nicht. Der arbeitet.'}]},
 {typ:'chillen',wer:['erna','seb'],raum:'bude',sek:40,musik:'chill',text:'Setz dich dazu',zeilen:D(`
erna: Ich hab Brote gemacht. Seb, Hände waschen. Die sehen aus wie Kaminbesteck.
seb: Das ist Patina, Frau Erna.
erna: Sag mal, Junge, wie hoch war deine Rechnung noch gleich?
lakuee: Eintausendneunhundertzwölf Euro vierzig.
erna: Komisch. Meine auch.
seb: Ungefähr so viel?
erna: Nicht ungefähr. Auf den Cent. Hier, ich hab die Brille ja auf.
lakuee: Zwei Wohnungen. Zwei Zähler. Und dieselbe Zahl hinterm Komma.
seb: Das gibt es nicht. Das gibt es nur, wenn einer die Zahl vorher hinschreibt.`)},
 {typ:'ende',t:'Das Licht brennt. Zwei Rechnungen liegen nebeneinander auf dem Tisch und sehen aus wie Zwillinge. In Ernas Heft steht jetzt: „Eine Kerze. Erledigt.“'}
]},

{id:'q02',nr:2,titel:'Grafikkarte im Backofen',haupt:true,geber:'seb',ort:'seb_bude',lohn:250,schritte:[
 {typ:'szene',musik:'spannung',welt:{strom:true,wetter:'regen',zeit:'nacht'},bilder:[
  {wer:null,raum:'seb_bude',kamera:'total',effekt:'blitz',t:'23:04 Uhr. Drei Monitore gehen aus. Aus dem Rechner steigt ein dünner Faden Rauch, fast feierlich.'},
  {wer:'seb',raum:'seb_bude',punkt:'wirt',kamera:'nah',haltung:'traurig',t:'Nein. Nein, nein, nein. Um acht ist Abgabe an der Uni. Drei Jahre Arbeit. Das ganze Tal als Modell, jede Laterne einzeln!'},
  {wer:'lakuee',raum:'seb_bude',punkt:'a',kamera:'halb',t:'Vielleicht ist es ja kein Fehler. Vielleicht ist es Beta.'},
  {wer:'seb',raum:'seb_bude',punkt:'wirt',mit:['lakuee'],kamera:'nah',t:'Das darf nur ich sagen. Die Grafikkarte ist hin. Ich brauch deine Hilfe, und ich brauch deinen Magen. Hast du heute schon was gebacken?'}]},
 {typ:'raum',raum:'seb_bude',text:'Rauf zu Seb. Er heizt schon vor'},
 {typ:'spiel',spiel:'kochen',titel:'Grafikkarte überbacken, ohne Käse',schwer:1},
 {typ:'szene',bilder:[
  {wer:'seb',raum:'seb_bude',punkt:'wirt',mit:['lakuee'],kamera:'halb',haltung:'jubeln',effekt:'blitz',t:'Bild! Wir haben ein Bild! Backofen, du Prachtkerl! Ich nehm alles zurück, was ich je über Hausarbeit gesagt hab!'},
  {wer:null,raum:'seb_bude',kamera:'total',effekt:'dunkel',t:'Das Bild hält neunzig Sekunden. Dann riecht es nach Pizza und Insolvenz.'},
  {wer:'seb',raum:'seb_bude',punkt:'wirt',kamera:'nah',haltung:'rauchen',t:'Im Netz verkauft einer das gleiche Modell. Neunzig Euro. Neu kostet die achthundert. Treffpunkt Döppersberg, jetzt, nur bar.'},
  {wer:'lakuee',raum:'seb_bude',punkt:'a',kamera:'nah',t:'Neunzig Euro, nachts um halb zwölf, nur bar. Was kann da schon schiefgehen, außer allem?'}]},
 {typ:'raus',text:'Raus in den Regen'},
 {typ:'geh',ort:'doeppersberg',art:'fuss',musik:'stadt',text:'Zu Fuß zum Döppersberg. Der Verkäufer nennt sich „Ehrlicher Dieter“',funk:D(`
seb: Er schreibt, er trägt eine beige Jacke.
lakuee: Seb, es ist Wuppertal und es regnet. Hier trägt jeder eine beige Jacke.
seb: Sag mal, die Leute, die sowas verkaufen, das sind doch meistens Studenten, oder?
lakuee: Der hat 214 Bewertungen. Alle vom selben Tag. Alle von Dieter.`)},
 {typ:'rede',wer:'passant',ort:'doeppersberg',geld:-90,text:'Sprich mit dem Ehrlichen Dieter',zeilen:D(`
passant: Bist du der mit dem Backofen?
lakuee: Mein Freund hat dir das geschrieben? Egal. Läuft die Karte?
passant: Wie geschmiert. Kaum benutzt. Gehört, äh, gehörte meiner Schwester. Die hat jetzt ein Aquarium.
lakuee: Warum hast du sieben Pakete im Kinderwagen?
passant: Drillinge plus Besuch. Neunzig Euro. Danke. Tschüss. Du hast mich nie gesehen.
lakuee: Seb? Ich hab die Karte. Und ein ganz dummes Gefühl. Ich geh dem mal nach.`)},
 {typ:'folge',wer:'passant',von:'doeppersberg',nach:'luise',musik:'spannung',text:'Folge dem Ehrlichen Dieter, ohne dass er dich bemerkt. Abstand halten'},
 {typ:'szene',bilder:[
  {wer:null,ort:'luise',kamera:'boden',t:'Im Hinterhof kippt Dieter den Kinderwagen aus. Zwanzig Pakete. Auf keinem steht sein Name.'},
  {wer:'passant',ort:'luise',mit:['lakuee'],kamera:'halb',haltung:'getroffen',effekt:'wackeln',t:'Ey! Nicht hauen! Die lagen so rum! In Hausfluren! Hinter Türen! Nimm deine neunzig Euro und die Karte, ich bin weg!'},
  {wer:'lakuee',ort:'luise',kamera:'nah',t:'Auf der Karte klebt was. Eine kleine goldene Krone. Darunter, mit Filzstift: „Eigentum Seiner Lordschaft. Finger weg, Pöbel.“'},
  {wer:'lakuee',ort:'luise',kamera:'nah',effekt:'zeitlupe',t:'Krähe. Die ist von Krähe. Der wartet seit drei Wochen auf dieses Paket.'}],geld:90},
 {typ:'wahl',wer:'seb',frage:'Und? Hast du sie? Acht Stunden noch, Bruder. Sag bitte, dass alles glatt lief.',optionen:[
  {t:'Die Karte gehört Krähe. Ich bring sie ihm zurück, dann sehen wir weiter.',zu:'lord',setze:{karte_ehrlich:true}},
  {t:'Alles glatt. Die ist sauber. (Der Aufkleber muss weg.)',zu:'krone',setze:{karte_ehrlich:false}}]},

 {id:'lord',typ:'raum',raum:'kraehe_keller',text:'Nach Barmen in den Keller von Lord Super Krähe. Um die Zeit ist er gerade erst richtig wach'},
 {typ:'rede',wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',haltung:'zocken',text:'Tritt vor den Lord',zeilen:D(`
kraehe: Wer wagt es, den Thronsaal ohne Chips zu betreten?
lakuee: Ich hab dein Paket gefunden. Ist nicht mehr ganz Paket.
kraehe: Die Krone. Mein Aufkleber. Drei Wochen hat der Lord im Hausflur gelauscht wie ein Hund.
lakuee: Seb braucht so eine bis acht Uhr früh. Ich sag dir das nur, weil ich sie auch einfach hätte einbauen können.
kraehe: Das hättest du. Und ich hätte es nie erfahren.
kraehe: Hör zu. Mein Zeug kommt weg, mein Zeug geht kaputt, und wer klopft hier sonst? Keiner. Nimm sie mit. Bis er fertig ist.
lakuee: Echt jetzt? Einfach so?
kraehe: Natürlich nicht einfach so! Eine Runde gegen den Lord. Der Lord hat gesprochen.`)},
 {typ:'spiel',spiel:'zocken',titel:'Audienzduell gegen Lord Super Krähe',schwer:1},
 {typ:'raus',zu:'bau',text:'Mit geliehener Karte und königlichem Segen nach draußen'},

 {id:'krone',typ:'szene',bilder:[
  {wer:'lakuee',ort:'luise',kamera:'nah',t:'Er kriegt sie ja wieder. Irgendwann. Seb hat drei Jahre daran gesessen, und Krähe weiß ja von nichts.'},
  {wer:null,ort:'luise',kamera:'boden',effekt:'dunkel',t:'Die kleine Krone klebt fester als erwartet. Manche Sachen wollen nicht ab.'}]},
 {typ:'spiel',spiel:'loeten',titel:'Die Krone ablösen, ohne die Karte zu grillen',schwer:2},
 {typ:'geh',ort:'seb_bude',art:'fuss',musik:'dunkel',text:'Bring Seb die Karte. Dein Telefon klingelt genau jetzt',funk:D(`
kraehe: Der Lord grüßt. Sag mal, bei dir im Viertel, hast du da ein Paket rumliegen sehen? Mit Krone?
lakuee: Ein Paket? Nee. Nichts gesehen.
kraehe: Schade. Hab da lang für gespart. Na ja. Du würdest es mir ja sagen.
lakuee: Klar. Würd ich.
kraehe: Weiß ich doch. Schlaf gut, Ritter.`)},

 {id:'bau',typ:'raum',raum:'seb_bude',text:'Zurück zu Seb, die Karte trocken unter der Jacke'},
 {typ:'spiel',spiel:'pcbau',titel:'Operation am offenen Rechner',schwer:2},
 {typ:'raus',text:'7:46 Uhr. Fertig gerechnet. Raus, raus, raus!'},
 {typ:'geh',ort:'uni',art:'auto',sek:270,musik:'auto',welt:{zeit:'tag',wetter:'klar'},text:'Fahr den Datenträger zur Uni auf den Grifflenberg. Um acht ist Schluss',funk:D(`
seb: Fahr vorsichtig! Aber schnell! Auf dem Beifahrersitz liegen 48.000 Laternen!
lakuee: Woher hast du überhaupt die Daten vom ganzen Stromnetz?
seb: Was? Ach. Alter Nebenjob. Lange her. Guck auf die Straße.
lakuee: Das war jetzt aber eine kurze Antwort für deine Verhältnisse.
seb: Verbindung schlecht! Tunnel!
lakuee: Seb, du sitzt zu Hause.`)},
 {typ:'szene',wenn:{karte_ehrlich:true},musik:'sieg',bilder:[
  {wer:null,ort:'uni',kamera:'drohne',t:'7:59 Uhr und einundvierzig Sekunden. Ein alter Wagen steht quer auf der Treppe vom Prüfungsamt und riecht nach Pfeife. Die Pförtnerin stempelt, ohne aufzusehen.'},
  {wer:'seb',ort:'uni',mit:['lakuee','kraehe'],kamera:'halb',haltung:'jubeln',t:'Eins Komma drei! Und im Vorwort steht: „Mein Dank gilt Seiner Lordschaft, ohne dessen Karte das Tal dunkel geblieben wäre.“'},
  {wer:'kraehe',ort:'uni',kamera:'nah',t:'Der Lord hat Staub im Auge. Es ist acht Uhr früh. Das ist die Sonne. Die greift mich an.'}]},
 {typ:'szene',wenn:{karte_ehrlich:false},musik:'traurig',bilder:[
  {wer:null,ort:'uni',kamera:'drohne',t:'7:59 Uhr und einundvierzig Sekunden. Der Stempel fällt. Seb schreit so laut, dass am Grifflenberg die Tauben umziehen.'},
  {wer:'seb',ort:'uni',mit:['lakuee'],kamera:'halb',haltung:'jubeln',t:'Bestanden! Ohne dich wär ich erledigt gewesen! Sag mal, auf der Karte ist so ein komischer heller Fleck. Sieht aus wie eine Krone.'},
  {wer:'lakuee',ort:'uni',kamera:'nah',t:'Kalk.'},
  {wer:null,ort:'uni',kamera:'total',effekt:'dunkel',t:'In Barmen sitzt einer im Keller und lauscht auf den Paketboten.'}]},
 {typ:'ende',t:'Sebs Tal steht in der Unibibliothek, 48.000 Laternen, alle an. Der Backofen riecht noch wochenlang nach Zukunft.'}
]},

{id:'q03',nr:3,titel:'Der Golf lebt',haupt:true,geber:'lakruemeli',ort:'werkstatt',lohn:300,schritte:[
 {typ:'szene',musik:'chill',welt:{strom:true,wetter:'klar',zeit:'tag'},bilder:[
  {wer:null,raum:'werkstatt',kamera:'schwenk',t:'Vohwinkel, eine Garage voller Schubladen. Auf allen steht „Verschiedenes“.'},
  {wer:'lakruemeli',raum:'werkstatt',punkt:'wirt',mit:['lakuee'],kamera:'halb',t:'Mein Opa Willi hat mir was vererbt. Meine Tante kriegt das Haus. Ich krieg das, was drinstand. Bereit?'},
  {wer:null,raum:'werkstatt',kamera:'boden',effekt:'zeitlupe',t:'Die Plane fällt. Staub, ein Mäusenest, ein Golf von 1989. Auf dem Beifahrersitz eine Kassette: „Für Krümel. Erst hören, wenn er läuft.“'},
  {wer:'lakruemeli',raum:'werkstatt',punkt:'wirt',kamera:'nah',haltung:'traurig',t:'Er hat drei Jahre dran geschraubt und nie fertig gekriegt. Freitag, 16 Uhr ist TÜV. Sonst kommt der Wagen in die Presse, sagt die Tante.'}]},
 {typ:'raum',raum:'werkstatt',text:'Rein in Lakrümelis Werkstatt. Nichts anfassen, was wackelt'},
 {typ:'spiel',spiel:'schrauben',titel:'Motor gängig machen, Mäuse umsiedeln',schwer:1},
 {typ:'rede',wer:'lakruemeli',raum:'werkstatt',punkt:'wirt',haltung:'schrauben',text:'Sprich mit Lakrümeli',zeilen:D(`
lakruemeli: Gib mal die Zehner.
lakuee: Die lag doch gerade noch da.
lakruemeli: Ja. Die Zehnernuss liegt immer gerade noch da. Ich hab in meinem Leben einunddreißig Stück gekauft. Weißt du, wie viele ich besitze?
lakuee: Keine?
lakruemeli: Keine. Die gehen irgendwohin. Es gibt einen Ort, da liegen alle Zehner der Welt, und da ist es warm.
lakuee: Und was fehlt außer der Zehner?
lakruemeli: Anlasser, Auspufftopf, ein Rücklicht, Hoffnung. Schrottplatz. Ich hab eine Liste. Und vorne beim Eingang haben die heute Kabelbinder im Angebot.`)},
 {typ:'raus',text:'Ab zum Schrottplatz. Lakrümeli nimmt drei leere Taschen mit'},
 {typ:'geh',ort:'schrottplatz',art:'auto',mit:['lakruemeli'],musik:'auto',text:'Fahr mit Lakrümeli zum Schrottplatz',funk:D(`
lakruemeli: Fahr mal langsamer, da war ein Räumungsverkauf.
lakuee: Wir haben bis Freitag vier Uhr Zeit.
lakruemeli: Ich mein ja nur. Grafikkartenhalter, zwei neunundneunzig. Den braucht man nicht, aber wenn man ihn braucht, dann hat man ihn nicht.
lakuee: Hast du eine Grafikkarte?
lakruemeli: Noch nicht. Aber den Halter hätt ich dann schon mal.`)},
 {typ:'sammeln',ort:'schrottplatz',was:'Golf-Teile',n:6,r:90,text:'Such die Teile auf Opa Willis Liste zusammen'},
 {typ:'szene',musik:'stadt',bilder:[
  {wer:'lakuee',ort:'schrottplatz',kamera:'total',t:'Wo ist unser Auto? Es stand hier. Genau hier. Da ist noch der Ölfleck.'},
  {wer:'ayhmed',ort:'schrottplatz',mit:['lakuee','lakruemeli'],kamera:'halb',haltung:'reden',t:'Leute! Sorry! Meine Schuld! Ich seh ein Auto schief stehen, meine Hand macht den Haken dran. Das ist kein Beruf mehr, das ist ein Reflex!'},
  {wer:'lakruemeli',ort:'schrottplatz',kamera:'nah',t:'Ayhmed. Du hast uns auf dem Schrottplatz abgeschleppt. Wohin denn? Noch schrottiger?'},
  {wer:'ayhmed',ort:'schrottplatz',kamera:'nah',t:'Ich mach es gut. TÜV Freitag? Ich kenn da einen. Günni. Günni kennt den Prüfer. Der kommt zu mir auf den Hof. Fragt nicht nach Günni, Günni will das nicht.'}]},
 {typ:'raum',raum:'werkstatt',text:'Mit den Teilen zurück in die Werkstatt'},
 {typ:'spiel',spiel:'schrauben',titel:'Anlasser, Auspuff, Hoffnung einbauen',schwer:2},
 {typ:'szene',musik:'szene',bilder:[
  {wer:null,raum:'werkstatt',kamera:'nah',effekt:'wackeln',t:'Einmal. Zweimal. Beim dritten Mal hustet der Golf eine Walnuss aus und läuft.'},
  {wer:null,raum:'werkstatt',kamera:'halb',t:'Die Kassette springt an. Rauschen, dann eine alte Stimme: „Krümel. Wenn du das hörst, warst du geduldiger als ich. Das wusste ich.“'},
  {wer:null,raum:'werkstatt',kamera:'nah',t:'„Ich hab immer Gudrun zu ihm gesagt, nach deiner Oma. Aber jetzt ist es deiner. Taufen musst du ihn selber. Und fahr mal wieder irgendwohin.“'},
  {wer:'lakruemeli',raum:'werkstatt',punkt:'wirt',mit:['lakuee'],kamera:'nah',haltung:'traurig',t:'Mach du. Ich kann grad nicht. Ich hab, äh, Bremsenreiniger im Auge. In beiden.'}]},
 {typ:'wahl',wer:'lakruemeli',frage:'Wie soll er heißen?',optionen:[
  {t:'Gudrun. Dein Opa hat ihr drei Jahre lang gut zugeredet.',zu:'gudrun',setze:{golf_name:'Gudrun'}},
  {t:'Blitz. Neues Leben, neuer Name, und zwar mit Vollgas.',zu:'blitz',setze:{golf_name:'Blitz'}}]},

 {id:'gudrun',typ:'raus',text:'Erste Ausfahrt mit Gudrun'},
 {typ:'geh',ort:'toelleturm',art:'auto',mit:['lakruemeli'],musik:'chill',text:'Fahr Gudrun hoch zum Toelleturm. Schön im dritten Gang, sagt die Kassette',funk:D(`
lakruemeli: Auf der B-Seite erzählt er von Oma. Erstes Treffen, Toelleturm, 1961. Er kam zwei Stunden zu spät.
lakuee: Warum?
lakruemeli: War noch kurz was einkaufen.
lakuee: Das vererbt sich also.
lakruemeli: Sie hat gewartet. Zwei Stunden. Weil sie wusste, der kommt schon noch.`)},
 {typ:'szene',zu:'tuev',musik:'szene',bilder:[
  {wer:null,ort:'toelleturm',kamera:'drohne',t:'Unter dem Turm liegt das ganze Tal. Der Golf tickt beim Abkühlen wie eine Küchenuhr.'},
  {wer:'lakruemeli',ort:'toelleturm',mit:['lakuee'],kamera:'schulter',t:'Ich dachte immer, der hätte mir ein kaputtes Auto vererbt. Der hat mir einen Grund vererbt, in die Werkstatt zu gehen.'},
  {wer:'lakuee',ort:'toelleturm',kamera:'nah',t:'Und einen, wieder rauszukommen.'},
  {wer:'lakuee',ort:'toelleturm',mit:['lakruemeli'],kamera:'nah',t:'Du bist mein bester Freund, Lakrümeli. Auch mit Bremsenreiniger in beiden Augen.'}]},

 {id:'blitz',typ:'raus',text:'Erste Ausfahrt mit Blitz. Anschnallen, beten, los'},
 {typ:'rennen',punkte:['vohwinkel','sonnborn','zoo'],sek:150,art:'auto',gegner:'passant',musik:'auto',text:'An der Ampel grinst einer aus einem tiefergelegten Wagen. Zeig ihm bis zum Zoo, was 1989 noch wert ist'},
 {typ:'flucht',sterne:1,musik:'kampf',text:'Gewonnen! Leider hat auch eine Streife zugeschaut. Verschwinde, bevor der Lack kalt ist'},

 {id:'tuev',typ:'rennen',punkte:['oberbarmen','langerfeld','abschlepp'],start:true,art:'auto',mit:['lakruemeli'],sek:190,musik:'auto',text:'Freitag, 15:56 Uhr. Vier Minuten bis zum TÜV. Bring den Golf auf Ayhmeds Hof',funk:D(`
ayhmed: Wo seid ihr? Der Prüfer steht hier und klopft gegen Sachen!
lakruemeli: Es klappert hinten links.
lakuee: Hat es vorher schon geklappert?
lakruemeli: Vorher hat es woanders geklappert. Das Klappern reist.
ayhmed: Günni lässt ausrichten: lächeln und nicht hupen. Vor allem nicht hupen.`)},
 {typ:'rede',wer:'passant',ort:'abschlepp',text:'Stell dich dem Prüfer',zeilen:D(`
passant: Ich mach das seit dreißig Jahren. Ich hab Autos gesehen, da hat die Fußmatte den Wagen getragen. Dieser hier ist interessant.
lakruemeli: Interessant gut?
passant: Alle Schweißnähte tadellos. Bremsen wie neu. Wer hat das gemacht?
lakruemeli: Mein Opa. Und ich.
passant: Aber das Bremslicht geht nicht. Ohne Bremslicht keine Plakette. Ich trink jetzt einen Kaffee. Der dauert genau so lange, wie ein Kaffee dauert.`)},
 {typ:'spiel',spiel:'kabel',titel:'Bremslicht retten, einen Kaffee lang',schwer:2},
 {typ:'szene',musik:'sieg',bilder:[
  {wer:'passant',ort:'abschlepp',mit:['lakruemeli','lakuee','ayhmed'],kamera:'halb',t:'Bremslicht rot. Plakette drauf. Und das Klappern hab ich auch gefunden. Steckte im Auspuff.'},
  {wer:null,ort:'abschlepp',kamera:'nah',effekt:'zeitlupe',t:'Der Prüfer öffnet die Hand. Darin liegt eine Zehnernuss.'},
  {wer:'lakruemeli',ort:'abschlepp',kamera:'nah',haltung:'jubeln',t:'Die ist von Opa! Da ist sein Zeichen drauf! Die such ich, seit ich siebzehn bin!'}]},
 {typ:'chillen',wer:['lakruemeli','ayhmed'],ort:'abschlepp',sek:35,musik:'chill',text:'Auf der Motorhaube sitzen, die ist schön warm',zeilen:D(`
ayhmed: Zwei Jahre TÜV. Das schaffen manche Ehen nicht.
lakuee: Krümel, pack die Zehner weg, bevor sie wieder verschwindet.
lakruemeli: Hab ich. Hier in die Jackentasche.
ayhmed: Zeig noch mal.
lakruemeli: Hier. In der. Nein. In der anderen. Moment.
lakuee: Nein.
lakruemeli: Sie war gerade noch da.`)},
 {typ:'ende',t:'Der Golf fährt wieder. Die Zehner ist weg. Das Gleichgewicht der Welt ist wiederhergestellt.'}
]},

{id:'q04',nr:4,titel:'Drei Pflanzen',haupt:true,geber:'ziege',ort:'garten',lohn:250,schritte:[
 {typ:'szene',musik:'traurig',welt:{strom:true,wetter:'nebel',zeit:'tag'},bilder:[
  {wer:null,ort:'garten',kamera:'schwenk',t:'Kleingartenverein Cronenberg, sieben Uhr früh. Hier hat jeder Zwerg einen festen Platz.'},
  {wer:null,raum:'garten',kamera:'boden',t:'In der Laube, unter der Lampe: drei runde Ringe aus Erde. Sonst nichts.'},
  {wer:'ziege',raum:'garten',punkt:'wirt',mit:['lakuee'],kamera:'nah',haltung:'sitzen',t:'Sie sind gegangen, Bruder.'},
  {wer:'lakuee',raum:'garten',punkt:'a',kamera:'nah',t:'Ziege. Das sind Pflanzen. Die gehen nicht. Die wurden geklaut.'},
  {wer:'ziege',raum:'garten',punkt:'wirt',kamera:'halb',t:'Dann ist da draußen jemand, der gerade etwas sehr Schönes trägt und sich sehr schlecht fühlt.'}]},
 {typ:'raum',raum:'garten',text:'Rein in die Laube zu Ziege'},
 {typ:'rede',wer:'ziege',raum:'garten',punkt:'wirt',haltung:'sitzen',text:'Nimm die Vermisstenanzeige auf',zeilen:D(`
ziege: Schreib auf. Helga, die Große. Renate, die Empfindliche. Und der Doktor.
lakuee: Welcher Doktor?
ziege: Doktor Klöbner. Der hört zu. Wenn du dem was erzählst, neigt er sich so ein bisschen.
lakuee: Drei Stück. Alles legal, alles deins. Wer weiß davon?
ziege: Der Wind. Du. Und Herr Wuttke von nebenan, der hat neulich so lange über den Zaun geguckt, dass sein Kaffee kalt wurde.
lakuee: Dieser Wuttke mit der Wasserwaage für die Hecke?
ziege: Er ist kein schlechter Mensch. Er ist nur sehr gerade.`)},
 {typ:'raus',text:'Spurensicherung. Raus in den Nebel'},
 {typ:'sammeln',ort:'garten',was:'Spuren aus Blumenerde',n:5,r:45,musik:'spannung',text:'Such die Erdkrümel rund um die Laube. Irgendwohin führen sie'},
 {typ:'rede',wer:'passant',ort:'garten',text:'Die Spur endet an Wuttkes Gartentor. Sprich ihn an',zeilen:D(`
passant: Wuttke, Parzelle neun, Schriftführer. Sie stehen auf meiner Rasenkante.
lakuee: Bei meinem Freund fehlen drei Töpfe. Sie haben Erde an den Schuhen.
passant: Ich bin Kleingärtner. Wenn ich keine Erde an den Schuhen hätte, müssten Sie sich Sorgen machen.
lakuee: Und warum ist Ihr Gewächshaus mit Bettlaken zugehängt?
passant: Das ist, äh, wegen der Schnecken. Die sind lichtscheu. Guten Tag.`)},
 {typ:'wahl',wer:'ziege',frage:'Er hat gezittert, Bruder. Vor uns oder für uns, das weiß ich nicht. Was machen wir?',optionen:[
  {t:'Wir backen dem Mann einen Kuchen und fragen noch mal in Ruhe.',zu:'kuchen',setze:{nachbar_freund:true}},
  {t:'Der lügt. Ich mach heute Abend das Gewächshaus auf.',zu:'bruch',setze:{nachbar_freund:false}}]},

 {id:'kuchen',typ:'spiel',spiel:'kochen',titel:'Ganz normaler Marmorkuchen, wirklich',schwer:1},
 {typ:'chillen',zu:'doktor',wer:['ziege','passant'],ort:'garten',sek:40,musik:'chill',text:'Kuchen am Zaun mit Herrn Wuttke',zeilen:D(`
passant: Da ist nichts drin?
ziege: Nur Eier, Herr Wuttke. Und ein bisschen Frieden.
passant: Meine Frau hat Marmorkuchen gemacht. Seit sie weg ist, kauf ich den in Scheiben. Schmeckt wie Karton.
lakuee: Nehmen Sie noch eins.
passant: Also gut. Ich hab sie. Ihre drei. Da stand nachts ein schwarzer Kastenwagen vor der Laube, und einer fotografierte durchs Fenster. Ich dachte, die holen Ihnen alles weg.
ziege: Du hast sie versteckt.
passant: Ich hab sie gerettet. Und gegossen. Und, na ja, ein bisschen mit ihnen geredet. Der eine hört wirklich gut zu.`)},

 {id:'bruch',typ:'spiel',spiel:'schloss',titel:'Wuttkes Gewächshaus, Parzelle neun',schwer:1,welt:{zeit:'nacht'},musik:'spannung'},
 {typ:'szene',musik:'szene',bilder:[
  {wer:null,ort:'garten',kamera:'total',effekt:'blitz',t:'Hinter den Bettlaken: Helga und Renate, mit Wollschal um den Topf. Daneben ein Hocker und ein Gedichtband. Dann geht das Hoflicht an.'},
  {wer:'passant',ort:'garten',mit:['lakuee','ziege'],kamera:'halb',haltung:'getroffen',effekt:'wackeln',t:'Einbrecher! Ich hab einen Gartenschlauch, und ich hab gedient! Sie? Sie waren das mit der Rasenkante!'},
  {wer:'passant',ort:'garten',kamera:'nah',haltung:'traurig',t:'Da stand nachts ein schwarzer Kastenwagen an Ihrer Laube, und einer hat fotografiert. Ich hab die Pflanzen versteckt, damit man sie Ihnen nicht wegnimmt. Und Sie treten mir das Tor ein.'},
  {wer:'ziege',ort:'garten',mit:['lakuee'],kamera:'nah',t:'Bruder. Wir haben gerade den einzigen Menschen beklaut, der uns nicht beklaut hat.'}]},
 {typ:'schalter',ort:'garten',was:'Zaunlatten',n:4,r:45,text:'Repariere wenigstens Wuttkes Zaun. Er guckt zu. Mit Wasserwaage'},

 {id:'doktor',typ:'szene',musik:'spannung',welt:{zeit:'abend',wetter:'klar'},bilder:[
  {wer:'ziege',ort:'garten',mit:['lakuee','passant'],kamera:'halb',t:'Helga. Renate. Wo ist der Doktor?'},
  {wer:'passant',ort:'garten',kamera:'nah',t:'Der steht doch hier. Stand. Der stand doch gerade noch hier!'},
  {wer:null,ort:'garten',kamera:'boden',effekt:'wackeln',t:'Ein Motor heult auf. Ein Kastenwagen, „TALWERK Forderungen“. Hinten im Fenster steht ein Blumentopf. Darin neigt sich jemand aufmerksam zur Seite.'},
  {wer:'ziege',ort:'garten',kamera:'nah',haltung:'getroffen',t:'DOKTOR!'}]},
 {typ:'rennen',punkte:['cronenberg','hasten'],start:true,sek:270,art:'auto',gegner:'schlaeger',mit:['ziege'],musik:'auto',text:'Hinterher! Lass den Pfändungswagen nicht entkommen, der Doktor ist da drin',funk:D(`
ziege: Fahr weich, Bruder. Er guckt hinten raus und macht sich Sorgen um uns.
lakuee: Ziege, der Kerl fährt achtzig!
seb: Hier Seb. TALWERK pfändet jetzt auch Topfpflanzen? „Verdacht auf unzulässigen Verbraucher“, steht im System.
ziege: Er ist kein Verbraucher. Er ist ein Zuhörer.`)},
 {typ:'szene',musik:'spannung',bilder:[
  {wer:null,ort:'hasten',kamera:'schulter',t:'Der Fahrer hält an der Bude. Eine Bockwurst, zwei Senf. Der Motor läuft. Die Tür steht offen.'},
  {wer:'lakuee',ort:'hasten',mit:['ziege'],kamera:'nah',t:'Ziege. Wir klauen jetzt ein Auto.'},
  {wer:'ziege',ort:'hasten',kamera:'nah',t:'Nein, Bruder. Wir holen einen Freund ab. Das Auto ist nur drumherum.'}]},
 {typ:'klau',ort:'hasten',farbe:0x23262c,bau:2,wache:[{art:'schlaeger',n:2,name:'Bockwurst-Bernd'}],musik:'spannung',text:'Schnapp dir den Pfändungswagen, bevor die Wurst alle ist',ruf:'„Ey! Das ist ein DIENSTfahrzeug!“'},
 {typ:'jagd',ort:'cronenberg',beute:true,n:2,m:2300,mit:['ziege'],musik:'spannung',text:'Zurück Richtung Cronenberg. Fahr, was das Ding hergibt',ruf:'Zwei schwarze Kombis hinter dir!',weg:'Abgehängt. Der Doktor nickt.',funk:D(`
ziege: Der Doktor sitzt jetzt auf meinem Schoß. Er sagt, du sollst links.
lakuee: Er sagt WAS?
ziege: Links, Bruder. Er hat sich auf der Hinfahrt den Weg gemerkt.`)},
 {typ:'szene',musik:'szene',bilder:[
  {wer:null,ort:'cronenberg',kamera:'nah',t:'Im Handschuhfach liegt eine Liste. „Zielgebiet Cronenberg: Haushalte mit Rückstand.“ Seite eins von zweihundertzwölf.'},
  {wer:'ziege',ort:'cronenberg',mit:['lakuee'],kamera:'halb',t:'Mitnehmen. Und die Karre? Behalten ist schlechtes Karma. Stehen lassen auch.'},
  {wer:'lakuee',ort:'cronenberg',kamera:'nah',t:'Ayhmed sagt, es gibt Werkstätten, die stellen nur eine Frage: „Bar?“'}]},
 {typ:'abgeben',geld:600,mit:['ziege'],musik:'stadt',text:'Bring den Pfändungswagen in die Werkstatt. Langsam reinrollen, E drücken'},
 {typ:'raum',raum:'garten',text:'Bring Doktor Klöbner heim in die Laube'},
 {typ:'spiel',spiel:'giessen',titel:'Erste Hilfe für den Doktor',schwer:1},
 {typ:'rede',wenn:{nachbar_freund:true},wer:'passant',raum:'garten',punkt:'a',text:'Herr Wuttke wartet mit dem Hut in der Hand',zeilen:D(`
passant: Ich habe im Protokoll vermerkt: Ihre Laube steht ab sofort unter dem Schutz der Schriftführung.
ziege: Das ist das Schönste, was je ein Verein zu mir gesagt hat.
passant: Und wenn Sie mal wegfahren, ich hab ja den Hocker noch. Und den Gedichtband.`)},
 {typ:'rede',wenn:{nachbar_freund:false},wer:'passant',raum:'garten',punkt:'a',text:'Herr Wuttke steht in der Tür. Er kommt nicht rein',zeilen:D(`
passant: Der Zaun ist gerade. Das erkenne ich an.
lakuee: Herr Wuttke, das tut mir leid. Ehrlich.
passant: Das glaub ich Ihnen sogar. Ich möchte trotzdem, dass Sie eine Weile auf Ihrer Seite bleiben.`)},
 {typ:'chillen',wer:['ziege','seb'],raum:'garten',sek:45,musik:'chill',text:'Feierabend. Einer geht rum, das Tal wird langsam blau',zeilen:D(`
seb: Ich hab bei dir mal nach dem Zähler geguckt. Alles aus, Lampe aus, Radio aus.
ziege: Und?
seb: Er dreht sich trotzdem.
ziege: Vielleicht träumt er.
lakuee: Erst zwei gleiche Rechnungen bei Erna und mir. Dann Kastenwagen mit Listen. Jetzt träumende Zähler.
seb: Zwei Minuten. Ich muss kurz über was nachdenken.
ziege: Er hat aufgehört zu rauchen. Mitten im Zug. Das hab ich bei ihm noch nie gesehen.`)},
 {typ:'ende',t:'Helga, Renate und Doktor Klöbner sind wieder komplett. Der Doktor neigt sich seitdem ein bisschen mehr. Er hat ja auch viel gesehen.'}
]},

{id:'q05',nr:5,titel:'Ping 999',haupt:true,geber:'kraehe',ort:'kraehe_keller',lohn:300,schritte:[
 {typ:'szene',musik:'spannung',welt:{strom:true,wetter:'klar',zeit:'nacht'},bilder:[
  {wer:null,raum:'kraehe_keller',kamera:'schwenk',t:'Barmen, unter der Erde. Hier war seit 2019 kein Tageslicht mehr, und niemand hat es vermisst.'},
  {wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',mit:['lakuee'],kamera:'boden',haltung:'jubeln',t:'Knie nieder! In zwei Stunden steht der Lord im Finale der Talmeisterschaft! Zweitausend Euro! Ruhm! Ein Pokal aus echtem Kunststoff!'},
  {wer:null,raum:'kraehe_keller',kamera:'nah',effekt:'wackeln',t:'Auf dem Bildschirm eine Zahl. Ping 14. Ping 80. Ping 999. Die Figur läuft gegen eine Wand und bleibt dort.'},
  {wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',kamera:'nah',haltung:'traurig',t:'Der Lord hat gerade geatmet, und das Internet ist umgefallen.'}]},
 {typ:'raum',raum:'kraehe_keller',text:'Runter in den Thronsaal. Vorsicht, die dritte Stufe ist ein Pizzakarton'},
 {typ:'rede',wenn:{karte_ehrlich:true},wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',haltung:'zocken',text:'Sprich mit Lord Super Krähe',zeilen:D(`
kraehe: Zum Glück bist du da. Meine Karte ist wieder drin, Seb hat sie mir geputzt zurückgegeben. Mit Schleife. Der Rechner fliegt. Nur die Leitung kriecht.
lakuee: Du trägst eine Krone aus Pappe.
kraehe: Kindergeburtstag, Nachbarstochter, letztes Jahr. Die Krönung war rechtmäßig. Es gab Topfschlagen.
lakuee: Und wenn du heute verlierst?
kraehe: Der Lord verliert nicht. Der Lord hat gesprochen. Jetzt mach, dass das geht, meine Hände zittern schon.`)},
 {typ:'rede',wenn:{karte_ehrlich:false},wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',haltung:'zocken',text:'Sprich mit Lord Super Krähe',zeilen:D(`
kraehe: Ich spiel heute auf der alten Mühle. Die neue Karte ist ja nie angekommen. Der Paketdienst sagt, zugestellt.
lakuee: Krähe, wegen der Karte.
kraehe: Nicht jetzt. Wenn ich heute gewinne, kauf ich mir zwei. Eine zum Spielen und eine zum Angeben.
lakuee: Du trägst eine Krone aus Pappe.
kraehe: Kindergeburtstag, Nachbarstochter. Die Krönung war rechtmäßig. Es gab Topfschlagen. Jetzt mach, dass das geht, meine Hände zittern schon.`)},
 {typ:'raus',text:'Das Kabelnest unterm Thron lebt, aber daran liegt es nicht. Raus zu den Verteilerkästen'},
 {typ:'schalter',ort:'barmen',was:'Verteilerkästen',n:3,r:130,musik:'spannung',text:'Prüf die Verteilerkästen rund um Krähes Keller'},
 {typ:'szene',bilder:[
  {wer:null,ort:'barmen',kamera:'nah',t:'In jedem Kasten sitzt ein kleines graues Gerät und blinkt. Aufkleber: „TALWERK Messbetrieb. Bitte nicht wundern.“'},
  {wer:'seb',ort:'barmen',mit:['lakuee'],kamera:'schulter',haltung:'reden',t:'Die funken alles tot. Im Umkreis von zwei Straßen geht nichts mehr. Wir müssen oben drüber weg, mit Richtfunk.'},
  {wer:'lakuee',ort:'barmen',kamera:'nah',t:'Wer hat ein hohes Dach, einen starken Rücken und sagt nie nein?'}]},
 {typ:'raum',raum:'halle',text:'Zu Mike in die Boxhalle nach Oberbarmen'},
 {typ:'rede',wer:'mike',raum:'halle',punkt:'wirt',haltung:'boxen',text:'Sprich mit Mike',zeilen:D(`
lakuee: Mike, wir brauchen dein Dach. Für Krähes Computerfinale.
mike: Krähe hat ein Finale? Unser Krähe? HAHAHA! Das ist ja großartig!
lakuee: Hörst du das? Draußen gehen die Autoalarme an.
mike: Das passiert immer, wenn ich mich freu. Die Nachbarn stellen danach die Uhr.
mike: Dach ist frei. Aber wer auf mein Dach will, macht eine Runde mit mir. Hausregel. Keine Angst, ich treff dich nur da, wo du es brauchst.
lakuee: Wo brauch ich es denn?
mike: Du lässt die Schultern hängen, seit bei euch der Strom weg war. Komm. Handschuhe.`)},
 {typ:'spiel',spiel:'boxen',titel:'Hausregel: eine Runde mit Mike',schwer:1},
 {typ:'raus',text:'Mit Muskelkater und Richtantenne nach draußen'},
 {typ:'rennen',punkte:['mirke','funkturm'],start:true,art:'auto',sek:200,musik:'auto',text:'Das Gegenstück der Antenne guckt aus dem Kofferraum. Hoch zum Funkturm, das Finale beginnt gleich!',funk:D(`
kraehe: Ritter! Noch vier Minuten! Der Lord hat dreimal gelüftet!
mike: Hier Mike! Ich halt die Antenne auf dem Dach! Soll ich sie irgendwohin drehen?
seb: Einfach festhalten, Mike.
mike: Ich halt sie sehr fest!
seb: Nicht so fest. Mike. Die hatte vorher eine andere Form.`)},
 {typ:'spiel',spiel:'funk',titel:'Richtfunk über das ganze Tal',schwer:2},
 {typ:'szene',musik:'spannung',bilder:[
  {wer:'kraehe',ort:'funkturm',kamera:'total',effekt:'blitz',t:'Ping 11! Elf! Der Lord spürt den Wind der Datenleitung im Haar! Aber Moment. Mein Gegner. Der ist weg.'},
  {wer:'seb',ort:'funkturm',mit:['lakuee'],kamera:'halb',t:'Gegner heißt Rentnerpanzer61. Sitzt in Ronsdorf. Da haben die grauen Kästen auch alles umgelegt.'},
  {wer:'kraehe',ort:'funkturm',kamera:'nah',haltung:'zocken',t:'Wenn der in fünf Minuten nicht da ist, hab ich gewonnen. Kampflos. Zweitausend Euro. Fünf Minuten, in denen wir einfach gar nichts tun.'}]},
 {typ:'wahl',wer:'kraehe',frage:'Der Lord fragt seinen Ritter. Und der Lord fragt sonst nie. Was tun wir?',optionen:[
  {t:'Gar nichts. Gewonnen ist gewonnen, und du brauchst das Geld.',zu:'kampflos',setze:{kraehe_sieg:true}},
  {t:'Ich leg den Funk nach Ronsdorf mit rüber. Du gewinnst das richtig.',zu:'teilen'}]},

 {id:'kampflos',typ:'szene',musik:'still',bilder:[
  {wer:null,ort:'funkturm',kamera:'total',effekt:'zeitlupe',t:'Vier Minuten. Drei. Zwei. Man hört nur den Wind am Mast.'},
  {wer:null,ort:'funkturm',kamera:'nah',t:'„Gegner nicht erschienen. Talmeister: Lord Super Krähe.“ Es regnet Konfetti aus Pixeln.'},
  {wer:'kraehe',ort:'funkturm',kamera:'nah',haltung:'traurig',t:'Hurra. Sagt man das so? Hurra.'}]},
 {typ:'raum',raum:'kraehe_keller',zu:'fin',text:'Zurück in den Keller zum neuen Talmeister. Es ist verdächtig leise da unten'},

 {id:'teilen',typ:'schalter',ort:'funkturm',was:'Funkverstärker',n:3,r:60,sek:120,text:'Zwei Minuten! Schalte die Verstärker Richtung Ronsdorf ein'},
 {typ:'raum',raum:'kraehe_keller',text:'Zurück in den Keller! Krähe zittert so, dass die Krone wackelt. Er will, dass du mitspielst'},
 {typ:'spiel',spiel:'zocken',titel:'Finale: Lord Super Krähe gegen Rentnerpanzer61',schwer:3,ok:'sieg',fehl:'niederlage'},
 {id:'sieg',typ:'szene',setze:{kraehe_sieg:true},zu:'fin',musik:'sieg',bilder:[
  {wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',mit:['lakuee'],kamera:'boden',haltung:'jubeln',effekt:'wackeln',t:'TALMEISTER! Ehrlich gewonnen! Nicht geschenkt! Der Lord hat Puls!'},
  {wer:null,raum:'kraehe_keller',kamera:'nah',t:'Im Chat: „Glückwunsch, Lord. Hier Gisela, 61, aus Ronsdorf. Danke für die Leitung. Nächstes Mal mach ich dich platt.“'}]},
 {id:'niederlage',typ:'szene',setze:{kraehe_sieg:false},musik:'traurig',bilder:[
  {wer:null,raum:'kraehe_keller',kamera:'nah',effekt:'dunkel',t:'„Zweiter Platz: Lord Super Krähe.“ Das Bild steht still. Er nimmt die Krone ab und legt sie auf die Tastatur.'},
  {wer:null,raum:'kraehe_keller',kamera:'nah',t:'Im Chat: „Hier Gisela, 61, aus Ronsdorf. Ihr hättet mich einfach draußen lassen können. Sowas hat noch keiner gemacht.“'},
  {wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',mit:['lakuee'],kamera:'halb',t:'Von einer Rentnerin geschlagen. Und ich fühl mich trotzdem größer als vorher. Erklär das mal einem Pokal.'}]},

 {id:'fin',typ:'chillen',wer:['kraehe','mike','seb'],raum:'kraehe_keller',sek:45,musik:'chill',text:'Alle quetschen sich auf Krähes Sofa',zeilen:D(`
mike: Darf ich die Antenne jetzt loslassen?
seb: Mike, du hast die mitgebracht?
mike: Keiner hat was von loslassen gesagt.
kraehe: Wisst ihr, was komisch ist? Ich spiel jede Nacht mit tausend Leuten. Und das hier ist das erste Mal seit Monaten, dass jemand auf dem Sofa sitzt.
lakuee: Dann kommen wir halt öfter.
kraehe: Das sagen alle.
lakuee: Der Ritter hat gesprochen.
kraehe: Hm. Die dritte Stufe räum ich morgen weg. Damit keiner fällt.`)},
 {typ:'ende',t:'Um halb fünf bringt Krähe euch zur Tür. Er bleibt oben an der Treppe stehen, bis ihr um die Ecke seid. Nur falls einer noch mal winkt.'}
]},

{id:'q05b',nr:5.5,titel:'Etwas zum Anziehen',haupt:true,geber:'seb',ort:'seb_bude',lohn:300,schritte:[
 {typ:'szene',musik:'szene',welt:{strom:true,wetter:'klar',zeit:'nacht'},bilder:[
  {wer:null,ort:'seb_bude',kamera:'total',t:'3:12 Uhr. Auf deinem Telefon steht ein einziger Satz: „Komm rüber, ich hab was ausgerollt.“'},
  {wer:null,raum:'seb_bude',kamera:'boden',t:'Auf Sebs Fußboden liegt die Bauzeichnung, vier Meter lang. Links unten mit Wachsmalstift angefangen. Rechts oben mit dem Lineal zu Ende gebracht.'},
  {wer:'lakuee',raum:'seb_bude',punkt:'a',mit:['seb'],kamera:'schulter',t:'Der Mann da drauf hat keinen Boden unter den Füßen. Und er hat meine Nase.'},
  {wer:'seb',raum:'seb_bude',punkt:'wirt',kamera:'nah',t:'Der Fluganzug. Ich hab immer irgendwann gesagt. Irgendwann ist heute.'}]},
 {typ:'rede',wer:'seb',ort:'seb_bude',haltung:'rauchen',text:'Seb braucht Luft. Sprich mit ihm vor der Tür',zeilen:D(`
lakuee: Warum jetzt? Warum um drei Uhr nachts?
seb: Weil die mit ihren Kastenwagen durchs Tal fahren, als wär es ein Selbstbedienungsladen. Den Doktor haben sie einfach eingeladen. Und du bist hinterher, um jede Kurve einzeln.
seb: Und wegen Mira. Die fährt jeden Tag zwölf Meter über der Wupper. Ich hab mal ausgerechnet, wie lange ich zu ihr hoch bräuchte, wenn da was ist. Seitdem schlaf ich schlecht.
lakuee: Und warum ich?
seb: Weil du sowieso immer hinrennst, wenn irgendwo was ist. Dann kannst du auch mal pünktlich sein.
seb: Vier Teile: Düsen, Haut, Herz, Mut. Die Düsen bestellen wir. Hundertzwanzig Euro, Restposten, Versand aus einem Land, das auf keiner Karte ist.
lakuee: Zwei Minuten?
seb: Nein.
lakuee: Okay. Jetzt hab ich Angst.`)},
 {typ:'spiel',wenn:{geld:{max:119}},spiel:'einkaufen',titel:'Bestellung um 3:31 Uhr. Dein Konto ist leer, Seb verkauft Monitor drei',schwer:1},
 {typ:'spiel',wenn:{geld:{min:120}},geld:-120,spiel:'einkaufen',titel:'Bestellung um 3:31 Uhr: vier Düsen. Den Rest wieder aus dem Korb nehmen',schwer:1},
 {typ:'szene',musik:'chill',welt:{zeit:'tag'},bilder:[
  {wer:null,ort:'seb_bude',kamera:'total',t:'Tag zwei. Sendungsverfolgung: „Ihr Paket ist unterwegs.“ Seb hat die Klingel geputzt.'},
  {wer:null,ort:'seb_bude',kamera:'nah',t:'Tag vier: „Ihr Paket ist in Remscheid.“ Tag fünf: „Ihr Paket ist in Norwegen.“ Tag sechs: „Ihr Paket ist wieder in Remscheid und möchte nicht darüber reden.“'},
  {wer:'seb',ort:'seb_bude',mit:['lakuee'],kamera:'halb',haltung:'tragen',effekt:'wackeln',t:'Tag sieben! Es ist da! Es ist riesig! Es ist, äh. Es quietscht. Vierhundert Badeenten, Rechnung an ein Freibad in Solingen.'},
  {wer:null,ort:'seb_bude',kamera:'nah',effekt:'zeitlupe',t:'Tag acht: „Zugestellt. Angenommen von: Nachbarin.“ Die Unterschrift kennst du. Die steht in einem gewissen Heft auf jeder Seite.'}]},
 {typ:'rede',wer:'erna',ort:'bude',text:'Fahr zum Ölberg. Oma Erna sitzt vor dem Haus und hat auffällig viel Frisur',zeilen:D(`
erna: Guck mal, meine Haare! Und die von Hannelore, von Inge und von der Frau Kessler! Alle an einem Vormittag!
lakuee: Erna. Stand da mein Name auf dem Paket?
erna: Darum hab ich es ja angenommen. „Vier Hochleistungsdüsen“. Ich dachte, endlich schenkt mir der Junge mal einen vernünftigen Föhn.
lakuee: Du hast dir mit einem Triebwerk die Haare gemacht.
erna: Mit zweien. Die anderen zwei haben das Treppenhaus gefegt. Der Briefträger hat sich am Geländer festgehalten.
lakuee: Ich muss sie leider wieder mitnehmen.
erna: Nimm. Aber ich hab sie auf Kaltluft gestellt. Heiß macht Spliss. Merk dir das.
lakuee: Kaltluft, ja, ja. Ist egal.
erna: „Ist egal“, hat er gesagt. Das schreib ich ins Heft. Mit Datum.`)},
 {typ:'geh',ort:'vohwinkel_markt',art:'auto',mit:['lakruemeli'],musik:'auto',text:'Die Düsen sind im Kofferraum. Jetzt die Haut: Fahr mit Lakrümeli zum Trödler in Vohwinkel',funk:D(`
lakruemeli: Der Trödler hat eine Motorradkombi. Größe „gehörte meinem Schwager“.
lakuee: Wir holen fünf Sachen, Krümel. Fünf.
lakruemeli: Und Klettband. Klettband ist Freundschaft zum Abreißen.
ayhmed: Hier Ayhmed! Ich hab von Günni eine Hupe! Falls der Anzug noch keine Hupe hat!
lakuee: Wofür braucht ein Anzug eine Hupe?
ayhmed: Da oben gilt rechts vor links, Bruder! Denkt denn hier keiner an die Sicherheit?`)},
 {typ:'sammeln',ort:'vohwinkel_markt',was:'Anzugteile vom Trödel',n:5,r:70,musik:'stadt',text:'Motorradkombi, Nudeltopf, Skibrille, Hosenträger, Klettband: Such alles auf der Kaiserstraße zusammen'},
 {typ:'wahl',wer:'seb',frage:'Fehlt das Herz, ein Steuerchip. So einer steckt in jedem grauen Kasten von TALWERK. Und in Krähes allererstem Rechner. Woher nehmen wir ihn?',optionen:[
  {t:'Aus den grauen Kästen. Die sitzen auf unserem Internet, wir holen ein Stück zurück.',zu:'kasten',setze:{anzug_herz:'talwerk'}},
  {t:'Ich frag Krähe. Da soll nichts drinstecken, was uns keiner gegeben hat.',zu:'erster',setze:{anzug_herz:'kraehe'}}]},

 {id:'kasten',typ:'schalter',ort:'barmen',was:'graue Kästen',n:3,r:130,musik:'spannung',text:'Räum in Barmen die grauen Kästen aus. Das Viertel hat danach wieder Internet, und TALWERK weiß, wo du stehst'},
 {typ:'jagd',ort:'polizei',n:3,m:2400,zu:'bau',musik:'spannung',text:'Sie wollen ihren Chip zurück. Fahr Richtung Polizeiwache, da biegen die garantiert ab',ruf:'Drei Wagen, kein Licht, kein Blinker!',weg:'Vor der Wache biegen alle drei ganz höflich ab.'},

 {id:'erster',typ:'rede',wer:'kraehe',ort:'kraehe_keller',text:'Bitte Krähe um das Herz seines ersten Rechners',zeilen:D(`
kraehe: Den Ersten? Weißt du, was du da verlangst? Auf dem hat der Lord schreiben gelernt. Da steht noch „Kräe“ auf dem Startbild.
lakuee: Du kannst auch Nein sagen. Dann find ich was anderes.
kraehe: Pass auf. Ich sitz seit Jahren unter der Erde, und mir gefällt das. Aber wenn einer von uns hochkommt, dann soll was von mir dabei sein.
kraehe: Nur wird der nicht einfach rausgerupft. Der wird verabschiedet. Schalter für Schalter, in der richtigen Reihenfolge. Der Lord nimmt solange die Krone ab.`)},
 {typ:'spiel',spiel:'sicherung',titel:'Krähes ersten Rechner würdevoll verabschieden',schwer:2},

 {id:'bau',typ:'raum',raum:'seb_bude',text:'Mit Düsen, Haut und Herz zurück zu Seb. Er hat den Fußboden freigeräumt, das gab es noch nie'},
 {typ:'spiel',spiel:'loeten',titel:'Das Herz einsetzen. Seb hält die Luft an, du auch',schwer:2},
 {typ:'spiel',spiel:'schrauben',titel:'Vier Düsen, acht Muttern, und natürlich fehlt die Zehner',schwer:2},
 {typ:'raus',setze:{anzug:true},text:'„Seb, das ist ein Müllsack mit Düsen.“ „Das ist Version null Komma neun.“ Zieh ihn über und geh raus'},
 {typ:'geh',ort:'wupperufer',art:'flug',musik:'flug',text:'Q: Anzug an und abheben. Leertaste hoch, C runter, Umschalt Vollgas, Q landet. H legt ihn ab, in den Kofferraum. Testflug zum Wupperufer!',funk:D(`
seb: Q drücken und nicht nachdenken. Nachdenken macht schwer.
lakuee: Ich flieg! Seb! Ich flieg über die Häuser!
seb: Ich weiß, ich hör dich ohne Funk. Knie zusammen, du siehst aus wie ein Klappstuhl.
mike: Ich steh am Ufer und winke! Siehst du mich?
lakuee: Mike, dich sieht man auch aus Remscheid.
seb: Werte sind super. Nur die Temperatur, hm. Warum wird der denn kälter?`)},
 {typ:'szene',bilder:[
  {wer:null,ort:'wupperufer',kamera:'nah',effekt:'zeitlupe',t:'Hoch über der Wupper macht der Anzug „Pling“. Auf der Anzeige erscheint ein einziges Wort: „Kaltluft“.'},
  {wer:'lakuee',ort:'wupperufer',kamera:'boden',haltung:'getroffen',effekt:'wackeln',t:'Spliss. Sie hat Spliss gesagt. ERNAAAAA!'},
  {wer:null,ort:'wupperufer',kamera:'total',effekt:'wackeln',t:'Die Wupper ist an dieser Stelle sechzig Zentimeter tief. Ein Reiher hat alles gesehen und zieht um.'},
  {wer:'mike',ort:'wupperufer',mit:['lakuee','seb'],kamera:'halb',haltung:'tragen',t:'Hab ihn! Er atmet! Er hat nur einen Nudeltopf auf dem Kopf und eine Ente im Ärmel! HAHAHA! Oh. Jetzt geht der ganze Arrenberg an.'}]},
 {typ:'chillen',wer:['seb','mike'],ort:'wupperufer',sek:50,musik:'traurig',text:'Lande am Ufer und setz dich zu Seb und Mike. Seb sagt gar nichts mehr',zeilen:D(`
seb: Dreiundvierzig.
lakuee: Dreiundvierzig was?
seb: Sachen, die ich angefangen hab. Weißt du, wie viele davon fertig sind? Der Toaster. Und der brennt.
seb: Ich hör immer kurz vorher auf. Solange was in Arbeit ist, kann es ja nicht durchfallen. Und jetzt bist du durchgefallen. In echt. In meiner Nummer dreiundvierzig.
lakuee: Seb. Ich war da oben. Da waren die Mahnungen so klein wie Konfetti. Sowas hat noch nie einer für mich gebaut.
seb: Du hättest dir den Hals brechen können.
lakuee: Ich hatte einen Nudeltopf auf. Den hast du auch eingezeichnet. Als Kind, mit Wachsmalstift. Du hast damals schon an meinen Kopf gedacht.
seb: Gib her das Ding. Wo hat die Frau da draufgedrückt?`)},
 {typ:'spiel',spiel:'hacken',titel:'Ernas Kaltluft abschalten, am Ufer, mit nassen Fingern',schwer:3},
 {typ:'rennen',punkte:['wupperufer','stadthalle','sparkasse','oelberg'],sek:120,art:'flug',musik:'flug',welt:{zeit:'abend'},text:'Q und hoch, über Stadthalle und Sparkasse heim. Mit H legst du den Anzug ab, am Auto oder bei Seb ziehst du ihn mit Q wieder an'},
 {typ:'szene',musik:'sieg',bilder:[
  {wer:null,ort:'oelberg',kamera:'drohne',t:'Am Ölberg gehen die Fenster auf. Im vierten Stock hält einer ein Wurstbrot vor den offenen Mund und kommt nicht weiter.'},
  {wer:'erna',ort:'oelberg',mit:['lakuee'],kamera:'boden',t:'Ach, dafür braucht der meinen Föhn! Kaltluft war es, oder? Und Füße abtreten! Auch wenn man von oben kommt!'},
  {wer:'seb',ort:'oelberg',mit:['lakuee'],kamera:'nah',t:'Fertig. Das Wort hab ich noch nie benutzt. Fertig. Schmeckt komisch. Sag du mal.'},
  {wer:'lakuee',ort:'oelberg',mit:['seb'],kamera:'schulter',t:'Fertig, Bruder. Pünktlich bin ich ab jetzt auch.'}]},
 {typ:'ende',t:'Der Anzug liegt im Kofferraum, zwischen Warndreieck und vierhundert Badeenten. Auf der Zeichnung steht unten rechts mit Wachsmalstift: „Nummer 43. Fliegt.“'}
]},

{id:'q06',nr:6,titel:'Ganz Tal dunkel',haupt:true,geber:'mira',ort:'oelberg',lohn:350,schritte:[
 {typ:'szene',musik:'stadt',welt:{strom:true,wetter:'klar',zeit:'nacht'},bilder:[
  {wer:null,ort:'oelberg',kamera:'drohne',t:'Samstag, 22:08 Uhr. Im Opernhaus singt jemand. Über der Wupper fährt Wagen 17 mit Mira am Fahrpult Richtung Vohwinkel.'},
  {wer:'lakuee',ort:'oelberg',kamera:'schulter',t:'Von hier oben sieht das Tal aus wie ein Bach aus Licht. Da kann man sogar die B7 schön finden.'}]},
 {typ:'szene',musik:'dunkel',welt:{strom:false},bilder:[
  {wer:null,ort:'oelberg',kamera:'drohne',effekt:'dunkel',t:'Vohwinkel geht aus. Sonnborn. Elberfeld. Barmen. Oberbarmen. Einer nach dem anderen, wie Kerzen auf einem Kuchen.'},
  {wer:null,ort:'oelberg',kamera:'total',t:'Dann ist es so still, dass man die Wupper hört. Und danach fängt der erste Hund an.'},
  {wer:'lakuee',ort:'oelberg',kamera:'nah',t:'Das ist keine Sicherung. Das ist das ganze Tal.'}]},
 {typ:'schalter',ort:'oelberg',was:'Haustüren',n:4,r:100,text:'Klopf bei den Nachbarn. Braucht wer Licht, Wasser, eine Hand?'},
 {typ:'rede',wer:'seb',ort:'oelberg',text:'Seb kommt mit zwei Handfunkgeräten den Berg hoch gerannt',zeilen:D(`
seb: Telefon tot, Netz tot, alles tot. Nur mein alter Funk geht noch. Hör zu. Mira hängt fest. Meine Schwester. Wagen 17, über der Wupper am Zoo. Vierunddreißig Leute drin.
lakuee: Geht es ihr gut?
seb: Sie sagt ja. Sie sagt immer ja. Aber der Wagen schaukelt, und einer ist schon in Panik.
lakuee: Warte. Welcher Tag ist heute? Samstag? Erna ist in der Oper!
seb: Der Hausmeister hat gefunkt. Der Aufzug steckt zwischen zwei Stockwerken. Eine alte Dame ist drin und singt.
lakuee: Sie singt nur, wenn sie Angst hat.
seb: Zur Oper kommst du mit dem Auto. Zu Mira nicht. Zwölf Meter hoch, unten Wasser. Der Anzug ist geladen, Bruder.`)},
 {typ:'wahl',wer:'seb',frage:'Opernhaus oder Zoo. Beide Enden vom Tal. Du kannst nicht zuerst an zwei Orten sein.',optionen:[
  {t:'Erna zuerst. Sie ist allein da drin. Mira hat Funk und Nerven aus Stahl.',zu:'oper',setze:{erna_hilfe:true}},
  {t:'Mira zuerst. Vierunddreißig Leute über dem Fluss. Erna würde dasselbe sagen.',zu:'wagen',setze:{erna_hilfe:false}}]},

 {id:'oper',typ:'geh',ort:'opernhaus',art:'auto',sek:560,musik:'spannung',text:'Fahr durchs dunkle Tal zum Opernhaus nach Barmen. Alle Ampeln sind aus. Erna steckt im Aufzug',funk:D(`
mira: Wagen 17 an alle. Hier oben ist es dunkel, aber gemütlich. Ein Herr hat Salzstangen.
seb: Mira, sag mir die Wahrheit.
mira: Der Wagen ächzt, Seb. Und ein Mann will die Tür aufmachen. Beeilt euch, wenn ihr könnt.
lakuee: Ich hol erst Erna. Halt durch.
mira: Mach das. Ich hatte eine Uroma dieses Kalibers. Die lässt man nicht warten.`)},
 {typ:'spiel',spiel:'schloss',titel:'Aufzugtür im dritten Rang',schwer:2},
 {typ:'szene',musik:'szene',bilder:[
  {wer:null,ort:'opernhaus',kamera:'nah',effekt:'dunkel',t:'Hinter der Tür singt es. Dünn, schief, tapfer. Dann ein Spalt Licht aus deiner Taschenlampe.'},
  {wer:'erna',ort:'opernhaus',mit:['lakuee'],kamera:'halb',t:'Das hat aber gedauert. Ich bin beim dritten Akt. Alle sind schon tot, nur der Bariton nicht.'},
  {wer:'erna',ort:'opernhaus',kamera:'nah',haltung:'traurig',t:'Ich dachte, ich sitz da drin, bis mich einer vergisst. Halt mal kurz meine Hand. Nur bis sie nicht mehr so albern zittert.'},
  {wer:'lakuee',ort:'opernhaus',mit:['erna'],kamera:'schulter',t:'Ich halt die auch danach noch.'}]},

 {id:'wagen',typ:'geh',ort:'zoo',art:'flug',sek:420,musik:'flug',text:'Kein Test mehr. Q, Anzug an, und durch das schwarze Tal zum Zoo: Wagen 17 hängt über der Wupper',funk:D(`
seb: Ich hab ihn für genau diese eine Nacht gezeichnet. Ich hab nur gehofft, dass sie nie kommt.
lakuee: Ich seh kein einziges Licht, Seb. Nur den Fluss.
seb: Dann flieg den Fluss entlang. Am Ende hängt meine Schwester.
ayhmed: Hier Ayhmed! Ich komm von unten! Ich hab den Kran, ich hab die Körbe, ich hab Mike, ich hab eine Umleitung durch einen Biergarten genommen!
lakuee: Reicht dein Ausleger bis zur Schwebebahn?
ayhmed: Günni sagt ja.
lakuee: Und was sagst du?
ayhmed: Ich sag, mach du sie oben fest, und wir finden es raus!`)},
 {typ:'szene',wenn:{erna_hilfe:true},musik:'spannung',bilder:[
  {wer:null,ort:'zoo',kamera:'boden',effekt:'wackeln',t:'Der Wagen schaukelt. Eine Scheibe ist kaputt. Drinnen hält Mira einem Mann ihr Halstuch an die blutende Stirn.'},
  {wer:'mira',ort:'zoo',kamera:'nah',t:'Er wollte raus. Ich hab ihn nicht rausgelassen. Er ist mir böse, aber er lebt. Und du kommst zu spät, aber du kommst geflogen. Jetzt bitte zügig.'}]},
 {typ:'szene',wenn:{erna_hilfe:false},musik:'spannung',bilder:[
  {wer:null,ort:'zoo',kamera:'boden',effekt:'wackeln',t:'Der Wagen schaukelt. Drinnen rüttelt ein Mann an der Tür, zwölf Meter unter ihm schwarzes Wasser. Dann steht jemand auf dem Dach. Mit Nudeltopf.'},
  {wer:'mira',ort:'zoo',mit:['lakuee'],kamera:'nah',t:'Meine Damen und Herren, der Herr auf dem Dach gehört zu mir. Sie dürfen jetzt alle wieder atmen. Auch Sie an der Tür.'}]},
 {typ:'schalter',ort:'zoo',was:'Rettungsleinen',n:3,r:55,sek:150,text:'Mach die Rettungsleinen fest, bevor der Wagen weiter schaukelt'},
 {typ:'spiel',spiel:'generator',titel:'Ayhmeds Kranwinde am Laufen halten',schwer:2},
 {typ:'szene',musik:'szene',bilder:[
  {wer:'mike',ort:'zoo',mit:['ayhmed','lakuee'],kamera:'boden',haltung:'tragen',t:'Kommen Sie, ich hab Sie. Ich hab auch Ihren Hund. Und das Fahrrad. Wer steht denn da noch? Kommen Sie alle beide.'},
  {wer:null,ort:'zoo',kamera:'total',effekt:'zeitlupe',t:'Vierunddreißig Leute, ein Hund, ein Fahrrad. Als Letzte steigt Mira aus. Sie macht hinter sich die Tür zu, wie es sich gehört.'},
  {wer:'mira',ort:'zoo',mit:['seb'],kamera:'nah',haltung:'traurig',t:'So. Alle unten. Dann darf ich jetzt auch mal kurz zittern. Seb, komm her, du Blödmann.'}]},
 {typ:'geh',wenn:{erna_hilfe:false},ort:'opernhaus',art:'auto',sek:930,musik:'dunkel',text:'Erna! Mit dem Auto zum Opernhaus, so schnell es geht',funk:D(`
seb: Nimm das Auto, der Anzug hat noch vier Prozent.
lakuee: Seb, was sagt der Hausmeister?
seb: Der Aufzug ist offen. Schon seit einer halben Stunde.
lakuee: Und Erna?
seb: Er sagt, sie singt nicht mehr.`)},
 {typ:'rede',wenn:{erna_hilfe:false},wer:'erna',ort:'opernhaus',haltung:'sitzen',musik:'traurig',text:'Erna sitzt auf der Treppe, ein Taschentuch um die Hand gewickelt',zeilen:D(`
erna: Ich hab die Tür mit dem Regenschirm aufgekriegt. Und mit der Hand. Mehr mit der Hand.
lakuee: Du blutest. Erna, ich war am Zoo, da hingen vierunddreißig Leute.
erna: Hast du sie alle runtergekriegt?
lakuee: Alle.
erna: Dann war das richtig so. Hätte ich auch gemacht.
erna: Es war nur sehr dunkel, Junge. Das wollte ich einmal gesagt haben. Und jetzt gib mir deinen Arm.`)},
 {typ:'geh',ort:'doeppersberg',art:'auto',mit:['seb'],musik:'auto',text:'Am Döppersberg sammeln sich Hunderte Leute. Irgendwas leuchtet da',funk:D(`
seb: Siehst du das? Mitten im Stockdunklen. Eine Leinwand. Groß wie ein Haus.
lakuee: Wo haben die Strom her?
seb: Das ist die Frage, bei der mir gerade schlecht wird.`)},
 {typ:'szene',musik:'spannung',bilder:[
  {wer:null,ort:'doeppersberg',kamera:'total',effekt:'blitz',t:'Eine Bühne, eine Leinwand, eine Frau im weißen Mantel. Der einzige helle Fleck in ganz Wuppertal.'},
  {wer:'stahl',ort:'doeppersberg',kamera:'halb',haltung:'reden',t:'Mein Name ist Doktor Viktoria Stahl, TALWERK Energie. Ihr altes Netz ist zusammengebrochen. Wir sind sofort gekommen. Mit Verträgen.'},
  {wer:'stahl',ort:'doeppersberg',kamera:'nah',t:'Wer heute Nacht unterschreibt, hat morgen Licht. Wer nicht, hat Kerzen. Energie ist Vertrauen.'},
  {wer:'lakuee',ort:'doeppersberg',mit:['seb'],kamera:'nah',t:'Sofort gekommen? Die Bühne hat einen Teppich. Wer rollt denn in zwanzig Minuten einen Teppich aus?'}]},
 {typ:'kampf',ort:'doeppersberg',gegner:[{art:'schlaeger',n:5,name:'Vertragsdrücker'}],mit:['mike'],musik:'kampf',text:'Fünf Vertragsdrücker haben einen alten Mann an der Wand und halten ihm den Stift hin. Nicht heute'},
 {typ:'sammeln',ort:'doeppersberg',was:'Knebelverträge',n:6,r:80,text:'Sammle die Verträge ein, die überall herumfliegen. Seb will das Kleingedruckte sehen'},
 {typ:'raum',raum:'bude',text:'Nach Hause. Erna hat auf dem Gaskocher Suppe'},
 {typ:'chillen',wer:['erna','seb','mira'],raum:'bude',sek:45,musik:'chill',text:'Suppe bei Kerzenschein',zeilen:D(`
mira: Der Strom war nicht einfach weg. Ich fahr die Strecke elf Jahre. Wenn was kaputtgeht, dann flackert es. Das hier ging aus wie mit dem Finger.
seb: Und hier im Vertrag. Druckdatum: Dienstag vor zwei Wochen.
lakuee: Die wussten vor zwei Wochen, dass heute alles zusammenbricht.
erna: Dann schreib ich die auch ins Heft. Wie heißt die Frau? Stahl? Mit h?
lakuee: Was schreibst du dahinter?
erna: Eine Nacht. Von ganz Wuppertal. Das wird teuer.`)},
 {typ:'ende',welt:{strom:true},t:'Um 4:40 Uhr kommt das Licht zurück, Viertel für Viertel, von Westen nach Osten. Genau in der Reihenfolge, in der es gegangen ist.'}
]},

/* ───────────── Akt 2: Kohle ───────────── */
{id:'q07',nr:7,titel:'Kühlschrank leer',haupt:true,geber:'erna',ort:'bude',lohn:200,schritte:[
 {typ:'szene',musik:'dunkel',welt:{strom:false,wetter:'klar',zeit:'abend'},bilder:[
  {wer:null,raum:'bude',kamera:'boden',t:'Der zweite Abend ohne Strom am Ölberg. Unterschrieben hat hier kaum einer. Unter dem Kühlschrank wächst ein See.'},
  {wer:'lakuee',raum:'bude',punkt:'a',kamera:'halb',t:'Inventur: ein halbes Glas Gurken, Senf, und etwas in Alufolie, das zurückguckt.'},
  {wer:'erna',raum:'bude',punkt:'tisch',mit:['lakuee'],kamera:'nah',haltung:'tragen',t:'Die Truhe tropft, Junge.'},
  {wer:null,raum:'bude',kamera:'nah',effekt:'zeitlupe',t:'Sie hält eine beschlagene Dose im Arm. Auf dem Deckel, in Heinz’ Handschrift: „Rouladen. Nicht ohne mich!“'}]},
 {typ:'raum',raum:'bude',text:'Geh zu Erna rein'},
 {typ:'rede',wer:'erna',raum:'bude',punkt:'tisch',haltung:'sitzen',text:'Sprich mit Erna',zeilen:D(`
lakuee: Wir finden irgendwo eine Kühlbox. Ayhmed kennt bestimmt einen.
erna: Nein. Zwei Tage sind zwei Tage. Und wenn ich in den Hof gucke, taut da bei jedem was.
lakuee: Sechzig Haushalte. Alle mit vollen Gefrierfächern.
erna: Vor vierzig Jahren hätten wir einen Tisch auf die Straße gestellt. Heute macht jeder die Tür zu und riecht einzeln an seinem Hack.
lakuee: Hast du einen Grill?
erna: Heinz hat einen gebaut. Aus einer Badewanne. Der steht im Keller und wartet auf Vernunft.`)},
 {typ:'raus',text:'Badewanne auf die Straße. Tür auf, Leute holen'},
 {typ:'sammeln',ort:'oelberg',was:'Kühltaschen der Nachbarn',n:7,r:120,musik:'stadt',text:'Sammle am ganzen Ölberg ein, was sonst schlecht wird'},
 {typ:'raum',raum:'markt',text:'Kohle und Brötchen fehlen. Triff Lakrümeli im Supermarkt, der läuft auf Notstrom'},
 {typ:'spiel',spiel:'einkaufen',titel:'Kohle, Brötchen, sonst nichts. Lakrümeli kommt mit',schwer:2},
 {typ:'raus',text:'Raus hier, bevor Lakrümeli noch den Gang mit den Dübeln entdeckt'},
 {typ:'rede',wer:'torben',ort:'oelberg',text:'Ein Mann mit zwei Säcken Kohle winkt dir zu',zeilen:D(`
torben: Hi! Torben! Ich bin seit gestern im dritten Stock. Ich hab gehört, hier wird gegrillt?
lakuee: Seit gestern? Mitten im Stromausfall eingezogen?
torben: Ich weiß, ich bin ein Glückspilz. Kohle hab ich, eine Taschenlampe hab ich, Freunde hab ich noch keine.
lakuee: Das kriegen wir hin. Stell die Säcke neben die Badewanne.
torben: Ihr seid echt nett hier. Wer gehört denn alles so dazu? Ich merk mir so gern Namen.`)},
 {typ:'rede',wenn:{nachbar_freund:true},wer:'passant',ort:'oelberg',text:'Den Mann mit der Schubkarre kennst du doch',zeilen:D(`
passant: Wuttke, Parzelle neun. Der Herr Ziege sagte, hier fehlt Beilage. Das sind vierzig Kilo Kartoffeln, nach Größe sortiert.
lakuee: Sie sind den ganzen Weg aus Cronenberg gelaufen? Mit einer Schubkarre?
passant: Bergab. Wer rechnet, der schiebt nicht. Wo darf ich mich hinstellen, damit es gerade aussieht?`)},
 {typ:'spiel',spiel:'kochen',titel:'Badewannengrill: sechzig Leute, alles gleichzeitig',schwer:2},
 {typ:'halte',ort:'kiosk',sek:80,r:35,wellen:[{art:'schlaeger',n:3},{art:'schlaeger',n:4}],musik:'kampf',text:'Glas klirrt! Plünderer am Kiosk. Stell dich davor, bis sie genug haben'},
 {typ:'szene',musik:'still',bilder:[
  {wer:null,ort:'kiosk',kamera:'total',t:'Die Schläger sind weg. Einer ist noch da. Er war nie bei ihnen. Er steht mitten in den Scherben.'},
  {wer:'passant',ort:'kiosk',mit:['lakuee'],kamera:'nah',haltung:'traurig',t:'Ich hab 14 Euro auf den Tresen gelegt. Gucken Sie nach. Es ist nur Milchpulver. Bei uns drüben ist seit drei Tagen alles aus, und die Kleine ist vier Monate alt.'},
  {wer:'lakuee',ort:'kiosk',kamera:'nah',t:'Vierzehn Euro. In Kleingeld. Abgezählt.'}]},
 {typ:'wahl',wer:'passant',frage:'Bei uns im Block sind noch dreißig, denen es genauso geht. Ich geh schon. Ich wollte nur, dass Sie wissen, dass ich kein Dieb bin.',optionen:[
  {t:'Hol die dreißig. Der Keller ist trocken, der Tisch ist lang.',zu:'offen',setze:{keller_offen:true}},
  {t:'Nimm die Milch und geh. Mehr als unser Haus krieg ich nicht satt.',zu:'zu_bleibt',setze:{keller_offen:false}}]},

 {id:'offen',typ:'schalter',ort:'oelberg',was:'Kellertüren und Laternen',n:4,r:80,musik:'chill',text:'Mach die Keller am Ölberg auf und häng Laternen in die Türen'},
 {typ:'szene',bilder:[
  {wer:null,ort:'oelberg',kamera:'drohne',t:'Sie kommen den Berg hoch. Mit Decken, Klappstühlen, einem Kanarienvogel und einem sehr großen Topf Reis.'},
  {wer:'mike',ort:'oelberg',kamera:'boden',haltung:'tragen',t:'Drei Kinder auf jedem Arm, das ist mein neuer Rekord! HAHAHA! Oh. Das war jetzt die ganze Straße.'},
  {wer:null,ort:'oelberg',kamera:'total',effekt:'wackeln',t:'Zwölf Autoalarme. Sechs Kinder, die sich kaputtlachen. Ein Säugling, der seelenruhig weiterschläft.'}]},
 {typ:'chillen',zu:'dose',wer:['passant','erna'],ort:'oelberg',sek:35,text:'Setz dich an den langen Tisch',zeilen:D(`
passant: Sie heißt Lina. Sie hat noch nie so viele Leute gesehen.
erna: Geben Sie mal her. Ich hab vierzig Jahre lang Babys angelogen, dass alles gut wird. Es hat erstaunlich oft gestimmt.
lakuee: Erna, wie viele sitzen hier jetzt?
erna: Ich hab bei neunzig aufgehört zu zählen. Schreib ins Heft: Der Ölberg schuldet mir einen neuen Topf.`)},

 {id:'zu_bleibt',typ:'szene',musik:'traurig',bilder:[
  {wer:null,ort:'kiosk',kamera:'total',t:'Er nickt. Er bedankt sich sogar. Dann geht er den Berg runter, dahin, wo kein Feuer brennt.'},
  {wer:'lakuee',ort:'kiosk',kamera:'nah',haltung:'traurig',t:'Es reicht eben nicht für alle. Das ist einfach Rechnen. Warum fühlt es sich dann nicht so an?'}]},
 {typ:'kampf',ort:'oelberg',gegner:[{art:'schlaeger',n:5,name:'Plünderer'}],mit:['mike'],musik:'kampf',text:'Die Schläger sind zurück und wollen euer Fleisch. Verteidigt die Badewanne'},
 {typ:'rede',wer:'erna',ort:'oelberg',text:'Erna hat alles vom Fenster aus gesehen',zeilen:D(`
erna: Das war der Mann mit dem Baby. Den hast du weggeschickt.
lakuee: Wir haben sechzig Leute hier, Erna. Ich muss doch erst auf unsere gucken.
erna: Musst du. Ich hab ihm einen Teller hinterhergetragen. Mit meinen Knien.
erna: Ich schreib das nicht ins Heft. Das trägst du schon selber mit dir rum.`)},

 {id:'dose',typ:'szene',musik:'traurig',welt:{zeit:'nacht'},bilder:[
  {wer:'erna',ort:'oelberg',mit:['lakuee','mike','ziege'],kamera:'halb',t:'So. Ruhe jetzt mal. Diese Dose hier hat mein Heinz vor elf Jahren gefüllt. Drei Tage später war er nicht mehr da.'},
  {wer:null,ort:'oelberg',kamera:'nah',effekt:'zeitlupe',t:'Es zischt auf dem Rost. Die Dose reicht für sechs Rouladen. Sie schneidet sie in Stücke, so klein, dass jeder eins kriegt.'},
  {wer:'erna',ort:'oelberg',kamera:'nah',haltung:'traurig',t:'Versalzen. Ha! Er hat immer versalzen. Elf Jahre, und ich hatte vergessen, dass er immer versalzen hat.'},
  {wer:'erna',ort:'oelberg',mit:['lakuee'],kamera:'schulter',t:'„Nicht ohne mich“, steht drauf. Na, dann guck mal, Heinz. Guck mal, wie viele du satt gemacht hast.'}]},
 {typ:'ende',welt:{strom:true},t:'Kurz nach Mitternacht springen die Laternen an. Keiner jubelt sofort. Es war gerade so schön dunkel. Die leere Dose spült Erna mit der Hand und stellt sie zurück in die Truhe.'}
]},

{id:'q08',nr:8,titel:'Nachtschicht',haupt:true,geber:'ayhmed',ort:'bude',lohn:300,schritte:[
 {typ:'szene',musik:'dunkel',welt:{strom:true,wetter:'regen',zeit:'abend'},bilder:[
  {wer:null,raum:'bude',punkt:'tisch',kamera:'nah',t:'Drei Briefe auf dem Küchentisch. Mahnung. Zweite Mahnung. Und einer, der einfach nur „Letzte Chance“ heißt, wie eine Kneipe.'},
  {wer:'erna',raum:'bude',punkt:'tisch',mit:['lakuee'],kamera:'halb',t:'Du kannst die auch umdrehen, dann hast du Schmierpapier. Hab ich neunzehnhundertvierundsiebzig so gemacht.'},
  {wer:'ayhmed',raum:'bude',punkt:'a',kamera:'nah',haltung:'reden',t:'Ich hab was für dich! Nachtschicht! Neunzehn Euro die Stunde! Günni kennt da eine in der Personalabteilung! Ein Haken: Es ist bei TALWERK.'},
  {wer:'lakuee',raum:'bude',punkt:'b',kamera:'nah',t:'Die drehen mir das Licht ab, und ich soll denen beim Leuchten helfen? Wann fang ich an?'}]},
 {typ:'geh',ort:'talwerk',art:'bahn',musik:'stadt',text:'Fahr mit der Schwebebahn zur Zentrale von TALWERK. Mira sitzt vorne',funk:D(`
mira: Nächster Halt: Reue. Du weißt schon, wohin du da fährst?
lakuee: Zur Arbeit. Ich brauch das Geld. Und ich will mir die Zähler mal von hinten angucken.
mira: Meine Kollegin war letzte Woche da, wegen einer Beschwerde. Die sind da alle sehr freundlich, sagt sie. Ihr war danach kalt.
lakuee: Holst du mich morgen früh ab?
mira: Erste Bahn, 4:58 Uhr. Ich halt auch zwei Sekunden länger. Mehr kann ich für keinen tun.`)},
 {typ:'raum',raum:'talwerk',text:'Melde dich zur Nachtschicht'},
 {typ:'rede',wer:'passant',raum:'talwerk',punkt:'wirt',text:'Sprich mit dem Schichtleiter',zeilen:D(`
passant: Pohl, Schichtleitung. Regel eins: Wir reden nicht über Regal E. Regel zwei: Es gibt kein Regal E.
lakuee: Und was steht dann da hinten hinter dem Gitter, wo groß ein E dran ist?
passant: Eingang.
lakuee: Das ist eine Wand.
passant: Sehen Sie, so kommt man auf Fragen. Sie kleben Siegel auf Zähler. Vierhundert Stück bis vier Uhr. Lächeln ist freiwillig, wird aber notiert.`)},
 {typ:'spiel',spiel:'loeten',titel:'Zähler versiegeln im Akkord',schwer:2},
 {typ:'rede',wenn:{keller_offen:true},wer:'passant',raum:'talwerk',punkt:'b',haltung:'tragen',text:'Den Kollegen am Nachbarband kennst du',zeilen:D(`
passant: Milchpulver. Kiosk. Sie haben uns den Keller aufgemacht. Ich bin Lars.
lakuee: Wie geht es Lina?
passant: Die hat zugenommen. Und seit dem Abend schläft sie nur noch ein, wenn einer laut lacht.
passant: Hören Sie, ich dürfte das nicht. Aber bei Ihnen mach ich eine Ausnahme. Halten Sie mal zwei von den Zählern an dieselbe Lampe. Einen vom Band. Und einen aus der Kiste mit dem E.`)},
 {typ:'rede',wenn:{keller_offen:false},wer:'passant',raum:'talwerk',punkt:'b',haltung:'tragen',text:'Den Kollegen am Nachbarband kennst du',zeilen:D(`
passant: Sie. Kiosk. Milchpulver. Ich bin Lars, falls Sie mal wieder jemanden wegschicken wollen.
lakuee: Lars. Das war falsch von mir. Wie geht es der Kleinen?
passant: Gut. Eine alte Frau kam uns nachgelaufen, mit einem Teller. Wegen der red ich überhaupt mit Ihnen.
passant: Halten Sie mal zwei von den Zählern an dieselbe Lampe. Einen vom Band. Und einen aus der Kiste mit dem E. Dann sind wir quitt, die alte Frau und ich.`)},
 {typ:'spiel',spiel:'kabel',titel:'Zwei Zähler, eine Lampe',schwer:2},
 {typ:'szene',musik:'spannung',bilder:[
  {wer:null,raum:'talwerk',kamera:'nah',effekt:'zeitlupe',t:'Dieselbe Lampe. Derselbe Strom. Der linke Zähler sagt eins. Der rechte sagt vier.'},
  {wer:'lakuee',raum:'talwerk',punkt:'b',kamera:'nah',t:'Der lügt. Das Ding lügt nicht mal schlecht. Das ist dafür gebaut.'},
  {wer:null,raum:'talwerk',kamera:'schulter',t:'Auf dem Karton steht die nächste Lieferadresse. Ölberg. Dein Haus. Ernas Name, sauber gedruckt.'}]},
 {typ:'spiel',spiel:'schloss',titel:'Regal E, das es nicht gibt',schwer:2},
 {typ:'szene',musik:'spannung',bilder:[
  {wer:null,raum:'talwerk',kamera:'total',effekt:'dunkel',t:'Hinter dem Gitter: Kisten bis unter die Decke. Und das Klacken von sehr teuren Schuhen.'},
  {wer:'stahl',raum:'talwerk',punkt:'a',mit:['lakuee'],kamera:'halb',haltung:'reden',t:'Sie sind der Mann vom Ölberg, der um drei Uhr nachts noch neugierig ist. Alle anderen schlafen dann im Stehen. Das gefällt mir.'},
  {wer:'stahl',raum:'talwerk',punkt:'a',kamera:'nah',t:'Festanstellung. Dreitausendzweihundert netto. Ihre Schulden verschwinden, die der alten Dame auch. Ich verlange nur, dass Sie müde werden wie die anderen.'},
  {wer:'lakuee',raum:'talwerk',punkt:'b',kamera:'nah',effekt:'zeitlupe',t:'Dreitausendzweihundert. Nie wieder gelbe Zettel. Und in meiner Jacke wäre genau Platz für einen Zähler.'}]},
 {typ:'wahl',wer:'stahl',frage:'Schlafen Sie eine Nacht darüber. Ach nein, Sie arbeiten ja nachts. Also: jetzt.',optionen:[
  {t:'Ich denk drüber nach. (Den falschen Zähler unter die Jacke schieben.)',zu:'jacke',setze:{beweis_zaehler:true}},
  {t:'Klingt fair. (Nichts riskieren, nur heimlich Fotos machen.)',zu:'fotos',setze:{beweis_zaehler:false}}]},

 {id:'jacke',typ:'spiel',spiel:'chillen',titel:'Cool bleiben: Kontrolle am Werkstor',schwer:2},
 {typ:'raus',text:'Der Zähler tickt unter der Jacke. Geh ganz normal zur Tür. Normaler'},
 {typ:'jagd',ort:'feuerwache',n:2,m:2300,zu:'heim',musik:'spannung',text:'Er piept! Der Zähler piept! Ab ins Auto und den Werkschutz abhängen',ruf:'Werkschutz! Mit Warnblinker!',weg:'Der Zähler hört auf zu piepen. Du auch.',funk:D(`
seb: Was piept da?
lakuee: Mein neuer Mitbewohner. Er zählt mit.`)},

 {id:'fotos',typ:'spiel',spiel:'hacken',titel:'Lieferliste vom Personalrechner abfotografieren',schwer:2},
 {typ:'szene',geld:200,musik:'still',bilder:[
  {wer:'passant',raum:'talwerk',punkt:'wirt',mit:['lakuee'],kamera:'halb',t:'Pohl, Schichtleitung, Sie erinnern sich. Telefon bitte einmal in die Schale. Danke. So, ist jetzt wie neu. Ganz leer. Hier Ihre Nachtzulage: zweihundert Euro.'},
  {wer:'lakuee',raum:'talwerk',punkt:'b',kamera:'nah',haltung:'traurig',t:'Vierzig Fotos. Weg. Auch die von Heinz’ Rouladen. Ich hab jetzt zweihundert Euro und nur noch mein Wort.'}]},
 {typ:'raus',text:'4:51 Uhr. Raus an die Luft'},

 {id:'heim',typ:'raum',raum:'seb_bude',text:'Zu Seb. Der ist um die Uhrzeit wach oder hat vergessen, wie es geht'},
 {typ:'szene',wenn:{beweis_zaehler:true},musik:'spannung',bilder:[
  {wer:'seb',raum:'seb_bude',punkt:'wirt',mit:['lakuee'],kamera:'schulter',haltung:'schrauben',t:'Du hast einen geklaut? Du bist wahnsinnig. Gib her. Ich brauch zwei Minuten.'},
  {wer:null,raum:'seb_bude',kamera:'nah',effekt:'zeitlupe',t:'Er braucht wirklich nur zwei Minuten. Das ist noch nie passiert. Auf dem Bildschirm laufen Zeilen durch, und Seb hört auf zu tippen.'},
  {wer:'seb',raum:'seb_bude',punkt:'wirt',kamera:'nah',t:'Mal vier. Fest eingebaut. In jedem einzelnen Gerät. Damit kriegen wir sie. Ich. Ich mach mal das Fenster auf.'}]},
 {typ:'szene',wenn:{beweis_zaehler:false},musik:'spannung',bilder:[
  {wer:'lakuee',raum:'seb_bude',punkt:'a',mit:['seb'],kamera:'halb',t:'Der eine zählt eins, der andere vier. Ich hab es gesehen, Seb. Ich hab nur nichts mehr, was ich zeigen kann.'},
  {wer:'seb',raum:'seb_bude',punkt:'wirt',kamera:'nah',t:'Mal vier? Bist du sicher? Genau vier?'},
  {wer:null,raum:'seb_bude',kamera:'nah',effekt:'zeitlupe',t:'Er fragt nicht, wie du draufgekommen bist. Er fragt nur nach der Zahl.'}]},
 {typ:'chillen',wer:['seb','lakruemeli'],raum:'seb_bude',sek:40,musik:'chill',text:'Frühstück um halb sechs: Toast und ein bisschen Rauch',zeilen:D(`
lakruemeli: Moment. Fürs ganze Tal? Ich hab letzten Monat 340 Euro Strom gezahlt! Da hätt ich mir hundert Verlängerungskabel kaufen können!
lakuee: Du hast hundert Verlängerungskabel.
lakruemeli: Ja, aber dann hätt ich zweihundert.
lakuee: Seb? Du bist so still. Du redest sonst sogar beim Zähneputzen.
seb: Bin nur müde. Bruder, versprich mir was. Egal was noch rauskommt: Frag mich erst, bevor du mich haust.
lakruemeli: Warum sollte dich einer hauen?
seb: Weiß nicht. Toast?`)},
 {typ:'ende',t:'In ganz Wuppertal drehen sich an diesem Morgen kleine schwarze Zahlen, viermal so schnell wie das Leben. Der Toast ist verbrannt. Keiner sagt was.'}
]},

{id:'q09',nr:9,titel:'Ayhmeds letzter Haken',haupt:true,geber:'ayhmed',ort:'abschlepp',lohn:300,schritte:[
 {typ:'szene',musik:'spannung',welt:{strom:true,wetter:'regen',zeit:'tag'},bilder:[
  {wer:null,ort:'abschlepp',kamera:'schwenk',t:'Langerfeld, ein Hof, ein Büro, ein Abschleppwagen. Sie heißt Ilse, ist siebenundzwanzig und hat mehr Leute gerettet als mancher Hubschrauber.'},
  {wer:'kralle',raum:'buero_abschlepp',punkt:'wirt',mit:['ayhmed','torben'],kamera:'boden',haltung:'reden',t:'Viertausendzweihundert für das neue Getriebe. Damals. Heute sind es elftausend. Zinsen wachsen, Ayhmed. Wie Unkraut, nur schneller.'},
  {wer:'kralle',raum:'buero_abschlepp',punkt:'wirt',kamera:'nah',t:'Morgen früh um sechs gehört mir die Dicke da draußen. Und grüß Günni.'},
  {wer:null,raum:'buero_abschlepp',kamera:'nah',effekt:'zeitlupe',t:'Kralle geht. Der Mann hinter ihm bleibt eine Sekunde länger stehen und schaut auf den Boden. Es ist Torben aus dem dritten Stock.'}]},
 {typ:'raum',raum:'buero_abschlepp',text:'Rein zu Ayhmed'},
 {typ:'rede',wer:'ayhmed',raum:'buero_abschlepp',punkt:'tisch',haltung:'sitzen',text:'Sprich mit Ayhmed',zeilen:D(`
ayhmed: Alles gut! Ich hab einen Plan! Ich hab sogar vier! Ich ruf Günni an, Günni ruft einen an, der hat eine Halle in, in, ich weiß gerade nicht.
lakuee: Ayhmed.
ayhmed: Oder ich verkauf das Büro! Das Büro ist gemietet, aber das kann man ja.
lakuee: Ayhmed. Hör auf zu reden.
ayhmed: Wenn ich aufhöre, dann hör ich es.
lakuee: Was?
ayhmed: Wie still das hier wird ohne Ilse. Mein Vater hat mir den Schlüssel gegeben und gesagt: Lass nie einen am Rand stehen. Das war der ganze Businessplan.
lakuee: Dann haben wir noch bis morgen früh um sechs. Was steht heute an?
ayhmed: Drei Pannen. Bei dem Regen. Zahlen kann da wieder keiner.`)},
 {typ:'raus',text:'Ilse wartet im Regen. Letzte Schicht, vielleicht'},
 {typ:'schalter',ort:'langerfeld',was:'liegen gebliebene Autos',n:3,r:150,geld:20,musik:'stadt',text:'Hilf Ayhmed bei drei Pannen in Langerfeld. Bezahlt wird mit zwanzig Euro, Kuchen und einem Händedruck'},
 {typ:'rede',wer:'torben',ort:'langerfeld',text:'Torben wartet unter einem Vordach',zeilen:D(`
torben: Bitte nicht hauen. Ich weiß, wie das aussieht.
lakuee: Du trägst bei uns Grillkohle rein und bei Kralle die Tasche raus. Wie soll das aussehen?
torben: Ich schulde dem auch was. So fängt das bei allen an. Ich hab euch gern, ehrlich. Der Abend an der Badewanne war mein schönster seit Jahren.
torben: Ich sag dir jetzt was, und du hast es nicht von mir. Kralle fährt gleich zum Schrottplatz. Da steht alles, was er den Leuten weggenommen hat.
lakuee: Warum hilfst du uns?
torben: Vielleicht will ich ja mal auf der richtigen Seite stehen. Erzähl mir nachher, was ihr vorhabt, ja? Dann kann ich euch den Rücken freihalten.`)},
 {typ:'folge',wer:'kralle',von:'langerfeld',nach:'schrottplatz',fahrzeug:true,musik:'spannung',text:'Häng dich an Kralles Wagen. Abstand halten, Licht aus, Ayhmed bitten, nicht zu hupen'},
 {typ:'szene',musik:'dunkel',bilder:[
  {wer:null,ort:'schrottplatz',kamera:'schwenk',t:'Hinter dem Schrott, unter Planen: Lieferwagen, eine Nähmaschine, ein Eiswagen, ein Klavier. Und ein Rollstuhl mit Preisschild.'},
  {wer:'ayhmed',ort:'schrottplatz',mit:['lakuee'],kamera:'nah',haltung:'traurig',t:'Das ist der Eiswagen von der Frau Conti. Die hat gesagt, sie geht in Rente. Die hat uns angelogen, weil sie sich geschämt hat.'},
  {wer:'lakuee',ort:'schrottplatz',kamera:'nah',t:'Da liegt ein Stapel Rechnungen im Wagen. Kopf vom Papier: TALWERK, Abteilung Forderungen. Kralle treibt für die das Geld ein.'}]},
 {typ:'wahl',wer:'ayhmed',frage:'Sag was, Bruder. Ich kenn hundert Leute, aber ich hab gerade nur dich gefragt.',optionen:[
  {t:'Kralle soll meinen Namen aufschreiben. Ich übernehm die Schuld. Ilse bleibt.',zu:'schuld',setze:{kralle_schuld:true}},
  {t:'Keinen Cent kriegt der. Ruf Mike an, wir peitschen den Hof leer.',zu:'sturm',setze:{kralle_schuld:false}}]},

 {id:'schuld',typ:'rede',wer:'kralle',ort:'schrottplatz',musik:'spannung',text:'Geh zu Kralle. Allein',zeilen:D(`
kralle: El Laküe. Der vom Ölberg mit der Suppe. Du willst elftausend Euro Schulden haben? Freiwillig? Bist du krank?
lakuee: Der Wagen bleibt bei Ayhmed. Du schreibst mich auf. Fertig.
kralle: Ein Freund. Süß. Weißt du, was ich an Freunden mag? Man muss nur einen drücken, und es quietschen alle.
kralle: Erste Rate ist eine Fahrt. Ein Umschlag, nach Oberbarmen, vor sechs. Nicht reinschauen.`)},
 {typ:'geh',ort:'oberbarmen',art:'auto',sek:420,musik:'auto',text:'Bring Kralles Umschlag nach Oberbarmen. Er ist nicht zugeklebt',funk:D(`
seb: Du guckst da jetzt nicht rein, oder?
lakuee: Hab ich schon. Das sind Kündigungen. Elf Familien, eine Straße. Alles vordatiert.
seb: Und die sollst du einwerfen.
lakuee: Kralle hat gesagt, nach Oberbarmen bringen. Er hat nicht gesagt, wohin da.`)},
 {typ:'szene',zu:'ilse',musik:'szene',bilder:[
  {wer:null,ort:'oberbarmen',kamera:'boden',t:'Fünf Uhr vierzig, eine Brücke, die Wupper. Elf Umschläge fahren Richtung Rhein.'},
  {wer:'lakuee',ort:'oberbarmen',kamera:'nah',effekt:'zeitlupe',t:'Geliefert. Hat er gesagt. Hab ich gemacht. Elftausend Euro Miese, und ich hab trotzdem gute Laune. Irgendwas stimmt nicht mit mir.'}]},

 {id:'sturm',typ:'spiel',spiel:'schloss',titel:'Das Hoftor. Ayhmed redet beruhigend auf den Wachhund ein',schwer:2,musik:'spannung'},
 {typ:'kampf',ort:'schrottplatz',gegner:[{art:'schlaeger',n:6,name:'Kralles Leute'}],mit:['ayhmed','mike'],musik:'kampf',text:'Der Wachhund mag Ayhmed. Kralles Leute nicht. Räumt den Hof'},
 {typ:'klau',ort:'schrottplatz',farbe:0xf4b6c8,bau:1,mit:['ayhmed'],musik:'spannung',text:'Alles rollt vom Hof! Übernimm Frau Contis Eiswagen'},
 {typ:'jagd',ort:'altermarkt',beute:true,lass:true,n:3,m:2600,mit:['ayhmed'],musik:'spannung',text:'Bring den Eiswagen durch. Die Bimmel lässt sich nicht abstellen',ruf:'Kralles Leute! Und die Bimmel spielt „O sole mio“!',weg:'Frau Conti steht am Straßenrand und winkt mit beiden Armen.',funk:D(`
ayhmed: Fahr nicht so schnell, da vorne winken Kinder!
lakuee: Ayhmed, wir werden VERFOLGT!
ayhmed: Ja, aber die haben Kleingeld in der Hand, Bruder! Kleingeld!`)},

 {id:'ilse',typ:'raum',raum:'buero_abschlepp',text:'Zurück auf Ayhmeds Hof'},
 {typ:'spiel',spiel:'schrauben',titel:'Ilses Getriebe, das elftausend Euro wert ist',schwer:2},
 {typ:'szene',wenn:{kralle_schuld:true},bilder:[
  {wer:'ayhmed',raum:'buero_abschlepp',punkt:'tisch',mit:['lakuee'],kamera:'nah',haltung:'traurig',t:'Du hast deinen Namen unter meine Schulden geschrieben.'},
  {wer:'lakuee',raum:'buero_abschlepp',punkt:'a',kamera:'nah',t:'War noch Platz auf dem Blatt.'},
  {wer:'ayhmed',raum:'buero_abschlepp',punkt:'tisch',kamera:'halb',t:'Ich hab gerade nichts zu sagen. Merk dir das Datum. Hier, der Zweitschlüssel von Ilse. Den hatte nur mein Vater.'}]},
 {typ:'szene',wenn:{kralle_schuld:false},bilder:[
  {wer:'ayhmed',raum:'buero_abschlepp',punkt:'tisch',mit:['lakuee','mike'],kamera:'halb',haltung:'jubeln',t:'Frau Conti hat geweint! Dann hat sie Eis verteilt! Um sechs Uhr früh! Ich hatte Pistazie zum Frühstück!'},
  {wer:'mike',raum:'buero_abschlepp',punkt:'b',kamera:'nah',t:'Kralle hat mir hinterhergerufen, dass er sich unsere Gesichter merkt. Ich hab gesagt: Meins ist ja auch groß genug. HAHAHA!'},
  {wer:null,raum:'buero_abschlepp',kamera:'total',effekt:'wackeln',t:'Auf dem Hof gehen elf Autoalarme an. Aber in Kralles Büro geht ein Licht an, und das bleibt lange an.'}]},
 {typ:'chillen',wer:['ayhmed','lakruemeli'],raum:'buero_abschlepp',sek:40,musik:'chill',text:'Kaffee aus dem Automaten, der seit 1998 „bitte warten“ sagt',zeilen:D(`
lakruemeli: Ich hab was gefunden. In Ilses Getriebe. Ganz unten.
lakuee: Sag nicht.
lakruemeli: Eine Zehner.
ayhmed: Die war da drin? Die ganze Zeit? Seit der Reparatur für viertausend Euro?
lakruemeli: Das Getriebe war wahrscheinlich nie kaputt. Da hat nur die Nuss drin geklappert.
ayhmed: Sag mir das bitte nie wieder.
lakuee: Wer ist eigentlich dieser Günni, dass sogar Kralle den kennt?
ayhmed: Über Günni reden wir, wenn es so weit ist. Und jetzt trink. Der Kaffee schmeckt nur heiß nicht.`)},
 {typ:'ende',t:'Um sechs klingelt das Telefon. Ein Kombi auf dem Standstreifen, zwei Kinder, kein Geld. Ayhmed ist schon auf der Treppe. Ilse springt beim ersten Mal an.'}
]},

{id:'q10',nr:10,titel:'Mikes Halle',haupt:true,geber:'mike',ort:'halle',lohn:300,schritte:[
 {typ:'szene',musik:'szene',welt:{strom:true,wetter:'regen',zeit:'abend'},bilder:[
  {wer:null,raum:'halle',kamera:'schwenk',t:'Oberbarmen. Neun Eimer stehen in der Halle, für neun Löcher im Dach. Mike hat ihnen Nummern gegeben wie Boxern.'},
  {wer:'mike',raum:'halle',punkt:'wirt',mit:['lakuee'],kamera:'halb',t:'Drei Monate Miete offen, sechstausend. Der Vermieter will verkaufen. Weißt du, wer dann hier reinkommt? Ein Büro. Mit Teppich. HAHAHA. Ha.'},
  {wer:'lakuee',raum:'halle',punkt:'a',kamera:'nah',t:'Es ist kein einziger Autoalarm angegangen. Mike hat gelacht, und draußen blieb es still. Jetzt mach ich mir Sorgen.'}]},
 {typ:'raum',raum:'halle',text:'Rein in die Halle. Nicht über Eimer sieben stolpern, der ist empfindlich'},
 {typ:'rede',wer:'mike',raum:'halle',punkt:'wirt',haltung:'boxen',text:'Sprich mit Mike',zeilen:D(`
lakuee: Wie viele hier zahlen eigentlich Beitrag?
mike: Vier. Von sechzig. Den anderen hab ich gesagt, das System ist kaputt. Schon seit acht Jahren.
lakuee: Mike.
mike: Der eine kommt, weil es zu Hause laut ist. Die andere, weil es zu Hause so leise ist. Was soll ich da kassieren?
mike: Samstag ist Kampfabend. Beton-Benno sucht einen Gegner. Sechstausend für den Sieger. Ich steig noch mal in den Ring. In meinem Alter. Halt mal die Pratzen.`)},
 {typ:'spiel',spiel:'boxen',titel:'Pratzentraining mit Mike',schwer:1},
 {typ:'szene',musik:'dunkel',bilder:[
  {wer:null,raum:'halle',kamera:'nah',effekt:'zeitlupe',t:'Eine Rechte wie aus dem Lehrbuch. Dann ein Geräusch, das in kein Lehrbuch gehört.'},
  {wer:'mike',raum:'halle',punkt:'wirt',mit:['lakuee'],kamera:'boden',haltung:'getroffen',effekt:'wackeln',t:'Alles gut. Ist nur die Schulter. Ich hab ja zwei. Wo ist die andere?'}]},
 {typ:'raus',text:'Bring Mike zum Auto. Er will unbedingt selber die Tür aufhalten'},
 {typ:'geh',ort:'klinik',art:'auto',mit:['mike'],musik:'auto',text:'Fahr Mike ins Krankenhaus am Arrenberg. Bodenwellen meiden',funk:D(`
mike: Schönes Wetter eigentlich.
lakuee: Mike, es schüttet, und dein Arm zeigt nach hinten.
mike: Ja. Aber für die Eimer ist es ein guter Tag.
mike: Als mein Trainer gestorben ist, war die Halle zwei Wochen zu. Da standen jeden Abend welche vor der Tür. Haben nichts gesagt. Standen nur da.
mike: Da hab ich halt aufgeschlossen.`)},
 {typ:'rede',wer:'sani',ort:'klinik',text:'Sprich mit der Sanitäterin vor der Notaufnahme',zeilen:D(`
sani: Ausgekugelt und angerissen. Sechs Wochen kein Sport. Wenn ich sage kein Sport, meine ich auch kein Schulterklopfen.
lakuee: Der Kampf ist übermorgen.
sani: Dann hoffe ich, dass sein Gegner gegen ein leeres Handtuch gewinnt. Er hat beim Einrenken gelacht. Auf dem Personalparkplatz geht seitdem nichts mehr.
lakuee: Dann muss wohl einer für ihn rein.
sani: Kennen Sie jemanden, der blöd genug ist?
lakuee: Ja. Den kenn ich schon mein ganzes Leben.`)},
 {typ:'schalter',ort:'oberbarmen',was:'Kampfplakate',n:5,r:130,musik:'stadt',welt:{wetter:'klar',zeit:'tag'},text:'Kleb Plakate in Oberbarmen. Ziege hat sie gemalt. Beton-Benno ist darauf ein trauriger Bagger'},
 {typ:'rede',wer:'kralle',ort:'altermarkt',musik:'spannung',text:'Am Alten Markt fährt eine Scheibe runter. Kralle',zeilen:D(`
kralle: Ich hab dein Plakat gesehen. Sehr künstlerisch. Kannst du boxen?
lakuee: Ich kann stehen bleiben. Das ist beim Boxen die Hälfte.
kralle: Siehst du, und genau da hätt ich eine Bitte. Dritte Runde. Du legst dich hin. Zehntausend, bar, noch in der Kabine.
kralle: Halle bezahlt, Dach geflickt, der Große kann in Ruhe heilen. Und du brauchst nichts weiter zu tun als müde zu sein.
lakuee: Komisch. Ihr bietet mir alle Geld dafür, dass ich umfalle.
kralle: Weil du als Einziger noch stehst, Junge. Das ist doch kein Leben.`)},
 {typ:'raum',raum:'halle',welt:{zeit:'nacht'},text:'Samstagabend. Die Halle dampft. Rein da'},
 {typ:'szene',musik:'kampf',bilder:[
  {wer:'kraehe',raum:'halle',punkt:'a',kamera:'boden',haltung:'jubeln',effekt:'blitz',t:'VOLK VON OBERBARMEN! In der blauen Ecke! Vom Ölberg! Gewogen und für zu leicht befunden! EL! LA! KÜÜÜEEE!'},
  {wer:null,raum:'halle',kamera:'schwenk',t:'Dreihundert Leute, neun Eimer. Erna sitzt in der ersten Reihe und hat das Heft auf den Knien.'},
  {wer:'erna',raum:'halle',punkt:'b',kamera:'nah',t:'Wenn der Betonmensch dem Jungen die Nase bricht, kommt er auf eine eigene Seite.'},
  {wer:'mike',raum:'halle',punkt:'wirt',mit:['lakuee'],kamera:'schulter',t:'Atmen. Hände hoch. Und guck ihm nicht auf die Fäuste, guck ihm auf die Brust. Da steht vorher, was er vorhat.'}]},
 {typ:'spiel',spiel:'boxen',titel:'Runde eins und zwei gegen Beton-Benno',schwer:2},
 {typ:'szene',musik:'spannung',bilder:[
  {wer:null,raum:'halle',kamera:'nah',effekt:'dunkel',t:'Pause. Blut im Mund, ein Auge halb zu. In der letzten Reihe tippt Kralle auf seine Uhr.'},
  {wer:'mike',raum:'halle',punkt:'wirt',mit:['lakuee'],kamera:'nah',t:'Ich hab ihn da hinten sitzen sehen. Ich weiß, was der anbietet, der hat mich vor zehn Jahren auch gefragt. Ich sag dir nicht, was du machen sollst.'}]},
 {typ:'wahl',wer:'mike',frage:'Es ist nur eine Halle, hörst du? Egal wie das ausgeht, du kommst danach zu mir in die Ecke. Runde drei.',optionen:[
  {t:'Mach mir das Auge auf, Mike. Ich bleib stehen.',zu:'stehen',setze:{mike_kampf:'sauber'}},
  {t:'(Du nickst in Kralles Richtung. Die Halle muss leben.)',zu:'fallen',setze:{mike_kampf:'dreckig'}}]},

 {id:'stehen',typ:'spiel',spiel:'boxen',titel:'Runde drei. Stehen bleiben',schwer:3,ok:'gewonnen',fehl:'verloren',musik:'kampf'},
 {id:'gewonnen',typ:'szene',zu:'dach',musik:'sieg',bilder:[
  {wer:null,raum:'halle',kamera:'boden',effekt:'zeitlupe',t:'Benno holt aus, und auf seiner Brust steht vorher, was er vorhat. Du bist nicht mehr da, wo er hinhaut. Dann bebt der Boden.'},
  {wer:'mike',raum:'halle',punkt:'wirt',mit:['lakuee'],kamera:'halb',haltung:'jubeln',effekt:'wackeln',t:'SECHSTAUSEND! Ehrliche! Der steht noch! HAHAHAHA! Hört ihr das? Die Autos! Ganz Oberbarmen! Alle Autos!'}]},
 {id:'verloren',typ:'szene',zu:'dach',musik:'szene',bilder:[
  {wer:null,raum:'halle',kamera:'boden',effekt:'zeitlupe',t:'Du gehst runter. Bei acht stehst du wieder. Dreimal. Beim vierten Mal hält der Ringrichter dich fest, und Benno auch.'},
  {wer:null,raum:'halle',kamera:'total',t:'Verloren. Und dreihundert Leute klatschen im Stehen. Dann nimmt Beton-Benno Eimer sieben, kippt das Wasser aus und wirft seine Siegprämie rein.'},
  {wer:'mike',raum:'halle',punkt:'wirt',mit:['lakuee'],kamera:'nah',haltung:'traurig',t:'Der Eimer ist einmal rumgegangen. Sechstausendvierhundert. Acht Jahre hab ich gesagt, das System ist kaputt. War es gar nicht.'}]},

 {id:'fallen',typ:'szene',geld:300,musik:'still',bilder:[
  {wer:null,raum:'halle',kamera:'boden',effekt:'zeitlupe',t:'Der Schlag streift dich kaum. Du fällst trotzdem. Es ist sehr leicht. Die Bretter riechen nach dreißig Jahren Arbeit.'},
  {wer:null,raum:'halle',kamera:'nah',t:'In der Kabine liegt eine Sporttasche. Sechstausend für den Vermieter, das Dach, ein paar Scheine für dich. Auf der Straße ist es ganz ruhig.'}]},
 {typ:'rede',wer:'mike',raum:'halle',punkt:'c',haltung:'sitzen',musik:'traurig',text:'Mike sitzt allein am Ring',zeilen:D(`
mike: Halle ist bezahlt, sagt der Vermieter. Bar. Komisch, oder?
lakuee: Da hatte wohl einer ein Herz.
mike: Ich hab dich hundertmal getroffen, Bruder. Ich weiß, wie du fällst. So nicht.
lakuee: Mike, die Halle.
mike: Ich weiß. Du hast das für mich gemacht, und dafür lieb ich dich. Aber da saßen sechzig Leute, denen ich beibringe, dass man wieder aufsteht.
mike: Komm. Gib mir den Mundschutz. Ich wasch den aus. Morgen reden wir nicht mehr drüber.`)},

 {id:'dach',typ:'chillen',wer:['mike','ziege','ayhmed'],raum:'halle',sek:45,musik:'chill',text:'Alle sind weg. Ihr sitzt auf dem Ringrand und hört den Eimern zu',zeilen:D(`
ziege: Eimer vier und Eimer neun haben denselben Ton. Eigentlich ist das hier ein Instrument.
ayhmed: Ich hab nachgefragt, wer die Halle kaufen wollte. Günni hat ein Schild gesehen. Ratet mal.
lakuee: TALWERK.
ayhmed: TALWERK! Und nicht nur die Halle! Die kaufen die ganze Straße! Unter der Straße läuft nämlich das dicke Kabel!
mike: Dann stehen wir denen also im Weg.
lakuee: Sieht so aus.
mike: Gut. Ich steh gern irgendwo.`)},
 {typ:'ende',t:'Montag um sechs schließt Mike auf, mit dem linken Arm. Es stehen schon welche vor der Tür. Sie sagen nichts. Sie stehen nur da, und das reicht.'}
]},

/* ───────────── Nebenquests ───────────── */
{id:'n01',haupt:false,ab:1,titel:'Oma geht online',geber:'seb',ort:'seb_bude',lohn:120,schritte:[
 {typ:'rede',wer:'seb',ort:'seb_bude',text:'Seb steht mit einem Rechnergehäuse auf der Straße',zeilen:D(`
seb: Erna hat mich gefragt, ob ich ihr so ein Internet reinstellen kann. Für Rommé.
lakuee: Dann gib ihr dein altes Tablet.
seb: Das hab ich gesagt. Sie hat gesagt: Junger Mann, wenn, dann richtig.
lakuee: Seb. Da ist eine Wasserkühlung drin.
seb: Sie hat Rosa ausgesucht. Hilf mir beim Zusammenbauen, wir brauchen höchstens zwei Minuten.`)},
 {typ:'raum',raum:'seb_bude',text:'Hoch zu Seb. Der Tisch ist frei, der Boden nicht'},
 {typ:'spiel',spiel:'pcbau',titel:'Ernas Rommé-Maschine in Rosa',schwer:1},
 {typ:'raus',text:'Drei Stunden später: Trag das gute Stück nach draußen'},
 {typ:'raum',raum:'bude',text:'Bring Erna ihren Rechner. Sie hat schon ein Spitzendeckchen bereitgelegt'},
 {typ:'wahl',wer:'erna',frage:'Der will einen Spielernamen von mir. Was nimmt man denn da so?',optionen:[
  {t:'Blümchen84. Unauffällig. Keiner rechnet mit dir.',zu:'blume'},
  {t:'Witwenmacherin. Die sollen gleich Bescheid wissen.',zu:'witwe'}]},
 {id:'blume',typ:'szene',zu:'fertig',musik:'chill',bilder:[
  {wer:'erna',raum:'bude',punkt:'tisch',mit:['seb','lakuee'],kamera:'nah',t:'Der Herr aus Kiel hat geschrieben: „Viel Glück, Omi.“ Jetzt hat er keine Punkte mehr. Und kein Haus. Spielt man da um Häuser?'},
  {wer:'seb',raum:'bude',punkt:'a',kamera:'nah',t:'Frau Erna, das ist nicht Rommé. Wie sind Sie in ein Strategiespiel gekommen?'}]},
 {id:'witwe',typ:'szene',musik:'chill',bilder:[
  {wer:null,raum:'bude',kamera:'nah',effekt:'wackeln',t:'„Witwenmacherin hat den Raum betreten.“ Vier Spieler verlassen den Raum.'},
  {wer:'erna',raum:'bude',punkt:'tisch',mit:['seb','lakuee'],kamera:'halb',haltung:'jubeln',t:'Feiglinge! Heinz ist auch immer aufgestanden, wenn ich gemischt hab!'}]},
 {id:'fertig',typ:'ende',t:'Um drei Uhr nachts leuchtet Ernas Fenster rosa. In der Rommé-Weltrangliste rückt jemand aus Wuppertal vor, sehr schnell und ohne jede Gnade.'}
]},

{id:'n02',haupt:false,ab:5.5,titel:'Echte zwei Minuten',geber:'seb',ort:'seb_bude',lohn:150,schritte:[
 {typ:'rede',wer:'seb',ort:'seb_bude',haltung:'rauchen',text:'Seb raucht vor der Tür und starrt auf eine Stoppuhr',zeilen:D(`
seb: Heute hat Krähe gesagt, meine zwei Minuten sind eine Naturkatastrophe mit Zeitstempel.
lakuee: Er hat nicht unrecht. Beim letzten Mal bin ich beim Warten älter geworden. Offiziell. Ich hatte Geburtstag.
seb: Darum beweisen wir es. Version null Komma neun sieben. Schnellere Düsen, und Erna darf nicht dran. Eine heiße Pizza vom Kiosk bis hoch zum Toelleturm. In zwei echten Minuten. Einmal im Leben.
lakuee: Und wer steht am Toelleturm und nimmt die Zeit?
seb: Mike. Der hat versprochen, bis dahin nicht zu lachen.`)},
 {typ:'spiel',spiel:'loeten',titel:'Neue Düsen für null Komma neun sieben',schwer:2},
 {typ:'szene',wenn:{anzug_herz:'talwerk'},bilder:[
  {wer:'seb',ort:'seb_bude',mit:['lakuee'],kamera:'nah',t:'Der Chip aus dem grauen Kasten funkt alle zehn Sekunden „Hallo Zentrale“ nach Hause. Ich hab ihm beigebracht, dass er krankgeschrieben ist.'}]},
 {typ:'szene',wenn:{anzug_herz:'kraehe'},bilder:[
  {wer:'seb',ort:'seb_bude',mit:['lakuee'],kamera:'nah',t:'Guck, beim Einschalten steht immer noch „Kräe“ auf der Anzeige. Ich hätte das wegmachen können. Ich hab es eingerahmt.'}]},
 {typ:'geh',ort:'kiosk',art:'fuss',text:'Hol die Pizza am Kiosk. Die Uhr läuft erst, wenn sie in deinen Händen dampft',funk:D(`
seb: Welche Sorte hast du bestellt?
lakuee: Thunfisch.
seb: Thunfisch? Bei der Geschwindigkeit? Bruder, dann schwimmt der wieder.`)},
 {typ:'rennen',punkte:['kiosk','barmer_anlagen','toelleturm'],sek:120,art:'flug',musik:'flug',text:'JETZT! Q, Anzug an, zwei Minuten bis zum Toelleturm. Pizza waagerecht halten'},
 {typ:'szene',musik:'sieg',bilder:[
  {wer:'mike',ort:'toelleturm',mit:['lakuee'],kamera:'boden',effekt:'zeitlupe',t:'Eins neunundfünfzig! Der Käse zieht noch Fäden! Ich darf jetzt, oder? Darf ich? HAHAHAHA!'},
  {wer:null,ort:'toelleturm',kamera:'drohne',effekt:'wackeln',t:'Einhundertdreißig Meter tiefer, im ganzen Tal, melden sich nacheinander die Autoalarme.'},
  {wer:'seb',ort:'toelleturm',mit:['mike','lakuee'],kamera:'nah',t:'Zwei Minuten. Echte. Ich bin gar kein Lügner. Ich war nur immer meiner Zeit voraus.'}]},
 {typ:'chillen',wer:['seb','mike'],ort:'toelleturm',sek:35,musik:'chill',text:'Eine Pizza, drei Leute, ein Feierabend. Der Rauch zieht Richtung Remscheid',zeilen:D(`
mike: Ich rauch nicht mit, aber ich sitz gern im Wind.
seb: Weißt du, warum ich immer zwei Minuten sag? Wenn ich sag, es dauert die ganze Nacht, dann gehen alle heim.
lakuee: Und so bleiben wir die ganze Nacht.
seb: Hat noch jedes Mal geklappt.`)},
 {typ:'ende',t:'Seb schreibt „2:00“ auf den Pizzakarton und hängt ihn sich übers Bett. Der Thunfisch gilt als vermisst.'}
]},

{id:'n03',haupt:false,ab:2,titel:'Nur kurz Schrauben',geber:'lakruemeli',ort:'markt',lohn:120,schritte:[
 {typ:'rede',wer:'lakruemeli',ort:'markt',text:'Lakrümeli steht vor dem Supermarkt. Mit zwei Einkaufswagen',zeilen:D(`
lakruemeli: Ich brauch nur kurz Schrauben.
lakuee: Dafür hast du zwei Wagen.
lakruemeli: Einer ist für dich. Ich hab eine Liste. Vier Schrauben, Isolierband, Hafermilch. Drei Sachen. Rein, raus. Was soll passieren?
lakuee: Beim letzten Mal war es danach Herbst.`)},
 {typ:'raum',raum:'markt',text:'Rein. Drei Sachen. Guck nicht in die Angebote'},
 {typ:'spiel',spiel:'einkaufen',titel:'Drei Sachen. Wirklich nur drei',schwer:2},
 {typ:'szene',bilder:[
  {wer:'lakuee',raum:'markt',punkt:'a',kamera:'total',t:'Krümel? Er war hinter mir. Er ist nicht mehr hinter mir. Hier steht nur noch sein Wagen, und der ist voll.'},
  {wer:null,raum:'markt',kamera:'schwenk',t:'„Der kleine Lakrümeli möchte an der Information abgeholt werden. Er sagt, er ist erwachsen und nicht verloren, sondern beim Werkzeug.“'},
  {wer:'lakruemeli',raum:'markt',punkt:'wirt',mit:['lakuee'],kamera:'nah',haltung:'tragen',t:'Bruder, guck! Letztes Stück! Fünfzig Prozent! Ein Waffeleisen, das auch Laptops kühlt! Oder umgekehrt, die Packung ist auf Finnisch!'}]},
 {typ:'wahl',wer:'lakruemeli',frage:'Es ist das letzte. Es ruft mich. Sag was Vernünftiges, aber sag es schnell.',optionen:[
  {t:'Mitnehmen. Wenn Seb das umbaut, haben wir Waffeln mit 60 Bildern pro Sekunde.',zu:'waffel',geld:-15},
  {t:'Stell es zurück. Du besitzt sieben Waffeleisen und keine einzige Waffel.',zu:'vernunft'}]},
 {id:'waffel',typ:'spiel',zu:'kasse',spiel:'kochen',titel:'Probewaffel in Gang sieben, die Filialleitung schaut weg',schwer:1},
 {id:'vernunft',typ:'spiel',spiel:'chillen',titel:'Lakrümeli atmet das Angebot weg',schwer:1},
 {id:'kasse',typ:'rede',wer:'lakruemeli',raum:'markt',punkt:'b',text:'Triff Lakrümeli an der Kasse',zeilen:D(`
lakruemeli: Einundvierzig Artikel. Aber alle nötig.
lakuee: Eine Taucherbrille?
lakruemeli: Zum Zwiebelschneiden unterm Auto.
lakuee: Warum schneidest du unterm Auto Zwiebeln?
lakruemeli: Mach ich ja nicht. Aber jetzt könnte ich.
lakuee: Krümel, wo sind die Schrauben?
lakruemeli: Welche Schrauben?`)},
 {typ:'ende',t:'Vier Stunden, einundvierzig Artikel, null Schrauben. Lakrümeli sagt, morgen geht er noch mal hin. Nur kurz.'}
]},

{id:'n04',haupt:false,ab:7,titel:'Wo die Zehner wohnt',geber:'lakruemeli',ort:'werkstatt',lohn:180,schritte:[
 {typ:'szene',musik:'spannung',bilder:[
  {wer:null,raum:'werkstatt',kamera:'schwenk',t:'An Lakrümelis Wand hängt ein Stadtplan. Rote Fäden, Fotos, Kassenzettel. In der Mitte steht: „ZEHNER. WOHIN?“'},
  {wer:'lakruemeli',raum:'werkstatt',punkt:'wirt',mit:['lakuee'],kamera:'nah',haltung:'reden',t:'Zweiunddreißig Nüsse in vierzehn Jahren. Das ist kein Zufall, das ist ein Muster. Und das Muster zeigt auf unsere Freunde.'}]},
 {typ:'sammeln',ort:'vohwinkel',was:'verdächtige Zehnernüsse',n:5,r:120,musik:'stadt',text:'Erste Spur: Such die Gullydeckel und Bordsteine rund um die Werkstatt ab'},
 {typ:'rede',wer:'kraehe',ort:'kraehe_keller',text:'Verhör in Barmen: Lord Super Krähe',zeilen:D(`
lakuee: Krähe, was steckt da vorne auf deinem Zepter?
kraehe: Das ist ein Kronjuwel. Sechskant. Sehr selten.
lakuee: Das ist eine Zehnernuss auf einem Besenstiel.
kraehe: Der Lord hat sie auf seinem Sofa gefunden! Nach einem Besuch von Lakrümeli! Der Lord nannte es eine Opfergabe!`)},
 {typ:'rede',wer:'ziege',ort:'garten',text:'Verhör in Cronenberg: Ziege',zeilen:D(`
ziege: Die kleinen Metallringe? Die hängen bei mir im Kirschbaum. Elf Stück.
lakuee: Als Vogelschreck?
ziege: Als Windspiel. Wenn es windet, klingt es nach Lakrümeli.
lakuee: Der sucht die seit Jahren.
ziege: Er verliert sie jedes Mal hier, Bruder. Beim Schlafen in der Hängematte. Ich dachte, er weiß das.`)},
 {typ:'raum',raum:'werkstatt',text:'Mit siebzehn Zehnern zurück zu Lakrümeli'},
 {typ:'rede',wer:'lakruemeli',raum:'werkstatt',punkt:'wirt',haltung:'schrauben',text:'Lös den Fall auf',zeilen:D(`
lakuee: Es gibt kein Muster, Krümel. Die Dinger liegen überall da, wo du dich wohlgefühlt hast. Dir fallen sie aus der Tasche, wenn du einschläfst.
lakruemeli: Also ist die ganze Karte da drüben.
lakuee: Eine Karte von Leuten, bei denen du auf dem Sofa eingepennt bist.
lakruemeli: Das sind aber viele Fäden.
lakuee: Ja. Schön, oder?
lakruemeli: Nimm die Karte nicht ab. Gib mir mal die Zehner. Nein, lass sie liegen. Lass sie genau da liegen.`)},
 {typ:'ende',t:'Siebzehn Zehnernüsse in einem Marmeladenglas. Am nächsten Morgen sind es sechzehn. Bei Ziege in der Hängematte klimpert was.'}
]},

{id:'n05',haupt:false,ab:4,titel:'Konzert für Renate',geber:'ziege',ort:'garten',lohn:120,schritte:[
 {typ:'rede',wer:'ziege',ort:'garten',haltung:'sitzen',text:'Ziege sitzt vor der Laube und flüstert',zeilen:D(`
ziege: Leise. Renate hat seit drei Tagen schlechte Laune.
lakuee: Woran siehst du das?
ziege: Helga guckt nach oben. Der Doktor guckt zu mir. Renate guckt zur Wand.
lakuee: Vielleicht hat sie Durst.
ziege: Oder Sehnsucht. Sie hat bei Herrn Wuttke jeden Abend Gedichte gehört. Ich hab ihr heute die Bedienungsanleitung vom Rasenmäher vorgelesen. Sie hat ein Blatt abgeworfen.`)},
 {typ:'raum',raum:'garten',text:'Schuhe aus, rein in die Laube'},
 {typ:'spiel',spiel:'giessen',titel:'Ein Schluck für alle drei, der Reihe nach',schwer:1},
 {typ:'wahl',wer:'ziege',frage:'Durst war es nicht. Sie braucht Kultur, Bruder. Was spielen wir ihr?',optionen:[
  {t:'Bass. Tief und warm. Sie soll es in der Erde spüren.',zu:'bass'},
  {t:'Wir holen Wuttke mit dem Gedichtband rüber.',zu:'gedicht'}]},
 {id:'bass',typ:'spiel',zu:'abend',spiel:'mischpult',titel:'Tieftöner für Topfpflanzen',schwer:1},
 {id:'gedicht',typ:'rede',wer:'passant',raum:'garten',punkt:'a',text:'Bitte Herrn Wuttke um eine Zugabe',zeilen:D(`
passant: Ich betrete diese Laube rein dienstlich. Zur Kontrolle der Fensterabstände.
lakuee: Sie haben den Gedichtband dabei.
passant: Der war in der Jacke. Hm. Sie lässt ja wirklich den Kopf hängen. Kommen Sie, Renate. Das mit dem Herbst mögen Sie doch.
ziege: Er macht sogar die Stimmen nach. Bei einem Gedicht. Das hab ich noch nie gehört.`)},
 {id:'abend',typ:'chillen',wer:['ziege','kraehe'],raum:'garten',sek:40,musik:'chill',text:'Feierabend unterm Blätterdach. Krähe ist extra bei Tageslicht losgefahren',zeilen:D(`
kraehe: Der Lord sitzt zwischen Pflanzen und fühlt sich beobachtet.
ziege: Das ist der Doktor. Erzähl ihm was.
kraehe: Ich red doch nicht mit einem. Hm. Also, Doktor. Es ist nämlich so. Wenn der Rechner aus ist, dann ist es bei mir sehr ruhig.
ziege: Siehst du. Er hat sich geneigt.
lakuee: Ziege, das ist der Ventilator.
ziege: Auch ein Ventilator muss erst mal wissen, wann er weht.`)},
 {typ:'ende',t:'Am Morgen steht Renate kerzengerade. Krähe hat vergessen, nach Hause zu gehen, und schläft unter Helga. Seine Pappkrone hängt am Doktor.'}
]},

{id:'n06',haupt:false,ab:8,titel:'Eine Stunde nichts',geber:'ziege',ort:'talsperre',lohn:150,schritte:[
 {typ:'rede',wer:'ziege',ort:'talsperre',haltung:'sitzen',text:'Ziege sitzt am Ufer der Talsperre und schaut aufs Wasser',zeilen:D(`
ziege: Wette, Bruder. Du schaffst keine Stunde, in der du nichts machst.
lakuee: Nichts machen kann jeder.
ziege: Du tippst gerade mit dem Fuß.
lakuee: Das ist Musik.
ziege: Da ist keine Musik. Wenn du gewinnst, mäh ich dir ein Jahr den Rasen.
lakuee: Ich hab keinen Rasen.
ziege: Siehst du. Du verhandelst schon wieder. Setz dich.`)},
 {typ:'spiel',spiel:'chillen',titel:'Nichts. Einfach nichts',schwer:2},
 {typ:'szene',musik:'chill',bilder:[
  {wer:null,ort:'talsperre',kamera:'total',t:'Minute sieben. Das Telefon. Seb: „Bruder, brennt Lötzinn eigentlich?“ Aufgelegt. Es wird sich schon zeigen.'},
  {wer:null,ort:'talsperre',kamera:'nah',t:'Minute einundzwanzig. Ayhmed, sehr schnell: „Falls dich einer fragt, das Klavier war schon vorher im Fluss!“'},
  {wer:null,ort:'talsperre',kamera:'boden',t:'Minute vierzig. Lakrümeli schickt ein Foto von einem Gartenzwerg mit USB-Anschluss. Kein Text. Nur der Zwerg.'}]},
 {typ:'wahl',wer:'ziege',frage:'Jetzt klingelt Erna. Du guckst schon hin. Was macht dein Finger?',optionen:[
  {t:'Rangehen. Bei Erna geh ich immer ran, Wette hin oder her.',zu:'erna'},
  {t:'Einmal, nur einmal, klingeln lassen. Es sind noch achtzehn Minuten.',zu:'still'}]},
 {id:'erna',typ:'szene',zu:'reden',bilder:[
  {wer:'erna',ort:'talsperre',kamera:'nah',t:'Ich wollte gar nichts, Junge. Ich hab nur gerade zwei Tassen hingestellt statt einer und dachte, dann ruf ich mal an.'},
  {wer:'ziege',ort:'talsperre',mit:['lakuee'],kamera:'schulter',t:'Verloren. Aber schön verloren. Das zählt bei mir als Unentschieden.'}]},
 {id:'still',typ:'warte',sek:12,musik:'still',text:'Es klingelt aus. Danach hört man das Wasser. Nichts tun. Auch nicht mit dem Fuß'},
 {id:'reden',typ:'chillen',wer:['ziege'],ort:'talsperre',sek:45,musik:'chill',text:'Die Stunde ist um. Keiner steht auf',zeilen:D(`
ziege: Wovor rennst du eigentlich immer weg?
lakuee: Ich renn nicht weg. Ich renn zu allen hin.
ziege: Ja. Und wer rennt zu dir?
lakuee: Wenn ich stehen bleibe, fällt irgendwo was um. Der Strom, Mikes Dach, Ayhmeds Wagen.
ziege: Bäume stehen auch nur rum. Und trotzdem gehen alle zu denen, wenn es regnet.
lakuee: War das jetzt tief, oder bist du breit?
ziege: Das schließt sich nicht aus, Bruder.`)},
 {typ:'ende',t:'Zu Hause findest du sechs verpasste Anrufe. Und einen Zettel von Erna an der Tür: „War nichts. Suppe steht warm.“'}
]}

];
