# Eigenes Zuhause (seit 16.45)

Endgame-Idee 7 von 7 aus `docs/endgame-langzeit.md` (Abschnitt 16): „Haus mit Garten, Trophäen, Rüstungsständer,
Angelteich, Besuch von Freunden“. Weil die Idee groß ist, kommt sie in vier Teilen, jeder einzeln getestet und
veröffentlicht.

Code: `js/zuhause.js` (eigene Datei, nach `ruf.js` geladen), dazu das Gewässer „Hausteich“ in `js/angeln.js`.

## Teil 1 (16.45): das Tal mit Haus, Garten und Teich

- **Ab Stufe 10** hat jede Figur ein eigenes kleines Tal: eine Wiese zwischen Felsen mit Bäumen, Kirschbäumen und
  Blumen, ein Haus zum Hineingehen, ein Blumengarten, ein Teich mit Sandufer, Brunnen, Holzstoß, Fass, Wäscheleine,
  Blumenkübel, eine Bank am Teich und Laternen am Weg. Ab Stufe 10 kommt einmal je Figur die Meldung
  „Neu · Dein eigenes Zuhause · Charakterfenster → Zuhause“.
- **Das Haus** (8 × 6 Kacheln, Fachwerk mit Giebeldach und Schornstein) ist begehbar wie die Häuser im Dorf: Wer
  hineingeht, sieht Dach und Vorderwand nicht mehr. Drinnen stehen Kamin, Regal, Kräuterbord, Tisch, Bett,
  Teppich, Kiste, Fass und Krug (`HOUSE_ROOMS.heim`).
- **Der Hausteich** ist ein eigenes Gewässer mit fünf Arten, die es nirgends sonst gibt (Fangbuch „Hausteich“):

  | Fisch | Seltenheit | Besonderes |
  |---|---|---|
  | Moderlieschen | Normal | – |
  | Goldschleie | Gewöhnlich | – |
  | Gartenkoi | Selten | – |
  | Laternenkoi | Episch | nachts doppelt so oft |
  | Herzenskoi | Legendär | ab Angelstufe 30 |

  Preise und Schätze richten sich nach der Stufe des Gewässers (30, wie die Oasen und Dschungelflüsse etwa).
- **Hin:** Charakterfenster → Reiter „Zuhause“ → „Nach Hause“. Das geht von überall, nur nicht mitten im Kampf (sechs
  Sekunden nach dem letzten Treffer), in der Turnierarena, in der Prüfungsarena oder im Boss-Ansturm, im Turm, im
  Risslauf, im Duell und während eine Karte lädt. Eine laufende Angel wird eingeholt.
- **Zurück:** durch das Tor im Süden (kurz darin stehen bleiben), mit „Verlassen“ in der Anzeige oben links oder mit
  „Zurück nach draußen“ im Reiter – genau an die Stelle, an der man losging. Ist die Stelle nicht mehr frei, geht es in
  die Stadt der eigenen Seite. Wer im Tal ausloggt, steht beim nächsten Mal wieder dort.
- **Reiter „Zuhause“:** kurze Beschreibung, wie viele der fünf Teichfische schon gefangen sind, wie oft man heimgekehrt
  ist, und der Knopf. Unter Stufe 10 fehlt der Reiter.
- **Ratgeber** (Karten & Reisen: „Habe ich ein eigenes Zuhause?“) und ein Tipp im Ladebild ab Stufe 10.

## Technik

- **Lage:** 16 Täler im Fels unter den Gildenhallen, zwei Reihen zu acht (`ZH`: Kacheln x 1094–1566, y 1290–1388;
  vorher war dort nur Fels, geprüft über die ganze Karte). Jedes Feld 52 × 44 Kacheln, 60 bzw. 54 Kacheln Abstand.
- **Welches Tal:** aus dem Namen der Figur (`zhSlotOf`, FNV-Prüfsumme modulo 16). Haben zwei Figuren
  dasselbe Tal, kommt trotzdem jede an ihren eigenen Rückweg zurück.
- **Bau:** `zhBuild` über `generateWorld` (wie die Hallen der Turnierarena und die Gildenhallen): Wiese als
  abgerundetes Rechteck mit welligem Felsrand (`zhInPlot`), Nische mit dem Tor im Süden, Weg zur Haustür, Gassen zu
  Teich und Garten (`townLane`), das Haus über `placeHouse` und `world.houses`, Bäume als `OBJ.TREE`/`OBJ.BLOSSOM`,
  Schmuck als Props. Eigenes Gebiet `zuhause` (Zone, Stimmung `MOOD3.zuhause`, grüner Felsrand), auf der kleinen Karte
  als eigener Bereich (`mapAreaAt`).
- **Hausteich:** `anGewaesser` (angeln.js) gibt außerhalb der Karten für Wasser in einem Tal das Gewässer `teich`
  zurück; die Arten stehen in `AN_FISCHE`.
- **Spielstand:** `p.zuhause = { ret: { x, y }, tipp: 1, n }` (Rückweg, Hinweis gezeigt, Heimkehren), in `SAVE_FIELDS`.
- **Tod im Tal** (dort gibt es keine Monster): Wiederbeleben am Rückweg (`villageSpawn`).

## Nächste Teile

| Teil | Inhalt | Stand |
|---|---|---|
| 2 | Trophäen der besiegten Endbosse als kleine Statuen auf Sockeln; Rüstungsständer mit einem gespeicherten Aussehen der eigenen Figur | offen |
| 3 | Garten: Beete bepflanzen, Kräuter und Gemüse wachsen in echter Zeit (auch offline), Ernte für das Kochen | offen |
| 4 | Besuch: Gruppenmitglieder kommen mit ins eigene Tal; der Besitzer schickt Trophäen, Ständer und Garten mit | offen |
