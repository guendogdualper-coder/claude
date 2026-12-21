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

## Teil 2 (16.46): Trophäen und Rüstungsständer

- **Trophäenhof:** Südwestlich des Hauses liegt ein Platz aus Steinplatten mit neun Sockeln im Bogen, einer für jeden
  Endboss der eigenen Seite (dieselben neun wie im Endboss-Auftrag, nach Stufe). Nach dem Sieg über einen Endboss steht
  seine Statue aus Bronze auf ihrem Sockel, dazu die Meldung „Neue Trophäe · … steht jetzt als Bronzestatue in deinem
  Zuhause.“ Jeder Sieg zählt, auch ohne angenommenen Auftrag; was der Endboss-Auftrag schon gezählt hat, steht sofort
  da. Leere Sockel warten auf ihren Boss.
- **Die Statuen** sind die echten Boss-Modelle: in 3D im Ruhestand aus Bronze (dunkle Teile dunkle Bronze, helle Teile
  blanke Bronze, ohne Leuchten und Funken), in 2D das Bild des Bosses, verkleinert und bronzen getönt. Alle schauen zur
  Mitte des Platzes.
- **Anzeige oben links:** Wer an einem Sockel steht, liest „Trophäe: Name“ oder „Leerer Sockel – wartet auf Name“, an
  der Puppe „Rüstungsständer – Aussehen im Reiter „Zuhause““.
- **Rüstungsständer:** Im Haus steht neben dem Bett eine Kleiderpuppe aus hellem Holz, ohne Gesicht und Haare, auf
  einem runden Holzfuß. Im Reiter „Zuhause“ zieht „Aktuelles Aussehen anziehen“ ihr an, was die Figur gerade trägt
  (Waffe, Helm, Rüstung, Schultern, Umhang, Gürtel, Schuhe), übertragenes Aussehen aus der Garderobe samt Farben, Sets
  und Prägungen inklusive. Sie behält es, auch wenn die Figur später anderes trägt; „Puppe leeren“ zieht sie wieder
  aus. Die Puppe steht still, hat kein Namensschild und keinen Lebensbalken.
- **Reiter „Zuhause“:** zwei neue Karten, „Trophäen“ (n / 9 und die neun Endbosse mit ✔) und „Rüstungsständer“
  (seit wann die Puppe das Aussehen trägt, die beiden Knöpfe). Dazu ein Ladebild-Tipp ab Stufe 40 und die Antwort im
  Ratgeber.
- Statuen und Puppe sieht nur, wer im eigenen Tal ist; Besuch kommt mit Teil 4.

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
- **Spielstand:** `p.zuhause = { ret: { x, y }, tipp: 1, n, tro, st }` (Rückweg, Hinweis gezeigt, Heimkehren;
  Trophäen und Rüstungsständer seit Teil 2), in `SAVE_FIELDS`. `zhState` bereinigt alles beim Lesen.
- **Tod im Tal** (dort gibt es keine Monster): Wiederbeleben am Rückweg (`villageSpawn`).

### Technik Teil 2

- **Trophäen:** `zhBosse()` (die ersten neun aus `raidBossList()`), `p.zuhause.tro` (Monsterarten, höchstens 40),
  übernimmt `p.quests.raidsDone`. `questEvent` ist umhüllt: Ein Sieg über einen der neun merkt die Trophäe
  (`zhTroAdd`).
- **Sockel:** Prop `zhsockel` (2D `PROP_ART`, 3D `PROP3`, Schattenbild `PROP_CASTER3`), Lage aus `zhSockel(s)` (Bogen
  auf einer Ellipse um den Hof, Blick zu einem Punkt südlich davon), blockieren wie Säulen. Der Hof selbst ist
  `G.FLAGSTONE` (`zhHof`), eine Gasse führt vom Weg hinüber.
- **3D-Statuen:** `zhStatue3` über `V3.extra` während `v3SyncActors` (wie die Begleiter): Figur aus `monsterBuild`
  unter eigenem Modellschlüssel `zhtro:<Art>`, Ruhestand (`resetBones`), Material `zhBronze3` (Toon-Material, die
  Farbe zählt nur als Helligkeit), Schein, Aura und Funken aus, verkleinert auf einen Kasten von 1,35 × 1,3 Einheiten,
  auf 0,62 Einheiten Sockelhöhe.
- **2D-Statuen:** `zhStatueSprite` (Bild aus `monsterSprite`, höchstens 31 px hoch, getönt, gemerkt über `getSprite`),
  in der Szene als `worldObj: 'zhtro'` (`collectScene`, `drawWorldObject`), im Pixel- und im feinen Stil.
- **Puppe:** eine Spielerfigur ohne Bewegung (`zhPuppeFig`: `remote`, `zhPuppe`), Aussehen mit `look.puppe`
  (figuren.js: Holzhaut `PUPPE_HAUT`, keine Augen; drei-figuren.js: kein Gesicht `face3`, keine Ohren), Glatze, ohne
  Bart. Die Ausrüstung kommt aus `p.zuhause.st = { k: { Platz: Garderoben-Schlüssel }, at }` über `gdLies`/`gdTeil`
  (garderobe.js). 3D über `V3.extra` mit stehender Zeit, 2D über `collectScene`/`drawPlayer`, ohne `drawLabel`. Der
  Holzfuß ist das Prop `zhpuppe`.
- **Aktualisieren:** `zhShowUpdate` (viermal je Sekunde aus `zhTick`, nur im eigenen Tal, neu gebaut nur bei
  Änderung von Trophäen, Puppe, Klasse, Weg oder Aussehen).

## Die vier Teile

| Teil | Inhalt | Stand |
|---|---|---|
| 1 | Tal mit Haus, Garten und Hausteich | 16.45 |
| 2 | Trophäen der besiegten Endbosse als kleine Statuen auf Sockeln; Rüstungsständer mit einem gespeicherten Aussehen der eigenen Figur | 16.46 |
| 3 | Garten: Beete bepflanzen, Kräuter und Gemüse wachsen in echter Zeit (auch offline), Ernte für das Kochen | offen |
| 4 | Besuch: Gruppenmitglieder kommen mit ins eigene Tal; der Besitzer schickt Trophäen, Ständer und Garten mit | offen |
