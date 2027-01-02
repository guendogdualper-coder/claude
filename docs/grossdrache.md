# Großdrachen: neuer Körper und neue Bewegung (seit 16.77)

Wunsch des Besitzers nach dem Discord-Video: Der Drache und alle Monster sollen nicht „statisch“ und „gebottet“
wirken, die Flügel und Körper sollen natürlicher aussehen, die Bewegungen sanft und geschmeidig sein.

Betroffen sind neun Drachen: Aelvyr, Ignar, Vulkhar, Urdrache, Ishra, Vorr, Brakkar, Vindrakor und der Rissherr des
Kristalls. Kaelos war bis 16.87 der zehnte; seit 16.88 ist er ein Greif auf demselben Skelett (`docs/mobs-koerper.md`). Vorher bestanden sie aus vielen Kugeln, Röhren und Platten; jeder hatte eigenen Code. Jetzt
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
- **Andere Maße (seit 16.87)**: `gdrWuchs3(M)` rechnet Netz und Skelett auf einen Plan `M` um (Länge, Breite, Dicke von Rumpf, Hals, Kopf,
  Schwanz, Beinen und Flügeln; 1 = Großdrache). Die Beinlänge wird so gesucht, dass alle Sohlen auf dem Boden stehen. Daraus entstehen die
  kleinen Drachen (`docs/mobs-koerper.md`) ohne zusätzlichen Download. Jeder Plan braucht eine eigene `id`, weil er danach gemerkt wird.
- **Haut unter den Bauchplatten (seit 17.04)**: Die Platten folgen den Beinen nur zu 35 %, die Haut darunter tat das ganz (an der Brust bis
  36 % Unterschied). Beim Ducken und im Sprung stach sie deshalb als dunkle Zacken mit Glutlinien durch. `haut_unter_platten()` sucht zu
  jeder Hautecke die nächste Platte, übernimmt deren Knochengewichte (nach außen weich auslaufend), legt sie etwas tiefer und färbt sie wie
  den Bauch, ohne Glut. Punkte auf der Mittelnaht bleiben auf x = 0. Das ferne Netz hat keine Platten und ist unverändert.
- **Kehle (seit 16.87)**: `kehle()` lässt das Gewicht des Kopfs über vier Halsplatten weich auslaufen. Vorher hingen drei davon ganz am
  Kopf und standen beim gestreckten Hals als Kasten heraus.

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
- **Angelegte Flügel (seit 16.87)**: Der Oberarm zeigt nach hinten oben, der Unterarm nach vorn, Hand und Finger liegen flach an der
  Flanke. Die Richtungen stehen in `gdrMass3` und sind je Wuchs über `falten` ersetzbar. Die Haut zwischen Arm und viertem Finger hängt
  fast ganz am Finger und an der Flanke (`fluegel()` im Blender-Skript). Vorher stand sie wie ein Brett ab.
- **Gefallene (seit 16.87)**: `gdrLage3` misst einmal je Wuchs, wie tief und wie schräg der Leib aufliegt und wie dick Hals und Schwanz sind.
  Der Hals sinkt im Bogen auf den Boden (`gdrHalsbogen3`, `GDR_LIEGH3`), und der Kopf kommt auf der Wange zu liegen. Je zwei Beine
  liegen gestreckt und angewinkelt (`GDR_LIEGB3`), die Flügel fallen halb offen auf den Boden (`gdrDecke3`).
- Ruhegesten mit Pfote: `D.pfote = {i, k, p, h, z, a}` führt eine Pfote zu einem Punkt am Körper; `a` dreht das Knie nach außen.
- Kopf zielt auf den Gegner; steht der dicht vor dem Drachen, rückt der Leib zurück (`a.rueck`).
- Lider blinzeln, das Maul atmet Glut.
- **Haken für andere Leiber (seit 16.88, Greife)**: `M.fl` (eigene Flügelmaße), `falten.ell` (Zusatzknochen am Ellbogen), `model.auge` (Lage
  der Lider), `W.liegt` (eigene Maße von Kopf und Hals im Liegen), `def.kopfF` (Feder des Kopfs, Vögel blicken schneller), `def.flugAb`
  (Entfernung für den Tiefflug), `G.eins` (Geste mit nur einem Flügel).
- **Schwanzwurzel (seit 16.88)**: Der Schwanz folgte dem gekippten Leib in die falsche Richtung und löste sich beim Liegen ein Stück vom Körper.

## Brüllen (seit 16.92)

Vorher hielt der Drache beim Brüllen über eine Sekunde fast still. Jetzt läuft die Bewegung durch den ganzen Körper
(`gdrAnim3`, Zustand `c.roar`, weiter 1,95 s lang):

1. Er zieht den Kopf ein und holt Luft.
2. Der Kopf schnellt mit offenem Maul nach vorn unten und steigt dann hoch.
3. Dabei zieht er einen weiten Bogen: erst zur Seite der letzten Pranke (`G.pranke`), dann zur anderen. Hals (`D.halsG`),
   Kopf (`D.kopfG`), Rumpf (`twist`, `roll`) und Schwanz (`curl`, gegenläufig) folgen nacheinander.
4. Die Flügel öffnen sich weit und sinken langsam.

Alle Zielwerte gehen über die Federn aus `drei-bewegung.js`, deshalb gibt es keine Sprünge am Anfang und am Ende. Das gilt
für Aelvyr und alle Bosse mit diesem Körper (Ignar, Vulkhar, Urdrache, Ishra, Vorr, Brakkar, Kaelos, Vindrakor, Rissherr
Kristall).

## Rechenzeit (PC)
Modell 9–22 ms einmalig, in Häppchen von 4–10 ms. Bewegung 0,05–0,09 ms je Bild. Download +178 KB (gepackt).
