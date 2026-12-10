# Tiermodelle aus Blender

Seit 16.19 entsteht der Körper des Wildschweins in Blender statt aus Grundformen. Rumpf, Nacken, Kopf und Beine sind
ein einziges glattes Stück. Vorher waren es 15 Kugeln, Röhren und Drehkörper. Die übrigen Teile bleiben wie bisher
im Code: Augen, Ohren, Hauer, Borstenkamm, Hufe und Schwanz. Ziel ist, dass die Tiere „3D-treuer“ wirken: runde
Übergänge, Muskeln an Schulter und Keule, Augenhöhlen und Falten, die dunkler sind (Umgebungsverdeckung).

Seit 16.20 gilt das auch für Hirsch, Donnerbock und Nachthirsch: Rumpf, Hals, Kopf mit Schnauze und die vier Läufe
sind ein Stück, vorher waren es 13 Teile. Geweih, Hörner, Bart, Ohren, Augen, Nase, Halsmähne, Hufe und Schwanz
bleiben im Code.

Seit 16.21 auch Mammut und Nachtmammut: Rumpf mit Buckel, Nacken, Kopf mit Stirnkuppel, Rüssel und Säulenbeine sind
ein Stück. Der Zottelrock ist jetzt Teil des Körpers: 24 spitz zulaufende Strähnen, die weich in den Leib übergehen.
Vorher hingen dort 18 Kegel, dazu 16 an den Beinen. Stoßzähne, Ohren, Augen, Rüsselspitze, Fußsohlen, Zehennägel
und Schwanz bleiben im Code.

Seit 16.21.1 liegt das Gebietszubehör (Schnee, Moos, Asche, Funken) genau auf diesen Körpern. `blenderTops3` misst an
zwei Stellen auf dem Rücken die Höhe der Oberfläche und kippt die Flecken nach der Neigung. Vorher standen sie auf
einer festen Höhe: Beim Mammut schwebte der Schnee deutlich über dem Hinterteil, bei den Keilern steckte ein Fleck
ganz im Fell.

## Werkzeug

Blender läuft dabei ohne Fenster als Python-Modul (`pip install bpy`, Python 3.13). Ein Blender-MCP oder eine
grafische Oberfläche braucht es nicht.

- `tools/blender/gemeinsam.py` enthält die Bausteine:
  - `Formen` mit Metaball-Ellipsoiden (`E`) und Ketten für Glieder (`glied`). Seit 16.20 setzt `glied` die Formen
    so dicht, dass ihr Abstand unter 0,8 Radien bleibt. Mit weniger Formen wurden Läufe wellig wie eine Perlenkette;
    beim Unterlauf des Hirschs waren es etwa 16 % Schwankung im Radius, jetzt 1 bis 3 %;
  - `netz`: Netz bauen, glätten und auf ein Dreiecksbudget senken;
  - `ao`: Umgebungsverdeckung je Ecke per Strahltest (Blenders BVH);
  - `gewichte`: bis zu vier Knochen je Ecke;
  - `speichern`: Ausgabe als JSON.
- `tools/blender/keiler.py` baut das Wildschwein. Maße und Gelenke stammen aus dem alten Modell (`boar3`), damit die
  alten Teile weiter passen.
- `tools/blender/mammut.py` baut das Mammut. Der Rüssel ist eine glatte Röhre (`kette`, eine Kurve durch die Punkte
  des alten Schlauchs) und hängt weiter am Kiefer-Glied. Am Ansatz geht er weich in den Kopf über, die Gewichte
  wechseln dort vom Kopf zum Kiefer.
- `tools/blender/hirsch.py` baut zwei Körper aus denselben Formen: `hirsch` (lange Läufe) und `steinbock` (kürzere
  Läufe, breiter) für den Donnerbock. Maße und Gelenke stammen aus `deer3`. Die Hinterläufe haben ein Sprunggelenk,
  die Vorderläufe ein Knie.
- `tools/blender/nach-js.py` schreibt alle Modelle kompakt (Base64) in den Datenblock von `js/blender-modelle.js`.

Aufruf:

```
python tools/blender/keiler.py         # Python mit bpy
python tools/blender/hirsch.py
python tools/blender/mammut.py
python3 tools/blender/nach-js.py
```

Die Zwischenablage für das JSON ist `BLENDER_AUS`, sonst der temporäre Ordner. Der Lauf ist wiederholbar: Gleiche
Formen ergeben dieselben Daten.

## Im Spiel

`blenderGeo3(name, { fell, bauch, dunkel, hell })` (`js/blender-modelle.js`) baut daraus eine Geometrie:

- **Knochen:** Jede Ecke hat eigene Knochengewichte (`skinIndex`/`skinWeight`). `mergeParts` übernimmt sie, deshalb
  biegen sich Beine und Kopf weich mit.
- **Farben:** Die Eckenfarben entstehen je Tierart aus Masken. Ihre Namen stehen je Modell in `k`: Beim Keiler sind es
  Bauch, Unterbein (`dunkel`) und AO, beim Hirsch zusätzlich der helle Spiegel am Hinterteil (`hell`), beim Mammut
  die Zottelfarbe (`zottel`: Buckel, Stirnkuppel, Rock, Unterbeine). Jede Maske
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

Das Mammut-Netz hat 3000 statt 2600 Dreiecke, weil der Zottelrock dazugehört.

## Neues Tier

1. Das alte Modell lesen: Rig, Maße, welche Teile bleiben.
2. Ein Skript `tools/blender/<name>.py` nach dem Muster von `keiler.py` anlegen: Formen setzen, `netz`, `ao`,
   Gewichte zu den Knochen des Rigs, Masken.
3. `nach-js.py` ausführen.
4. Im Builder die ersetzten Teile auf `L` (nur Schatten) umstellen und den Blender-Körper mit `bone`, `top` und
   `noShadow: true` hinzufügen.
5. Im Spiel alt und neu nebeneinander vergleichen: Stand, Laufen, Angriff, nah und Spielkamera. Dann die Smoke-Tests
   laufen lassen.
