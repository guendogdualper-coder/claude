# Schatzkarten (seit 16.07)

Endgame-Idee 1 von 7 aus der Liste in `docs/endgame-langzeit.md` (Abschnitt 16). Ein kleines Suchspiel für Stufe 80:
Monster und Seelensteine auf den Stufe-80-Karten lassen manchmal eine zerrissene Karte fallen. Sie zeigt einen
Ausschnitt der Gegend mit einem roten Kreuz. Wer die Stelle findet und dort gräbt, hebt eine Truhe. Manchmal springt
erst ein Wächter heraus, selten öffnet sich ein Schatzgewölbe.

Code: `js/schatzkarten.js` (eigene Datei, nach `monsterbuch.js` geladen) und eine Zeile in `questEvent` (`js/quests.js`).

![Vier Schatzkarten: Kristallabgrund, Seelenhain, Nebelküste, Himmelsterrassen](schatzkarten/karten.jpg)

## Fund

- **Wo:** auf den Maps 10 (Kristallabgrund), 17 (Seelenhain), 18 (Nebelküste) und 19 (Himmelsterrassen).
- **Wer:** Figuren ab Stufe 78.
- **Was:** jeder Sieg mit Anspruch auf Belohnung (`rewardKill` → `questEvent('kill' | 'stone')` → `schatzSieg`). Das gilt
  allein, als Host und als Mitspieler.
  - Monster ab Stufe 70 zu 0,5 %, also etwa eine Karte je 200 Siege. Monster aus Seelenstein-Wellen zählen mit.
  - Seelensteine zu 2 %.
  - Nie von Bossen aller Art (`boss`, `raid`, `raidBoss`, `crystal`, `weltboss`, `inst`) oder von Schatzwächtern.
  - Nie, wenn der Stein zu tief für Beute ist (`stoneTooLow`).
- **Tasche:** höchstens 5 Karten. Ist sie voll, zerfällt die neue Karte. Meldung: „Schatzkarten · Tasche voll
  (höchstens 5) · Diese Karte zerfällt.“
- Beim Fund erscheint die Karte in der Beuteanzeige, dazu die Meldung „Schatzkarte gefunden · Nebelküste · Sammlung →
  Schatzkarten“.

## Die Stelle

`schatzNeu(wm)` sucht auf derselben Map bis zu 40 Kandidaten (`randomSpotInZone`) in den Gebieten ab Stufe 75. Für den
Kristallabgrund sind das Kristallhänge und Leerenschlund. Eine Stelle muss diese Bedingungen erfüllen:

- **Frei** (`schatzFrei`): begehbar, kein Weg, kein Platz, keine Brücke, nicht im Lager. Mindestens 7 der 9 Kacheln
  ringsum sind frei. Zum Felsrand der Map bleiben 6 Kacheln Abstand.
- **Erreichbar:** zu Fuß vom Lager aus. Dafür gibt es eine Breitensuche über die ganze Map mit `tileBlocked`, einmal je
  Map berechnet (4 bis 8 ms). Inseln ohne Brücke fallen weg.
- **Nicht am Lager:** mindestens Lagergröße + 16 Kacheln von der Mitte. Im Test lagen die Stellen 70 bis 96 Kacheln
  vom Lager entfernt.
- **Wiedererkennbar:** `schatzVielfalt` bewertet die Umgebung. Wasser und Häuser zählen 2 Punkte, Bäume, Felsen, Wege,
  Brücken und mindestens drei Böden je 1 Punkt. Die Stelle mit den meisten Punkten gewinnt.

Der Ausschnitt ist 28 × 18 Kacheln groß. Er ist zufällig verschoben (±8 / ±5 Kacheln), damit das Kreuz nicht immer in
der Mitte liegt.

Spielstand: `p.schatz = { k: [ { id, m, tx, ty, cx, cy, at } ], n: gehobene Schätze, g: Gewölbe, neu }` über
`SAVE_FIELDS`. Beim Laden fallen kaputte Einträge weg.

## Das Bild

`schatzMalen` schneidet den Ausschnitt aus der Kartengrafik der Map (`mapArt`, 5 Bildpunkte je Kachel) und zeichnet ihn
mit 10 Bildpunkten je Kachel (280 × 180) als Pergament:

- Die Farben sind zur Hälfte nach Sepia verschoben, von Hand gerechnet, weil `ctx.filter` in Safari fehlt.
- Die Ränder sind dunkler, dazu kommen eine feine Körnung und zwei Falzlinien.
- Das rote Kreuz ist leicht von Hand gezogen.
- Der Rand ist gerissen, ein Eck fehlt. Der Riss folgt einem Zufall aus der Kennung der Karte, darum sieht dieselbe Karte
  immer gleich aus.

Das Bild (WebP, etwa 16 KB) bleibt im Speicher und im Browser (`localStorage`, Schlüssel `seelenstein-schatz-<id>`).
Beim Graben oder Wegwerfen wird es gelöscht.

Gezeichnet wird nur aus der Grafik der Map, auf der man steht. Eine zweite Map im Speicher zu bauen kostet etwa 5 MB.
Fehlt das Bild, etwa auf einem anderen Gerät, zeigt die Karte „Verblasst · Im Gebiet wird die Karte wieder lesbar.“
Sobald die Grafik der Map fertig ist, malt `schatzTick` das Bild nach. Öffnet man die Seite, wird die Grafik sofort
fertig gebaut, wie bei der großen Karte. Ein Bild kostet 10 bis 220 ms, je nachdem, ob die Kartengrafik dafür noch
fertig gebaut werden muss. Das kommt selten vor.

## Was man sieht

Charakterfenster → **Sammlung** → **Schatzkarten**. Die Seite ist ab Stufe 70 sichtbar, oder sobald man eine Karte
hat. Eine Zahl am Reiter „Sammlung“ und an der Unterseite zeigt neue Karten.

- Oben stehen Karten (x / 5), gehobene Schätze und Gewölbe, darunter die Regeln in drei Zeilen.
- Jede Karte zeigt das Bild, die Map, das Gebiet (falls anders als die Map), einen Hinweis und „Wegwerfen“. Wegwerfen
  braucht zwei Klicks; beim ersten steht dort „Wirklich wegwerfen?“.
- Der Hinweis zeigt, wie nah man ist:

| Abstand zum Kreuz | Hinweis |
|---|---|
| andere Map | Du bist nicht in diesem Gebiet. |
| über 45 Kacheln | Irgendwo in diesem Gebiet. |
| bis 45 | Nicht mehr weit. |
| bis 15 | Ganz nah. (dazu einmal die Meldung „Schatzkarte · Die Stelle ist ganz nah.“) |
| bis 2 | Hier! Grab nach dem Schatz. |

![Seite Schatzkarten in der Sammlung](schatzkarten/seite.jpg)

## Graben

Bis 2 Kacheln vom Kreuz erscheint der Knopf **„Graben“**, gebaut wie der Knopf „Angeln“:

- **Handy:** neben „Sprechen“. Ist „Sprechen“ oder „Angeln“ zu sehen, rückt der Knopf um 72 Bildpunkte je Knopf nach oben.
- **PC:** ein kleiner Hinweis über der Leiste mit der Sprechen-Taste (F). Ist „Angeln“ zu sehen, rückt er darüber.

Die Sprechen-Taste gräbt auch, wenn niemand zum Sprechen in der Nähe ist. Das Graben geht vor dem Angeln, nur nicht
während man angelt. Beim Reiten steigt man zuerst ab. Im Duell und bei offenem Fenster fehlt der Knopf.

![Knopf Graben auf dem Kreuz](schatzkarten/graben.jpg)

Graben dauert 0,9 Sekunden: dreimal fliegt Erde hoch, dazu ein leiser Erdklang. Wer sich dabei mehr als 40
Bildpunkte bewegt, bricht ab („Graben abgebrochen.“) und behält die Karte. Danach ist die Karte weg, und der Zufall
entscheidet. Es gibt keine Ringe, Runen oder Sterne am Boden, nur Teilchen.

| Ausgang | Anteil | Was passiert |
|---|---|---|
| Truhe | 70 % | Beute sofort |
| Schatzwächter | 25 % | ein Wächter springt heraus; ist er besiegt, gibt es die Truhe |
| Schatzgewölbe | 5 % | drei Wächter; sind alle besiegt, öffnet sich das Gewölbe |

**Wächter** sind Arten des Gebiets an der Stelle (`zone.groups`) auf Stufe 80 mit dem Namen „Schatzwächter“. Sie haben
achtfaches Leben, 1,3-fachen Angriff und vierfache Erfahrung. Im Test hatte eine Nebelharpyie rund 346.000 Leben, ein
Riffscherer rund 661.000. Sie erscheinen ringsum, greifen gleich an, kehren nicht wieder (`respawn: false`) und geben ihre
normale Beute. `killMonster` ist umwickelt: Ist der letzte Wächter einer Stelle tot, erscheint die Truhe nach 0,6
Sekunden. Vorher meldet das Spiel „Schatzwächter · Noch 2“.

**Mitspieler:** Monster erzeugt nur der Host. Gräbt ein Mitspieler, wird ein Wächter darum zur Truhe, und ein Gewölbe
öffnet sich gleich. Allein und als Host gibt es die Wächter.

## Beute

Alles läuft über die vorhandenen Helfer: `monsterGold` (mit Mehr Gold), `giveSplinters`, Ätherkern wie beim Weltboss,
`rollRarityItem` + `giveRarityItem` und `juwelDrop(2)`.

| | Truhe | nach einem Wächter | Schatzgewölbe |
|---|---|---|---|
| Gold | etwa 20.000 (±15 %) | etwa 30.000 | etwa 60.000 |
| Seelensplitter | 6–10 | 10–15 | 20–30 |
| Ätherkern | 1 zu 30 % | 1 | 2 |
| Ausrüstung | episch 15 %, sonst selten 35 % | episch 35 %, sonst selten | episch, legendär 5 % |
| Juwel (Stufe II zu 25 %) | 10 % | 20 % | 60 % |

Zum Vergleich: Ein Monster der Stufe 80 bringt rund 300 Gold, ein Weltboss 200.000 Gold, 2–3 Ätherkerne und ein
episches oder legendäres Teil. Eine Truhe ist so viel wie gut 60 Monster, dazu kommen Splitter und die Chance auf ein Teil.

Danach erscheinen goldene Funken und Erde, und es ertönen Beute- und Goldklang. Das Banner heißt „Schatz gefunden!“
bzw. „Schatzgewölbe geöffnet!“ (mit „Ein episches Teil!“ / „Ein legendäres Teil!“). Beim Gewölbe blitzt der Bildschirm
kurz golden auf.

## Erfolge und Titel

Neuer Bereich „Schatzkarten“ in den Erfolgen (`erfolge.js`):

| Erfolg | Bedingung | Punkte | Titel |
|---|---|---|---|
| Erster Spatenstich | einen Schatz ausgraben | 5 | – |
| Schatzsucher | 10 Schätze | 15 | – |
| Schatzjäger | 100 Schätze | 40 | Schatzjäger |
| Gewölbeknacker | 5 Schatzgewölbe | 30 | Gewölbeknacker |

![Erfolge im Bereich Schatzkarten](schatzkarten/erfolge.jpg)

## Übersetzungen

42 neue Einträge stehen in allen 14 Wörterbüchern (`tools/sprachen/spalten.js` mit `+Schlüssel`-Zeilen). Englisch heißen
sie „Treasure Maps“. Die Meldungen sind aus Teilen mit „ · “ gebaut, damit Kartennamen die vorhandenen Einträge nutzen.
Die Regeln tragen die Zahlen als Platzhalter (`Stufe-{0}-Karten … ab Stufe {1}`). Geprüft mit `trtest.js` (en, ru, ja)
und im Spiel auf Englisch.

## Geprüft

Prüfskript `bosstest/sktest.js` im Scratchpad, im echten Spiel mit einem Krieger auf Stufe 80 (3D auf Deutsch, 2D auf
Englisch):

- **Je Map (10, 17, 18, 19):** Breitensuche 4–13 ms, Stelle 0,4–8 ms, Bild 11–216 ms bei 14–17 KB. Erreichbar waren
  22.000 bis 72.000 von 79.200 Kacheln.
- **Fundregeln** (nur die Fundchance auf 0 gestellt):

  | Fall | Karte? |
  |---|---|
  | Monster auf Map 18 | ja |
  | Stein | ja |
  | andere Map | nein |
  | Boss | nein |
  | Figur auf Stufe 77 | nein |
  | Monster auf Stufe 69 | nein |

  Mit echtem Zufall gab es 94 Karten auf 20.000 Siege.
- **Tasche:** voll bei 5 Karten, die Meldung kam einmal. Alle Stellen waren frei, auf Map 18, nicht im Lager, erreichbar
  und das Kreuz im Bild.
- **Seite:** 5 Karten, alle 5 Bilder geladen. Die Zahl „neu“ ging nach dem Öffnen auf 0. Die Hinweise wechselten mit dem
  Abstand.
- **Knopf:** auf dem Kreuz sichtbar, am PC als „F Graben“.
- **Graben:**

  | Ausgang | Ergebnis |
  |---|---|
  | Truhe | 20.834 Gold, 6 Splitter, ein seltener Helm |
  | Abbruch durch Weglaufen | Karte bleibt |
  | Wächter | ein Riffscherer mit 661.496 Leben; nach dem Sieg 26.525 Gold, 14 Splitter, 1 Ätherkern und ein episches Teil |
  | Gewölbe | drei Wächter; nach einem Sieg noch keine Truhe, nach dreien 68.285 Gold, 29 Splitter, 2 Ätherkerne und ein episches Teil (im Lauf davor zusätzlich Topas II) |
  | Mitspieler | Wächter wird zur Truhe, kein Monster |
- **Erfolg:** „Erster Spatenstich“ freigeschaltet.
- **Speichern:** `schatz` steht im Spielstand. Wegwerfen mit zwei Klicks löscht auch das Bild im Browser.
- Keine Seitenfehler, keine Konsolenfehler. Die drei Rauchtests (3D normal, 3D Schulter, 2D) laufen sauber.
