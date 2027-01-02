# 2D-Pixel: Sicht, Sterbeanimation, Drache (seit 15.67)

Dieses Blatt sammelt, was die 2D-Ansicht im Pixel-Stil seit 15.67 anders macht. Grundlagen des Pixel-Stils
(kleine Pixel-Fläche, harte Kanten, Namen in voller Auflösung) stehen oben in `js/pixel2d.js`.

## Nur noch die herausgezoomte, schräge Sicht

- Im Pixel-Stil steht der Zoom fest auf dem kleinsten Wert (`ZOOM2D.min` = 0,7). Damit ist die schräge
  „Diorama“-Sicht (`pixelRenderTilt`) immer an: Boden perspektivisch, Figuren, Bäume und Häuser aufrecht.
- `zoom2dMul()` liefert im Pixel-Stil immer `ZOOM2D.min`, `zoom2dSet()` ändert dort nichts (Mausrad und zwei
  Finger bleiben ohne Wirkung). Der gespeicherte Zoom (`seelenstein-zoom2d`) gilt nur noch für den feinen 2D-Stil.
- Kosten: im Test (Handy-Bildgröße, doppelte Pixeldichte, Grafik „Mittel“) etwa 4–5 ms je Bild statt 2–3,5 ms in der
  flachen Sicht.

## Monster aus den 3D-Körpern (seit 16.91, `js/mobs2d.js`)

Bis 16.90 waren die Monster in 2D eigene kleine Zeichnungen (`MONSTER_ART`, figuren.js) mit vier Laufbildern: Beim Angriff
rutschten sie ein Stück nach vorn, im Tod kippten sie steif um. Jetzt zeigt der Pixel-Stil dieselben Körper und Bewegungen
wie die 3D-Ansicht, als vorgebackene Pixelbilder.

**Werkzeug** (`tools/mobs2d/`, nur bei neuen oder geänderten Monstern nötig):

```
node tools/mobs2d/backen.js --aus <ordner> [--teil 1/3] [--neu] [arten …]     Rohbilder (JSON je Art) aus dem Spiel
PYTHONDONTWRITEBYTECODE=1 python3 tools/mobs2d/packen.py <ordner> --kerne 3    Bögen und js/mobs2d-daten.js schreiben
python3 tools/mobs2d/packen.py <ordner> wolf ork --schau <ordner2>             nur ansehen, nichts am Spiel ändern
```

- `seite.js` läuft im Spiel, stellt jede Art mit ihrer echten 3D-Bewegung hin und nimmt sie auf: Stand (4 Bilder), ein
  Doppelschritt (8), Angriff (6: zweimal Ausholen, Treffer, dreimal Ausklang), Zauber (4, nur Bosse), Sturz (4), jeweils
  schräg von vorn und schräg von hinten. Aufrechte Figuren drehen sich 40° aus der Kamera (Gesicht sichtbar), Tiere und
  Drachen 53°. Die Kamera schaut 24° von oben, ein Bildpunkt ist `PIX.units` (1,35 Welt-Einheiten) groß.
- Mini-Bosse unter den Haustieren (`mini_…`) bekommen eigene kleine Bögen mit Stand und Gang.
- `packen.py`: Farbstimmung wie `pixGradeRGB`, etwas mehr Zeichnung, 32 Farben je Art, ruhige Farbflächen, harte Kante, ein
  Bildpunkt dunkler Umriss, verlustfreies WebP. Arten mit genau gleichen Bildern teilen sich einen Bogen. Zwischen den
  Bildern liegt ein Bildpunkt Abstand.
- **Lavarisse**: Die feinen Glutrisse in der Haut der elf Lava-Arten gingen beim Verkleinern verloren. `NETZ` in `seite.js`
  nennt diese Arten mit Stärke und Netzgröße: Das Rissnetz wird beim Backen gröber und kräftiger gezeichnet. Andere Arten
  mit Glut in der Haut brauchen das nicht.
- Ändert sich ein Körper oder eine Bewegung in 3D, die Art neu backen (`--neu`) und neu packen. Mit Artnamen ersetzt
  `packen.py` nur deren Zeilen in `js/mobs2d-daten.js`, ohne Namen schreibt es alle.
- Größe: 324 Bögen, zusammen rund 25 MB. Geladen wird nur, was in der Nähe steht; im Komplett-Download haben sie die
  Kennung 2 (`docs/komplett-download.md`).

**Im Spiel** (`js/mobs2d.js`):

- Nur im Pixel-Stil. Der Stil „Fein“, 3D-Spieler und ein Gerät ohne Netz ohne geladene Bögen benutzen weiter die alten
  Zeichnungen; 3D-Spieler laden keinen Bogen.
- `mob2dVorlauf` lädt alle 0,6 s die Bögen der Arten im Umkreis von 47 Kacheln und nimmt je Bild höchstens einen in Gebrauch
  (`createImageBitmap`, kein Entpacken mitten im Kampf). Obergrenze für alle Bögen im Speicher: 14 Mio. Bildpunkte am
  Handy, 30 Mio. am PC; darüber fallen die am längsten nicht gebrauchten weg.
- `mob2dWahl` wählt das Bild: Der Gang folgt dem Weg (kein Rutschen, `D[0]` = Länge eines Doppelschritts), Ausholen und
  Treffer folgen `windup` und `attackAnim`, Zauber `bsCast`/`aelCast`; Bosse brüllen zu Kampfbeginn. Die Blickrichtung
  wechselt mit Spielraum, damit nichts flackert. Treffer lassen kleine Monster kurz zucken.
- Namen und Lebensbalken sitzen auf der Höhe der neuen Körper (`mob2dHoehe` in `figureHeight`).
- Auch aus den Bögen: der Sturz (nächster Abschnitt), Trophäen im Zuhause (`zhStatueSprite`), Mini-Bosse (`mob2dMini`).
- **Geschosse** (`mob2dGeschoss`): Feuer, Seelenlicht, Gift, Kristall, Blitz, Wind, Fels und Pfeile statt einer Leuchtkugel;
  Form und Farben kommen aus `mscPlan3` (3D). Sie beginnen in Höhe von Maul oder Hand.
- Der Krabbenkrieger ist auch im feinen Stil eine Krabbe (`crabArt`, figuren.js).

**Niedrige Mauern**: Schräge Stücke aus Sonnenstein und Terrassen waren glatte helle Flächen. `tiltWall` zeichnet dort jetzt
Quaderfugen, dunkleren Sockel, Belag und Fußlinie wie an den geraden Stücken (`TILT_WALL_QUADER`).

## Sterbeanimation der Monster (`js/tod2d.js`)

Seit 16.91 zeigt der Pixel-Stil den echten Sturz aus der 3D-Ansicht (vier Bilder: getroffen, einknicken, fallen, liegen).
Weg, Staub, Lichtpunkte und das Auflösen unten gelten weiter; gedreht wird das Bild nur noch, wenn kein Bogen da ist.
Geister lösen sich aus ihrem Standbild auf.

Vorher sank ein Monster in 2D in 0,55 s weiß aufblitzend in sich zusammen. Jetzt (nur 2D; 3D unverändert):

| Phase | Dauer | Was passiert |
|---|---|---|
| Treffer | 0,12 s | weißer Blitz über der Figur |
| Flug | 0,4–0,44 s | Bogen vom Angreifer weg (24–30 px, kleine Monster weiter), nie in Mauern, Häuser oder Wasser |
| Aufschlag | 0,16–0,18 s | Staubwolke, kleines Nachfedern, kurz danach ein Zucken |
| Liegen | 1,35 s | still am Boden (Bosse 1,9 s, Endbosse 2 s) |
| Auflösen | 0,8 s | Pixel für Pixel, oben zuerst, mit hell glühendem Rand; Lichtpunkte steigen in drei Schüben auf |

Arten (`tod2dKind`):

- **fall** – Zweibeiner (Menschen, Orks, Dämonen, Brocken, Golems): kippen nach hinten um, Drehpunkt sind die Füße;
  liegt hinter ihnen kein Platz, fallen sie zur anderen Seite, sonst sacken sie zusammen.
- **roll** – Tiere, Wildschweine, Spinnen, Schlangen: überschlagen sich und landen auf dem Rücken.
- **ghost** – Geister: steigen auf, werden schmal und lang und verwehen (1,15 s).
- **slump** – Endbosse und Aelvyr: kein Flug; ein Ruck zurück, dann sacken sie schwer zur Seite (Beben, große
  Staubwolke). Dungeon-Bosse fallen wie ihre Art, aber kürzer und mit kleinem Beben.

Technik: `vfxCorpse` (effekte.js) ruft in 2D `tod2dSetup`, das Weg, Ablauf, Staub und Lichtpunkte festlegt (`e.d2`,
`e.dur` verlängert). Die Leiche zeichnet nicht mehr `drawEffect`, sondern die Szene: `collectWorldObjects` hängt sie als
Weltobjekt `tod2d` an und sortiert sie nach der Fußlinie – in der schrägen Sicht steht sie damit aufrecht im richtigen
Maßstab. Die Auflöse-Bilder (`tod2dDissolve`) werden je Sprite einmal vorgebacken (7 Stufen; sehr große Bilder
verkleinert auf höchstens ~160.000 Bildpunkte).

## Drache von vorn und von hinten (seit 15.68)

- 15.67 hatte den Drachen beim Flug nach oben/unten geneigt – gewünscht war aber, dass er in die Flugrichtung
  **schaut** wie nach links und rechts. Das Neigen ist wieder weg.
- Fliegt er nach unten, sieht man ihn von vorn (Kopf mit Hörnern und glühenden Augen zur Kamera, Flügel ausgebreitet,
  Vorderklauen darunter), nach oben von hinten (Hinterkopf mit Hörnern, Rücken mit Zacken, Hinterbeine, Schwanz zur
  Kamera). Der Reiter dreht sich mit (Figur von vorn bzw. hinten).
- Je Ansicht zwei Bilder (`dragonFrontArt`/`dragonBackArt` in figuren.js, Ebene `back` und `front`): was hinter dem
  Reiter liegt, wird vor ihm gezeichnet, Kopf (von vorn) bzw. Schwanz (von hinten) danach. Flügelschlag wie von der
  Seite (4 Bilder).
- `dragonView2d` (zeichnen.js) wählt die Ansicht mit etwas Spielraum (Wechsel erst, wenn eine Richtung um 30 %
  überwiegt), damit er schräg nicht hin- und herspringt; im Stand behält er die letzte.

## Ruckeln in 2D (seit 15.68)

- Gemessen (Handy-Bildgröße, Grafik „Mittel“): nicht die Spielwelt, sondern die Dauer-Animationen der Oberfläche
  bremsten – wandernder Glanz auf Leben/Mana/EP, pulsierende Ulti- und Segen-Ringe, Statuspunkt-Knopf. Sie halten den
  Compositor auf 60 Bildern je Sekunde und lassen die HUD-Ebene neu malen; etwa jedes zehnte Bild hing bis zu 0,2 s
  (nur ~15 Bilder je Sekunde).
- Am Handy und Tablet steht die Oberfläche jetzt immer still (Klasse `ruhig-ui` an `<html>`, waermeschutz.js; dieselben
  festen Zustände wie die Sparoptik von „Niedrig“, Vignette und Licht bleiben). Danach: gleichmäßig 60 Bilder je
  Sekunde, Zeichenzeit im Mittel ~6 ms. Am PC bleiben die Animationen.

## Runde Wege (seit 15.71)

- Erdwege folgten den Kachelkanten und liefen schräg als Treppe. Beim Backen der Bodenblöcke (renderGroundChunk,
  umgebung.js) rundet `pixelPathRound` (pixel2d.js) jetzt jede Ecke mit einem Viertelkreis (Radius eine halbe Kachel):
  an Außenecken legt sich der Boden daneben (Grundfarbe und Muster) über die Wegecke, an Innenecken und zwischen schräg
  anstoßenden Wegkacheln füllt Weg (Farbe und Kiesmuster) die Ecke der Nachbarkachel. Treppen werden zu geschwungenen
  Rändern.
- Nur gegen freien Boden (nicht an Wasser, Eis, Pflaster, Fels, Brücken). Kostet beim Spielen nichts (gebacken).

