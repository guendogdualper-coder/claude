# Tiermodelle aus Blender

Seit 16.19 entsteht der Körper des Wildschweins in Blender statt aus Grundformen. Rumpf, Nacken, Kopf und Beine sind
ein einziges glattes Stück. Vorher waren es 15 Kugeln, Röhren und Drehkörper. Die übrigen Teile bleiben wie bisher
im Code: Augen, Ohren, Hauer, Borstenkamm, Hufe und Schwanz. Ziel ist, dass die Tiere „3D-treuer“ wirken: runde
Übergänge, Muskeln an Schulter und Keule, Augenhöhlen und Falten, die dunkler sind (Umgebungsverdeckung).

Seit 16.20 gilt das auch für Hirsch, Donnerbock und Nachthirsch: Rumpf, Hals, Kopf mit Schnauze und die vier Läufe
sind ein Stück, vorher waren es 13 Teile. Geweih, Hörner, Bart, Ohren, Augen, Nase, Halsmähne, Hufe und Schwanz
bleiben im Code. Seit 16.28 haben sie einen ganz neuen Körper mit Skelett (siehe unten).

Seit 16.21 auch Mammut und Nachtmammut: Rumpf mit Buckel, Nacken, Kopf mit Stirnkuppel, Rüssel und Säulenbeine waren
ein Stück aus Metaballs, der Zottelrock (24 spitz zulaufende Strähnen) gehörte zum Körper. Seit 16.29 haben sie einen
ganz neuen Körper mit Skelett (siehe unten).

Seit 16.21.1 liegt das Gebietszubehör (Schnee, Moos, Asche, Funken) genau auf diesen Körpern. `blenderTops3` misst an
zwei Stellen auf dem Rücken die Höhe der Oberfläche und kippt die Flecken nach der Neigung. Vorher standen sie auf
einer festen Höhe: Beim Mammut schwebte der Schnee deutlich über dem Hinterteil, bei den Keilern steckte ein Fleck
ganz im Fell.

Seit 16.22 auch alle übrigen Vierbeiner, die `beast3` baut. Vier Körper reichen dafür: `wolf` (schlank: Hunde, Wölfe,
Füchse, Hyänen, Schakale, Katzen, Greif, Knochenhund; seit 16.23 heißt er `katze` und gilt nur noch für die Katzen),
`drache` (Drachen, Wyrme, Raidkristall), `baer` (Eisbär,
Nachtbär, Frostbär) und `braunbaer` (Braun- und Kohlenbär mit Schulterbuckel). Rumpf, Hals, Kopf, Backen und Läufe
sind ein Stück. Schnauze, Kiefer, Ohren, Augen, Pfoten, Mähnen, Schwänze, Flügel und aller Schmuck bleiben im Code.
Anders als bei Keiler, Hirsch und Mammut bleiben die Maße genau die alten: `rumpf` und `roehre` setzen die Formen so,
dass Querschnitt und Radien den alten Grundformen entsprechen (auf weniger als einen Zentimeter). Neu sind nur die
weichen Übergänge an Schulter, Keule, Hals und Kopf. Die Tupfen von Luchs und Hyäne sitzen beim Blender-Körper gut
einen Zentimeter weiter außen, sonst verschwänden die unteren in den weich angesetzten Schultern.

Seit 16.23 haben die Hundeartigen einen eigenen Körper, und der entsteht anders: `wolf` (`tools/blender/wolf.py`) für
Wölfe, Warge, Hunde, Füchse, Schakale, Hyänen und den Knochenhund. Zuerst kommt ein Gerüst aus Knochenpunkten:
Wirbelsäule, Brustbein, Schulterblatt, Oberarm, Ellbogen, Handgelenk, Becken, Hüfte, Knie und Sprunggelenk. Darum
liegt das Fleisch als Abstandsfeld (`Feld`, siehe unten): der Rumpf aus Spanten mit tiefer, unten schmaler Brust
(wie ein Kiel), hochgezogener Taille und rundem Gesäß, Muskeln an Schulterblatt, Bug, Trizeps, Unterarm, Keule und
Wade, Kniescheibe, Ellbogen- und Fersenhöcker, dazu flach anliegende Fellbüschel: Backenbart, Ellbogen und Hosen
hinten an der Keule. Die Gelenke passen zu `beast3`, deshalb sitzen Pfoten, Ohren, Augen, Schnauze, Kiefer, Schwanz,
Mähnen und Schmuck weiter an ihrer Stelle. Rumpfbreite und Rückenlinie bleiben nah an den alten Maßen, damit Tupfen,
Rippen, Sattel, Rückenzacken und Halskrausen weiter aufliegen. Die Katzen behalten den Körper aus 16.22.

Seit 16.24 baut `wolf3` (`js/drei-wolf.js`) die Hundeartigen ganz ohne die Code-Teile von `beast3`. `wolf.py` schreibt
dafür ein Skelett mit 27 Knochen mit (`x.skelett`: Ruheposition und Elternknochen, dazu `x.anker` und `x.gelenke`),
und jede Ecke der Hülle hängt mit Gewichten an bis zu vier Knochen: Läufe mit Oberarm, Unterarm und Pfote bzw.
Oberschenkel, Unterschenkel und Pfote, Hals, Kopf, Kiefer, Rute in drei Gliedern, Ohren, Lider und Brustkorb. Dazu
kommen drei Teilmodelle: `wolfauge` (mandelförmige Scheibe mit Iris, Ring, Pupille und Lidrand als Masken),
`wolfkiefer` und `wolfschatten` (eine gröbere Fassung der Hülle, `Feld.netz(weitere=…)`). Farbmasken: Sattel, Mähne,
Bauch, Schnauze, Gesicht, Socken, Ohren, Rutenspitze. Die Arten verformt `wolf3` beim Laden (Schnauze, Ohren, Rute,
Mähne); den Gang rechnet `wolfAnim3` mit Zwei-Knochen-IK aus festen Pfotenpunkten.

Seit 16.25 haben die Katzen denselben Bau: `raubkatze` (`tools/blender/katze.py`) mit demselben Skelett aus 27 Knochen,
dazu `raubkatzenauge`, `raubkatzenkiefer`, `raubkatzenschatten` und die Löwenmähne `raubkatzenmaehne` (Ringe aus
Zotteln um Gesicht, Hals und Brust, Gesicht und Ohren bleiben frei). Der Name ist nicht `katze`, weil der alte Körper aus
16.22 für die Greifen (Katzen mit Flügeln) bleibt. Was Wolf und Katze teilen (Gewichte, Augen, Skelett), steht in
`tools/blender/tier.py`. `katze.py` baut die Katze erst in Wolfsmaßen und zieht sie am Ende mit einer Formstufe
(`form`) in Katzenproportionen: kürzere Läufe, längerer Hinterleib, größerer Kopf; Skelett, Anker, Kiefer und Mähne
gehen mit. Im Spiel baut `katze3` (`js/drei-katze.js`) die Arten (Ohren, Stummelrute und Backenbart des Luchses,
Tupfen, Streifen, Mähne, Schlitz- oder runde Pupille); den Gang rechnet `wolfAnim3` mit dem Katzenprofil `KATZE3_PR`.

Seit 16.26 haben auch die Bären diesen Bau, in zwei Körpern aus `tools/blender/baer.py`: `waldbaer` (Braunbär mit
Schulterbuckel, kurzem dickem Hals, breitem Kopf mit Stirnabsatz) für Braunbär und Kohlenbär, `eisbaer` (ohne Buckel,
Kruppe am höchsten, langer Hals, langer schmaler Kopf, größere Pfoten) für Eisbär, Nachtbär und Firnbär; je dazu
`…auge`, `…kiefer` und `…schatten`. Beide sind Sohlengänger: Ellbogen dicht am Leib, kurzer Mittelfuß, die ganze
Hintersohle liegt auf, fünf Zehen je Pfote (als Anker `zehenV` und `zehenH` für die Krallen). Kaumuskeln
(`unterbacke`) und Backen decken den hinteren Unterkiefer, die Oberkante des Kiefers steckt überall in der Oberlippe,
damit beim geschlossenen Maul kein Spalt bleibt. Masken: Rücken, Bauch, Schnauze, dunkle Läufe, helle Haarspitzen am
Buckel (nur Braunbär), Ohren, Maul, Schwarz (Nase, Lippenrand, Lidrand, Ballen). Im Spiel baut `baer3`
(`js/drei-baer.js`) die Arten mit kleinen Augen und Lid, Eckzähnen, die erst beim offenen Maul zu sehen sind, und
Krallen je Zehe; den Gang rechnet `wolfAnim3` mit dem Bärenprofil `BAER3_PR`. Die alten Körper `baer` und
`braunbaer` aus `vierbeiner.py` sind damit entfallen.

Seit 16.27 hat auch der Keiler diesen Bau: `eber` aus `tools/blender/keiler.py` (bis 16.26 ein Körper aus Metaballs,
`keiler`) mit `eberauge`, `eberkiefer` und `eberschatten`. Keilform: Der Widerrist mit dem Borstenkamm ist die
höchste Stelle, der Rücken fällt zur schmaleren Kruppe ab, der Leib ist seitlich schmal, die Brust tief. Der lange
Keilkopf sitzt tief an den Schultern, vorn eine flache, schräg gestellte Rüsselscheibe mit zwei Nasenlöchern (Anker
`scheibe`), dahinter Oberlippe, Kaumuskel und Backenborsten. Zehenspitzengänger: zwei Hufe je Fuß, dahinter höher die
beiden Afterklauen, deshalb haben die Läufe ein Fesselgelenk mehr (`fesselV`, `fesselH`). Masken: Rücken, Kamm,
Bauch, dunkle Läufe, Backen, Schnauze, Scheibe, Ohren, Maul, Schwarz (Nasenlöcher, Lidrand, Lippenlinie, Hufe). Im
Spiel baut `keiler3` (`js/drei-keiler.js`) die Arten mit Hauern an den Ankern `hauerUnten` (am Kiefer) und
`hauerOben`, einem Borstenkamm aus feinen Borsten und Dornen und Moos bei Dornen- und Glutkeiler; den Gang rechnet
`wolfAnim3` mit dem Keilerprofil `KEILER3_PR`.

Seit 16.28 haben auch Hirsch, Nachthirsch und Donnerbock diesen Bau: `rothirsch` und `alpenbock` aus
`tools/blender/hirsch.py` (bis 16.27 Körper aus Metaballs, `hirsch` und `steinbock`), je mit Auge, Kiefer und
Schatten. Der Rothirsch hat lange, dünne Läufe auf zwei spitzen Hufen mit Afterklauen, eine tiefe, schmale Brust, einen
aufgezogenen Bauch und einen langen Hals mit Brunftmähne (Büschel an der Kehle). Am langen Kopf reichen die Backen
hinten bis unter den Unterkiefer; die Maulspalte liegt so nur vorn (Anker `mund`). Dazu kommen große Augen mit
Voraugendrüse, große Ohren mit Muschel und ein kurzer Wedel im hellen Spiegel (Masken `spiegel`, `rand`). Der
Steinbock ist gedrungen: kürzere, kräftigere Läufe (`dicke`), dicker Hals, kurzer Kopf, kleine spitze Ohren, Kinnbart
am Unterkiefer, dunkle Brust (`maehne`) und dunkle Streifen vorn an den Läufen (`streifen`). Geweih und Hörner setzt
`hirsch3` (`js/drei-hirsch.js`) an den Anker `rose`. Den Gang rechnet `wolfAnim3` mit `HIRSCH3_PR` bzw.
`STEINBOCK3_PR`: Äsen im Stand, Ohrenspiel, Wedelzucken; der Hirsch senkt zum Angriff das Geweih und scharrt, der
Steinbock steigt auf und schlägt mit den Hörnern zu. Im Kampf äsen Hirsch und Steinbock nicht und der Keiler wühlt
nicht (seit 16.28).

Seit 16.29 auch Mammut und Nachtmammut: `wollmammut` aus `tools/blender/mammut.py` (bis 16.28 der Körper `mammut` aus
Metaballs), mit Auge, Kiefer und Schatten. Säulenbeine mit Fußpolster und hellen Nägeln vorn, ein hoher
Schulterhöcker, ein Rücken, der zum Becken abfällt, ein Kopf mit hoher Kuppe und Haarschopf, kleine Ohren und ein
kurzer Schwanz mit Quaste. Der Zottelrock gehört zum Körper: zwei versetzte Reihen Strähnen an den Flanken, dazu
Strähnen an Bauch und Kehle und Hosen an den Beinen (Masken `zottel`, `dunkel`, `haut`, `naegel`, `maul`, `schwarz`).
Der Rüssel hat vier Glieder (Knochen 8, 9, 21 und 22, der Schwanz hängt dafür nur an Knochen 7) und endet in einem
Greiffinger. Die Stoßzähne setzt `mammut3` (`js/drei-mammut.js`) als gedrehte Röhren an den Anker `stoss` im
Zahnfach. Den Gang rechnet `wolfAnim3` mit `MAMMUT3_PR`: die seitliche Fußfolge bleibt auch beim Verfolgen (Eilschritt,
kein Galopp), die Säulenbeine knicken wenig (`knick`). Im Stand pendelt der Rüssel, das Mammut rupft Gras (greifen,
Spitze einrollen, zum Maul, kauen) und wittert mit gehobener Spitze, die Ohren fächeln. Zum Angriff hebt es den
Rüssel, spreizt die Ohren und trompetet, dann stürmt es vor und reißt die Stoßzähne hoch.

Seit 16.30 auch die Drachen: Feuerdrache, Drachenbrut, Kristallwyrm, Sonnenwyrm und alle, die wie sie aussehen
(Aschedrache, Aschebrut, Leerenwyrmling, Vexor und die Riss-Eliten; die Drachenbosse mit eigenem Modell bleiben).
`flugdrache` aus `tools/blender/drache.py` (bis 16.29 der Körper `drache` aus `vierbeiner.py` mit Stäben als Flügeln),
mit Auge, Kiefer und Schatten. Das Auge hat eine Schlitzpupille (`augen(…, spalt=…)` in `tier.py`). Langer Hals im
S-Bogen, Schuppenflecken (`flecken`), Bauchplatten mit Fugen (`bauch`, `fuge`), ein Kamm vom Kopf bis zur
Schwanzspitze (`kamm`) und Krallen. Die Flügel sind ein eigenes Netz `flugdrachefluegel`: Oberarm, Unterarm und drei
Finger als Röhren mit Knöcheln und Daumenkralle, dazwischen die Flughaut als dünne Doppelschicht mit Rand (Masken
`unten`, `adern`, `saum`, `arm`, `kralle`). Das Skelett hat dafür 35 Knochen (8/9 Oberarm, 27/28 Unterarm, 29–34 die
Finger). Modelliert ist der Flügel ausgebreitet; die angelegte Haltung steht als Drehung je Flügelknochen in
`x.falten` und ist im Spiel die Ruhelage (`restQ`, `resetBones`). Die Gewichte der Haut sind harmonisch (Laplace über
das ebene Hautnetz, jede Strebe hält ihren Knochen) und nach dem Winkel ausgeglichen, den zwei Knochen beim Falten
gegeneinander drehen: Die Haut schiebt sich wie ein Fächer zusammen. Mit Gewichten nach dem Abstand klappte beim
Anlegen gut ein Viertel der Haut um, die Umrisshülle stand dort als schwarzer Fleck vor dem Flügel. Hörner, Zähne,
Nasenhorn, Schwanzspitze (Schaufel oder Klinge), Kristalle und Strahlenkranz setzt `flugdrache3`
(`js/drei-flugdrache.js`) je Art (`drache: 'feuer' | 'brut' | 'kristall' | 'sonne'` in `MON3_LOOK`). Den Gang rechnet
`wolfAnim3` mit `FLUGDRACHE3_PR` (Schritt, Trab, Galopp); im Lauf öffnen sich die Flügel halb und schwingen mit, im
Stand streckt der Drache sie ab und zu. Zum Angriff bäumt er sich auf, breitet die Flügel ganz aus und hebt sie, dann
speit er Feuer (Kiefer weit offen) oder beißt (Brut).

## Werkzeug

Blender läuft dabei ohne Fenster als Python-Modul (`pip install bpy`, Python 3.13), für `Feld` zusätzlich
`pip install scikit-image` (Marching Cubes). Ein Blender-MCP oder eine grafische Oberfläche braucht es nicht.

- `tools/blender/gemeinsam.py` enthält die Bausteine:
  - `Formen` mit Metaball-Ellipsoiden (`E`) und Ketten für Glieder (`glied`). Seit 16.20 setzt `glied` die Formen
    so dicht, dass ihr Abstand unter 0,8 Radien bleibt. Mit weniger Formen wurden Läufe wellig wie eine Perlenkette;
    beim Unterlauf des Hirschs waren es etwa 16 % Schwankung im Radius, jetzt 1 bis 3 %;
  - seit 16.22 `rumpf` (Leib wie `loft3`: Stationen mit Breite und Höhe nach oben und unten) und `roehre` (Röhre wie
    `tubeProfile3`: Kurve durch Punkte, Radien längs der Bogenlänge). Beide setzen viele kleine Formen dicht
    hintereinander und rechnen deren Größe so, dass die sichtbare Form genau die gewünschten Maße hat
    (`kette_anteil`: das Feld einer langen Kette, gegen die Summe der Einzelfelder nachgerechnet). `catmull_rom`
    legt die Kurve wie `THREE.CatmullRomCurve3` im Spiel;
  - seit 16.23 `Feld`: ein Körper als Abstandsfeld auf einem Gitter (nur die Hälfte mit x ≥ 0, am Ende
    gespiegelt). Bausteine: `kegel` (runder Kegel zwischen zwei Gerüstpunkten, auf Wunsch seitlich schmaler oder in
    einer Richtung flach gedrückt), `ellipsoid` und `muskel` (Ellipsoid längs zweier Punkte), `spanten` (Rumpf aus
    Querschnitten: Rücken, Bauch, halbe Breite, Kiel) und `bueschel` (flache, anliegende Fellsträhne). Jedes Teil
    verschmilzt über ein weiches Minimum mit eigener Kehle `k`, `weg=True` zieht eine Mulde ab. Anders als bei
    Metaballs bleibt jede Form so groß wie angegeben, und wie weich ein Übergang wird, steht am Teil. `Feld.netz`
    macht mit Marching Cubes ein feines Netz daraus;
  - `netz` bzw. `senken`: Netz glätten und auf ein Dreiecksbudget senken;
  - `ao`: Umgebungsverdeckung je Ecke per Strahltest (Blenders BVH);
  - `gewichte`: bis zu vier Knochen je Ecke;
  - `speichern`: Ausgabe als JSON.
- `tools/blender/keiler.py` baut seit 16.27 den Keiler (`eber` und seine Teile, siehe oben) nach dem Muster von
  `baer.py`; bis 16.26 entstand dort der Körper `keiler` aus Metaballs in den Maßen von `boar3`.
- `tools/blender/mammut.py` baut seit 16.29 das Wollmammut (`wollmammut` und seine Teile, siehe oben) nach dem
  Muster von `hirsch.py`; bis 16.28 entstand dort der Körper `mammut` aus Metaballs, mit dem Rüssel als glatter Röhre
  am Kiefer-Glied.
- `tools/blender/drache.py` baut seit 16.30 den Flugdrachen (`flugdrache` und seine Teile, siehe oben) nach dem
  Muster von `mammut.py`, dazu die Flügel als eigenes Netz: Umriss und Streben in der Ebene der Haut, Dreiecke mit
  `scipy` (Delaunay), die Faltung je Knochen (`faltung`) und die Hautgewichte (Laplace mit `scipy.sparse`).
- `tools/blender/hirsch.py` baut seit 16.28 Rothirsch und Steinbock (`rothirsch`, `alpenbock` und ihre Teile, siehe
  oben) nach dem Muster von `keiler.py`; `ARTEN=rothirsch` baut nur eine Art. Bis 16.27 entstanden dort `hirsch` und
  `steinbock` aus Metaballs in den Maßen von `deer3`.
- `tools/blender/vierbeiner.py` baut die Körper für `beast3` (`katze`, `drache`; bis 16.25 auch `baer` und
  `braunbaer`; die Drachen tragen seit 16.30 `flugdrache`) aus den Stationen und Läufen des alten Modells. Welcher Körper passt, wählt `beast3` nach Statur
  (schlank oder normal), Leibeslänge und Katze oder Hund; passt keiner, bleibt das alte Modell. `katze` tragen seit
  16.25 nur noch die Greifen.
- `tools/blender/baer.py` baut die Bären (`waldbaer`, `eisbaer` und ihre Teile, siehe oben) nach dem Muster von
  `katze.py`; `ARTEN=waldbaer` baut nur eine Art, `GERUEST=datei.json` schreibt Gerüst und Knochen für Skizzen.
- `tools/blender/tier.py` enthält, was alle Vierbeiner mit Skelett teilen: Knochennummern (`KN`), Gewichte aus
  Läufen, Rute, Ohren, Kopf, Hals, Becken und Brust (`gewichte_tier`), Augenscheiben (`augen`) und das Skelett für
  das Spiel (`skelett`).
- `tools/blender/katze.py` baut die Katze (`raubkatze` und ihre Teile, siehe oben) nach dem Muster von `wolf.py`.
- `tools/blender/wolf.py` baut den Wolf aus Gerüst, Muskeln und Fell (`Feld`). Mit `GERUEST=datei.json` schreibt es
  zusätzlich die Gerüstpunkte und Knochenlinien, etwa für eine Skizze. Seit 16.24 entstehen dabei auch `wolfauge`,
`wolfkiefer` und `wolfschatten`, und `wolf` trägt das Skelett als Zusatzdaten (`speichern(…, extra=…)`).
- `tools/blender/nach-js.py` schreibt alle Modelle kompakt (Base64) in den Datenblock von `js/blender-modelle.js`.

Aufruf:

```
python tools/blender/hirsch.py         # Python mit bpy und scikit-image
python tools/blender/mammut.py         # seit 16.29 ebenso mit scikit-image
python tools/blender/drache.py         # seit 16.30 ebenso, dazu scipy
python tools/blender/vierbeiner.py
python tools/blender/wolf.py           # braucht zusätzlich scikit-image
python tools/blender/katze.py          # katze, baer und keiler ebenso mit scikit-image
python tools/blender/baer.py
python tools/blender/keiler.py
python3 tools/blender/nach-js.py
```

Die Zwischenablage für das JSON ist `BLENDER_AUS`, sonst der temporäre Ordner. Der Lauf ist wiederholbar: Gleiche
Formen ergeben dieselben Daten.

## Im Spiel

`blenderGeo3(name, { fell, bauch, dunkel, hell })` (`js/blender-modelle.js`) baut daraus eine Geometrie:

- **Knochen:** Jede Ecke hat eigene Knochengewichte (`skinIndex`/`skinWeight`). `mergeParts` übernimmt sie, deshalb
  biegen sich Beine und Kopf weich mit.
- **Farben:** Die Eckenfarben entstehen je Tierart aus Masken. Ihre Namen stehen je Modell in `k`: Beim alten Keiler (bis
  16.26) waren es Bauch, Unterbein (`dunkel`) und AO, beim alten Hirsch (bis 16.27) zusätzlich der helle Spiegel am
  Hinterteil (`hell`), beim Mammut
  die Zottelfarbe (`zottel`: Buckel, Stirnkuppel, Rock, Unterbeine), bei den Vierbeinern Bauch, Socken (`dunkel`)
  und helle Backen (`hell`); beim Wolf gehören Brust und Kehle zum Bauch, der Backenbart zu den Backen. Jede Maske
  mischt zur Farbe gleichen Namens, AO dunkelt am Ende ab. So bekommen Dornenkeiler, Schattenkeiler und Glutkeiler
  denselben Körper in ihren Farben, ebenso Hirsch und Nachthirsch.
- **Ersetzte Grundformen:** Sie werfen weiter nur ihren Schatten (gleiches Schattenbild). Die kleinen Fellbüschel an
  den Flanken fallen weg, weil sie am glatten Körper wie Stacheln abstanden.
- **Vergleich:** `BLENDER3_AN = false` baut wieder das alte Modell.

Dreiecke je Tier (ganzes Modell mit allen Teilen, vorher → nachher):

| Tier | Seit | Voll | Vereinfacht (Ferne) |
|---|---|---|---|
| Wildschwein | 16.19 | 8294 → 6546 | 5342 → 4214 |
| Hirsch | 16.20 | 7488 → 6322 | 4698 → 4186 |
| Donnerbock | 16.20 | 7368 → 6202 | 5064 → 4552 |
| Nachthirsch | 16.20 | 7584 → 6418 | 4758 → 4246 |
| Mammut, Nachtmammut | 16.21 | 6942 → 5506 | 4708 → 4676 |
| Wolf | 16.22 | 10162 → 8516 | 6268 → 5122 |
| Fuchs | 16.22 | 10414 → 8768 | 6730 → 5584 |
| Hyäne | 16.22 | 11618 → 9972 | 6332 → 5186 |
| Luchs | 16.22 | 10484 → 8838 | 6252 → 5106 |
| Panther | 16.22 | 10746 → 9100 | 6402 → 5256 |
| Braunbär | 16.22 | 10334 → 8720 | 5954 → 4840 |
| Eisbär | 16.22 | 10394 → 8948 | 5840 → 4894 |
| Feuerdrache | 16.22 | 13778 → 12332 | 8490 → 7544 |
| Sturmgreif | 16.22 | 13542 → 11896 | 8388 → 7242 |
| Wolf | 16.23 | 8516 → 9316 | 5122 → 5922 |
| Fuchs | 16.23 | 8768 → 9568 | 5584 → 6384 |
| Hyäne | 16.23 | 9972 → 10772 | 5186 → 5986 |
| Hund | 16.23 | 8040 → 8840 | 4694 → 5494 |

Das Mammut-Netz hatte bis 16.28 3000 statt 2600 Dreiecke, weil der Zottelrock dazugehört; seit 16.29 sind es 5200
(Rock in zwei Reihen, Rüssel mit vier Gliedern). Der Katzen-Körper hat 2400, der Wolf
seit 16.23 3200: Muskeln und Fellbüschel brauchen 800 Dreiecke mehr. Gegenüber den Grundformen vor 16.22 bleibt er
trotzdem rund 850 Dreiecke leichter.

## Neues Tier

1. Das alte Modell lesen: Rig, Maße, welche Teile bleiben.
2. Ein Skript `tools/blender/<name>.py` nach dem Muster von `wolf.py`, `hirsch.py`, `mammut.py` oder, mit
   Flügeln, `drache.py` (Gerüst
   und Abstandsfeld, für klarere Anatomie) anlegen: Formen setzen, `netz`, `ao`, Gewichte zu den Knochen des Rigs,
   Masken.
3. `nach-js.py` ausführen.
4. Im Builder die ersetzten Teile auf `L` (in `beast3`: `AS`, nur Schatten) umstellen und den Blender-Körper mit `bone`, `top` und
   `noShadow: true` hinzufügen.
5. Im Spiel alt und neu nebeneinander vergleichen: Stand, Laufen, Angriff, nah und Spielkamera. Dann die Smoke-Tests
   laufen lassen.

## Großdrache (seit 16.77)

`tools/blender/grossdrache.py` baut den gemeinsamen Körper der zehn Großdrachen (siehe `docs/grossdrache.md`). Neu daran:
- Nur die linke Hälfte steht in der Datei, das Spiel spiegelt sie. Das spart die Hälfte des Downloads.
- `nach-js.py` kann Normalen mitschreiben (`nor`) und die Maße feiner teilen (`q`). `heile_normalen` rechnet Normalen
  der Länge 0 neu – im Spiel ergaben sie schwarze Dreiecke am Flügelgelenk.
- Aufruf: `BLENDER_AUS=<ordner> FEIN=0.0085 python tools/blender/grossdrache.py`, danach
  `BLENDER_AUS=<ordner> BLENDER_ERGAENZEN=1 python tools/blender/nach-js.py` (ergänzt nur die neuen Netze).
- Ändert sich nur das nahe Netz, reicht `grossdrache.json` allein im Ordner: dann bleiben `_fern` und `_schatten`, wie sie sind (so in 17.04).

## Hüne und Köpfe (seit 16.78)

- `tools/blender/huene.py`: der Leib aller zweibeinigen Bosse (Rumpf, Arm, Hände, Füße), linke Hälfte. Kanäle: `ao`,
  `falte` (Furchen zwischen den Muskeln), `grat` (Muskelbäuche). Aufruf:
  `BLENDER_AUS=<ordner> python tools/blender/huene.py`.
- `tools/blender/koepfe.py`: fünf Köpfe (`riese`, `affe`, `stier`, `frau`, `schaedel`) mit Kiefer als eigenem Knochen und
  offenem Mundspalt (`SPALT`). `WAS=frau` baut nur einen Kopf, `FEIN` stellt die Dichte ein.
- Danach wie oben `nach-js.py` mit `BLENDER_ERGAENZEN=1`.
- Wie das Spiel daraus Bosse macht, steht in `docs/boss-koerper.md`.
