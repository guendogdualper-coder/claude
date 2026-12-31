# Prompt: Überarbeitung aller Spielerfiguren (3D)

**Größer, klarer, nichts mehr ineinander verbacken.**

Stand 16.00 (5.12.2026). Die Prüfbilder des Ist-Zustands liegen in [`docs/figuren-ueberarbeitung/`](figuren-ueberarbeitung/).
Dieses Dokument ist als Auftrag für einen KI-Programmierassistenten geschrieben, der in diesem Repository arbeitet.
Es kann so, wie es ist, als Prompt übergeben werden. Ab der nächsten Zeile ist alles Teil des Prompts.

---

## 0. Deine Rolle und der Auftrag

Du bist Technical Artist und Grafikprogrammierer für **Seelenstein**, ein MMORPG im Browser mit eigenem Toon-Stil.
Alle Figuren werden im Code aus einfachen Formen gebaut (Three.js, keine Modelldateien).

Dein Auftrag: Überarbeite **alle Spielerfiguren** so, dass
1. **die Figuren auf dem Bildschirm größer wirken** und Rüstung, Waffen und Gesicht mehr Fläche bekommen,
2. **die Kopfform nicht mehr wie eine Kugel wirkt** (Kopf und Helme mit Kanten und Profil),
3. **die Einzelheiten der Rüstungen lesbar sind** (wenige große Formen, klare Akzente, genug Kontrast),
4. **kein Teil mehr in einem anderen steckt** (keine Überschneidungen, kein Flackern, keine zackigen Umrisslinien),
5. **jede Klasse auf jeder Ausrüstungsstufe und aus jeder Richtung** sofort erkennbar und sauber aussieht.

Das gilt für alle fünf Klassen (Krieger, Ninja, Schamane, Nekromant, Magier), für Mann und Frau, für alle zehn
Ausrüstungsstufen (0 bis 9) und für jede Blickrichtung. Arbeite gründlich und in Phasen (Abschnitt 6). Zeige nach jeder
Phase Vorher- und Nachher-Bilder, bevor du weitermachst.

## 1. Pflichtlektüre vor dem ersten Schritt

- `docs/grafik-prompts.md`: die Grafik-Bibel. Abschnitt 1 (Stil), 3 (Spielerfigur), 4 (Ausrüstung je Platz und Stufe),
  7 (Leistungsregeln). Die Regeln gelten weiter, außer dieses Dokument ändert sie ausdrücklich.
- `docs/charakter-design-v2.md`: Charakter-Design 2.0 mit Proportionstabelle und Klassen-Silhouetten.
- `docs/aussehen-14-53.md`, `docs/ausruestung-14-59.md`: spätere Anpassungen (Körpergröße, Schulterstücke).
- Code:
  - `js/drei-figuren.js`: `humanoid3` (Körper, Kopf, Gesicht), `pauldron3` und `PAULDRON_BIG` / `PAULDRON_BIG_CLS`,
    die Spielerwerte um Zeile 1767 (`c.figScale = 1.14 * lookSize(ap)`, `c.headR`, `c.legLen`, `c.armLen`, `c.oval`),
    `figOutline()` (Umrisshülle, Stärke 0,022), LOD und Pool.
  - `js/drei-ausruestung.js`: `gearShoulders3`, Stiefel, Gürtel, Umhang, Rüstung, Kopfbedeckung, Schild und Waffen je
    Stufe. Paletten `GLOW3`, `PLATIN3`, `ROSEGOLD3`, `ROSEGLOW3`, `PRISM3`, `VOID3`.
  - `js/figuren.js`: `TIER_METAL`, `TIER_ACCENT` (Zeile 538 f.), `DEFAULT_LOOKS`, 2D-Figuren.
  - `js/drei-kern.js`: Kameras. `CAM3` (nah 0,86, normal 1, weit 1,2), `ZOOM3` (0,6 bis 2,4, im Schulterblick 4,2),
    `SHOULDER3` (pitch 0,5, dist 9,5, fov 45), `CAM3_HIGH`.
  - `js/klassensets.js`, `js/garderobe.js`, `js/koerperaura.js`, `js/haustiere.js` (hängen an Figur und Maßen).

## 2. Befunde im Ist-Zustand (16.00)

Aufgenommen in den Himmelsterrassen bei Tag, Schulterkamera Zoom 0,6, Stufe 80 mit Ausrüstung der Stufe 9 (+9),
dazu die Stufen 1, 3, 5 und 7 zum Vergleich.

| Nr. | Befund | Wo im Code | Bild |
|---|---|---|---|
| B1 | **Schulterpanzer sehen von der Seite aus wie ein zweiter Kopf.** Sie sind halbe Kugeln (`cap3`), fast so groß wie der Kopf, und sitzen direkt unter ihm. Von der Seite ergibt das einen zweiten Kreis unter dem Kopf. Betrifft alle Klassen und alle Stufen. Der Leitsatz „Schultern sind die größten Formen“ (Charakter-Design 2.0, Leitsatz 4) hat das verstärkt. | `pauldron3` (drei-figuren.js), `gearShoulders3` (drei-ausruestung.js), `PAULDRON_BIG = 1.7` | `vorher-alle-seite.jpg`, `vorher-krieger-seite-nah.jpg` |
| B2 | **Stufe 9 ist blass und für alle Klassen gleich.** Platin `#e0dcec` / `#bcb8d0` und Roségold `#e2957c` / `#a8606a` auf fast weißer Grundfarbe. Auf hellem Boden verschwinden die Kanten, alle fünf Klassen sehen gleich aus. Genau diese Stufe tragen alle Spieler auf Stufe 80, also im wichtigsten Teil des Spiels. Die Stufen 3, 5 und 7 sind kräftig und gut lesbar. | `TIER_METAL[9]`, `TIER_ACCENT[9]`, `PLATIN3`, `ROSEGOLD3` | `vorher-alle-vorne.jpg`, `vorher-stufen-1-3-5-7-9.jpg` |
| B3 | **Kleinteile sind zu klein und zu viele.** Achtstrahlige Sterne (`nova3`), drei Prismensteine je Schulter, Nieten, Schnallen-Figürchen und Edelsteine sind auf der Spielkamera nur wenige Pixel groß. Sie wirken als Rauschen und machen die Figur unruhig. | `gearShoulders3` Fall 9, Gürtel, Rüstung Stufe 9 | `vorher-ninja-nah.jpg` |
| B4 | **Waffen hängen vor dem Körper.** Die Ninja hält beide Dolche im Rückhandgriff senkrecht vor den Oberschenkeln. Die Parierstangen liegen über den Beinen, und die dunklen Fäuste mit dem Dolchknauf wirken wie Fläschchen an der Hüfte. Der Schamanen-Fächer verdeckt Brust und Rüstung. | Waffenhaltung in Ruhe und beim Laufen (drei-figuren.js, drei-ausruestung.js Waffen) | `vorher-ninja-nah.jpg`, `vorher-alle-vorne.jpg` |
| B5 | **Umrisslinien zacken und flackern.** Die Umrisshülle (`figOutline`, 0,022) liegt auch um Teile, die eng übereinander liegen (Rock über Beinschienen, Gurte über Brustplatte, Gürtel über Rock). Wo die Hüllen sich schneiden, entstehen schwarze Zacken und flackernde Kanten an Hüfte und Beinen. | `figOutline`, Lagenabstände der Rüstungsteile | `vorher-ninja-nah.jpg` |
| B6 | **Der Kopf wirkt rund.** Der Kopf ist seit 15.01 kleiner und oval, aber die meisten Helme sind glatte Kugelkappen (Ninja-Helm, Krieger-Krone, Nekromanten-Kapuze). Von oben und von der Seite bleibt ein Kreis. Bei Maske (Ninja) sieht man vom Gesicht nur einen schmalen Streifen. | Kopfbedeckung in drei-ausruestung.js, `HEAD3`, `c.oval` | alle Bilder |
| B7 | **Die Figur ist auf dem Bildschirm klein.** `figScale` 1,14. Auf der normalen Kamera bleiben für Brustplatte, Gürtel und Stiefel nur wenige Pixel. Die Kamera schaut schräg von oben, und der Kopf verdeckt einen Teil des Körpers. | `c.figScale`, `CAM3`, `SHOULDER3` | `vorher-alle-vorne.jpg` |
| B8 | **Von hinten sehen alle Klassen gleich aus.** Der Umhang der Stufe 9 ist bei allen Klassen derselbe rosa Umhang mit Stern. Er deckt den ganzen Rücken ab, und die Klassen-Silhouette ist weg. Im Schulterblick ist die Rückansicht die häufigste Ansicht. | Umhang in drei-ausruestung.js | `vorher-alle-hinten.jpg` |

## 3. Zielbild

**Stilisierter Held, eigener Seelenstein-Toon-Stil.** Nicht Chibi, nicht realistisch. Leicht übertriebene,
erwachsene Proportionen, kräftige Silhouetten, satte Farben, dunkle Umrisslinie nur dort, wo sie Formen trennt.
Baue nichts nach, was wie ein bestehendes Spiel aussieht. Alles bleibt eigene Gestaltung.

Leitsätze (ersetzen Leitsatz 4 aus Charakter-Design 2.0):
1. **Silhouette vor Detail.** Klasse, Geschlecht, Helm, Schultern und Waffe sind in einer halben Sekunde erkennbar,
   aus jeder der vier Richtungen und auf beiden Kameras (fest und Schulterblick).
2. **Kopf ist Kopf, Schulter ist Schulter.** Kein Teil darf in der Silhouette mit dem Kopf verwechselt werden.
   Schulterpanzer sind breit und flach, nie rund und nie auf Kopfhöhe.
3. **Wenige große Formen, wenige klare Akzente.** Jedes Teil hat eine Hauptform, höchstens zwei Nebenformen und
   höchstens drei Akzente (Stein, Nietenreihe, Ornament). Was auf der Spielkamera kleiner als etwa 6 Pixel wäre,
   wird größer oder fällt weg.
4. **Lagen sind sichtbar und berühren sich nicht.** Unterkleid, Rüstung, Gurte und Umhang liegen mit festem Abstand
   übereinander. Keine Fläche schneidet eine andere, in keiner Haltung.
5. **Die Klasse bleibt auf jeder Stufe erkennbar.** Die Stufe bringt Material, Merkmal und Leuchten. Die
   Grundfarbe der Klasse und ihre Silhouette bleiben.

## 4. Konkrete Vorgaben

### 4.1 Größe und Proportionen

Startwerte für die Spielerfigur. Probiere sie in den genannten Spannen aus und wähle mit Prüfbildern.

| Wert | jetzt | Ziel | Spanne zum Ausprobieren |
|---|---|---|---|
| `figScale` (Grundwert vor `lookSize`) | 1,14 | 1,30 | 1,24 bis 1,38 |
| `headR` Mann / Frau | 0,225 / 0,228 | 0,205 / 0,21 | ±0,01 |
| `legLen` | 0,51 | 0,55 | 0,52 bis 0,58 |
| `armLen` | 0,39 | 0,42 | 0,40 bis 0,44 |
| Rumpf (Hals bis Hüfte) | heute | +6 % | +4 bis +10 % |
| Schulterbreite Mann / Frau | heute | +6 % / +3 % | damit Schulterpanzer außen Platz haben |
| Kopfhöhen gesamt (Vorderansicht, mit Helm) | etwa 3,2 | etwa 3,8 bis 4 | |

- Kollisionsradius, Trefferflächen und Laufgeschwindigkeit **nicht** ändern. Die Größe ist nur Darstellung.
- Alles, was sich an `model.scale` oder an der Figurhöhe ausrichtet, muss mitwachsen und stimmen:
  Namensschild, Lebensbalken, Auswahlring, Schatten (`blob`), Aura (`koerperaura.js`), Haustier-Abstand
  (`haustiere.js`, `HST.hinten`, `HST.seite`), Reittier und Sitzhöhe, Drache und Sattel, Emotes, Effekte an Hand und
  Waffe, Porträt im Charakterfenster, 3D-Vorschau bei der Figurenerstellung, Wiki-Porträts (`tools/wiki-portrait.js`).
- Menschenförmige Bewohner (NPCs) und KI-Begleiter nutzen dieselbe Menschenform. Gleiche sie so an, dass Spieler
  neben ihnen nicht wie Riesen oder Zwerge wirken. Prüfe Türen, Brücken, Stände und Bänke in einer Stadt.
- Die Kamera: Prüfe, ob `CAM3.normal` und `SHOULDER3.dist` nach der Vergrößerung noch genug Umgebung zeigen. Passe
  sie nur an, wenn die Figur sonst den Bildschirm füllt. Der Spieler soll die Figur größer sehen, nicht die Welt
  kleiner.

### 4.2 Kopf und Gesicht

- **Keine Kugel.** Schädel als leicht eckiges Oval: flachere Seiten, Stirnfläche, Wangenknochen, Kinn.
  Männer kantiger (Kiefer, Brauenbogen), Frauen weicher (schmaleres Kinn, höhere Wangen). Die Grundideen aus
  Charakter-Design 2.0, Abschnitt 4, bleiben.
- **Profil:** Von der Seite sind Nase, Kinn und Hinterkopf als Form erkennbar, nicht ein Kreis.
- **Gesicht bekommt mehr Fläche,** weil der Rest der Figur größer wird. Augen und Brauen bleiben lesbar.
  Bei der Ninja-Maske bleibt mindestens der Streifen mit Augen und Brauen frei.
- Gesichtsteile weiter ohne Umrisslinie (`humanoid3`: Gesichtsteile ohne Umriss).

### 4.3 Helme und Kopfbedeckungen

- Kein Helm ist eine glatte Halbkugel. Jeder Helm hat mindestens eine Kante, die die Kugel bricht: Krempe,
  Stirnschild, Wangenklappen, Kamm, Visier, Nackenschutz, Kapuzenspitze oder Ohren. Die Kante liegt so, dass sie
  von vorne **und** von der Seite die Silhouette verändert.
- Stufenmerkmale sitzen am Rand oder als Kamm und ragen höchstens 0,6 × `headR` über den Kopf hinaus
  (Ausnahme: Magierhut, der ist Klassen-Silhouette).
- Haare unter Kapuze oder Helm (Zopf der Frauen) bleiben sichtbar und laufen nicht durch Schulterpanzer oder Umhang.

### 4.4 Schulterpanzer neu (wichtigster Punkt, Befund B1)

- **Form:** zwei bis drei gebogene, flache Platten (Lamellen) übereinander, die über den Oberarm nach außen und unten
  fallen. Keine Halbkugel, kein Kreis von der Seite.
- **Seitenansicht:** Breite zu Höhe mindestens 1,6 : 1. Die Oberkante liegt **unter der Kinnhöhe.** Zwischen
  Panzer und Kopf bleibt in jeder Ansicht eine Lücke von mindestens 0,5 × `headR`.
- **Größe:** Die äußere Begrenzung jedes Panzers ist höchstens 0,8 × `headR` hoch (Krieger 0,95 × `headR`).
  Die Breite darf größer sein. Groß wirken Schultern über die Breite, nicht über eine runde Kuppel.
- **Neigung:** 35° bis 55° nach außen geneigt. Folgt dem Oberarm beim Laufen und Angreifen und schneidet weder Kopf
  noch Hals noch Brustplatte.
- **Stufenmerkmale** (Hörner, Zacken, Flügel, Sterne, Splitter, Kristalle) sitzen an der Außenkante und zeigen nach
  außen oder hinten, nie nach oben neben das Gesicht. Schwebende Teile (Kristall Stufe 4) schweben außen neben dem
  Panzer, nicht über ihm.
- **Klassen:** Krieger breit und schwer (drei Lamellen), Ninja schmal und leicht (eine Lederkappe mit Riemen),
  Schamane Stoff und Holz mit Perlen, Nekromant Knochenplatte, Magier Stoffschulter mit Kante. Je Klasse eine
  eigene Grundform. Die Stufe ändert Material und Merkmal.

### 4.5 Rüstung, Gürtel, Umhang, Stiefel

- **Rüstung:** Brustplatte und Rock als zwei klar getrennte Formen mit sichtbarer Kante. Gurte und Riemen liegen
  mit Abstand darauf und sind breit genug, um gesehen zu werden.
- **Gürtel:** eine Schnalle als einzige große Form. Keine Figürchen auf der Schnalle, keine Fläschchen an der Hüfte,
  die wie angeklebt wirken. Taschen höchstens hinten oder seitlich, flach am Körper.
- **Umhang (Befund B8):** pro Klasse eine eigene Umhangform (Krieger schwerer Mantel, Ninja kurzer Schal mit zwei
  Bändern, Schamane Fellkragen mit Tuch, Nekromant zerfetztes Tuch, Magier langer Mantel). Die Stufe bringt Farbe,
  Saum und Motiv. Der Umhang lässt von hinten Schultern, Kopfform und Waffe sichtbar.
- **Stiefel:** gerade Schaftkante, klar abgesetzte Sohle, keine Kleinteile unter 6 Pixel.

### 4.6 Waffen und Haltung (Befund B4)

- In Ruhe, beim Laufen und beim Reiten liegt keine Waffe quer vor Beinen, Brust oder Gesicht.
- **Ninja-Dolche:** Rückhandgriff an der Außenseite der Oberschenkel, Klinge zeigt nach hinten unten und außen.
  Die Parierstange liegt neben dem Bein, nicht davor. Die Faust bleibt als Hand lesbar.
- **Bogen-Ninja:** Bogen auf dem Rücken oder seitlich gesenkt, Köcher flach auf dem Rücken.
- **Schamanen-Fächer:** seitlich neben dem Körper oder halb geschlossen gesenkt, verdeckt die Brust nicht.
- **Stäbe und Zepter:** senkrecht neben dem Körper, Kristall über Schulterhöhe und neben dem Kopf, nicht davor.
- **Schwert und Schild (Krieger):** Schwert gesenkt neben dem Bein, Schild am Arm, ohne den Körper zu schneiden.
- Prüfe Angriff, Fähigkeiten, Ausweichen und Emotes: Waffen dürfen sich bewegen, aber nicht durch Kopf und Rumpf gehen.

### 4.7 Stufe 9 und die Paletten (Befund B2)

- Stufe 9 (Ewig: Sternenfeuer) bekommt eine **dunkle Grundfläche** (z. B. tiefes Nachtblau oder dunkles Pflaume)
  mit **Platin** an Kanten und **Roségold** als Akzent. Das Leuchten (Prismensteine, Sterne) bleibt, aber weniger
  und größer.
- **Mindestkontrast:** Nebeneinanderliegende große Flächen unterscheiden sich in der Helligkeit (L* in CIELAB)
  um mindestens 20, Rüstung und Boden (Gras der Himmelsterrassen, Pflaster der Städte, Arenasand) um mindestens 25.
  Schreibe dafür eine kleine Prüffunktion und lass sie über alle Stufen und Klassen laufen.
- **Klassenfarbe bleibt:** Jede Klasse behält auf jeder Stufe einen erkennbaren Grundton (aus der Grafik-Bibel und
  Charakter-Design 2.0, Magier zum Beispiel Indigo und Silber). Die Stufe färbt Metall, Akzente und Leuchten.
- Prüfe auch Stufe 8 (Abgrund, sehr dunkel): Dort ist das Gegenteil möglich (zu dunkel im Dungeon). Gleiches
  Kontrastmaß.

### 4.8 Umrisslinien und Überschneidungen (Befund B5)

- Die Umrisshülle bekommen nur: Körper, Kopf, Haare, große Rüstungsplatten, Umhang, Waffenklinge und Schild.
  Kleinteile (kleiner als etwa 0,05 Einheiten), Gurte, Nähte, Schmucksteine und Teile, die näher als 0,012 Einheiten
  auf einer anderen Fläche liegen, bekommen **keine** Umrisshülle.
- **Lagenabstand:** Jede Lage liegt mindestens 0,006 bis 0,01 Einheiten über der darunter (an der Figurengröße
  ausgerichtet). Wo Flächen trotzdem nah sind: Tiefenversatz (`polygonOffset`) statt Flackern.
- **Automatische Prüfung:** Schreibe eine Prüfung, die für jede Klasse, jedes Geschlecht und jede Stufe die
  Begrenzungsboxen oder grobe Hüllen der Teile in Ruhe, im Lauf (vier Zeitpunkte) und im Angriff (drei Zeitpunkte)
  gegeneinander testet: Kopf gegen Schulterpanzer, Schulterpanzer gegen Brust, Waffe gegen Beine und Rumpf, Umhang
  gegen Beine. Sie meldet jede Überschneidung mit Klasse, Stufe, Teil und Haltung.

### 4.9 Leistung

- Weiter höchstens etwa 24.000 Dreiecke je Spielerfigur und etwa 7.000 im Schattenmodell (Grafik-Bibel, Abschnitt 7).
  Weniger Kleinteile helfen dabei. Miss vorher und nachher, je Klasse und Stufe.
- Jede Figurenart wird weiter nur einmal gebaut und geteilt. Pool und LOD bleiben.
- Handys (Grafik „Mittel“ und „Hoch“) dürfen nicht langsamer werden. Nutze `tools/leistung-test.js` oder einen
  gleichwertigen Lauf.

### 4.10 Was gleich bleibt

- Spielwerte, Gegenstände, ihre IDs und Boni, das Speicherformat, Klassen und Wege, das Netzprotokoll.
- Gewählte Aussehen-Werte der Spieler (`look`: Geschlecht, Frisur, Haarfarbe, Haut, Augen, Bart, Größe `gr`,
  Helm verstecken). Bestehende Figuren müssen nach dem Update sofort richtig aussehen, ohne neue Auswahl.
- Garderobe, Klassensets, Haustiere und Emotes funktionieren weiter und passen zur neuen Form.
- Die 2D-Ansicht (`js/figuren.js`) bleibt, wie sie ist, außer ein Wert wird geteilt und muss nachgezogen werden.

## 5. Prüfwerkzeug (zuerst bauen)

Baue `tools/figuren-pruefbilder.js` (Playwright, liegt vorinstalliert vor):

- Eigener kleiner HTTP-Server auf das Repository. `sw.js` liefert 404 (kein Service Worker), äußere Netzziele
  sind gesperrt.
- Optionen vor dem Laden in `localStorage['seelenstein.optionen']`: `view: '3d'`, `graphics: 'hoch'`,
  `names: false`, `numbers: false`, `camera: 'schulter'` oder `'normal'`.
- Figur bauen: `newCharacter(name, klasse, weg, look)` mit `look = {...DEFAULT_LOOKS[klasse], sex}`, `level = 80`,
  Ausrüstung je Platz mit `makeItem(platz, stufe, 9, klasse)`, dann `startGame(save, 0)`.
- Ort: Himmelsterrassen (`WORLD_MAPS`, id 19), Stadt plus 30/30 Kacheln, Tag (`dayNight.force = 0`).
  Monster in der Nähe wegsetzen.
- Ansichten über `game.player.facing`: vorne (0, 1), schräg (0,7, 0,7), Seite (1, 0), hinten (0, −1).
  Kamera: Schulterblick mit `v3SetZoom(0.6)` (nah) und feste Kamera mit `v3SetZoom(1)` (so spielen die meisten).
- Ausgabe: Einzelbilder und Kontaktbögen je Ansicht (Klassen × Geschlecht), je Stufe (0 bis 9) und je Kamera.
  Dazu je Bild Dreieckszahl und das Ergebnis der Überschneidungsprüfung (4.8).
- Ein Lauf mit `--stufen 9 --klassen ninja` usw., damit einzelne Teile schnell geprüft werden können.

## 6. Ablauf in Phasen

Nach jeder Phase: Prüfbilder vorher und nachher als Kontaktbogen, kurze Liste der Änderungen, Dreieckszahlen.
**Warte nach Phase 2 auf die Freigabe** des Auftraggebers, bevor du alle Stufen umbaust.

1. **Prüfwerkzeug und Vorher-Bilder** (Abschnitt 5). Alle Klassen, beide Geschlechter, alle Stufen, vier Ansichten,
   beide Kameras.
2. **Größe, Proportionen, Kopf** (4.1, 4.2). Zuerst ohne Rüstungsänderung, nur Körper und Kopf. Drei Varianten
   von `figScale` nebeneinander zeigen (z. B. 1,24, 1,30, 1,36), dazu Figur neben Bewohnern und Türen.
3. **Schulterpanzer** (4.4) für alle Klassen und Stufen.
4. **Helme** (4.3), **Rüstung, Gürtel, Umhang, Stiefel** (4.5) je Klasse.
5. **Waffenhaltung** (4.6) in Ruhe, Lauf, Angriff, Fähigkeiten, Reiten, Emotes.
6. **Paletten** (4.7), vor allem Stufe 9 und Stufe 8, mit Kontrastprüfung.
7. **Umrisse und Überschneidungen** (4.8), bis die automatische Prüfung null Treffer meldet.
8. **Alles, was an der Figur hängt** (4.1, letzte Punkte): Namensschild, Aura, Haustier, Reittier, Drache,
   Porträts, Vorschau, Garderobe, Klassensets, Bewohner und Begleiter.
9. **Leistung** (4.9) messen, auf Handy-Einstellungen prüfen.
10. **Freigabe-Bilder:** großer Vergleich vorher und nachher (alle Klassen, Stufe 1, 5 und 9, vier Ansichten).

## 7. Abnahme (alles muss erfüllt sein)

- [ ] Kein Schulterpanzer wird in irgendeiner Ansicht als zweiter Kopf gelesen. Seitenansicht: Breite zu Höhe
      mindestens 1,6 : 1, Oberkante unter dem Kinn, Lücke zum Kopf mindestens 0,5 × `headR`.
- [ ] Kein Helm ist eine glatte Halbkugel. Jede Kopfform hat von vorne und von der Seite ein Profil.
- [ ] Die Figur ist auf der festen Kamera bei Zoom 1 sichtbar größer (Zielwert `figScale` etwa 1,3), ohne dass
      die Welt kleiner wirkt. Spieler stehen neben Bewohnern und Türen stimmig.
- [ ] Automatische Überschneidungsprüfung: null Treffer für 5 Klassen × 2 Geschlechter × 10 Stufen × Ruhe, Lauf
      und Angriff.
- [ ] Keine zackigen oder flackernden Umrisslinien in den Nahaufnahmen (Zoom 0,6, alle Ansichten).
- [ ] Keine Waffe liegt in Ruhe oder im Lauf quer vor Beinen, Brust oder Gesicht.
- [ ] Stufe 9: Kontrastprüfung bestanden, jede Klasse an der Grundfarbe erkennbar, auch von hinten.
- [ ] Jedes Teil: höchstens drei Akzente, keine Details unter etwa 6 Pixel auf der Spielkamera.
- [ ] Höchstens etwa 24.000 Dreiecke je Spielerfigur, Schattenmodell etwa 7.000, kein Einbruch der Bildrate auf
      „Mittel“ und „Hoch“.
- [ ] Bestehende Spielstände sehen ohne neue Auswahl richtig aus. Garderobe, Klassensets, Haustiere, Reittiere,
      Drache, Emotes, Porträts und Vorschau funktionieren.
- [ ] Keine Fehler in der Browser-Konsole beim Laden und in einer Minute Spiel mit jeder Klasse.

## 8. Veröffentlichung im Repository

Arbeite auf dem Entwicklungszweig des Projekts und halte dich an das übliche Vorgehen für eine Spielversion:
`GAME_VERSION` in `js/spiel.js` und `VERSION` in `sw.js` erhöhen, einen Eintrag in der Änderungsliste in
`index.html` und im `README.md` ergänzen, `node tools/komplett-liste.js` ausführen, `node --check` für alle
geänderten Dateien, die Prüfbilder und die Überschneidungsprüfung laufen lassen, dann committen und pushen und danach
das Wiki neu bauen. Ergänze die Grafik-Bibel (`docs/grafik-prompts.md`, Abschnitt 3 und 4) und
`docs/charakter-design-v2.md` um die neuen Regeln. Lege die Vorher- und Nachher-Kontaktbögen in
`docs/figuren-ueberarbeitung/` ab.

## 9. Konzeptbild-Prompts (englisch, optional)

Nur als Referenz für den Stil, falls vorher Konzeptbilder gewünscht sind. Kein Bild davon kommt ins Spiel.

**Grundprompt (voranstellen):**
```
Original stylized 3D toon fantasy MMORPG hero, clean cel shading with a dark outline only around major shapes, adult heroic proportions about four heads tall, slightly angular oval head with defined jaw and cheekbones (not a sphere), large readable armor shapes with few strong accents, layered plates with visible gaps, saturated colors, high contrast between armor parts, neutral grey background, front, three-quarter, side and back view on one sheet, no text, no logo, not resembling any existing game
```

**Schulterpanzer-Studie:**
```
Turnaround sheet of shoulder armor for a stylized 3D toon fantasy hero: wide flat layered pauldrons made of two or three curved plates that fall outward over the upper arm, tilted 45 degrees, top edge below chin height, clear gap between pauldron and head, side view silhouette at least 1.6 times wider than tall, tier ornaments on the outer edge pointing outward and backward, five class variants (heavy plate warrior, light leather ninja, cloth and wood shaman with beads, bone necromancer, cloth mage with trim), no spheres, no domes
```

**Stufe 9 (Ewig) je Klasse:**
```
Five original fantasy heroes in matching top-tier armor called "Eternal Starfire": deep midnight-blue base, platinum edges, rose-gold accents, a few large glowing prism gems and one eight-pointed star per piece, each class keeps its own base color and silhouette (warrior heavy plate, ninja light wraps and short scarf, shaman robe with fur collar, necromancer tattered robe with bone plates, mage long coat and tall pointed hat), front and back view, readable at small size, neutral grey background, no text
```

**Negativ-Prompt (falls unterstützt):**
```
chibi, spherical head, dome helmet, round shoulder pads, second head silhouette, cluttered tiny ornaments, weapons crossing the legs, clipping, z-fighting, washed-out white armor, identical capes, photorealistic, text, watermark, logo
```

## 10. Umsetzung: Stand 16.01 (Teil 1)

Umgesetzt sind die Befunde B1, B2, B7 und B8. Alles gilt für Spielerfiguren (eigene Figur, Mitspieler und das Bild im Charakterfenster);
Monster und NPCs behalten ihre Form.

| Befund | Änderung | Wo im Code |
|---|---|---|
| B7 | Figur größer: `figScale` 1,14 → 1,28. Kopf kleiner (`headR` 0,225/0,228 → 0,208/0,212), Beine 0,51 → 0,55, Arme 0,39 → 0,42. Reittier, Drache und Namensschild wachsen über `model.scale` mit. | `playerConfig3` (drei-figuren.js) |
| B2 | Stufe 9 dunkel in der Klassenfarbe (Krieger weinrot, Ninja nachtblau, Schamane petrol, Nekromant schwarzgrün, Magier indigo). Platin `TIER_METAL[9]` bleibt die helle Kante. | `ARMOR_LOOK`, `GEAR_LOOK` Index 9 (figuren.js, gilt auch für 2D) |
| B8 | Umhang schmaler (`rxTop` 0,86 × Schulterbreite, `rxHem` nach Umhanglänge), oben flacher gewölbt. Auf Stufe 9 Grundfarbe je Klasse und ein Klassenzeichen auf dem Rücken: Flamme, Mond, Sonne, Schädel, Stern. Stern, Sternbild und Strahlenkragen entfallen bei Spielern. | `capeSpec3`, `capeAt3`, `capeEmblem3`, `gearCape3` (drei-ausruestung.js), `CAPE9_CLS3` (drei-figuren.js) |
| B1 | Schulterpanzer als 2–3 flache, gebogene Platten (`lamGeo3`) mit Kante, Grat und Nieten statt Halbkugel. Stufe 1, 7 und 9 mit eigenem Schmuck. Krieger-Stacheln zeigen nach außen statt neben das Gesicht. | `pauldron3` mit `o.fit` (drei-figuren.js), `gearShoulders3` mit `g.oval` (drei-ausruestung.js) |

Geprüft:

- Bilder aller Klassen: Männer und Frauen auf Stufe 9, Männer auf Stufe 5, von vorne, von der Seite und von hinten.
- Reiten auf dem Pferd: Der Reiter sitzt im Sattel, nichts schneidet sich.
- Leistung: Dreiecke je Spielerfigur 1–7 % weniger als 16.00 (z. B. Ninja 68 568 → 65 984, Nekromant 61 064 → 56 572), Zahl der Teile gleich.
- Rauchtest 3D normal, 3D Schulterkamera und 2D: keine Seitenfehler.

Noch offen (nächste Teile):

- Kopfform und Helme mit Kanten (B6).
- Waffenhaltung, u. a. der Fächer des Schamanen vor der Brust und die Dolche vor den Beinen (B4).
- Umrisslinien (B5) und Kleinteile (B3).
- Ninja im Kapuzen-Gewand: Die Skizze liegt zur Freigabe vor. Er kommt erst nach Freigabe ins Spiel.
- Schädel-Schulterstück des Nekromanten.

![Alle Klassen, Männer, Ausrüstung Stufe 9, von vorne, von der Seite und von hinten (16.01)](figuren-ueberarbeitung/nachher-16-01-maenner-stufe9.jpg)

![Alle Klassen, Frauen, Ausrüstung Stufe 9, von vorne und von hinten (16.01)](figuren-ueberarbeitung/nachher-16-01-frauen-stufe9.jpg)

![Alle Klassen, Männer, Ausrüstung Stufe 5, von vorne, von der Seite und von hinten (16.01)](figuren-ueberarbeitung/nachher-16-01-maenner-stufe5.jpg)

## 11. Umsetzung: Stand 16.02 (Teil 2)

Umgesetzt sind die Waffenhaltung im Stand für Schwert und Dolche (Teil von B4) und der Ninja nach der freigegebenen Skizze
(Kapuze und Gewand als Idee, eigene Gestaltung).

| Thema | Änderung | Wo im Code |
|---|---|---|
| B4 Schwert | Im Stand kampfbereit: Klinge schräg nach vorn oben, Unterarm angewinkelt. Vorher hing das Schwert locker am Bein. | `REST_DIR3.sword`/`sword2`, `REST_ARM3.sword`, `LIFE_EL3` in `life3` (drei-figuren.js) |
| B4 Dolche | Rückhandgriff: Die Klingen zeigen nach hinten und etwas nach außen. Die Hand behält ihre Richtung, wenn sich der Ellbogen beugt (`keep` = 1); vorher kippte die Beugung die Klingen senkrecht vor die Oberschenkel. | `REST_DIR3.dagger`, `keep` in `life3` (drei-figuren.js) |
| Ninja Kapuze | Kapuze mit Grat und flacher Stirnspitze (kein Schnabel), Kapuzentuch bis auf die Schultern mit Zipfel im Rücken, Maske je Stufe, Kante über der Stirn ab Helmstufe 3, Stirnzeichen ab Helmstufe 5 (Mond, auf Stufe 8 Leerenauge). Oni-, Fuchs- und Vipermaske entfallen. | `ninjaHelm3`, `ninjaDrapeGeo3`, `flatCone3` (drei-ausruestung.js) |
| Ninja Gewand | Vorn offenes Gewand aus zwei Hälften an den Beinknochen. Der Saum liegt mit jeder Stufe tiefer (`NINJA_HEM3`), Kanten ab Stufe 3 in der Farbe der Stufe (`NINJA_TRIM3`). Die Gürtellaschen entfallen darunter. | `ninjaCoat3` (drei-ausruestung.js), `c.coat3` (drei-figuren.js) |
| Ninja Schultern | Kurzer Schulterumhang mit Spitzen statt des langen Umhangs, auf Stufe 9 mit Mond. Lederpolster und ab Stufe 5 eine Platte nur auf der linken Schulter. Keine Schalbänder im Rücken, dort hängt der Kapuzenzipfel. | `ninjaCapelet3`, `capeletAt3`, Kante `npts`, `ninjaPlate3` (drei-ausruestung.js), `c.padSide`, `c.padLift`, `c.scarfTails` (drei-figuren.js) |
| Ninja Stufe 9 | Nachtblau mit Türkis statt Rosa: Schal, Kragen, Knoten und Bänder; das Leder ist dunkel. Nova, Sternbild und Roségold entfallen. | `ARMOR_LOOK.ninja.scarf[9]` (figuren.js), `ARMOR3.ninja[9]`, `armorLook3` (drei-ausruestung.js) |
| Haar unter der Kapuze | `covered = 'hood'`: nur Pony und Wangensträhnen. Zopf, Pferdeschwanz und Hinterkopf-Haar stachen hinten durch Kapuze und Tuch und entfallen; Ohrringe ebenso. Ohne Kapuze (Aussehen „Helm aus“) bleibt die gewählte Frisur. | `playerConfig3` (drei-figuren.js) |

Geprüft:

- Bilder: Ninja (Mann) auf den Stufen 1, 15, 30, 60 und 80 von vorne und von hinten, Ninja (Frau) auf Stufe 80 von vorne, von der Seite und von hinten, Krieger auf Stufe 80 von vorne, von der Seite und schräg.
- Reiten auf Pferd und Drache: Das Gewand folgt den Beinen und liegt an der Flanke, nichts steht ab.
- Leistung: Dreiecke des Ninja auf Stufe 80 (+9) beim Mann 65 984 → 56 332, bei der Frau 67 736 → 56 356, etwa 15 % weniger. Zahl der Teile gleich, andere Klassen unverändert.
- Rauchtest 3D normal, 3D Schulterkamera und 2D: 17 von 17 Monstern besiegt, keine Seitenfehler.

Noch offen (nächste Teile):

- Kopfform und Helme mit Kanten (B6).
- Fächer des Schamanen vor der Brust (B4).
- Umrisslinien (B5) und Kleinteile (B3).
- Schädel-Schulterstück des Nekromanten.

![Ninja (Mann) auf den Stufen 1, 15, 30, 60 und 80, oben von vorne, unten von hinten (16.02)](figuren-ueberarbeitung/nachher-16-02-ninja-stufen.jpg)

![Krieger auf Stufe 80 mit dem Schwert in Kampfhaltung, Ninja (Frau) auf Stufe 80 mit den Dolchen im Rückhandgriff (16.02)](figuren-ueberarbeitung/nachher-16-02-schwert-dolche.jpg)

## 12. Umsetzung: Stand 16.03 (Teil 3)

Umgesetzt sind das Schulterstück des Nekromanten (B1), der Kapuzenzipfel des Nekromanten (B6), der Fächer des Schamanen (B4)
und Kleinteile ohne Umriss (B3, B5). Monster und NPCs bleiben unverändert.

| Befund | Änderung | Wo im Code |
|---|---|---|
| B1 Nekromant | Knochenplatte aus zwei Lamellen wie bei den anderen Klassen, Farbe aus dem Schulterteil mit Knochenton. Außen darauf ein kleiner Schädel mit Blick zur Seite (Augen leuchten in der Farbe der Schulter) und zwei Knochendornen nach außen. Vorher saß ein Schädel so groß wie der halbe Kopf oben auf der Schulter, die Dornen zeigten nach oben; von der Seite wirkte das wie ein zweiter Kopf. Ohne Schulterteil bleibt nur der kleine Schädel. | `humanoid3` (padStyle `bone`, `c.bonePads`), `boneSkull3` (drei-figuren.js), `gearShoulders3` ohne Versatz (drei-ausruestung.js) |
| B6 Nekromant | Kapuzenzipfel fällt hinten auf den Rücken, auf allen Stufen. Er hängt am Brustknochen wie beim Ninja und bricht von der Seite die runde Kapuze. | `nekroHelm3`, `flatCone3` (drei-ausruestung.js) |
| B4 Schamane | Fächer in Ruhe gesenkt neben dem Bein: von vorn sieht man ihn schmal von der Kante, schräg von vorn verdeckt er Brust und Rüstung nicht mehr. | `REST_DIR3.fan`, `REST_ARM3.fan` (drei-figuren.js) |
| B3, B5 | Teile, die in keiner Richtung größer als 0,05 Einheiten sind (Nieten, Steine, Knöpfe, Schädelaugen, kleine Dornen), bekommen keine schwarze Umrisshülle mehr. Sie laufen wie das Gesicht im Netz `face` mit demselben Licht. | `smallNoOutline3`, `SMALL3_MAX` im Adder von `humanoid3` (drei-figuren.js) |

Geprüft:

- Bilder: Nekromant auf Stufe 80 von vorne, von der Seite und von hinten, Nekromantin auf Stufe 22 von der Seite und von hinten, Schamane und Schamanin auf Stufe 80 von vorne, von der Seite und schräg, alle Klassen auf Stufe 80 von vorne und schräg (Umrisse).
- Der Fächer wurde in fünf Haltungen verglichen (Haltung zur Laufzeit gesetzt, gleiche Figur). Gewählt ist die Haltung, die von vorn und schräg weder Brust noch Gesicht verdeckt.
- Dreiecke je Spielerfigur auf Stufe 80 (+9), alle Netze zusammen: Krieger 141 334 → 129 190, Schamane 67 010 → 60 998, Magier 66 442 → 61 246, Ninja 56 332 → 54 076, Nekromant 56 572 → 57 700. Weniger, weil die Umrisshülle die Kleinteile nicht mehr zeichnet. Kein Teil fehlt: Das Netz `lit` wird um genau so viel kleiner, wie das Netz `face` wächst.
- Rauchtest 3D normal, 3D Schulterkamera und 2D: 17 von 17 Monstern besiegt, keine Seitenfehler.

Noch offen (nächste Teile):

- Kopfform als leicht eckiges Oval mit Profil (B6, Kopf).
- Umrisse überlappender Lagen (B5): Lagenabstand, Tiefenversatz und die automatische Überschneidungsprüfung.
- Gurte und Nähte ohne Umriss (B5), Kleinteile zusammenfassen (B3).

![Nekromant mit Knochenplatte und Kapuzenzipfel, Schamane mit gesenktem Fächer (16.03)](figuren-ueberarbeitung/nachher-16-03-nekromant-schamane.jpg)

![Kleinteile ohne Umriss: Krieger und Nekromant, jeweils vorher (16.02) und nachher (16.03)](figuren-ueberarbeitung/nachher-16-03-umrisse.jpg)

## 13. Umsetzung: Stand 16.04 (Teil 4)

Umgesetzt sind die Umrisse überlappender Lagen (B5), die Umhänge je Klasse (B8) und die Kopfform (B6). Der Tiefenversatz des
Umrisses gilt für alle Figuren mit Umriss, also auch für Monster und NPCs; sonst bleiben Monster und NPCs unverändert.

| Befund | Änderung | Wo im Code |
|---|---|---|
| B5 Umrisse | Die schwarze Umrisshülle liegt in der Tiefe 0,02 Einheiten hinter der Fläche (nur die Tiefe, die Lage im Bild bleibt). Wo Lagen eng aufeinanderliegen (Brustzeichen, Gürtel, Schnallen, Riemen), stach die Hülle der unteren Lage durch die obere und zeichnete zackige, flimmernde Linien; jetzt verdeckt die obere Lage sie. Am Rand der Figur und zwischen Arm und Körper bleibt der Umriss. Verglichen wurden 0, 0,02 und 0,04: 0,02 nimmt die Flecken weg, 0,04 bringt kaum mehr. | `outlineMat(width, skinning, bias)` (drei-kern.js), `FIG_OUTLINE_BIAS3` (drei-figuren.js) |
| B8 Umhänge | Die Klasse bestimmt den Schnitt, die Stufe weiter Farbe, Saum und Zeichen. Krieger: schwerer Mantel, gerade fallend mit wenigen tiefen Falten, dickerem Stoff, Wulstkragen, schwerer Saumkordel und einer kurzen Schulterlage mit eigener Kordel, auf der die Schließen sitzen. Schamane: Fellkragen aus Büscheln über Nacken und Schultern (Naturfell mit einem Hauch der Stufenfarbe, auf Stufe 60 Hermelin), darunter ein schmaleres, kürzeres Tuch. Nekromant: zerfetztes Tuch mit langen, ungleichen Fetzen und Rissen am Saum, unten dunkler. Magier: langer Mantel, der fast bis zum Boden fällt und sich unten weit ausstellt. Ninja: Schulterumhang (seit 16.02). Von hinten bleiben Schultern, Kopf und Waffe frei. | `CAPE_CUT3`, `capeSpec3`, `capeAt3`, `capeRag3`, `furCollar3`, `gearCape3` (drei-ausruestung.js) |
| B6 Kopf | Der Kopf der Spielfiguren ist ein Stück aus waagrechten Schnitten statt einer Kugel mit Kiefer- und Kinnkugel: leicht eckiges Oval mit flacheren Seiten, flacher Stirn, Wangenknochen und Kinn. Männer kantiger (breiter Kiefer mit Winkel, eckiges Kinn, Brauenwulst), Frauen weicher (schmales Kinn, höhere und vollere Wangen). Im Profil zeichnen sich Nase, Kinn und Hinterkopf ab. Die Nähte, an denen sich die Kugeln schnitten (dunkle Linien über Wange und Kinn), sind weg. Die Maße entsprechen dem alten Schädel: Helme, Kapuzen, Hüte, Haare, Bärte und die Ninja-Maske passen weiter, unter der Maske bleibt das Untergesicht darunter. Augen, Mund und Ohren sitzen wie vorher auf der Fläche, die Wangenröte liegt jetzt auf den Wangenknochen statt davor. | `HEAD_ROWS3`, `HEAD_CHEEK3`, `headPoint3`, `ovalHeadGeo3`, `humanoid3`, `face3` (drei-figuren.js) |

Geprüft:

- Bilder: Umrisse mit Tiefenversatz 0, 0,02 und 0,04 an Krieger, Nekromant, Ninja und Schamane auf Stufe 80 von vorne, von der Seite und schräg.
- Alle Klassen, Mann und Frau, auf Stufe 15 und 80 von vorne, von der Seite und von hinten: Umhänge, Köpfe unter Helm, Kapuze, Hut, Stirnband und Maske, mit Bart. Kein Kopf sticht durch eine Kopfbedeckung.
- Kopf ohne Helm und Bart ganz nah von vorne, von der Seite und schräg, alt gegen neu. Die Stellen für Augen, Brauen, Nase, Mund, Wangen und Ohren wurden vorher am Modell nachgemessen (Fläche gegen die Lage in `face3`).
- Dreiecke je Spielerfigur auf Stufe 80 (+9), alle Netze zusammen: Krieger 129 190 → 134 610 (Frau 72 598 → 77 262), Schamane 60 998 → 65 826 (65 362), Nekromant 57 700 → 60 060 (60 044), Ninja 54 076 → 53 780 (53 956), Magier 61 246 → 61 030 (61 110). Mehr beim Krieger durch die Schulterlage, beim Schamanen durch den Fellkragen; beim Nekromanten sind die Kordelstücke am zerfetzten Saum länger und bekommen dadurch wieder einen Umriss. Der Kopf allein hat etwa so viele Dreiecke wie vorher die drei Kugeln.
- Rauchtest 3D normal, 3D Schulterkamera und 2D: 17 von 17 Monstern besiegt, keine Seitenfehler.

Noch offen (nächste Teile):

- Gurte und Nähte ohne Umriss (B5), Kleinteile zusammenfassen (B3), Dreiecke Richtung 24 000 je Figur.
- Prüfwerkzeug mit automatischer Überschneidungs- und Kontrastprüfung.
- Haltungen von Stab, Zepter und Bogen; Gürtel und Stiefel; Angriffe, Gesten, Garderobe und Porträt prüfen.

![Kopf ohne Helm, Mann und Frau, von vorne und schräg: vorher (16.03) und nachher (16.04)](figuren-ueberarbeitung/nachher-16-04-koepfe.jpg)

![Umhänge von hinten, oben Stufe 80 (Mann), unten Stufe 15 (Frau): Krieger, Schamane, Nekromant, Magier, jeweils vorher und nachher. Farben und Muster der Ausrüstung werden je Bild zufällig gewählt.](figuren-ueberarbeitung/nachher-16-04-umhaenge.jpg)

![Umrisse an Brustzeichen und Gürtel: Krieger und Schamane, vorher (ohne Tiefenversatz) und nachher](figuren-ueberarbeitung/nachher-16-04-umrisse.jpg)

## 14. Umsetzung: Stand 16.05 (Teil 5)

Umgesetzt sind das Prüfwerkzeug (Abschnitt 5 und die automatische Prüfung aus 4.8), die Haltungen in Ruhe und beim
Gehen (4.6), Gürtel und Stiefel (4.5) sowie Gurte und Nähte ohne Umriss (4.8). Monster und NPCs bleiben unverändert.

### Prüfwerkzeug `tools/figuren-pruefbilder.js`

Das Werkzeug startet einen eigenen Server auf das Repository (ohne Service Worker, ohne äußere Netzziele) und baut jede
Figur wie im Spiel: `newCharacter`, Stufe 80, Ausrüstung je Platz mit `makeItem` (Schwert und Axt mit Schild, Bogen mit
Köcher, feste Farbvariante), `startGame`, Himmelsterrassen, Tag. Namen, Oberfläche, Haustier und Monster sind
ausgeblendet.

```
node tools/figuren-pruefbilder.js                                              # alles: Klassen, Mann und Frau, Stufen 0–9, vier Ansichten, beide Kameras
node tools/figuren-pruefbilder.js --klassen ninja --stufen 9                   # ein Teil schnell ansehen
node tools/figuren-pruefbilder.js --waffen alle --stufen 9 --nur-pruefung      # nur Dreiecke und Überschneidungen, jede Waffe
node tools/figuren-pruefbilder.js --klassen krieger --geschlecht w --stufen 9 --haltungen   # Bild jeder geprüften Haltung
node tools/figuren-pruefbilder.js --root ../alter-stand --stufen 9             # anderer Stand des Spiels (vorher/nachher)
```

Weitere Schalter: `--ansichten vorne,schraeg,seite,hinten`, `--kamera schulter|normal|beide`, `--plus 9`,
`--tiefe 0.012`, `--groesse 1280x720`, `--dpr 2`, `--aus <ordner>` (Standard: Temp-Ordner), `--streng` (Rückgabe 1 bei
Überschneidungen, für Prüfläufe).

Ausgabe: Einzelbilder je Kamera, Stufe und Ansicht, Kontaktbögen (Zeilen Geschlecht, Spalten Klasse und Waffe) mit
Dreieckszahl und Treffern je Bild, mit `--haltungen` ein Bogen je Figur mit jeder geprüften Haltung, dazu `bericht.txt`
und `bericht.json`.

- **Dreiecke:** je Netz (lit, face, glow und aura zusammen als „sichtbar“, dazu das Schattenmodell), je Teilgruppe
  (Kopf, Rumpf, Arme, Beine, Umhang, Schulter, Waffe, Schild) und die zwölf größten Bauteile nach bauender Funktion.
- **Überschneidungen:** Das Werkzeug baut die Figur ein zweites Mal und merkt sich zu jedem Teil die Funktion, die es
  gebaut hat (etwa `gearBoots3>nova3` oder `weapon3`). Jedes Teil wird wie auf der Grafikkarte mit seinen
  Knochengewichten in die Haltung gebracht. Geprüft werden 13 Haltungen: Ruhe an sechs Zeitpunkten (Atmen, Wiegen und
  Gewichtswechsel aus `life3`), Laufen an vier Zeitpunkten des Schritts und der erste Schlag bei 25, 50 und 80 %.
  Paare: Kopf gegen Schulterpanzer, Schulterpanzer gegen Rumpf, Waffe gegen Beine, Rumpf und Kopf, Schild gegen Rumpf
  und Beine, Umhang gegen Beine. Ein Treffer zählt, wenn Ecken oder Flächenmitten eines Teils mehr als 0,012 tief in
  einem geschlossenen Teil des anderen liegen. Gemeldet werden Klasse, Geschlecht, Waffe, Stufe, beide Teile
  (Funktion, Knochen, Geometrie), die größte Tiefe, die Zahl der Punkte und je Haltung der tiefste Punkt.
- **Grenzen:** Ziel einer Überschneidung sind nur geschlossene Teile ab 0,03 Größe (offene Flächen wie das Umhangtuch
  nicht). Reiten, Fähigkeiten, Ausweichen und Gesten prüft das Werkzeug noch nicht.

### Haltungen in Ruhe und beim Gehen (4.6)

| Waffe | Änderung | Wo im Code |
|---|---|---|
| Stab, Zepter, Sense | Beim Gehen aufrecht neben dem Körper wie im Stand und nur leicht mitschwingend. Vorher schwang der Arm sie quer vor Robe und Beine, der Schaft ging durch Saum und Oberschenkel. | `WALK_CARRY3`, `life3` |
| Bogen | Der Arm hält den Bogen im Stand und beim Gehen weiter vom Körper; er steckte im Gewand des Ninja. | `BOW_CARRY3`, `bowCarry3` |
| Fächer | Weiter vom Körper und nach außen statt nach hinten geneigt, Griff kürzer. Von vorn sieht man jetzt seine Fläche neben dem Bein statt der Kante (16.03). Mit der alten Neigung lagen Rippen und Blatt hinten in der Robe, Griffknauf und Gelenk in Schärpe und Hüfte; um die eigene Achse gedreht (Kante nach vorn) ging er vorn in die Robe. | `REST_DIR3`, `REST_ARM3`, `weapon3` |
| Schwert, Dolche, Äxte, Zweihänder | Beim Gehen schwingt der Waffenarm weniger und bleibt wie im Stand etwas vom Körper weg. Griff, Parierstange und Dolchklingen gingen bei jedem Schritt durch Hüfte, Rock und Oberschenkel. | `syncPlayer3` |
| Zweihänder | Beim Gehen in einer Hand und um die Klinge gedreht: Die Parierstange liegt vor und hinter der Hüfte statt quer in Rock und Hüfte. Im Stand mit beiden Händen etwas weiter vor dem Körper (Frauen mehr); Parierstange und Griff lagen im Gürtel. | `REST_TWO3.walkTw`, `restHand3`, `syncPlayer3` |
| Glocke | Beim Gehen vor und neben dem Körper statt mit dem Arm in die Robe. | `syncPlayer3` |
| Schild | Der Schildarm bleibt im Stand und beim Gehen etwas ab. Beim Gewichtswechsel schob sich die Hüfte in den Schildrand. | `syncPlayer3` |
| Frauen | Wegen breiterer Hüfte, Rock und Robe je Waffe mehr Abstand (Äxte mehr als Klingen), Sense mit gegengedrehter Hand, Stab und Bogen etwas weiter außen. Die Griffwicklung der Äxte liegt enger am Schaft. | `REST_FEM3`, `syncPlayer3`, `life3`, `bowCarry3`, `weapon3` |

### Gürtel, Stiefel und Umrisse (4.5, 4.8)

| Teil | Änderung | Wo im Code |
|---|---|---|
| Gürtel | Je Stufe eine Schnalle als einzige große Form: Rahmen im Metall der Stufe, Einlage und höchstens ein Stein (Stufe 0 Stoffknoten, Stufe 4 Kristallring). Drachenkopf, Schädel, Kettenbögen, Federn, Bänder, Splitter, Plättchen und Prismen entfallen. | `gearBelt3` |
| Gürtelband und Schärpe | Bei Spielfiguren flacher: gleiche Innenkante, die Außenkante liegt näher am Körper. Keine Tasche mehr vorn an der Hüfte. Die Schnalle folgt dem Band. | `humanoid3` (`beltFront`, `beltZ`) |
| Stiefel | Eine große Form je Stufe (Wickel, Stulpe, Kappe, Schuppe, Leuchtband, Dorn, Flügel, Schiene), die leuchtende Sohle der Stufen 5, 8 und 9 bleibt. Schnürung, Krallenzehen, Edelstein, Seitendorn, Tentakelsporn, Stern am Knie und Strahlen am Knöchel entfallen. | `gearBoots3` |
| Schwert und Zweihänder Stufe 8 | Die zwei eingerollten Tentakel an der Parierstange entfallen, die hellen Enden reichen nicht mehr über die Stange hinaus. Beide gingen beim Gehen in den Rock. | `weapon3` |
| Schulter Stufe 0 | Der Riemen um den Oberarm entfällt bei Spielfiguren; am geneigten Panzer lag er schräg und schnitt an der Achsel in Brust und Kragen. | `gearShoulders3` |
| Umrisse | Ohne eigene Umrisshülle (wie Gesicht und Kleinteile, gleiches Licht, Farbe weiter gedämpft): Linien, Ringe und Bögen auf dem Körper (Nähte, Schnürung, Bänder), Gurte, Gürtelband, Schärpe, Schnallen und Stoffwickel. | `noOutline` in `smallNoOutline3`, `bodyLine3`, `bodyRing3`, `arcAt3` |

### Geprüft

Prüflauf über 66 Figuren (fünf Klassen, Mann und Frau, jede Waffe, Stufen 0, 8 und 9), jede in 13 Haltungen, einmal
mit dem Stand 16.04 (`--root`) und einmal mit 16.05:

```
node tools/figuren-pruefbilder.js --waffen alle --stufen 0,8,9 --nur-pruefung
node tools/figuren-pruefbilder.js --root <stand-16.04> --waffen alle --stufen 0,8,9 --nur-pruefung
```

| | 16.04 | 16.05 |
|---|---|---|
| Überschneidungen in Ruhe und beim Gehen | 636 bei 61 von 66 Figuren, bis 0,177 tief | 0 |
| Überschneidungen insgesamt | 812 | 261, alle in Schlag-Posen |
| Dreiecke sichtbar, Mittel auf Stufe 9 | 34.387 | 32.355 |
| Dreiecke sichtbar, Mittel auf Stufe 8 | 34.755 | 33.739 |
| Dreiecke sichtbar, Mittel auf Stufe 0 | 26.715 | 26.509 |

Dreiecke auf Stufe 9 je Figur, vorher → nachher (sichtbar: `lit`, `face`, `glow` und `aura`, ohne Umrisshülle und
Schatten):

| Klasse | Waffe | Mann | Frau |
|---|---|---|---|
| Krieger | Schwert | 39.876 → 37.824 | 40.632 → 38.580 |
| Krieger | Axt | 40.740 → 38.688 | 41.496 → 39.444 |
| Krieger | Zweihänder | 38.724 → 36.672 | 39.480 → 37.428 |
| Krieger | Streitaxt | 39.952 → 37.900 | 40.708 → 38.656 |
| Ninja | Dolche | 25.870 → 23.818 | 26.158 → 24.106 |
| Ninja | Bogen | 28.044 → 25.992 | 28.332 → 26.280 |
| Schamane | Fächer | 34.228 → 32.284 | 34.512 → 32.568 |
| Schamane | Glocke | 33.632 → 31.688 | 33.916 → 31.972 |
| Nekromant | Stab | 29.296 → 27.244 | 29.412 → 27.360 |
| Nekromant | Sense | 31.614 → 29.562 | 31.730 → 29.678 |
| Magier | Zepter | 33.840 → 31.788 | 34.324 → 32.272 |

Das Schattenmodell hat je Figur 200 bis 500 Dreiecke weniger (Stufe 9 jetzt 4.068 bis 7.776).

- Bilder: Gürtel und Stiefel von Krieger, Schamanin und Ninja-Frau auf Stufe 3 und 9 vorher und nachher; jede geprüfte
  Haltung der Kriegerin mit Schwert auf Stufe 9 vorher und nachher; Haltungsbögen von Fächer (Stufe 0, 8, 9) und
  Zweihänder (Stufe 9); Fächer auf Stufe 0, 3, 8 und 9 von vorn und schräg mit alter Neigung und um die eigene Achse
  gedreht (beide mit Überschneidungen, siehe Tabelle der Haltungen).
- Rauchtest 3D normal, 3D Schulterkamera und 2D: 17 von 17 Monstern besiegt, keine Seitenfehler.

![Gürtel und Stiefel von vorne in der Schulterkamera: Krieger, Schamanin und Ninja-Frau auf Stufe 3 und 9, jeweils vorher (16.04) und nachher (16.05)](figuren-ueberarbeitung/nachher-16-05-guertel-stiefel.jpg)

![Kriegerin mit Schwert auf Stufe 9 in jeder geprüften Haltung (Ruhe, vier Zeitpunkte des Schritts, drei Zeitpunkte des ersten Schlags): oben vorher (16.04), unten nachher (16.05)](figuren-ueberarbeitung/nachher-16-05-haltungen.jpg)

### Noch offen

- Schlag-Posen: 261 Überschneidungen, fast alle Waffe gegen Rumpf, Rock oder Beine beim zweiten und dritten Zeitpunkt
  des Schlags (Klinge, Griff und Parierstange ziehen durch Hüfte und Rock). Dafür braucht jede Waffe eine eigene
  Schlagbahn (4.6), Abstände allein reichen nicht.
- Fähigkeiten, Ausweichen, Gesten und Reiten prüft das Werkzeug noch nicht, Garderobe und Porträt nicht gesondert.
- Dreiecke (4.9): Nur der Ninja mit Dolchen liegt auf Stufe 9 bei etwa 24.000 (Mann 23.818, Frau 24.106), die anderen
  Figuren haben 26.000 bis 39.500, auf Stufe 8 bis 44.400. Größte Posten auf Stufe 9: Körper 8.500 bis 15.100,
  Umhang bis 8.100, Schulterpanzer (`pauldron3`) 2.900 bis 4.800. Das Schattenmodell der Krieger liegt mit 7.100 bis
  7.800 über 7.000.
- Kontrastprüfung (4.7) im Werkzeug.
- Kleinteile auf Rüstung und Schulterpanzern zusammenfassen (B3); in diesem Teil nur Gürtel und Stiefel.
- Leistungslauf (`tools/leistung-test.js`) mit Handy-Grafik; in diesem Teil haben die Figuren nur Dreiecke verloren.

## 15. Umsetzung: Stand 17.00 (Köpfe, Helme, Hüte, Frisuren, Bewohner, 2D-Farben)

Bei der Fehlerprüfung wurden alle fünf Klassen auf allen zehn Stufen (Mann und Frau), alle elf Frisuren, die zehn
Klassen-Sets und die 27 Bewohner aus der Nähe angesehen. Die meisten Fehler kamen daher, dass Teile noch auf den runden
Kopf von vor 16.37 gerechnet waren. Merksätze für neue Teile:

**Auf dem Kopf**

- Die Kopfform kommt aus `HEAD_ROWS3` und ist nicht rund (an der Schläfe breiter als vorn). Nichts auf einem Kreis
  anordnen: `schaedelPt3` legt einen Punkt auf den Schädel samt Haar, `kopfreif3`/`kopfreifMass3` sind Reife und Kronen,
  `stirnband3` das Stirnband der Bewohner. `node`-Messung der Radien: bei y 0,2 vorn 0,92, Schläfe 1,05, Seite 0,78.
- Strähnen, Pony, Kämme und Koteletten baut `haarGeo3` aus Wegen auf dem Schädel (`PONY3`, `haarlage3`, `KAMM3`,
  `KOTELETTEN3`), Zöpfe `haarschwanz3`, „Stachelig“ `stacheln3` in vier Reihen. Vorher steckten sie im Schädel.
- Unter jeder Bedeckung wird der Kopf über dem Haaransatz 3,5 % kleiner, die Haarschale folgt der Form der Bedeckung
  (`HAAR_UNTER3`: `hat` Magierhut, `krempe` Hut der Bewohner, `cloth` Tuch, `blech` Helm). Sonst blitzt Haut oder Haar
  durch. Verschiedene Formen brauchen verschiedene `geo3`-Schlüssel.
- `c.covered` sagt, was zu sehen ist: `voll` Kriegerhelm (keine Brauen, keine Stirnsträhnen), `zu` geschlossenes Visier
  (Stufe 4 und 8, `visier3`: Netz mit Sehschlitz und Atemlöchern), `hood` Kapuze (`c.saum` = Höhe des Saums), `hat`,
  `krempe`, `cloth`, `blech`, `band` (Reif), sonst `false`.

**Umriss und Nähte**

- Der Umriss ist eine Hülle entlang der Normalen. Laufen an einer Spitze oder Naht zwei Normalen auseinander, franst er
  aus. Deshalb nach jedem `computeVertexNormals()` an Drehkörpern und Röhren `nahtZu3(g, um, rohr)` aufrufen
  (`lathe3`, `horn3`, `tube3`, `tubeProfile3`, `hatConeGeo3`, `taperTube3`, Wahrzeichen und Bosse tun das).
- Flache Scheiben (Krempen) mit `scheibe3`, Bänder mit `hutband3`, `kuppelreif3` oder `bandNormal3` bauen: Ihre Normalen
  zeigen waagrecht nach außen, sonst wächst die Hülle als dunkler Strich neben dem Band hervor.
- Dünne Auflagen und kleine Kristalle ohne Umriss: bei Spielern `noOutline: true`, sonst `mat: 'face'`.
- Kleinteile, die auf Stoff liegen sollen (Schürze, Gürtelzettel, Leuchtpunkte am Umhang), auf die Fläche setzen
  (`onRobe3`, `onBody3`, `capeAt3` mit negativem Abstand), nicht auf eine feste Tiefe.

**Bewohner**

- Mit Hut, Helm oder Tuch haben sie darunter wieder Haare, Schürzen sind gebogene Tücher (`schuerze3`), Schmied und
  Veredler tragen einen Schmiedehammer, die Auktionsleitung einen Auktionshammer (`weapon3`: `hammer`, `schlegel`).
  `club` ist die Keule der Oger und bleibt den Monstern.

**2D-Figur**

- Die Figur wertete die Farbe je Teil (`gearHue`: Set, Färbung, Prägung, Garderobe, Farbvariante) nie aus, nur die
  Symbole und 3D taten das. Jetzt gibt `playerLook(p).hue` die Farben mit, `characterSprite` setzt sie für die Dauer des
  Zeichnens in `FIG_HUE`, und `figCol(teil, farbe, metall)` färbt um (a Rüstung, h Helm, b Schuhe, g Gürtel, s Schultern,
  u Umhang). `figHueKey` gehört in jeden Schlüssel, unter dem ein gefärbtes Bild gemerkt wird.
- Gemerkt werden höchstens `FIG_LOOKS_MAX` = 40 Aussehen (das älteste fällt heraus); vorher wuchs der Vorrat mit jedem
  Ausrüstungswechsel und jedem Mitspieler weiter.

**Dreiecke:** Stufe 9 jetzt 25.456 (Ninja) bis 37.839 (Kriegerin), Stufe 8 27.424 bis 40.694; das sind je Figur zwischen
2.100 weniger (Krieger) und 200 mehr (Nekromant) als mit 16.99. Die Überschneidungen sind dieselben geblieben. Das
Werkzeug gibt dem Ninja jetzt auf jeder Stufe zwei Dolche; vorher hatte er in einem Lauf über mehrere Stufen nur auf der
ersten zwei.

## 16. Umsetzung: Stand 17.05 (weiche Übergänge)

- `poseSoft3` (`js/drei-figuren.js`) läuft als letzter Schritt in `syncPlayer3`, für die eigene Figur, Mitspieler, Begleiter
  und Doppelgänger. Sie merkt sich je Figur die zuletzt gezeigte Haltung (Drehung und Ort jedes Knochens).
- **Ende eines Angriffs**: 0,28 s (`SOFT_END3`) von der letzten Haltung in die Ruhe oder den Gang. Vorher sprang die Figur von
  einem Bild aufs andere um, zum Beispiel drehte sich die Schamanin nach ihrem Zauber mit einem Ruck um ein Viertel.
- **Anfang eines Angriffs** (auch der nächste Schlag einer Kombo): 0,06 s (`SOFT_START3`), damit Bild und Treffer
  zusammenbleiben.
- Als neuer Angriff zählt eine andere Art, ein anderer Zähler (`swingSeq`) oder eine Schwungzeit, die um mehr als 0,12 s
  hochspringt. Gehaltene Zauber, die `p.swing` nur nachfüllen, lösen deshalb nichts aus.
- War die Figur länger als 0,25 s nicht zu sehen, wird nicht gemischt.
- Außen vor bleiben Teile, die sich von selbst drehen (`model.spin`), und die Bogensehne (`model.bowStr`).
- Gemessen über alle Klassen, Waffen und Schwünge (319 Kombinationen, 60 Bilder je Sekunde): größter Sprung je Bild am Ende
  eines Angriffs vorher bis 143°, bei 208 Kombinationen über 25°; jetzt höchstens 15°.
