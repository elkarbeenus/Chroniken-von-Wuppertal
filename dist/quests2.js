// Hauptquests 11–20 und Nebenquests n07–n12. Quest-Sprache: siehe BAUPLAN.md
export default [
{id:'q11',nr:11,titel:'Flohmarkt Vohwinkel',haupt:true,geber:'lakruemeli',ort:'vohwinkel_markt',lohn:350,schritte:[
{typ:'szene',welt:{strom:true,wetter:'klar',zeit:'tag'},musik:'stadt',bilder:[
{wer:null,t:'Vohwinkel. Flohmarkt unter der Schwebebahn. Wer hier nichts findet, hat keine Augen. Wer hier nichts kauft, hat keinen Lakrümeli dabei.',ort:'vohwinkel_markt',kamera:'drohne'},
{wer:'lakruemeli',t:'Drei Fritteusen, ein Barometer, elf einzelne Skischuhe. Bruder, das ist kein Stand, das ist eine Altersvorsorge.',ort:'vohwinkel_markt',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Elf einzelne?',ort:'vohwinkel_markt',kamera:'nah'},
{wer:'lakruemeli',t:'Es gibt Leute mit elf verschiedenen Problemen. Pack an, im Kofferraum liegen noch Kisten.',ort:'vohwinkel_markt',kamera:'nah'}]},
{typ:'sammeln',ort:'vohwinkel_markt',was:'Kiste mit Kram',n:5,r:40,text:'Hol Lakrümelis Kisten zusammen. Er hat sie „strategisch verteilt“, also vergessen, wo.'},
{typ:'spiel',spiel:'einkaufen',titel:'Grabbelkiste: das Richtige rausfischen, bevor es der Rentner tut',schwer:1},
{typ:'szene',musik:'spannung',bilder:[
{wer:'seb',t:'Moin. Kurze Frage, ganz entspannt. Wo ist die Festplatte, die gestern auf deiner Werkbank lag? Schwarz, Aufkleber mit Totenkopf?',ort:'vohwinkel_markt',mit:['lakuee','lakruemeli'],kamera:'halb'},
{wer:'lakruemeli',t:'Die? Fünf Euro. Und ich hab einen Eierkocher draufgelegt, weil die Frau nett war.',ort:'vohwinkel_markt',kamera:'nah'},
{wer:'seb',t:'Du hast unsere Beweise gegen TALWERK verkauft. Mit Eierkocher.',ort:'vohwinkel_markt',kamera:'nah',effekt:'zeitlupe'},
{wer:'lakruemeli',t:'Auf dem Aufkleber stand „NICHT WEGWERFEN“. Hab ich ja nicht!',ort:'vohwinkel_markt',kamera:'halb'}]},
{typ:'szene',wenn:{beweis_zaehler:true},bilder:[
{wer:'seb',t:'Laküe, da sind deine Zählerbilder aus der Nachtschicht drauf. Alle. Du hast deinen Job dafür riskiert, und jetzt kocht da jemand Eier zu.',ort:'vohwinkel_markt',kamera:'nah'},
{wer:'lakuee',t:'Keine Kopie?',ort:'vohwinkel_markt',kamera:'nah'},
{wer:'seb',t:'Die Platte WAR die Kopie. Das Original liegt in meinem Rechner. Der seit dem Backofen manchmal vergisst, dass er ein Rechner ist.',ort:'vohwinkel_markt',kamera:'halb'}]},
{typ:'szene',wenn:{beweis_zaehler:false},bilder:[
{wer:'seb',t:'Die Zählerbilder haben wir ja nicht. Aber da drauf ist mein Mitschnitt aus der Nacht, als das ganze Tal dunkel war. Das Einzige, was wir überhaupt haben.',ort:'vohwinkel_markt',kamera:'nah'},
{wer:'lakuee',t:'Einmal hätte ich was mitbringen müssen aus dieser Nachtschicht. Einmal.',ort:'vohwinkel_markt',kamera:'nah'}]},
{typ:'rede',wer:'torben',ort:'vohwinkel_markt',haltung:'reden',text:'Sprich mit dem hilfsbereiten Typen vom Nachbarstand',zeilen:[
{wer:'torben',t:'Sorry, hab halb mitgehört. Torben. Ich helf hier nur beim Aufbauen. Sucht ihr was Bestimmtes? Ich hab Zeit.'},
{wer:'lakuee',t:'Eine Festplatte. Nichts Wildes.'},
{wer:'torben',t:'Nichts Wildes, aber zu dritt Schnappatmung. Die Dame mit dem Hut hat was Schwarzes getragen, Richtung Porzellan. Was ist denn da drauf, wenn man fragen darf?'},
{wer:'lakuee',t:'Urlaubsfotos.'},
{wer:'torben',t:'Klar. Urlaub ist heilig. Ich halt die Augen offen, kein Thema, mach ich gern.'}]},
{typ:'rede',wer:'passant',ort:'vohwinkel',haltung:'stehen',text:'Finde die Dame mit dem Hut',zeilen:[
{wer:'passant',t:'Die Platte? Schon getauscht, junger Mann. Gegen diesen Gartenzwerg. Er heißt Herbert und ist ehrlicher als mein erster Mann.'},
{wer:'lakuee',t:'Und wer hatte Herbert vorher?'},
{wer:'passant',t:'Der Lange mit den Videospielen. Der wollte sie sofort in irgendwas reinstecken. Den Eierkocher behalte ich. Der ist fantastisch.'}]},
{typ:'spiel',spiel:'zocken',titel:'„Schlag meinen Rekord, dann sag ich dir, wem ich sie verkauft hab“',schwer:2},
{typ:'szene',bilder:[
{wer:'passant',t:'Respekt. Also: feiner Mantel, saubere Schuhe. Hat zweihundert Euro hingelegt und nicht gehandelt.',ort:'vohwinkel',mit:['lakuee','lakruemeli'],kamera:'halb'},
{wer:'lakruemeli',t:'NICHT gehandelt? Auf dem Flohmarkt? Dann ist er Polizei oder Verbrecher.',ort:'vohwinkel',kamera:'nah'},
{wer:'passant',t:'Da hinten geht er. Grade am Reibekuchen vorbei. Auch das macht kein normaler Mensch.',ort:'vohwinkel',kamera:'schulter'}]},
{typ:'folge',wer:'schlaeger',von:'vohwinkel_markt',nach:'sonnborn',text:'Bleib an dem Mann im feinen Mantel dran, ohne dass er dich sieht'},
{typ:'szene',musik:'spannung',bilder:[
{wer:'schlaeger',t:'Hab sie. Ja, die richtige, Totenkopf drauf. Und der mit den Skischuhen steht jetzt allein am Stand, sagt unser Mann.',ort:'sonnborn',kamera:'schulter'},
{wer:'lakruemeli',t:'Laküe? Hier stehen drei Herren, die wollen nicht handeln. Einer hat grad mein Barometer kaputt gemacht. Das zeigt jetzt nur noch Sturm.',ort:'vohwinkel_markt',kamera:'nah'},
{wer:'lakuee',t:'Vor mir läuft die Platte weg. Hinter mir steht Lakrümeli. Scheiße.',ort:'sonnborn',kamera:'nah',effekt:'zeitlupe'}]},
{typ:'wahl',wer:'lakuee',frage:'Du kannst nur in eine Richtung rennen.',optionen:[
{t:'Der Platte hinterher. Lakrümeli kann labern, bis ich zurück bin.',zu:'a1',setze:{platte:true}},
{t:'Zurück zu Lakrümeli. Beweise kann man neu suchen, ihn nicht.',zu:'b1',setze:{platte:false}}]},
{typ:'rennen',id:'a1',punkte:['sonnborn','zoo','stadion'],start:true,sek:150,art:'auto',gegner:'bahn',musik:'auto',text:'Der Mantelmann ist in die Schwebebahn gesprungen! Fahr untendrunter mit und sei vor ihm am Stadion',funk:[{wer:'mira',t:'Mantel, saubere Schuhe, kein Ticket? Dritter Wagen, hinten. Ich seh ihn. Ich brems ein bisschen. Nur ein bisschen, ich hab einen Fahrplan.'},{wer:'lakuee',t:'Mira, ich liebe deinen Fahrplan!'}]},
{typ:'kampf',ort:'stadion',gegner:[{art:'schlaeger',n:3,name:'Mantelmann und Kollegen'}],musik:'kampf',text:'Hol dir die Festplatte'},
{typ:'szene',zu:'gem',musik:'traurig',bilder:[
{wer:null,t:'Du hast die Platte. Als du am Stand ankommst, sitzt Lakrümeli zwischen Scherben und hält sich einen gefrorenen Fischstäbchenkarton ans Auge.',ort:'vohwinkel_markt',kamera:'schwenk'},
{wer:'lakruemeli',t:'Fünfundzwanzig Minuten hab ich denen Frischhaltedosen erklärt, Digga. Dann waren die Dosen alle.',ort:'vohwinkel_markt',mit:['lakuee'],haltung:'sitzen',kamera:'nah'},
{wer:'lakuee',t:'Ich hätte umdrehen müssen.',ort:'vohwinkel_markt',kamera:'nah'},
{wer:'lakruemeli',t:'Hast du sie? Dann passt das. Aber nächstes Mal drehst du um. Für mich gibts nämlich keine Ersatzteile.',ort:'vohwinkel_markt',haltung:'sitzen',kamera:'nah'}]},
{typ:'geh',id:'b1',ort:'vohwinkel_markt',r:25,sek:180,text:'Zurück zum Stand, sofort',funk:[{wer:'lakruemeli',t:'Ich erklär denen grad die Fritteusen. Bei der dritten werden sie unruhig.'},{wer:'lakuee',t:'Dann erklär langsamer!'}]},
{typ:'kampf',ort:'vohwinkel_markt',gegner:[{art:'schlaeger',n:4}],mit:['lakruemeli'],musik:'kampf',text:'Beschütz Lakrümeli. Er wirft mit einzelnen Skischuhen.'},
{typ:'sammeln',ort:'wupperufer',was:'Splitter der Festplatte',n:4,r:50,musik:'dunkel',text:'Der Mantelmann hat die Platte zertreten und in die Wupper gekickt. Rette, was am Ufer liegt.'},
{typ:'raum',id:'gem',raum:'seb_bude',musik:'dunkel',text:'Bring Seb, was von der Platte da ist'},
{typ:'spiel',spiel:'loeten',titel:'Eine Platte wiederbeleben, die heute schon viel erlebt hat',schwer:2},
{typ:'szene',bilder:[
{wer:'seb',t:'Da. Das Programm, mit dem die ganze Viertel dunkel schalten. „Lastabwurf“, vierte Fassung. Ich guck mal, wer das geschrie…',raum:'seb_bude',punkt:'tisch',mit:['lakuee'],haltung:'zocken',kamera:'schulter'},
{wer:null,t:'Seb klappt den Rechner zu. Eine Sekunde zu schnell.',raum:'seb_bude',punkt:'tisch',kamera:'nah',effekt:'dunkel'},
{wer:'seb',t:'Überhitzt. Morgen, ja? Geh mal pennen, Bruder. Siehst scheiße aus.',raum:'seb_bude',punkt:'tisch',kamera:'nah'},
{wer:'lakuee',t:'Seb hat mich in fünfzehn Jahren noch nie ins Bett geschickt.',raum:'seb_bude',punkt:'a',kamera:'nah'}]},
{typ:'raus',text:'Lass Seb allein. Fürs Erste.'},
{typ:'ende',t:'Lakrümeli hat am Ende vierzehn Euro verdient und Herbert den Gartenzwerg adoptiert. Und Seb hat dich zum ersten Mal angelogen.'}]},

{id:'q12',nr:12,titel:'Sebs Geheimnis',haupt:true,geber:'kraehe',ort:'kraehe_keller',lohn:250,schritte:[
{typ:'szene',welt:{strom:true,wetter:'nebel',zeit:'nacht'},musik:'spannung',bilder:[
{wer:null,t:'03:12 Uhr. Eine Nachricht von Lord Super Krähe: „Audienz. Sofort. Bring Chips.“ Kein Witz dahinter. Das ist neu.',ort:'barmen',kamera:'total'},
{wer:'kraehe',t:'Seb hat mir gestern eine Datei zum Entpacken gegeben und zehn Minuten später gebettelt, dass ich sie lösche. Ein Lord löscht nicht. Ein Lord liest.',raum:'kraehe_keller',punkt:'wirt',haltung:'sitzen',kamera:'nah'}]},
{typ:'raum',raum:'kraehe_keller',text:'Runter in den Keller des Lords'},
{typ:'spiel',spiel:'hacken',titel:'Den Quelltext sortieren, bis ein Mensch darin auftaucht',schwer:2},
{typ:'rede',wer:'kraehe',raum:'kraehe_keller',punkt:'wirt',haltung:'sitzen',text:'Lies mit Krähe die Kommentare im Programm',zeilen:[
{wer:'kraehe',t:'Zeile 212. „3:40 Uhr, Hunger, trotzdem am Peitschen.“'},
{wer:'lakuee',t:'Das kann jeder geschrieben haben.'},
{wer:'kraehe',t:'Zeile 380. „Wenn das einer liest: Mira hat Geburtstag, nicht vergessen, du Lappen.“'},
{wer:'lakuee',t:'…'},
{wer:'kraehe',t:'Der Lord hätte lieber verloren, als das hier zu gewinnen. Mach was draus. Und sei nicht so, wie du jetzt guckst.'}]},
{typ:'raus',text:'Raus an die Luft'},
{typ:'rede',wer:'mira',ort:'doeppersberg',haltung:'stehen',welt:{zeit:'tag',wetter:'nebel'},text:'Fang Mira vor ihrer Frühschicht ab',zeilen:[
{wer:'lakuee',t:'Vor vier Jahren. Hatte Seb da einen Job, von dem er nicht redet?'},
{wer:'mira',t:'Agentur, sechs Wochen, nachts. Danach hatte ich plötzlich die Kaution für meine Wohnung und er Augenringe bis zu den Knien.'},
{wer:'mira',t:'Seit das Tal dunkel war, schläft er gar nicht mehr. Er steht nachts am Fenster und zählt Lichter. Laküe, was ist mit meinem Bruder?'},
{wer:'lakuee',t:'Das frag ich ihn selbst.'}]},
{typ:'folge',wer:'seb',von:'luise',nach:'talwerk',text:'Seb verlässt das Haus, mit Kapuze und einem dicken Umschlag. Bleib an ihm dran.'},
{typ:'szene',musik:'spannung',bilder:[
{wer:null,t:'Seb wirft den Umschlag vor den Empfang der Zentrale. Scheine rutschen über den Marmor.',ort:'talwerk',kamera:'total'},
{wer:'seb',t:'Neunhundert Euro! Da habt ihr euren Lohn zurück. Und jetzt macht das Ding AUS!',ort:'talwerk',kamera:'halb'},
{wer:'stahl',t:'Behalten Sie es. Ihr Programm läuft tadellos. Das ganze Tal hat es gesehen. Oder eben nicht.',ort:'talwerk',kamera:'nah'},
{wer:'seb',t:'Laküe? Wie lange stehst du da schon?',ort:'talwerk',kamera:'nah',effekt:'zeitlupe'},
{wer:'stahl',t:'Ach, die Herren gehören zusammen. Wachschutz, begleiten Sie das hinaus. Gern unsanft.',ort:'talwerk',kamera:'halb'}]},
{typ:'jagd',ort:'laurentius',n:3,m:2500,mit:['seb'],musik:'spannung',text:'Seb ist auf den Beifahrersitz gesprungen. Häng den Werkschutz ab. Streiten könnt ihr danach. Theoretisch.',ruf:'Drei Kombis! Und Seb fängt schon an!',weg:'Abgehängt. Jetzt ist es sehr still im Auto.',funk:[
{wer:'seb',t:'Ich wollt es dir sagen!'},
{wer:'lakuee',t:'Wann? Zur Rente?'},
{wer:'seb',t:'JEDES MAL, wenn ich dich gesehen hab! Links kommt einer! LINKS!'},
{wer:'lakuee',t:'Vier Jahre, Seb! Und ich such mit dir zusammen den, der das gebaut hat!'},
{wer:'seb',t:'Kannst du mich anschreien UND in den Rückspiegel gucken?'}]},
{typ:'szene',musik:'traurig',bilder:[
{wer:null,t:'So leise wart ihr noch nie zusammen im Auto. Der Blinker klickt noch, da steht ihr längst.',ort:'luise',kamera:'total'},
{wer:'seb',t:'Kommst du mit hoch? Oder war es das jetzt?',ort:'luise',mit:['lakuee'],haltung:'traurig',kamera:'nah'}]},
{typ:'raum',raum:'seb_bude',musik:'still',text:'Rein zu Seb. Tür zu.'},
{typ:'szene',bilder:[
{wer:'seb',t:'Die haben gesagt, das ist für Stürme. Damit nicht alles umfällt: jedes Viertel eine Viertelstunde dunkel, reihum, gerecht. Ich fand das sogar gut.',raum:'seb_bude',punkt:'tisch',haltung:'sitzen',kamera:'nah'},
{wer:'seb',t:'Als alles aus war, hab ich die Reihenfolge erkannt. Meine Reihenfolge. Erna saß im Dunkeln, Mira hing über der Wupper, und ich dachte: Schön sauber programmiert, Seb.',raum:'seb_bude',punkt:'tisch',haltung:'traurig',kamera:'nah'},
{wer:'lakuee',t:'Dass du es geschrieben hast, okay. Aber du hast neben mir gesessen, als wir gerätselt haben, wer sowas baut.',raum:'seb_bude',punkt:'a',kamera:'nah'},
{wer:'seb',t:'Ich hatte Angst, dass du genau so guckst.',raum:'seb_bude',punkt:'tisch',haltung:'traurig',kamera:'nah'}]},
{typ:'wahl',wer:'seb',frage:'Seb hält dir seinen Wohnungsschlüssel hin. „Falls du gehst, nimm den Ersatz wieder mit.“',optionen:[
{t:'„Steck den weg. Du hast Mist gebaut, nicht Schluss gemacht.“',zu:'a1',setze:{seb_vergeben:true}},
{t:'Schlüssel nehmen. „Den Code verzeih ich. Das Schweigen nicht.“',zu:'b1',setze:{seb_vergeben:false}}]},
{typ:'spiel',id:'a1',spiel:'loeten',titel:'Sebs Wiedergutmachung: ein Kasten, der piept, bevor es dunkel wird',schwer:2,musik:'chill'},
{typ:'chillen',wer:['seb'],raum:'seb_bude',sek:30,text:'Setz dich zu Seb. Der Kasten braucht noch, ihr auch.',zeilen:[
{wer:'seb',t:'Weißt du, was das Schlimmste ist? Der Code ist richtig gut.'},
{wer:'lakuee',t:'Du bist echt nicht zu retten.'},
{wer:'seb',t:'Kommentiert, eingerückt, alles. Das Böse hatte noch nie so saubere Klammern.'},
{wer:'lakuee',t:'Die anderen müssen es wissen. Von dir.'},
{wer:'seb',t:'Morgen. Ich schwör. Lass mir einen Abend, an dem nur du mich scheiße findest.'}]},
{typ:'raus',text:'Der Kasten läuft. Ab nach Hause.'},
{typ:'szene',zu:'gem',bilder:[
{wer:null,t:'In deiner Jackentasche piept Sebs Kasten. Auf dem kleinen Display steht: TESTFENSTER ÖLBERG. MORGEN. 21:00.',ort:'luise',kamera:'boden'},
{wer:'lakuee',t:'Morgen wissen wir es zum ersten Mal vorher. Morgen sind wir vorbereitet.',ort:'luise',kamera:'nah'}]},
{typ:'raus',id:'b1',musik:'traurig',text:'Geh. Der Schlüssel ist schwerer, als er aussieht.'},
{typ:'raum',raum:'halle',text:'Zu Mike. Wenn es nichts zu sagen gibt, ist die Halle genau richtig.'},
{typ:'spiel',spiel:'boxen',titel:'Der Sandsack kann nichts dafür',schwer:2},
{typ:'raus',text:'Mike hat nichts gefragt. Er hat nur den Sack festgehalten. Geh nach Hause.'},
{typ:'szene',id:'gem',musik:'dunkel',bilder:[
{wer:null,t:'Dein Handy leuchtet: neue Sprachnachricht von Seb. Du drehst es mit dem Display nach unten.',ort:'oelberg',kamera:'nah'},
{wer:'stahl',t:'Kralle, Ihr Mann isst also schon mit denen zu Mittag. Gut. Dann holen Sie mir die Festplatte. Morgen, sobald es dunkel ist.',raum:'talwerk',punkt:'wirt',kamera:'halb',effekt:'dunkel'},
{wer:'kralle',t:'Und wenn derjenige sie nicht hergeben will?',raum:'talwerk',punkt:'a',kamera:'nah'},
{wer:'stahl',t:'Ich bezahle Sie dafür, dass ich solche Fragen nicht höre.',raum:'talwerk',punkt:'wirt',kamera:'nah'}]},
{typ:'ende',t:'Ein Freund hat geschwiegen, weil er Angst hatte. Ein anderer am Tisch schweigt, weil er bezahlt wird.'}]},

{id:'q13',nr:13,titel:'Blut am Ölberg',haupt:true,geber:'lakruemeli',ort:'oelberg',lohn:0,schritte:[
{typ:'szene',welt:{strom:true,wetter:'klar',zeit:'abend'},musik:'chill',bilder:[
{wer:'lakruemeli',t:'Kommst du mit einkaufen? Kaffee im Angebot, Laküe. Der gute. Erna weint, wenn ich den mitbringe.',raum:'bude',punkt:'a',mit:['lakuee','erna'],kamera:'halb'},
{wer:'lakuee',t:'Digga, letztes Mal standen wir vierzig Minuten vor den Batterien.',raum:'bude',punkt:'b',kamera:'nah'},
{wer:'lakruemeli',t:'Weil die unteren billiger waren! Man muss sich BÜCKEN im Leben. Na komm.',raum:'bude',punkt:'a',kamera:'nah'},
{wer:'lakuee',t:'Heute nicht. Geh du mal. Du brauchst eh wieder zwei Stunden.',raum:'bude',punkt:'b',kamera:'nah'},
{wer:'lakruemeli',t:'Wer nicht mitkommt, darf sich nachher nicht beschweren, was ich ihm mitbringe. Bis acht!',raum:'bude',punkt:'a',kamera:'halb'}]},
{typ:'szene',wenn:{seb_vergeben:true},bilder:[
{wer:null,t:'Sebs Kasten piept. 21:00, Testfenster Ölberg. Ihr habt noch gut drei Stunden Vorsprung.',ort:'oelberg',kamera:'nah'},
{wer:'lakuee',t:'Kerzen für jede Etage. Heute sitzt hier keiner allein im Dunkeln. Heute sind wir mal schlauer als die.',ort:'oelberg',kamera:'halb'}]},
{typ:'szene',wenn:{seb_vergeben:false},bilder:[
{wer:null,t:'Auf dem Display klebt immer noch Sebs Sprachnachricht. 0:14 Minuten lang. Du wischst sie weg.',ort:'oelberg',kamera:'nah'},
{wer:'lakuee',t:'Später. Erst Kerzen für die Nachbarn, die Leitung flackert schon den ganzen Tag.',ort:'oelberg',kamera:'halb'}]},
{typ:'schalter',ort:'oelberg',was:'Tür: Kerzen abgeben',n:5,r:60,text:'Klingel bei den Nachbarn und verteil Kerzen, bevor es dunkel wird'},
{typ:'raum',raum:'bude',text:'Hoch zu Erna. Lakrümeli müsste gleich da sein.'},
{typ:'chillen',wer:['erna'],raum:'bude',sek:35,text:'Warte mit Erna auf Lakrümeli und den Kaffee',zeilen:[
{wer:'erna',t:'Zehn nach acht. Der hat wieder ein Regal gefunden.'},
{wer:'lakuee',t:'Der diskutiert mit einer Kühltruhe.'},
{wer:'erna',t:'Halb neun. Das ist eine lange Kühltruhe.'},
{wer:'lakuee',t:'Er geht nicht ran. Bestimmt Akku leer.'},
{wer:'erna',t:'Neun Uhr, Junge. Der kommt nie zu spät zu meinem Kaffee.'}]},
{typ:'raus',welt:{strom:false,zeit:'nacht'},musik:'dunkel',text:'21:00. Der ganze Ölberg geht aus. Raus. Such ihn.'},
{typ:'sammeln',ort:'oelberg',was:'Einkauf auf dem Pflaster',n:7,r:50,text:'Da liegt ein Paket Kaffee. Mitten auf der Straße. Heb auf, was da liegt, und folge der Spur.'},
{typ:'szene',musik:'traurig',bilder:[
{wer:null,t:'Hinter den Mülltonnen, unter der toten Laterne. Er hält noch den Griff der Tüte fest. Nur den Griff.',ort:'oelberg',kamera:'boden',effekt:'dunkel'},
{wer:'lakuee',t:'Lakrümeli. Ey. EY! Guck mich an. Da ist so viel Blut, Mann, woher kommt das alles?',ort:'oelberg',mit:['lakruemeli'],kamera:'nah',effekt:'wackeln'},
{wer:'lakruemeli',t:'Drei Stück. Wollten die Platte. Hab gefragt… Käse oder Wurst.',ort:'oelberg',haltung:'liegen',kamera:'nah'},
{wer:'lakuee',t:'Nicht reden. Doch, red! Hör bloß nicht auf zu reden!',ort:'oelberg',kamera:'nah'},
{wer:'erna',t:'Der Notruf sagt vierzig Minuten, bei denen ist auch alles dunkel. Die hat er nicht. Hol den Wagen, ich drück hier drauf. DRÜCKEN kann ich.',ort:'oelberg',kamera:'halb'}]},
{typ:'szene',wenn:{golf_name:'Gudrun'},bilder:[
{wer:'lakuee',t:'Gudrun, hör zu. Er hat dich aus Schrott wieder zusammengesetzt. Jetzt bist du dran. Spring an.',ort:'oelberg',mit:['lakruemeli'],kamera:'nah'},
{wer:null,t:'Gudrun springt beim ersten Mal an. Das hat sie noch nie getan.',ort:'oelberg',kamera:'boden'}]},
{typ:'szene',wenn:{golf_name:'Blitz'},bilder:[
{wer:'lakuee',t:'Blitz, du Drecksmöhre, einmal im Leben. Einmal heißt du bitte zu Recht so.',ort:'oelberg',mit:['lakruemeli'],kamera:'nah'},
{wer:null,t:'Der Motor hustet, spuckt und brüllt dann los, als hätte er verstanden.',ort:'oelberg',kamera:'boden'}]},
{typ:'rennen',punkte:['oelberg','luise','arrenberg','klinik'],sek:200,art:'auto',musik:'spannung',text:'Bring Lakrümeli ins Krankenhaus Arrenberg. Er erzählt von Batterien. Lass ihn erzählen.'},
{typ:'szene',musik:'still',bilder:[
{wer:'sani',t:'Schläge gegen Kopf und Bauch, Blutdruck im Keller. OP zwei, sofort! Sie da: Angehöriger?',raum:'klinik',punkt:'a',mit:['lakuee'],kamera:'halb',effekt:'wackeln'},
{wer:'lakuee',t:'Bruder.',raum:'klinik',punkt:'b',kamera:'nah'},
{wer:'sani',t:'Leiblich?',raum:'klinik',punkt:'a',kamera:'nah'},
{wer:'lakuee',t:'Nein. Richtig.',raum:'klinik',punkt:'b',kamera:'nah'},
{wer:null,t:'Die Schwingtür pendelt noch, als er schon weg ist. In deiner Hand: ein Paket Kaffee, eingedrückt, im Angebot.',raum:'klinik',punkt:'b',haltung:'traurig',kamera:'total'}]},
{typ:'wahl',wer:'mike',frage:'Mike steht schwer atmend vor der Klinik. „Drei von Kralles Leuten. Sitzen am Schrottplatz und lachen. Ich fahr, wenn du es sagst. Aber sag es nicht, weil ich groß bin.“',optionen:[
{t:'„Fahr.“ Die sollen heute Nacht nicht mehr lachen.',zu:'a1',setze:{rache:true}},
{t:'„Nein. Ich will wissen, wer ihnen gesagt hat, wann er kommt.“',zu:'b1',setze:{rache:false}}]},
{typ:'geh',id:'a1',ort:'schrottplatz',art:'auto',mit:['mike'],r:30,musik:'dunkel',text:'Mit Mike zum Schrottplatz',funk:[
{wer:'mike',t:'Ich hab zwanzig Jahre gelernt, wann man NICHT zuhaut.'},{wer:'lakuee',t:'Und?'},{wer:'mike',t:'Heut hab ich alles vergessen. Das macht mir Angst, Laküe.'}]},
{typ:'kampf',ort:'schrottplatz',gegner:[{art:'schlaeger',n:6,name:'Kralles Leute'}],mit:['mike'],musik:'kampf',text:'Für Lakrümeli'},
{typ:'szene',zu:'gem',musik:'traurig',bilder:[
{wer:'schlaeger',t:'Hör auf! Uns hat einer geschrieben, wann er mit den Tüten kommt! Einer von EUCH!',ort:'schrottplatz',haltung:'liegen',kamera:'boden'},
{wer:'mike',t:'Laküe. Der ist fertig. Lass die Hand unten. LASS SIE UNTEN.',ort:'schrottplatz',mit:['lakuee'],kamera:'nah',effekt:'zeitlupe'},
{wer:null,t:'Du hast gewonnen. Es fühlt sich an wie nasse Socken. Und Lakrümeli liegt immer noch auf dem Tisch, ohne dich vor der Tür.',ort:'schrottplatz',kamera:'total'}]},
{typ:'raum',id:'b1',raum:'polizei',text:'Zur Wache. Ja, wirklich. Mike guckt dich an, als hättest du Salat bestellt.'},
{typ:'rede',wer:'polizist',raum:'polizei',punkt:'wirt',haltung:'sitzen',text:'Sag bei Hauptkommissarin Brandt aus',zeilen:[
{wer:'polizist',t:'Brandt. Sie haben Blut am Ärmel. Ihres?'},
{wer:'lakuee',t:'Schlimmer.'},
{wer:'polizist',t:'Ich könnte Ihnen sagen, dass wir die kriegen. Ich sag Ihnen lieber was Wahres: Die wussten Weg und Uhrzeit. So was weiß nur, wer mit am Tisch saß.'},
{wer:'lakuee',t:'An unserem Tisch sitzen nur Freunde.'},
{wer:'polizist',t:'Das sagen alle. Bis auf die, die keinen Tisch haben.'}]},
{typ:'raus',text:'Zurück auf die Straße. Mike hat den Motor laufen lassen.'},
{typ:'szene',id:'gem',musik:'spannung',bilder:[
{wer:'mike',t:'Einer von uns soll das gewesen sein? Einer, der bei Erna Kuchen isst?',ort:'arrenberg',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Sag den Satz nie wieder. Zu keinem.',ort:'arrenberg',kamera:'nah'},
{wer:null,t:'Unten am Arrenberg erlischt Straße um Straße. Zuletzt das große blaue H auf dem Dach der Klinik.',ort:'klinik',kamera:'drohne',effekt:'dunkel'}]},
{typ:'ende',t:'Er hatte dich gefragt, ob du mitkommst.'}]},

{id:'q14',nr:14,titel:'Notaufnahme',haupt:true,geber:'sani',ort:'klinik',lohn:0,schritte:[
{typ:'raum',raum:'klinik',welt:{strom:false,wetter:'regen',zeit:'nacht'},musik:'spannung',text:'In die Notaufnahme. Man sieht die Hand vor Augen nicht.'},
{typ:'szene',wenn:{rache:true},bilder:[
{wer:'sani',t:'Er war kurz wach vor der Narkose. Er hat nach Ihnen gefragt. Zweimal.',raum:'klinik',punkt:'wirt',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'Ich hatte noch was zu erledigen.',raum:'klinik',punkt:'a',kamera:'nah'},
{wer:'sani',t:'Das sehe ich an Ihren Knöcheln. Ich hoffe, es hat ihm geholfen. Hier hat es das nicht.',raum:'klinik',punkt:'wirt',kamera:'nah'}]},
{typ:'szene',wenn:{rache:false},bilder:[
{wer:'sani',t:'Er war kurz wach. Hat gefragt, ob der Kaffee heil ist.',raum:'klinik',punkt:'wirt',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'Was haben Sie gesagt?',raum:'klinik',punkt:'a',kamera:'nah'},
{wer:'sani',t:'Dass ihn jemand draußen festhält wie ein Neugeborenes. Da hat er gegrinst.',raum:'klinik',punkt:'wirt',kamera:'nah'}]},
{typ:'rede',wer:'sani',raum:'klinik',punkt:'wirt',haltung:'reden',text:'Frag, was die Klinik jetzt braucht',zeilen:[
{wer:'sani',t:'Der Notstrom müsste seit neun Minuten laufen. Der Haustechniker sitzt irgendwo in einem dunklen Aufzug.'},
{wer:'lakuee',t:'Und Lakrümeli?'},
{wer:'sani',t:'Liegt offen auf dem Tisch, und zwei Kollegen halten Handylampen. Können Sie mit Maschinen?'},
{wer:'lakuee',t:'Der, der das kann, liegt da drin. Aber ich hab ihm oft die Lampe gehalten.'}]},
{typ:'spiel',spiel:'generator',titel:'Der alte Notstromdiesel im Keller. Er war zuletzt wach, als man noch mit D-Mark zahlte.',schwer:2},
{typ:'szene',bilder:[
{wer:null,t:'Licht. Irgendwo klatscht jemand. Dann ein Geräusch wie ein Löffel in der Mülltonne, und der Diesel stirbt endgültig.',raum:'klinik',punkt:'b',kamera:'schwenk',effekt:'blitz'},
{wer:'ayhmed',t:'Laküe! Pass auf: Alte Feuerwache, Hof, fahrbarer Generator, riesig, ich kenn den Schlüssel, also den Mann mit dem Schlüssel. Der Schlepper läuft, komm, komm, KOMM!',raum:'klinik',punkt:'c',mit:['lakuee'],kamera:'halb'}]},
{typ:'raus',text:'Raus zu Ayhmeds Abschlepper'},
{typ:'geh',ort:'feuerwache',art:'auto',mit:['ayhmed'],r:25,text:'Mit Ayhmed zur Alten Feuerwache',funk:[
{wer:'ayhmed',t:'Ich wollt ihn abholen. Um halb neun. Dann kam ein Pannenruf rein, achtzig Euro, und ich dachte, der wartet halt kurz.'},
{wer:'lakuee',t:'Ayhmed.'},
{wer:'ayhmed',t:'Achtzig Euro, Laküe. Der Wagen hatte nicht mal eine Panne. Da stand gar keiner.'}]},
{typ:'wahl',wer:'erna',frage:'Am Generator hängen Heizlüfter und das halbe Viertel: Alte, Kranke, frierende Familien. Erna sitzt mittendrin. „Der wärmt hier sechzig Leute, Junge. Was brauchst du?“',optionen:[
{t:'„Ich brauch ihn. Lakrümeli liegt im Dunkeln auf dem Tisch.“',zu:'a1',setze:{klinik_strom:true}},
{t:'„Behaltet ihn. Ich brauch eure Taschenlampen. Und jeden, der eine halten kann.“',zu:'b1',setze:{klinik_strom:false}}]},
{typ:'szene',id:'a1',bilder:[
{wer:'erna',t:'Ihr habt den Jungen gehört! Mäntel zu, Decken teilen, zusammenrücken. Wer friert, singt. Wer nicht singen kann, singt lauter.',ort:'feuerwache',mit:['lakuee','ayhmed'],kamera:'halb'},
{wer:'passant',t:'Und wenn er es trotzdem nicht schafft?',ort:'feuerwache',kamera:'nah'},
{wer:'erna',t:'Dann haben wir wenigstens nicht mit warmen Füßen zugeguckt.',ort:'feuerwache',kamera:'nah'}]},
{typ:'rennen',punkte:['feuerwache','luise','arrenberg','klinik'],sek:220,art:'auto',musik:'auto',text:'Zieh den Generator am Haken zur Klinik. Ayhmed hupt sich eine Rettungsgasse.'},
{typ:'spiel',zu:'gem',spiel:'kabel',titel:'Strom für OP zwei: das richtige Kabel ans richtige Haus',schwer:3},
{typ:'sammeln',id:'b1',ort:'arrenberg',was:'Taschenlampe',n:8,r:90,text:'Klopf dich durch den dunklen Arrenberg. Jede Lampe zählt.'},
{typ:'szene',musik:'szene',bilder:[
{wer:null,t:'Dreiundzwanzig Fremde stehen im Halbkreis hinter der Glasscheibe des OP. Jeder hält eine Lampe. Keiner redet.',ort:'klinik',kamera:'schwenk'},
{wer:'mike',t:'Mir ist der Arm schon vor einer Stunde eingeschlafen. Der bleibt trotzdem oben.',ort:'klinik',haltung:'tragen',kamera:'nah'},
{wer:'lakuee',t:'Eine Frau, die ich nie gesehen hab, hält seit zwei Stunden meinem besten Freund das Licht. Sie fragt, wie er heißt. Ich krieg es kaum raus.',ort:'klinik',kamera:'nah'}]},
{typ:'raum',id:'gem',raum:'klinik',musik:'traurig',text:'Wartezimmer. Jetzt könnt ihr nichts mehr tun. Das ist das Schwerste.'},
{typ:'chillen',wer:['mike','ziege','ayhmed','seb','kraehe'],raum:'klinik',sek:45,text:'Wartet zusammen. Vier Uhr früh, ein kaputter Automat, sechs Männer auf fünf Stühlen.',zeilen:[
{wer:'ziege',t:'Ein Krankenhaus riecht wie ein Garten, in dem nie was wachsen durfte.'},
{wer:'mike',t:'Der Automat hat meine zwei Euro gefressen. Lakrümeli hätt ihn aufgemacht, repariert und dann Rabatt verlangt.'},
{wer:'kraehe',t:'…'},
{wer:'ayhmed',t:'Krähe, sag doch was. Du sagst seit drei Stunden nichts. Du sagst sonst sogar beim Kauen was.'},
{wer:'kraehe',t:'Der Lord hat heute nichts zu sagen.'},
{wer:'seb',t:'Ich muss euch auch noch was… nee. Wenn er durch ist. Danach.'}]},
{typ:'szene',bilder:[
{wer:null,t:'In der Tüte steckt der Kassenbon. Kaffee, Erna. Wärmeleitpaste, Seb. Tomatendünger, Ziege. Lakritz, Krähe. Duftbaum, Ayhmed. Schuhdeo, Doppelpack, Halle.',raum:'klinik',punkt:'b',mit:['lakuee'],kamera:'boden'},
{wer:'lakuee',t:'Und eine Taschenlampe. „Laküe, falls die wieder den Strom abdrehen.“ Für sich selbst steht nichts drauf. Zwei Stunden Regale, und nichts für sich.',raum:'klinik',punkt:'b',haltung:'sitzen',kamera:'nah'},
{wer:'sani',t:'Er lebt.',raum:'klinik',punkt:'wirt',kamera:'nah',effekt:'zeitlupe'},
{wer:'sani',t:'Milz raus, vier Rippen gebrochen, Kopf wie ein Medizinball. Aber er lebt. Er braucht Wochen. Und vor allem Ruhe.',raum:'klinik',punkt:'wirt',kamera:'halb'}]},
{typ:'szene',wenn:{seb_vergeben:true},musik:'traurig',bilder:[
{wer:'seb',t:'Das Programm, das heute Nacht alles dunkel gemacht hat, ist von mir. Vor vier Jahren. Laküe weiß es seit gestern.',raum:'klinik',punkt:'tisch',kamera:'nah'},
{wer:'ayhmed',t:'Du hast das GEWUSST? Wir sitzen hier die ganze Nacht, und du guckst mir ins Gesicht und sagst nichts?',raum:'klinik',punkt:'c',mit:['lakuee','mike'],kamera:'halb'},
{wer:'lakuee',t:'Er wollte es selbst sagen.',raum:'klinik',punkt:'b',kamera:'nah'},
{wer:'ayhmed',t:'Dann habt ihr beide geschwiegen. Schön. Zwei Freunde weniger, spart Benzin.',raum:'klinik',punkt:'c',kamera:'nah'}]},
{typ:'szene',wenn:{seb_vergeben:false},musik:'traurig',bilder:[
{wer:'lakuee',t:'Danach? Dann sag ich es. Sebs Code hat das Licht ausgemacht. Seiner. Seit Jahren.',raum:'klinik',punkt:'b',mit:['seb','ayhmed','mike'],kamera:'nah'},
{wer:'seb',t:'Ich hab dir draufgesprochen! Ölberg, einundzwanzig Uhr, holt alle rein! Vierzehn Sekunden, Laküe! Hast du es überhaupt abgehört?',raum:'klinik',punkt:'tisch',kamera:'nah',effekt:'wackeln'},
{wer:null,t:'Es ist sehr still im Wartezimmer. Die Nachricht ist noch da. Sie hat noch immer den kleinen blauen Punkt.',raum:'klinik',punkt:'b',kamera:'total'},
{wer:'ayhmed',t:'Einer baut es, einer verschweigt es, und Lakrümeli kriegt es ab. Ich kann euch beide grad nicht sehen.',raum:'klinik',punkt:'c',kamera:'nah'}]},
{typ:'raus',welt:{strom:true,zeit:'tag',wetter:'regen'},text:'Geh raus. Die anderen sind schon weg, jeder in eine andere Richtung.'},
{typ:'ende',t:'Um 6:40 Uhr kam das Licht zurück. Da saß auf den fünf Stühlen keiner mehr.'}]},

{id:'q15',nr:15,titel:'Funkstille',haupt:true,geber:'erna',ort:'bude',lohn:80,schritte:[
{typ:'szene',welt:{strom:true,wetter:'regen',zeit:'tag'},musik:'traurig',bilder:[
{wer:null,t:'Tag fünf. Die Gruppe heißt „Peitschgruppe“. Letzte Nachricht: Mike, Daumen hoch, ohne Zusammenhang. Das war am Dienstag.',raum:'bude',punkt:'a',kamera:'nah'},
{wer:'lakuee',t:'Früher hab ich die stummgeschaltet, weil es nachts gebrummt hat. Jetzt guck ich nach, ob das Ding kaputt ist.',raum:'bude',punkt:'a',haltung:'sitzen',kamera:'halb'},
{wer:null,t:'Es ist nicht kaputt.',raum:'bude',punkt:'a',kamera:'total'}]},
{typ:'raum',raum:'bude',text:'Geh rein und iss was. Oder tu wenigstens so.'},
{typ:'spiel',spiel:'kochen',titel:'Nudeln für eine Person',schwer:1},
{typ:'szene',bilder:[
{wer:null,t:'Du guckst in den Topf. Du hast für sieben gekocht. Aus Versehen. Deine Hände wissen es noch nicht.',raum:'bude',punkt:'tisch',mit:['lakuee'],kamera:'boden'},
{wer:'erna',t:'Eine Portion nehm ich. Den Rest frierst du ein. Und dann gehst du raus, bevor du anfängst, mit dem Topf zu reden.',raum:'bude',punkt:'b',kamera:'nah'},
{wer:'lakuee',t:'Der Topf hat wenigstens nicht unterschrieben, dass er mein Freund ist.',raum:'bude',punkt:'tisch',haltung:'traurig',kamera:'nah'}]},
{typ:'raus',text:'Raus. Erna braucht Tabletten und Milch.'},
{typ:'szene',wenn:{keller_offen:true},bilder:[
{wer:'passant',t:'Du bist doch der, der uns beim Stromausfall reingelassen hat. Hier, Suppe. Nein, nimm. Meine Frau hat gesagt, ohne leeren Topf brauch ich nicht wiederkommen.',ort:'oelberg',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Ich hab noch sechs Portionen Nudeln.',ort:'oelberg',kamera:'nah'},
{wer:'passant',t:'Dann tauschen wir. So fängt Nachbarschaft an, mein Lieber: mit zu viel Essen.',ort:'oelberg',kamera:'nah'}]},
{typ:'spiel',spiel:'einkaufen',titel:'Einkaufen ohne Lakrümeli: Tabletten, Milch, fertig',schwer:1},
{typ:'szene',bilder:[
{wer:null,t:'Vier Minuten zwanzig. Kein Umweg, kein Sonderposten, keiner, der eine Dose hochhält und „Laküe, DAS musst du dir angucken“ ruft.',ort:'markt',mit:['lakuee'],kamera:'total'},
{wer:'lakuee',t:'Schnellster Einkauf meines Lebens. Es war furchtbar.',ort:'markt',kamera:'nah'}]},
{typ:'wahl',wer:'lakuee',frage:'Du hast noch einen ganzen Nachmittag und keinen, der fragt, was geht. Wohin?',optionen:[
{t:'In die Klinik. Lakrümeli ist seit gestern wach.',zu:'k1'},
{t:'In die Halle. Mike redet nicht, aber er ist da.',zu:'m1'},
{t:'In den Garten. Bei Ziege ist wenigstens irgendwas grün.',zu:'z1'}]},
{typ:'raum',id:'k1',raum:'klinik',text:'Zimmer 14, zweites Bett'},
{typ:'rede',wer:'lakruemeli',raum:'klinik',punkt:'c',haltung:'liegen',text:'Setz dich zu Lakrümeli',zeilen:[
{wer:'lakruemeli',t:'Siehst aus wie ich, nur ohne Ausrede.'},
{wer:'lakuee',t:'Du hast gefragt, ob ich mitkomme.'},
{wer:'lakruemeli',t:'Ich frag IMMER, ob einer mitkommt. Seit Jahren sagt jeder nein. Weißt du, warum ich weiter frage? Weil einer irgendwann ja sagt.'},
{wer:'lakruemeli',t:'Wo sind die anderen? Seb war Montag da, Mike Dienstag. Jeder allein. Jeder guckt auf die Tür, als käm gleich der Gerichtsvollzieher.'},
{wer:'lakuee',t:'Ist grad bisschen viel los.'},
{wer:'lakruemeli',t:'Du lügst schlechter als ein Gebrauchtwagen, Bruder.'}]},
{typ:'raus',zu:'gem',text:'Er ist eingeschlafen, mitten im Satz über Reifenpreise. Geh leise.'},
{typ:'raum',id:'m1',raum:'halle',text:'Rein in die Boxhalle'},
{typ:'spiel',spiel:'boxen',titel:'Pratzentraining. Mike zählt. Mehr sagt er nicht.',schwer:2},
{typ:'szene',wenn:{mike_kampf:'dreckig'},bilder:[
{wer:'mike',t:'Den Kampf damals hab ich verschenkt, und du hast danach nie gefragt, wie es mir geht. Du hast nur gefragt, ob die Miete reicht.',raum:'halle',punkt:'wirt',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'Reicht sie?',raum:'halle',punkt:'a',kamera:'nah'},
{wer:'mike',t:'Digga.',raum:'halle',punkt:'wirt',kamera:'nah'},
{wer:'lakuee',t:'Entschuldigung. Wie geht es dir?',raum:'halle',punkt:'a',kamera:'nah'}]},
{typ:'raus',zu:'gem',text:'Mike hält dir die Tür auf. „Komm wieder“, sagt er. Mehr war gar nicht nötig.'},
{typ:'raum',id:'z1',raum:'garten',text:'In Zieges Laube'},
{typ:'chillen',wer:['ziege'],raum:'garten',sek:30,text:'Setz dich zu Ziege. Es brennt schon was.',zeilen:[
{wer:'ziege',t:'Im Winter sieht jeder Apfelbaum aus wie ein Fehler.'},
{wer:'lakuee',t:'Ist das jetzt über uns?'},
{wer:'ziege',t:'Das ist über den Apfelbaum. Du nimmst dich manchmal sehr wichtig.'},
{wer:'lakuee',t:'Warum bist du nicht mehr rangegangen?'},
{wer:'ziege',t:'Hab in der Nacht geschlafen, Laküe. Elf Anrufe. Ich lag hier und hab von einem Boot geträumt. Seitdem trau ich mich nicht mehr, müde zu sein.'}]},
{typ:'raus',text:'Du lässt Ziege die Nudeln da. Er gießt sie fast.'},
{typ:'chillen',id:'gem',wer:['torben'],ort:'kiosk',sek:35,welt:{zeit:'abend'},musik:'chill',text:'Vor dem Kiosk steht Torben mit zwei Bier und einem Topf. Der Einzige, der diese Woche geklingelt hat.',zeilen:[
{wer:'torben',t:'Linsensuppe. Selbst gemacht. Also selbst warm gemacht.'},
{wer:'lakuee',t:'Du bist der Einzige, der diese Woche vor meiner Tür stand.'},
{wer:'torben',t:'Ich weiß, wie das ist, wenn keiner klingelt. Irgendwann lässt man das Radio laufen, damit wer redet.'},
{wer:'lakuee',t:'Die anderen kommen schon wieder. Oder?'},
{wer:'torben',t:'Klar kommen die. Solche Leute hatte ich nie. Pass auf die auf, ja?'},
{wer:'lakuee',t:'Du bist in Ordnung, Torben.'},
{wer:'torben',t:'Sag das nicht. … Trink, wird warm.'}]},
{typ:'geh',ort:'doeppersberg',art:'bahn',r:40,welt:{zeit:'nacht'},musik:'traurig',text:'Fahr eine Runde Schwebebahn. Mira hat Spätschicht.',funk:[
{wer:'mira',t:'Seb isst Toast. Seit fünf Tagen. Nicht aus Not, aus Strafe.'},
{wer:'lakuee',t:'Sag ihm…'},
{wer:'mira',t:'Ich bin Schwebebahnfahrerin, keine Brieftaube. Ich fahr nur hin und her. Aussteigen müsst ihr selber.'}]},
{typ:'szene',bilder:[
{wer:null,t:'Du tippst: „Wer hat Bock auf Nudeln?“ Löschst es. Tippst: „Es tut mir leid.“ Löschst es. Schickst: „Gute Nacht.“',ort:'doeppersberg',mit:['lakuee'],kamera:'nah'},
{wer:null,t:'Fünfmal gelesen. Dann eine einzige Zeile: „Lord Super Krähe hat die Gruppe verlassen.“',ort:'doeppersberg',kamera:'total',effekt:'dunkel'}]},
{typ:'ende',t:'In der Tiefkühltruhe stehen Dosen mit Nudeln. Auf jeder klebt ein Name.'}]},

{id:'q16',nr:16,titel:'Kündigung',haupt:true,geber:'erna',ort:'bude',lohn:0,schritte:[
{typ:'szene',welt:{strom:true,wetter:'regen',zeit:'abend'},musik:'dunkel',bilder:[
{wer:'kralle',t:'Guten Abend. Dieses schöne Haus gehört seit Dienstag einer Verwaltung, und die gehört TALWERK. Ich stelle nur die Post zu.',ort:'bude',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Vierundzwanzig Stunden? Das ist nicht mal legal.',ort:'bude',kamera:'nah'},
{wer:'kralle',t:'Klagen Sie. Dauert zwei Jahre. Oder Sie sind morgen weg, und die alte Dame behält ihre Wohnung, ihre Heizung und ihre Ruhe. Ich mag alte Damen.',ort:'bude',kamera:'nah'},
{wer:null,t:'Er faltet den Regenschirm so sorgfältig zusammen, dass dir davon schlecht wird.',ort:'bude',kamera:'boden'}]},
{typ:'szene',wenn:{kralle_schuld:true},bilder:[
{wer:'kralle',t:'Und Ayhmeds Schulden tragen Sie ja freundlicherweise auch noch. Ein Mann ohne Adresse, aber mit Raten. Das beunruhigt mich.',ort:'bude',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'Sie kriegen Ihr Geld.',ort:'bude',kamera:'nah'},
{wer:'kralle',t:'Daran zweifle ich nie. Nur am Wetter dabei.',ort:'bude',kamera:'nah'}]},
{typ:'raum',raum:'bude',musik:'traurig',text:'Geh rein und pack. Erna darf nicht merken, warum.'},
{typ:'rede',wer:'erna',raum:'bude',punkt:'b',haltung:'sitzen',text:'Lüg Oma Erna an',zeilen:[
{wer:'lakuee',t:'Ich zieh paar Wochen zu Seb. Projekt. Kabel und so.'},
{wer:'erna',t:'Mit zwei Taschen und dem toten Farn.'},
{wer:'lakuee',t:'Der Farn mag Tapetenwechsel.'},
{wer:'erna',t:'Ich bin vierundachtzig, Junge. Mich haben schon Leute angelogen, da war dein Vater noch nicht erfunden. Nimm wenigstens die dicke Jacke.'}]},
{typ:'raus',text:'Zwei Taschen, ein Farn, die dicke Jacke. Schlüssel in den Briefkasten.'},
{typ:'geh',ort:'hbf',art:'fuss',r:40,welt:{zeit:'nacht'},text:'Such dir im Bahnhof ein trockenes Eckchen',funk:[
{wer:'lakuee',t:'Ich könnte Seb anrufen. Oder Ziege. Oder irgendwen.'},
{wer:'lakuee',t:'Und was sag ich dann? „Hi, wir reden zwar nicht, aber hast du ein Kissen?“'}]},
{typ:'rede',wer:'polizist',ort:'hbf',haltung:'stehen',text:'Eine Taschenlampe leuchtet dir ins Gesicht',zeilen:[
{wer:'polizist',t:'Sie schon wieder. Diesmal ohne Blut, das ist ein Fortschritt.'},
{wer:'lakuee',t:'Ich wart auf den Zug.'},
{wer:'polizist',t:'Der nächste fährt um 5:12. Ich hab Sie also nicht gesehen, bis 5:12. Und Ihre Tasche sehe ich übrigens auch nicht. Ihre Tasche läuft gerade die Treppe hoch.'}]},
{typ:'folge',wer:'passant',von:'hbf',nach:'laurentius',musik:'spannung',text:'Da geht einer mit deiner Tasche. Hinterher, aber leise.'},
{typ:'szene',musik:'szene',bilder:[
{wer:'passant',t:'Moment. Das ist nicht meine. In meiner ist kein Farn. Warum ist da ein FARN drin?',ort:'laurentius',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Der mag Tapetenwechsel.',ort:'laurentius',kamera:'nah'},
{wer:'passant',t:'Ich schlaf seit zwei Jahren draußen. Ich hab keinen mehr, den ich wecken kann. Und du? Hast du wen?',ort:'laurentius',haltung:'sitzen',kamera:'nah'},
{wer:'lakuee',t:'Schon. Sechs Stück. Aber wir haben Streit.',ort:'laurentius',haltung:'sitzen',kamera:'nah'},
{wer:'passant',t:'Dann bist du nicht obdachlos, Junge. Dann bist du bockig. Geh klingeln.',ort:'laurentius',kamera:'nah'}]},
{typ:'wahl',wer:'lakuee',frage:'Zwei Uhr nachts. Bei wem klingelst du?',optionen:[
{t:'Bei Seb. Da ist die Luft am dicksten, also hilft lüften.',zu:'s1',setze:{couch:'seb'}},
{t:'Bei Ziege. Der stellt keine Fragen, höchstens einen Tee hin.',zu:'z1',setze:{couch:'ziege'}},
{t:'Bei Lord Super Krähe. Der ist um zwei sowieso wach.',zu:'k1',setze:{couch:'kraehe'}}]},
{typ:'raum',id:'s1',raum:'seb_bude',text:'Klingel bei Seb'},
{typ:'szene',bilder:[
{wer:null,t:'Seb macht auf. Guckt auf die Taschen, auf den Farn, auf dich. Geht wortlos rein und räumt drei Gehäuse vom Sofa.',raum:'seb_bude',punkt:'a',mit:['lakuee'],kamera:'schulter'},
{wer:'seb',t:'Wasser ist an, Kissen riecht nach Lötzinn. Wir sind noch zerstritten, ja? Das hier zählt nicht.',raum:'seb_bude',punkt:'tisch',kamera:'nah'},
{wer:'lakuee',t:'Auf gar keinen Fall zählt das.',raum:'seb_bude',punkt:'a',kamera:'nah'}]},
{typ:'spiel',spiel:'pcbau',titel:'Um halb drei zusammen einen Rechner bauen, damit keiner reden muss',schwer:2},
{typ:'raus',zu:'gem',text:'Am Morgen liegt ein Schlüssel auf deiner Jacke. Geh Brötchen holen.'},
{typ:'raum',id:'z1',raum:'garten',text:'Klopf an die Laube in Cronenberg'},
{typ:'szene',bilder:[
{wer:'ziege',t:'Der Farn zuerst. Der hat Durst. Du nur Kummer, der hält sich.',raum:'garten',punkt:'wirt',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Der ist tot, Ziege.',raum:'garten',punkt:'a',kamera:'nah'},
{wer:'ziege',t:'Das sagen alle immer so schnell.',raum:'garten',punkt:'wirt',kamera:'nah'}]},
{typ:'spiel',spiel:'giessen',titel:'Nachtschicht im Grünen: ein Farn, drei Pflanzen, wenig Wasser',schwer:1},
{typ:'raus',zu:'gem',text:'Du wachst unter vier Decken auf. Der Farn hat einen grünen Punkt. Geh frische Luft schnappen.'},
{typ:'raum',id:'k1',raum:'kraehe_keller',text:'Runter zu Lord Super Krähe'},
{typ:'szene',bilder:[
{wer:'kraehe',t:'Der Lord gewährt Asyl. Das Gästebett ist ein Sitzsack, der Sitzsack ist kaputt, Frühstück gibt es um sechzehn Uhr.',raum:'kraehe_keller',punkt:'wirt',mit:['lakuee'],haltung:'sitzen',kamera:'halb'},
{wer:'lakuee',t:'Warum bist du aus der Gruppe raus?',raum:'kraehe_keller',punkt:'a',kamera:'nah'},
{wer:'kraehe',t:'Spiel. Nicht fragen. Spieler zwei ist frei.',raum:'kraehe_keller',punkt:'wirt',haltung:'zocken',kamera:'nah'}]},
{typ:'spiel',spiel:'zocken',titel:'Koop bis zum Morgengrauen. Krähe rettet dich elfmal und sagt kein einziges Mal was dazu.',schwer:2},
{typ:'raus',text:'Als du aufwachst, liegt eine Decke auf dir. Der Lord behauptet, die sei von allein gefallen. Geh Kaffee holen.'},
{typ:'szene',id:'gem',welt:{zeit:'tag',wetter:'klar'},musik:'traurig',bilder:[
{wer:'erna',t:'Der Junge denkt, ich hab den Brief nicht gelesen. Er hat ihn in die Altpapierkiste gelegt. In MEINE Altpapierkiste.',raum:'bude',punkt:'b',kamera:'nah'},
{wer:'mira',t:'Und was machen Sie jetzt, Frau Erna?',raum:'bude',punkt:'a',kamera:'halb'},
{wer:'erna',t:'Erst mal gar nichts. Und dann alles auf einmal. Hol mir mal das gute Geschirr runter, Kind. Ich komm da nicht mehr dran.',raum:'bude',punkt:'b',kamera:'nah'}]},
{typ:'ende',t:'Wer dich um zwei Uhr nachts reinlässt, obwohl er sauer ist, ist nicht dein Problem. Der ist deine Adresse.'}]},

{id:'q17',nr:17,titel:'Krähe ausgeflogen',haupt:true,geber:'ziege',ort:'kraehe_keller',lohn:120,schritte:[
{typ:'szene',welt:{strom:true,wetter:'klar',zeit:'tag'},musik:'szene',bilder:[
{wer:'ziege',t:'Laküe, komm mal nach Barmen. Der Keller vom Lord ist aufgeräumt.',ort:'kraehe_keller',kamera:'nah'},
{wer:'lakuee',t:'Wie, aufgeräumt?',ort:'kraehe_keller',kamera:'nah'},
{wer:'ziege',t:'Man sieht den Boden. Es ist ein Teppich. Er ist BLAU, Laküe. Das wusste keiner.',ort:'kraehe_keller',mit:['lakuee'],kamera:'halb'}]},
{typ:'szene',wenn:{couch:'kraehe'},bilder:[
{wer:'lakuee',t:'Gestern Nacht hat er mich noch elfmal gerettet. Ich war nur eben Kaffee holen.',ort:'kraehe_keller',mit:['ziege'],kamera:'nah'},
{wer:'ziege',t:'Manche Leute gehen erst, wenn der Gast zugedeckt ist.',ort:'kraehe_keller',kamera:'nah'}]},
{typ:'raum',raum:'kraehe_keller',text:'Seht euch im Keller um'},
{typ:'spiel',spiel:'hacken',titel:'Krähes Rechner. Passwort-Hinweis: „Was mich keiner fragt“',schwer:2},
{typ:'szene',bilder:[
{wer:null,t:'Das Passwort war „wiegehtsdir“. Auf dem Bildschirm: eine Bewerbung, eine Zusage, ein Zimmer in Remscheid.',raum:'kraehe_keller',punkt:'wirt',mit:['lakuee','ziege'],kamera:'schulter'},
{wer:'lakuee',t:'Lagerleitung Nachtschicht, Hasten. Er hat sich vor drei Wochen beworben. Als wir noch alle zusammen waren.',raum:'kraehe_keller',punkt:'a',kamera:'nah'},
{wer:'ziege',t:'Dann waren wir da wohl schon nicht mehr alle zusammen.',raum:'kraehe_keller',punkt:'b',kamera:'nah'}]},
{typ:'raus',text:'Ab nach Remscheid'},
{typ:'geh',ort:'remscheid_hbf',art:'auto',mit:['ziege'],r:40,musik:'auto',text:'Mit Ziege nach Remscheid. Nicht nach dem Weg fragen, Ziege kennt nur Himmelsrichtungen.',funk:[
{wer:'ziege',t:'Weißt du, wann ich den Lord das letzte Mal beim richtigen Namen genannt hab?'},
{wer:'lakuee',t:'Wann?'},
{wer:'ziege',t:'Genau. Wir haben dem eine Krone aufgesetzt und nie geguckt, ob die drückt.'}]},
{typ:'rede',wer:'passant',ort:'remscheid_hbf',haltung:'stehen',text:'Frag die Frau am Bahnhofsbüdchen',zeilen:[
{wer:'lakuee',t:'Haben Sie einen gesehen, der redet wie ein Königshaus?'},
{wer:'passant',t:'„Gute Frau, der Lord wünscht ein Käsebrötchen“? Drei Abende hintereinander, Punkt sechs. Lässt immer einen Euro mehr liegen. Netter Kerl. Isst allein.'},
{wer:'passant',t:'Der klebt überall so kleine Kronen hin. Laternen, Bänke. Als wollt er, dass ihn einer findet, aber nicht zugeben, dass er das will.'}]},
{typ:'sammeln',ort:'stadtpark_rs',was:'Kronen-Aufkleber',n:5,r:110,text:'Folge den kleinen goldenen Kronen durch den Stadtpark'},
{typ:'spiel',spiel:'zocken',titel:'Spielecafé: Auf Platz 1 steht „LSK“. Der Wirt redet nur mit Leuten, die ihn schlagen.',schwer:3},
{typ:'rede',wer:'passant',ort:'hasten',haltung:'reden',welt:{zeit:'abend'},text:'Frag Krähes neuen Schichtleiter am Lager',zeilen:[
{wer:'passant',t:'Euer Kumpel? Dritte Schicht, und mein Lager läuft wie nie. Der redet mit der Truppe, als wären das Ritter. Die sind plötzlich PÜNKTLICH.'},
{wer:'lakuee',t:'Hat er mal was von uns erzählt?'},
{wer:'passant',t:'Dass er vier Anrufe verpasst hat. Mehr nicht. Da geht er grade, zur Müngstener Brücke runter. Macht er vor jeder Schicht. Pommes essen am Fluss.'}]},
{typ:'folge',wer:'kraehe',von:'hasten',nach:'muengsten',musik:'still',text:'Geh ihm nach. Er soll sich nicht erschrecken. Und du brauchst noch einen ersten Satz.'},
{typ:'szene',musik:'traurig',bilder:[
{wer:null,t:'Unten im Tal, an der Wupper. Ein Holztisch, eine Portion Pommes, ein Lord ohne Krone.',ort:'muengsten',kamera:'schwenk'},
{wer:'kraehe',t:'Du läufst wie ein Schrank, Laküe. Ich hör dich seit Hasten.',ort:'muengsten',mit:['lakuee'],haltung:'sitzen',kamera:'halb'},
{wer:'lakuee',t:'Schöner Teppich übrigens. In deinem Keller.',ort:'muengsten',kamera:'nah'},
{wer:'kraehe',t:'Blau, ne? Hatte ich selbst vergessen.',ort:'muengsten',haltung:'sitzen',kamera:'nah'}]},
{typ:'wahl',wer:'kraehe',frage:'Er schiebt dir die Pommes hin. Was sagst du?',optionen:[
{t:'„Wie gehts dir?“ Und dann mal zehn Minuten die Klappe halten.',zu:'t1',setze:{kraehe_geredet:true}},
{t:'„Komm zurück. Ohne dich kriegen wir TALWERK nicht klein.“',zu:'f1',setze:{kraehe_geredet:false}}]},
{typ:'chillen',id:'t1',wer:['kraehe','ziege'],ort:'muengsten',sek:50,musik:'szene',text:'Iss Pommes. Hör zu.',zeilen:[
{wer:'kraehe',t:'Vier Anrufe. 20:41, 20:42, 20:42, 20:43. Ich hatte die Kopfhörer auf und hab zwischen zwei Runden rumgeprahlt.'},
{wer:'kraehe',t:'Der ruft MICH an, Laküe. Nicht dich, nicht Mike. Mich. Und ich sitz da mit einer Plastikkrone.'},
{wer:'lakuee',t:'Du konntest das nicht wissen.'},
{wer:'kraehe',t:'Weiß ich. Hilft nur nicht. Aber das ist nicht alles. Ich hab es satt, die Pausenmusik zu sein. Alle lachen, keiner fragt.'},
{wer:'ziege',t:'Wir haben dich für Wetter gehalten. Immer da, immer laut. Wetter fragt man nicht, wies ihm geht.'},
{wer:'kraehe',t:'Hier bin ich einer, der was kann. Den Job behalt ich, damit das klar ist.'},
{wer:'lakuee',t:'Sollst du auch. Ich will den Kumpel zurück, nicht den Pausenclown.'}]},
{typ:'szene',wenn:{karte_ehrlich:false},musik:'traurig',bilder:[
{wer:'kraehe',t:'Der helle Fleck auf Sebs Grafikkarte. „Kalk“, hast du gesagt. Laküe, ich hab den Aufkleber selbst ausgeschnitten. Ich hab ihn sofort erkannt.',ort:'muengsten',haltung:'sitzen',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'Du wusstest das? Die ganze Zeit? Warum hast du nichts gesagt?',ort:'muengsten',kamera:'nah'},
{wer:'kraehe',t:'Ich wollt gucken, ob du es sagst. Hab lange geguckt.',ort:'muengsten',haltung:'sitzen',kamera:'nah'},
{wer:'lakuee',t:'Ich hab dich angelogen. Wegen einer Grafikkarte. Tut mir leid, Krähe. Diesmal ohne Kalk.',ort:'muengsten',kamera:'nah'}]},
{typ:'szene',wenn:{karte_ehrlich:true},bilder:[
{wer:'kraehe',t:'Weißt du, warum ich hier noch sitz und nicht weglauf? Du hast mir mal ein Paket zurückgebracht, das du hättest behalten können. Das vergisst ein Lord nicht.',ort:'muengsten',haltung:'sitzen',mit:['lakuee'],kamera:'nah'}]},
{typ:'szene',wenn:{kraehe_sieg:true},bilder:[
{wer:'kraehe',t:'Als ich das Turnier gewonnen hab, habt ihr mich durch halb Barmen getragen. Am nächsten Tag hat keiner angerufen. Der Pokal steht jetzt in der Kantine.',ort:'muengsten',haltung:'sitzen',kamera:'nah'},
{wer:'lakuee',t:'Dann ruf ich ab jetzt am nächsten Tag an.',ort:'muengsten',kamera:'nah'}]},
{typ:'szene',wenn:{kraehe_sieg:false},bilder:[
{wer:'kraehe',t:'Nach dem verlorenen Turnier habt ihr gesagt: Ist doch nur ein Spiel. Für mich war es das erste Mal, dass ich in was richtig gut war.',ort:'muengsten',haltung:'sitzen',kamera:'nah'},
{wer:'lakuee',t:'Das war dumm von uns. War nicht nur ein Spiel.',ort:'muengsten',kamera:'nah'}]},
{typ:'szene',zu:'gem',bilder:[
{wer:'kraehe',t:'Ich muss zur Schicht. Aber wenn Erna ruft, dann komm ich. Der Lord hat… ach, scheiß drauf. Ich komm. Einfach ich.',ort:'muengsten',mit:['lakuee','ziege'],kamera:'halb'}]},
{typ:'szene',id:'f1',musik:'still',bilder:[
{wer:'kraehe',t:'Zurückkommen. Weil ihr mich BRAUCHT. Verstehe. Euch fehlt der Mann am Rechner.',ort:'muengsten',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'So mein ich das nicht.',ort:'muengsten',kamera:'nah'},
{wer:'kraehe',t:'Du bist hundert Leute fragen gegangen, wo ich bin, und mich fragst du nicht mal, WIE. Der Lord muss zur Schicht. Iss die Pommes auf.',ort:'muengsten',kamera:'halb'}]},
{typ:'rede',wer:'ziege',ort:'muengsten',haltung:'rauchen',text:'Ziege sitzt am Ufer und wirft Steinchen',zeilen:[
{wer:'ziege',t:'Wenn du an einer Pflanze ziehst, wächst sie nicht schneller. Du hast sie dann nur in der Hand.'},
{wer:'lakuee',t:'Ich habs verkackt.'},
{wer:'ziege',t:'Halb. Er hat dir seine Pommes dagelassen. Kein Mensch lässt Pommes für einen Feind da.'}]},
{typ:'szene',id:'gem',welt:{zeit:'nacht'},musik:'chill',bilder:[
{wer:null,t:'Auf dem Holztisch klebt eine kleine goldene Krone. Darunter hat jemand mit Kuli geschrieben: „Hier saßen drei.“',ort:'muengsten',kamera:'boden'},
{wer:'ziege',t:'Fahren wir? Ich glaub, Norden ist da, wo es nach Zuhause riecht.',ort:'muengsten',mit:['lakuee'],kamera:'halb'}]},
{typ:'ende',t:'Man kann jemanden jahrelang jeden Tag sehen und ihn nie fragen, wie es ihm geht. Jetzt weißt du es besser.'}]},

{id:'q18',nr:18,titel:'Sechs Tassen Kaffee',haupt:true,geber:'erna',ort:'bude',lohn:150,schritte:[
{typ:'szene',welt:{strom:true,wetter:'klar',zeit:'tag'},musik:'szene',bilder:[
{wer:'erna',t:'Setz dich. Du hast mich angelogen. Mit einem Farn.',raum:'bude',punkt:'b',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Die hätten dich rausgeschmissen, Erna.',raum:'bude',punkt:'a',haltung:'traurig',kamera:'nah'},
{wer:'erna',t:'MICH? Ich wohn hier seit 1966. Ich hab zwei Vermieter überlebt und einen Papagei. Ab heute wohnst du wieder hier. Das war das eine.',raum:'bude',punkt:'b',kamera:'nah'},
{wer:'erna',t:'Das andere: Zwölf Tassen hatte ich zur Hochzeit. Sechs sind kaputt, jede bei einem Streit. Und nach jedem Streit wurde aus dem Rest wieder getrunken. Sechs Stück. Sechs Hornochsen.',raum:'bude',punkt:'tisch',kamera:'nah'}]},
{typ:'wahl',wer:'erna',frage:'„Um vier sitzen die alle hier. Wie, das überlass ich dir.“',optionen:[
{t:'Notlüge: „Erna ist umgefallen. Kommt sofort.“',zu:'l1'},
{t:'Die Wahrheit. Bei jedem einzeln klingeln und den Mund aufmachen.',zu:'w1'}]},
{typ:'spiel',id:'l1',spiel:'funk',titel:'Rundruf ans ganze Tal: Erna braucht euch. (Technisch gesehen stimmt das.)',schwer:2},
{typ:'szene',zu:'gem',bilder:[
{wer:null,t:'Neun Minuten später. Zwei Reifen auf dem Gehweg, ein Abschlepper quer, Mike rennt vier Etagen hoch, ohne die Treppe zu bemerken.',ort:'bude',kamera:'drohne',effekt:'wackeln'},
{wer:'ayhmed',t:'WO IST SIE? Ich hab einen Arzt am Telefon, noch einen in Reserve und einen Kumpel mit einer Trage! Erna! ERNA!',raum:'bude',punkt:'a',mit:['mike','seb'],kamera:'halb',effekt:'wackeln'},
{wer:'erna',t:'Schuhe aus.',raum:'bude',punkt:'b',haltung:'sitzen',kamera:'nah'},
{wer:'mike',t:'Sie isst KUCHEN. Laküe, ich hab im Treppenhaus gebetet! Ich hab dem da oben meine Boxhalle versprochen!',raum:'bude',punkt:'c',kamera:'nah'},
{wer:'erna',t:'Dann haltet ihr beide das mal schön ein. Und du, Laküe, spülst eine Woche. Mit so was scherzt man nicht. Auch wenn es klappt.',raum:'bude',punkt:'b',kamera:'nah'}]},
{typ:'rede',id:'w1',wer:'mike',ort:'halle',haltung:'boxen',text:'Mike trainiert draußen vor der Halle. Sag, wie es ist.',zeilen:[
{wer:'lakuee',t:'Ich vermiss euch. So. Jetzt ist es raus.'},
{wer:'mike',t:'…'},
{wer:'lakuee',t:'Sag was, Mike.'},
{wer:'mike',t:'Ich kann nicht, ich heul gleich, und da drüben gucken meine Schüler. Wann bei Erna?'}]},
{typ:'rede',wer:'ayhmed',ort:'abschlepp',haltung:'schrauben',text:'Ayhmed liegt unter dem Schlepper und tut beschäftigt',zeilen:[
{wer:'lakuee',t:'Ich hätt dir das mit dem Code sagen müssen. Nicht um fünf Uhr früh im Wartezimmer.'},
{wer:'ayhmed',t:'Weißt du, was ich diese Woche gemacht hab? Vierzig Autos. VIERZIG. Weil wenn ich anhalte, hör ich das Wartezimmer.'},
{wer:'ayhmed',t:'Um vier? Ich bin um drei da. Ich bring wen mit. Nein, ich bring keinen mit. Nur mich. Ist das komisch, wenn ich nur mich mitbringe?'}]},
{typ:'rede',wer:'seb',ort:'seb_bude',haltung:'rauchen',text:'Seb steht vor der Haustür, drei Kippen neben dem Aschenbecher',zeilen:[
{wer:'seb',t:'Wenn ich da hochgeh, gucken mich alle an.'},
{wer:'lakuee',t:'Ja.'},
{wer:'seb',t:'Du sollst sagen, dass es nicht schlimm wird.'},
{wer:'lakuee',t:'Es wird schlimm. Und danach gibts Kuchen. Komm.'}]},
{typ:'raum',id:'gem',raum:'klinik',text:'Einer fehlt noch. Hol Lakrümeli. Er hat Bettruhe und eine andere Meinung dazu.'},
{typ:'szene',wenn:{klinik_strom:true},bilder:[
{wer:'sani',t:'Der Generator steht immer noch bei uns im Keller. Die Nachtschwestern haben ihm einen Namen gegeben. Er heißt Ayhmed. Weil er so laut ist und nie ausgeht.',raum:'klinik',punkt:'wirt',mit:['lakuee'],kamera:'halb'}]},
{typ:'szene',wenn:{klinik_strom:false},bilder:[
{wer:'sani',t:'Jeden Abend steht hier eine Frau mit Taschenlampe und fragt nach Herrn Lakrümeli. Sie kennt ihn gar nicht. Sie sagt, sie hat ihm geleuchtet, das verbindet.',raum:'klinik',punkt:'wirt',mit:['lakuee'],kamera:'halb'}]},
{typ:'rede',wer:'lakruemeli',raum:'klinik',punkt:'c',haltung:'sitzen',text:'Lakrümeli sitzt schon angezogen im Rollstuhl',zeilen:[
{wer:'sani',t:'Zwei Stunden Ausgang. ZWEI. Kein Alkohol, kein Heben, nicht lachen, wegen der Rippen.'},
{wer:'lakruemeli',t:'Nicht lachen? Bei DENEN? Dann können Sie mich gleich hierbehalten.'},
{wer:'lakruemeli',t:'Laküe, der Rollstuhl zieht nach links. Vorderes Lager. Hab ich beim ersten Schieben gemerkt. Haben die hier einen Zehner-Schlüssel?'}]},
{typ:'raus',text:'Schieb ihn raus. Er grüßt jede Tür.'},
{typ:'rennen',punkte:['klinik','arrenberg','luise','oelberg'],sek:240,art:'auto',musik:'auto',text:'Rollstuhl aufs Dach, Lakrümeli auf den Beifahrersitz. Bis vier am Ölberg, aber er merkt jedes Schlagloch.'},
{typ:'szene',wenn:{kraehe_geredet:true},bilder:[
{wer:null,t:'Vor der Haustür sitzt einer auf der Stufe. Keine Krone. Dafür Käsebrötchen für alle.',ort:'bude',kamera:'schwenk'},
{wer:'kraehe',t:'Ihr habt am nächsten Tag angerufen. Hab ich mir im Kalender angestrichen. Rot.',ort:'bude',mit:['lakuee','lakruemeli'],haltung:'sitzen',kamera:'nah'}]},
{typ:'szene',wenn:{kraehe_geredet:false},bilder:[
{wer:'erna',t:'Hallo, spreche ich mit dem Lord? Hier ist Erna. Ich frag nicht, ob du kommst. Ich frag, wie es dir geht. Ich hab Zeit.',raum:'bude',punkt:'b',kamera:'nah'},
{wer:null,t:'Sie telefoniert vierzig Minuten. Dann hält unten ein Taxi aus Remscheid.',ort:'bude',kamera:'drohne'},
{wer:'kraehe',t:'Sie hat gefragt. Als Erste. Rutsch mal, Laküe.',raum:'bude',punkt:'a',mit:['lakuee'],kamera:'nah'}]},
{typ:'raum',raum:'bude',musik:'still',text:'Vier Uhr. Hoch an den Küchentisch.'},
{typ:'szene',bilder:[
{wer:null,t:'Sechs Tassen. Sechs Männer, die ihre Schnürsenkel studieren. Vor dir steht ein Senfglas.',raum:'bude',punkt:'tisch',mit:['seb','lakruemeli','ziege','kraehe','ayhmed','mike'],kamera:'schwenk'},
{wer:'lakuee',t:'Krieg ich keine Tasse?',raum:'bude',punkt:'a',kamera:'nah'},
{wer:'erna',t:'Du gehörst zum Haushalt. Regeln: Keiner geht, bevor er leer hat. Keiner ist leer, bevor er geredet hat. Wer schreit, spült.',raum:'bude',punkt:'b',kamera:'nah'},
{wer:null,t:'Die Wanduhr tickt. Ayhmed hält es elf Sekunden aus. Das ist sein Rekord.',raum:'bude',punkt:'tisch',kamera:'total'}]},
{typ:'chillen',wer:['ayhmed','mike','ziege','seb','kraehe','lakruemeli','erna'],raum:'bude',sek:75,text:'Bleib sitzen. Diesmal bleiben alle sitzen.',zeilen:[
{wer:'ayhmed',t:'Es war meine Schuld. Ich sollte ihn abholen. Ich hab achtzig Euro hinterhergefahren.'},
{wer:'mike',t:'Quatsch, meine. Ich hab ihm gesagt: Geh ruhig allein, der Ölberg ist Zuhause.'},
{wer:'ziege',t:'Ich hab geschlafen. Elfmal hat es geklingelt.'},
{wer:'kraehe',t:'ELF? Bei mir viermal! Und ich war WACH! Ich war ja wohl deutlich mehr schuld als du!'},
{wer:'seb',t:'Leute. Ich hab das verdammte Programm geschrieben.'},
{wer:'ayhmed',t:'Okay, gut, Seb führt.'},
{wer:'lakuee',t:'Er hat mich gefragt, ob ich mitkomme. Ich hab gesagt, er braucht zu lange.'},
{wer:'lakruemeli',t:'Darf das Opfer auch mal? Ich war ZWANZIG MINUTEN beim Kaffee, weil es zwei Sorten gab. Wär ich schneller gewesen, hätt ich die Penner verpasst. Ha! Aua. Nicht lachen. AUA.'},
{wer:'erna',t:'Schuld sind die, die zugetreten haben. Und die, die dafür bezahlen. Und jetzt trinkt, er wird kalt.'},
{wer:'seb',t:'Ich hab Angst gehabt, dass ihr mich wegschickt.'},
{wer:'mike',t:'Seb. Komm her. Nein, richtig. Ich brech dir nichts.'}]},
{typ:'szene',musik:'szene',bilder:[
{wer:'lakuee',t:'Eine Sache noch. Die hab ich seit der Nacht im Schrank.',raum:'bude',punkt:'a',haltung:'tragen',kamera:'halb'},
{wer:null,t:'Die Tüte. Wärmeleitpaste. Tomatendünger. Lakritz. Duftbaum. Schuhdeo. Keiner sagt was. Auf dem Duftbaum ist ein brauner Fleck.',raum:'bude',punkt:'tisch',kamera:'boden'},
{wer:'ayhmed',t:'Vanille. Der weiß, dass ich Vanille… ich muss mal kurz ans Fenster.',raum:'bude',punkt:'c',haltung:'traurig',kamera:'nah'},
{wer:'lakruemeli',t:'War im Angebot! Macht da jetzt keinen Film draus! …Der Kaffee, Erna, ist das der gute?',raum:'bude',punkt:'tisch',haltung:'sitzen',kamera:'nah'},
{wer:'erna',t:'Das ist der gute, Junge. Den hab ich aufgehoben, bis ihr alle da seid.',raum:'bude',punkt:'b',kamera:'nah'}]},
{typ:'raus',text:'Es ist dunkel geworden. Bring Lakrümeli runter. Er ist drei Stunden über der Zeit.'},
{typ:'szene',welt:{zeit:'nacht'},musik:'spannung',bilder:[
{wer:'torben',t:'Ach, sitzt ihr alle wieder zusammen? Endlich! Ich hab extra Kuchen geholt. Ich stör auch gar nicht.',ort:'bude',mit:['lakuee','erna'],kamera:'halb'},
{wer:'erna',t:'Wer Kuchen bringt, stört nie. Setz dich, Torben.',ort:'bude',kamera:'nah'},
{wer:null,t:'Er bleibt bis Mitternacht und spült sogar. Nur seine Tasse steht am Ende noch voll da. Erna guckt sie lange an und sagt nichts.',ort:'bude',kamera:'schulter'}]},
{typ:'ende',t:'Sechs Tassen, ein Senfglas. Gebrochen ist heute keine. Erna hat trotzdem nachgezählt.'}]},

{id:'q19',nr:19,titel:'Der Plan',haupt:true,geber:'seb',ort:'werkstatt',lohn:200,schritte:[
{typ:'szene',welt:{strom:true,wetter:'klar',zeit:'tag'},musik:'chill',bilder:[
{wer:'erna',t:'Junge, du bist über dreißig, und dein Wäscheständer steht in meinem Flur. Du brauchst was Eigenes. Eine Tür, die nur dir gehört. Damit du sie auflassen kannst.',raum:'bude',punkt:'b',mit:['lakuee','seb'],kamera:'halb'},
{wer:'seb',t:'Und wir brauchen einen Ort, den TALWERK nicht kennt. Bude, Halle, Kneipe, alles schon auf deren Liste. Gib mal das Handy.',raum:'bude',punkt:'a',kamera:'nah'}]},
{typ:'wahl',wer:'seb',frage:'Seb wischt durch die Wohnungsanzeigen. „Drei Stück, die wir bezahlen können. Also, die Erna bezahlen kann. Kaution kommt aus der Keksdose.“',optionen:[
{t:'Südstadt, unterm Dach: 34 m², davon 9 zum aufrecht Stehen. Blick übers ganze Tal.',zu:'dach',setze:{wohnung:'dach'}},
{t:'Arrenberg, direkt an der Schwebebahn: Alle vier Minuten tanzt das Geschirr.',zu:'bahn',setze:{wohnung:'bahn'}},
{t:'Ölberg, Souterrain, zwei Häuser neben Erna: „Charmant.“ Das Wort stand dreimal in der Anzeige.',zu:'keller',setze:{wohnung:'keller'}}]},
{typ:'rede',id:'dach',zu:'umzug',wer:'passant',ort:'stadthalle',haltung:'reden',text:'Triff die Vermieterin an der Stadthalle und schau dir das Dachzimmer an',zeilen:[
{wer:'passant',t:'Achtung, Balken. Achtung, Balken. Achtung … ja, der auch. Dafür sehen Sie von hier jedes Licht im Tal.'},
{wer:'lakuee',t:'Und jedes, das ausgeht. Ich nehm sie.'}]},
{typ:'rede',id:'bahn',zu:'umzug',wer:'passant',ort:'arrenberg',haltung:'reden',text:'Schau dir das Zimmer an der Schwebebahn an',zeilen:[
{wer:'passant',t:'Ruhige Lage. Also zwischen den Bahnen. Die Fahrerin winkt sogar rein. Junge Frau, etwas streng.'},
{wer:'lakuee',t:'Mira. Dann hab ich ja schon eine Klingel. Ich nehm sie.'}]},
{typ:'rede',id:'keller',wer:'passant',ort:'oelberg',haltung:'reden',text:'Schau dir das Souterrain am Ölberg an',zeilen:[
{wer:'passant',t:'Tageslicht gibt es von elf bis elf Uhr zwanzig. Man sieht viele Schuhe. Man lernt die Leute anders kennen.'},
{wer:'lakuee',t:'Krähe wird durchdrehen vor Glück. Ich nehm sie.'}]},
{typ:'szene',id:'umzug',musik:'sieg',bilder:[
{wer:null,t:'Der Umzug dauert elf Minuten: zwei Taschen, ein Farn, ein Senfglas. Und dann stehen sie alle in einem leeren Zimmer und grinsen.',ort:'oelberg',mit:['lakuee','mike','seb','lakruemeli'],kamera:'schwenk'},
{wer:'torben',t:'Ich hab die Kartons getragen! Beide! Soll ich den Zweitschlüssel nehmen? Einer muss doch den Farn gießen, wenn ihr unterwegs seid.',ort:'oelberg',haltung:'tragen',kamera:'nah'},
{wer:'lakuee',t:'Drei Schlüssel. Mike, Seb, Torben. Erste eigene Tür meines Lebens, und ich geb sofort die Schlüssel weg.',ort:'oelberg',mit:['torben','mike'],kamera:'nah'}]},
{typ:'szene',musik:'spannung',bilder:[
{wer:null,t:'Für den Plan reicht das Zimmer nicht. Auf Lakrümelis Hebebühne steht das Umspannwerk, gebaut aus Keksdosen, Modellbahn und einem halben Toaster.',raum:'werkstatt',punkt:'tisch',mit:['seb','lakruemeli','ayhmed','mike'],kamera:'schwenk'},
{wer:'seb',t:'Hier drin steht der Kasten, der entscheidet, wer Strom hat und wer nicht. Wenn wir seine Protokolle haben, kann keiner mehr „Störung“ sagen.',raum:'werkstatt',punkt:'wirt',kamera:'nah'},
{wer:'ayhmed',t:'Und warum ist der Wachmann ein Gummibär?',raum:'werkstatt',punkt:'a',kamera:'nah'},
{wer:'lakruemeli',t:'Weil die Spielzeugpolizei im Dreierpack teurer war. Der ANGEBISSENE ist die MANTIS. Eine Wachmaschine, groß wie ein Bus. Gibt nur eine davon.',raum:'werkstatt',punkt:'tisch',haltung:'sitzen',kamera:'halb'},
{wer:'mike',t:'Tut mir leid. Ich wusste nicht, dass der wichtig ist.',raum:'werkstatt',punkt:'b',kamera:'nah'}]},
{typ:'szene',wenn:{platte:true},bilder:[
{wer:'seb',t:'Die Platte liegt in Ernas Nähkasten, unter den Knöpfen. Sie zeigt, WIE das Programm arbeitet. Aber nicht, wer auf den Knopf drückt.',raum:'werkstatt',punkt:'wirt',mit:['lakuee','lakruemeli'],kamera:'nah'},
{wer:'lakruemeli',t:'Fünfundzwanzig Minuten Frischhaltedosen hab ich dafür erklärt. Und mein Auge. Wehe, die bleibt bei den Knöpfen.',raum:'werkstatt',punkt:'tisch',haltung:'sitzen',kamera:'nah'}]},
{typ:'szene',wenn:{platte:false},bilder:[
{wer:'seb',t:'Von der Platte haben wir vier Splitter und einen halben Totenkopf. Damit überzeugst du keinen Richter. Höchstens einen Piraten.',raum:'werkstatt',punkt:'wirt',mit:['lakuee','lakruemeli'],kamera:'nah'},
{wer:'lakruemeli',t:'Dafür habt ihr mich am Stück. Also, damals.',raum:'werkstatt',punkt:'tisch',haltung:'sitzen',kamera:'nah'}]},
{typ:'szene',wenn:{nachbar_freund:true},bilder:[
{wer:'ziege',t:'Mein Gartennachbar war dreißig Jahre Pförtner am Umspannwerk. Seit der Sache mit meinen Pflanzen, wo wir ihm geglaubt haben, bringt er mir Kohlrabi. Und heute das.',raum:'werkstatt',punkt:'c',mit:['lakuee','seb'],kamera:'halb'},
{wer:null,t:'Auf einer Serviette: der alte Dienstplan. Mit einem Kreuz bei halb elf und den Worten „Da schläft der Hund“.',raum:'werkstatt',punkt:'tisch',kamera:'boden'}]},
{typ:'schalter',ort:'umspannwerk',was:'Fotopunkt am Zaun',n:5,r:90,text:'Dreh eine Runde ums Umspannwerk und fotografier Kameras, Tore und Wachleute. Du bist ein begeisterter Vogelfreund.'},
{typ:'folge',wer:'passant',von:'umspannwerk',nach:'arrenberg',text:'Schichtende. Ein Techniker geht nach Hause und redet mit sich selbst. Hör mal, was er sagt.'},
{typ:'szene',musik:'szene',bilder:[
{wer:'passant',t:'Sie laufen mir seit dem Zaun nach. Entweder Sie rauben mich aus, oder Sie sind der Vogelfreund.',ort:'arrenberg',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Vogelfreund.',ort:'arrenberg',kamera:'nah'},
{wer:'passant',t:'Meine Mutter lag in der Klinik, als wir den Arrenberg dunkel gemacht haben. Ich hab den Befehl GELESEN. „Test“. Ich sag nichts. Aber samstags lehn ich die hintere Tür nur an.',ort:'arrenberg',kamera:'nah'}]},
{typ:'rede',wer:'mira',ort:'sonnborn',haltung:'stehen',text:'Mira hat von oben alles im Blick. Hol dir ihren Bericht.',zeilen:[
{wer:'mira',t:'Ich fahr da jeden Tag sechzehnmal vorbei. Bei Regen sitzen die Wachleute im Häuschen und spielen Karten. Nur der Dicke an der Nordseite dreht seine Runde, alle vier Minuten.'},
{wer:'lakuee',t:'Du hast das mitgeschrieben?'},
{wer:'mira',t:'Mein Bruder hat Mist programmiert, ich hing über der Wupper, und Lakrümeli hat eine Milz weniger. Ich hab das LAMINIERT, Laküe.'}]},
{typ:'raum',raum:'werkstatt',text:'Zurück in die Werkstatt. Alle da, alle reden gleichzeitig.'},
{typ:'wahl',wer:'seb',frage:'Ziege und Mira wollen schleichen. Mike und Ayhmed wollen, dass ganz Wuppertal hinguckt. Alle gucken dich an.',optionen:[
{t:'Leise. Rein, Protokolle, raus. Am Montag fehlt denen nur der Schlaf.',zu:'l1',setze:{plan:'leise'}},
{t:'Laut. Wenn alle zum Lärm gucken, guckt keiner zur Hintertür.',zu:'k1',setze:{plan:'laut'}}]},
{typ:'spiel',id:'l1',spiel:'schloss',titel:'Trockenübung mit Mira an Lakrümelis unverkäuflichem Tresor (Inhalt: ein Käsebrot)',schwer:2},
{typ:'chillen',wer:['ziege'],raum:'werkstatt',sek:30,text:'Schleichen lernen bei Ziege',zeilen:[
{wer:'ziege',t:'Du läufst wie einer, der ankommen will. Lauf wie einer, der schon da war.'},
{wer:'mike',t:'Ich versuchs auch mal.'},
{wer:null,t:'Etwas aus Glas fällt um. Dann etwas aus Metall. Dann, nach einer Pause, ein Regal.'},
{wer:'ziege',t:'Mike bleibt beim Auto.'}]},
{typ:'raus',zu:'gem',text:'Raus auf den Hof, der Rest der Truppe ist da'},
{typ:'raus',id:'k1',text:'Raus. Für laut braucht ihr Lautsprecher, und zwar unvernünftig viele.'},
{typ:'sammeln',ort:'schrottplatz',was:'Hupe, Horn oder Lautsprecher',n:7,r:100,text:'Plünder mit Ayhmeds Erlaubnisschein den Schrottplatz. Der Schein ist von 2009 und für ein Karussell.'},
{typ:'spiel',spiel:'mischpult',titel:'Der lauteste Abschleppwagen Europas: abmischen, bis in Remscheid ein Hund bellt',schwer:2},
{typ:'chillen',id:'gem',wer:['lakruemeli','mike','kraehe','ayhmed','seb','torben'],ort:'werkstatt',sek:55,welt:{zeit:'abend'},musik:'chill',text:'Der Abend davor. Feuertonne, Würstchen, und jeder tut so, als hätte er keinen Schiss.',zeilen:[
{wer:'lakruemeli',t:'Ich darf nicht mit. Ich darf nicht mal niesen. Also sitz ich am Funk und sag euch, was ihr falsch macht.'},
{wer:'kraehe',t:'Ich hab Samstag Nachtschicht getauscht. Gegen drei Sonntage. Nur dass das hier mal einer würdigt.'},
{wer:'lakuee',t:'Danke, Krähe. Im Ernst.'},
{wer:'kraehe',t:'Oh. Okay. Das ging jetzt schnell. Weitermachen.'},
{wer:'torben',t:'Ich fahr den zweiten Wagen. Ehrlich. Ihr wart die Ersten, die mich gefragt haben, ob ich Senf will.'},
{wer:'ayhmed',t:'Samstag, neun Uhr, hintere Tür! Bruder, ich bin so aufgeregt, ich erzähl das gleich noch mal!'},
{wer:'lakruemeli',t:'Bitte nicht. Der Kiosk hört schon mit.'},
{wer:'mike',t:'Wenn was schiefgeht: Keiner bleibt zurück. Auch nicht für Papier. Schwört.'}]},
{typ:'szene',musik:'spannung',bilder:[
{wer:'erna',t:'Ich hab euch Stullen gemacht. Für jeden zwei. Zähl mal durch, Junge. Wie viele hier wissen, was Samstag ist?',ort:'werkstatt',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Zehn. Alles Freunde.',ort:'werkstatt',kamera:'nah'},
{wer:'erna',t:'Ich schenk seit sechzig Jahren Kaffee aus. Einer hier am Feuer hat heute Angst. Ich weiß nur nicht, ob um euch. Oder vor euch.',ort:'werkstatt',kamera:'nah'},
{wer:null,t:'Du guckst in die Runde. Seb kaut an den Nägeln. Krähe starrt aufs Handy. Ayhmed flüstert ins dritte Telefon. Torben hält Lakrümeli den Teller.',ort:'werkstatt',kamera:'schulter',effekt:'zeitlupe'}]},
{typ:'ende',t:'Zehn Leute wissen, wann es losgeht. Einer zu viel.'}]},

{id:'q20',nr:20,titel:'Umspannwerk',haupt:true,geber:'mike',ort:'umspannwerk',lohn:500,schritte:[
{typ:'szene',welt:{strom:true,wetter:'regen',zeit:'nacht'},musik:'spannung',bilder:[
{wer:null,t:'Samstag, 20:52 Uhr. Regen auf Blech. Hinter dem Zaun summt etwas, das eine halbe Stadt im Griff hat.',ort:'umspannwerk',kamera:'drohne'},
{wer:'lakruemeli',t:'Funkprobe. Hier Basis Milzlos. Wenn einer an der MANTIS vorbeikommt: Schrauben mitbringen. Die kosten einzeln ein Vermögen.',raum:'werkstatt',punkt:'tisch',haltung:'sitzen',kamera:'nah'},
{wer:'mike',t:'Laküe? Hab Schiss.',ort:'umspannwerk',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'Ich auch. Aber deiner ist zwei Köpfe größer. Komm.',ort:'umspannwerk',kamera:'halb'}]},
{typ:'geh',wenn:{plan:'leise'},ort:'umspannwerk',art:'fuss',mit:['mira','ziege'],r:20,text:'Mit Mira und Ziege an der Nordseite entlang. Kein Wort, kein Ast, kein Mike.',funk:[
{wer:'mira',t:'Laminat sagt: noch vierzig Sekunden, dann kommt der Dicke wieder um die Ecke.'},
{wer:'ziege',t:'Der Regen ist auf unserer Seite. Ich hab vorhin mit ihm geredet.'}]},
{typ:'spiel',wenn:{plan:'leise'},spiel:'schloss',titel:'Angelehnt, hat er gesagt. Aber davor hängt noch ein Gitter.',schwer:3},
{typ:'szene',wenn:{plan:'laut'},musik:'sieg',bilder:[
{wer:null,t:'Ein Abschleppwagen mit neunzehn Hupen biegt um die Ecke. Auf der Ladefläche: Lichterkette, Nebelmaschine und Lord Super Krähe am Mischpult.',ort:'umspannwerk',kamera:'schwenk',effekt:'blitz'},
{wer:'kraehe',t:'GUTEN ABEND, UMSPANNWERK! DER LORD IST ZURÜCK! WO SIND EURE HÄNDE?',ort:'umspannwerk',haltung:'tanzen',kamera:'halb',effekt:'wackeln'},
{wer:'ayhmed',t:'Pannendienst! Wer hat hier eine Panne bestellt? Nein? Dann ist das jetzt eine Überraschungspanne!',ort:'umspannwerk',kamera:'nah'}]},
{typ:'halte',wenn:{plan:'laut'},ort:'umspannwerk',sek:60,r:45,wellen:[{art:'schlaeger',n:4,name:'Wachschutz'},{art:'schlaeger',n:5,name:'Wachschutz'}],musik:'kampf',text:'Halt die Wachen vorne beschäftigt, bis Seb die Hintertür hat. Beschütz den Abschlepper.'},
{typ:'raum',raum:'umspannwerk',musik:'spannung',text:'Rein, bevor die Tür zufällt'},
{typ:'spiel',spiel:'sicherung',titel:'Notlicht an, Alarm aus. Bitte in dieser Reihenfolge.',schwer:3},
{typ:'szene',musik:'dunkel',bilder:[
{wer:null,t:'Auf jedem Bildschirm im Saal erscheint dasselbe Gesicht.',raum:'umspannwerk',punkt:'a',mit:['lakuee','seb'],kamera:'schwenk',effekt:'blitz'},
{wer:'stahl',t:'Guten Abend. Neun Uhr war ausgemacht, richtig? Sie sind elf Minuten zu spät. Ich hatte schon Sorge.',raum:'umspannwerk',punkt:'wirt',kamera:'nah'},
{wer:'seb',t:'Woher weiß die die Uhrzeit? Laküe. WOHER WEISS DIE DIE UHRZEIT?',raum:'umspannwerk',punkt:'tisch',kamera:'nah',effekt:'wackeln'},
{wer:'lakuee',t:'Der Verkehr. Und jetzt machen Sie die Kiste aus, Frau Stahl.',raum:'umspannwerk',punkt:'a',kamera:'nah'}]},
{typ:'szene',wenn:{strom_ehrlich:true},bilder:[
{wer:'stahl',t:'Ihre Akte ist langweilig. Rechnung bezahlt, in kleinen Scheinen, mit Trinkgeld für den Boten. Ehrliche Leute sind so unpraktisch. Man hat nichts gegen sie in der Hand.',raum:'umspannwerk',punkt:'wirt',kamera:'nah'}]},
{typ:'szene',wenn:{strom_ehrlich:false},bilder:[
{wer:'stahl',t:'Ihre Akte beginnt mit einer Nacht am Ölberg, in der plötzlich wieder Licht war, ohne dass jemand bezahlt hätte. Die hebe ich mir auf. Für den richtigen Tag.',raum:'umspannwerk',punkt:'wirt',kamera:'nah'}]},
{typ:'szene',bilder:[
{wer:'stahl',t:'Mein Angebot: Der Ölberg hat nie wieder einen Ausfall. Ihr verletzter Freund bekommt die beste Klinik. Sie gehen einfach nach Hause.',raum:'umspannwerk',punkt:'wirt',kamera:'halb'},
{wer:'lakuee',t:'Und die anderen Viertel?',raum:'umspannwerk',punkt:'a',kamera:'nah'},
{wer:'stahl',t:'Wohnen Sie da?',raum:'umspannwerk',punkt:'wirt',kamera:'nah'}]},
{typ:'wahl',wer:'seb',frage:'Stahl hat Barmen dunkel geschaltet, um dir zu zeigen, dass sie es kann. Seb: „Ich schaff eins, bevor die hier sind! Protokolle oder Licht?“',optionen:[
{t:'„Die Protokolle. Ohne Beweise macht die das morgen wieder.“',zu:'d1'},
{t:'„Mach das Licht an. Da sitzen Leute im Aufzug.“',zu:'l1'}]},
{typ:'spiel',id:'d1',spiel:'hacken',titel:'Protokolle ziehen, während die Tür schon Beulen kriegt',schwer:3},
{typ:'szene',zu:'gem',bilder:[
{wer:'seb',t:'Hab die Liste! Jeder Ausfall, auf die Minute geplant. Ölberg. Arrenberg. Die KLINIK, Laküe, die stand da als „Restlast“.',raum:'umspannwerk',punkt:'tisch',mit:['lakuee'],kamera:'nah'},
{wer:'seb',t:'Aber wer das unterschrieben hat, steht hier nicht. Das liegt auf einem Server in Remscheid.',raum:'umspannwerk',punkt:'tisch',kamera:'halb'},
{wer:null,t:'Durchs Fenster siehst du Barmen. Schwarz. Irgendwo da unten steckt jemand im Aufzug und weiß nicht, dass du dich entschieden hast.',raum:'umspannwerk',punkt:'b',kamera:'total',effekt:'dunkel'}]},
{typ:'spiel',id:'l1',spiel:'sicherung',titel:'Barmen wieder hochfahren, Straße für Straße',schwer:3},
{typ:'szene',bilder:[
{wer:null,t:'Barmen geht an. Erst ein Fenster, dann hundert, dann ein ganzer Hang voller Leute, die nie erfahren werden, dass ihr das wart.',ort:'barmen',kamera:'drohne',effekt:'zeitlupe'},
{wer:'seb',t:'Die Protokolle sind weg. Gelöscht, vor meiner Nase. Aber ich hab gesehen, wohin die Kopie geht: ein Server in Remscheid.',raum:'umspannwerk',punkt:'tisch',mit:['lakuee'],kamera:'nah'},
{wer:'lakuee',t:'Dann war es heute eben nur das Licht. „Nur“. Hör mal, wie das klingt.',raum:'umspannwerk',punkt:'a',kamera:'nah'}]},
{typ:'raus',id:'gem',musik:'boss',text:'Raus hier! Die hintere Tür ist nicht mehr angelehnt. Sie ist weg.'},
{typ:'kampf',ort:'umspannwerk',gegner:[{art:'schlaeger',n:3,name:'Wachschutz'},{art:'boss',n:1,name:'MANTIS'}],mit:['mike'],musik:'boss',text:'Die MANTIS steht im Hof. In echt ist sie nicht angebissen.'},
{typ:'jagd',ort:'engelnberg',n:3,m:3200,mit:['mike'],musik:'auto',text:'Weg vom Umspannwerk! Mike hält dir die Tür auf. Während der Fahrt. Treffpunkt Engelnberg.',ruf:'Halb TALWERK hinter euch!',weg:'Abgehängt. Zähl durch!',funk:[
{wer:'lakruemeli',t:'Basis an alle. Meldet euch. Einzeln. Mit Namen. Ich hab hier eine Liste und einen Puls von hundertsechzig.'},
{wer:'mira',t:'Mira. Seb auch, der übergibt sich nur kurz.'},
{wer:'ayhmed',t:'Ayhmed! Der Schlepper hat ein Loch, wo vorher Tür war, aber sonst super!'},
{wer:'ziege',t:'Ziege ist da. Ich hab einen Schuh verloren. Er war mir eh zu ernst.'}]},
{typ:'szene',bilder:[
{wer:null,t:'Alle da. Unter euch liegt das Tal, nass und leuchtend, und tut, als wär nichts gewesen.',ort:'engelnberg',mit:['lakuee','mike','seb','ziege','ayhmed','kraehe','mira'],kamera:'schwenk'},
{wer:'mike',t:'Keiner zurückgeblieben. Ich hab dreimal gezählt.',ort:'engelnberg',kamera:'nah'},
{wer:'seb',t:'Neun Uhr. Das haben wir EINMAL laut gesagt. An der Feuertonne.',ort:'engelnberg',kamera:'nah'},
{wer:'mike',t:'Krähe. Du warst vorhin zwanzig Minuten nicht am Funk.',ort:'engelnberg',kamera:'nah'},
{wer:'kraehe',t:'KABELPROBLEM! Guckt mich nicht so an! Ich hab drei Sonntage dafür gegeben!',ort:'engelnberg',mit:['mike','ayhmed'],kamera:'nah'},
{wer:'ayhmed',t:'Hört auf! Alle! Hat einer Torben erreicht? Der sollte den zweiten Wagen fahren. Nicht dass dem was passiert ist!',ort:'engelnberg',kamera:'halb'},
{wer:null,t:'Keiner antwortet. Über Langerfeld, genau da, wo Ayhmeds Hof liegt, gehen zwölf Paar Scheinwerfer an. Sie rollen langsam auf sein Tor zu.',ort:'engelnberg',kamera:'total',effekt:'dunkel'}]},
{typ:'ende',t:'Jetzt weißt du, wo die Beweise sind. Und TALWERK weiß, wo ihr wohnt.'}]},

// ---------- Nebenquests ----------
{id:'n07',titel:'Ein Thron für den Lord',haupt:false,ab:11,geber:'kraehe',ort:'kraehe_keller',lohn:140,schritte:[
{typ:'szene',welt:{zeit:'abend'},musik:'chill',bilder:[
{wer:null,t:'Ein Knall aus dem Keller, dann Stille, dann eine sehr würdevolle Stimme: „Der Stuhl hat abgedankt.“',ort:'kraehe_keller',kamera:'total'},
{wer:'kraehe',t:'Neun Jahre hat er mich getragen. Durch vier Turniere und eine Lasagne. Laküe, ein Lord sitzt nicht auf einem Bierkasten.',raum:'kraehe_keller',punkt:'wirt',mit:['lakuee'],kamera:'halb'},
{wer:'kraehe',t:'In Langerfeld ist Sperrmüll. Heute Nacht wird ein Thron geboren.',raum:'kraehe_keller',punkt:'wirt',kamera:'nah'}]},
{typ:'sammeln',ort:'langerfeld',was:'Thronteil',n:6,r:110,text:'Such im Sperrmüll nach Thronteilen: ein Autositz, zwei Stuhlbeine, etwas Goldenes. Krähe berät per Sprachnachricht.'},
{typ:'wahl',wer:'passant',frage:'Eine Frau hält den schönsten Samtsessel der Welt fest. „Den wollte mein Sohn in seine erste eigene Wohnung stellen. Aber wenn Sie ihn dringend brauchen…“',optionen:[
{t:'„Nehmen Sie ihn. Ich helf Ihnen tragen.“',zu:'a1'},
{t:'„Vierzig Euro, und der Junge kriegt dafür was Bequemeres.“',zu:'b1',geld:-40}]},
{typ:'szene',id:'a1',zu:'gem',bilder:[
{wer:null,t:'Vierter Stock, kein Aufzug, der Sessel wiegt so viel wie ein Pony. Oben drückt dir der Sohn eine goldene Gardinenstange in die Hand.',ort:'langerfeld',mit:['lakuee'],kamera:'boden'},
{wer:'lakuee',t:'Das wird keine Lehne. Das wird ein ZEPTER.',ort:'langerfeld',kamera:'nah'}]},
{typ:'szene',id:'b1',bilder:[
{wer:'kraehe',t:'Samt! Laküe, das ist SAMT! Riecht nach Hund und nach Geschichte. Der Lord ist gerührt.',ort:'langerfeld',mit:['lakuee'],kamera:'nah'}]},
{typ:'spiel',id:'gem',spiel:'schrauben',titel:'Autositz trifft Stehlampe: den Thron zusammenschrauben',schwer:2},
{typ:'spiel',spiel:'zocken',titel:'Einweihung. Wer verliert, wohnt heute auf dem Bierkasten.',schwer:2},
{typ:'szene',musik:'sieg',bilder:[
{wer:'kraehe',t:'Der Lord hat Platz genommen. Der Lord sitzt schief. Der Lord liebt es.',raum:'kraehe_keller',punkt:'wirt',mit:['lakuee'],haltung:'sitzen',kamera:'schwenk'},
{wer:null,t:'Als du gehst, stellt er den Bierkasten neben den Thron und legt ein Kissen drauf. „Für den zweiten Spieler“, sagt er. „Also für dich, du Lappen.“',raum:'kraehe_keller',punkt:'b',kamera:'nah'}]},
{typ:'ende',t:'Der Thron quietscht bei jeder Bewegung. Der Lord nennt es Fanfare.'}]},

{id:'n08',titel:'Drei Uhr, Hunger, Krone',haupt:false,ab:18,geber:'kraehe',ort:'toelleturm',lohn:60,schritte:[
{typ:'chillen',wer:['kraehe'],ort:'toelleturm',sek:35,welt:{zeit:'nacht',wetter:'klar'},musik:'chill',text:'Feierabendtüte unterm Toelleturm. Das Tal glitzert, der Magen knurrt.',zeilen:[
{wer:'kraehe',t:'Meinst du, die Schwebebahn weiß, dass sie auf dem Kopf fährt?'},
{wer:'lakuee',t:'Für die sind WIR auf dem Kopf.'},
{wer:'kraehe',t:'…'},
{wer:'kraehe',t:'Der Lord muss sich kurz hinlegen.'},
{wer:'kraehe',t:'Nein. Der Lord muss ESSEN. Es gab mal einen Imbiss, der hatte bis vier auf. Käsekruste, Laküe. KRUSTE.'}]},
{typ:'spiel',spiel:'chillen',titel:'Aufstehen. Klingt einfach. Ist es nicht.',schwer:1},
{typ:'geh',ort:'altermarkt',art:'fuss',mit:['kraehe'],r:35,text:'Zu Fuß runter zum Alten Markt. Krähe führt, also dauert es.',funk:[
{wer:'kraehe',t:'Wir sind schon zweimal an dieser Hecke vorbei.'},
{wer:'lakuee',t:'Das ist eine andere Hecke.'},
{wer:'kraehe',t:'Die hat mich aber gegrüßt.'}]},
{typ:'rede',wer:'passant',ort:'altermarkt',haltung:'stehen',text:'Frag den Taxifahrer nach dem Imbiss',zeilen:[
{wer:'passant',t:'Der mit der Kruste? Zu seit drei Jahren.'},
{wer:'kraehe',t:'Ich spüre, wie etwas in mir stirbt. Es ist der Appetit. Nein, doch nicht. Er lebt.'},
{wer:'passant',t:'Aber das Rezept hatte er vom Kiosk am Ölberg. Der Alte macht sich das heute noch, wenn er allein ist.'}]},
{typ:'raum',raum:'kiosk',text:'Zum Kiosk. Es brennt noch Licht, und es riecht nach Schicksal.'},
{typ:'spiel',spiel:'kochen',titel:'Käsekruste nach geheimem Rezept, mit Zeugen',schwer:2},
{typ:'raus',text:'Raus auf den Bordstein. So was isst man im Sitzen auf Stein.'},
{typ:'szene',musik:'szene',bilder:[
{wer:null,t:'Halb fünf. Ein Bordstein, zwei Teller, eine Kruste. Niemand sagt etwas. Es ist das beste Gespräch der Woche.',ort:'kiosk',mit:['lakuee','kraehe'],haltung:'sitzen',kamera:'total'},
{wer:'kraehe',t:'Weißt du, warum ich nachts wach bin? Weil da keiner was von mir will. Außer dir. Aber bei dir ist es okay.',ort:'kiosk',haltung:'sitzen',kamera:'nah'}]},
{typ:'ende',t:'Der Lord erklärt die Käsekruste zum Kulturerbe. Die Urkunde ist eine Serviette.'}]},

{id:'n09',titel:'Oma Erna, Spieler eins',haupt:false,ab:19,geber:'kraehe',ort:'kneipe',lohn:180,schritte:[
{typ:'szene',welt:{zeit:'abend'},musik:'chill',bilder:[
{wer:'kraehe',t:'Ich schlag JEDEN in diesem Viertel. Mit links. Mit verbundenen Augen. Mit einer Bockwurst als Controller.',raum:'kneipe',punkt:'tisch',mit:['lakuee','mike'],kamera:'halb'},
{wer:'erna',t:'Jeden, Jungchen?',raum:'kneipe',punkt:'a',kamera:'nah'},
{wer:null,t:'Die Kneipe wird still. Jemand stellt den Ton vom Spielautomaten ab. Mike hört auf zu kauen.',raum:'kneipe',punkt:'b',kamera:'schwenk',effekt:'zeitlupe'},
{wer:'erna',t:'Freitag. Panzerkette drei. Der Verlierer putzt das Treppenhaus bis Ostern.',raum:'kneipe',punkt:'a',kamera:'nah'}]},
{typ:'raum',raum:'bude',text:'Ernas geheimes Trainingslager. Sie hat die Heizdecke schon vorgewärmt.'},
{typ:'spiel',spiel:'zocken',titel:'Sparring gegen Erna. Sie sagt „hoppla“ und hat dich dann besiegt.',schwer:3},
{typ:'rede',wer:'erna',raum:'bude',punkt:'b',haltung:'sitzen',text:'Frag sie, woher sie das kann',zeilen:[
{wer:'erna',t:'Dreißig Jahre Stanzmaschine in der Fabrik. Vier Hebel, zwei Pedale, und wer langsam war, hatte neun Finger. Ich habe zehn.'},
{wer:'lakuee',t:'Du wirst ihn vernichten.'},
{wer:'erna',t:'Ich muss dich was fragen, Junge. Verträgt der Krähe das? Oder soll ich ihn lassen?'}]},
{typ:'raus',text:'Freitagabend. Ab in die Kneipe. Erna trägt Fingerlinge.'},
{typ:'wahl',wer:'erna',frage:'Halb Elberfeld steht in der Kneipe. Erna guckt dich an. Was sagst du ihr?',optionen:[
{t:'„Mach ihn platt. Er würd dir nie verzeihen, wenn du ihn schonst.“',zu:'a1'},
{t:'„Lass ihm die letzte Runde. Er braucht das grad.“',zu:'b1'}]},
{typ:'szene',id:'b1',zu:'ende',musik:'sieg',bilder:[
{wer:null,t:'Letzte Runde. Ernas Panzer fährt gemütlich in einen See.',raum:'kneipe',punkt:'tisch',mit:['erna','kraehe','lakuee'],kamera:'schulter'},
{wer:'kraehe',t:'Halt. HALT. Sie sind noch nie in diesen See gefahren. Sie haben mich GEWINNEN lassen. Der Lord hat Augen! Revanche! Und ich putz TROTZDEM!',raum:'kneipe',punkt:'tisch',kamera:'nah',effekt:'wackeln'},
{wer:'erna',t:'Ein Ehrenmann. Bring den guten Lappen mit, nicht den blauen.',raum:'kneipe',punkt:'a',kamera:'nah'}]},
{typ:'szene',id:'a1',musik:'sieg',bilder:[
{wer:null,t:'Elf Sekunden. So lange hält der Lord durch. Dann eine Explosion, dann ein sehr leises „hoppla“.',raum:'kneipe',punkt:'tisch',mit:['erna','kraehe','lakuee'],kamera:'nah',effekt:'blitz'},
{wer:'kraehe',t:'Volk von Elberfeld. Kniet nieder. Nicht vor mir.',raum:'kneipe',punkt:'tisch',kamera:'halb'},
{wer:'erna',t:'Steht bloß auf, der Boden klebt.',raum:'kneipe',punkt:'a',kamera:'nah'}]},
{typ:'ende',id:'ende',t:'Das Treppenhaus glänzt bis Ostern. Auf dem Klingelschild steht jetzt mit Filzstift: „Königin Erna“.'}]},

{id:'n10',titel:'Klavier am Haken',haupt:false,ab:12,geber:'ayhmed',ort:'abschlepp',lohn:260,schritte:[
{typ:'rede',wer:'ayhmed',ort:'abschlepp',haltung:'reden',welt:{zeit:'tag',wetter:'klar'},musik:'stadt',text:'Ayhmed telefoniert auf zwei Handys und winkt mit dem dritten',zeilen:[
{wer:'ayhmed',t:'Laküe! Perfekt! Klavier, Baujahr 1911, muss von Barmen auf den Ölberg, heute Abend Konzert, die Spedition hat abgesagt, ich hab Ja gesagt!'},
{wer:'lakuee',t:'Hast du schon mal ein Klavier transportiert?'},
{wer:'ayhmed',t:'Ich hab schon mal ein Boot, eine Kapelle und einen Opa in einer Badewanne transportiert. Klavier ist auch nur ein Möbel mit Meinung.'}]},
{typ:'sammeln',ort:'barmen',was:'Matratze zum Polstern',n:5,r:120,text:'Ayhmed kennt fünf Leute mit je einer Matratze. Sie wissen noch nichts davon.'},
{typ:'spiel',spiel:'schrauben',titel:'Festzurren: Das Klavier darf rollen, aber bitte nicht allein',schwer:2},
{typ:'rennen',punkte:['barmen','engelnberg','oelberg'],sek:260,art:'auto',musik:'auto',text:'Fahr das Klavier auf den Ölberg. Jedes Schlagloch spielt einen Akkord.'},
{typ:'szene',bilder:[
{wer:null,t:'Oben angekommen, fehlen drei schwarze Tasten und Ayhmeds Selbstvertrauen.',ort:'kneipe',kamera:'boden'},
{wer:'ayhmed',t:'Die Pianistin ist einundneunzig, Laküe. Das war IHR Klavier. Die hat es vor vierzig Jahren verkaufen müssen. Die weiß noch nicht, dass es wieder da ist.',ort:'kneipe',mit:['lakuee'],kamera:'nah'}]},
{typ:'wahl',wer:'ayhmed',frage:'„Sagen wir ihr das mit den Tasten?“',optionen:[
{t:'„Klar. Ehrlich ist ehrlich.“',zu:'a1'},
{t:'„Erst reparieren. Gib mir zehn Minuten und drei Dominosteine.“',zu:'b1'}]},
{typ:'szene',id:'a1',zu:'ende',musik:'szene',bilder:[
{wer:'passant',t:'Drei fehlen? Junge, die haben schon 1950 gefehlt. Ich hab nie was anderes gekannt. Um Gottes willen, bauen Sie da bloß nichts rein.',raum:'kneipe',punkt:'tisch',mit:['ayhmed','lakuee'],kamera:'nah'},
{wer:null,t:'Sie spielt zwei Stunden. An drei Stellen ist es kurz still. Es sind die schönsten.',raum:'kneipe',punkt:'tisch',kamera:'schwenk'}]},
{typ:'spiel',id:'b1',spiel:'schrauben',titel:'Tasten aus Dominosteinen: Doppelsechs klingt ein bisschen wie Fis',schwer:3},
{typ:'ende',id:'ende',t:'Der ganze Ölberg singt bis halb zwei. Ayhmed hat geweint, sagt aber, es war der Matratzenstaub.'}]},

{id:'n11',titel:'Abgeschleppt mit Dackel',haupt:false,ab:18,geber:'ayhmed',ort:'feuerwache',lohn:190,schritte:[
{typ:'szene',welt:{zeit:'tag',wetter:'klar'},musik:'stadt',bilder:[
{wer:'ayhmed',t:'Falschparker in der Rettungszufahrt, ich häng den an, ich fahr los, ganz normaler Dienstag. Dann HUPT der. Hinten. Am Haken. Von allein.',ort:'feuerwache',mit:['lakuee'],kamera:'halb'},
{wer:null,t:'Auf dem Fahrersitz des abgeschleppten Wagens sitzt ein Dackel. Beide Pfoten am Lenkrad. Er guckt, als hätte er Vorfahrt.',ort:'feuerwache',kamera:'nah',effekt:'zeitlupe'},
{wer:'ayhmed',t:'Ich hab einen Hund ENTFÜHRT, Laküe. Ich schlepp seit zwölf Jahren ab, mir hat noch nie ein Auto leidgetan.',ort:'feuerwache',kamera:'nah'}]},
{typ:'spiel',spiel:'schloss',titel:'Autotür auf, ohne dass der Dackel nochmal hupt',schwer:2},
{typ:'sammeln',ort:'nordpark',was:'Dackelspur',n:5,r:120,text:'Tür auf, Dackel weg. Er heißt laut Halsband „Direktor“ und kennt eine Abkürzung zum Nordpark.'},
{typ:'rede',wer:'passant',ort:'nordpark',haltung:'traurig',text:'Direktor sitzt neben einem Mann auf einer Bank',zeilen:[
{wer:'passant',t:'Ich hab nur kurz gehalten. Meine Frau hatte einen Schwindel, die Sanitäter haben sie mitgenommen, ich bin hinterher und… wo steht überhaupt mein Auto?'},
{wer:'ayhmed',t:'…'},
{wer:'lakuee',t:'Ayhmed. Atmen.'},
{wer:'ayhmed',t:'Ihr Auto steht GENAU HIER, frisch geliefert, und Sie steigen jetzt ein, und ich fahr Sie zur Klinik, und wenn einer nach Geld fragt, beiß ICH ihn. Nicht der Dackel.'}]},
{typ:'rennen',punkte:['nordpark','oelberg','arrenberg','klinik'],sek:280,art:'auto',musik:'auto',text:'Mit Mann, Ayhmed und Direktor zur Klinik. Der Dackel sitzt vorn. Keine Diskussion.'},
{typ:'szene',musik:'szene',bilder:[
{wer:'sani',t:'Ihrer Frau geht es gut. Zu wenig getrunken. Und Hunde sind hier verboten.',raum:'klinik',punkt:'wirt',mit:['ayhmed','lakuee'],kamera:'halb'},
{wer:'ayhmed',t:'Das ist kein Hund. Das ist der Direktor.',raum:'klinik',punkt:'a',kamera:'nah'},
{wer:null,t:'Seitdem hängt in Ayhmeds Schlepper ein Schild: „Vor dem Anheben bitte reingucken.“ Mit Pfotenabdruck.',ort:'abschlepp',kamera:'boden'}]},
{typ:'ende',t:'Die Rechnung über den Abschleppdienst: null Euro. Trinkgeld: ein nasser Handschlag.'}]},

{id:'n12',titel:'Fundsache 214',haupt:false,ab:18,geber:'mira',ort:'vohwinkel',lohn:170,schritte:[
{typ:'szene',welt:{zeit:'abend',wetter:'regen'},musik:'szene',bilder:[
{wer:'mira',t:'Beim Ausbau einer uralten Sitzbank fiel das hier raus. Fundsache 214. Ein Brief, nie abgeschickt, November 1979.',ort:'vohwinkel',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'„Rosi, wenn du Ja sagst, steig Freitag an der Stadthalle ein. Dritter Wagen. Ich trage den hässlichen Schal. K.“',ort:'vohwinkel',kamera:'nah'},
{wer:'mira',t:'Er hat ihn in der Bahn verloren. Sie hat ihn nie bekommen. Und er hat wahrscheinlich gedacht, das wäre ein Nein.',ort:'vohwinkel',kamera:'nah'}]},
{typ:'geh',ort:'stadthalle',art:'bahn',mit:['mira'],r:45,text:'Fahr mit Mira zur Stadthalle und frag dich durch',funk:[
{wer:'mira',t:'Ich sehe jeden Tag viertausend Leute einsteigen. Weißt du, wie viele sich dabei angucken? Zwei. Und die streiten.'},
{wer:'lakuee',t:'Du bist ja romantisch.'},
{wer:'mira',t:'Ich bin pünktlich. Das ist dasselbe, nur mit Fahrplan.'}]},
{typ:'spiel',spiel:'funk',titel:'Durchsage an alle Bahnen: Gesucht wird Rosi, 1979, Stadthalle',schwer:2},
{typ:'rede',wer:'passant',ort:'stadthalle',haltung:'stehen',text:'Eine ältere Frau ist beim Wort „Schal“ aufgestanden',zeilen:[
{wer:'passant',t:'Rosi bin ich. Der Schal war orange-braun gestreift. Karl hat ihn selbst gestrickt. Man musste ihn gernhaben, sonst hätte man gelacht.'},
{wer:'passant',t:'Ich hab an dem Freitag an der Haltestelle gestanden. Aus Zufall. Er saß im dritten Wagen und hat mich angeguckt, als hätte ich eine Antwort. Ich wusste nicht mal, dass es eine Frage gab.'}]},
{typ:'wahl',wer:'mira',frage:'Mira hat Karl im Fahrgastarchiv gefunden: Er fährt bis heute jeden Freitag im dritten Wagen. „Sagen wir ihm Bescheid? Oder lassen wir sie einfach einsteigen?“',optionen:[
{t:'Einfach einsteigen lassen. Siebenundvierzig Jahre Verspätung, aber richtig.',zu:'a1'},
{t:'Ihm erst den Brief bringen. Mit so was überfällt man keinen.',zu:'b1'}]},
{typ:'szene',id:'a1',zu:'ende',musik:'szene',bilder:[
{wer:null,t:'Freitag, 17:08 Uhr. Türen auf. Im dritten Wagen sitzt ein alter Mann mit einem grauenhaften Schal.',ort:'stadthalle',kamera:'schwenk'},
{wer:'passant',t:'Ist hier noch frei?',ort:'stadthalle',kamera:'nah',effekt:'zeitlupe'},
{wer:'mira',t:'Verehrte Fahrgäste, wir haben heute eine Verspätung. Ich erkläre sie nicht. Ich heul nämlich.',ort:'stadthalle',kamera:'nah'}]},
{typ:'rede',id:'b1',wer:'passant',ort:'sonnborn',haltung:'sitzen',text:'Bring Karl seinen Brief zurück',zeilen:[
{wer:'passant',t:'Den hab ich gesucht. Ich bin die Strecke danach noch sechsmal gefahren. Und dann hab ich halt nicht mehr aufgehört.'},
{wer:'lakuee',t:'Sie stand da. An dem Freitag. Sie wusste von nichts.'},
{wer:'passant',t:'Dann muss ich… Moment. Wie seh ich aus? Sitzt der Schal?'},
{wer:'lakuee',t:'Der Schal ist furchtbar.'},
{wer:'passant',t:'Gut. Dann erkennt sie mich.'}]},
{typ:'ende',id:'ende',t:'Fundsache 214: abgeholt. Mira hat im Formular unter „Zustand“ eingetragen: „wie neu“.'}]},

{id:'n19',titel:'Heiße Ware',haupt:false,ab:9,geber:'lakruemeli',ort:'werkstatt',lohn:250,schritte:[
{typ:'szene',welt:{zeit:'tag',wetter:'klar'},musik:'stadt',bilder:[
{wer:'lakruemeli',t:'Tuning-Toni aus Sonnborn verkauft „Energiesparfelgen“. Neunhundert Euro der Satz. An vierzehn Rentner. Das ist LACK, Laküe. Silberner LACK.',raum:'werkstatt',punkt:'wirt',mit:['lakuee'],kamera:'halb'},
{wer:'lakuee',t:'Und du willst ihm jetzt die Meinung sagen.',raum:'werkstatt',punkt:'a',kamera:'nah'},
{wer:'lakruemeli',t:'Nein. Ich will ihm den Vorführwagen sagen. Der steht offen am Straßenrand, damit alle gucken. Wir gucken. Dann fahren wir.',raum:'werkstatt',punkt:'wirt',kamera:'nah'}]},
{typ:'klau',ort:'sonnborn',farbe:0x8a24c8,bau:5,mit:['lakruemeli'],wache:[{art:'schlaeger',n:2,name:'Tonis Azubi'}],musik:'spannung',text:'Hol dir Tonis lila Vorführwagen in Sonnborn',ruf:'„Nur gucken! NUR GUCKEN!“'},
{typ:'tanken',mit:['lakruemeli'],musik:'auto',text:'Tank leer. Der spart wirklich Energie. Roll zur nächsten Tankstelle, dann E halten',funk:[
{wer:'lakruemeli',t:'Nadel auf null. Das ist kein Auto, das ist ein Ausstellungsstück mit Hupe.'},
{wer:'lakuee',t:'Wir klauen eine Karre, und du willst erst mal tanken.'},
{wer:'lakruemeli',t:'Und ein Eis. Zwei zum Preis von einem, stand draußen dran.'}]},
{typ:'jagd',ort:'zoo',beute:true,n:3,m:2400,mit:['lakruemeli'],musik:'auto',text:'Toni hat Freunde mit Unterbodenlicht. Fahr ihnen davon',ruf:'Drei Tiefflieger im Rückspiegel!',weg:'An der Bodenwelle war Schluss. Für deren Spoiler.',funk:[
{wer:'lakruemeli',t:'Deren Autos liegen drei Zentimeter über der Straße! Such eine Bodenwelle! Wuppertal BESTEHT aus Bodenwellen!'},
{wer:'lakuee',t:'Halt dein Eis fest!'}]},
{typ:'abgeben',geld:900,mit:['lakruemeli'],musik:'stadt',text:'Jetzt muss die lila Karre verschwinden. Ab in die Werkstatt'},
{typ:'wahl',wer:'lakruemeli',frage:'Neunhundert Euro, bar, in einer Brötchentüte. Lakrümeli guckt auf die Liste mit den vierzehn Namen. Dann auf dich. „Sag du.“',optionen:[
{t:'Die Rentner kriegen ihr Geld. Jeder seinen Teil.',zu:'a1',geld:-850,setze:{toni_ehrlich:true}},
{t:'Halbe-halbe. Risiko muss sich lohnen.',zu:'b1',setze:{toni_ehrlich:false}}]},
{typ:'szene',id:'a1',zu:'ende',musik:'szene',bilder:[
{wer:'passant',t:'Einundsechzig Euro? Von Toni? Freiwillig? Junge, ich bin fünfundachtzig, nicht blöd. … Danke. Hier, Gurken. Eingelegt. Nimm.',ort:'sonnborn',mit:['lakuee','lakruemeli'],kamera:'nah'},
{wer:null,t:'Am Abend stehen vierzehn Gläser Gurken in der Werkstatt. Lakrümeli hat sie nach Datum sortiert. Er ist sehr glücklich.',raum:'werkstatt',kamera:'total'}]},
{typ:'szene',id:'b1',bilder:[
{wer:'lakruemeli',t:'Vierhundertfünfzig! Ich kauf mir … nichts. Komisch. Mir fällt nichts ein. Mir fällt sonst IMMER was ein.',raum:'werkstatt',punkt:'wirt',mit:['lakuee'],kamera:'nah'},
{wer:null,t:'Nachts wirft einer vierzehn Umschläge in vierzehn Briefkästen. Der Kassenbon für die Umschläge liegt am Morgen in der Werkstatt. Sie waren im Angebot.',ort:'sonnborn',kamera:'total'}]},
{typ:'ende',id:'ende',t:'Toni verkauft jetzt Fahrräder. Mit Energiesparpedalen.'}]},

{id:'n20',titel:'Mira gegen den Rest der Welt',haupt:false,ab:12,geber:'mira',ort:'sonnborn',lohn:300,schritte:[
{typ:'rede',wer:'mira',ort:'sonnborn',haltung:'reden',welt:{zeit:'tag',wetter:'klar',strom:true},musik:'stadt',text:'Mira hat Pause und schlechte Laune',zeilen:[
{wer:'mira',t:'Dein Freund Ayhmed sagt, ein Auto ist schneller als meine Bahn. Laut. Vor Kollegen.'},
{wer:'lakuee',t:'Er meint das nicht so.'},
{wer:'mira',t:'Ich schon. Du unten, ich oben, bis zum Arrenberg. Wer verliert, putzt Wagen 17. Von innen. Da war gestern eine Kindergruppe drin.'}]},
{typ:'wahl',wer:'mira',frage:'„Und? Fair? Oder habt ihr wieder einen Kumpel, der einen Kumpel kennt?“',optionen:[
{t:'„Fair. Du oben, ich unten, möge der Bessere putzen lassen.“',zu:'fair'},
{t:'„Fair.“ (Und Ayhmed soll oben am Bahnsteig ein bisschen quatschen.)',zu:'list'}]},
{typ:'rennen',id:'fair',zu:'ziel',punkte:['sonnborn','zoo','arrenberg'],start:true,sek:230,art:'auto',gegner:'bahn',musik:'auto',text:'Unterm Gerüst entlang zum Arrenberg. Mira fährt über dir',funk:[
{wer:'mira',t:'Verehrte Fahrgäste, wir fahren heute gegen einen gelben Wagen. Bitte festhalten und gehässig winken.'},
{wer:'lakuee',t:'Du hast keine Ampeln!'},
{wer:'mira',t:'Stimmt. Seit 1901 nicht.'}]},
{typ:'spiel',id:'list',spiel:'funk',titel:'Ayhmed per Funk auf den Bahnsteig lotsen',schwer:1},
{typ:'rennen',punkte:['sonnborn','zoo','arrenberg'],start:true,sek:230,mal:1.5,art:'auto',gegner:'bahn',musik:'auto',text:'Ayhmed hält die Bahn auf. Unterm Gerüst zum Arrenberg!',funk:[
{wer:'ayhmed',t:'Entschuldigung, fährt die nach Solingen? Nein? Und wenn sie wenden würde? Warten Sie, mein Cousin hat auch eine Frage!'},
{wer:'mira',t:'Laküe! Hier steht Ayhmed in der Tür! Das ist BETRUG!'}]},
{typ:'szene',id:'ziel',musik:'sieg',bilder:[
{wer:null,t:'Eine Wagenlänge. Oben geht das Fenster auf, und eine Hand hält einen Putzlappen raus.',ort:'arrenberg',kamera:'schwenk'},
{wer:'mira',t:'Verloren ist verloren. Aber der Lappen ist groß genug für zwei.',ort:'arrenberg',mit:['lakuee'],kamera:'nah'}]},
{typ:'chillen',wer:['mira','ayhmed'],ort:'arrenberg',sek:35,musik:'chill',text:'Wagen 17 putzen, zu dritt',zeilen:[
{wer:'mira',t:'Weißt du, wann ich das letzte Mal gegen wen gefahren bin? Mit Seb. Auf Bobbycars. Er hat geheult.'},
{wer:'ayhmed',t:'Wer hat gewonnen?'},
{wer:'mira',t:'Er. Ich hab ihn gelassen. Sagt ihm das bloß nie.'}]},
{typ:'ende',t:'Wagen 17 glänzt. Unter Sitz 12 klebt jetzt ein Zettel: „Hier verlor Mira. Einmal.“'}]}
];
