# Tiermodelle aus Blender

Seit 16.19 entsteht der Körper des Wildschweins in Blender statt aus Grundformen. Rumpf, Nacken, Kopf und Beine sind
ein einziges glattes Stück. Vorher waren es 15 Kugeln, Röhren und Drehkörper. Die übrigen Teile bleiben wie bisher
im Code: Augen, Ohren, Hauer, Borstenkamm, Hufe und Schwanz. Ziel ist, dass die Tiere „3D-treuer“ wirken: runde
Übergänge, Muskeln an Schulter und Keule, Augenhöhlen und Falten, die dunkler sind (Umgebungsverdeckung).

## Werkzeug

Blender läuft dabei ohne Fenster als Python-Modul (`pip install bpy`, Python 3.13). Ein Blender-MCP oder eine
grafische Oberfläche braucht es nicht.

- `tools/blender/gemeinsam.py` enthält die Bausteine:
  - `Formen` mit Metaball-Ellipsoiden (`E`) und Ketten für Glieder (`glied`);
  - `netz`: Netz bauen, glätten und auf ein Dreiecksbudget senken;
  - `ao`: Umgebungsverdeckung je Ecke per Strahltest (Blenders BVH);
  - `gewichte`: bis zu vier Knochen je Ecke;
  - `speichern`: Ausgabe als JSON.
- `tools/blender/keiler.py` baut das Wildschwein. Maße und Gelenke stammen aus dem alten Modell (`boar3`), damit die
  alten Teile weiter passen.
- `tools/blender/nach-js.py` schreibt alle Modelle kompakt (Base64) in den Datenblock von `js/blender-modelle.js`.

Aufruf:

```
python tools/blender/keiler.py         # Python mit bpy
python3 tools/blender/nach-js.py
```

Die Zwischenablage für das JSON ist `BLENDER_AUS`, sonst der temporäre Ordner. Der Lauf ist wiederholbar: Gleiche
Formen ergeben dieselben Daten.

## Im Spiel

`blenderGeo3(name, fell, bauch, dunkel)` (`js/blender-modelle.js`) baut daraus eine Geometrie:

- **Knochen:** Jede Ecke hat eigene Knochengewichte (`skinIndex`/`skinWeight`). `mergeParts` übernimmt sie, deshalb
  biegen sich Beine und Kopf weich mit.
- **Farben:** Die Eckenfarben entstehen je Tierart aus drei Masken: Bauch, Unterbein und AO. So bekommen Dornenkeiler,
  Schattenkeiler und Glutkeiler denselben Körper in ihren Farben.
- **Ersetzte Grundformen:** Sie werfen weiter nur ihren Schatten (gleiches Schattenbild). Die kleinen Fellbüschel an
  den Flanken fallen weg, weil sie am glatten Körper wie Stacheln abstanden.
- **Vergleich:** `BLENDER3_AN = false` baut wieder das alte Modell.

Dreiecke beim Wildschwein:

| Fassung | Voll | Vereinfacht (Ferne) |
|---|---|---|
| Vorher | 8294 | 5342 |
| Seit 16.19 | 6546 | 4214 |

## Neues Tier

1. Das alte Modell lesen: Rig, Maße, welche Teile bleiben.
2. Ein Skript `tools/blender/<name>.py` nach dem Muster von `keiler.py` anlegen: Formen setzen, `netz`, `ao`,
   Gewichte zu den Knochen des Rigs, Masken.
3. `nach-js.py` ausführen.
4. Im Builder die ersetzten Teile auf `L` (nur Schatten) umstellen und den Blender-Körper mit `bone`, `top` und
   `noShadow: true` hinzufügen.
5. Im Spiel alt und neu nebeneinander vergleichen: Stand, Laufen, Angriff, nah und Spielkamera. Dann die Smoke-Tests
   laufen lassen.
