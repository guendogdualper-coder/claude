# Körper und Bewegung der gewöhnlichen Monster (seit 16.80)

Wunsch des Besitzers: Alle Monster sollen natürlicher aussehen und sich weicher bewegen, nicht nur die Bosse. Bis 16.79
bestanden die gewöhnlichen Menschenartigen aus Kugeln, Röhren und Kästen und schlugen mit fertigen Posen zu.

## Aufbau

`js/mobs3d.js` (Vorsilbe `gmo`, Pläne in `GMO3`) beschreibt jede Art als Plan: Gestalt, Kopf, Haut, Farben, Zubehör. Gebaut
wird mit dem Baukasten der Bosse (`docs/boss-koerper.md`), bewegt mit deren Bewegung (`docs/boss-animationen.md`).

- **Gestalten (`GMO_F3`)**: Gelenke und Umfang je Körperbau – Oger, Yeti, Ghul, Troll, Stier, Riese, Fels, Standbild.
- **Köpfe (`GMO_KOPF3`)**: aus den Kopfnetzen der Bosse mit eigenen Reglern (`GMO_REGLER3`), Hörnern, Hauern, Haar.
- **Zubehör**: Keule, Gurt, Kette (`gmoKette3`), Fell und Moos als spitze Strähnen ohne Umriss (`gmoLocken3`), Felsgürtel der
  Golems (`gmoHueftplatten3`), Kristalle, Rippen, Goldschmuck.
- **Weitere Dateien (seit 16.81)**: `js/mobs3d-horden.js` (Orks, Dämonen, Gargoyles, Glutwicht: Waffen, Fell aus vielen schmalen
  Zacken `gmoPelz3`, Flammen `gmoFlammen3`, Hörner, Flügel) und `js/mobs3d-skelette.js` (Knochengerüst `gmoKnochen3`, Kleidung und
  Panzer über den Rippen). Beide tragen nur Gestalten, Köpfe und Pläne in die Tabellen von `js/mobs3d.js` ein.
- **Kriecher (seit 16.82)**: `js/mobs3d-kriecher.js` (Schlangen, Vorsilbe `mkr`) und `js/mobs3d-nagas.js` (Nagas, Vorsilbe `mna`) mit
  eigenem Bauer und eigener Bewegung:
  - Der Leib ist ein Stück mit gemaltem Muster (`mkrLeibGeo3`, `MKR_ZEICHEN3`: Flecken, Rauten, Binden, Sattel) und Bauchschienen. Jeder
    Leibknoten hängt an der Wurzel. `mkrLeibAmBoden3` merkt sich den Weg des Kopfes, der Leib folgt genau dieser Spur (`MkrSpur3`),
    im Stand legt er sich in Kurven.
  - Köpfe (`MKR_KOPF3`: Viper, Kobra, Python, Aal) mit beweglichem Kiefer, Gaumen, Giftzähnen, Zunge und gewölbten Augen mit
    Schlitzpupille. Die Haube (`mkrHaubenNetz3`) hat eigene Knochen und spreizt sich im Kampf.
  - Schläge `MKR_HIEB3`: Biss, kurzer Schnapper, Umschlingen, Speien.
  - Nagas: Oberkörper mit dem Baukasten der Boss-Nagas (`js/bosse3d-naga.js`), dazu Arme mit Zweigelenk-Rechnung (`mnaArm3`). Die Pose sagt
    nur, wo der Griff der Waffe ist und wohin sie zeigt (`wX … wA`), beide Hände greifen von selbst zu.
- **Spinnen (seit 16.83)**: `js/mobs3d-spinnen.js` (Vorsilbe `spn`), sieben Arten und die Bosse Spinnenkönigin, Glimra, Kragg:
  - Skelett der Vierbeiner-Bosse mit zwei weiteren Beinpaaren (`bsSpiderRig3`), dazu Kieferklauen und Giftzähne (`SPN_KN3`).
  - Vorderleib mit Panzerfurchen (`spnPanzer3`), Hinterleib mit gemaltem Muster (`SPN_MUSTER3`), jedes Bein ein Stück mit Knie und Fuß
    (`spnBein3`). Haare sind schmale, beidseitige Blätter ohne Umriss (`spnHaare3`). Alles, was aufliegt, fragt die Form nach Punkt und
    Normale (`spnLeib3().auf`), Zeichen folgen ihr als Band (`spnBand3`).
  - Bewegung `spnPost3` hinter `bsQuadAnim3`: stehende Füße per IK (`spnStand3`, je Bein Anteil `_spFest`, Anheben `_spHeb`, Abstand
    `_spAus`), tasten, putzen, drohen, springen. Schläge `SPN_HIEB3`.
  - Tod: Füße rutschen nach innen, der Leib sackt ab, kippt über die Seite auf den Rücken, die Beine krümmen sich (`def.tod`).
- **Kraken (seit 16.83)**: `js/mobs3d-kraken.js` (Vorsilbe `krk`), Rankenkrake und Ulgor. Bis 16.82 waren sie Spinnen mit langen Beinen.
  - Mantel, Kopf mit Augenhöckern, quer liegender Pupille und Atemrohr, Haut zwischen den Armen, Saugnäpfe in zwei Reihen.
  - Der innere Teil der Arme steht wie ein Spinnenbein (`spnStand3`), der äußere hat zwei eigene Knochen (`KRK_SP3`), schlängelt sich,
    rollt sich beim Ausholen ein und bleibt beim Schlag zurück (`krkPost3`).
  - Tod: der Mantel wird schlaff und flach, die Arme strecken sich. Kein Umrollen.
- **Skorpione (seit 16.84)**: `js/mobs3d-skorpione.js` (Vorsilbe `sko`), Skorpion, Bleich- und Nachtskorpion, Riffscherer und der Weltboss
  Morvath (`wb_riff`, feineres Netz mit `C.fein`):
  - Spinnenskelett mit vier Beinpaaren, dazu Schwanzglieder, Giftblase, Unterarme, Hände, Finger und Augenstiele (`SKO_KN3`). Die Schultern
    der Scheren sitzen auf den Ohrknochen.
  - Rückenplatten mit dunklen Fugen und hellen Kanten (`skoRumpf3`, `SKO_KANTEN3`), Schwanz als ein Stück mit Einschnürungen (`skoSchwanz3`),
    Scheren aus Hand und beweglichem Finger (`skoSchere3`). Schmuck fragt die Form (`skoLeib3().auf`): Dornen, Seepocken, Korallen, Muscheln.
  - Bewegung `skoPost3`: Der Schwanz läuft über feste Winkel je Glied (`SKO_BOGEN3` Ruhe, `SKO_SPANN3` gespannt, `SKO_STICH3` Stich),
    jedes Glied folgt dem davor etwas später. Die Scheren tasten einzeln (`skoArme3`). Schläge `SKO_HIEB3`: Stich, Zange, Scherenhieb.
  - `def.beinL` in `bsQuadAnim3`: Skorpione und Krabben haben kürzere Beine als Spinnen, die Schrittweite richtet sich danach.
- **Krabben (seit 16.84)**: Krabbenkrieger in derselben Datei (Vorsilbe `krb`). Bis 16.83 war er ein roter Skorpion.
  - Breiter Panzer mit gezahntem Rand und Furchen (`krbOben3`), Augen auf Stielen, links die dicke Knackschere, rechts die schlanke.
  - Läuft seitwärts (`krbPost3` dreht den Leib, `_spRicht` gibt den Beinen die Schrittrichtung) und wendet sich zum Angriff nach vorn.
  - Tod: kippt auf den Rücken, schaukelt aus, die Beine zucken nach.
- **Geister (seit 16.85)**: `js/mobs3d-geister.js` (Vorsilbe `gei`), 18 Arten, vier Rissmonster und der Weltboss Aurun (`wb_hain`):
  - Skelett (`geiSkelett3`): Rumpf, Kopf und Arme wie bei den Bossen (`BB3` 0–12), dazu sechs Saumbahnen, fünf Glieder Schweif, Ärmel,
    Finger, zwei Haarglieder, ein Knochen für das Seelenlicht und drei freie Knochen für schwebendes Zubehör (`GEI`).
  - Gewand (`geiGewand3`) mit drei Schnitten (`GEI_GEWAND3`: Kutte, Kleid, schmal), hängende Ärmel, Kapuze, Gugel, Umhang. Mit `C.dreh`
    drehen sich die Falten um den Leib, das Netz dreht sich dabei mit (sonst flimmern die Kanten).
  - Köpfe (`GEI_KOPF3`): leere Kapuze, Schädel, Gesicht, Maske, Schlund, Rundmaul, Spiegel, Flamme, Hirschmaske. Haare (`geiHaar3`) fallen
    erst über die Schultern und treiben dann nach hinten.
  - Zubehör je Art: Eis, Nordlicht, Glut, Schilf, Blätter und Federn, Gewitterwolke, Laterne, Hut und Schal, Splitter, Sterne.
  - Bewegung `geiAnim3`: Die Hände haben Zielpunkte ab der Schulter (`GEI_DEF3`: `lx ly lz`, `rx ry rz`), `geiArm3` beugt die Arme dorthin.
    So greift jede Haltung sauber, und die Ärmel hängen immer nach unten. Eine Welle läuft durch Schweif und Saum, die Fahrt zieht alles
    nach hinten. Schläge `GEI_HIEB3`: Stoß, Wurf, Heben, Schrei, dazu der Laternenschwung. Ruhegesten `GEI_GESTEN3`.
  - Tod: Das Gewand fällt leer in sich zusammen, das Seelenlicht steigt auf (`geiEnde3`). Flammen fallen zusammen (`C.lischt`), das Irrlicht
    flackert auf und schrumpft zu einem Funken (`C.verglimmt`). `def.glutRest` legt fest, wie dunkel Leuchtendes beim Toten wird.
  - Lichthöfe bestehen aus weichen Scheiben (`geiHof3`) oder ineinanderliegenden Hüllen (`geiHuellen3`), nie aus einer einzelnen Kugel.
- **Harpyien (seit 16.86)**: `js/mobs3d-harpyien.js` (Vorsilbe `har`), 5 Arten; der Lichtfalke ist mit `vogel: 1` ein echter Falke:
  - Skelett (`harSkelett3`, 45 Knochen): Die Arme sind die Flügel (Oberarm, Unterarm, Hand). An jedem Arm sitzen sieben „Fächerstrahlen“
    (`HAR.feder`). Jede Schwungfeder hängt an den zwei nächsten Strahlen; ihre Winkel stehen ausgebreitet in `HAR_FA`, gefaltet in `HAR_FZ`.
  - Federn: `bgwFeder3` einzeln gelegt. Farbe, Querbinden und Spitzen macht `harFarbe3`, die Rumpffläche liefert `harOrt3` (Punkt, Normale,
    Richtung nach unten). Decklagen auf der Unterseite sind sparsamer.
  - Köpfe (`HAR_KOPF3`): Haube, Eule mit Gesichtsscheibe, Kamm, Schweif, Falke. Der Schopf hängt am eigenen Knochen und stellt sich auf
    (`haube`). Schmuck je Art in `HAR_SCHMUCK3`.
  - Bewegung `harAnim3`: `S.flug` geht zwischen Boden (0) und Luft (1). Der Flügelschlag läuft über `S.wp`: Beim Aufschlag beugen sich Arm
    und Hand, die Federn hängen nach. Kanäle in `HAR_DEF3`: `f…` falten, `h…` heben, `v…` nach hinten, `amp` Schlagweite, `b1–b3` Beinwinkel
    gegen die Senkrechte, `kr` Krallen. Der Kopf ruckt wie bei einem Vogel (`harBlick3`).
  - Schläge `HAR_HIEB3`: Böe, Schrei, aus der Nähe Krallentritt (`def.nah`). Ruhegesten `HAR_GESTEN3`: putzen, strecken, schütteln,
    flattern, rufen. Tod: Sie stürzt und bleibt mit ausgebreiteten Flügeln liegen (`harFall3`).
- **Kleine Drachen (seit 16.87)**: `js/mobs3d-drachen.js` (Vorsilbe `dra`), 7 Arten auf dem Körper der Großdrachen (`docs/grossdrache.md`):
  - Kein neues Netz: `gdrWuchs3` rechnet den Großdrachen im Spiel auf andere Maße um. `DRA_WUCHS3` kennt drei Gestalten: Schlüpfling
    (`brut`: großer Kopf, Stummelflügel), Jungdrache (`jung`) und Wyrm (`wyrm`: schlank, langer Hals).
  - Schlüpflinge tragen je nach Tier eine Eierschale auf dem Kopf (`arten: 3`, `monArten3`). Der Sonnenwyrm hat einen Kragen mit vier
    eigenen Knochen (58–61), den er beim Feuerspeien aufstellt (`draKragen3`).
  - Angriffe: Feuerspeien aus der Ferne, Biss oder Pranke aus der Nähe (`def.nah`), Schlüpflinge springen (`draHieb3`). Unterwegs mal
    ein Tiefflug (`def.flug`) oder Hopser (`def.hops`).
  - Ruhegesten `DRA_GESTEN3`: kratzen, Pranke putzen, niesen mit Rauchwölkchen, flattern, strecken.
- **Geschosse der Monster (seit 16.87)**: `js/mobs3d-geschosse.js` (Vorsilbe `msc`). Pfeile, Feuer, Seelenlicht, Gift, Kristall, Blitz,
  Windsicheln und Felsbrocken sind echte Körper statt flacher Leuchtpunkte. Die Regeln (Tempo, Treffer) sind unverändert.
  - Jede Form ist ein kleines Netz, alle teilen sich ein Grafikprogramm (`MSC_VS3`, `MSC_FS3`); `mscWarm3` übersetzt es im Voraus.
  - `mscPlan3` wählt die Form: Eintrag in `MSC_ART3`, sonst das Reich des Bosses (`MSC_BOSS3`), sonst Seelenlicht in der Farbe des Monsters.
  - Ein Geschoss startet an der Hand oder im Maul (`mscMund3`) und senkt sich auf Brusthöhe. Bei Drachen folgt es zuerst dem Maul.
    Greift ein Fernkämpfer aus der Nähe an, fliegt nichts (`K.stumm`).
  - Flammen zerplatzen als lodernder Ball (`uP` läuft von 0 bis 1). Höchstens 16 Geschosse zugleich, bei niedriger Grafik 8.
  - Die 2D-Ansicht zeichnet weiter Leuchtpunkte (`drawProjectile`).
- **Greife (seit 16.88)**: `js/mobs3d-greife.js` (Vorsilbe `gre`), Sturmgreif und Boss Kaelos auf dem Skelett der Großdrachen.
  - Leib: `greNetz3` nimmt den Großdrachen ohne Hörner, Zacken, Kopf und Flughaut. `GRE_WUCHS3` kennt `greif` und `fuerst`, die Schwinge
    `GRE_SCHWINGE3` hat eigene Maße (`M.fl` in `gdrWuchs3`). 63 Knochen: 58/59 Ellbogen, 60/61 Ohren, 62 Schopf.
  - Hals: `greHals3` legt einen glatten Schlauch vom Rumpf zum Kopf. `Q.halsLage` sagt für jeden Punkt, wo er am Hals liegt.
  - Federkleid: `greKleid3` streut Federn gleichmäßig über Rumpf und Hals (`greStreu3`). Ein Strahl prüft, ob dort schon der Leib darüber
    liegt (`verdeckt`), `heb` spreizt eine Feder so weit ab, dass sie nicht in einer Mulde verschwindet.
  - Flügel: `greFluegel3` mit Hand- und Armschwingen und drei bis vier Reihen Deckfedern. Beim Anlegen dreht ein Zusatzknochen am
    Ellbogen mit (`GRE_FALTEN3.ell`).
  - Bewegung: `greZiel3` (ruckweiser Vogelblick, Haube), `greHieb3` (Fänge, Schnabel, Schwinge), `GRE_GESTEN3` (Gefieder ordnen,
    Schwinge strecken, aufplustern, Schnabel wetzen, scharren, rufen). Kaelos trägt seinen Schmuck über `C.zusatz`.
- **Bau in Schritten (seit 16.88)**: Aufwendige Bauer liefern eine Generatorfunktion (`MON3_SCHRITTE[typ]` oder `plan.schritte`).
  `monSchritte3` lässt sie vor der ersten Begegnung über mehrere Bilder laufen und füllt die Zwischenspeicher. Ohne das hätte der
  erste Greif 190 bis 340 ms am Stück gekostet, jetzt höchstens 28 ms je Schritt.
- **Leichte Federn (seit 16.88)**: `bgwFeder3(…, { leicht: 1 })` legt sechs Ecken und vier Dreiecke je Seite. Damit trägt die ferne Fassung
  zwei- bis dreimal so viele Federn bei weniger Dreiecken. Das zählt am Handy, dort stehen gewöhnliche Monster meist in der fernen Fassung.
- **Tiere (seit 16.89)**: `js/mobs3d-tiere.js` (Skelett, Fell, Bewegung, 26 Hundeartige) und `js/mobs3d-wildtiere.js` (Katzen, Bären, Keiler,
  Hirsche, Steinböcke, Mammuts), Vorsilbe `tie`. Die Netze sind die alten aus Blender (`js/drei-wolf.js` usw.), es kommt kein Download dazu.
  - Skelett: 36 Knochen (`TIE`), beim Mammut 42. Becken, Lende und Brust bewegen sich einzeln, das Schulterblatt gleitet über dem
    Brustkorb, jedes Bein hat vier Glieder, die Rute fünf, der Rüssel sechs. `tieGeruest3` liest die Gelenke aus `TIE_NETZ3`.
  - Haut: `tieHaengen3` verteilt die Gewichte neu. Kniekehle, Wade und Ferse gehören zum Lauf, sonst zieht jeder Schritt Zipfel aus der
    Keule. Was unten am Lauf sitzt (Zehen, Hufe), hängt nie am Rumpf.
  - Bauarten: `TIE_FORM3` und `TIE_FORMEN` (18 Stück, vom Fuchs bis zum Mammut) mit den Reglern von `bqoMass3` und den Maßen für den Gang.
  - Fell: `tieBueschel3` streut Büschel in Lagen über die Haut (Rücken, Mähne, Backen, Brust, Hosen, Bauchkante, Rute), einmal je Bauart.
    `tieFell3` färbt sie nach der Haut darunter. Fern gibt es weniger, aber breitere Büschel mit wenig Helligkeitsunterschied, sonst
    wirkt das Fell am Handy wie Splitter. Haare haften nur an Haut desselben Körperteils, `eng` hält sie über der Haut.
  - Die Farben hängen an der Nummer der Lage: Eine Bauart liefert immer alle Lagen, auch wenn eine leer ist.
  - Bewegung: `tieAnim3` rechnet jeden Fuß in der Welt aus. `TIE_GANG3` kennt Schritt, Trab und Galopp, der Rücken beugt sich im
    Galopp, der Kopf bleibt ruhig, Rute und Ohren schwingen nach. Angriffe stehen in `TIE_HIEB3`, Ruhegesten in `TIE_G3`, der Rüssel in
    `tieRuessel3`.
  - Hirsch und Steinbock haben ihren kurzen Schwanz als eigenes Teil (`tieWedel3`). Aus der Haut geformt zog er beim Heben das ganze
    Hinterteil zu einem Kegel.
  - Die alten Körper bleiben für die Tribüne.
- **Menschen (seit 16.90)**: `js/mobs3d-menschen.js` (15 Arten, dazu das Rissmonster der Leerenwache), Vorsilbe `mns`.
  - Gestalten `MNS_F3` (Mann, Wache, Ritter, Frau, Alte, Gewand) für `gmoHuene3`. Wer Hosen trägt, geht durch `mnsMensch3`, wer ein
    Gewand trägt, durch `mnsGewand3` (Mieder, Rock und Ärmel aus `js/bosse3d-gewand.js`).
  - Köpfe: `GMO_KOPF3.mensch` nach `C.haupt` (Kapuze, Kopftuch, Hut, Helm, Hexenhut, Bart, Haare), `GMO_KOPF3.ritter` mit Helm und Busch.
  - Kleidung: `mnsWams3`, `mnsHalstuch3`, `mnsGuertel3`, `mnsKoecher3`, `mnsScheide3` und mehr. Die Haut zeigt Stoff oder Kettenhemd
    (`hautTex3('stoff')`, `hautTex3('ketten')`), je Ecke abschaltbar.
  - Kapuzenkragen: `bgwGugel3` mit `schulter` fällt über die Schultern und hebt sich mit dem Arm. `C.frei` lässt die Haut darunter weg,
    `C.handStumpf` kürzt das Handgelenk, damit es beim Beugen nicht aus der Armschiene ragt.
  - Bogen und Armbrust: Sehne und Pfeil sind eigene Knochen (`MNS_SEHNE`, `MNS_PFEIL`). `mnsBogenArme3` und `mnsArmbrustArme3` rechnen
    beide Arme aus: zielen, loslassen, neuer Pfeil aus dem Köcher, Armbrust spannen und Bolzen einlegen.
  - Gesten: `MNS_GESTE3` (zwölf Stück), die Hand trifft über `MNS_HAND3` Stirn, Mund, Bart oder Nacken.
  - Zauber fliegen aus der freien Hand (`def.mund`), auch bei den Schamanen der Orks.
  - Farben: Kleidung nie so dunkel wie der Boden im Heimatgebiet, sonst sieht man die Figur am Handy nicht.
- **Haken `def.lauf`** in `bossAnim3`: Leiber ohne Beine bringen ihre Bewegung selbst mit. Nagas laufen weiter über `bsNagaAnim3` und
  hängen sich mit `def.anim` vor und hinter die Schläge.
- **Bewegung (`GMO_DEF3`)**: Angriffe, Gangart und Ruhepose je Bewegungsart. Der Plan trägt sie als `def3`, daran erkennen
  `bossAnim3` und `animateCreature` ein gewöhnliches Monster mit neuem Körper.
- **`gmoAnim3`**: setzt den Schwung zurück, wenn eine Figur aus dem Vorrat ein neues Monster bekommt, hält die Pose im
  Klingenbogen, wirft hoch. Auch Verbündete, beschworene Geister und Mini-Haustiere laufen darüber.
- **`gmoCorpse3`**: aufbäumen, umfallen, kurz liegen, im Boden versinken.
- **Auflage der Gefallenen (seit 16.81, `bsAuflage3` in `js/bosse3d.js`)**: `gmoAuflage3` gibt jeder Gestalt ihren Umfang mit. Beim Fallen
  senkt sich der Leib, bis er aufliegt, Kopf, Arme und Beine legen sich auf den Boden (`bsAuflegen3`), Waffen und Schilde liegen flach
  (`bsWaffeLiegt3`, `bsSchildLiegt3`). Vorher schwebten die Leiber, und die Hände steckten im Boden.

## Unterschiede zu den Bossen

- Kein Brüllen mit Effekten: nur manche brüllen kurz, wenn sie dich sehen (`def.bruell`), und nicht alle zugleich.
- Schneller Tod (`GMO_TOD3`), danach versinkt der Körper.
- `durch: true`: durchscheinend vor der eigenen Figur wie die Bosse. Damit benutzen sie dieselben, schon übersetzten
  Grafikprogramme, und der erste Anblick ruckelt nicht.
- Die Rissmonster (`js/risslauf.js`) finden den Plan ihrer Vorlage über `vorlage`.
- Die Zuschauer im Turm (`js/tribuene-bild.js`) behalten ihre alten Körper: Haltungen und Umrisse sind darauf abgestimmt
  (`GMO_SCHALTER3.aus`).

## Regeln beim Bauen

- Nah und fern gleich viele Knochen, dieselben Netzarten und gleich viele Augen, sonst gibt es kein fernes Netz. Bis 16.82 fehlte es
  auch, wenn alle Teile des fernen Körpers `noShadow` trugen (`mergeFace3` verlangte ein Schattenteil): Schlangen, Brakkur, Skadi, Bjarki
  und Fenrik wurden immer voll gezeichnet.
- Fell, Zacken und Zähne ohne Umriss (`mat: 'face'`), sonst wirken sie wie Eiszapfen mit schwarzem Rand.
- Zwischenspeicher-Namen enthalten die `id`, sonst bekommt eine Kopie (Blutoger) die Farben der Vorlage.
- Schatten: `shadowPart` legt je Teil eine grobe Kugel an den Knochen des Teils. Teile mit eigenen Gewichten (Arme, Stangenwaffen aus
  einem Stück) bekommen seit 16.82 je Knochen eine eigene Kugel. Vorher hing ihr Schatten an der Wurzel und blieb am Boden stehen.
  Schöner ist `schatten: [Ringe, Punkte]` in `bkoZug3`: ein grobes Netz in echter Form, das den Gewichten folgt.
- Umfang von Schlangenköpfen (`mkrRinge3`) immer durch drei teilbar, sonst klafft vorn am Maul ein Spalt.
- `kuppe` (Körper) hält die Schulterkuppe unter dem Hals, `bauch` macht den Bauch rund, `zu` schließt Hörner und Keulen.

## Stand

- 16.80: Oger, Yetis, Ghule, Trolle, Minotauren, Riesen und alle Golems (27 Arten, dazu sechs Rissmonster).
- 16.81: Orks (8), Dämonen, Gargoyles und Glutwicht (10), Skelette (7), dazu ihre Rissmonster.
- 16.82: Schlangen (10) und Nagas (5), dazu ihr Rissmonster.
- 16.83: Spinnen (7) mit Spinnenkönigin, Glimra und Kragg, Kraken (Rankenkrake, Ulgor), dazu ihre Rissmonster.
- 16.84: Skorpione (4), Krabbenkrieger mit seinem Rissmonster, Weltboss Morvath (damit auch das Haustier Mini-Morvath).
- 16.85: Geister (18) mit vier Rissmonstern, Weltboss Aurun (damit auch das Haustier Mini-Aurun).
- 16.86: Harpyien (5) mit dem Lichtfalken.
- 16.87: kleine Drachen (7) mit zwei Rissmonstern, räumliche Geschosse für alle Fernkämpfer und Boss-Salven.
- 16.88: Greife (Sturmgreif, Boss Kaelos), feinere Federn in der Ferne für Harpyien und ihre Bosse.
- 16.89: alle Tiere (52 Arten) mit ihren Rissmonstern.
- 16.90: Menschen (15 Arten) mit einem Rissmonster. Damit sind alle Monster in 3D umgestellt.
- 16.91: 2D-Ansicht. Der Pixel-Stil zeigt dieselben Körper und Bewegungen als gebackene Bilder (`docs/2d-pixel.md`). Nach
  jeder Änderung an einem Körper oder einer Bewegung die Art neu backen (`tools/mobs2d/`).
