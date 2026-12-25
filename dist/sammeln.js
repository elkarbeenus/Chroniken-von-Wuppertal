// Verstecke, Erfolge, Tagebuch, Kleidung, Einrichtung der Bude. Wird von funk.js geladen, G = globalThis.WESTEND
// Spielstand: G.S.sammeln = {funde:[Nr],erfolge:{id:1},stat:{},viertel:[],habe:[Kleidung],an:{},moebel:[],weg:[]}
import {T,sin,cos,clamp,PI,TAU,group,box,oval,cyl,flat,bake,texture} from './world.js'
import {umziehen,GARDEROBE} from './figuren.js'
import {titelFrei} from './klang.js'
const hyp=Math.hypot
// ---------- Fundstücke ----------
// [Reihe,x,z,Höhe,Art des Orts,Straße], ausgewählt mit werk/orte_waehlen.js. Die Nummer ist der Platz in der Liste: Reihenfolge nie ändern.
export const FUNDE=[
['foto',-419.8,1641.8,29,'ort','Südstraße'],['foto',-568.1,1229.7,8.3,'ort','Luisenstraße'],['foto',-557.5,833.2,49.2,'ort','Roßstraße'],['foto',-2780,3001.4,15.8,'ort','Hubertusallee'],['foto',-4746.3,3697.9,14.6,'ort','Kaiserstraße'],
['foto',3400,-1698.6,82.9,'ort','Zietenstraße'],['foto',3790,1291.4,197.2,'ort','Hohenzollernstraße'],['foto',3051.2,5278.4,168.8,'ort','Talsperrenstraße'],['foto',-916.3,6760.9,163.4,'ort','Hauptstraße'],['foto',-800,11811.4,-32.2,'ort','Müngstener Brückenweg'],
['tuffi',-5530,4214.3,35.7,'bahn','Rubensstraße'],['tuffi',-4894.6,3774.2,18.5,'bahn','Kaiserstraße'],['tuffi',-4088.7,3535.2,0.4,'bahn','Hammersteiner Allee'],['tuffi',-3513.2,3346,-2.7,'bahn','Sonnborner Straße'],['tuffi',-3028.3,2996.8,2.5,'bahn','Schweriner Ufer'],
['tuffi',-2783,2403.9,-1.3,'bahn','Tiergartentreppe'],['tuffi',-1976.1,2099.6,2.4,'bahn','Friedrich-Ebert-Straße'],['tuffi',-1502.1,2176.7,3.9,'bahn','Pestalozzistraße'],['tuffi',-876.9,1757.6,8.3,'bahn','Hans-Singer-Weg'],['tuffi',-304.1,1427,8.4,'bahn','Ohligsmühle'],
['tuffi',101.4,1370.9,12.7,'bahn','Islandufer'],['tuffi',515.1,1390.6,9.9,'bahn','Bembergtreppe'],['tuffi',1073.6,1126,10.5,'bahn','Hartmannufer'],['tuffi',1882.5,637.8,12.7,'bahn','Völklinger Straße'],['tuffi',2390.1,111.5,13.5,'bahn','Loher Straße'],
['tuffi',2926.2,127.5,16.2,'bahn','Friedrich-Engels-Allee'],['tuffi',3570.9,-146.8,18.8,'bahn','Winklerstraße'],['tuffi',4176.5,-452.1,21.6,'bahn','Zur Werther Brücke'],['tuffi',4629.9,-586.8,27.2,'bahn','Brändströmstraße'],['tuffi',5246.8,-725.7,26.1,'bahn','Berliner Platz'],
['juwel',110.7,-14.1,39.8,'aussicht','Nordbahntrasse'],['juwel',-1032.2,12398.2,19.1,'aussicht'],['juwel',-6554.5,6956.3,80.3,'aussicht','Eipaßstraße'],['juwel',5785.3,7066.9,160.9,'aussicht'],['juwel',5490.6,-411.2,26.7,'aussicht','Mohrenstraße'],
['juwel',-4190.5,2046,68.3,'aussicht'],['juwel',-357.4,4044.5,190.9,'aussicht','Jung-Stilling-Weg'],['juwel',2761.1,7286.8,100.5,'aussicht','Spelsberg'],['juwel',-1306.3,9726.9,66.7,'aussicht'],['juwel',-3917.2,7628,115,'aussicht','Unten zum Holz'],
['juwel',3317,1042,145.2,'aussicht','Schreberweg'],['juwel',-1583.6,1425.6,75.6,'aussicht','Am Buschhäuschen'],['juwel',-4917.6,11304,75.9,'denkmal','Kirschbaumer Straße'],['juwel',7856,8657.7,174.6,'denkmal','Wupperstraße'],['juwel',3545.7,4529.2,142.7,'denkmal','Bandwirkerplatz'],
['tape',3586.1,2538.5,189.8,'treppe','Adolf-Vorwerk-Straße'],['tape',-5341.4,12045.8,41.4,'treppe','Hermannstraße'],['tape',-4596.7,3919.8,26.4,'treppe','Blücherstraße'],['tape',3729.5,10092.6,169.7,'treppe','Willy-Brandt-Platz'],['tape',-1228.7,-1356.7,151.6,'treppe','Westfalenweg'],
['tape',420.9,6658.8,97.3,'treppe','Mastweg'],['tape',-375.8,11834.2,91.3,'treppe','Waldhofstraße'],['tape',3723.6,-1695.2,86.2,'treppe','Melanchthonstraße'],['tape',7554.9,8283.9,189.7,'treppe','Poststraße'],['tape',-232.8,2340.8,41.9,'bruecke','Pfalzgrafenstraße'],
['tape',-2758.6,8707.6,-1.2,'bruecke','Kohlfurth'],['tape',6557.5,-1061.4,46.9,'bruecke','Grundstraße'],['tape',-2902.2,1888.9,29.4,'bruecke','Talstraße'],['tape',957,48.4,43.1,'bruecke','Schwesterstraße'],['tape',-4981.8,9643.3,88.8,'bruecke','Korkenziehertrasse'],
['nuss',-741.5,741.4,62.7,'bank','Brunnenstraße'],['nuss',-466.5,750.1,37.9,'markt','Hochstraße'],['nuss',-656.2,1401.3,6.2,'markt','Friedrich-Ebert-Straße'],['nuss',-584.1,222.3,40.5,'imbiss','Unterer Dorrenberg'],['nuss',-126.9,1173.3,8.1,'markt','Von-der-Heydt-Platz'],
['nuss',-31.1,727,16.5,'werkstatt','Albrechtstraße'],['nuss',-1297.3,1536.8,29.6,'bank','Viktoriastraße'],['nuss',-1078.1,-141.5,87.6,'bank','Hainstraße'],['nuss',277,167.4,56,'markt','Kieler Straße'],['nuss',-517.5,-335.8,81.8,'bank','Eschenbeeker Treppe'],
['nuss',-1585.8,660.3,40.8,'bank','Nordbahntrasse'],['nuss',-4940.9,11815.2,62.9,'markt','Walter-Dodde-Straße'],['nuss',7462.2,9831.1,201.7,'tanke','Borner Straße'],['nuss',7738.9,-1009.8,70.5,'werkstatt','Clausewitzstraße'],['nuss',-6283.5,4777.1,42.1,'tanke','Vohwinkeler Straße'],
['nuss',1476.6,8580.7,129.5,'markt','Königstraße'],['nuss',6172.9,6160.8,179.4,'markt','Schulstraße'],['nuss',3922.2,-691.3,21.1,'technik','Mühlenweg'],['nuss',-4796.4,7676.6,84.8,'werkstatt','Alte Ziegelei'],['nuss',3258.5,3957.3,176.9,'tanke','Staubenthaler Straße'],
['nuss',-3889.5,2747.3,13.6,'imbiss','Industriestraße'],['nuss',248.3,4421.2,197.8,'kiosk','Hahnerberger Straße'],['nuss',3895.7,10541.6,160.8,'kiosk','Rosenhügeler Straße'],['nuss',1477.1,-1332.9,66.7,'imbiss','Am Wasserlauf'],['nuss',2443.2,749,38,'imbiss','Schloßstraße'],
['nuss',-1081.5,12077.3,-34.8,'bank','Müngstener Brückenweg'],['nuss',-1875.9,8112.7,67.5,'bank'],['nuss',6297.5,966.7,98.4,'bank','Schmitteborn'],['nuss',4775.1,-3100.5,122.6,'bank','Gennebrecker Straße'],['nuss',-4285.4,9823.9,78.2,'bank','Korkenziehertrasse'],
['nuss',-1596.2,6083.8,84.5,'bank'],['nuss',-1481.3,3473.2,153.2,'bank','Zeppelinallee'],['nuss',1522.8,2342.6,89.7,'bank','Böhler Weg'],['nuss',1788.1,10590.5,126.7,'treppe','Bernhardstraße'],['nuss',3962.6,5684,131.4,'treppe','Daniel-Schürmann-Weg'],
['nuss',-6401.8,2890.4,28.4,'treppe','Schlehenweg'],['nuss',5942.5,-1792.1,74.3,'treppe','Sonnenstraße'],['nuss',-1528.6,9900.6,1.4,'bruecke'],['nuss',-3301.3,4180.7,5.5,'bruecke','Rutenbecker Weg'],['nuss',-5695.8,10124,84.8,'bruecke','Beethovenstraße']
]
const WO={ort:'mitten im Leben',bahn:'nahe der Haltestelle',aussicht:'an einem Aussichtspunkt',denkmal:'bei einem Denkmal oder Kunstwerk',treppe:'mitten auf einer Treppe',bruecke:'auf einer Fußgängerbrücke',werkstatt:'bei einer Autowerkstatt',tanke:'bei einer Tankstelle',markt:'beim Supermarkt',technik:'bei einem Technikladen',kiosk:'am Kiosk',imbiss:'da, wo es nach Essen riecht',bank:'neben einer Parkbank'}
export const REIHEN={
nuss:{name:'Zehnernüsse',eins:'Zehnernuss',farbe:'#ffc23c',ton:1180,geld:10,preis:'1.000 €, Lakrümelis Ersatz-Blaumann und das Nussglas für die Bude',text:'Lakrümeli hat sie alle verloren. „Die Zehner war grad noch da“, seit Jahren.',
spruch:['„Die hab ich gesucht! Seit 2019!“','„Das ist eine Elfer. Nee. Doch Zehner. Glaub ich.“','„Leg die nicht auf den Boden. Dann ist sie wieder weg.“','„Genau DIE hat am Kotflügel gefehlt.“','„Bruder, du bist mein magnetischer Finder.“','„Noch eine, und ich bau dir ein Auto draus.“','„Ich schwör, die lag vorhin noch in der Werkstatt.“','„Kauf ich eigentlich welche nach? Ja. Jede Woche.“']},
tuffi:{name:'Tuffi-Elefanten',eins:'Tuffi',farbe:'#a9c4e8',ton:700,geld:25,preis:'500 €, der Tuffi-Hoodie und das Elefantenregal',text:'An jeder Schwebebahn-Haltestelle hat jemand einen kleinen Elefanten vergessen.',
spruch:['Er guckt, als wollte er springen.','Trocken. Diesmal.','Er hat einen Fahrschein von 1950 dabei.','Törööö, aber leise.','Passt in jede Jackentasche.','Er hat keine Angst vor der Wupper. Du schon.']},
juwel:{name:'Kronjuwelen des Lords',eins:'Kronjuwel',farbe:'#ff6b8e',ton:1560,geld:50,preis:'2.000 €, die Krone, das goldene Sakko und die Vitrine',text:'Der Lord hat sie an den schönsten Aussichten versteckt und dann vergessen, wo.',
spruch:['„Ein Rubin! Oder Himbeerbonbon. Der Lord prüft das.“','„Der Lord hat gesprochen: Finderlohn.“','„Behalte ihn. Nein. Gib her. Behalte ihn.“','„Aus der Schatzkammer. Also dem Schuhkarton.“','„Das Volk ist fleißig. Der Lord ist gerührt.“']},
tape:{name:'Mixtapes',eins:'Mixtape',farbe:'#c79bff',ton:880,geld:15,preis:'500 €, die Kopfhörer und die Musikanlage',text:'Kassetten auf Treppen und Brücken. Fast jede bringt einen neuen Titel ins Autoradio.',spruch:[]},
foto:{name:'Fotos von früher',eins:'Foto',farbe:'#8fe8cf',ton:990,geld:20,preis:'500 € und Ernas selbst gestrickter Schal',text:'Zehn Bilder, zehn Orte. Jedes hängt danach an deiner Fotowand.',spruch:[]}}
const TAPES=['talkessel','treppen','daecher','laube','asphalt','stromweg','kueche','sohlen','tassen','waechter','feuerwerk','abspann'],HOERSPIEL=['Sebs Selbstgespräche, Teil 4','Ernas Wetterbericht: „Zieh dir was an“','Lord Krähe singt (leider)']
export const FOTOS=[
['Vor der Schwimmoper','Mike konnte als Einziger nicht schwimmen. Wir haben es ihm alle gleichzeitig beigebracht. Er hat trotzdem überlebt.','#4a90b8','wasser'],
['Laurentiusplatz, 3 Uhr nachts','Sechs Leute, eine Pommes. Ziege hat jedem genau vier Stück abgezählt und selbst keine genommen.','#c98a3c','pommes'],
['Die Ölbergtreppe','Hier hat Ayhmed das Sofa allein hochgetragen. Oben fiel uns ein: falsches Haus.','#a8574a','treppe'],
['Klassenfahrt in den Zoo','Seb wollte dem Faultier den Funk erklären. Das Faultier hat länger zugehört als unser Lehrer.','#5f8a4a','tier'],
['Flohmarkt Vohwinkel','Lakrümeli hat ein Auto ohne Motor gekauft und einen Motor ohne Auto. Beides hat er noch.','#7a6a94','auto'],
['Rodeln im Nordpark','Ein Schlitten, sieben Mann, ein Baum. Der Baum steht noch.','#9ab8d8','schnee'],
['Am Toelleturm','Der Lord hat sich hier selbst gekrönt. Mit Alufolie. Geklatscht haben alle.','#c9a040','krone'],
['Ronsdorfer Talsperre','Der Tag, an dem keiner aufs Handy geguckt hat. Es gab halt keinen Empfang.','#3f7f86','wasser'],
['Zieges erster Garten','Ein Blumentopf, ein Klappstuhl, sechs Freunde. „Reicht doch“, hat er gesagt. Hat gereicht.','#5c9a4f','blume'],
['Müngstener Brücke','Oma Erna hat das Bild gemacht. Ihr Daumen ist mit drauf. Darum ist es das schönste.','#b8603a','bruecke']]
// ---------- Kleidung: [Name, Preis oder 0, Laden oder Bedingung] ----------
export const KLEIDUNG={
jacke:{titel:'Jacken',kings:['Westend-Kings-Jacke'],regen:['Gelber Friesennerz',120,'Mode'],winter:['Rote Steppjacke',240,'Mode'],leder:['Schwarze Lederjacke',360,'Mode'],hoodie:['421-Hoodie',85,'Mode'],karo:['Holzfällerhemd',70,'Mode'],trikot:['Laküe-Trikot, Nummer 10',60,'Mode'],pulli:['Hässlicher Weihnachtspulli',45,'Supermarkt'],blaumann:['Lakrümelis Ersatz-Blaumann',0,'nuss'],tuffi:['Tuffi-Hoodie',0,'tuffi'],gold:['Goldenes Sakko des Lords',0,'juwel']},
kopf:{titel:'Kopf',kappe:['Schwarze Kappe'],ohne:['Nichts auf dem Kopf'],rueck:['Rote Kappe, rückwärts',30,'Mode'],muetze:['Blaue Strickmütze',35,'Mode'],bommel:['Grüne Bommelmütze',40,'Supermarkt'],bucket:['Fischerhut',45,'Mode'],weihnacht:['Weihnachtsmütze',15,'Supermarkt'],krone:['Krone des Lords',0,'juwel'],kopfhoerer:['Orangene Kopfhörer',0,'tape']},
brille:{titel:'Brille',ohne:['Keine Brille'],sonne:['Sonnenbrille',50,'Optik'],lese:['Schlaue Lesebrille',40,'Optik'],gold:['Goldrand-Sonnenbrille',280,'Optik'],ski:['Skibrille',75,'Optik']},
hals:{titel:'Hals',ohne:['Kein Schal'],blau:['Blau-weißer Fanschal',25,'Supermarkt'],ernas:['Ernas selbst gestrickter Schal',0,'foto']},
hose:{titel:'Hosen',jeans:['Dunkle Jeans'],jogger:['Jogginghose mit Streifen',45,'Mode'],cargo:['Cargohose',65,'Mode'],karohose:['Rote Ausgehhose',90,'Mode']},
schuhe:{titel:'Schuhe',turn:['Helle Turnschuhe'],rot:['Rote Turnschuhe',95,'Mode'],stiefel:['Wanderstiefel',130,'Mode'],haus:['Hausschlappen',12,'Supermarkt'],gold:['Goldene Turnschuhe',900,'Mode']}}
const START={jacke:'kings',kopf:'kappe',brille:'ohne',hals:'ohne',hose:'jeans',schuhe:'turn'},LAEDEN={Mode:'Modeladen',Optik:'Optiker',Supermarkt:'Supermarkt'}
// ---------- Einrichtung: [Name, Preis, Bedingung, Satz] ----------
export const MOEBEL={
baum:['Weihnachtsbaum',80,0,'Nadelt ab Kauf.'],lichter:['Lichterkette',35,0,'Rundum im Wohnzimmer. Erna sagt: schön bunt.'],sofa:['Samtsofa in Königsblau',650,0,'Neuer Bezug fürs alte Sofa, gleicher Platz.'],aquarium:['Aquarium',420,0,'Drei Fische. Sie heißen alle Günther.'],automat:['Spielautomat',900,0,'Krähe gegen Tauben, für zu Hause.'],disco:['Discokugel',150,0,'Dreht sich. Mehr muss sie nicht.'],teppich:['Kronenteppich',110,0,'Schuhe aus, sagt der Lord.'],neon:['Neonschild „LAKÜE“',260,0,'Leuchtet, solange der Strom bezahlt ist.'],
pokale:['Pokalregal',0,'5 Erfolge','Für jeden Erfolg steht hier ein Pokal.'],fotowand:['Fotowand',0,'1 Foto','Hier hängen die Bilder von früher.'],anlage:['Musikanlage',0,'alle Mixtapes','Die Nachbarn freuen sich schon.'],glas:['Nussglas',0,'alle Zehnernüsse','Vierzig Stück. Keine passt.'],elefanten:['Elefantenregal',0,'alle Tuffis','Zwanzig kleine Dickhäuter.'],vitrine:['Juwelenvitrine',0,'alle Kronjuwelen','Echtes Glas. Der Rest ist Ansichtssache.']}
const nf=n=>Math.floor(n).toLocaleString('de-DE'),km=m=>(m/1000).toLocaleString('de-DE',{maximumFractionDigits:m<1e4?1:0})+' km'
export default G=>{
const {S,P,W,F,VIERTEL}=G,V3=T.Vector3
// ---------- Spielstand, auch alte und halbe ----------
let D=S.sammeln;const frisch=!D||typeof D!=='object';if(frisch)D=S.sammeln={}
for(let k of ['funde','viertel','habe','moebel','weg','laeden','freunde','maerkte'])if(!Array.isArray(D[k]))D[k]=[]
for(let k of ['erfolge','stat','an'])if(!D[k]||typeof D[k]!=='object')D[k]={}
D.funde=[...new Set(D.funde)].filter(i=>FUNDE[i])
for(let k in KLEIDUNG)if(!KLEIDUNG[k][D.an[k]]||D.an[k]==='titel')D.an[k]=START[k]
const st=k=>+D.stat[k]||0,plus=(k,n=1)=>D.stat[k]=st(k)+n,hat=new Set(D.funde)
const nummern={};FUNDE.forEach((f,i)=>(nummern[f[0]]??=[]).push(i));const gesamt=r=>nummern[r].length,anzahl=r=>nummern[r].reduce((n,i)=>n+hat.has(i),0),voll=r=>anzahl(r)>=gesamt(r)
const lies=p=>{let o=S;for(let k of p.split('.'))o=o?.[k];return +o||0}
const besitzt=(k,id)=>{let e=KLEIDUNG[k]?.[id];if(!e||id==='titel')return false;return !e[1]&&!e[2]||D.habe.includes(k+'.'+id)||!!REIHEN[e[2]]&&voll(e[2])}
const erfolgsZahl=()=>Object.keys(D.erfolge).length
const verdient={pokale:()=>erfolgsZahl()>=5,fotowand:()=>anzahl('foto')>0,anlage:()=>voll('tape'),glas:()=>voll('nuss'),elefanten:()=>voll('tuffi'),vitrine:()=>voll('juwel')}
const hatMoebel=id=>D.moebel.includes(id)||!!verdient[id]?.(),steht=id=>hatMoebel(id)&&!D.weg.includes(id)
const kleider=()=>Object.keys(KLEIDUNG).reduce((n,k)=>n+Object.keys(KLEIDUNG[k]).filter(i=>KLEIDUNG[k][i][2]&&besitzt(k,i)).length,0)
const hero=G.figur('lakuee'),anziehen=()=>umziehen(hero,D.an)
if(Object.keys(START).some(k=>D.an[k]!==START[k]))anziehen()

// ---------- Erfolge: [Name, Aufgabe, Ziel, Stand, Geld] ----------
const s_=k=>()=>st(k),auftrag=h=>(G.Q?.quests||[]).filter(q=>!!q.haupt===h&&(S.fertig||[]).includes(q.id)).length,haupt=()=>auftrag(true),neben=()=>auftrag(false)
const ERFOLGE={
fuss1:['Erste Schritte','Geh 1 km zu Fuß',1000,s_('fuss'),50],fuss2:['Treppenwitz','Geh 10 km zu Fuß',10000,s_('fuss'),200],fuss3:['Wuppertaler Waden','Geh einen ganzen Marathon zu Fuß',42195,s_('fuss'),1000],
stufen:['Stufe für Stufe','Lauf 500 m auf Treppen',500,s_('treppe'),150],sprung:['Hüpfburg','Spring 100-mal',100,s_('sprung'),50],dach:['Dachschaden','Steh zu Fuß 20 m über der Straße',1,s_('dach'),150],
auto1:['Schulterblick','Fahr 10 km Auto',10000,s_('auto'),100],auto2:['Pendlerherz','Fahr 100 km Auto',100000,s_('auto'),750],tempo:['Nur kurz überholen','Fahr 140 km/h',140,s_('tempo'),150],drift1:['Quer durchs Tal','Drifte insgesamt 500 m',500,s_('drift'),100],drift2:['Reifen? Welche Reifen?','Drifte insgesamt 5 km',5000,s_('drift'),500],
rennen:['Pokalfieber','Gewinn 3 verschiedene Autorennen',3,()=>Object.values(S.fahr?.rennen||{}).filter(r=>r?.platz===1).length,300],
bahn1:['Kaiserwetter','Fahr 5 km Schwebebahn',5000,s_('bahn'),100],bahn2:['Einmal alles, bitte','Fahr die ganze Schwebebahn-Strecke ohne auszusteigen',1,s_('strecke'),500],flug:['Bodenhaftung verloren','Flieg 25 km mit dem Anzug',25000,s_('flug'),200],
regen:['Bergischer Sonnenschein','Geh 1 km durch den Regen',1000,s_('regen'),100],schnee:['Schneeschieber','Geh 1 km durch den Schnee',1000,s_('schnee'),100],nebel:['Ich seh nix','Geh 500 m durch den Nebel',500,s_('nebel'),100],nacht:['Nachtaktiv wie der Lord','Geh 3 km bei Nacht',3000,s_('nacht'),150],
viertel1:['Umgucken','Besuch 10 Viertel',10,()=>D.viertel.length,150],viertel2:['Kennste, kennste, kennste','Besuch alle '+VIERTEL.length+' Viertel',VIERTEL.length,()=>D.viertel.length,1000],
platsch1:['Tuffi-Diplom','Fall in die Wupper',1,s_('platsch'),25],platsch2:['Stammgast der Wupper','Fall 7-mal in die Wupper',7,s_('platsch'),200],ko:['Boden der Tatsachen','Geh einmal k. o.',1,s_('ko'),25],
sterne:['Prominent','Hab fünf Sterne auf einmal',5,s_('sterne'),200],weg:['Ich war das nicht','Häng drei Sterne oder mehr ab',1,s_('weg'),250],boxer:['Führhand, Schlaghand','Schick 25 Gegner schlafen',25,s_('gegner'),250],
quatsch:['Quasselstrippe','Quatsch 25 Leute auf der Straße an',25,s_('quatsch'),100],kurier:['Heiß und fettig','Liefer 10 Pizzen für Rico aus',10,()=>+S.jobs||0,300],maerkte:['Fünf Märkte, ein Magen','Iss auf allen 5 Weihnachtsmärkten etwas',5,()=>D.maerkte.length,250],laeden:['Schaufensterbummel','Betritt 8 verschiedene Läden',8,()=>D.laeden.length,150],
besuch:['Klingelstreich mit Kaffee','Besuch alle sechs Freunde zu Hause',6,()=>D.freunde.length,200],freunde:['Dicke Freunde','Unternimm 5-mal etwas mit deinen Freunden',5,()=>Object.values(S.freunde?.treffen||{}).reduce((a,t)=>a+(+t?.n||0),st('treffen')),300],
fotograf:['Bitte lächeln','Mach 5 Bilder im Fotomodus',5,()=>lies('freunde.fotos'),100],
kronen1:['Königliche Aussicht','Sammel 10 Kronen',10,()=>S.crowns.length,300],kronen2:['Thronfolger','Sammel alle '+G.KRONEN.length+' Kronen',G.KRONEN.length,()=>S.crowns.length,1500],
haupt1:['Läuft bei dir','Schaff 10 Hauptaufträge',10,haupt,300],haupt2:['Wuppertal lebt','Schaff alle Hauptaufträge',Math.max(1,(G.Q?.quests||[]).filter(q=>q.haupt).length||30),haupt,2000],neben:['Einer für alle','Schaff 5 Nebenaufträge',5,neben,300],
fund1:['Was glitzert denn da?','Finde dein erstes Fundstück',1,()=>hat.size,25],fund2:['Adleraugen','Finde 50 Fundstücke',50,()=>hat.size,750],fund3:['Das Tal auf links gedreht','Finde alle '+FUNDE.length+' Fundstücke',FUNDE.length,()=>hat.size,3000],
geld:['Sparstrumpf','Hab 5.000 € auf einmal',5000,()=>S.cash,100],schick:['Kleider machen Laküe','Besitz 10 besondere Kleidungsstücke',10,kleider,200],bude:['Schöner wohnen am Ölberg','Stell 8 neue Sachen in die Bude',8,()=>Object.keys(MOEBEL).filter(steht).length,300]}
const erreicht=id=>ERFOLGE[id][3]()>=ERFOLGE[id][2]
function pruefeErfolge(still){let neu=0,geld=0;for(let id in ERFOLGE)if(!D.erfolge[id]&&erreicht(id)){let e=ERFOLGE[id];D.erfolge[id]=1;neu++;geld+=e[4];if(!still)melde({farbe:'#ffdc39',klein:'Erfolg',gross:e[0],text:e[1]+' · +'+nf(e[4])+' €',ton:[523,659,784,1047]})}
if(neu){S.cash+=geld;kaputt=true;if(still)melde({farbe:'#ffdc39',klein:'Tagebuch',gross:neu+(neu===1?' Erfolg':' Erfolge')+' nachgetragen',text:'Alles, was du schon geschafft hast · +'+nf(geld)+' €',ton:[523,784]});G.save()}return neu}

// ---------- Kurze Einblendungen, eine nach der anderen ----------
{let s=document.createElement('style');s.textContent=`#sm-toast{right:var(--p);top:calc(var(--p) + 152px);width:min(390px,36vw);background:linear-gradient(93deg,#111726f4,#111726d8);border-left:5px solid var(--f);padding:11px 16px 12px 58px;transform:translateX(calc(100% + 60px));opacity:0;transition:transform .35s cubic-bezier(.2,.9,.3,1.1),opacity .3s}#sm-toast.an{transform:none;opacity:1}#sm-toast:before{content:'';position:absolute;left:19px;top:20px;width:19px;height:19px;background:var(--f);transform:rotate(45deg);box-shadow:0 0 14px var(--f)}#sm-toast small{display:block;color:var(--f);font-size:14px}#sm-toast b{display:block;font:22px/1.1 Fat;color:#fff;margin:2px 0 3px}#sm-toast span{display:block;font:15px/1.35 Arial;color:#dfe3ee}
#sm-buch{position:absolute;inset:0;z-index:5;display:grid;grid-template-columns:minmax(0,1fr);background:linear-gradient(90deg,#0e0e1af2 58%,#0e0e1a66 72%,#0e0e1a00)}#sm-buch>div{display:flex;flex-direction:column;width:min(61vw,1080px);height:100vh;padding:var(--p)}#sm-buch.breit{background:#0e0e1af2}#sm-buch.breit>div{width:min(94vw,1500px)}#sm-buch h1{margin:0 0 12px}#sm-tabs{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:14px}#sm-tabs button.an{background:var(--y);color:#111726}#sm-seite{flex:1;overflow:auto;padding:4px 14px 4px 4px;scrollbar-color:#ffdc39 #20273b}#sm-seite h2{font:22px Fat;color:var(--y);margin:20px 0 8px}#sm-seite h2:first-child{margin-top:0}#sm-seite p{font:15px/1.5 Arial;margin:4px 0;color:#dfe3ee}#sm-fuss{padding-top:12px;font:14px Arial;color:#c8ccd8}
.sm-r{padding:12px 14px;margin-bottom:9px;background:#1a2032;border-left:5px solid var(--f)}.sm-r b{font:20px Fat;color:#fff}.sm-r i{float:right;font:20px Fat;color:var(--f)}.sm-b{height:8px;background:#0008;margin:8px 0}.sm-b u{display:block;height:100%;background:var(--f,var(--y))}.sm-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.sm-e{background:#1a2032;padding:9px 12px;opacity:.72}.sm-e.an{opacity:1;box-shadow:inset 4px 0 var(--y)}.sm-e b{color:#fff}.sm-e.an b{color:var(--y)}.sm-e span,.sm-g button span{display:block;font:13px/1.35 Arial;color:#c8ccd8;margin-top:2px}.sm-g button{text-align:left;padding:10px 12px}.sm-g button.an{box-shadow:inset 0 0 0 2px #71f0a2}.sm-g button.zu{opacity:.55}.sm-g button:hover span,.sm-g button:focus-visible span{color:#111726}#sm-buch button:focus{outline:3px solid var(--y);outline-offset:2px}.sm-f{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}.sm-f div{background:#f4f0e6;color:#23222c;padding:8px 8px 11px;font:13px/1.4 Arial}.sm-f div.zu{background:#20273b;color:#c8ccd8}.sm-f canvas{display:block;width:100%;margin-bottom:7px}.sm-f b{color:inherit;display:block;font-size:15px}.sm-v span{display:inline-block;background:#1a2032;padding:5px 10px;margin:0 6px 6px 0;font-size:15px;color:#8b91a8}.sm-v span.an{background:#24503f;color:#fff}`;document.head.append(s)}
const toast=document.createElement('div');toast.id='sm-toast';toast.innerHTML='<small></small><b></b><span></span>';document.getElementById('hud').append(toast)
let schlange=[],toastT=0,pauseT=0
const melde=m=>{if(schlange.length<12)schlange.push(m)}
const ernst=()=>!!G.Q?.frieden?.()
function zeige(dt){if(toastT>0){if((toastT-=dt)<=0){toast.className='';pauseT=.45}return}if((pauseT-=dt)>0||!schlange.length||ernst())return
let m=schlange.shift();toast.style.setProperty('--f',m.farbe);toast.children[0].textContent=m.klein;toast.children[1].textContent=m.gross;toast.children[2].textContent=m.text||'';toast.className='an';toastT=Math.max(3.2,1.8+(m.text||'').length*.045);(m.ton||[]).forEach((f,i)=>G.tone(f,.22,.045,'triangle',i*.085))}

// ---------- Fundstücke in der Welt ----------
const lageDa=[]
/** Platz eines Fundstücks, gegen den aktuellen Stand der Stadt geprüft und wenn nötig verschoben. */
function platz(i){if(lageDa[i])return lageDa[i];let [r,x,z,y0,art]=FUNDE[i],oben=art==='treppe'||art==='bruecke'
let gut=(a,b)=>{let y=oben?W.ground(a,b,y0+1.5):W.ground(a,b,W.height(a,b)+1),o={x:a,z:b};if(oben&&Math.abs(y-y0)>1.5||W.houseAt(a,b,y))return null;let zu=P.raum?W.collide(o,.45,y):F.collide(o,.45,y);if(zu&&hyp(o.x-a,o.z-b)>.02)return null
if(!oben){let f=W.roadAt(a,b,1);if(f&&f.d<.35||W.riverAt(a,b,14)||W.deckAt(a,b)>y+.5&&W.deckAt(a,b)<y+2.2)return null}return Math.abs(W.floor(a,b,y)-y)<.3?{x:a,z:b,y}:null}
let q=gut(x,z);for(let n=1;!q&&n<90;n++){let a=n*2.4,d=Math.sqrt(n)*1.5;q=gut(x+sin(a)*d,z+cos(a)*d)}
if(!q){let s=W.safe(x,z,0);q={x:s.x,z:s.z,y:W.ground(s.x,s.z)}}q.weit=hyp(q.x-x,q.z-z);return lageDa[i]=q}
const hof=texture(64,64,c=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fffc');g.addColorStop(.3,'#fff5');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)})
const lose=new T.Group(),vorlage={},scheinM={}
const BAU={
nuss(g){let m=cyl(g,0xd9b04a,0,0,0,.2,.13,6);m.rotation.x=PI/2;m=cyl(g,0x8a6a20,0,0,0,.145,.134,6);m.rotation.x=PI/2;m=cyl(g,0x1a1712,0,0,0,.105,.138,14);m.rotation.x=PI/2},
tuffi(g){let c=0x8fa3bd,d=0x74879f;oval(g,c,0,.02,.02,.15,.14,.2);oval(g,c,0,.09,-.2,.105,.105,.1);for(let s of [-1,1]){oval(g,d,s*.115,.09,-.17,.025,.09,.075);oval(g,0x15151c,s*.05,.12,-.29,.012,.014,.01);for(let q of [-1,1])cyl(g,d,s*.075,-.13,.02+q*.1,.045,.13,8)}oval(g,c,0,.02,-.3,.035,.075,.035);oval(g,c,0,-.05,-.32,.028,.05,.028);oval(g,c,0,-.09,-.35,.024,.024,.04);oval(g,0xd2453f,0,.165,.0,.09,.02,.12)},
juwel(g){let m=new T.Mesh(new T.OctahedronGeometry(.17),flat(0xe0305c));m.scale.y=1.25;g.add(m);m=new T.Mesh(new T.OctahedronGeometry(.1),flat(0xffa0b8));m.position.y=.05;m.scale.y=1.6;g.add(m);cyl(g,0xe8b93c,0,-.02,0,.155,.04,12);for(let i=0;i<4;i++)oval(g,0xf4d060,sin(i*PI/2)*.15,-.02,cos(i*PI/2)*.15,.03,.03,.03)},
tape(g){box(g,0x2a2435,0,0,0,.46,.29,.06);box(g,0xc79bff,0,.045,0,.38,.13,.066);box(g,0xf6f0e0,0,.045,0,.3,.05,.07);for(let s of [-1,1]){let m=cyl(g,0xffffff,s*.09,-.055,0,.036,.07,10);m.rotation.x=PI/2}box(g,0x15121c,0,-.12,0,.24,.05,.068)},
foto(g){box(g,0xf7f3e8,0,0,0,.34,.4,.014);box(g,0x5f9ab0,0,.035,0,.28,.26,.018);box(g,0xd99a4a,0,-.05,0,.28,.09,.02);oval(g,0xffe9a0,.07,.1,0,.03,.03,.012)}}
function koerper(r){let v=vorlage[r];if(!v){v=vorlage[r]=group(lose);BAU[r](v);bake(v);v.traverse(o=>{if(o.isMesh)o.castShadow=false})}let g=v.clone();g.scale.setScalar(1.25);g.traverse(o=>{if(o.isMesh)o.castShadow=false})
let m=scheinM[r]??=new T.SpriteMaterial({map:hof,color:REIHEN[r].farbe,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}),s=new T.Sprite(m);s.scale.setScalar(1.15);let a=new T.Group();a.add(g,s);a.dreh=g;G.scene.add(a);return a}
const figuren=[];let nahT=0,nahe=[],klangT=0,uhr=0
function suche(){nahe=[];FUNDE.forEach((f,i)=>{let zu=hat.has(i)||P.raum,d=zu?1e9:hyp(f[1]-P.x,f[2]-P.z);if(d<150){nahe.push(i);platz(i)}})
figuren.forEach((g,i)=>{if(g&&!nahe.includes(i)){G.scene.remove(g);figuren[i]=null}});for(let i of nahe)figuren[i]??=koerper(FUNDE[i][0])}
function funde(dt){uhr+=dt;if((nahT-=dt)<=0){nahT=.4;suche()}if(P.raum)return
let best=null,bd=1e9;for(let i of nahe){if(hat.has(i))continue;let q=platz(i),d=hyp(q.x-P.x,q.z-P.z),h=Math.abs(q.y-P.y);if(d<1.7&&h<2.4&&P.mode!=='bahn'){nimm(i);continue}if(d<bd&&h<14){bd=d;best=i}}
klangT-=dt;if(best!==null&&bd<24&&klangT<=0&&!ernst()&&P.mode==='foot'){let r=REIHEN[FUNDE[best][0]],k=1-bd/24;klangT=1.25-.85*k;G.tone(r.ton,.16,.007+.02*k,'sine',0,.99);G.tone(r.ton*1.5,.2,.004+.012*k,'sine',.07,.99)
if(!D.gehoert){D.gehoert=1;G.say('Da klimpert doch was! Ein Fundstück ist ganz nah. J öffnet dein Tagebuch.',6)}}}
function malen(){for(let i of nahe){let g=figuren[i];if(!g)continue;let q=lageDa[i];g.visible=!hat.has(i)&&!G.movie?.R;g.position.set(q.x,q.y+.62+sin(uhr*2+i)*.06,q.z);g.dreh.rotation.y=uhr*1.5+i}for(let r in scheinM)scheinM[r].opacity=.42+.14*sin(uhr*3)}
let tapeNr=()=>anzahl('tape')
function nimm(i,still){if(hat.has(i)||!FUNDE[i])return false;let r=FUNDE[i][0],R=REIHEN[r];hat.add(i);D.funde.push(i);S.cash+=R.geld;let n=anzahl(r),q=lageDa[i],text='+'+R.geld+' €',gross=R.eins+' '+n+' von '+gesamt(r)
if(r==='tape'){let t=TAPES[n-1];text=t?'Neu im Autoradio: „'+titelFrei(t)+'“':'Hörspiel: '+HOERSPIEL[(n-1-TAPES.length)%HOERSPIEL.length]+' · nur auf Kassette'}
else if(r==='foto'){let f=FOTOS[nummern.foto.indexOf(i)];gross=f[0];text=f[1]}else text=R.spruch[(n-1)%R.spruch.length]+' '+text
if(!still){if(q)G.pulse(q.x,q.y+.7,q.z,2.2);for(let k=0;k<3;k++)G.tone(R.ton*(1+k*.25),.18,.05,'triangle',k*.06);melde({farbe:R.farbe,klein:R.name,gross,text})}
if(n===Math.ceil(gesamt(r)/2)&&!still)melde({farbe:R.farbe,klein:'Halbe Reihe',gross:'Gute Nase!',text:R.name+' in deiner Nähe siehst du ab jetzt auf der kleinen Karte.'})
if(n===gesamt(r)){S.cash+={nuss:1000,tuffi:500,juwel:2000,tape:500,foto:500}[r];melde({farbe:R.farbe,klein:'Reihe komplett',gross:R.name+' vollständig!',text:'Belohnung: '+R.preis+'.',ton:[523,659,784,1047,1319]})}
let g=figuren[i];if(g){G.scene.remove(g);figuren[i]=null}kaputt=true;G.save();return true}
for(let n=0;n<tapeNr();n++)if(TAPES[n])titelFrei(TAPES[n])

// ---------- Mitzählen ----------
let alt={x:P.x,z:P.z,mode:P.mode,hp:100,cash:S.cash,sterne:0},vorn=[],ruhe=0,fahrt=null,hoehe=0,raumAlt=null,koT=0,nassT=0,ersteT=1.5
const viertel=(x,z)=>{let b='',d=1e9;for(let [n,a,c] of VIERTEL){let q=hyp(a-x,c-z);if(q<d){d=q;b=n}}return b}
function zaehle(dt){
let d=hyp(P.x-alt.x,P.z-alt.z),gleich=P.mode===alt.mode&&!P.raum===!raumAlt;if(gleich&&d<165*dt+.3&&d>0){let k={foot:'fuss',car:'auto',bahn:'bahn',air:'flug'}[P.mode];plus(k,d)
if(k==='fuss'&&!P.raum){let w=S.welt.wetter;if(['regen','schnee','nebel'].includes(w))plus(w,d);if(S.welt.zeit==='nacht')plus('nacht',d);if(aufTreppe)plus('treppe',d)}
if(k==='auto'){let c=P.car,v=Math.abs(c.speed||0);if(v*3.6>st('tempo'))D.stat.tempo=Math.round(v*3.6);let quer=Number.isFinite(c.drift)?Math.abs(G.wrap?.(c.angle-c.drift)??Math.atan2(sin(c.angle-c.drift),cos(c.angle-c.drift))):0;if(v>7&&quer>.22&&quer<2)plus('drift',d)}}
alt.x=P.x;alt.z=P.z
if(P.mode==='foot'&&G.tap.Space&&P.vy>5)plus('sprung')
if(P.mode==='bahn'){let s=P.train?.s;if(alt.mode!=='bahn'||!fahrt)fahrt=[s,s];fahrt[0]=Math.min(fahrt[0],s);fahrt[1]=Math.max(fahrt[1],s);let a=W.stations[0].s,b=W.stations.at(-1).s;if(!st('strecke')&&fahrt[0]<=Math.min(a,b)+4&&fahrt[1]>=Math.max(a,b)-4)D.stat.strecke=1}else fahrt=null
alt.mode=P.mode
{let c=S.cash-alt.cash;if(P.hp===100&&alt.hp<100&&(c===-50||S.cash===0&&alt.cash<50)&&koT<=0){plus('ko');koT=3.6}alt.hp=P.hp}
if(P.heat>st('sterne'))D.stat.sterne=P.heat;alt.sterne=Math.max(alt.sterne,P.heat);if(!P.heat){if(alt.sterne>=3&&P.hp>0&&koT<=0)plus('weg');alt.sterne=0}
for(let e of vorn)if(!e.live&&!e._gezaehlt){e._gezaehlt=1;if(d3(e)<200)plus('gegner')}vorn=G.enemies.slice();for(let e of vorn)if(e.live)e._gezaehlt=0
let c=S.cash-alt.cash;if(c===-4&&!P.raum&&P.mode==='foot'){let m=(G.maerkte||[]).findIndex(m=>hyp(m.x-P.x,m.z-P.z)<150);if(m>=0&&!D.maerkte.includes(m))D.maerkte.push(m)}alt.cash=S.cash
if(P.raum!==raumAlt){raumAlt=P.raum;let r=P.raum;if(r){if(LADEN.includes(r.titel)&&!D.laeden.includes(r.titel))D.laeden.push(r.titel);if(FREUND.includes(r.id)&&r.titel===r.name&&!D.freunde.includes(r.id))D.freunde.push(r.id)}}
koT-=dt;nassT-=dt;if((ruhe-=dt)>0)return;ruhe=.25
let m=document.getElementById('meldung').textContent;if(m.startsWith('Platsch')){if(nassT<=0)plus('platsch');nassT=2.6}else nassT=Math.min(nassT,0);if(m.startsWith('K. o.')){if(koT<=0)plus('ko');koT=3.6}
for(let a of G.peds){let q=a.plausch>0;if(q&&!a._gequatscht)plus('quatsch');a._gequatscht=q}
aufTreppe=false;if(!P.raum&&P.mode==='foot'){let f=W.roadAt(P.x,P.z,0);if(f){let t=W.roadsNear(P.x,P.z);aufTreppe=f.r.kind===4&&f.d<.6||t.some(r=>r.kind===4&&r.line&&r.line.some(p=>Math.abs(p.x-P.x)+Math.abs(p.z-P.z)<2.4))}
if(P.grounded&&!st('dach')&&P.y-W.ground(P.x,P.z,W.height(P.x,P.z)+1)>20&&W.houseAt(P.x,P.z))D.stat.dach=1}
if(!P.raum){let v=viertel(P.x,P.z);if(!D.viertel.includes(v)){D.viertel.push(v)}}
if(ersteT>0&&(ersteT-=.25)<=0)pruefeErfolge(frisch);else if(ersteT<=0)pruefeErfolge()}
let aufTreppe=false;const d3=e=>hyp(e.x-P.x,(e.y||P.y)-P.y,e.z-P.z)
const LADEN=['Friseur','Bäckerei','Trinkhalle','Optik','Blumenladen','Buchladen','Kaiser Rad','Talkaffee','Pizzeria','Tal Döner','Supermarkt','Apotheke','Kneipe','Mode','PC & Handy'],FREUND=['seb_bude','werkstatt','garten','kraehe_keller','halle','buero_abschlepp']

// ---------- Bude: Möbel in Raumkoordinaten, x -5,7 bis 5,7, z -4,5 bis 4,5 ----------
let kaputt=true,budeR=null,stuecke=null,bloecke=[],leucht=[],dreht=null,fische=[],stromAlt=null
const kk=(p,c,x,y,z,w,h,d)=>box(p,c,x,y+h/2,z,w,h,d),zz=(p,c,x,y,z,rad,h,n=12,v=1)=>cyl(p,c,x,y+h/2,z,rad,h,n,v)
const glueh=c=>{let m=leucht.find(l=>l.c===c)?.m;if(!m){m=flat(c);leucht.push({c,m})}return m}
const glasM=flat(0xcfeaf2,null,{transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide}),wasserM=flat(0x2f8fc0,null,{transparent:true,opacity:.45,depthWrite:false})
const bildM=new Map();function bildtafel(p,name,w,h,malen,x,y,z,b,hoehe){let m=bildM.get(name);if(!m){m=flat(0xffffff,texture(w,h,malen));bildM.set(name,m)}let o=new T.Mesh(new T.PlaneGeometry(b,hoehe),m);o.position.set(x,y,z);p.add(o);return o}
const pokal=(p,x,y,z,c,g=1)=>{zz(p,0x2a2026,x,y,z,.032*g,.025*g,10);zz(p,c,x,y+.025*g,z,.008*g,.045*g,6);zz(p,c,x,y+.07*g,z,.022*g,.055*g,10,1.6)}
const EINBAU={// f(Gruppe), stell(x,z,w,d,h) = Kollision in Gruppenkoordinaten
baum:[-.42,3.98,0,(g,stell)=>{zz(g,0x7a2f28,0,0,0,.17,.2,12,1.15);zz(g,0x5a4030,0,.15,0,.045,.4,7);for(let i=0;i<5;i++)zz(g,i%2?0x1f5232:0x27633c,0,.36+i*.31,0,.44-i*.08,.46,11,.12);let f=[0xffd27a,0xff5a4a,0x6dff9a,0x7ab8ff];for(let i=0;i<44;i++){let h=i/44,a=i*2.4,r=.43*(1-h*.92);oval(g,i%3?glueh(f[i%4]):[0xc4202c,0xe2b13a][i%2],sin(a)*r,.45+h*1.45,cos(a)*r,.02+.008*!(i%3),.02+.008*!(i%3),.02+.008*!(i%3))}let s=box(g,glueh(0xffe27a),0,2.08,0,.13,.13,.03);s.rotation.z=PI/4;kk(g,0xb3262e,.3,0,.24,.2,.14,.16);kk(g,0xe9dfc6,.3,.14,.24,.03,.004,.16);kk(g,0x2f5c8a,-.28,0,.26,.16,.2,.14);stell(0,0,.62,.62,1.9)}],
lichter:[0,0,0,g=>{let f=[0xffd27a,0xff5a4a,0x6dff9a,0x7ab8ff],n=0,strecke=(x0,z0,x1,z1)=>{let l=hyp(x1-x0,z1-z0),k=Math.round(l/.22);for(let i=0;i<k;i++){let t=i/k,y=2.82-.1*Math.abs(sin(t*PI*l/1.1));oval(g,glueh(f[n++%4]),x0+(x1-x0)*t,y,z0+(z1-z0)*t,.024,.03,.024);if(i){let b=(i-1)/k,q=2.82-.1*Math.abs(sin(b*PI*l/1.1));let m=cyl(g,0x20302a,x0+(x1-x0)*(t+b)/2,(y+q)/2+.03,z0+(z1-z0)*(t+b)/2,.005,.23,4);m.rotation.order='YXZ';m.rotation.y=Math.atan2(x1-x0,z1-z0);m.rotation.x=PI/2+Math.atan2(q-y,l/k)}}};strecke(-.85,-4.42,5.62,-4.42);strecke(5.62,-4.42,5.62,4.42);strecke(5.62,4.42,-.85,4.42)}],
sofa:[5.62,-.35,3,g=>{let c=0x28489c,c2=0x3560c4,w=2.5,b=(w-.42)/3;kk(g,c,0,.09,.47,w-.08,.31,.86);kk(g,c,0,.29,.15,w-.08,.585,.3);for(let i of [-1,1]){kk(g,c,i*(w/2-.1),.09,.42,.22,.52,.8);let m=cyl(g,c,i*(w/2-.1),.61,.42,.112,.8,12);m.rotation.x=PI/2}for(let i=0;i<3;i++){let x=(i-1)*b;kk(g,c2,x,.37,.58,b-.02,.122,.68);let r=kk(g,c2,x,.45,.32,b-.03,.44,.15);r.rotation.x=-.16;for(let q of [-.2,0,.2])oval(g,0xe2b13a,x+q,.72,.375,.013,.013,.013)}for(let s of [-1,1]){let k=kk(g,0xe2b13a,s*.82,.5,.45,.36,.34,.12);k.rotation.set(-.3,s*-.2,0)}}],
aquarium:[-3.65,4.5,2,(g,stell)=>{kk(g,0x3c2a20,0,0,.24,1.15,.62,.42);for(let i of [-1,1])kk(g,0x553c2c,i*.28,.05,.455,.52,.52,.015);let y=.62;kk(g,0x1c1c22,0,y,.24,1.12,.03,.4);kk(g,0xd8c08a,0,y+.03,.24,1.07,.05,.36);kk(g,wasserM,0,y+.08,.24,1.07,.4,.36);kk(g,glasM,0,y+.03,.24,1.1,.52,.39);kk(g,0x1c1c22,0,y+.55,.24,1.12,.04,.4);kk(g,glueh(0xd8f4ff),0,y+.535,.24,.95,.012,.06);for(let i=0;i<9;i++){let x=-.48+i*.12,h=.14+(i*7%5)*.045;zz(g,i%2?0x3f9a52:0x2c7a5a,x,y+.07,.16+(i%3)*.06,.013,h,5,.4)}kk(g,0x7a7f88,.28,y+.07,.25,.17,.13,.13);oval(g,0x6a6f78,.12,y+.1,.3,.09,.05,.07);
[0xff8a2a,0xffd24a,0xe8455a].forEach((c,i)=>{let f=group(g);f.userData.skip=true;for(let m of [oval(f,flat(c),0,0,0,.05,.03,.016),box(f,flat(c),-.055,0,0,.035,.045,.008),oval(f,flat(0x111118),.03,.008,.014,.006,.006,.004)])m.userData.skip=true;fische.push({f,i})});stell(0,.24,1.15,.44,1.25)}],
automat:[-2.35,4.5,2,(g,stell)=>{kk(g,0x2b1d5c,0,0,.34,.62,1.0,.6);kk(g,0x2b1d5c,0,1.0,.22,.62,.78,.36);for(let s of [-1,1])kk(g,0xff4f9a,s*.315,0,.3,.02,1.78,.52);bildtafel(g,'automat',128,96,c=>{let v=c.createLinearGradient(0,0,0,96);v.addColorStop(0,'#1a1040');v.addColorStop(1,'#ff6bb0');c.fillStyle=v;c.fillRect(0,0,128,96);c.fillStyle='#0d0a18';c.beginPath();c.ellipse(34,54,17,10,-.2,0,TAU);c.fill();c.fillRect(46,46,14,4);c.fillStyle='#e8ecf5';for(let i=0;i<4;i++){c.beginPath();c.ellipse(92+(i%2)*18,24+i*16,8,5,0,0,TAU);c.fill()}c.fillStyle='#ffe27a';for(let i=0;i<4;i++)c.fillRect(64+i*8,50,4,2);c.font='900 12px sans-serif';c.fillText('KRÄHE 07210',8,14)},0,1.33,.41,.5,.38);bildtafel(g,'automatkopf',128,32,c=>{c.fillStyle='#ffdc39';c.fillRect(0,0,128,32);c.fillStyle='#2b1d5c';c.font='900 17px sans-serif';c.textAlign='center';c.fillText('KRÄHE vs. TAUBEN',64,22,120)},0,1.66,.41,.56,.17);let p=kk(g,0x17141f,0,.98,.5,.58,.04,.26);p.rotation.x=.16;zz(g,0xd8d8d8,-.15,1.0,.5,.01,.09,6);oval(g,0xe8303c,-.15,1.1,.5,.03,.03,.03);[0xffdc39,0x5fe3d0,0xff5b5e].forEach((c,i)=>zz(g,c,.04+i*.085,1.0,.5,.026,.035,10));kk(g,0x0f0d16,0,.45,.645,.18,.22,.01);stell(0,.33,.64,.66,1.8)}],
disco:[1.5,1.1,0,g=>{zz(g,0x2a2a30,0,2.72,0,.01,.38,5);let f=group(g,0,2.56,0);f.userData.skip=true;dreht=f;let geo=new T.SphereGeometry(.17,18,12),far=[],n=geo.toNonIndexed(),c=new T.Color();for(let i=0;i<n.attributes.position.count;i+=3){let h=((i/6|0)*37%17)/17;c.setHSL(.58+.5*h,.35,.55+.4*h);for(let k=0;k<3;k++)far.push(c.r,c.g,c.b)}n.setAttribute('color',new T.Float32BufferAttribute(far,3));let m=new T.Mesh(n,new T.MeshBasicMaterial({vertexColors:true}));m.userData.skip=true;f.add(m)}],
teppich:[.55,2.0,0,g=>{let m=bildtafel(g,'teppich',256,256,c=>{c.fillStyle='#6d1f3c';c.beginPath();c.arc(128,128,126,0,TAU);c.fill();c.lineWidth=10;c.strokeStyle='#e2b13a';c.beginPath();c.arc(128,128,108,0,TAU);c.stroke();c.fillStyle='#e2b13a';c.beginPath();c.moveTo(66,98);c.lineTo(100,132);c.lineTo(128,78);c.lineTo(156,132);c.lineTo(190,98);c.lineTo(178,172);c.lineTo(78,172);c.fill()},0,.02,0,1.5,1.5);m.material.transparent=true;m.material.depthWrite=false;m.rotation.x=-PI/2;m.userData.skip=true}],
neon:[3.6,-4.5,0,g=>{let m=bildtafel(g,'neon',384,128,c=>{c.clearRect(0,0,384,128);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='italic 900 84px sans-serif';c.shadowColor='#ff3f8e';for(let [w,b,f] of [[13,26,'#ff3f8e'],[5,8,'#ffd0e4']]){c.lineWidth=w;c.shadowBlur=b;c.strokeStyle=f;c.strokeText('LAKÜE',192,66,330)}},0,2.2,.05,1.5,.5);m.material.transparent=true;if(!leucht.some(l=>l.m===m.material))leucht.push({c:0xffffff,m:m.material});m.userData.skip=true}],
pokale:[5.7,-2.3,3,g=>{let n=Math.min(42,erfolgsZahl()),c=0x6a4428;for(let i=0;i<3;i++)kk(g,c,0,1.28+i*.27,.11,1.05,.025,.2);for(let s of [-1,1])kk(g,c,s*.52,1.28,.11,.025,.8,.2);kk(g,0x4a2f1c,0,1.28,.012,1.05,.8,.02);for(let i=0;i<n;i++){let r=i/14|0;pokal(g,-.46+(i%14)*.071,1.305+r*.27,.11,[0xd8a62c,0xc4c8d0,0xb87333][i%3],1.15+.2*!(i%7))}}],
fotowand:[-3.2,4.5,2,g=>{nummern.foto.forEach((nr,i)=>{let x=-.98+(i%5)*.49,y=i<5?2.28:1.78;kk(g,hat.has(nr)?0xb08a45:0x8a7a66,x,y-.23,.012,.44,.46,.02);if(hat.has(nr))bildtafel(g,'foto'+i,192,192,c=>zeichneFoto(c,i,192,192),x,y,.025,.4,.42);else kk(g,0xd8cdb8,x,y-.21,.016,.4,.42,.02)})}],
anlage:[5.7,-2.3,3,(g,stell)=>{kk(g,0x4a2f1c,0,0,.2,1.02,.42,.36);for(let s of [-1,1]){kk(g,0x17171c,s*.38,.42,.19,.25,.62,.27);for(let [y,r] of [[.56,.09],[.78,.09],[.95,.04]]){let m=cyl(g,0x3a3a44,s*.38,y,.33,r,.02,18);m.rotation.x=PI/2;m=cyl(g,0xd8a62c,s*.38,y,.342,r*.35,.01,12);m.rotation.x=PI/2}}for(let i=0;i<3;i++){kk(g,[0x2a2a32,0xb9bdc6,0x2a2a32][i],0,.42+i*.15,.19,.44,.14,.27);for(let k=0;k<3;k++)zz(g,0x8a8f9a,-.14+k*.08,.485+i*.15,.33,.012,.012,8).rotation.x=PI/2;kk(g,glueh([0x5fe3d0,0xffb03a,0xff5b8e][i]),.12,.47+i*.15,.328,.12,.035,.006)}zz(g,0x101014,0,.875,.19,.14,.012,20);zz(g,0xe2b13a,0,.888,.19,.04,.003,14);for(let i=0;i<15;i++)kk(g,[0xc79bff,0x5fe3d0,0xffdc39,0xff8a6a][i%4],-.4+i*.057,.08,.36,.045,.24,.06);stell(0,.2,1.04,.38,1.05)}],
glas:[3.1,.17,0,g=>{let y=.42;kk(g,glasM,0,y,0,.2,.24,.2);kk(g,0xb8483c,0,y+.24,0,.21,.03,.21);for(let i=0;i<40;i++){let m=cyl(g,i%3?0xd9b04a:0xb9bdc6,-.065+(i%4)*.043,y+.02+(i/12|0)*.05,-.055+((i/4|0)%3)*.052,.02,.02,6);m.rotation.set(i,i*2,0)}}],
elefanten:[-1.1,3.9,3,g=>{for(let r=0;r<3;r++)kk(g,0x7a5a3c,0,1.2+r*.3,.09,1.02,.025,.17);for(let i=0;i<20;i++){let r=i/7|0,x=-.42+(i%7)*.14,y=1.225+r*.3;let e=group(g,x,y+.075,.1),c=[0x8fa3bd,0xc98aa0,0x9ab88a][i%3];e.rotation.y=.5;oval(e,c,0,0,0,.05,.045,.036);oval(e,c,.055,.02,0,.03,.03,.028);for(let q of [-1,1]){oval(e,c,.045,.02,q*.03,.02,.028,.008);for(let v of [-1,1])kk(e,c,v*.028,-.075,q*.02,.02,.05,.018)}let t=cyl(e,c,.088,-.012,0,.009,.055,6);t.rotation.z=.4}}],
vitrine:[1.95,4.5,2,(g,stell)=>{kk(g,0x3a1f2a,0,0,.2,.52,.86,.36);kk(g,0x8c1f3a,0,.86,.2,.5,.02,.34);kk(g,glasM,0,.88,.2,.5,.42,.34);kk(g,0xe2b13a,0,1.3,.2,.52,.025,.36);for(let i=0;i<15;i++){let r=i/5|0,m=new T.Mesh(new T.OctahedronGeometry(.028),flat([0xe0305c,0x3f8fff,0x3fd68a,0xffc83a,0xc06bff][i%5]));m.position.set(-.18+(i%5)*.09,.925+r*.09,.3-r*.09);g.add(m);kk(g,0xb03050,-.18+(i%5)*.09,.88,.3-r*.09,.06,.01+r*.09,.06)}stell(0,.2,.52,.38,1.3)}]}
/** Möbel neu aufstellen: beim ersten Betreten und nach jeder Änderung. */
function einrichten(R){
if(R===budeR&&!kaputt)return;kaputt=false;budeR=R;if(stuecke){R.g.remove(stuecke);stuecke.traverse(o=>{if(o.isMesh&&!o.material.isSpriteMaterial)o.geometry.dispose()})}for(let b of bloecke)R.stellen(b,false);bloecke=[];fische=[];dreht=null
stuecke=group(R.g)
for(let id in EINBAU){if(!steht(id))continue;let [x,z,a,bau]=EINBAU[id],g=group(stuecke,x,0,z),w=a*PI/2;g.rotation.y=w
bau(g,(bx,bz,b,t,h)=>{let k={x:bx*cos(w)+bz*sin(w)+x,z:bz*cos(w)-bx*sin(w)+z,c:cos(w),s:sin(w),w:b/2,d:t/2,h,y:0,sicht:h>1.4,fest:true};bloecke.push(k);R.stellen(k)});bake(g)}
stuecke.traverse(o=>{if(o.isMesh)o.castShadow=false});stromAlt=null}
function wohne(R){einrichten(R);if(dreht)dreht.rotation.y=uhr*.5;for(let {f,i} of fische){let t=uhr*(.35+i*.09)+i*2.1;f.position.set(sin(t)*.42,.82+i*.09+sin(t*2.3)*.03,.2+i*.045);f.rotation.y=cos(t)>0?0:PI}
if(stromAlt!==S.welt.strom){stromAlt=S.welt.strom;for(let l of leucht)l.m.color.set(l.c).multiplyScalar(stromAlt?1:.13)}}
function zeichneFoto(c,i,w,h){let [,,f,art]=FOTOS[i],g=c.createLinearGradient(0,0,0,h);c.save();c.scale(w/192,h/192);w=h=192;g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f3d9a8');g.addColorStop(.62,f);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#2b2430';let o=(x,y,a,b=a)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},v=(...p)=>{c.beginPath();p.forEach(q=>c.lineTo(...q));c.fill()}
c.globalAlpha=.55;v([0,120],[40,98],[86,112],[130,92],[192,116],[192,192],[0,192]);c.globalAlpha=1
if(art==='wasser'){c.fillStyle='#8fd0e8';c.fillRect(0,128,192,64);c.fillStyle='#fff8';for(let k=0;k<6;k++)c.fillRect(12+k*31,138+k%3*14,22,3)}
if(art==='treppe'){c.fillStyle='#d8c8b0';for(let k=0;k<7;k++)c.fillRect(20+k*22,170-k*14,192,14);c.fillStyle='#3f6b58';c.fillRect(104,72,56,20);c.fillRect(104,62,10,22)}
if(art==='pommes'){c.fillStyle='#c4202c';v([78,120],[114,120],[106,160],[86,160]);c.fillStyle='#ffd45a';for(let k=0;k<7;k++)c.fillRect(79+k*5,102-k%3*6,4,24)}
if(art==='tier'){c.fillStyle='#8a7258';o(140,74,24,16);o(118,66,11);c.fillStyle='#4a3424';c.fillRect(96,52,96,6)}
if(art==='auto'){c.fillStyle='#e0a030';c.beginPath();c.roundRect(96,112,80,26,9);c.fill();c.beginPath();c.roundRect(112,96,46,22,9);c.fill();c.fillStyle='#17171c';o(114,140,9);o(158,140,9)}
if(art==='schnee'){c.fillStyle='#fff';c.fillRect(0,140,192,52);for(let k=0;k<40;k++)o(k*47%192,k*71%150,2);c.fillStyle='#2c5a3a';v([150,40],[126,142],[176,142]);c.fillStyle='#8a4a2a';c.fillRect(40,146,70,6)}
if(art==='krone'){c.fillStyle='#8d877b';c.fillRect(134,30,26,112);c.fillStyle='#ffdc39';v([60,70],[66,82],[74,66],[82,82],[88,70],[86,92],[62,92])}
if(art==='blume'){c.fillStyle='#a9583a';v([128,128],[164,128],[158,162],[134,162]);c.fillStyle='#3f7a42';o(146,104,20,26)}
if(art==='bruecke'){c.strokeStyle='#4a3a3a';c.lineWidth=5;c.beginPath();c.moveTo(0,70);c.lineTo(192,70);c.stroke();c.beginPath();c.arc(96,170,92,PI,0);c.stroke();c.lineWidth=2;for(let k=0;k<12;k++){c.beginPath();c.moveTo(12+k*15,70);c.lineTo(12+k*15,170-Math.sqrt(Math.max(0,92*92-(k*15-84)**2)));c.stroke()}}
let n=art==='krone'?1:6;for(let k=0;k<n;k++){let x=n===1?74:26+k*13+(k>2)*6,y=n===1?104:134+(k%2)*5;c.fillStyle=['#e8b080','#b87650','#dba880','#995738','#e6b894','#b87650'][k];o(x,y,6);c.fillStyle=['#242133','#2b3547','#2d5089','#4f6236','#1b1826','#ff7a1f'][k];c.beginPath();c.roundRect(x-7,y+6,14,24,5);c.fill()}
if(i===9){c.fillStyle='#d99a78cc';o(186,186,36,46)}c.fillStyle='#fff2';c.fillRect(0,0,192,10);c.restore()}
// ---------- Tagebuch ----------
const SEITEN=[['funde','Sammlung'],['erfolge','Erfolge'],['kleidung','Kleidung'],['bude','Bude'],['statistik','Statistik']]
let offen=null,seite='funde',ausPause=false,padAlt={},padW=0,altZeit=0,laden=null
const el=(art,klasse,text)=>{let e=document.createElement(art);if(klasse)e.className=klasse;if(text!==undefined)e.textContent=text;return e}
const balken=(n,v)=>{let b=el('div','sm-b'),u=el('u');u.style.width=clamp(n/v*100,0,100)+'%';b.append(u);return b}
const RICHTUNG=['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten']
function hier(){return P.raum?P.tuer||alt:P}
/** Hinweis auf das nächste fehlende Stück einer Reihe */
function hinweis(r){let h=hier(),b=null,d=1e9;for(let i of nummern[r])if(!hat.has(i)){let f=FUNDE[i],q=hyp(f[1]-h.x,f[2]-h.z);if(q<d){d=q;b=i}}if(b===null)return 'Alles gefunden.';let f=FUNDE[b],w=Math.round(Math.atan2(f[1]-h.x,h.z-f[2])/(PI/4)),genau=anzahl(r)*2>=gesamt(r)
return 'Nächster Hinweis: '+WO[f[4]]+', '+viertel(f[1],f[2])+(f[5]?', '+f[5]:'')+' · '+(d<40?'ganz in deiner Nähe':'rund '+nf(genau?Math.round(d/10)*10:Math.max(50,Math.round(d/50)*50))+' m nach '+RICHTUNG[(w+8)%8])}
function modeladen(art){let nr={Mode:14,Optik:4,Supermarkt:11}[art],poi={Mode:['clothes','shoes'],Optik:['optician'],Supermarkt:['supermarket']}[art],h=hier();if(art==='Supermarkt')return null
let l=W.poi.filter(p=>poi.includes(p[0])).map(p=>[p,hyp(p[1]-h.x,p[2]-h.z)]).sort((a,b)=>a[1]-b[1]).slice(0,14);for(let [p,d] of l)for(let i=0;i<25;i++){let b=W.houseAt(p[1]+sin(i*2.4)*Math.sqrt(i)*2.6,p[2]+cos(i*2.4)*Math.sqrt(i)*2.6);if(b?.shop&&(b.shop-1)%15===nr-1)return {x:p[1],z:p[2],d}}return null}
const BILD={
funde(e){for(let r in REIHEN){let R=REIHEN[r],n=anzahl(r),v=gesamt(r),d=el('div','sm-r');d.style.setProperty('--f',R.farbe);d.append(el('i','',n+' / '+v),el('b','',R.name),el('p','',R.text),balken(n,v),el('p','',n<v?hinweis(r):'Reihe komplett!'),el('p','','Belohnung: '+R.preis));if(n*2>=v&&n<v)d.append(el('p','','Gute Nase: Stücke in der Nähe erscheinen auf der kleinen Karte.'));e.append(d)}
e.append(el('h2','','Fotos von früher'));let g=el('div','sm-f');nummern.foto.forEach((nr,i)=>{let d=el('div',hat.has(nr)?'':'zu');if(hat.has(nr)){let c=el('canvas');c.width=c.height=192;zeichneFoto(c.getContext('2d'),i,192,192);d.append(c,el('b','',FOTOS[i][0]),FOTOS[i][1])}else d.append(el('b','','Foto '+(i+1)),'Noch nicht gefunden. '+viertel(FUNDE[nr][1],FUNDE[nr][2])+' wäre ein Anfang.');g.append(d)});e.append(g)
e.append(el('h2','','Mixtapes'));e.append(el('p','',tapeNr()?[...Array(tapeNr())].map((_,i)=>TAPES[i]?'♪ '+titelFrei(TAPES[i]):'☺ '+HOERSPIEL[(i-TAPES.length)%3]).join('  ·  '):'Noch keins. Such auf Treppen und Fußgängerbrücken.'))},
erfolge(e){e.append(el('h2','',erfolgsZahl()+' von '+Object.keys(ERFOLGE).length+' Erfolgen'),balken(erfolgsZahl(),Object.keys(ERFOLGE).length));let g=el('div','sm-g');for(let [id,x] of Object.entries(ERFOLGE).sort((a,b)=>!!D.erfolge[b[0]]-!!D.erfolge[a[0]])){let da=D.erfolge[id],n=Math.min(x[3](),x[2]),d=el('div','sm-e'+(da?' an':''));d.append(el('b','',(da?'★ ':'')+x[0]),el('span','',x[1]+' · '+nf(x[4])+' €'));if(!da&&x[2]>1)d.append(balken(n,x[2]),el('span','',x[2]>=1000&&/ km| m /.test(x[1])?km(n)+' von '+km(x[2]):nf(n)+' von '+nf(x[2])));g.append(d)}e.append(g)},
kleidung(e){let l=laden||(LAEDEN[P.raum?.titel]?P.raum.titel:null);e.append(el('p','',l?'Du stehst im Laden ('+LAEDEN[l]+'). Was es hier gibt, kannst du kaufen. Du hast '+nf(S.cash)+' €.':'Anziehen geht überall. Kaufen geht im Modeladen, beim Optiker und im Supermarkt.'))
if(!l)for(let a of ['Mode','Optik']){let m=modeladen(a);if(m)e.append(el('p','','Nächster '+LAEDEN[a]+': rund '+nf(Math.round(m.d/10)*10)+' m, '+viertel(m.x,m.z)+', nach '+RICHTUNG[(Math.round(Math.atan2(m.x-hier().x,hier().z-m.z)/(PI/4))+8)%8]))}
for(let k in KLEIDUNG){e.append(el('h2','',KLEIDUNG[k].titel));let g=el('div','sm-g');for(let id in KLEIDUNG[k]){if(id==='titel')continue;let x=KLEIDUNG[k][id],da=besitzt(k,id),an=D.an[k]===id,kauf=!da&&x[1]&&x[2]===l,b=el('button',an?'an':da||kauf?'':'zu');b.dataset.id=k+'.'+id;b.append(x[0],el('span','',an?'Angezogen':da?'Im Schrank · anziehen':REIHEN[x[2]]?'Belohnung: alle '+REIHEN[x[2]].name:kauf?'Kaufen · '+nf(x[1])+' €':nf(x[1])+' € · '+LAEDEN[x[2]]));b.onclick=()=>kleid(k,id,l);g.append(b)}e.append(g)}},
bude(e){e.append(el('p','','Bestellte Sachen stehen sofort in deiner Bude am Ölberg. Du hast '+nf(S.cash)+' €.'));let g=el('div','sm-g');for(let id in MOEBEL){let x=MOEBEL[id],da=hatMoebel(id),an=steht(id),b=el('button',an?'an':da||x[1]?'':'zu');b.dataset.id=id;b.append(x[0],el('span','',x[3]),el('span','',an?'Steht · wegräumen':da?'Im Keller · aufstellen':x[2]?'Dafür brauchst du: '+x[2]:'Bestellen · '+nf(x[1])+' €'));b.onclick=()=>moebel(id);g.append(b)}e.append(g)},
statistik(e){let g=el('div','sm-g'),z=(a,b)=>{let d=el('div','sm-e an');d.append(el('b','',b),el('span','',a));g.append(d)};z('zu Fuß',km(st('fuss')));z('auf Treppen',km(st('treppe')));z('im Auto',km(st('auto')));z('in der Schwebebahn',km(st('bahn')));z('im Fluganzug',km(st('flug')));z('gedriftet',km(st('drift')));z('Höchsttempo im Auto',nf(st('tempo'))+' km/h');z('Sprünge',nf(st('sprung')));z('Gegner schlafen gelegt',nf(st('gegner')));z('Leute angequatscht',nf(st('quatsch')));z('in die Wupper gefallen',nf(st('platsch'))+'-mal');z('k. o. gegangen',nf(st('ko'))+'-mal');z('Kronen',S.crowns.length+' von '+G.KRONEN.length);z('Pizzen ausgeliefert',nf(+S.jobs||0));z('Aufträge geschafft',nf((S.fertig||[]).length));e.append(g,el('h2','','Viertel · '+D.viertel.length+' von '+VIERTEL.length));let v=el('div','sm-v');for(let [n] of VIERTEL)v.append(el('span',D.viertel.includes(n)?'an':'',n));e.append(v)}}
const nein=t=>{G.tone(180,.2,.05);if(offen)offen.fuss.textContent=t;return false}
function kleid(k,id,l){let x=KLEIDUNG[k][id];if(!besitzt(k,id)){if(!x[1]||x[2]!==l)return nein(x[1]?x[0]+' gibt es im Laden: '+LAEDEN[x[2]]+'.':'Dafür brauchst du alle '+REIHEN[x[2]].name+'.');if(S.cash<x[1])return nein('Dir fehlen '+nf(x[1]-S.cash)+' € für: '+x[0]+'.');S.cash-=x[1];alt.cash=S.cash;D.habe.push(k+'.'+id);G.geraeusch('kasse')}
D.an[k]=id;anziehen();G.tone(640,.08,.04);G.save();male(k+'.'+id);return true}
function moebel(id){let x=MOEBEL[id];if(!hatMoebel(id)){if(!x[1])return nein(x[0]+': Dafür brauchst du '+x[2]+'.');if(S.cash<x[1])return nein('Dir fehlen '+nf(x[1]-S.cash)+' € für: '+x[0]+'.');S.cash-=x[1];alt.cash=S.cash;D.moebel.push(id);G.geraeusch('kasse')}else{let i=D.weg.indexOf(id);i<0?D.weg.push(id):D.weg.splice(i,1);G.tone(520,.08,.04)}
kaputt=true;if(P.raum?.id==='bude')wohne(P.raum);G.save();male(id);return true}
function male(fokus){if(!offen)return;let e=offen.seite,o=fokus?e.scrollTop:0;e.replaceChildren();[...offen.tabs.children].forEach(b=>b.dataset.s&&(b.className=b.dataset.s===seite?'an':''));offen.w.className=spiegelbar()?'':'breit';BILD[seite](e);e.scrollTop=o;let b=fokus?e.querySelector('[data-id="'+fokus+'"]'):null;(b||offen.tabs.querySelector('.an'))?.focus({preventScroll:!!b})}
const spiegelbar=()=>seite==='kleidung'&&P.mode==='foot'||seite==='bude'&&P.raum?.id==='bude'
function oeffne(s,imLaden){if(G.movie||G.credits||G.spielt||offen)return false;if(s)seite=s;laden=imLaden||null;let p=document.getElementById('pause');ausPause=G.paused&&!p.hidden;p.hidden=true;document.getElementById('hud').hidden=true;G.paused=true;document.exitPointerLock?.()
let w=el('div');w.id='sm-buch';let i=el('div'),t=el('div');t.id='sm-tabs';for(let [id,n] of SEITEN){let b=el('button','',n);b.dataset.s=id;b.onclick=()=>{seite=id;male()};t.append(b)}let x=el('button','','Schließen · J');x.onclick=()=>schliesse();t.append(x)
let sei=el('div');sei.id='sm-seite';let f=el('div','','Pfeile wählen · Enter nimmt · Q und E blättern · J schließt   |   Controller: Kreuz wählt, A nimmt, LB und RB blättern, B schließt');f.id='sm-fuss';i.append(el('h1','','Laküe-Tagebuch'),t,sei,f);w.append(i);document.body.append(w);offen={w,tabs:t,seite:sei,fuss:f,blick:hero.angle};padAlt=null;male();altZeit=performance.now();requestAnimationFrame(schleife);return true}
function schliesse(weiter){if(!offen)return;if(G.camera.view?.enabled)G.camera.clearViewOffset();offen.w.remove();offen=null;laden=null;for(let k in G.keys)G.keys[k]=0;if(ausPause&&!weiter){G.pause(true);return}document.getElementById('pause').hidden=true;document.getElementById('hud').hidden=false;G.paused=false;try{document.getElementById('screen').requestPointerLock()?.catch?.(()=>{})}catch{}}
function blaettern(n){let i=SEITEN.findIndex(s=>s[0]===seite);seite=SEITEN[(i+n+SEITEN.length)%SEITEN.length][0];G.tone(520,.05,.03);male()}
/** Fokus räumlich bewegen, ohne Knöpfe wird geblättert */
function lauf(x,y){let l=[...offen.w.querySelectorAll('button')],a=document.activeElement,s=offen.seite;if(!l.includes(a)){l[0].focus();return}if(y&&!s.querySelector('button')){s.scrollTop+=y*130;return}let r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,best=null,bd=1e9;for(let b of l){if(b===a)continue;let q=b.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy,vor=x?dx*x:dy*y,quer=Math.abs(x?dy:dx);if(vor<6||x&&quer>r.height)continue;let d=vor+quer*(x?3:.6);if(d<bd){bd=d;best=b}}if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest'})}else if(y)s.scrollTop+=y*130}
function knoepfe(dt){let p=null;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}if(!p)return;let b=i=>!!p.buttons[i]?.pressed,ax=p.axes,j={a:b(0),b:b(1),lb:b(4),rb:b(5),h:b(12)||ax[1]<-.6,r:b(13)||ax[1]>.6,l:b(14)||ax[0]<-.6,re:b(15)||ax[0]>.6}
if(padAlt===null){padAlt=j;return}let neu=k=>j[k]&&!padAlt[k];padW=j.h||j.r||j.l||j.re?padW+dt:0;let wieder=padW>.38;if(wieder)padW=.26
let g=k=>neu(k)||j[k]&&wieder;if(Math.abs(ax[3])>.2)offen.seite.scrollTop+=ax[3]*dt*900;if(g('h'))lauf(0,-1);if(g('r'))lauf(0,1);if(g('l'))lauf(-1,0);if(g('re'))lauf(1,0);let alt0=padAlt;padAlt=j;if(j.lb&&!alt0.lb)blaettern(-1);if(j.rb&&!alt0.rb)blaettern(1);if(j.a&&!alt0.a)document.activeElement?.click?.();if(j.b&&!alt0.b)schliesse()}
/** Anprobe: Laküe steht rechts neben dem Buch und dreht sich */
const blick=new V3();function spiegel(dt){let c=G.camera;if(!spiegelbar()||seite!=='kleidung'){if(c.view?.enabled)c.clearViewOffset()}if(!spiegelbar())return;if(seite==='kleidung'){let a=offen.blick;offen.dreh=(offen.dreh||0)+dt*.7;let f=null;for(let i=0;i<8&&!f;i++){let w=a+i*PI/4,e={x:P.x,y:P.y+1.2,z:P.z},z={x:P.x+sin(w)*2.7,y:P.y+1.25,z:P.z-cos(w)*2.7};if(F.ray(e,z,.15,.25)>.95)f={w,z}}f??={w:a,z:{x:P.x+sin(a)*1.6,y:P.y+1.3,z:P.z-cos(a)*1.6}}
hero.x=P.x;hero.z=P.z;hero.angle=a+offen.dreh;hero.down=0;G.poseAt(hero,dt,0,P.y,'stehen');hero.angle=a;hero.model.visible=true;c.position.set(f.z.x,f.z.y,f.z.z);c.rotation.order='YXZ';c.lookAt(blick.set(P.x,P.y+.95,P.z));c.fov=48;c.setViewOffset(innerWidth,innerHeight,-innerWidth*.29,0,innerWidth,innerHeight);c.updateMatrixWorld()}
if(P.raum?.id==='bude')wohne(P.raum);G.nach.render(dt)}
let spiegelT=0;function schleife(jetzt){if(!offen)return;if(!G.paused){schliesse(true);return}let dt=Math.min(.1,(jetzt-altZeit)/1000);altZeit=jetzt;knoepfe(dt);if(!offen)return;try{spiegel(dt)}catch(e){if(!offen.fehler){offen.fehler=1;console.error('Anprobe',e)}}requestAnimationFrame(schleife)}
function tasten(k){if(offen){if(k==='Escape'||k==='KeyJ')schliesse();else if(k==='KeyQ')blaettern(-1);else if(k==='KeyE'||k==='Tab')blaettern(1);else if(k==='ArrowDown'||k==='KeyS')lauf(0,1);else if(k==='ArrowUp'||k==='KeyW')lauf(0,-1);else if(k==='ArrowLeft'||k==='KeyA')lauf(-1,0);else if(k==='ArrowRight'||k==='KeyD')lauf(1,0);else if(k==='Enter'||k==='Space')document.activeElement?.click?.();else if(/^Digit[1-5]$/.test(k)){seite=SEITEN[+k[5]-1][0];male()}return true}
if(k==='KeyJ')return oeffne();return false}
let l3=false;function padTaste(){// Steuerkreuz rechts
let p=null;try{p=[...navigator.getGamepads?.()||[]].find(p=>p?.connected&&p.mapping==='standard')}catch{}let b=!!p?.buttons[15]?.pressed;if(b&&!l3&&!G.paused&&!G.leben?.liste&&!G.leben?.foto?.an)oeffne();l3=b}
// ---------- Anschluss ans Spiel ----------
function aktion(){let R=P.raum;if(!R||G.Q?.aktiv||P.mode!=='foot')return false;let E=G.tap.KeyE,x=P.x-R.g.position.x,nah=(a,b,r=1.05)=>hyp(x-a,P.z-b)<r,tu=(t,f)=>{G.act(t);if(E){G.tap.KeyE=0;f()}return true}
if(LAEDEN[R.titel])return tu(R.titel==='Mode'?'Klamotten anprobieren':R.titel==='Optik'?'Brillen anprobieren':'Im Angebot: Schal, Mützen und mehr',()=>oeffne('kleidung',R.titel))
if(R.id!=='bude')return false
if(nah(3.1,3.9))return tu('Umziehen',()=>oeffne('kleidung'))
if(steht('automat')&&nah(-2.35,3.45,.9))return tu('Zocken: Krähe gegen Tauben',()=>G.minispiel('zocken',{schwer:2,wer:'kraehe'}).then(e=>e?.ok&&melde({farbe:'#ffdc39',klein:'Spielautomat',gross:'Gewonnen!',text:'Die Tauben ziehen ab. Vorerst.'})))
if(steht('anlage')&&nah(4.9,-2.3,.9))return tu('Auflegen: Kellerbeats',()=>G.minispiel('mischpult',{schwer:2,wer:'kraehe'}))
if(steht('aquarium')&&nah(-3.65,3.45,.9))return tu('Fische füttern',()=>{G.say(['Günther frisst. Günther auch. Günther guckt nur.','Sie kennen dich. Oder das Futter.','Blubb, sagt Günther. Er meint das nett.'][Math.random()*3|0],2.6);G.tone(900,.09,.03)})
if(nah(3.1,1.4,1.2))return tu('Bude einrichten',()=>oeffne('bude'));return false}
const api={
tick(dt){let r=S.cash;funde(dt);if(S.cash!==r)alt.cash+=S.cash-r;zaehle(dt)},
bild(dt){padTaste();let R=G.movie?G.movie.R:P.raum;if(R?.id==='bude')wohne(R);if(!G.movie&&!G.credits)malen();else for(let g of figuren)if(g&&G.movie?.R)g.visible=false;if(!G.movie&&!G.credits&&!G.spielt)zeige(dt)},
aktion,taste:tasten,
menue(e){let n=el('div','auf'),b=el('button','','Öffnen · J');b.onclick=()=>oeffne();n.append(el('b','','Laküe-Tagebuch'),b,el('span','',hat.size+' von '+FUNDE.length+' Fundstücken · '+erfolgsZahl()+' von '+Object.keys(ERFOLGE).length+' Erfolgen · Kleidung · Bude. Im Spiel: J oder Steuerkreuz rechts'));e.append(n)},
radar(){return P.raum?[]:nahe.filter(i=>!hat.has(i)&&anzahl(FUNDE[i][0])*2>=gesamt(FUNDE[i][0])).map(i=>({...lageDa[i],farbe:REIHEN[FUNDE[i][0]].farbe,s:5}))},
// für Prüfungen und den Developer-Modus
FUNDE,REIHEN,KLEIDUNG,MOEBEL,ERFOLGE,FOTOS,platz,nimm,erreicht,pruefeErfolge,oeffne,schliesse,kleid,moebel,melde,anziehen,einrichten,besitzt,steht,hinweis,modeladen,hat,get daten(){return D},get offen(){return offen},get bloecke(){return bloecke}}
return api
}
