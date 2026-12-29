# Großdrachen: neuer Körper und neue Bewegung (seit 16.77)

Wunsch des Besitzers nach dem Discord-Video: Der Drache und alle Monster sollen nicht „statisch“ und „gebottet“
wirken, die Flügel und Körper sollen natürlicher aussehen, die Bewegungen sanft und geschmeidig sein.

Betroffen sind zehn Drachen: Aelvyr, Ignar, Vulkhar, Urdrache, Ishra, Vorr, Brakkar, Kaelos, Vindrakor und der
Rissherr des Kristalls. Vorher bestanden sie aus vielen Kugeln, Röhren und Platten; jeder hatte eigenen Code. Jetzt
teilen sie sich einen Körper, ein Skelett und eine Bewegung und unterscheiden sich in Farben, Hörnern, Kämmen,
Flügelrändern, Glut und Größe.

## Körper
- `tools/blender/grossdrache.py` baut die linke Hälfte aus einem Abstandsfeld (Rippen, Schulterblatt, Keule, Bauch-
  platten, Hals, Kopf, Rute, Flügelarm mit vier Fingern und Flughaut), `tools/blender/nach-js.py` schreibt sie nach
  `js/blender-modelle.js`. Drei Netze: `grossdrache` (nah), `grossdrache_fern`, `grossdrache_schatten`. Das Spiel
  spiegelt die Hälfte beim Bauen.
- `js/drei-grossdrache.js`: `GDR` (Nummern der 58 Knochen), `gdrFarben3` (Farben aus den Masken Haut, Bauch, Horn, Kralle,
  Zahn, Maul, Flughaut), `grossdrache3(b, id, V)` (baut den Drachen aus der Beschreibung `V`). Aufhängepunkte für
  Effekte: `GDR_PTS3`.
- Zerschlissene Flügel (`V.torn`): Vulkhar und Vorr.

## Haut (`js/drei-haut.js`)
Feine Struktur ohne Bilddateien: `hautTex3(art)` rechnet einmal ein kleines Kachelbild (Schuppen, Fell, Feder, Fels,
Leder), `hautMat3` legt es über die Eckfarben. Merkmal `haut` je Ecke: Stärke der Struktur, Glut in Adern, Durchschein der
Flughaut. Das Rechnen läuft in kleinen Häppchen, damit kein Bild ausfällt.

## Bewegung (`js/drei-grossdrache-gang.js`)
- Gang aus festen Fußpunkten mit Zehen, Schulter und Becken wiegen gegeneinander, Hals und Rute schwingen verzögert.
- Im Stand Einlagen: umsehen, Flügel strecken, schütteln, schnauben, Rute schlagen lassen (`GDR_EINLAGEN`).
- Nahkampf mit Ausholen, Schlag und Nachschwung (Biss, Pranke, Schwanz), Zauber mit eigenem Ablauf (`gdrZauber3`),
  Tritte mit Beben und Staub.
- Flügel: Schulter, Ellbogen, Handgelenk und vier Finger; die Haut spannt und faltet sich, im Aufschlag halb
  eingeklappt.
- Kopf zielt auf den Gegner; steht der dicht vor dem Drachen, rückt der Leib zurück (`a.rueck`).
- Lider blinzeln, das Maul atmet Glut.

## Rechenzeit (PC)
Modell 9–22 ms einmalig, in Häppchen von 4–10 ms. Bewegung 0,05–0,09 ms je Bild. Download +178 KB (gepackt).
