# Bäume auf allen Karten (16.56)

## Warum

Rückmeldung: „Die Bäume gefallen mir gar nicht, auf allen Karten.“ Vergleichsbilder vor der Änderung zeigten:

- **Laubbaum**: eine kleine Krone aus drei bis fünf glatten Büscheln auf einem langen, nackten Stamm – wirkte wie ein Lutscher.
- **Tanne**: gedrungen, breit und dunkel; im Dunkelwald eine einzige dunkle Masse.
- **Toter Baum**: kaum größer als ein Baumstumpf, drei kurze Stummel.

## Neu

Alles in `js/drei-welt.js` (Abschnitt „Bäume“), die Schatten in `js/drei-kern.js` (`shdTree3`) lesen dieselben Listen.

| Art | Aufbau |
|---|---|
| Laubbaum (`treeCrown3`) | Wurzeln (`roots3`), Stamm bis in die Krone, Äste in den Kranz. Krone aus 8–10 Büscheln in drei Lagen (`TREE3_CLUMPS`: `[x, y, z, rx, ry, rz, Lage]`): unten dunkel und weit außen, Kranz in der Mitte, oben die hellsten. Drei Wuchsformen: rund, hoch, breit. Büschel (`clumpGeo3`) mit neun Beulen – gelappter Rand wie eine Laubwolke. |
| Tanne (`pineTiers3`) | Schlank und höher: 5–6 Etagen (`PINE3`), nach oben kleiner und flacher, Spitze aus einem schmalen Kegel, Wurzeln. Etagen (`pineTierGeo3`) mit gleichmäßigen, hängenden Astspitzen. |
| Toter Baum (`deadTree3`) | Stamm in zwei Biegungen, gegabelte Äste mit Zweigen, Wurzeln (`DEAD3`: Stücke von–bis mit Radius). Schmuck je Gebiet über Optionen: Moosfäden (Moor), glimmende Ader (Feuerberg, Titanenkamm, Blutsteppe), Knoten (Knochenwüste). |

- Gebiete mit eigenem Aussehen bleiben, nur in der neuen Form: Blütenbaum, Nagadschungel, Dämmerwiesen/Mondfall, Schwarzmoor, Himmelsterrassen (`karte82.js`), Seelenhain (`karte81.js`), Aschewald, Nachtfrost, Nebelküste, Knochenwüste, Blutsteppe, Schattenklippen (`schattenwelt.js` nutzt jetzt `deadTree3`). Die Kristallbäume des Kristallabgrunds (`karte80.js`) sind unverändert.
- Randkulisse: Tannenwand (`kulTierGeo3`) mit hängenden Spitzen und helleren Farben wie die Tannen der Karte; Blütenhecke und Dschungelwand aus denselben gelappten Büscheln statt Kugeln.
- Dreiecke: Laubbaum am Handy etwa 1,5-mal so viele wie vorher (Kranz mit gröberem Netz, `IS_PC` entscheidet), am PC etwa doppelt so viele; Tanne etwa 1,3-mal, toter Baum etwa 1,7-mal. Laubbäume stehen außerhalb der Randkulisse nur vereinzelt (Dichte 0,3–0,6 %), der dichte Wald besteht aus Kulisse.
- 2D-Bäume (`umgebung.js`, `TREE_ART`) sind unverändert.

## Test

`baeume.js` und `reihe.js` (Scratchpad): Übersichtsbilder je Gebiet vor/nach, Baumreihen (Laub, Tanne, tot) in Sonnenwiesen, Dunkelwald, Frostgipfel, Totenmoor, Nagadschungel, Dämmerwiesen, Aschewald, Knochenwüste, Himmelsterrassen, Nebelküste, Blutsteppe, bei festem Tageslicht (`dayNight.force = 0`). `dreiecke.js`: Dreiecke je Vorlage vorher/nachher. Keine Fehler auf der Seite.

## Seit 16.57: Blatt-Spitzen statt Watte

Die glatten Büschel wirkten weich und gleichförmig. `leafGeo3` macht aus jeder Fläche eines Ikosaeders eine kleine Pyramide
(drei Dreiecke um eine nach außen gezogene Spitze), flach schattiert; die Verschiebung hängt nur vom Ort ab (`hash3`), damit
keine Risse entstehen. Feines Netz (240 Dreiecke) am PC und oben, sonst grob (60). Dazu je Büschel ein leicht anderer Ton
(heller, dunkler, gelblicher), Zweigbüschel am Rand des Kranzes, gegabelte Äste, Rinde mit vier Furchen, Astloch und Stumpf.
Tannen-Etagen sind flach schattiert (`toNonIndexed`), jede zweite bis dritte Etage etwas heller oder dunkler. Auch die
Hecke am Kartenrand nimmt die neuen Büschel.
