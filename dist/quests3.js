// CHRONIKEN VON WUPPERTAL – Hauptquests 21–30 und Nebenquests n13–n18. Quest-Sprache: siehe BAUPLAN.md
// Eigene Flags neben den gemeinsamen: kralle_deal, golf_cabrio, waerter_dabei, erna_tot (alle bool)
export default [
// ───────────────────────────── AKT 4 ─────────────────────────────
{id:'q21',nr:21,titel:'Schrottplatzkrieg',haupt:true,geber:'ayhmed',ort:'abschlepp',lohn:900,schritte:[
{typ:'szene',welt:{zeit:'nacht',wetter:'klar'},musik:'spannung',bilder:[
 {wer:null,t:'Langerfeld, 3:40 Uhr. Ayhmeds Abschlepphof. Normalerweise stehen hier vierzig Autos. Heute steht hier Ayhmed.',ort:'abschlepp',kamera:'drohne'},
 {wer:'ayhmed',t:'Weg. Alle. Ilse auch. ILSE! Bruder, verstehst du, was hier passiert ist? Jemand hat den Abschlepper abgeschleppt!',ort:'abschlepp',mit:['lakuee','mike'],haltung:'reden',kamera:'nah'},
 {wer:'mike',t:'Ich lach nicht. Ich sag nur, dass ich morgen lache.',ort:'abschlepp',kamera:'halb'}]},
{typ:'rede',wer:'ayhmed',ort:'abschlepp',haltung:'reden',text:'Rede mit Ayhmed',zeilen:[
 {wer:'ayhmed',t:'Mein Cousin sein Nachbar fährt Nachtbus. Der sagt, seit Mitternacht rollen Tieflader durch Langerfeld. Beladen mit Autos von Leuten, die bei TALWERK in der Kreide stehen.'},
 {wer:'lakuee',t:'Kralle.'},
 {wer:'ayhmed',t:'Kralle. Um sechs läuft auf dem Schrottplatz die Presse an. Dann sind das keine Autos mehr, dann sind das Würfel. Da, guck! Da kommt der letzte!'},
 {wer:'lakuee',t:'Moment. Was steht da oben auf der Ladefläche?'},
 {wer:'mike',t:'Das ist Ernas Rollator.'},
 {wer:'lakuee',t:'Okay. Dann ist jetzt Krieg.'}]},
{typ:'folge',wer:'schlaeger',von:'langerfeld',nach:'schrottplatz',fahrzeug:true,text:'Bleib am letzten Tieflader dran. Der Rollator klappert, du kannst ihn gar nicht verlieren.'},
{typ:'szene',wenn:{golf_name:'Gudrun'},bilder:[
 {wer:'lakuee',t:'Dritte Reihe, direkt vor der Presse. Das ist Gudrun. Die haben Gudrun.',ort:'schrottplatz',mit:['mike','ayhmed'],kamera:'schulter'},
 {wer:'lakruemeli',t:'Ich hör dich am Telefon atmen. Sag mir nicht, dass es Gudrun ist. Ich hab der erst neue Wischerblätter gekauft. Zwei zum Preis von einem!',raum:'werkstatt',haltung:'sitzen',kamera:'nah'}]},
{typ:'szene',wenn:{golf_name:'Blitz'},bilder:[
 {wer:'lakuee',t:'Dritte Reihe, direkt vor der Presse. Der Blitz. Die wollen den Blitz einschlagen.',ort:'schrottplatz',mit:['mike','ayhmed'],kamera:'schulter'},
 {wer:'lakruemeli',t:'Mach jetzt keinen Wortwitz. Nicht bei dem Auto. Ich darf nicht heben, nicht lachen und nicht niesen. Aber Schuhe anziehen hat mir keiner verboten!',raum:'werkstatt',haltung:'sitzen',kamera:'nah'}]},
{typ:'wahl',wer:'torben',frage:'Torben, seit Samstag verschollen, keucht aus dem Dunkeln: „Jungs! Mein Akku war leer! Das Hintertor ist offen, keine Sau da, hab ich extra für euch ausgekundschaftet. Oder wollt ihr etwa vorne klingeln?“',optionen:[
 {t:'Torbens Tipp nehmen: hintenrum',zu:'hinten1'},
 {t:'Vorne klingeln. Wir haben nichts zu verstecken.',zu:'vorne1'}]},
{id:'hinten1',typ:'spiel',spiel:'schloss',titel:'Das offene Hintertor ist ziemlich zu',schwer:2},
{typ:'szene',bilder:[
 {wer:null,t:'Das Tor geht auf. Alle Flutlichter auch.',ort:'schrottplatz',kamera:'total',effekt:'blitz'},
 {wer:'schlaeger',t:'Da seid ihr ja. Wir haben extra Kaffee gekocht. Halb vier, hintenrum, hat es geheißen.',ort:'schrottplatz',haltung:'reden',kamera:'halb'},
 {wer:'torben',t:'Hä? Komisch. Eben war hier noch keiner. Echt nicht, Leute. Ich schwör.',ort:'schrottplatz',kamera:'nah'},
 {wer:'mike',t:'Hat es geheißen. Von wem denn?',ort:'schrottplatz',haltung:'boxen',kamera:'nah'}]},
{typ:'kampf',ort:'schrottplatz',gegner:[{art:'schlaeger',n:5,name:'Kaffeerunde'}],mit:['mike','ayhmed'],text:'Der Hinterhalt ist aufgeflogen. Leider ihr auch.',musik:'kampf',zu:'halten'},
{id:'vorne1',typ:'szene',bilder:[
 {wer:null,t:'Mike klingelt. Einmal, kurz. Wie bei Leuten, bei denen man zum Kuchen eingeladen ist.',ort:'schrottplatz',mit:['mike','lakuee','ayhmed'],kamera:'schulter'},
 {wer:'mike',t:'Guten Morgen. Wir kommen wegen dem Rollator.',ort:'schrottplatz',haltung:'reden',kamera:'nah'},
 {wer:'schlaeger',t:'Chef? Hier steht ein Schrank und will einen Rollator.',ort:'schrottplatz',kamera:'halb'}]},
{typ:'schalter',ort:'schrottplatz',was:'Baggerschlüssel abziehen',n:3,r:55,sek:80,musik:'spannung',text:'Während die noch über den Rollator beraten: Zieh die Schlüssel aus den Baggern.'},
{id:'halten',typ:'halte',ort:'schrottplatz',sek:75,r:40,wellen:[{art:'schlaeger',n:3},{art:'schlaeger',n:4},{art:'schlaeger',n:3,name:'Kralles Beste'}],text:'Ayhmed hängt Autos an wie andere Leute Wäsche auf. Halt ihm den Rücken frei.'},
{typ:'szene',musik:'szene',bilder:[
 {wer:null,t:'5:58 Uhr. Die Presse läuft zu früh an. Das Förderband ruckt. Vorne drauf: der Golf.',ort:'schrottplatz',kamera:'total',effekt:'wackeln'},
 {wer:'lakruemeli',t:'RUNTER VON MEINEM AUTO!',ort:'schrottplatz',haltung:'boxen',kamera:'nah'},
 {wer:null,t:'Lakrümeli. Im Schlafanzug, eine Hand auf den Rippen, in der anderen eine Brötchentüte. Zwölf Stück. Es gab zwei gratis.',ort:'schrottplatz',kamera:'total'}]},
{typ:'spiel',spiel:'sicherung',titel:'Die Presse abwürgen, bevor der Golf ein Würfel ist',schwer:2,ok:'heil',fehl:'platt'},
{id:'platt',typ:'szene',setze:{golf_cabrio:true},bilder:[
 {wer:null,t:'Die Presse hält an. Ungefähr eine Sekunde zu spät. Der Golf ist jetzt dreißig Zentimeter flacher und hat obenrum sehr viel Luft.',ort:'schrottplatz',kamera:'halb',effekt:'wackeln'},
 {wer:'lakruemeli',t:'Er lebt. Er ist bloß … Cabrio. Weißt du, was Cabrios kosten? Bruder, das ist eine Wertsteigerung.',ort:'schrottplatz',haltung:'traurig',kamera:'nah'}],zu:'greifer'},
{id:'heil',typ:'szene',setze:{golf_cabrio:false},bilder:[
 {wer:null,t:'Stille. Zwischen Stahlplatte und Golfdach passt noch genau eine Brötchentüte. Lakrümeli hat das nachgemessen.',ort:'schrottplatz',kamera:'nah'},
 {wer:'lakruemeli',t:'Kein Kratzer. Kein neuer Kratzer. Ich kenn die alten alle mit Vornamen.',ort:'schrottplatz',haltung:'jubeln',kamera:'halb'}]},
{id:'greifer',typ:'szene',bilder:[
 {wer:null,t:'Kralle will zum Ausgang. Kralle kommt nicht zum Ausgang. Kralle geht plötzlich senkrecht nach oben, an seinem eigenen Mantel.',ort:'schrottplatz',kamera:'total',effekt:'zeitlupe'},
 {wer:'kraehe',t:'ZWANZIG JAHRE Greifautomat auf der Kirmes! Zwanzig Jahre kein einziges Plüschtier! Und heute? HEUTE HOLT DER LORD DEN HAUPTGEWINN!',ort:'schrottplatz',haltung:'jubeln',kamera:'nah'},
 {wer:'kralle',t:'Lasst mich runter! Ich hab selber nichts! Die Stahl hat mir seit März keinen Cent gezahlt! Die Liste mit den Autos ist von ihr!',ort:'schrottplatz',haltung:'getroffen',kamera:'nah'},
 {wer:'kralle',t:'Und dass ihr kommt, wusste ich auch von ihr. Bei euch sitzt einer am Tisch, der redet. Nur so als Tipp aus der Höhe.',ort:'schrottplatz',kamera:'boden'}]},
{typ:'wahl',wer:'kraehe',frage:'Krähe lehnt sich aus der Krankabine: „Der Pöbel zappelt. Was befiehlt mein General?“',optionen:[
 {t:'Runterlassen. Er schuldet uns jetzt was.',zu:'deal1',setze:{kralle_deal:true}},
 {t:'Hängen lassen. Die Polizei hat Leitern.',zu:'haengen1',setze:{kralle_deal:false}}]},
{id:'deal1',typ:'rede',wer:'kralle',ort:'schrottplatz',haltung:'traurig',text:'Hör dir an, was Kralle anzubieten hat',zeilen:[
 {wer:'kralle',t:'Hier. Frachtliste. Schweres Zeug, jede Woche, immer nachts, immer rauf nach Ronsdorf an die Talsperre. Keiner von meinen Leuten durfte je mit rein.'},
 {wer:'lakuee',t:'Und dein Schuldenbuch.'},
 {wer:'kralle',t:'Das ist mein Lebenswerk!'},
 {wer:'mike',t:'Krähe? Noch mal hoch.'},
 {wer:'kralle',t:'Da! Nehmt es! Streicht durch, wen ihr wollt. Und wenn ihr die Stahl mal so richtig ärgern geht … ich hab noch einen Tieflader. Ruft an.'}],zu:'heim'},
{id:'haengen1',typ:'szene',geld:400,bilder:[
 {wer:'ayhmed',t:'Vierzig Fahrzeuge, Nachtzuschlag, Feiertagszuschlag, emotionaler Zuschlag. Ich nehm mir das aus seiner Kasse. Quittung klemmt am Schuh.',ort:'schrottplatz',kamera:'halb'},
 {wer:null,t:'In der Kasse liegt auch eine Frachtliste. Immer nachts, immer dasselbe Ziel: die Ronsdorfer Talsperre. Dann hört ihr die Sirenen.',ort:'schrottplatz',kamera:'nah'}]},
{typ:'flucht',sterne:2,text:'Vierzig gestohlene Autos und ihr mittendrin. Das erklärt sich morgen besser als jetzt. Weg hier!'},
{id:'heim',typ:'geh',ort:'bude',art:'auto',text:'Bring Oma Erna ihren Rollator zurück',mit:['ayhmed'],funk:[
 {wer:'ayhmed',t:'Zwölf Leute hab ich angerufen. Zwölf Leute kommen gleich ihr Auto holen. Eine hat geweint, wegen einem Corsa! Und weißt du was? Ich auch.'},
 {wer:'lakuee',t:'Ayhmed. Wer wusste, dass wir da hingehen?'},
 {wer:'ayhmed',t:'Nur wir. … Bruder, sag so was nicht. Nur wir.'}]},
{typ:'szene',welt:{zeit:'tag'},musik:'chill',bilder:[
 {wer:'erna',t:'Da ist eine Delle drin.',ort:'bude',mit:['lakuee','ayhmed'],kamera:'nah'},
 {wer:'lakuee',t:'Das war Kralle, Erna. Den haben wir gerade –',ort:'bude',kamera:'halb'},
 {wer:'erna',t:'Nein, die ist von 2014, da bin ich dem Schützenkönig über den Fuß gefahren. Wollte nur gucken, ob es meiner ist. Kommt rein. Ihr blutet mir die Treppe voll.',ort:'bude',kamera:'nah'}]},
{typ:'ende',t:'Vierzig Autos sind wieder da, wo sie hingehören. Und ein Rollator.'}]},

{id:'q22',nr:22,titel:'Nebel über Ronsdorf',haupt:true,geber:'ziege',ort:'garten',lohn:900,schritte:[
{typ:'raum',raum:'garten',text:'Ziege wartet in der Laube. Er hat gesagt, er wartet schon seit Dienstag.'},
{typ:'szene',welt:{zeit:'abend',wetter:'nebel'},musik:'dunkel',bilder:[
 {wer:'ziege',t:'Der Nebel kommt heute um sieben. Ich hab die Tomaten gefragt.',raum:'garten',mit:['lakuee','seb','kraehe','torben'],haltung:'rauchen',kamera:'nah'},
 {wer:'seb',t:'Ich hab die Wetter-App gefragt. Die sagt sternenklar, null Prozent Niederschlag.',raum:'garten',haltung:'reden',kamera:'halb'},
 {wer:null,t:'19:00 Uhr. Man sieht von der Laube aus den Gartenzaun nicht mehr. Seb deinstalliert die Wetter-App.',raum:'garten',kamera:'total'},
 {wer:'ziege',t:'Im Nebel sieht der Wachschutz nichts. Aber er hört. Also gehen wir heute so, wie Pilze wachsen.',raum:'garten',kamera:'nah'}]},
{typ:'raus',text:'Raus in die Suppe'},
{typ:'geh',ort:'talsperre',art:'auto',mit:['ziege','seb'],text:'Fahr mit den Jungs zur Ronsdorfer Talsperre',funk:[
 {wer:'kraehe',t:'Hier spricht der Lord aus dem zweiten Fahrzeug. Torben hat Schnittchen gemacht. Mit Gürkchen. Ich traue niemandem, der morgens schon Gürkchen fächert.'},
 {wer:'torben',t:'Ich will halt was beitragen! Seb, soll ich dein Funkgerät nehmen? Du hast doch die Hände voll.'},
 {wer:'seb',t:'Klar. Danke, Mann. Endlich denkt mal einer mit.'}]},
{typ:'szene',bilder:[
 {wer:null,t:'Ziege knotet allen dieselbe Wäscheleine um den Bauch. Ganz hinten hängt der Lord, an der Leine wie ein königlicher Dackel.',ort:'talsperre',mit:['ziege','seb','kraehe','torben','lakuee'],kamera:'total'},
 {wer:'kraehe',t:'Wenn das jemand filmt, rollt ein Kopf.',ort:'talsperre',kamera:'nah'},
 {wer:'ziege',t:'Einmal ziehen heißt stopp. Zweimal heißt weiter. Dreimal heißt, ich hab euch lieb. Im Wald liegen weiße Steine, denen gehen wir nach.',ort:'talsperre',kamera:'nah'},
 {wer:'lakuee',t:'Wer legt im Sommer weiße Steine in den Wald?',ort:'talsperre',kamera:'halb'},
 {wer:'ziege',t:'Ich. Für heute.',ort:'talsperre',kamera:'nah'}]},
{typ:'sammeln',ort:'talsperre',was:'Weiße Steine',n:6,r:90,text:'Folge Zieges weißen Steinen durch den Nebel'},
{typ:'szene',musik:'spannung',bilder:[
 {wer:null,t:'Die Leine wird leicht. Du ziehst. Am anderen Ende ist nichts mehr.',ort:'talsperre',kamera:'boden',effekt:'dunkel'},
 {wer:'lakuee',t:'Seb? Krähe?',ort:'talsperre',kamera:'total'},
 {wer:null,t:'Aus dem Nebel kommen Schritte. Vier Mann, ohne Lampen. Sie suchen nicht. Sie kommen genau hierher.',ort:'talsperre',kamera:'schwenk'}]},
{typ:'kampf',ort:'talsperre',gegner:[{art:'schlaeger',n:4,name:'Lauscher'}],mit:['ziege'],text:'Sie wussten, wo ihr steht. Leg sie schlafen, bevor sie es weitersagen.',musik:'kampf'},
{typ:'rede',wer:'ziege',ort:'talsperre',haltung:'sitzen',musik:'traurig',text:'Setz dich kurz zu Ziege',zeilen:[
 {wer:'lakuee',t:'Du bist der Einzige, der jetzt ruhig bleibt.'},
 {wer:'ziege',t:'Bin ich nicht. Mir geht der Arsch auf Grundeis. Ich bin nur leise dabei.'},
 {wer:'lakuee',t:'Ich dachte immer, du bist einfach entspannt.'},
 {wer:'ziege',t:'Alle denken das. Ich hab halt gemerkt: Wenn einer in der Runde langsam atmet, atmen die anderen irgendwann mit. Also mach ich das. Seit Jahren. Ist auch Arbeit.'},
 {wer:'lakuee',t:'Und wer atmet für dich langsam?'},
 {wer:'ziege',t:'… Das hat mich noch keiner gefragt. Bleib mal einfach zwei Minuten hier sitzen. Das reicht schon.'}]},
{typ:'folge',wer:'passant',von:'talsperre',nach:'ronsdorf',text:'Ein alter Mann mit Taschenlampe kommt vom Pumpenhaus. Folge ihm, ohne dass er dich hört.'},
{typ:'szene',bilder:[
 {wer:null,t:'Der alte Mann bleibt stehen. Er dreht sich nicht um.',ort:'ronsdorf',mit:['ziege'],kamera:'total'},
 {wer:'passant',t:'Ihr könnt rauskommen. Einer von euch riecht nach Tomaten.',ort:'ronsdorf',kamera:'nah'},
 {wer:'passant',t:'Wieden, Stauwärter, einunddreißig Jahre. Den Computern hab ich nie getraut. Darum schreib ich jede Schaltung, die TALWERK hier oben macht, mit der Hand auf. Jede.',ort:'ronsdorf',haltung:'reden',kamera:'halb'},
 {wer:null,t:'Er zieht ein Buch aus der Jacke. Speckig, dick wie ein Brot. Jeder Stromausfall der letzten zwei Jahre steht darin. Mit Uhrzeit. Und mit dem Wort „Anweisung“.',ort:'ronsdorf',kamera:'nah'}]},
{typ:'wahl',wer:'passant',frage:'Herr Wieden hält das Buch fest: „Wenn das morgen fehlt, wissen die, dass ich es war. Ich hab noch vier Monate bis zur Rente. Was machen wir jetzt, junger Mann?“',optionen:[
 {t:'Sie kommen mit. Buch und Mann, beides.',zu:'mit1',setze:{waerter_dabei:true}},
 {t:'Wir schreiben ab. Sie wissen von nichts.',zu:'ab1',setze:{waerter_dabei:false}}]},
{id:'mit1',typ:'szene',bilder:[
 {wer:'passant',t:'Einunddreißig Jahre hab ich aufgepasst, dass oben keiner reinfällt. Und unten im Tal sitzen sie im Dunkeln. Gut. Ich hol nur meinen Hut.',ort:'ronsdorf',mit:['lakuee','ziege'],kamera:'nah'},
 {wer:'ziege',t:'Das ist ein sehr guter Hut.',ort:'ronsdorf',kamera:'nah'}]},
{typ:'halte',ort:'ronsdorf',sek:55,r:30,wellen:[{art:'schlaeger',n:3},{art:'schlaeger',n:4}],text:'Herr Wieden schließt noch ab. Einunddreißig Jahre Gewohnheit. Beschütz ihn so lange.',musik:'kampf',zu:'weg'},
{id:'ab1',typ:'szene',bilder:[
 {wer:'ziege',t:'Er liest vor, wir schreiben. Wie Diktat. Nur dass es diesmal für was gut ist.',ort:'ronsdorf',mit:['lakuee','passant'],haltung:'sitzen',kamera:'halb'},
 {wer:'passant',t:'14. Februar, 18 Uhr, Oberbarmen aus, auf Anweisung. 14. Februar, 23 Uhr, Oberbarmen an, nach Zahlungseingang. Muss ich weiterlesen?',ort:'ronsdorf',haltung:'traurig',kamera:'nah'}]},
{typ:'spiel',spiel:'kabel',titel:'Die Schaltwege aus Wiedens Buch nachzeichnen',schwer:2},
{typ:'schalter',ort:'ronsdorf',was:'Spuren verwischen',n:4,r:45,sek:75,text:'Keiner darf merken, dass ihr hier wart. Tu es für Herrn Wiedens vier Monate.'},
{id:'weg',typ:'jagd',ort:'lichtscheid',n:3,m:2600,mit:['ziege'],text:'Der Wachschutz ist da. Raus aus dem Nebel, Richtung Lichtscheid!',musik:'spannung',ruf:'Scheinwerfer im Nebel. Sechs Stück.',weg:'Weg. Ziege hat die ganze Zeit langsam geatmet.',funk:[
 {wer:'ziege',t:'Fahr nach Gefühl, Bruder. Der Nebel macht nur Augen kaputt, keine Straßen.'},
 {wer:'lakuee',t:'Ziege, wo ist die KURVE?'},
 {wer:'ziege',t:'Da, wo die Tanne aufhört. Jetzt.'}]},
{typ:'szene',musik:'dunkel',bilder:[
 {wer:'kraehe',t:'Da seid ihr! Eine STUNDE hing ich an einer Leine, an der niemand war! Ich habe mit einem Reh Frieden geschlossen!',ort:'lichtscheid',mit:['seb','torben','lakuee','ziege'],kamera:'halb'},
 {wer:'torben',t:'Die ist einfach gerissen, die Leine. Billige Leine, was? Hauptsache, alle gesund!',ort:'lichtscheid',haltung:'reden',kamera:'nah'},
 {wer:'ziege',t:'Guck mal. Gerissen ist ausgefranst. Das hier ist glatt.',ort:'lichtscheid',mit:['lakuee'],kamera:'nah'},
 {wer:null,t:'Er sagt es nur dir. Und er steckt das Ende in die Tasche, ganz ruhig, als wäre es ein Samen.',ort:'lichtscheid',kamera:'schulter'}]},
{typ:'chillen',ort:'lichtscheid',wer:['ziege','seb','kraehe'],sek:40,text:'Oben über dem Nebel. Einer muss es laut vorlesen.',zeilen:[
 {wer:'seb',t:'Letzte Seite. Noch nicht passiert. „Gesamtabschaltung, alle Stadtteile, Dauer unbestimmt.“ Darunter ein Name: Schwarze Nacht.'},
 {wer:'kraehe',t:'Das ist ein guter Name. Das ärgert mich am meisten.'},
 {wer:'lakuee',t:'Steht da, wann?'},
 {wer:'seb',t:'Nein. Da steht nur: „Freigabe über Archiv Remscheid.“'},
 {wer:'kraehe',t:'Remscheid. Ausgerechnet. Da hab ich morgen Nachtschicht. Der Lord nimmt euch mit zur Arbeit.'},
 {wer:'ziege',t:'Atmet mal alle langsam.'},
 {wer:'lakuee',t:'Du auch, Ziege.'}]},
{typ:'ende',t:'Die Schwarze Nacht hat einen Plan. Und die Leine hatte ein Messer.',welt:{wetter:'klar'}}]},

{id:'q23',nr:23,titel:'Remscheid ruft',haupt:true,geber:'kraehe',ort:'kraehe_keller',lohn:1000,schritte:[
{typ:'raum',raum:'kraehe_keller',text:'Der Lord hält Kriegsrat. Bring dein eigenes Getränk mit.'},
{typ:'szene',wenn:{kraehe_geredet:true},musik:'szene',bilder:[
 {wer:'kraehe',t:'In Remscheid hat mich eine Person jeden Abend gefragt, ob ich was gegessen hab. Und einer hat an der Brücke zehn Minuten die Klappe gehalten und zugehört. Der bist du. Die andere stell ich dir heute vor.',raum:'kraehe_keller',mit:['lakuee'],haltung:'sitzen',kamera:'nah'}]},
{typ:'szene',wenn:{kraehe_geredet:false},musik:'szene',bilder:[
 {wer:'kraehe',t:'An der Brücke hast du nicht gefragt, wie es mir geht. Ich sag dir trotzdem was: Es gibt drüben eine, die will jeden Abend wissen, ob ich gegessen hab. Die lernst du heute kennen. Benimm dich.',raum:'kraehe_keller',mit:['lakuee'],haltung:'sitzen',kamera:'nah'},
 {wer:'lakuee',t:'Hätte ich fragen sollen. Tut mir leid.',raum:'kraehe_keller',kamera:'halb'}]},
{typ:'raus',text:'Auf nach drüben'},
{typ:'geh',ort:'remscheid_hbf',art:'auto',mit:['kraehe'],welt:{zeit:'abend',wetter:'regen'},text:'Fahr mit Krähe nach Remscheid',funk:[
 {wer:'kraehe',t:'Vier Jahre spielen wir zusammen. „Nachtschicht61“. Beste Heilerin auf dem Server. Redet nie über sich.'},
 {wer:'lakuee',t:'Und die ist echt? Nicht dass da drei Kerle im Mantel stehen.'},
 {wer:'kraehe',t:'Sie hat mich mal aus der Lava gezogen, obwohl sie dabei gestorben ist. Mehr Echtheit braucht ein Lord nicht.'}]},
{typ:'rede',wer:'passant',ort:'remscheid_hbf',text:'Die Frau mit dem Putzwagen winkt',zeilen:[
 {wer:'passant',t:'Na, Majestät? Hast du was gegessen?'},
 {wer:'kraehe',t:'… Nachtschicht61?'},
 {wer:'passant',t:'Marlies. 61 ist der Jahrgang. Ich putze im Archiv von TALWERK in Hasten, gleich neben deinem Lager. Elf Jahre. Da reden sie über alles, während ich wische. Mich sieht da keiner.'},
 {wer:'lakuee',t:'Uns fehlt genau das, was da drin liegt.'},
 {wer:'passant',t:'Weiß ich doch, Junge. Aber erst eine Runde. Ich will wissen, ob ihr in der Not zusammenspielt. Handy raus.'}]},
{typ:'spiel',spiel:'zocken',titel:'Eine Runde mit Nachtschicht61',schwer:2},
{typ:'szene',bilder:[
 {wer:null,t:'Zwanzig Minuten später. Drei Leute in hellblauen Kitteln schieben Putzwagen durch die Schranke. Der Pförtner sagt „n’Abend“ und schaut keinem ins Gesicht.',ort:'hasten',mit:['kraehe','lakuee','passant'],kamera:'total'},
 {wer:'kraehe',t:'Ein Lord. Im Kittel. Das kommt in keine Chronik.',ort:'hasten',haltung:'tragen',kamera:'nah'},
 {wer:'passant',t:'Gewöhn dich dran, Majestät. So wird man unsichtbar.',ort:'hasten',kamera:'nah'}]},
{typ:'schalter',ort:'hasten',was:'Archivschrank öffnen',n:4,r:45,text:'Marlies wischt Schmiere. Finde den richtigen Schrank.',musik:'spannung'},
{typ:'spiel',spiel:'hacken',titel:'Freigabe „Schwarze Nacht“ sichern',schwer:2},
{typ:'szene',musik:'dunkel',bilder:[
 {wer:'seb',t:'Ich seh es bei mir. Bruder. Das sind alle. Jeder Haushalt im Tal, mit Schulden, Krankheiten, wer allein wohnt. Und Kommentare dahinter.',raum:'seb_bude',haltung:'sitzen',kamera:'nah'},
 {wer:'lakuee',t:'Lies Erna vor.',ort:'hasten',kamera:'nah'},
 {wer:'seb',t:'„84, alleinstehend. Zahlt aus Angst immer pünktlich. Erhöhung unproblematisch.“',raum:'seb_bude',haltung:'traurig',kamera:'nah'},
 {wer:null,t:'Niemand sagt was. Marlies stellt den Mopp weg. Zum ersten Mal seit elf Jahren lässt sie einen Flur halb fertig.',ort:'hasten',kamera:'total'}]},
{typ:'szene',bilder:[
 {wer:null,t:'Dein Telefon klingelt. Unterdrückte Nummer.',ort:'hasten',kamera:'schulter'},
 {wer:'stahl',t:'Guten Abend. Der Kittel steht Ihnen. Ich mache es kurz: Ihre Schulden, die Ihrer Freunde, das ganze Haus am Ölberg. Alles auf null. Sie legen dafür nur auf und gehen nach Hause.',raum:'talwerk',haltung:'sitzen',kamera:'nah'},
 {wer:'lakuee',t:'Eine Frage. Wer schreibt bei Ihnen die Kommentare?',ort:'hasten',kamera:'nah'},
 {wer:'stahl',t:'Ich verstehe nicht.',raum:'talwerk',kamera:'nah'},
 {wer:'lakuee',t:'Eben.',ort:'hasten',kamera:'nah'}]},
{typ:'szene',musik:'spannung',bilder:[
 {wer:null,t:'Alarm im ganzen Haus. Und vor der Tür, auf dem Parkplatz „Dr. V. Stahl“, ein nachtblauer Dienstwagen. Der Schlüssel hängt am Brett beim Pförtner.',ort:'hasten',kamera:'schwenk',effekt:'blitz'},
 {wer:'kraehe',t:'Laküe. Der Lord ist noch nie mit Sitzheizung geflohen.',ort:'hasten',mit:['lakuee'],kamera:'nah'}]},
{typ:'klau',ort:'hasten',farbe:0x162a63,bau:4,mit:['kraehe'],wache:[{art:'schlaeger',n:2,name:'Pförtner im Dienst'}],text:'Schnapp dir Stahls Dienstwagen',ruf:'„n’Abe… HALT!“',musik:'spannung'},
{typ:'jagd',ort:'stadtpark_rs',beute:true,n:3,m:3000,mit:['kraehe'],text:'Bring die Daten zum Stadtpark, bevor sie die Straßen dichtmachen!',musik:'auto',ruf:'Die ganze Fahrbereitschaft hängt dran!',weg:'Abgehängt. Der Lord winkt mit dem Kittel.',funk:[
 {wer:'kraehe',t:'Mein Sitz ist WARM! Er MASSIERT mich! Laküe, der Feind lebt nicht schlecht!'},
 {wer:'stahl',t:'Hier spricht die Freisprechanlage. Sie sitzen in meinem Auto.'},
 {wer:'kraehe',t:'KORREKT! Und der Lord verstellt jetzt Ihren Spiegel!'}]},
{typ:'abgeben',geld:1500,mit:['kraehe'],text:'Die Karre muss weg, sonst steht hier gleich die halbe Firma. Ab damit in die Werkstatt',musik:'stadt'},
{typ:'rede',wer:'passant',ort:'stadtpark_rs',text:'Unter der Laterne wartet Jule von der Lokalzeitung',zeilen:[
 {wer:'passant',t:'Brinkmann, Lokalredaktion. Ich schreib sonst über Kaninchenzuchtvereine. Zeigen Sie her … Um Gottes willen.'},
 {wer:'lakuee',t:'Kann das morgen drinstehen?'},
 {wer:'passant',t:'Alles, wie es ist? In einer Stunde ist es online, dann stoppt das keiner mehr. Aber dann liest auch jeder, wer im Tal wie viel Schulden hat. Mit Namen.'},
 {wer:'passant',t:'Wir können schwärzen. Von Hand, zweihundert Seiten. Dann haben die Zeit, uns einen Anwalt auf den Hals zu hetzen. Sie müssen das entscheiden. Ich kenn die Leute nicht. Sie schon.'}]},
{typ:'wahl',wer:'kraehe',frage:'Krähe ist auf einmal gar nicht laut: „Mein Name steht auch drin. Deiner auch. Und Ernas. Was machen wir?“',optionen:[
 {t:'Alles raus. Jetzt. Bevor die es löschen.',zu:'raus1',setze:{presse:true}},
 {t:'Erst die Namen schwärzen. Keiner wird bloßgestellt.',zu:'schwarz1',setze:{presse:false}}]},
{id:'raus1',typ:'halte',ort:'stadtpark_rs',sek:70,r:35,wellen:[{art:'schlaeger',n:3},{art:'schlaeger',n:3},{art:'schlaeger',n:4,name:'Rechtsabteilung'}],text:'Der Upload läuft über Jules Handy. Mit zwei Balken. Halt den Platz!',musik:'kampf'},
{typ:'szene',welt:{zeit:'tag',wetter:'klar'},musik:'szene',bilder:[
 {wer:null,t:'Am Morgen steht es überall. TALWERK. Gefälschte Zähler. Und die ganze Liste.',ort:'luise',kamera:'total'},
 {wer:null,t:'Im Treppenhaus am Ölberg grüßt heute mancher nicht. Einer hat sein Klingelschild abgeschraubt.',ort:'bude',kamera:'halb'},
 {wer:'erna',t:'„Zahlt aus Angst.“ Das weiß jetzt also das ganze Tal. … Dann weiß es auch, dass ich heute keine mehr hab. Setz dich, Junge. War richtig. Hat trotzdem wehgetan.',ort:'bude',mit:['lakuee'],kamera:'nah'}],zu:'schluss'},
{id:'schwarz1',typ:'chillen',ort:'stadtpark_rs',wer:['kraehe','passant'],sek:40,text:'Zweihundert Seiten, drei Filzstifte, eine Parkbank',musik:'chill',zeilen:[
 {wer:'kraehe',t:'Seite achtzig. Kenn ich. Der hat mir mal einen Controller geschenkt. Schwarz.'},
 {wer:'passant',t:'Ihr streicht die so vorsichtig durch, als würdet ihr sie zudecken.'},
 {wer:'lakuee',t:'Machen wir ja auch.'},
 {wer:'kraehe',t:'Seite hundertzwölf. Das bin ich. „Nachts aktiv. Vermutlich ohne soziale Bindungen.“ … Vermutlich! Die haben uns nie zu siebt im Keller gehört.'},
 {wer:'lakuee',t:'Gib mal den Stift, Majestät.'}]},
{typ:'kampf',ort:'stadtpark_rs',gegner:[{art:'schlaeger',n:4,name:'Rechtsabteilung'}],mit:['kraehe'],text:'Die einstweilige Verfügung kommt zu viert und hat Handschuhe an.',musik:'kampf'},
{typ:'szene',welt:{zeit:'tag',wetter:'klar'},musik:'szene',bilder:[
 {wer:null,t:'TALWERK lässt den Artikel per Eilantrag stoppen. Ein halber Tag, dann ist er weg. Aber ein halber Tag hat gereicht.',ort:'luise',kamera:'total'},
 {wer:null,t:'Abends klingelt es bei Oma Erna. Erst die Nachbarin aus dem Dritten, dann Leute, die sie gar nicht kennt. „Das Schwarze auf Seite neun“, sagt einer, „das bin ich. Schreibt meinen Namen hin.“',ort:'bude',kamera:'halb'},
 {wer:'erna',t:'Siehst du. Man muss den Leuten nur die Tür selber aufmachen lassen.',ort:'bude',mit:['lakuee'],kamera:'nah'}]},
{id:'schluss',typ:'szene',bilder:[
 {wer:'kraehe',t:'Marlies kommt Samstag vorbei. Sie bringt Eintopf mit. Der Lord hat aufgeräumt. Man sieht den Teppich! ER IST BLAU!',raum:'kraehe_keller',haltung:'jubeln',kamera:'nah'},
 {wer:'seb',t:'Schlechte Nachricht. Der Alarm in Hasten ging los, bevor ihr am Schrank wart. Zwölf Minuten vorher. Jemand hat angerufen.',raum:'seb_bude',haltung:'sitzen',kamera:'nah'}]},
{typ:'ende',t:'Die Wahrheit ist draußen. Und einer hat euch vorher verkauft.'}]},

{id:'q24',nr:24,titel:'Einer redet',haupt:true,geber:'ziege',ort:'kneipe',lohn:800,schritte:[
{typ:'raum',raum:'kneipe',text:'Alle sind in der Kneipe am Ölberg. Alle.'},
{typ:'szene',welt:{zeit:'abend'},musik:'szene',bilder:[
 {wer:'torben',t:'Die Runde geht auf mich! Auf uns! Auf die Familie, was?',raum:'kneipe',mit:['lakuee','seb','mike','ayhmed','ziege'],haltung:'jubeln',kamera:'halb'},
 {wer:null,t:'Alle heben das Glas. Ziege nicht. Ziege legt ein Stück Wäscheleine neben deinen Bierdeckel.',raum:'kneipe',kamera:'nah'},
 {wer:null,t:'Umspannwerk. Schrottplatz. Talsperre. Hasten. Viermal wusste TALWERK vorher Bescheid. Und du sitzt an diesem Tisch und zählst Leute, die du liebst.',raum:'kneipe',kamera:'schwenk'}]},
{typ:'szene',wenn:{wohnung:true},bilder:[
 {wer:null,t:'Gestern war einer in deiner neuen Wohnung. Nichts aufgebrochen. Aufgeschlossen. Jede Schublade durchsucht. Und der Farn frisch gegossen.',ort:'oelberg',kamera:'nah',effekt:'dunkel'},
 {wer:'lakuee',t:'Drei Leute haben einen Schlüssel. Mike. Seb. Torben. Und einer von denen kann nicht mal beim Verraten einen Farn vertrocknen lassen.',raum:'kneipe',kamera:'nah'}]},
{typ:'rede',wer:'ziege',raum:'kneipe',haltung:'rauchen',text:'Rede leise mit Ziege',zeilen:[
 {wer:'ziege',t:'Im Garten hast du manchmal eine Schnecke. Dann guckst du plötzlich jede Pflanze komisch an. Das ist das Schlimme an der Schnecke. Nicht der Salat.'},
 {wer:'lakuee',t:'Du meinst Torben.'},
 {wer:'ziege',t:'Ich mein, du musst es wissen. Nicht glauben. Sonst sitzt die Schnecke für immer mit am Tisch.'},
 {wer:'lakuee',t:'Falsche Fährte legen. Ein Treffpunkt, den es nicht gibt. Wer da auftaucht, hat es von dem, dem ich es gesagt hab.'}]},
{typ:'wahl',wer:'ziege',frage:'„Und wem gibst du so einen Köder? Allen? Oder nur ihm? Überleg gut. Vertrauen kannst du nicht zurückspulen.“',optionen:[
 {t:'Allen. Jeder kriegt einen Umschlag mit einem falschen Ort. Sicher ist sicher.',zu:'alle1'},
 {t:'Nur Torben. Meine Leute teste ich nicht.',zu:'nur1'}]},
{id:'alle1',typ:'szene',bilder:[
 {wer:'kraehe',t:'Ein Brief? Für den Lord persönlich? „Schwimmoper, 22 Uhr, sag es keinem.“ Wie aufregend!',raum:'kneipe',haltung:'jubeln',kamera:'nah'},
 {wer:'ayhmed',t:'Zoo, 22 Uhr. Alles klar. Ich bin um neun da. Falls was ist, bin ich dann schon da.',raum:'kneipe',kamera:'nah'},
 {wer:null,t:'Mike macht seinen Umschlag nicht auf. Er steckt ihn ein, zahlt sein Wasser und geht rüber in die Halle.',raum:'kneipe',kamera:'total'}]},
{typ:'raus',text:'Geh Mike hinterher'},
{typ:'rede',wer:'mike',ort:'halle',haltung:'sitzen',musik:'traurig',text:'Mike sitzt vor der Halle auf der Stufe',zeilen:[
 {wer:'mike',t:'Da steht ein Ort drin, den es nicht gibt, oder?'},
 {wer:'lakuee',t:'Mike –'},
 {wer:'mike',t:'Du schwitzt. Du schwitzt sonst nur beim Essen. Pass auf: Ich nehm den Zettel nicht. Du kannst mich fragen. Hier. Von Angesicht zu Angesicht.'},
 {wer:'lakuee',t:'Hast du geredet?'},
 {wer:'mike',t:'Nein.'},
 {wer:'lakuee',t:'Ich weiß. Ich wusste es vorher.'},
 {wer:'mike',t:'Ich auch. Darum tut es weh, Dicker. So. Und jetzt fahr zum Zoo. Da steht einer im Regen, der sich auf dich verlässt.'}]},
{typ:'szene',welt:{wetter:'regen'},bilder:[
 {wer:'ayhmed',t:'Drei Stunden! Kein Mensch! Nur ein Pinguin hat geschrien! Aber ich hab die Stellung gehalten, Bruder, wie du gesagt hast!',ort:'zoo',mit:['lakuee'],haltung:'reden',kamera:'nah'},
 {wer:null,t:'Er hat dir einen Kaffee mitgebracht. Er ist seit zwei Stunden kalt. Du trinkst ihn ganz aus.',ort:'zoo',kamera:'halb'}],zu:'lauer'},
{id:'nur1',typ:'rede',wer:'torben',raum:'kneipe',haltung:'sitzen',text:'Erzähl Torben von einem Treffen, das es nicht gibt',zeilen:[
 {wer:'lakuee',t:'Nur für dich, Torben: Heute Nacht am Engelnberg. Da übergeben wir die Originale. Weiß keiner. Nicht mal Seb.'},
 {wer:'torben',t:'Das … sagst du mir? Mir als Einzigem? Mensch. So was hat mir noch nie einer gesagt.'},
 {wer:'lakuee',t:'Vertrauen halt.'},
 {wer:'torben',t:'Ja. Vertrauen. … Ich muss mal eben telefonieren. Mit meiner Tante.'}]},
{typ:'spiel',spiel:'chillen',titel:'Pokerface: locker bleiben, bis er draußen ist',schwer:2},
{typ:'raus',text:'Torben ist raus. Geh ihm nach.'},
{id:'lauer',typ:'folge',wer:'torben',von:'mirke',nach:'engelnberg',text:'Da vorne läuft Torben. Er schaut sich alle zwanzig Meter um. Bleib unsichtbar.',musik:'spannung'},
{typ:'szene',bilder:[
 {wer:null,t:'Am Engelnberg wartet ein schwarzer Wagen. Die Scheibe geht runter.',ort:'engelnberg',kamera:'total',effekt:'dunkel'},
 {wer:'stahl',t:'Und?',ort:'engelnberg',kamera:'nah'},
 {wer:'torben',t:'Heute Nacht, genau hier. Er kommt allein. Dann … dann ist meine Akte weg, ja? Das hatten Sie gesagt. Danach ist Schluss.',ort:'engelnberg',haltung:'traurig',kamera:'halb'},
 {wer:'stahl',t:'Schluss ist, wenn ich es sage, Torben. Haben Sie das andere Papier unterschrieben? Gut. Dann ist er morgen früh ohnehin kein Problem mehr.',ort:'engelnberg',kamera:'nah'}]},
{typ:'kampf',ort:'engelnberg',gegner:[{art:'schlaeger',n:5,name:'Stahls Begleitung'}],mit:['mike','ziege'],text:'Der Köder hat angebissen. Leider mit Begleitung.',musik:'kampf'},
{typ:'rennen',punkte:['opernhaus','altermarkt','barmer_anlagen'],start:true,sek:200,art:'auto',gegner:'torben',text:'Torben haut ab, einmal quer durch Barmen! Bleib dran!',musik:'auto',funk:[
 {wer:'mike',t:'Soll ich ihn holen?'},
 {wer:'lakuee',t:'Nein. Den hol ich selber.'},
 {wer:'mike',t:'Er blinkt, Laküe. Er haut vor uns ab und BLINKT.'}]},
{typ:'szene',musik:'traurig',bilder:[
 {wer:null,t:'Er lässt den Wagen stehen und rennt in die Barmer Anlagen. Dann setzt er sich auf eine Bank. Nicht weil er nicht mehr kann. Weil er nicht mehr will.',ort:'barmer_anlagen',kamera:'total'},
 {wer:'torben',t:'Mit neunzehn hab ich bei Kralle zweitausend geliehen. Heute sind es einundvierzig. Die Stahl hat gesagt, sie macht das weg. Ein paar Anrufe, mehr nicht.',ort:'barmer_anlagen',haltung:'sitzen',kamera:'nah'},
 {wer:'torben',t:'Und dann stellt mir deine Erna einen Kaffee hin. Sie hat gemerkt, dass ich nie austrinke. Wer austrinkt, gehört dazu. Ich hab immer nur umgerührt und danach telefoniert. Den Farn hab ich trotzdem gegossen.',ort:'barmer_anlagen',haltung:'traurig',kamera:'nah'}]},
{typ:'wahl',wer:'torben',frage:'„Mach, was du musst. Ich steh nicht mal auf.“ Hinter dir kommen die anderen den Weg hoch. Du hast eine Minute.',optionen:[
 {t:'Aufhelfen. Keine Freundschaft. Aber eine Chance.',zu:'gnade1',setze:{torben_gnade:true}},
 {t:'Nein. Lakrümelis Blut klebt auch an ihm. Brandt soll ihn holen.',zu:'hart1',setze:{torben_gnade:false}}]},
{id:'gnade1',typ:'szene',bilder:[
 {wer:'ayhmed',t:'Du hilfst dem HOCH?! Der hat uns verkauft! Viermal! Ich hab dem ein Sandwich gemacht!',ort:'barmer_anlagen',mit:['lakuee','mike','torben'],kamera:'halb'},
 {wer:'mike',t:'Lass ihn, Ayhmed. Treten kann jeder.',ort:'barmer_anlagen',kamera:'nah'},
 {wer:'torben',t:'Du musst weg. Heute noch. Ich hab eine Aussage unterschrieben, dass du die Zähler gefälscht hast. Du alleine.',ort:'barmer_anlagen',haltung:'reden',kamera:'nah'}]},
{typ:'spiel',spiel:'funk',titel:'Torben ruft Stahl an und lügt zum ersten Mal für euch',schwer:2,zu:'blau'},
{id:'hart1',typ:'szene',bilder:[
 {wer:'lakuee',t:'Lakrümeli hat eine Milz weniger. Und du hast danach an seiner Feuertonne gesessen und Ernas Stullen gegessen.',ort:'barmer_anlagen',mit:['torben','mike'],kamera:'nah'},
 {wer:'torben',t:'… Ja.',ort:'barmer_anlagen',haltung:'traurig',kamera:'nah'}]},
{typ:'rede',wer:'polizist',ort:'barmer_anlagen',text:'Übergib Torben an Hauptkommissarin Brandt',zeilen:[
 {wer:'polizist',t:'Danke. Den nehmen wir mit. Er hat uns allerdings schon was geschickt. Eine Aussage. Unterschrieben, gestern.'},
 {wer:'lakuee',t:'Über TALWERK?'},
 {wer:'polizist',t:'Über Sie.'}]},
{id:'blau',typ:'szene',musik:'dunkel',bilder:[
 {wer:null,t:'Blaulicht zwischen den Bäumen. Drei Wagen. Für einen Mann, der gerade neben einer Parkbank steht.',ort:'barmer_anlagen',mit:['lakuee','mike','ayhmed','ziege'],kamera:'drohne',effekt:'blitz'},
 {wer:'polizist',t:'Sie sind vorläufig festgenommen. Betrug in viertausend Fällen. Machen Sie bitte keinen Quatsch.',ort:'barmer_anlagen',haltung:'reden',kamera:'nah'},
 {wer:'mike',t:'Dicker. Guck mich an. Du bist nicht lange weg. Verstanden?',ort:'barmer_anlagen',kamera:'nah'}]},
{typ:'ende',t:'Die Schnecke ist gefunden. Den Salat hat sie trotzdem gefressen.'}]},
// ───────────────────────────── AKT 5 ─────────────────────────────
{id:'q25',nr:25,titel:'Zelle 7',haupt:true,geber:'polizist',ort:'polizei',lohn:0,schritte:[
{typ:'raum',raum:'polizei',text:'Lass dich reinbringen. Kopf einziehen beim Aussteigen.'},
{typ:'szene',welt:{zeit:'nacht',wetter:'regen'},musik:'dunkel',bilder:[
 {wer:null,t:'Gürtel. Schnürsenkel. Schlüssel. Ein Bonbon von Oma Erna. Alles kommt in eine Plastikschale.',raum:'polizei',kamera:'nah'},
 {wer:'polizist',t:'Das Bonbon dürfen Sie behalten.',raum:'polizei',haltung:'sitzen',kamera:'nah'},
 {wer:null,t:'Zelle 7. Drei Schritte lang, zwei breit. Zum ersten Mal seit Monaten ist es still um dich. Und es ist die falsche Stille.',raum:'polizei',mit:['lakuee'],haltung:'sitzen',kamera:'total'}]},
{typ:'rede',wenn:{plan:'laut'},wer:'polizist',raum:'polizei',haltung:'sitzen',text:'Verhör bei Hauptkommissarin Brandt',zeilen:[
 {wer:'polizist',t:'Zum Umspannwerk. Sie sind da, ich zitiere den Wachmann, „mit Musik“ rein.'},
 {wer:'lakuee',t:'Das war aber gute Musik.'},
 {wer:'polizist',t:'Der Wachmann hat das ebenfalls zu Protokoll gegeben. Einen Anruf haben Sie. Überlegen Sie sich gut, wen.'}]},
{typ:'rede',wenn:{plan:'leise'},wer:'polizist',raum:'polizei',haltung:'sitzen',text:'Verhör bei Hauptkommissarin Brandt',zeilen:[
 {wer:'polizist',t:'Zum Umspannwerk. Keine Fingerabdrücke, keine Bilder, nichts. Sehr saubere Arbeit. Nur ein angebissenes Käsebrötchen.'},
 {wer:'lakuee',t:'Da kann ich nichts zu sagen. Ich vermute aber, es war im Angebot.'},
 {wer:'polizist',t:'Einen Anruf haben Sie. Überlegen Sie sich gut, wen.'}]},
{typ:'wahl',wer:'polizist',frage:'Der Richter will bis morgen früh eine Sicherheit sehen, sonst bleibst du drin. Viel Geld. Egal, wen du anrufst: Er wird dafür hergeben, was ihm am liebsten ist. Und du weißt es.',optionen:[
 {t:'Mike anrufen',zu:'mike1',setze:{kaution:'mike'}},
 {t:'Ayhmed anrufen',zu:'ayhmed1',setze:{kaution:'ayhmed'}}]},
{id:'mike1',typ:'szene',musik:'szene',bilder:[
 {wer:null,t:'In der Halle hängt über dem Ring ein Gürtel. Sein einziger. Mike legt auf, holt die Leiter und nimmt ihn ab.',raum:'halle',mit:['mike'],kamera:'total'},
 {wer:'seb',t:'Mike. Das ist dein Titel. Den gibt dir keiner zurück. Und die Schulter ist auch noch Matsch.',raum:'halle',kamera:'nah'},
 {wer:'mike',t:'Ein Gürtel hält die Hose. Mein Freund sitzt in Zelle 7. … Reicht aber noch nicht. Seb, ruf in der Arena an. Ich box heute noch mal.',raum:'halle',haltung:'reden',kamera:'nah'}]},
{typ:'spiel',spiel:'boxen',titel:'Mike steigt für dich in den Ring',schwer:2,zu:'nacht'},
{id:'ayhmed1',typ:'szene',musik:'szene',bilder:[
 {wer:null,t:'Ayhmed steht auf dem Hof und putzt Ilse. Um zwei Uhr nachts. Mit dem guten Lappen. Sogar die Ecken, die keiner sieht.',ort:'abschlepp',mit:['ayhmed'],haltung:'schrauben',kamera:'total'},
 {wer:'lakruemeli',t:'Bruder, nicht Ilse. Um die hast du gekämpft wie um ein Familienmitglied.',ort:'abschlepp',kamera:'nah'},
 {wer:'ayhmed',t:'Mein Vater hat gesagt: Lass nie einen am Rand stehen. Er hat nicht gesagt: außer es kostet Ilse. … So. Und jetzt lass mich telefonieren, da fehlt noch was!',ort:'abschlepp',haltung:'reden',kamera:'nah'}]},
{typ:'spiel',spiel:'funk',titel:'Ayhmed telefoniert die ganze Stadt durch',schwer:2},
{id:'nacht',typ:'chillen',raum:'polizei',wer:['passant'],sek:40,text:'Durch die Wand singt jemand. Schief, aber mit Gefühl.',musik:'traurig',zeilen:[
 {wer:'passant',t:'Hömma, Zelle 7! Weswegen bist du drin? Ich hab auf der Schwebebahn getanzt. Nicht in. Auf.'},
 {wer:'lakuee',t:'Ich soll viertausend Leute betrogen haben.'},
 {wer:'passant',t:'Nee, du nicht. Du bist der vom Ölberg mit der Suppe. Ayhmed redet von nichts anderem. Angenehm. Günni.'},
 {wer:'lakuee',t:'GÜNNI? DER Günni?'},
 {wer:'passant',t:'Pscht! Eigentlich gibt es mich nicht. Pass auf, ich kenn hier einen, der kennt die Bank vorm Eingang. Da sitzt deine Erna. Unterm Vordach, mit Thermoskanne. Seit sieben Uhr. Die geht nicht weg.'},
 {wer:'lakuee',t:'… Sing noch einen, Günni.'}]},
{typ:'szene',welt:{strom:false},musik:'spannung',bilder:[
 {wer:null,t:'3:12 Uhr. Das Licht geht aus. Ein Klacken. Die Zellentür schwingt auf, ganz langsam, als hätte dich jemand eingeladen.',raum:'polizei',kamera:'schulter',effekt:'dunkel'},
 {wer:'polizist',t:'Wer ist da vorne? Hier ist geschlossen! … Hallo?',raum:'polizei',kamera:'nah'},
 {wer:null,t:'Schritte. Mehrere. Die wollen in die Asservatenkammer, zu euren Beweisen. Brandt ist allein. Und links ist der Hinterausgang.',raum:'polizei',kamera:'schwenk'}]},
{typ:'wahl',wer:'lakuee',frage:'Die Tür ist offen. Keiner sieht dich. Was machst du?',optionen:[
 {t:'Bleiben und Brandt helfen',zu:'bleib1'},
 {t:'Abhauen. Jetzt oder nie.',zu:'hau1'}]},
{id:'hau1',typ:'raus',text:'Raus durch den Hinterausgang'},
{typ:'rede',wer:'erna',ort:'polizei',haltung:'sitzen',musik:'szene',text:'Auf der Bank sitzt jemand',zeilen:[
 {wer:'erna',t:'Das ging aber schnell.'},
 {wer:'lakuee',t:'Erna, steh auf, wir hauen ab, die Tür war –'},
 {wer:'erna',t:'Hat dir die Tür einer aufgemacht? Oder war sie nur offen?'},
 {wer:'lakuee',t:'… Offen.'},
 {wer:'erna',t:'Dann gehst du da jetzt wieder rein. Du kommst durch die Tür raus, die dir einer aufhält. Sonst rennst du den Rest deines Lebens. Los. Ich hab noch Kaffee, ich warte.'}]},
{typ:'raum',raum:'polizei',text:'Du brichst wieder in die Polizeiwache ein. Auf Anweisung.'},
{id:'bleib1',typ:'kampf',raum:'polizei',gegner:[{art:'schlaeger',n:4,name:'Nachtbesuch'}],mit:['polizist'],text:'„Sie sind verhaftet!“ – „Ich weiß! Links von Ihnen!“',musik:'kampf'},
{typ:'spiel',spiel:'sicherung',titel:'Der Wache das Licht wiedergeben',schwer:2},
{typ:'rede',wer:'polizist',raum:'polizei',haltung:'sitzen',welt:{strom:true,zeit:'tag',wetter:'klar'},musik:'szene',text:'Rede mit Brandt',zeilen:[
 {wer:'polizist',t:'Sie hätten weg sein können.'},
 {wer:'lakuee',t:'Draußen sitzt meine Bewährungshelferin. Mit Thermoskanne.'},
 {wer:'polizist',t:'Der hab ich dreimal ein Taxi angeboten. Sie hat gesagt, sie hat schon auf ganz andere Männer gewartet.'},
 {wer:'polizist',t:'Ich kann Ihnen nicht einfach glauben. Aber ich kann lesen, und heute Nacht wollte jemand sehr dringend, dass ich nicht lese. Die Sicherheit ist auch da. Gehen Sie nach Hause. Durch die Vordertür.'}]},
{typ:'raus',text:'Durch die Vordertür'},
{typ:'szene',wenn:{kaution:'mike'},bilder:[
 {wer:null,t:'Alle stehen da. Mike hat ein zugeschwollenes Auge, und in der Halle ist ein leerer Haken an der Wand.',ort:'polizei',mit:['mike','seb','ayhmed','ziege'],kamera:'total'},
 {wer:'mike',t:'Guck nicht so. Der andere sieht schlimmer aus. Der andere ist gestolpert, aber das muss ja keiner wissen.',ort:'polizei',haltung:'jubeln',kamera:'nah'}]},
{typ:'szene',wenn:{kaution:'ayhmed'},bilder:[
 {wer:null,t:'Alle stehen da. Zu Fuß. Wo sonst Ilse steht, ist eine Pfütze. Ayhmed hat nur noch den Schlüsselanhänger in der Hand und dreht ihn und dreht ihn.',ort:'polizei',mit:['mike','seb','ayhmed','ziege'],kamera:'total'},
 {wer:'ayhmed',t:'Steh nicht so rum, komm her! Ilse? Welche Ilse? Laufen ist gesund! Ich lauf seit Jahren gern! Seit heute!',ort:'polizei',haltung:'jubeln',kamera:'nah'}]},
{typ:'szene',bilder:[
 {wer:null,t:'Auf der Bank schläft Oma Erna, an die Schulter von Lord Super Krähe gelehnt. Er hat sich seit einer Stunde nicht bewegt. Nicht einen Finger.',ort:'polizei',mit:['erna','kraehe','lakuee'],haltung:'sitzen',kamera:'halb'},
 {wer:'kraehe',t:'Psst. Die Königin ruht.',ort:'polizei',haltung:'sitzen',kamera:'nah'}]},
{typ:'geh',ort:'bude',art:'auto',mit:['erna'],text:'Fahr Oma Erna nach Hause. Vorsichtig.',musik:'chill',funk:[
 {wer:'erna',t:'Nicht so schleichen. Ich bin alt, nicht aus Porzellan.'},
 {wer:'lakuee',t:'Du hättest nicht die ganze Nacht da sitzen müssen.'},
 {wer:'erna',t:'Du auch nicht. … Kalt war es schon. Morgen haben wir was vor, wir zwei. Zieh dir was Ordentliches an.'}]},
{typ:'ende',t:'Raus aus Zelle 7. Durch die Tür, die dir jemand aufgehalten hat.'}]},

{id:'q26',nr:26,titel:'Oma Erna',haupt:true,geber:'erna',ort:'bude',lohn:0,schritte:[
{typ:'rede',wer:'erna',ort:'bude',welt:{strom:true,zeit:'tag',wetter:'klar'},musik:'chill',text:'Oma Erna hat gesagt: acht Uhr, ordentlich angezogen.',zeilen:[
 {wer:'erna',t:'Du bist zu spät. Es ist eine Minute nach. Das ist ein Hemd? Na ja. Es hat Knöpfe.'},
 {wer:'lakuee',t:'Was ist denn heute?'},
 {wer:'erna',t:'Heute ist Donnerstag, und ich hab einen Zettel. Punkt eins: Frikadellen. Punkt zwei: Bahn fahren, aber vorne. Punkt drei: ans Wasser.'},
 {wer:'lakuee',t:'Da ist noch ein Punkt vier. Den hast du umgeknickt.'},
 {wer:'erna',t:'Den siehst du dann. Zwiebeln schälen. Los.'}]},
{typ:'spiel',spiel:'kochen',titel:'Ernas Frikadellen. „Wie viel Senf?“ – „Wenn du fragst, zu wenig.“',schwer:1},
{typ:'geh',ort:'zoo',art:'bahn',mit:['erna'],text:'Fahr mit Oma Erna Schwebebahn. Ganz vorne.',funk:[
 {wer:'mira',t:'Frau Erna, ich darf das eigentlich nicht. Aber heute bin ich vergesslich. Kommen Sie, hier vorne. Das ist der Knopf für die Durchsage.'},
 {wer:'erna',t:'Hier spricht Erna vom Ölberg. Nächster Halt ist der nächste. Setzen Sie eine Mütze auf, es ist kalt. Und rufen Sie mal wieder zu Hause an. Danke.'},
 {wer:null,t:'Im ganzen Wagen holen Leute ihr Telefon raus.'}]},
{typ:'chillen',ort:'wupperufer',wer:['erna'],sek:50,text:'Punkt drei: ans Wasser',musik:'chill',zeilen:[
 {wer:'erna',t:'Als ich jung war, war die Wupper jeden Tag eine andere Farbe. Je nachdem, was sie oben gefärbt haben. Rot, blau, einmal grün. Und jetzt stehen da Reiher drin.'},
 {wer:'lakuee',t:'Wolltest du nie weg?'},
 {wer:'erna',t:'Jeden Winter. Und dann hat wieder einer im Treppenhaus geheult, und ich hab erst mal Kaffee gemacht. So gehen sechzig Jahre rum.'},
 {wer:'lakuee',t:'Bereust du das?'},
 {wer:'erna',t:'Ich hab nie was Großes gemacht. Ich hab nur immer die Tür aufgelassen. Guck mal, was da alles reingekommen ist. … Iss deine Frikadelle.'}]},
{typ:'geh',ort:'bude',art:'auto',mit:['erna'],text:'Bring sie nach Hause',welt:{zeit:'abend'},funk:[
 {wer:null,t:'Sie hält deinen Arm. Sie ist leichter als gestern.'},
 {wer:'erna',t:'Das war ein schöner Donnerstag.'}]},
{typ:'szene',bilder:[
 {wer:'erna',t:'So. Schuhe aus, Kissen, Fenster auf Kipp. Man hört die Bahn. Ach, sag mal, die Milch ist alle. Läufst du runter zum Kiosk?',raum:'bude',mit:['lakuee'],haltung:'sitzen',kamera:'halb'},
 {wer:'erna',t:'Lass dir ruhig Zeit, Junge.',raum:'bude',haltung:'sitzen',kamera:'nah'}]},
{typ:'raum',raum:'kiosk',text:'Hol Milch für Oma Erna'},
{typ:'rede',wer:'passant',raum:'kiosk',text:'Milch kaufen',musik:'still',geld:-1,zeilen:[
 {wer:'passant',t:'Ein Liter Milch. Für wen denn, so spät?'},
 {wer:'lakuee',t:'Für Erna.'},
 {wer:'passant',t:'Für Erna? Die Milch war doch immer für euch. Die Erna trinkt schwarz. Seit ich denken kann.'},
 {wer:'lakuee',t:'…'}]},
{typ:'raus',text:'Lauf.'},
{typ:'raum',raum:'bude',text:'Lauf.'},
{typ:'szene',musik:'still',bilder:[
 {wer:null,t:'Die Lampe ist an. Das Fenster steht auf Kipp. Unten fährt die Bahn vorbei.',raum:'bude',kamera:'total'},
 {wer:null,t:'Oma Erna sitzt in ihrem Sessel. Die Hände im Schoß. Sie sieht aus, als hätte sie gerade etwas Schönes gehört.',raum:'bude',mit:['erna'],haltung:'sitzen',kamera:'halb'},
 {wer:'lakuee',t:'Erna. Ich hab die Milch.',raum:'bude',mit:['erna'],kamera:'schulter'},
 {wer:null,t:'Auf dem Tisch stehen die sechs Tassen und dein Senfglas. Frisch gespült, die Henkel alle in dieselbe Richtung. Eingedeckt für morgen.',raum:'bude',kamera:'nah'}]},
{typ:'wahl',wer:'lakuee',frage:'Du stellst die Milch hin. Was jetzt?',optionen:[
 {t:'Dich zu ihr setzen. Diese eine Nacht.',zu:'allein1'},
 {t:'Die anderen anrufen',zu:'ruf1'}]},
{id:'allein1',typ:'warte',sek:14,text:'Du hältst ihre Hand. Du musst nichts sagen.'},
{typ:'szene',welt:{zeit:'tag'},musik:'traurig',bilder:[
 {wer:null,t:'Gegen vier klopft es. Mike. Er hat von der Straße aus gesehen, dass bei Erna noch Licht ist. Bei Erna ist um zehn das Licht aus. Er fragt nichts.',raum:'bude',mit:['mike','lakuee'],haltung:'traurig',kamera:'total'},
 {wer:null,t:'Dann Ziege. Dann Seb. Keiner hat einen angerufen. Als es hell wird, sind alle da und sitzen auf dem Boden, rund um den Sessel, wie Kinder.',raum:'bude',mit:['ziege','seb','kraehe','ayhmed'],haltung:'sitzen',kamera:'total'}],zu:'treppe'},
{id:'ruf1',typ:'szene',musik:'traurig',bilder:[
 {wer:'ayhmed',t:'Ja, Bruder, was gibt’s, ich bin gerade … … Nein. … Ich hol alle. Ich bin gleich da. Bleib dran, leg nicht auf. Du musst nichts reden. Leg nur nicht auf.',ort:'abschlepp',haltung:'traurig',kamera:'nah'},
 {wer:null,t:'Zwanzig Minuten hörst du durchs Telefon, wie Ayhmed fährt und wie er weint. Er legt nicht auf.',raum:'bude',mit:['lakuee'],haltung:'sitzen',kamera:'halb'},
 {wer:null,t:'Dann sind sie da. Lakrümeli deckt sie zu. Es ist eine Decke aus dem Sonderangebot. Sie hatte gesagt, die sei viel zu gut für jeden Tag.',raum:'bude',mit:['lakruemeli','mike','seb'],haltung:'traurig',kamera:'total'}]},
{id:'treppe',typ:'szene',welt:{zeit:'tag',wetter:'regen'},bilder:[
 {wer:'sani',t:'Sie ist eingeschlafen. Mehr war da nicht. Mehr kann man sich nicht wünschen.',raum:'bude',mit:['lakuee'],kamera:'nah'},
 {wer:null,t:'Als sie Erna hinuntertragen, stehen auf jeder Treppenstufe Nachbarn. Niemand spricht. Jeder legt kurz die Hand auf das Geländer, wo sonst ihre war.',ort:'bude',kamera:'schwenk'},
 {wer:null,t:'Uellendahl, der Friedhof, Regen. Die Schwebebahn fährt heute zwei Minuten nicht. „Technische Störung“, sagt Mira durch. Ihre Stimme hält gerade so.',ort:'uellendahl',mit:['lakuee','seb','mike','ayhmed'],haltung:'traurig',kamera:'total'},
 {wer:'kraehe',t:'Der Lord kniet. … Das hat er noch nie.',ort:'uellendahl',haltung:'traurig',kamera:'nah'}]},
{typ:'raus',text:'Geh raus auf den Ölberg'},
{typ:'schalter',ort:'oelberg',was:'Kerze ins Fenster stellen',n:6,r:70,welt:{zeit:'nacht',wetter:'klar'},musik:'traurig',text:'Heute Abend nur Kerzen. In jedes Fenster, an dem sie je geklingelt hat.'},
{typ:'szene',setze:{erna_tot:true},bilder:[
 {wer:'ziege',t:'Der Zettel. Du hast den Punkt vier nie aufgeklappt.',ort:'oelberg',mit:['lakuee'],kamera:'nah'},
 {wer:null,t:'„4. Kaffeedose, zweites Fach.“ Darin liegt ein Umschlag. Auf dem Umschlag steht dein Name. Und darunter, kleiner: „Wasch dir vorher die Hände.“',ort:'oelberg',kamera:'nah'}]},
{typ:'wahl',wer:'ziege',frage:'„Manche Briefe macht man auf“, sagt Ziege. „Manche trägt man erst eine Weile. Gibt kein Falsch.“',optionen:[
 {t:'Aufmachen und allen vorlesen',zu:'brief1',setze:{erna_brief:true}},
 {t:'Zulassen. Noch nicht.',zu:'zu1',setze:{erna_brief:false}}]},
{id:'brief1',typ:'szene',musik:'traurig',bilder:[
 {wer:null,t:'„Mein lieber Junge. Du hast also Milch geholt und gemerkt, dass ich schwarz trinke. Entschuldige. Ich wollte nicht, dass du dabei zuguckst.“',ort:'oelberg',mit:['lakuee','seb','mike','kraehe'],haltung:'traurig',kamera:'nah'},
 {wer:null,t:'„Und falls du dir einredest, es war die Bank bei der Polizei: Nein. Das Herz ist seit zwei Jahren müde. Ich hab nichts gesagt, sonst hättet ihr nur noch geflüstert.“',ort:'oelberg',kamera:'halb'},
 {wer:null,t:'„Nach Heinz war es hier lange still. Dann kamt ihr, mit Krach und verbrannter Pizza. Ich hab mich jeden Tag beschwert. Es war das schönste Geräusch, das diese Wand je hatte.“',ort:'oelberg',kamera:'schwenk'},
 {wer:null,t:'„Macht das Licht wieder an. Nicht nur bei uns. Deine Erna.“',ort:'oelberg',kamera:'drohne'}],zu:'tassen'},
{id:'zu1',typ:'szene',bilder:[
 {wer:'lakuee',t:'Wenn ich den aufmache, hat sie alles gesagt. Dann kommt nichts mehr.',ort:'oelberg',mit:['ziege'],kamera:'nah'},
 {wer:'ziege',t:'Dann lass sie noch ein bisschen was zu sagen haben.',ort:'oelberg',kamera:'nah'},
 {wer:null,t:'Der Umschlag kommt in die Innentasche. Links. Da bleibt er.',ort:'oelberg',kamera:'halb'}]},
{id:'tassen',typ:'chillen',ort:'oelberg',wer:['seb','mike','ayhmed','kraehe'],sek:40,text:'Auf der Treppe vor dem Haus. Sechs Tassen, ein Senfglas.',zeilen:[
 {wer:'seb',t:'Der Kaffee schmeckt nicht. Ich hab ihn genauso gemacht wie sie.'},
 {wer:'mike',t:'Fehlt das Meckern.'},
 {wer:'kraehe',t:'„Lord hin oder her, Füße vom Tisch.“'},
 {wer:'ayhmed',t:'„Ayhmed, atme zwischendurch, sonst fällst du mir um.“'},
 {wer:'mike',t:'… Jetzt schmeckt er.'}]},
{typ:'ende',t:'Erna vom Ölberg, 84. Sie hat immer die Tür aufgelassen.'}]},

{id:'q27',nr:27,titel:'Schwarze Nacht',haupt:true,geber:'seb',ort:'oelberg',lohn:600,schritte:[
{typ:'szene',welt:{strom:false,zeit:'nacht',wetter:'klar'},musik:'dunkel',bilder:[
 {wer:null,t:'Freitag, 21:04 Uhr. Diesmal geht es nicht der Reihe nach. Diesmal geht alles auf einmal aus. Ein ganzes Tal, weg, als hätte jemand die Augen zugemacht.',ort:'toelleturm',kamera:'drohne'},
 {wer:'stahl',t:'Sehr geehrte Bürger. Das Netz ist leider in einem schlechten Zustand. TALWERK ist bereit, es zu übernehmen. Sobald die Stadt unterschreibt, wird es wieder warm.',raum:'talwerk',haltung:'sitzen',kamera:'nah'},
 {wer:'seb',t:'Schwarze Nacht. Sie macht es wirklich. Minus sechs Grad, und sie macht es wirklich.',ort:'oelberg',mit:['lakuee','lakruemeli','ziege'],kamera:'nah'}]},
{typ:'raum',raum:'bude',text:'Du suchst Ernas Taschenlampe'},
{typ:'szene',bilder:[
 {wer:null,t:'In der Schublade liegt Ernas Heft. Vorne steht, wer ihr was schuldet: eine Kerze, ein Topf. Hinten steht: „Wer allein ist. Wer Insulin braucht. Wer sagt, es geht schon, und lügt.“ Vierundsechzig Namen.',raum:'bude',mit:['lakuee','ziege'],kamera:'nah'},
 {wer:'lakuee',t:'TALWERK hatte auch so eine Liste.',raum:'bude',kamera:'nah'},
 {wer:'ziege',t:'Ja. Gleiche Leute. Anderer Grund.',raum:'bude',kamera:'nah'}]},
{typ:'raus',text:'Geh klopfen'},
{typ:'schalter',ort:'oelberg',was:'An die Tür klopfen',n:7,r:85,sek:170,text:'Ernas Heft, letzte Seiten. „Es geht schon“ gilt heute nicht als Antwort.',musik:'spannung'},
{typ:'szene',wenn:{klinik_strom:true},bilder:[
 {wer:'sani',t:'Hier Klinik! Wir haben Licht! Ayhmed läuft wie am ersten Tag! Laut, aber er läuft! Kümmert euch um die anderen!',raum:'klinik',haltung:'reden',kamera:'nah'},
 {wer:'ayhmed',t:'Hä? Ich steh doch HIER! … Ach, der GENERATOR! Die haben den nach mir benannt? Bruder. Halt mal kurz meine Telefone.',ort:'oelberg',haltung:'jubeln',kamera:'nah'}]},
{typ:'szene',wenn:{klinik_strom:false},bilder:[
 {wer:'sani',t:'Hier Klinik. Wir laufen auf Reserve, vierzig Minuten vielleicht. Im OP stehen schon wieder Leute mit Taschenlampen. Dieselben wie damals. Aber Lampen beatmen keinen. Ist da noch wer?',raum:'klinik',haltung:'reden',kamera:'nah',effekt:'dunkel'},
 {wer:'lakruemeli',t:'In dem Haus haben sie mich zusammengeflickt. Fahrt! Ich sag euch durchs Telefon, wo ihr treten müsst!',ort:'oelberg',haltung:'reden',kamera:'nah'}]},
{typ:'spiel',wenn:{klinik_strom:false},spiel:'generator',titel:'Den Notstrom der Klinik wachtreten',schwer:3},
{typ:'geh',ort:'wupperufer',art:'auto',mit:['lakruemeli'],text:'Miras Bahn hängt über der Wupper fest. Fahr hin!',funk:[
 {wer:'mira',t:'Dreiundsechzig Leute an Bord. Es hat drei Grad hier drin, und eine Frau ist im neunten Monat. Ich erzähl seit einer Stunde Witze. Ich hab noch zwei.'},
 {wer:'lakruemeli',t:'Schwester von Seb, halt durch! Ich hab da eine Idee, und sie war im Angebot!'}]},
{typ:'wahl',wer:'mira',frage:'„Entweder ihr kriegt genug Saft zusammen, dass ich bis zur nächsten Station rolle. Oder wir holen alle einzeln über Leitern runter. Entscheidet euch, mir frieren die Pointen ein.“',optionen:[
 {t:'Batterien! Jedes Auto im Tal hat eine.',zu:'batt1'},
 {t:'Leitern! Mike steht schon unten.',zu:'leiter1'}]},
{id:'batt1',typ:'sammeln',ort:'wupperufer',was:'Autobatterien',n:8,r:90,text:'Die Leute machen von selber ihre Motorhauben auf. Sammel ein!'},
{typ:'spiel',spiel:'kabel',titel:'Achtzig Autobatterien und eine Schwebebahn',schwer:2},
{typ:'szene',bilder:[
 {wer:null,t:'Es ruckt. Dann gleitet sie. Ohne Licht, ohne einen Laut, dreiundsechzig Leute über dem schwarzen Fluss. Unten gehen welche mit Taschenlampen mit, wie bei einem Laternenumzug.',ort:'wupperufer',kamera:'drohne',effekt:'zeitlupe'},
 {wer:'lakruemeli',t:'Eine Schwebebahn. Mit Starthilfe. Das glaubt mir im Baumarkt keiner.',ort:'wupperufer',haltung:'jubeln',kamera:'nah'}],zu:'halle1'},
{id:'leiter1',typ:'schalter',ort:'wupperufer',was:'Leiter festhalten',n:5,r:40,sek:110,text:'Fünf Leitern, dreiundsechzig Leute. Keiner fällt. Keiner.'},
{typ:'szene',bilder:[
 {wer:null,t:'Mike trägt sie runter. Einen nach dem anderen. Bei vierzig hört er auf zu zählen. Er sagt zu jedem dasselbe.',ort:'wupperufer',mit:['mike'],haltung:'tragen',kamera:'total'},
 {wer:'mike',t:'Ich hab dich. Musst nicht gucken. Ich hab dich.',ort:'wupperufer',haltung:'tragen',kamera:'nah'},
 {wer:'mira',t:'Dreiundsechzig. Ich geh als Letzte. Und wehe, du trägst mich so sanft wie die anderen, ich hab einen Ruf.',ort:'wupperufer',kamera:'nah'}]},
{id:'halle1',typ:'raum',raum:'halle',text:'Mikes Halle hat die Türen auf'},
{typ:'chillen',raum:'halle',wer:['mike','ayhmed','mira'],sek:35,musik:'szene',text:'Dreihundert Leute, ein Boxring voller Matratzen',zeilen:[
 {wer:'mike',t:'Im Ring schlafen die Kinder. Ist weich. Hab ich oft genug getestet.'},
 {wer:'ayhmed',t:'Draußen stehen neunzig Autos mit laufender Heizung, jeder nimmt drei Leute, ich hab das eingeteilt, alphabetisch, dann nach Schnarchern!'},
 {wer:'mira',t:'Hinten verteilt eine Suppe. Die sagt, sie steht noch in Ernas Heft. Seit 1997. Heute zahlt sie zurück.'},
 {wer:'lakuee',t:'Die Tür stand halt offen.'}]},
{typ:'raus',text:'Draußen halten Wagen ohne Kennzeichen'},
{typ:'szene',wenn:{torben_gnade:true},musik:'spannung',bilder:[
 {wer:'torben',t:'Laküe? Nicht auflegen. Vier Wagen, von hinten, durch die Gasse. In drei Minuten. Diesmal sag ich es EUCH vorher.',ort:'oberbarmen',haltung:'reden',kamera:'nah'},
 {wer:'mike',t:'Ich hab die Gasse mit Hantelbänken zugestellt. Zwei Wagen kommen nicht mehr rein. Und nicht mehr raus.',ort:'halle',mit:['lakuee'],kamera:'halb'}]},
{typ:'halte',wenn:{torben_gnade:true},ort:'halle',sek:45,r:30,mit:['mike'],wellen:[{art:'schlaeger',n:3},{art:'schlaeger',n:3}],text:'Torben hat euch gewarnt, es sind nur halb so viele. Da drin schlafen Kinder. Nicht einen Schritt.',musik:'kampf'},
{typ:'halte',wenn:{torben_gnade:false},ort:'halle',sek:70,r:30,wellen:[{art:'schlaeger',n:4},{art:'schlaeger',n:4},{art:'schlaeger',n:5}],text:'TALWERK will den Stromerzeuger der Halle „sicherstellen“. Da drin schlafen Kinder. Nicht einen Schritt.',musik:'kampf'},
{typ:'szene',wenn:{wohnung:true},musik:'szene',bilder:[
 {wer:null,t:'In deiner neuen Wohnung schläft heute eine Familie, die du nicht kennst. Die Tür stand offen. Erna hatte recht: Dafür ist sie da.',ort:'oelberg',kamera:'nah'}]},
{typ:'geh',ort:'funkturm',art:'flug',text:'Flieg rauf zum Funkturm. Das ganze Tal soll es hören.',musik:'flug',funk:[
 {wer:'seb',t:'Ich krieg dich auf jedes Kofferradio und jedes Autoradio im Tal. Genau eine Minute. Dann orten sie uns.'},
 {wer:'lakuee',t:'Was sagt man denn in einer Minute?'},
 {wer:'seb',t:'Weiß nicht. Was hätte sie gesagt?'}]},
{typ:'spiel',spiel:'funk',titel:'Eine Minute für das ganze Tal',schwer:3},
{typ:'szene',musik:'szene',bilder:[
 {wer:'lakuee',t:'Hier ist einer vom Ölberg. Das Netz ist nicht kaputt. Die haben euch abgestellt. Und zwar, damit ihr heute Nacht glaubt, dass ihr alleine seid.',ort:'funkturm',haltung:'reden',kamera:'nah'},
 {wer:null,t:'In dunklen Küchen, in kalten Autos, in einer Boxhalle hören Leute auf zu reden.',ort:'barmen',kamera:'drohne'},
 {wer:'lakuee',t:'Geht mal zur Tür und klopft gegenüber. Mehr nicht. Und morgen um acht am Döppersberg. Bringt einen Topf mit. Und einen Löffel.',ort:'funkturm',haltung:'reden',kamera:'nah'},
 {wer:null,t:'Dann ist es still. Und dann, erst in einem Haus, dann in einer Straße, dann im ganzen Tal, hört man es klopfen.',ort:'toelleturm',kamera:'drohne'}]},
{typ:'ende',t:'Die Nacht war schwarz. Aber keiner war allein.'}]},

{id:'q28',nr:28,titel:'Alle auf die Straße',haupt:true,geber:'mike',ort:'doeppersberg',lohn:700,schritte:[
{typ:'szene',welt:{strom:false,zeit:'tag',wetter:'klar'},musik:'still',bilder:[
 {wer:null,t:'7:55 Uhr, Döppersberg. Ein riesiger leerer Platz. Und ihr. Mit Töpfen.',ort:'doeppersberg',mit:['lakuee','seb','lakruemeli','ziege','kraehe','ayhmed','mike'],kamera:'drohne'},
 {wer:'kraehe',t:'Ich bin seit sechs Uhr früh wach. Für einen Kochtopf. Ich will, dass das in den Geschichtsbüchern steht.',ort:'doeppersberg',kamera:'nah'},
 {wer:'lakruemeli',t:'Meiner ist Edelstahl. Drei Jahre Garantie auf Geräusch.',ort:'doeppersberg',kamera:'halb'}]},
{typ:'rede',wer:'mike',ort:'doeppersberg',text:'Rede mit Mike',zeilen:[
 {wer:'lakuee',t:'Und wenn keiner kommt?'},
 {wer:'mike',t:'Dann sind wir sieben.'},
 {wer:'lakuee',t:'Sieben gegen TALWERK.'},
 {wer:'mike',t:'Ich hab nicht gesagt, dass es reicht. Ich hab gesagt, dass wir sieben sind. … Warte mal. Hörst du das?'}]},
{typ:'szene',musik:'szene',bilder:[
 {wer:null,t:'Ein Löffel. Irgendwo oben am Ölberg. Dann zehn. Dann läuft ein Scheppern die Treppen herunter, als hätte der Berg selbst einen Topf gefunden.',ort:'oelberg',kamera:'schwenk'},
 {wer:null,t:'Sie kommen aus Vohwinkel und aus Langerfeld. Sie kommen mit Kinderwagen, in Bademänteln, mit Blasmusik. Aus Cronenberg kommt Herr Wuttke auf dem Rasentraktor. Rein dienstlich.',ort:'doeppersberg',kamera:'drohne'},
 {wer:'ayhmed',t:'Das sind Tausende! Ich brauch mehr Parkplätze! ICH BRAUCH MEHR STADT!',ort:'doeppersberg',haltung:'jubeln',kamera:'nah'}]},
{typ:'schalter',ort:'doeppersberg',was:'Lautsprecher aufstellen',n:5,r:60,text:'Krähe braucht Bühne. Stell die Boxen auf.'},
{typ:'spiel',spiel:'mischpult',titel:'Aus zehntausend Töpfen einen Takt machen',schwer:2},
{typ:'szene',wenn:{presse:true},bilder:[
 {wer:null,t:'Viele halten die Zeitung hoch, die Seite mit der Liste. Ihren eigenen Namen haben sie dick eingekreist.',ort:'luise',kamera:'schwenk'},
 {wer:'passant',t:'Elfhundert Euro Schulden, steht hier! Stimmt! Und wisst ihr, was noch stimmt? DIE HABEN MIR ZWEITAUSEND GEKLAUT!',ort:'luise',haltung:'jubeln',kamera:'nah'}]},
{typ:'szene',wenn:{presse:false},bilder:[
 {wer:null,t:'Viele tragen Pappschilder. Kein Spruch darauf, nur ein schwarzer Balken. Und darunter, von Hand geschrieben, der eigene Name.',ort:'luise',kamera:'schwenk'},
 {wer:'passant',t:'Ihr habt mich durchgestrichen, damit mich keiner sieht. Das war lieb. Aber heute will ich gesehen werden.',ort:'luise',haltung:'reden',kamera:'nah'}]},
{typ:'szene',wenn:{waerter_dabei:true},bilder:[
 {wer:'passant',t:'14. Februar, 18 Uhr! Oberbarmen aus! Auf Anweisung! 3. März, 6 Uhr! Ölberg aus! Auf Anweisung!',ort:'laurentius',haltung:'reden',kamera:'nah'},
 {wer:null,t:'Herr Wieden steht mit seinem Buch auf einer Bierbank. Nach der dritten Zeile antworten zehntausend Leute im Chor: „AUF ANWEISUNG!“ Sein Hut sitzt perfekt.',ort:'laurentius',kamera:'schwenk'}]},
{typ:'szene',wenn:{golf_cabrio:true},bilder:[
 {wer:'lakruemeli',t:'Platz da! Führungsfahrzeug! Offenes Verdeck, freie Sicht, Heizung auf den Füßen! Was hab ich gesagt? WERTSTEIGERUNG!',ort:'laurentius',haltung:'jubeln',kamera:'nah'}]},
{typ:'szene',wenn:{kralle_deal:true},bilder:[
 {wer:null,t:'Quer über der Kreuzung stehen Betonsperren. Dann hupt es. Ein Tieflader schiebt sie weg wie Bauklötze. Am Steuer: Kralle.',ort:'laurentius',kamera:'total',effekt:'wackeln'},
 {wer:'kralle',t:'Guckt nicht so! Die Frau schuldet mir acht Monatsgehälter! Ich bin auch ein Opfer! Ein sehr kleines! FAHR ICH JETZT VOR ODER WAS?!',ort:'laurentius',haltung:'reden',kamera:'nah'}]},
{typ:'folge',wer:'schlaeger',von:'luise',nach:'stadthalle',text:'Der Vermummte da hat keinen Topf. Und saubere TALWERK-Stiefel. Schau, wo er hinwill.',musik:'spannung'},
{typ:'szene',bilder:[
 {wer:'schlaeger',t:'Erst wenn sie am Tor stehen. Zwei Flaschen, ein Stein, dann sieht es im Fernsehen aus wie Krieg. Dann unterschreibt die Stadt noch heute.',ort:'stadthalle',haltung:'reden',kamera:'schulter'},
 {wer:null,t:'Vor der Zentrale steht die Polizei in einer Reihe. In der Mitte Brandt. Dahinter das Tor. Darüber, hinter Glas: Stahl.',ort:'talwerk',kamera:'total'},
 {wer:'polizist',t:'Bis hierhin. Bitte. Ich hab Befehle, und ich hab Bauchschmerzen. Machen Sie es mir nicht noch schwerer.',ort:'talwerk',kamera:'nah'}]},
{typ:'wahl',wer:'mike',frage:'Zehntausend Leute hören auf zu trommeln und schauen dich an. Mike steht neben dir: „Sag was, Dicker. Egal was. Die machen das jetzt.“',optionen:[
 {t:'„Alle hinsetzen.“',zu:'sitz1',setze:{demo:'friedlich'}},
 {t:'„Das Tor ist unser Strom. Holt es euch.“',zu:'wild1',setze:{demo:'wild'}}]},
{id:'sitz1',typ:'szene',musik:'still',bilder:[
 {wer:null,t:'Mike setzt sich zuerst. Auf den kalten Asphalt, wie ein Berg, der sich ausruht. Dann zehntausend.',ort:'talwerk',mit:['mike','lakuee','ayhmed','ziege'],haltung:'sitzen',kamera:'drohne'},
 {wer:null,t:'Die Vermummten stehen noch. Zwölf Stück, mit Flaschen in der Hand. Noch nie haben zwölf Leute so allein ausgesehen.',ort:'talwerk',kamera:'total'}]},
{typ:'halte',ort:'talwerk',sek:60,r:35,wellen:[{art:'schlaeger',n:4}],text:'Sitzen bleiben. Nur du stehst auf, wenn einer von denen einem Topf zu nahe kommt.'},
{typ:'rede',wer:'polizist',ort:'talwerk',musik:'szene',text:'Rede mit Brandt',zeilen:[
 {wer:'polizist',t:'Meine Mutter sitzt da hinten. Dritte Reihe, roter Topf.'},
 {wer:'lakuee',t:'Setzen Sie sich dazu.'},
 {wer:'polizist',t:'Ich hab die ganze Nacht gelesen. Jede Seite. … Kollegen? Helme ab. Wir machen das Tor auf. Mit dem Schlüssel, wie anständige Leute.'}],zu:'drin'},
{id:'wild1',typ:'kampf',ort:'talwerk',gegner:[{art:'schlaeger',n:8,name:'Werkschutz'}],mit:['mike','ayhmed'],text:'Brandt nimmt ihre Leute zur Seite. Der Werkschutz bleibt stehen. Sein Fehler.',musik:'kampf'},
{typ:'schalter',ort:'talwerk',was:'Torflügel aushebeln',n:3,r:35,text:'Zehntausend schieben. Du ziehst die Riegel.'},
{typ:'szene',musik:'dunkel',bilder:[
 {wer:null,t:'Das Tor fällt. Es klingt großartig. Dann hört man unter dem Jubel jemanden schreien.',ort:'talwerk',kamera:'total',effekt:'wackeln'},
 {wer:'seb',t:'Ist nur der Arm! Nur der Arm. Drück da drauf. … Ich wollte halt mit schieben.',ort:'talwerk',haltung:'liegen',kamera:'nah'},
 {wer:'lakuee',t:'Ich hab das gesagt. „Holt es euch.“ Das war ich.',ort:'talwerk',haltung:'traurig',kamera:'nah'},
 {wer:'seb',t:'Ja. Und jetzt geh rein, damit es sich gelohnt hat, du Idiot.',ort:'talwerk',haltung:'liegen',kamera:'nah'}]},
{id:'drin',typ:'raum',raum:'talwerk',text:'Geh rein zu Dr. Stahl'},
{typ:'szene',musik:'spannung',bilder:[
 {wer:'stahl',t:'Wissen Sie, was da draußen steht? Zehntausend Leute, die morgen wieder streiten. Um Parkplätze. Um Lärm. Ich habe sie nie auseinandergebracht. Ich habe es nur abgerechnet.',raum:'talwerk',mit:['lakuee'],haltung:'reden',kamera:'nah'},
 {wer:'lakuee',t:'Die sitzen seit gestern beieinander in der Küche. Sie haben denen das beigebracht. Danke dafür.',raum:'talwerk',kamera:'nah'},
 {wer:'stahl',t:'Der Strom des ganzen Tals ist nicht weg. Ich habe ihn nur … umgezogen. TALWÄCHTER. Aufwachen.',raum:'talwerk',kamera:'nah',effekt:'wackeln'}]},
{typ:'raus',text:'Der Boden bebt. Raus!'},
{typ:'jagd',ort:'mirke',n:3,m:2300,text:'Der ganze Fuhrpark rollt auf die Leute zu. Hup, was das Zeug hält, und zieh sie weg!',musik:'spannung',ruf:'Sie haben angebissen. Alle.',weg:'Und plötzlich drehen sie um. Freiwillig. Das ist kein gutes Zeichen.'},
{typ:'ende',t:'Über Uellendahl steht etwas auf. Es ist höher als die Kirche.'}]},

{id:'q29',nr:29,titel:'Talwächter',haupt:true,geber:'seb',ort:'seb_bude',lohn:2000,schritte:[
{typ:'szene',welt:{strom:false,zeit:'nacht',wetter:'nebel'},musik:'dunkel',bilder:[
 {wer:null,t:'Uellendahl. Jeder Schritt lässt im ganzen Tal die Tassen klirren. In seiner Brust leuchtet es, warm und gelb, wie tausend Küchenfenster.',ort:'uellendahl',kamera:'boden',effekt:'wackeln'},
 {wer:'ziege',t:'Das ist kein Herz. Das ist unser Licht.',ort:'uellendahl',mit:['lakuee'],kamera:'nah'}]},
{typ:'raum',raum:'seb_bude',text:'Seb hat den Anzug auf dem Tisch'},
{typ:'rede',wenn:{seb_vergeben:true},wer:'seb',raum:'seb_bude',haltung:'schrauben',musik:'szene',text:'Rede mit Seb',zeilen:[
 {wer:'seb',t:'Der alte Code von mir steckt da drin. Saubere Klammern, weißt du noch? Und genauso stur wie ich. Es kann nur schlucken. Es kann nicht kauen.'},
 {wer:'lakuee',t:'Heißt?'},
 {wer:'seb',t:'Der hat den Strom vom ganzen Tal im Bauch. Wenn ich die Leitungen aufmache und alle gleichzeitig alles einschalten, saugen wir ihn leer. Mit Waffeleisen, Bruder. Mit WAFFELEISEN.'},
 {wer:'seb',t:'Du hast mir das damals verziehen, da hab ich es noch nicht mal selber gekonnt. Hier, innen im Kragen. Da hab ich alle unsere Namen reingelötet. Ernas fehlt noch. Den machst du.'}]},
{typ:'rede',wenn:{seb_vergeben:false},wer:'seb',raum:'seb_bude',haltung:'schrauben',musik:'szene',text:'Rede mit Seb',zeilen:[
 {wer:'seb',t:'Du hast nie gesagt, dass es wieder gut ist. Musst du auch jetzt nicht. Aber der alte Code von mir steckt da drin, und ich weiß, wo er wehtut.'},
 {wer:'seb',t:'Der kann nur schlucken. Wenn ich die Leitungen aufmache und das ganze Tal alles gleichzeitig einschaltet, saugen wir ihn leer. Föhn, Herd, Waffeleisen. Alles.'},
 {wer:'lakuee',t:'Seb. Das im Kragen. Sind das unsere Namen?'},
 {wer:'seb',t:'Ja. Ernas auch. Meinen hab ich weggelassen.'},
 {wer:'lakuee',t:'Gib den Lötkolben. Den mach ich selber rein.'}]},
{typ:'spiel',spiel:'loeten',titel:'Der letzte Name im Kragen',schwer:2},
{typ:'raus',text:'Raus. Anzug an.'},
{typ:'wahl',wer:'mike',frage:'Draußen warten alle. Ayhmed hat einen Helm auf, der eindeutig ein Nudelsieb ist. „Wie machen wir es?“, fragt Mike. „Und sag nichts Dummes.“',optionen:[
 {t:'„Ich flieg allein. Ich beerdige keinen mehr.“',zu:'solo1'},
 {t:'„Alle. Jeder auf seinen Berg.“',zu:'alle1'}]},
{id:'solo1',typ:'geh',ort:'uellendahl',art:'flug',text:'Flieg allein zum Talwächter',musik:'flug',funk:[
 {wer:'mike',t:'Das war das Dumme.'},
 {wer:'lakuee',t:'Bleibt da unten. Bitte.'},
 {wer:'ayhmed',t:'Hallo? Hallo? Ich hör dich ganz schlecht, ich steig gerade ins Auto!'}]},
{typ:'kampf',ort:'uellendahl',gegner:[{art:'schlaeger',n:7,name:'Leibwache'}],text:'Lande und räum seine Leibwache weg. Allein.',musik:'kampf'},
{typ:'szene',bilder:[
 {wer:null,t:'Er schlägt nicht mal richtig zu. Er wischt dich weg. Himmel, Dach, Himmel, Asphalt.',ort:'uellendahl',mit:['lakuee'],haltung:'liegen',kamera:'boden',effekt:'zeitlupe'},
 {wer:null,t:'Dann eine Hand. Groß, ruhig. Du kennst sie.',ort:'uellendahl',mit:['mike'],kamera:'schulter'},
 {wer:'mike',t:'Du beerdigst keinen mehr. Gut. WIR AUCH NICHT. Steh auf. Die anderen stehen schon auf ihren Bergen, du warst der Einzige, der es nicht mitgekriegt hat.',ort:'uellendahl',haltung:'reden',kamera:'nah'}],zu:'ruf'},
{id:'alle1',typ:'rennen',punkte:['nordpark','engelnberg','uellendahl'],sek:120,art:'flug',text:'Setz die Freunde auf ihren Hügeln ab. Ja, auch den Lord. Ja, auch wenn er schreit.',musik:'flug'},
{typ:'szene',bilder:[
 {wer:'kraehe',t:'HÖHENANGST IST EINE FORM VON MAJESTÄT! … Nordpark besetzt. Der Lord steht. Die Knie nicht.',ort:'nordpark',haltung:'jubeln',kamera:'nah'},
 {wer:'ayhmed',t:'Engelnberg steht! Ich hab noch elf Leute mitgebracht! Frag nicht, woher, die waren einfach da!',ort:'engelnberg',haltung:'jubeln',kamera:'nah'},
 {wer:'lakruemeli',t:'Lichtscheid. Ich hab vierzig Heizlüfter hier. Vierzig! Ich hab immer gewusst, dass ich die mal brauche!',ort:'lichtscheid',haltung:'jubeln',kamera:'nah'}]},
{id:'ruf',typ:'schalter',ort:'uellendahl',was:'Leitung aufreißen',n:4,r:70,sek:120,text:'Vier Leitungen führen zum Talwächter. Seb sagt, er hält sie zwei Minuten offen. Echte zwei Minuten.',musik:'spannung'},
{typ:'spiel',spiel:'mischpult',titel:'„Schaltet alles ein!“ Das ganze Tal auf einen Schlag',schwer:2},
{typ:'szene',musik:'szene',bilder:[
 {wer:'mira',t:'Achtung, eine Durchsage an alle Haushalte. Föhn an. Herd an. Weihnachtsbeleuchtung an. Wer ein Waffeleisen hat: Das ist Ihr Moment.',ort:'doeppersberg',haltung:'reden',kamera:'nah'},
 {wer:null,t:'In Barmen geht ein Fenster an. Dann drei. In seiner Brust flackert es.',ort:'barmen',kamera:'drohne',effekt:'blitz'}]},
{typ:'kampf',ort:'uellendahl',gegner:[{art:'boss',n:1,name:'TALWÄCHTER'}],mit:['mike','ayhmed','ziege'],text:'Hol das Licht zurück. Jeder Treffer ist ein Stadtteil.',musik:'boss'},
{typ:'szene',musik:'szene',bilder:[
 {wer:null,t:'Er bleibt stehen. In seiner Brust ist noch ein einziges Licht. Klein und gelb. Dann lässt er es los.',ort:'uellendahl',kamera:'nah',effekt:'zeitlupe'},
 {wer:null,t:'Er kippt langsam, wie ein müder alter Turm, auf einen leeren Parkplatz. Es staubt. Dann schreit das ganze Tal.',ort:'uellendahl',kamera:'total',effekt:'wackeln'},
 {wer:'ziege',t:'Armer Kerl. Der konnte ja nichts dafür, was sie ihm zu fressen gegeben haben.',ort:'uellendahl',kamera:'nah'},
 {wer:'lakruemeli',t:'Leute. LEUTE! Kommt mal in den Brustkorb. Hier drin ist es warm. Und hier liegen … Zehner. Hunderte. Alle Zehnernüsse der Welt. Ich hab es euch GESAGT!',ort:'uellendahl',haltung:'jubeln',kamera:'nah'}]},
{typ:'raum',raum:'talwerk',text:'In der Zentrale brennt keine Lampe. Stahl ist noch da.'},
{typ:'rede',wer:'stahl',raum:'talwerk',haltung:'sitzen',musik:'still',text:'Rede mit Dr. Stahl',zeilen:[
 {wer:'stahl',t:'Es ist kalt hier drin.'},
 {wer:'lakuee',t:'Ja. So ist das ohne Strom.'},
 {wer:'stahl',t:'Und jetzt? Schlagen Sie mich? Ihre Freunde da unten würden applaudieren.'},
 {wer:'lakuee',t:'Eine Frau, die Sie nie getroffen haben, hat bei Ihnen in der Akte gestanden. „Zahlt aus Angst.“ Die hätte Ihnen jetzt eine Decke gegeben. Danach hätte sie Sie zur Schnecke gemacht.'},
 {wer:'lakuee',t:'Ich hab nur die Decke. Den Rest macht Frau Brandt.'}]},
{typ:'spiel',spiel:'sicherung',titel:'Der Hauptschalter',schwer:1},
{typ:'szene',welt:{strom:true,wetter:'klar'},musik:'sieg',bilder:[
 {wer:null,t:'Oberbarmen. Barmen. Elberfeld. Sonnborn. Vohwinkel. Es läuft durchs Tal wie ein Streichholz an einer Schnur.',ort:'toelleturm',kamera:'drohne',effekt:'blitz'},
 {wer:null,t:'Ganz oben am Ölberg geht ein Küchenfenster an. Du hattest vergessen, die Lampe auszumachen. Sie steht noch genauso, wie Erna sie hingedreht hat.',ort:'bude',kamera:'nah'},
 {wer:'lakuee',t:'Licht ist an, Erna.',raum:'talwerk',kamera:'nah'}]},
{typ:'raus',text:'Geh zu deinen Leuten'},
{typ:'ende',t:'Der Talwächter ist gefallen. Das Tal gehört wieder denen, die drin wohnen.'}]},

{id:'q30',nr:30,titel:'Wuppertal lebt',haupt:true,geber:'lakruemeli',ort:'oelberg',lohn:5000,schritte:[
{typ:'szene',welt:{strom:true,zeit:'tag',wetter:'klar'},musik:'chill',bilder:[
 {wer:null,t:'Am nächsten Morgen spricht niemand von einem Fest. Es stehen nur plötzlich überall Tische auf der Straße. Und vor Ernas Tür ein nagelneuer Topf, mit Schleife. „Erledigt“, steht auf dem Zettel.',ort:'oelberg',kamera:'drohne'},
 {wer:'kraehe',t:'Es ist hell. Ich bin wach. Freiwillig. Ein Wunder geschieht, und der Lord ist Zeuge.',ort:'oelberg',mit:['lakuee','seb','lakruemeli'],haltung:'rauchen',kamera:'nah'},
 {wer:'lakruemeli',t:'Dreihundert Gäste, null Bratwurst. Laküe, komm. Es ist so weit. Wir gehen einkaufen.',ort:'oelberg',kamera:'nah'}]},
{typ:'szene',wenn:{golf_name:'Gudrun'},bilder:[
 {wer:null,t:'Gudrun steht frisch gewaschen vor der Tür. An der Scheibe klebt ein Schild: „Heldin. Bitte nicht abschleppen.“ Ayhmed hat unterschrieben.',ort:'oelberg',mit:['lakruemeli','ayhmed'],kamera:'halb'},
 {wer:'lakruemeli',t:'Sie ist heute Morgen beim ersten Mal angesprungen. Beim ERSTEN Mal! Sie wusste, dass gefeiert wird.',ort:'oelberg',haltung:'jubeln',kamera:'nah'}]},
{typ:'szene',wenn:{golf_name:'Blitz'},bilder:[
 {wer:null,t:'Der Blitz steht vor der Tür, mit Lichterkette um die Stoßstange. Sie hängt an der Autobatterie. Alles hängt an der Autobatterie. Es riecht leicht verschmort.',ort:'oelberg',mit:['lakruemeli'],kamera:'halb'},
 {wer:'lakruemeli',t:'Von null auf hundert in … irgendwann! Aber guck, wie er LEUCHTET!',ort:'oelberg',haltung:'jubeln',kamera:'nah'}]},
{typ:'raum',raum:'markt',text:'Einmal alles, bitte'},
{typ:'spiel',spiel:'einkaufen',titel:'Dreihundert Gäste, ein Lakrümeli, vierzig Sonderangebote',schwer:2},
{typ:'raus',text:'Vier Einkaufswagen. Eine Treppe. Viel Glück.'},
{typ:'szene',wenn:{kaution:'mike'},bilder:[
 {wer:null,t:'Beim Tischeschleppen drückt dir jemand eine Tüte in die Hand. Darin liegt Mikes Gürtel. Und eine Liste: hundertzwölf Namen, jeder hat ein paar Euro gegeben.',ort:'halle',mit:['mike','lakuee'],kamera:'nah'},
 {wer:'mike',t:'Ich hab da was im Auge. In beiden. Das ist der Grill. … Komm her, Dicker.',ort:'halle',haltung:'traurig',kamera:'nah'}]},
{typ:'szene',wenn:{kaution:'ayhmed'},bilder:[
 {wer:null,t:'Um die Ecke biegt Ilse, frisch lackiert, gezogen von vierzig Leuten mit einem Seil. Alle, die ihr Auto wiederhaben. Sie haben zusammengelegt.',ort:'abschlepp',mit:['ayhmed','lakuee'],kamera:'total'},
 {wer:'ayhmed',t:'Ich … ihr … Bruder, mach ein Foto. Ich hab gerade keine Wörter. Das ist mir noch NIE passiert. Siehst du? Jetzt gehen sie wieder. Danke. DANKE!',ort:'abschlepp',haltung:'jubeln',kamera:'nah'}]},
{typ:'szene',wenn:{torben_gnade:true},bilder:[
 {wer:null,t:'Hinter dem Haus steht einer an der Spüle und wäscht dreihundert Teller. Keiner hat ihn gebeten. Keiner hat ihn weggeschickt.',ort:'oelberg',mit:['torben'],haltung:'schrauben',kamera:'halb'},
 {wer:'lakruemeli',t:'Torben! Du hast da noch Senf am Rand! … Wegen dir fehlt mir eine Milz, das vergess ich nicht. Hier ist Kaffee. Setz dich. Und diesmal trinkst du aus.',ort:'oelberg',mit:['torben'],haltung:'reden',kamera:'nah'}]},
{typ:'szene',wenn:{torben_gnade:false},bilder:[
 {wer:'polizist',t:'Torben hat ausgesagt. Alles, gegen Stahl, auch gegen sich selbst. Das hier soll ich Ihnen geben.',ort:'oelberg',mit:['lakuee'],kamera:'nah'},
 {wer:null,t:'Ein Zettel: „Der Kaffee hier ist furchtbar. Ich trink ihn jedes Mal aus.“ Du steckst ihn ein. Du weißt noch nicht, wohin damit. Das ist in Ordnung.',ort:'oelberg',kamera:'nah'}]},
{typ:'szene',wenn:{demo:'friedlich'},bilder:[
 {wer:null,t:'Hauptkommissarin Brandt kommt mit ihrer Mutter und dem roten Topf. Nach einer Stunde tanzt die Mutter. Nach zwei Stunden Brandt.',ort:'luise',mit:['polizist'],haltung:'tanzen',kamera:'halb'},
 {wer:'polizist',t:'Das haben Sie nie gesehen.',ort:'luise',haltung:'tanzen',kamera:'nah'}]},
{typ:'szene',wenn:{demo:'wild'},bilder:[
 {wer:null,t:'Vor der alten Zentrale fegt ihr Scherben. Seit sieben Uhr, alle zusammen. Seb dirigiert mit dem Gipsarm. Keiner hat euch dazu verdonnert.',ort:'talwerk',mit:['lakuee','mike','seb'],kamera:'total'},
 {wer:'seb',t:'Wir haben es kaputt gemacht, wir machen es sauber. Unterschreibst du mir jetzt endlich den Gips? Und nicht wieder „Idiot“.',ort:'talwerk',haltung:'sitzen',kamera:'nah'}]},
{typ:'wahl',wer:'passant',frage:'Jule von der Zeitung kommt angerannt: „Im Opernhaus wartet die halbe Stadt! Die wollen den Mann sehen, der das Licht angemacht hat!“ Hinten im Hof schmeißt Ziege gerade den Grill an.',optionen:[
 {t:'Ins Opernhaus. Aber nicht allein.',zu:'oper1'},
 {t:'Im Hof bleiben. Da brennt gleich was an.',zu:'hof1'}]},
{id:'oper1',typ:'szene',musik:'szene',bilder:[
 {wer:null,t:'Ausverkauft, sagt der Mann an der Tür. Dann sieht er euch und räumt die erste Reihe. Du gehst auf die Bühne. Es ist sehr hell. Es ist sehr still.',ort:'opernhaus',mit:['lakuee'],kamera:'total'},
 {wer:'lakuee',t:'Ich hab kein Licht angemacht. Ich kann nicht mal eine Birne wechseln. Das waren die da. SEB! LAKRÜMELI! ZIEGE! KRÄHE! AYHMED! MIKE! Kommt hoch, sonst hol ich euch!',ort:'opernhaus',haltung:'reden',kamera:'nah'},
 {wer:'kraehe',t:'Endlich. Eine Bühne in meiner Größe.',ort:'opernhaus',mit:['seb','mike','ayhmed','ziege'],haltung:'jubeln',kamera:'schwenk'}]},
{typ:'spiel',spiel:'mischpult',titel:'Das Opernhaus peitschen',schwer:2,zu:'tuer'},
{id:'hof1',typ:'chillen',ort:'oelberg',wer:['ziege','seb','mike','lakruemeli'],sek:40,musik:'chill',text:'Im Hof, beim Grill',zeilen:[
 {wer:'ziege',t:'Die Oper hat angerufen. Ich hab gesagt, du bist im Garten.'},
 {wer:'mike',t:'Du hättest berühmt werden können.'},
 {wer:'lakuee',t:'Hier kennt mich jeder. Reicht.'},
 {wer:'seb',t:'Weißt du noch, der erste Abend? Kein Strom, Erna mit im Dunkeln, und du sagst: „Wird schon.“'},
 {wer:'lakruemeli',t:'Und, wurde es?'},
 {wer:'lakuee',t:'Dreh mal die Wurst um.'}]},
{typ:'spiel',spiel:'kochen',titel:'Dreihundert Würste, keine Panik',schwer:2},
{id:'tuer',typ:'raum',raum:'bude',welt:{zeit:'abend'},musik:'traurig',text:'Geh kurz hoch. Allein. In ihre Küche.'},
{typ:'szene',wenn:{erna_brief:false},bilder:[
 {wer:null,t:'Du wäschst dir die Hände. Dann machst du den Umschlag auf. „Mein lieber Junge. Du hast mich bestimmt lange mit dir rumgetragen. Hat es in der Tasche nicht gedrückt?“',raum:'bude',mit:['lakuee'],haltung:'sitzen',kamera:'nah'},
 {wer:null,t:'„Es war nicht die Bank bei der Polizei, falls du das denkst. Das Herz war schon lange müde. Es war nur nie allein, seit ihr da seid. Ihr wart das schönste Geräusch, das diese Wand je hatte.“',raum:'bude',kamera:'halb'},
 {wer:null,t:'„Ich weiß nicht, ob das Licht wieder an ist, wenn du das liest. Aber ich kenn euch ja. Deine Erna.“',raum:'bude',kamera:'nah'},
 {wer:'lakuee',t:'Ist an. Ist alles an.',raum:'bude',haltung:'sitzen',kamera:'nah'}]},
{typ:'szene',wenn:{erna_brief:true},bilder:[
 {wer:null,t:'Du willst den Brief rahmen. Als du ihn umdrehst, steht hinten noch was. Natürlich steht hinten noch was.',raum:'bude',mit:['lakuee'],haltung:'sitzen',kamera:'nah'},
 {wer:null,t:'„PS: Stell meine Tassen nicht in den Schrank. Und deck immer für einen mehr, als ihr seid. Für den, der noch klingelt.“',raum:'bude',kamera:'nah'},
 {wer:null,t:'Es klingelt.',raum:'bude',kamera:'total'},
 {wer:'mike',t:'Dicker? Wo bleibst du? Unten fangen sie ohne dich an. Also, sie fangen nicht an. Weil du nicht da bist.',raum:'bude',haltung:'reden',kamera:'nah'}]},
{typ:'szene',wenn:{wohnung:true},musik:'szene',bilder:[
 {wer:null,t:'Hinter der Keksdose klemmt noch ein Schildchen, in Ernas Schrift, für deine neue Tür: „Klingel klemmt. Einfach reinkommen.“',raum:'bude',mit:['lakuee'],kamera:'nah'}]},
{typ:'raus',text:'Geh runter. Sie warten.',welt:{zeit:'nacht'}},
{typ:'chillen',ort:'toelleturm',wer:['seb','lakruemeli','ziege','kraehe','ayhmed','mike'],sek:60,musik:'chill',text:'Oben am Toelleturm. Alle. Das ganze Tal unter euch, und es leuchtet.',zeilen:[
 {wer:'ayhmed',t:'Ich hab ausgerechnet, wie viele Lampen das sind. Es sind viele.'},
 {wer:'kraehe',t:'All das, meine Untertanen, ist … ach, wisst ihr was? Das gehört heute allen.'},
 {wer:'ziege',t:'Sieht von hier aus wie ein Beet.'},
 {wer:'mike',t:'Und jetzt? Was machen wir morgen?'},
 {wer:'lakruemeli',t:'Morgen gibt es Heizlüfter im Angebot.'},
 {wer:'seb',t:'Ich bau den Anzug auseinander. Oder größer. Weiß noch nicht.'},
 {wer:'lakuee',t:'Morgen machen wir gar nichts. Morgen stehen wir auf und sind einfach alle noch da.'},
 {wer:'mike',t:'Das ist der beste Plan, den du je hattest.'}]},
{typ:'szene',musik:'abspann',bilder:[
 {wer:null,t:'Sieben Leute auf einer Mauer. Sechs Tassen, ein Senfglas. Und ein Becher am Rand, der keinem gehört. Schwarz. Er dampft.',ort:'toelleturm',mit:['lakuee','seb','lakruemeli','ziege','kraehe','ayhmed','mike'],haltung:'sitzen',kamera:'halb'},
 {wer:'mike',t:'HAHAHAHA!',ort:'toelleturm',haltung:'jubeln',kamera:'nah',effekt:'wackeln'},
 {wer:null,t:'Im ganzen Tal gehen die Autoalarme an. Heute beschwert sich keiner.',ort:'barmen',kamera:'drohne'},
 {wer:null,t:'Unten fährt die Schwebebahn. In jedem Fenster brennt Licht.',ort:'doeppersberg',kamera:'drohne'},
 {wer:null,t:'Chroniken von Wuppertal.',ort:'toelleturm',kamera:'drohne',effekt:'zeitlupe'}]},
{typ:'ende',t:'Das Licht bleibt an.',musik:'abspann'}]},
// ─────────────────────────── NEBENQUESTS ───────────────────────────
{id:'n13',titel:'Mike lacht nicht',haupt:false,ab:21,geber:'mike',ort:'halle',lohn:300,schritte:[
{typ:'raum',raum:'halle',text:'Seit drei Tagen hat in der Halle keiner Mike lachen gehört. Die Nachbarn machen sich Sorgen.'},
{typ:'rede',wer:'mike',raum:'halle',haltung:'sitzen',text:'Rede mit Mike',zeilen:[
 {wer:'mike',t:'In der Kasse fürs neue Dach fehlen achthundert Euro. Ich weiß auch, wer. Jannik, zwanzig, trainiert seit einem Jahr hier. Er hat sie genommen und kommt trotzdem jeden Tag. Pünktlich.'},
 {wer:'lakuee',t:'Und was machst du?'},
 {wer:'mike',t:'Ich halt ihm den Sandsack und warte. Wenn ich es sage, ist er ein Dieb. Wenn er es sagt, ist er einer, der einen Fehler gemacht hat. Das ist ein Unterschied fürs ganze Leben.'}]},
{typ:'wahl',wer:'mike',frage:'„Aber ich kann bald nicht mehr, Dicker. Das drückt mir aufs Lachen. Was würdest du tun?“',optionen:[
 {t:'Ich red mit Jannik. Unter vier Augen.',zu:'red1'},
 {t:'Warte weiter. Ich warte mit.',zu:'wart1'}]},
{id:'red1',typ:'rede',wer:'passant',raum:'halle',haltung:'boxen',text:'Rede mit Jannik',zeilen:[
 {wer:'lakuee',t:'Mike hat seit drei Tagen nicht gelacht. Weißt du zufällig, warum?'},
 {wer:'passant',t:'… Er weiß es? Und hält mir trotzdem den Sack?'},
 {wer:'lakuee',t:'Der hält noch ganz andere Sachen. Geh hin. Er beißt nicht. Er hebt höchstens.'}],zu:'sagt1'},
{id:'wart1',typ:'spiel',spiel:'boxen',titel:'Sparring mit Mike. Eine Runde, zwei Runden, bis die Tür aufgeht.',schwer:1},
{id:'sagt1',typ:'szene',musik:'szene',bilder:[
 {wer:'passant',t:'Mike. Ich war das. Mit der Kasse. Die Heizung daheim war abgestellt, und … ich zahl es zurück. Jeden Cent.',raum:'halle',mit:['mike'],haltung:'traurig',kamera:'nah'},
 {wer:'mike',t:'Ich weiß. Du machst ab jetzt die Kasse.',raum:'halle',kamera:'nah'},
 {wer:'passant',t:'… Ich? Ausgerechnet ich?',raum:'halle',kamera:'nah'},
 {wer:'mike',t:'Du bist der Einzige hier, bei dem ich sicher weiß, dass er es nie wieder tut.',raum:'halle',haltung:'reden',kamera:'nah'},
 {wer:null,t:'Und dann lacht Mike. Draußen geht ein Autoalarm an. Dann noch einer. Dann ganz Oberbarmen.',ort:'oberbarmen',kamera:'total',effekt:'wackeln'}]},
{typ:'raus',text:'Raus. Bei dem Lärm versteht man eh kein Wort mehr'},
{typ:'ende',t:'Mike lacht wieder. Die Nachbarn beschweren sich wieder. Alles gut.'}]},

{id:'n14',titel:'Drei Etagen Buttercreme',haupt:false,ab:24,geber:'mike',ort:'halle',lohn:250,schritte:[
{typ:'raum',raum:'halle',text:'Mike hat „Notfall“ geschrieben. Und ein Tortenbild geschickt.'},
{typ:'szene',musik:'chill',bilder:[
 {wer:null,t:'Mitten im Ring steht Mike. Mit Schürze, Spritzbeutel und dem Blick eines Mannes vor dem Titelkampf.',raum:'halle',mit:['mike'],kamera:'total'},
 {wer:'mike',t:'Heute vor zehn Jahren hab ich hier aufgeschlossen. Ich hab gesagt, ich kümmer mich um den Kuchen. Alle dachten, ich kauf einen. ICH AUCH. Und jetzt brauch ich eine dritte Hand.',raum:'halle',haltung:'reden',kamera:'nah'}]},
{typ:'spiel',spiel:'kochen',titel:'Die dritte Etage. Mike hält die Luft an.',schwer:2},
{typ:'raus',text:'Drei Etagen durch eine normale Tür. Seitlich. Seitlich!'},
{typ:'geh',ort:'opernhaus',art:'auto',mit:['mike'],sek:240,text:'Bring Mike und die Torte zur Feier am Opernhaus. Die Creme wird weich.',funk:[
 {wer:'mike',t:'Kurve. KURVE. Ich hab sie. Ich hab sie. … Ich hab Creme im Ohr.'},
 {wer:'lakuee',t:'Du hast Leute auf die Bretter geschickt, die doppelt so breit waren.'},
 {wer:'mike',t:'Die haben auch nicht gewackelt! Dicker, da kommt Kopfsteinpflaster. Fahr, als würdest du schlafen!'}]},
{typ:'szene',bilder:[
 {wer:'schlaeger',t:'Na, Großer? Süßes Törtchen. Lass mal probieren.',ort:'opernhaus',mit:['mike'],haltung:'reden',kamera:'halb'},
 {wer:null,t:'Er steckt den Finger rein. In die zweite Etage. Mike stellt die Torte ab. Sehr, sehr vorsichtig.',ort:'opernhaus',kamera:'nah',effekt:'zeitlupe'}]},
{typ:'kampf',ort:'opernhaus',gegner:[{art:'schlaeger',n:4,name:'Tortenfinger'}],mit:['mike'],text:'Du musst eigentlich gar nichts machen. Steh vor der Torte.',musik:'kampf'},
{typ:'chillen',ort:'opernhaus',wer:['mike'],sek:30,musik:'chill',text:'Das Stück mit dem Fingerabdruck',zeilen:[
 {wer:'mike',t:'Das mit dem Finger ess ich. Ist mein Stück. Hab ich verteidigt.'},
 {wer:'lakuee',t:'Zehn Jahre Halle. Bist du stolz?'},
 {wer:'mike',t:'Auf die Halle? Geht so. Auf die Leute. Und auf Eimer sieben. … Und auf die Marzipanrose. Sag ehrlich. Sieht man, dass es eine Rose ist?'},
 {wer:'lakuee',t:'Man sieht, dass es eine Faust ist.'},
 {wer:'mike',t:'HAHAHA! Ja! JA! Das ist eine Faust!'}]},
{typ:'ende',t:'Zehn Jahre Mikes Halle. Kein Krümel übrig. Doch, einer. Im Ohr.'}]},

// Muss vor q26 spielbar sein (bis:25). Danach greift über erna_tot die kurze Erinnerungsfassung.
{id:'n15',titel:'Kaffeefahrt mit Erna',haupt:false,ab:18,bis:25,geber:'erna',ort:'bude',lohn:200,schritte:[
{typ:'szene',wenn:{erna_tot:true},musik:'traurig',zu:'schluss',bilder:[
 {wer:null,t:'In Ernas Schrank findest du eine Heizdecke. Daran ein Zettel: „Dem Gauner aus Lüttringhausen für minus fünfzig Euro abgehandelt. Er hat MIR was gegeben. Schönster Nachmittag seit Langem.“',ort:'bude',mit:['lakuee'],haltung:'sitzen',kamera:'nah'},
 {wer:'lakuee',t:'Minus fünfzig. … Natürlich, Erna.',ort:'bude',kamera:'nah'}]},
{typ:'rede',wer:'erna',ort:'bude',text:'Rede mit Oma Erna',zeilen:[
 {wer:'erna',t:'Da. „Gratis-Kaffeefahrt mit Überraschung.“ Die Frau Schmitz aus dem Zweiten ist mit einer Heizdecke für 1.999 Euro zurückgekommen. Und die hat Fußbodenheizung.'},
 {wer:'lakuee',t:'Soll ich da hin und denen was erzählen?'},
 {wer:'erna',t:'Nein. ICH fahr da hin. Du bist heute mein Enkel, du trägst meine Tasche und guckst doof. Kannst du doof gucken? … Ja. Sehr gut.'}]},
{typ:'geh',ort:'luettringhausen',art:'auto',mit:['erna'],text:'Fahr Oma Erna zur „Kaffeefahrt“ nach Lüttringhausen',musik:'auto',funk:[
 {wer:'erna',t:'Wenn ich „Ach, die Jugend“ sage, sammelst du die Verträge ein. Wenn ich „Mein Blutdruck“ sage, rennst du.'},
 {wer:'lakuee',t:'Und was ist in der Tasche?'},
 {wer:'erna',t:'Ein Ziegelstein. Man weiß ja nie.'}]},
{typ:'szene',musik:'szene',bilder:[
 {wer:'passant',t:'Und diese magnetische Vital-Decke, gnädige Frau, NUR HEUTE für 1.999 Euro!',ort:'luettringhausen',haltung:'reden',kamera:'nah'},
 {wer:'erna',t:'Oh, wie schön. Ich hör so schlecht. Neunzehn Euro?',ort:'luettringhausen',haltung:'sitzen',mit:['lakuee'],kamera:'nah'},
 {wer:null,t:'Vierzig Minuten später. Der Verkäufer schwitzt. Er hat sein Jackett ausgezogen. Er ist bei zwölf Euro und weiß nicht mehr, wie er da hingekommen ist.',ort:'luettringhausen',kamera:'total'},
 {wer:'erna',t:'Und was geben Sie mir, wenn ich sie MITNEHME? Die ist doch schwer. … Ach, die Jugend!',ort:'luettringhausen',haltung:'reden',kamera:'nah'}]},
{typ:'sammeln',ort:'luettringhausen',was:'Unterschriebene Kaufverträge',n:5,r:40,text:'Das war das Zeichen! Sammel die Verträge der anderen Gäste ein, während Erna verhandelt.'},
{typ:'flucht',sterne:1,text:'„Mein Blutdruck!“ Jetzt aber weg. Erna sitzt schon im Auto und hupt.',musik:'auto'},
{typ:'chillen',ort:'bude',wer:['erna'],sek:35,musik:'chill',text:'Auf der Treppe, mit Decke',zeilen:[
 {wer:'erna',t:'Minus fünfzig Euro. Er hat mir was gezahlt, damit ich gehe. Das schreib ich mir auf.'},
 {wer:'lakuee',t:'Du bist eine Verbrecherin, Erna.'},
 {wer:'erna',t:'Ich bin eine alte Frau. Das ist viel gefährlicher, weil es keiner ernst nimmt. … Nimm ein Stück Decke. Sie heizt wirklich. Ärgerlich.'}]},
{id:'schluss',typ:'ende',t:'Eine Heizdecke für minus fünfzig Euro. Das macht ihr keiner nach.'}]},

{id:'n16',titel:'Das Sofa muss auf den Berg',haupt:false,ab:21,geber:'seb',ort:'luise',lohn:200,schritte:[
{typ:'szene',wenn:{couch:'seb'},musik:'chill',bilder:[
 {wer:'seb',t:'Das ist die Couch, auf der du bei mir gepennt hast. Die hat jetzt eine Kuhle in deiner Form. Wegschmeißen kann ich die nicht, das wäre wie Rausschmeißen.',ort:'luise',mit:['lakuee','mike','ayhmed'],kamera:'nah'}]},
{typ:'szene',wenn:{couch:'ziege'},musik:'chill',bilder:[
 {wer:'ziege',t:'Das ist das Sofa aus der Laube, auf dem du geschlafen hast. Es will mal was anderes sehen. Hat es mir gesagt.',ort:'luise',mit:['lakuee','mike','seb'],kamera:'nah'}]},
{typ:'szene',wenn:{couch:'kraehe'},musik:'chill',bilder:[
 {wer:'kraehe',t:'Der Sitzsack, auf dem du bei mir gepennt hast, ist verstorben. Das hier ist sein Erbe, ein echter Diwan. Er war noch nie im Freien. Er ist wie ich. Seid sanft.',ort:'luise',mit:['lakuee','mike','seb'],kamera:'nah'}]},
{typ:'szene',bilder:[
 {wer:'mike',t:'Also noch mal für alle: Wir tragen ein Sofa auf den höchsten Punkt, setzen uns drauf und gucken. Das ist der ganze Plan?',ort:'luise',mit:['seb','lakruemeli','ziege','kraehe'],haltung:'tragen',kamera:'halb'},
 {wer:'lakuee',t:'Das ist der ganze Plan.',ort:'luise',kamera:'nah'},
 {wer:'mike',t:'Bester Plan. Ich nehm die schwere Seite.',ort:'luise',haltung:'jubeln',kamera:'nah'}]},
{typ:'geh',ort:'toelleturm',art:'auto',mit:['ayhmed'],sek:420,text:'Fahr das Sofa zum Toelleturm. Mike, Seb und Krähe sitzen schon drauf.',musik:'auto',funk:[
 {wer:'kraehe',t:'SCHNELLER! Der Fahrtwind steht mir!'},
 {wer:'seb',t:'Ayhmed, du hast das doch festgemacht, oder?'},
 {wer:'ayhmed',t:'Festgemacht? Ich dachte, DU hast es festgemacht!'},
 {wer:'mike',t:'Alles gut. Ich halt es fest. Ich sitz ja drauf.'}]},
{typ:'sammeln',ort:'toelleturm',was:'Verlorene Sofakissen',n:5,r:80,text:'Oben seid ihr. Die Kissen eher so unterwegs. Sammel sie ein.'},
{typ:'chillen',ort:'toelleturm',wer:['seb','lakruemeli','ziege','kraehe','ayhmed','mike'],sek:50,welt:{zeit:'abend',wetter:'klar'},musik:'chill',text:'Sieben Leute, drei Sitzplätze, ein ganzes Tal',zeilen:[
 {wer:'lakruemeli',t:'Ich hab Chips. Vier Sorten. Eine davon ist abgelaufen, aber ich sag nicht, welche. Das ist das Spiel.'},
 {wer:'seb',t:'Da unten ist meine Bude. Von hier sieht sie fast aufgeräumt aus.'},
 {wer:'ziege',t:'Wenn man lange genug guckt, hört man die Stadt kauen.'},
 {wer:'kraehe',t:'Das bin ich. Ich hab die abgelaufenen.'},
 {wer:'ayhmed',t:'Wisst ihr, was wir jetzt machen müssten? Gar nichts! Zum ersten Mal in meinem Leben fällt mir nichts ein! Herrlich! Wie lange macht man das?'},
 {wer:'mike',t:'Bis einer friert.'},
 {wer:'lakuee',t:'Also nie.'}]},
{typ:'ende',t:'Das Sofa steht noch oben. Wer müde ist, darf.'}]},

{id:'n17',titel:'Alle benehmen sich komisch',haupt:false,ab:30,geber:'seb',ort:'seb_bude',lohn:500,schritte:[
{typ:'rede',wer:'seb',ort:'seb_bude',haltung:'reden',welt:{zeit:'tag',wetter:'klar'},musik:'stadt',text:'Frag Seb, was heute geht',zeilen:[
 {wer:'lakuee',t:'Moin. Was macht ihr heute Abend?'},
 {wer:'seb',t:'Nichts! Gar nichts. Heute Abend? Wir? Haha. Nee. Warum fragst du? Wer hat was gesagt?'},
 {wer:'lakuee',t:'Du schwitzt.'},
 {wer:'seb',t:'Das ist der Lötkolben! Ich muss los. In die andere Richtung. Egal, in welche du gehst!'}]},
{typ:'folge',wer:'kraehe',von:'altermarkt',nach:'opernhaus',musik:'spannung',text:'Lord Super Krähe. Um elf Uhr morgens. Mit Sonnenbrille und falschem Bart. Folge ihm.'},
{typ:'szene',musik:'chill',bilder:[
 {wer:null,t:'Krähe kauft vierzig Luftballons, trägt sie unter dem Mantel und hebt bei jedem Windstoß leicht ab.',ort:'opernhaus',mit:['kraehe'],kamera:'total'},
 {wer:'ayhmed',t:'Laküe! Was machst DU denn hier! Das ist alles für einen Freund! Den kennst du nicht! Der ist aus Solingen! Der heißt auch Laküe! ZUFALL!',ort:'opernhaus',mit:['kraehe'],haltung:'reden',kamera:'nah'},
 {wer:null,t:'Da fällt es dir ein. Du hast heute Geburtstag. Du hast es komplett vergessen. Sie nicht.',ort:'opernhaus',mit:['lakuee'],kamera:'nah',effekt:'zeitlupe'}]},
{typ:'wahl',wer:'ayhmed',frage:'Ayhmed hält die Luft an. Krähes Bart hängt nur noch an einer Seite. Vor ein paar Wochen hättest du bei so was an Verrat gedacht. Was machst du?',optionen:[
 {t:'Ahnungslos gucken. Die haben sich so viel Mühe gegeben.',zu:'ahnung1'},
 {t:'Mike fragen. Mike kann nicht lügen.',zu:'mike1'}]},
{id:'ahnung1',typ:'spiel',spiel:'chillen',titel:'Den ganzen Tag ahnungslos gucken',schwer:2,zu:'feier'},
{id:'mike1',typ:'rede',wer:'mike',ort:'halle',haltung:'stehen',text:'Mike steht vor der Halle und hält etwas hinter dem Rücken',zeilen:[
 {wer:'lakuee',t:'Mike. Was ist heute Abend in der Kneipe?'},
 {wer:'mike',t:'Ich darf nichts sagen. Frag mich nicht. Bitte. Ich hab es Seb versprochen, und ich trag seit heute früh eine Torte hinter dem Rücken.'},
 {wer:'lakuee',t:'Ich hab nichts gesehen.'},
 {wer:'mike',t:'Danke, Dicker. Komm um acht. Und erschreck dich doll, ja? Krähe hat geübt.'}]},
{id:'feier',typ:'raum',raum:'kneipe',welt:{zeit:'abend'},text:'Acht Uhr. Alles dunkel in der Kneipe. Verdächtig viel Gekicher.'},
{typ:'chillen',raum:'kneipe',wer:['seb','lakruemeli','ziege','kraehe','ayhmed','mike'],sek:50,musik:'sieg',text:'„ÜBERRASCHUNG!“ Krähe schreit zu früh. Dann noch mal alle zusammen.',zeilen:[
 {wer:'lakruemeli',t:'Mach auf! Mach auf! Es war NICHT im Angebot. Ich betone das, weil es mir sehr schwergefallen ist.'},
 {wer:'lakuee',t:'Eine Tasse.'},
 {wer:'ziege',t:'Selbst getöpfert. Jeder hat einmal reingedrückt. Darum steht sie schief. Das sind wir.'},
 {wer:'seb',t:'Du hattest als Einziger immer nur das Senfglas. Das ging so nicht weiter.'},
 {wer:'lakuee',t:'Und das Senfglas?'},
 {wer:'mike',t:'Bleibt auf dem Tisch. Für den, der noch klingelt.'},
 {wer:'ayhmed',t:'Weint er? Er weint! Ich hab gewonnen! Zehn Euro von jedem! Moment, ich wein ja auch, zählt das?'}]},
{typ:'ende',t:'Sechs Tassen, eine schiefe und ein Senfglas. Geheimnisse können auch schön sein.'}]},

// platz1..platz4: Namen stehen in figuren.js (LEUTE). Die Texte hier nennen absichtlich keine Namen.
{id:'n18',titel:'Vier Neue',haupt:false,ab:23,geber:'platz1',ort:'doeppersberg',lohn:300,schritte:[
{typ:'szene',musik:'stadt',bilder:[
 {wer:null,t:'Am Döppersberg stehen vier Leute um einen Bollerwagen. Darauf steht ein Elefant. Lebensgroßes Jungtier, Kunststoff, vom alten Karussell. Das vierte Rad rollt gerade an dir vorbei.',ort:'doeppersberg',mit:['platz1','platz2','platz3','platz4'],kamera:'total'},
 {wer:'platz1',t:'Halt das Rad auf! … Danke. Du bist der vom Ölberg, oder? Uns hat einer gesagt, wenn man in dieser Stadt Mist baut, soll man dich fragen.',ort:'doeppersberg',haltung:'reden',kamera:'nah'}]},
{typ:'rede',wer:'platz2',ort:'doeppersberg',text:'Frag, was das mit dem Elefanten soll',zeilen:[
 {wer:'platz2',t:'Der Elefant war umsonst. Selbstabholer. Wir haben gedacht: Wie schwer kann das sein?'},
 {wer:'platz3',t:'Zweihundertvierzig Kilo. So schwer kann das sein.'},
 {wer:'lakuee',t:'Und wo soll er hin?'},
 {wer:'platz4',t:'So weit haben wir nicht geplant. In die Schwebebahn wollten sie uns damit nicht lassen. In Wuppertal! Mit einem Elefanten! Das müssten die doch kennen!'},
 {wer:'lakuee',t:'Ihr passt hier rein.'}]},
{typ:'spiel',spiel:'schrauben',titel:'Einem Bollerwagen Hoffnung geben',schwer:1},
{typ:'wahl',wer:'platz3',frage:'„Rollt! Und jetzt? Du kennst doch hier alles. Wo braucht einer dringend einen Elefanten?“',optionen:[
 {t:'Vor der Kneipe am Ölberg. Da fehlt ein Türsteher.',zu:'kneipe1'},
 {t:'Direkt ans Wupperufer. Für alle.',zu:'ufer1'}]},
{id:'kneipe1',typ:'geh',ort:'kneipe',art:'fuss',mit:['platz1','platz2','platz3','platz4'],text:'Schiebt den Elefanten auf den Ölberg. Ja. Den Berg hoch.',funk:[
 {wer:'platz4',t:'Heißt der Ölberg so, weil man da nur mit Öl hochkommt?'},
 {wer:'lakuee',t:'Weniger reden, mehr schieben.'},
 {wer:'platz2',t:'Wir sind schon Freunde, oder? Er meckert wie ein Freund.'}],zu:'feier'},
{id:'ufer1',typ:'schalter',ort:'wupperufer',was:'Elefant ausrichten',n:4,r:35,text:'Einer sagt links, einer sagt rechts, einer sagt Pause. Er soll aufs Wasser gucken.'},
{id:'feier',typ:'spiel',spiel:'loeten',titel:'Dem Elefanten eine Lichterkette anlöten',schwer:1},
{typ:'szene',musik:'chill',bilder:[
 {wer:null,t:'Er leuchtet. Er leuchtet furchtbar. Leute bleiben stehen und machen Fotos. Einer tanzt. Dann vier.',mit:['platz1','platz2','platz3','platz4'],haltung:'tanzen',kamera:'schwenk'},
 {wer:'platz1',t:'Sag mal, was macht ihr eigentlich sonst so?',haltung:'reden',kamera:'nah'},
 {wer:'lakuee',t:'Peitschen. Chillen. Eine Tasse mehr hinstellen, als wir sind. Kommt Freitag vorbei, dann seht ihr es.',kamera:'nah'}]},
{typ:'ende',t:'Vier neue Freunde. Und ein Elefant, der nachts leuchtet und für den sich niemand verantwortlich fühlt.'}]}
]
