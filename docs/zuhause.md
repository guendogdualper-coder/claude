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

## Teil 3 (16.47): Gemüsegarten

- **Sechs Hochbeete:** Westlich des Weges ist aus der Mitte des Blumengartens ein Gemüsegarten geworden: sechs
  Hochbeete aus Holz (zwei Spalten, drei Reihen, je drei Kacheln breit) auf Erdwegen, ringsum bleibt ein Rand aus Blumen.
  Die Gasse vom Weg führt bis an den Garten, gleich daneben steht eine **Kochstelle** wie in den Städten.
- **Säen:** Im Reiter „Zuhause“ wählt man das Saatgut und sät es für Gold in ein freies Beet („Möhren säen“) oder in
  alle freien Beete auf einmal. Direkt am Beet geht es auch: Die Anzeige oben links zeigt „Beet 3 ist frei“ mit dem
  Knopf „Möhren säen · 30 Gold“ (gewählt ist zuletzt benutztes Saatgut) und „Saatgut“ (öffnet den Reiter).

  | Saatgut | wächst | Ernte | Preis |
  |---|---|---|---|
  | Kräuter | 30 Min. | 3 Kräuterbund | 60 Gold |
  | Möhren | 1 Std. | 3 Möhren | 30 Gold |
  | Zwiebeln | 1 Std. 30 Min. | 3 Zwiebeln | 30 Gold |
  | Kartoffeln | 2 Std. | 4 Kartoffeln | 40 Gold |
  | Sonnenbeeren | 4 Std. | 4 Sonnenbeeren | 150 Gold |
  | Kürbisse | 6 Std. | 3 Kürbisse | 110 Gold |

- **Wachsen in echter Zeit:** gezählt ab dem Zeitpunkt der Saat, also auch, wenn man nicht spielt. Man sieht vier
  Stufen: Saatreihe mit Erdhügeln, Keimlinge, halb gewachsen, reif (Möhren mit orangem Kopf, Zwiebeln, Kartoffelkraut
  mit weißen Blüten, Büsche mit orangen Beeren, Kürbisse). Wird etwas reif, meldet das Spiel „Dein Garten · Möhren in
  Beet 2 sind reif.“ (mehrere auf einmal: „… 3 Beete sind reif.“), auch unterwegs und nach dem Einloggen.
- **Ernten:** im Reiter (je Beet oder „Alles ernten“) oder am Beet mit „Ernten“. Jedes fünfte Mal im Schnitt gibt es
  eine gute Ernte mit einem Stück mehr. Die Ernte liegt als Zutat im Vorrat (Angeln & Kochen).
- **Vier Gartenrezepte**, die es nur mit Gemüse aus dem Garten gibt: Gemüsesuppe (Kochstufe 12: Möhre, Zwiebel,
  Kräuterbund; Lebensregeneration und Leben), Ofenfisch mit Kartoffeln (32: Fisch, 2 Kartoffeln, Butter; Leben und
  Erfahrung), Kürbiseintopf (50: Kürbis, Zwiebel, Wildfleisch; Leben und Verteidigung), Sonnenbeerenkuchen (70:
  2 Sonnenbeeren, Butter, Fladenbrot; Erfahrung und Lebensregeneration). In der Küche stehen alle Rezepte nach Kochstufe.
- **Kein Goldbrunnen:** Saatgut kostet mehr, als die Ernte beim Händler bringt, und Gartengerichte verkaufen sich unter
  den Kosten ihrer Zutaten. Der Garten ist für die Küche da.
- **Erfolge:** „Erste Ernte“, „Grüner Daumen“ (100 Ernten, Titel) und „Aus eigenem Anbau“ (jedes Gartenrezept einmal).
  „Feinschmecker“ zählt weiter nur die neun Grundrezepte.
- **Reiter „Zuhause“:** neue Karte „Gemüsegarten“ zwischen „Dein Zuhause“ und „Trophäen“: Saatgut mit Zeit und Preis,
  die sechs Beete mit Fortschrittsbalken und Restzeit (läuft im offenen Fenster mit), reife Beete hervorgehoben. Dazu
  die Antwort „Wie baue ich Gemüse an?“ im Ratgeber und ein Ladebild-Tipp.
- Ein Lagerfeuer gibt es im Tal nicht (nur auf den Karten der Welt); „Lagerfeuer entzünden“ zeigt dort „Zu Hause kochst
  du an der Kochstelle neben dem Garten.“

## Teil 4 (16.48): Besuch aus der Gruppe

- **Einladen:** Wer in einer Gruppe ist, findet im Reiter „Zuhause“ die Karte „Besuch“ (gleich unter „Dein Zuhause“):
  wer aus der Gruppe gerade im Kanal ist, und den Knopf „Gruppe einladen“. Wer nicht zu Hause ist, sieht „Nach Hause
  und Gruppe einladen“ und geht dabei selbst hin (mit denselben Regeln wie „Nach Hause“). Höchstens alle 10 Sekunden
  eine Einladung.
- **Annehmen:** Die anderen sehen oben „*Name* lädt dich zu sich nach Hause ein. Mitkommen?“ mit „Annehmen“ und
  „Ablehnen“ (20 Sekunden lang, wie Gruppeneinladungen). Wer annimmt, kommt vor das Tor im Tal des Gastgebers; der
  Rückweg ist wie bei „Nach Hause“ die Stelle, an der man losging. Gäste brauchen keine Mindeststufe; nicht möglich ist
  es wie sonst mitten im Kampf, in Arena, Turm, Risslauf und Duell. Lädt gerade eine Karte, wartet die Annahme kurz.
- **Was Gäste sehen:** die Trophäen, den Rüstungsständer (die Puppe hat den Körper der Figur des Gastgebers und trägt
  dessen Aussehen) und den Gemüsegarten des Gastgebers; die Pflanzen wachsen weiter. Die Anzeige oben links zeigt „Zu
  Besuch bei *Name*“ und an Sockeln, Puppe und Beeten, was dort steht („Beet 2: Möhren – reif in 30 Min.“), aber keine
  Knöpfe zum Säen oder Ernten – das kann nur der Gastgeber. Im Hausteich angeln und an der Kochstelle kochen geht auch
  als Gast.
- **Gastgeber:** sieht oben links „Zu Besuch: *Namen*“ und bekommt beim Ankommen eines Gastes die Meldung „Zuhause ·
  *Name* ist bei dir zu Besuch.“ Sät oder erntet der Gastgeber, sehen die Gäste es gleich darauf.
- **Ende des Besuchs:** durch das Tor im Süden oder mit „Verlassen“, zurück an den eigenen Rückweg. Wer nicht mehr mit
  dem Gastgeber in einer Gruppe ist, geht nach 8 Sekunden von selbst zurück. Nach einem Neuladen mitten im Tal geht der
  Besuch weiter, solange der Gastgeber in der Gruppe im Kanal ist.
- **Erfolge:** „Zu Gast“ (ein Gruppenmitglied zu Hause besuchen) und „Offene Tür“ (Besuch aus der Gruppe empfangen), je
  5 Punkte. Im Reiter stehen die Zähler „Besuch empfangen“ und „selbst zu Gast“. Dazu die Antwort „Kann ich meine
  Gruppe zu mir nach Hause einladen?“ im Ratgeber und ein Ladebild-Tipp.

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
  zurück; die Arten stehen in `AN_FISCHE`. Seit 16.48.1 lässt auch `anKann` das Angeln im Tal zu (`zhSlotAt`);
  vorher brach die Prüfung dort ab, weil `mapOfTile` außerhalb der Weltkarten nichts findet.
- **Spielstand:** `p.zuhause = { ret: { x, y }, tipp: 1, n, tro, st, beet, wahl, ernten, gast, wirt }` (Rückweg, Hinweis
  gezeigt, Heimkehren; Trophäen und Rüstungsständer seit Teil 2, Beete seit Teil 3, Besuche seit Teil 4), in `SAVE_FIELDS`. `zhState` bereinigt alles beim Lesen.
- **Tod im Tal** (dort gibt es keine Monster): Wiederbeleben am Rückweg (`villageSpawn`).
- **Keine Dungeon-Risse im Tal** (seit 16.48.2): `updateRifts` (quests.js) öffnet Risse nur auf den Weltkarten
  (`mapOfTile`); vorher konnte sich im Tal ein Riss öffnen, weil dort jede Stelle als „gleiche Karte“ galt.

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
- **Aktualisieren:** `zhShowUpdate` (viermal je Sekunde aus `zhTick`, nur im eigenen Tal – seit Teil 4 auch zu Besuch,
  dann mit dem Stand des Gastgebers –, neu gebaut nur bei
  Änderung von Trophäen, Puppe, Klasse, Weg oder Aussehen).

### Technik Teil 3

- **Garten:** `ZH.beete` (Spalten, Reihen, Breite, Fläche der Erdwege, Lage der Kochstelle), `zhBeetAt(s, i)` (Kacheln
  und Mitte), `zhGemuese` (Erdwege, `G.PATH`, vor dem Blumengarten). In `zhBuild`: je Beet drei blockierte Kacheln und
  das Prop `zhbeet` (2D `PROP_ART`, 3D `PROP3` eine Viertelkachel nach Süden versetzt, kleines Schattenbild
  `PROP_CASTER3`), die Kochstelle als NPC `kochstelle` wie in angeln.js (Kochen, Bild und 3D-Modell aus kochen.js).
- **Saatgut und Zustand:** `ZH.saat`/`ZH.saatBy` (Ernte-Zutat, Menge, Minuten, Preis). `p.zuhause.beet` = sechs Plätze
  `{ c, t, m }` (Saatgut, Zeitpunkt der Saat in ms, Reife gemeldet) oder `null`; `zhBeetPruefen` (aus `zhState`)
  wirft Unbekanntes hinaus und setzt Saaten aus der Zukunft (zurückgestellte Uhr) auf jetzt. `zhBeetStand(b, now)`:
  Anteil, Stufe (unter 20 % Saat, unter 55 % Keimling, sonst halb, ab 100 % reif), Restzeit.
- **Säen und Ernten:** `zhSaeen`, `zhErnten` (Zutat über `fangAdd`, 20 % eins mehr, Zähler `ernten`), `zhAllesErnten`,
  `zhAllesSaeen`, Klicks aus Reiter und Anzeige über `zhGartenKlick`. `zhBeetNahe` (Abstand der Füße zum Beet höchstens
  0,9 Kacheln) für die Anzeige oben links.
- **Takt:** `zhGartenTick` einmal je Sekunde aus `zhTick` (überall, nicht nur im Tal): Reife melden, im offenen Reiter
  Restzeit und Balken (`data-zh-rest`) weiterzählen, bei neuer Reife neu zeichnen.
- **Pflanzen:** `zhShowUpdate` nimmt Saatgut und Stufe je Beet in seinen Schlüssel. 3D über `V3.extra` (`zhPflanze3`,
  feste Figur `zhPflanzeBuild3` je Saatgut und Stufe unter `zhpfl:<Saat>:<Stufe>`, drei Pflanzen je Beet, auf
  Erdhöhe 0,18), 2D als `worldObj: 'zhpfl'` direkt nach dem Beet (`zhPflanzeSprite`, `ZH_PFL2D`).
- **Küche:** Zutaten `moehre`, `zwiebel`, `kartoffel`, `sonnenbeere`, `kuerbis` in `FANG` (Bilder `FANG_KUNST`:
  `moehre`, `zwiebel`, `kartoffel`, `beere`, `kuerbis`, dazu `kuchen` für den Kuchen). Rezepte mit `garten: 1` in
  `KOCH_REZEPTE`/`KOCH_BY_ID` (Verkaufswert `15 + Stufe × 1,5`), danach `KOCH_REZEPTE` nach Kochstufe sortiert. Der
  Wert von „Feinschmecker“ (`ERFOLG_BY_ID.kochrezepte.val`) lässt `garten` und `ruf` aus. `kochFeuer` ist umhüllt:
  im Tal (außerhalb der Karten) nur der Hinweis auf die Kochstelle.

### Technik Teil 4

- **Nachrichten** über `netSocial` (über den Host weitergereicht); `onSocial` ist für `/^zh[bfd]$/` umhüllt
  (`zhOnSocial`): nur von Mitgliedern der eigenen Gruppe (`inMyParty`), Absender aus der Verbindung (`netSenderName`),
  nicht von Blockierten (`isBlocked`).
  - `zhb` Einladung (Gastgeber → Mitglied; nur von Figuren ab Stufe 10, je Gastgeber eine offene Einladung),
  - `zhf` Bitte um den Stand (Gast → Gastgeber; beim Ankommen und alle 4 s, bis der Stand da ist),
  - `zhd` Stand (Gastgeber → Gast): `{ tro: [Monsterart oder '' je Sockel], st: { Platz: Schlüssel } oder 0,
    beet: [[Saatgut, Restzeit in s] oder 0 je Beet] }` – Restzeit statt Zeitpunkt, damit eine falsch gehende Uhr
    nicht stört.
- **Prüfung beim Gast** (`zhStandBekommen`): nur vom Gastgeber des laufenden Besuchs; Trophäen nur Endbosse aus
  `RAID_BOSSES`/`RAID_BOSSES_SCHATTEN` (höchstens neun), Puppe nur Schlüssel, die `gdLies` für genau diesen Platz
  annimmt, Beete nur bekanntes Saatgut (eigene Eigenschaft von `ZH.saatBy`) mit Restzeit zwischen 0 und der
  Wachstumszeit.
- **Gastgeber** (`zh.gaeste`: Name → pid, Zeitpunkt der Bitte, letzte Antwort, Kennung): `zhGastBittet` antwortet
  sofort (höchstens alle 1,5 s), `zhBesuchTick` schickt jede Sekunde neu, wenn sich die Kennung (Trophäen, Schlüssel,
  Saatgut und Zeitpunkt der Saat) geändert hat, sonst alle 30 s. Ein Gast fällt aus der Liste, wenn er nicht mehr im
  Kanal oder in der Gruppe ist oder 10 s nach der Bitte nicht mehr im Tal steht; höchstens acht Gäste.
- **Gast** (`zh.besuch = { name, s, pid, dat, body, ask, aus }`): `zhQuelle(p, B)` liefert `zhShowUpdate`, `zhNahe` und
  `zhBeetNahe` den Stand des Gastgebers statt des eigenen; die Puppe (`zhPuppeFig(body, stk, s)`) bekommt Klasse, Weg,
  Stufe und Aussehen der Figur des Gastgebers, wie sie im Kanal ankommt (`zhKoerper`). `zhBlock(p, true)` prüft ohne
  Mindeststufe, `zhLeave` beendet den Besuch; nach dem Neuladen findet `zhBesuchTick` den Gastgeber über `zhSlotOf`
  der Gruppenmitglieder im Kanal.
- **Prüfung im Spiel** ohne zweiten Spieler: `net.mode` auf `host` ohne Verbindungen, eine Mitspielerin als Eintrag in
  `net.players`, `netSocial` abgefangen, Nachrichten direkt über `onSocial` (3D und 2D).

## Die vier Teile

| Teil | Inhalt | Stand |
|---|---|---|
| 1 | Tal mit Haus, Garten und Hausteich | 16.45 |
| 2 | Trophäen der besiegten Endbosse als kleine Statuen auf Sockeln; Rüstungsständer mit einem gespeicherten Aussehen der eigenen Figur | 16.46 |
| 3 | Garten: Beete bepflanzen, Kräuter und Gemüse wachsen in echter Zeit (auch offline), Ernte für das Kochen | 16.47 |
| 4 | Besuch: Gruppenmitglieder kommen ins eigene Tal; der Gastgeber schickt Trophäen, Ständer und Garten mit | 16.48 |
