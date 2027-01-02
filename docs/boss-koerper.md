# Körper, Köpfe und Kleidung der Bosse (seit 16.78 und 16.79)

Wunsch des Besitzers: Die Bosse sollen nicht „so quadratisch“ sein, sondern natürlicher und schöner – Körper, Flügel,
Gesichter. Vorher bestanden sie aus Kugeln, Zylindern und Kästen, die ineinander steckten. Mechanik, Größe, Angriffe und
Farben sind gleich geblieben.

## Aufbau

`js/bosse3d-koerper.js` (nach `js/bosse3d.js` geladen) baut aus den Netzen in `js/blender-modelle.js` einen Leib aus einem
Stück und zieht ihm Kleidung an. Vorsilbe `bko` (die Vorsilbe `bsk` gehört den Angriffen).

- **Leib (`bkoLeib3`)**: ein Hüne mit echten Muskeln (`huene`, `huene_arm`, Hände, Füße; je nah und fern). Die Netze
  werden an das Skelett des Bosses angepasst: Gelenke `J`/`P` wie bisher, Umfang über `rows` (Höhe, Mitte, Breite, vorn,
  hinten), `arm` und `leg`. `muskel` (0–1) blendet die Muskelzeichnung, `glatt` macht den Leib weich (Hemden, Kutten).
- **Farbe**: `ao`, `falte` und `grat` aus Blender werden in die Eckfarben gerechnet. Im flachen Spiellicht sieht man
  Muskeln nur so. `C.risse` malt leuchtende Risse in die Haut (Glutdämonen, Lavariesen, Runenriesen).
- **Haut** (`js/drei-haut.js`): Arten `haut`, `glutrisse`, dazu `fell`, `fels`, `leder` … Alles über Uniforms, es entsteht
  kein weiteres Grafikprogramm.
- **Köpfe (`bkoKopf3`)**: ein Gesicht aus einem Stück mit beweglichem Kiefer. Fünf Netze (`kopf_riese`, `kopf_schaedel`,
  `kopf_affe`, `kopf_stier`, `kopf_frau`), daraus zwölf Arten über Regler (`BKO_GESICHT`): Riese, Troll, Ork, Golem,
  Schlund, Mann, Schädel, Yeti, Stier, Dämon, Dämonin, Wasserspeier. `ort(x, y, z)` gibt Punkte auf der Haut für Bart,
  Brauen, Hauer, Augen.
- **Haar (`bkoStraehnen3`)**: einzelne gebogene Strähnen für Bart, Mähne, Fell, Tang und Flammen.
- **Stoff**: `bkoRock3` und was darauf aufbaut (Schurz, Bahnen, Schürze), `bkoUmhang3` legt Falten in jeden Umhang.
- **Rüstung**: `bkoPanzer3` (folgt dem Leib), `bkoSchulter3`, `bkoStulpe3`, `bkoStiefel3`, `bkoHelm3` (geschlossener Helm,
  `ritter` oder `topf`), `bkoTaschen3` (Platten an der Hüfte), `bkoZug3` (Riemen, Ketten, Hörner, Kanten).
- **Flügel (`bsWing3`, `js/bosse3d-modelle.js`)**: Arm mit Muskeln und Daumenkralle, vier gebogene Finger, dazwischen Haut
  mit eingebuchtetem Saum, Falten und Adern, durch die das Licht scheint.
- **Schultern (`bsHalb3`)**: ein halber Drehknochen je Seite, damit gehobene Arme nicht einknicken.

## Gewänder, Haare und Federn (`js/bosse3d-gewand.js`, Vorsilbe `bgw`, seit 16.79)

- **Stoff (`bgwStoff3`)**: jede Bahn ist eine Fläche `pt(u, v)` mit gerechneten Falten. Täler dunkler, Kämme heller, die
  Rückseite in eigener Farbe, der Saum gerade, gerissen (`fetzen`) oder in runden Zungen (`zungen`, für Geister). Darauf
  bauen Rock, Ärmel, Umhang, Kapuze, Gugel, Kragen, Gürtel und Mieder auf.
- **Haar**: `bgwHaar3` ist eine Bahn aus Strähnen, die am Hinterkopf anliegt und über den Rücken fällt, `bgwLocken3` sind
  Strähnen vor der Schulter. (`bkoMaehne3` wirkt lang wie Filzlocken, für Frauen nicht nehmen.)
- **Knochen**: `bgwBrustkorb3` und `bgwKnochenarm3` für die Liche.
- **Federn**: `bgwFeder3` baut eine einzelne Feder mit Kiel und Wölbung, `bgwGefieder3` deckt eine Fläche damit,
  `bgwFluegel3` einen Vogelflügel mit Schwungfedern, Deckfedern und Daumenfittich.

## Tier-Bosse (`js/bosse3d-tiere.js`, Vorsilbe `bqo`, seit 16.79)

Die dreizehn Vierbeiner tragen die Körper der Blender-Tiere (`wolf`, `raubkatze`, `alpenbock`, `waldbaer`, `eisbaer`,
`wollmammut`). `bqoMass3` legt sie auf das Skelett des Bosses, `bqoLeib3` gibt einen Griff `K` zurück, mit dem Fell
(`bqoFell3`), Panzer (`bqoSchale3`), Ketten, Kristalle, Tannen, Farn und Moos genau auf der Haut sitzen. Zerberos hat drei
bewegliche Köpfe, das Sturmhorn einen Rüssel mit Gliedern. Die Felltextur in `js/drei-haut.js` zeichnet Haarbüschel mit
Strichrichtung (vorher sah sie wie Schuppen aus).

## Nagas (`js/bosse3d-naga.js`, Vorsilbe `bna`, seit 16.79)

- Leib und Schwanz sind ein einziges Netz entlang von `BNA_WEG3`. Bauchschilder haben Stufen, der Rücken trägt Rauten oder
  weiche Flecken und einen Kamm. `bnaAuf3` gibt Punkte und Normalen auf dem Leib.
- Die Haube (`bnaHaube3`) hat vorn Rippen und hinten Schuppen und läuft unten in den Rücken aus.
- Die Helfer für Zweibeiner arbeiten mit den Knochennummern `BB3`. `bnaNr3` übersetzt sie in `BN3`.

## Stand

- 16.77: die neun Großdrachen und Aelvyr (`docs/grossdrache.md`).
- 16.78: Orks, Krieger, Riesen, Felsbosse, Dämonen, Ritter, Räuber, Yetis, Gildenboss.
- 16.79: Zauberinnen, Liche und Kantor, Harpyien, Nagas, Tier-Bosse, dazu schmalere Dämoninnen mit fallendem Haar.
- 16.80: derselbe Baukasten trägt jetzt auch gewöhnliche Monster (`docs/mobs-koerper.md`). Neue Optionen: `bauch` (runder
  Bauch), `kuppe` (Schulterkuppe bleibt unter dem Hals), `zu` bei `bkoZug3` (Hörner und Keulen geschlossen).
- 16.83: Spinnenkönigin, Glimra und Kragg (`js/mobs3d-spinnen.js`), Ulgor als Krake (`js/mobs3d-kraken.js`). Damit haben alle Bosse neue
  Körper.
- 16.84: Weltboss Riffkönig Morvath (`js/mobs3d-skorpione.js`), ein Riff-Skorpion mit Korallenkrone und Muschel mit leuchtender Perle.
- 16.85: Weltboss Aurun (`js/mobs3d-geister.js`), ein Waldgeist mit Hirschmaske, blühendem Geweih und Blättergewand.

## Behobene Fehler

- Umhänge drückten sich im Gehen in die Beine, statt nach hinten zu wehen (Vorzeichen), und standen bei gefallenen
  Bossen ab. Jetzt fliegt der Umhang im Sturz hoch und legt sich dann über den Körper.
- Leuchtende Kristalle wurden bei toten Bossen schwarz (Untergrenze 0,3).
- Rückenzacken der Riesen schwebten hinter dem Rücken, die Träger der Schmiedeschürze endeten in der Luft.
- Schwarze Linien im Gesicht der Frauen (Umrisshülle in feinen Zügen): Frauenköpfe, Zähne, Kronen und dünne Zacken nehmen
  `mat: 'face'`.
- Schwarze Dreiecke an zusammengezogenen Stoffringen: Ecken ohne Normale bekommen eine Ersatz-Normale.
- Lange Waffen standen bei gefallenen Bossen senkrecht aus der Hand. Jetzt legt `bsWaffeLiegt3` sie auf den Boden.

## Regeln beim Weiterbauen

- Teile ohne Hautstruktur (Metall, Schmuck) brauchen `haut: 0`.
- Gleicher Schlüssel in `geo3`/`bsSheet3` heißt gleiche Form: Schlüssel immer mit der Kennung des Bosses beginnen.
- Gürtel und Bänder nie frei Hand setzen: Punkte auf dem Leib liefern `bsTorsoAt3`, `bkoStoffRing3`, `bkoRuecken3`.
- Figuren sind an Hüfte und Brust immer bedeckt.
- Dreiecke je Boss: nah 17.000–47.000 (Ursus 64.000), fern 7.000–18.000 (am Handy trägt ein Boss in normaler Entfernung
  das ferne Netz). Beide Netze brauchen gleich viele Knochen und dieselben Netzarten, sonst gibt es kein fernes Netz.
  Achtung: Jedes Teil mit `eye: 1` bekommt einen eigenen Knochen, muss also auch im fernen Netz stehen.
  Bewegung je Bild 0,02–0,04 ms, Aufbau in Häppchen von etwa 3 ms.
