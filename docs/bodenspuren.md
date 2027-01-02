# Bodenspuren (seit 16.73)

Risse, Brandflecken, Pfützen, die glühenden Risse beim Titanenzorn und die Lachen der Instanz-Bosse. Alles steht in
`js/bodenspuren.js`.

## Warum

Bis 16.72 zeichnete in der 3D-Ansicht die 2D-Ebene (`drawOverlay3`, `js/drei-kern.js`) diese Spuren. Sie liegt als
eigenes Bild über der Szene, deshalb lagen Risse und Flecken über Figuren, Monstern und Häusern. Die Risse waren
außerdem gerade Striche mit gleicher Breite.

Jetzt sind es Flächen in der 3D-Szene (`FX3_DRAW` in `js/drei-fx.js`). Was dort eingetragen ist, lässt die 2D-Ebene
weg, und sie muss dafür auch nicht mehr jedes Bild neu gemalt werden.

## Bilder

Jedes Bild wird einmal gemalt und danach nur noch eingefärbt und gedreht.

| Bild | Wofür |
|---|---|
| `spurriss0` bis `spurriss2` | drei verschiedene Risse mit Loch, Platten und Splittern |
| `spurrissG0` bis `spurrissG2` | dieselben Risse als Glut (Fertigkeiten mit Rang) |
| `spurgross`, `spurgrossG` | großes Rissfeld, Titanenzorn |
| `spurruss`, `spurglut` | Brandfleck und seine Glut |
| `spurnass` | Pfütze, auch für die Lachen der Bosse |

`spurVorbereiten()` malt sie kurz nach dem Start in Schritten von 160 ms, damit der erste Riss im Kampf nicht hakt.
Ein Bild braucht 0,5 bis 5 ms.

## 3D

- `SPUR_Y = 0.041`: Höhe über dem Boden. Der Boden ist um bis zu 0,035 gewellt (`js/drei-kern.js`); liegt eine Fläche
  tiefer, verschwindet sie stellenweise.
- Die Bruchkanten nehmen die Farbe des Bodens an (`spurKante`). Auf Wasser und Lava gibt es keine Risse und keinen Ruß.
- `SPUR_MAX`: höchstens 6 Spuren auf „Niedrig“, 10 auf „Mittel“, sonst 16. Die älteste verblasst in einer halben
  Sekunde.
- Auf „Niedrig“ ohne Glut.
- Der Rand einer Boss-Lache ist genau die Grenze, ab der sie schadet.

## 2D

`spurDecal2d`, `spurBeben2d` und `spurLache2d` nehmen dieselben Bilder. Eingefärbte Fassungen liegen in einem kleinen
Vorrat (`spur2d`, höchstens 24). Die Lachen der Bosse liegen seit 16.73 auch in 2D unter den Figuren
(`sceneGroundFx`, `js/zeichnen.js`).

## Was weiter über der Szene liegt

Bewusst so gelassen, weil es über den Köpfen oder als Anzeige gedacht ist: Beute, die zur Figur fliegt, Lichtschein,
Zielmarken, Zauberbalken und die Schwungspuren der Waffen.

## Gemessen (Handyformat, „Mittel“)

| | vorher | jetzt |
|---|---|---|
| Zeichenaufrufe ohne Spuren | 129 | 126 |
| Zeichenaufrufe mit 14 Spuren | 127 bis 129 | 136 bis 137 |
| Rechenzeit je Bild mit 14 Spuren (Mittelwert) | 3,3 bis 3,6 ms | 3,2 bis 5,9 ms |

Die Rechenzeit schwankt von Lauf zu Lauf um 1 bis 2 ms; ein deutlicher Unterschied ist nicht zu sehen.
