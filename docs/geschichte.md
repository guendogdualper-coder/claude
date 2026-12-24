# Geschichte der goldenen Reihe (16.56)

## Warum

Wunsch: „Die Missionen sollen schnell gehen, aber eine coole Story haben.“ Bisher hatte jeder Hauptauftrag einen Satz
Hintergrund, aber keinen roten Faden. Jetzt zieht sich eine Geschichte durch alle Kapitel, ohne dass ein Auftrag länger
dauert: Nach jeder Abgabe kommt eine kurze Szene von ein, zwei Sätzen.

## Die Geschichte

**Morvar, der Steinrufer** – einst Seelenhüter des Klosters von Kazehana und Baos Bruder – ruft die Seelensteine aus
der Erde. Jeder Stein trinkt Seelen und schickt sie hinab in den Kristallabgrund, wo Aelvyr schläft, der alles Licht
frisst. Morvar glaubt, ohne Seelen gäbe es keinen Schmerz. Seine Spur: **Federn aus grauem Glas** – er wird selbst zu
Stein.

| Kapitel | Was man erfährt |
|---|---|
| 1 Kazehana | Die Tiere fliehen; im Krater die erste Glasfeder; eine Stimme warnt; Bao nennt den Namen: Morvar. |
| 2 Dunkelwald | Banditen zahlen mit Seelensplittern; Träger schleppen Kisten; der Banditenfürst wurde vom grauen Mann bezahlt. |
| 3 Rostschlucht | Die Orks verehren „den Propheten“; eine Karte zeigt jeden Stein, bevor er bricht; Morvar spricht zum ersten Mal selbst. |
| 4 Ödland | Die Risse beginnen an Steinen; eine Tafel mit Morvars Namen; „Folge mir nach Süden“. |
| 5 Schlangental | Die Nagas handeln mit ihm, er kauft Spiegel; „Der Nordwind wird den Alten im Eis wecken.“ |
| 6 Frostgipfel | Gefangene Stimmen in den Steinen; der Eiskönig verrät: Die Seelen gehen hinab zu dem, der alles frisst. |
| 7 Totenmoor | Beide Bünde finden dieselben Federn – er spielt sie gegeneinander aus; er dient dem Wyrm unter der Welt. |
| 8 Donnerklamm | Harpyien als Boten zum Feuerberg; Titanen mit Seelensteinen statt Herzen. |
| 9 Feuerberg | Morvar: „Der Stein des Untergangs ist nur ein Tor.“ Vision vom Abgrund; Bao gesteht: Morvar ist sein Bruder. |
| 10 Titanenkamm | Kroth tauschte Seelen gegen Steine. |
| 11 Drachenhort | Morvar weckte den Urdrachen, um ihn zu leeren; Vharak schickt dich in den Abgrund. |
| 12 Kristallabgrund | Morvar wird zu Kristall; Vaelith, die Ritter der Leere; der Stein des Abgrunds ist das Siegel über Aelvyr. Morvars letzte Worte an Bao; Aelvyr fällt, die Seelen kehren heim. |

**Schattenseite** (Kapitel 1–6 auf eigenen Karten): Dieselbe Spur, aber Mondfall kennt ihn als **Glasraben** und hält
ihn zuerst für ein Märchen oder ein Werk des Sonnenbunds. In der Blutsteppe findet man seinen Namen, im Totenmoor
erfahren beide Seiten, dass er keinem Bund dient. In den gemeinsamen Kapiteln spricht Selenor statt Bao
(`STORY_SCHATTEN`: Morvar war Selenors Lehrer und Baos Bruder).

## Technik

- `js/daten/geschichte.js`: `STORY` (Schlüssel = id des Auftrags, `k…` Licht, `s…` Schatten), `STORY_SCHATTEN`.
  Zeilen `[Sprecher, Text]`; Sprecher `''` ist der Älteste, bei dem der Auftrag endet (Reiseauftrag: der am Ziel).
  Alle 135 Aufträge haben eine Szene (151 Zeilen).
- `js/geschichte.js`: `storyAfter(main)` aus `finishMainQuest` und beim Ankommen nach einer Reise (`renderElderMain`).
  Szene: Kinobalken oben und unten, Kasten mit Kapitel, Sprecher (Gegenspieler in Blau) und Text, der Buchstabe für
  Buchstabe erscheint. Antippen: Satz ganz zeigen, dann weiter; „Überspringen“ schließt; nach 2,6 s + Lesezeit geht es
  von selbst weiter. Hält das Spiel nicht an. Jede Zeile auch im Chat (`lg-story`).
- Questfenster (L): dritter Reiter „Geschichte“ (`storyChronicleHtml`) mit allen Szenen der erledigten Aufträge, neuestes
  Kapitel oben.
- Einstellung „Story-Szenen“ (`opts.story`, Figur und Spiel): aus = nur Chat und Questfenster.
- Übersetzung: alle Zeilen und Knöpfe in `en.js` (Rückfall für die anderen Sprachen); Szene und Chronik übersetzen
  selbst (`trText`) und sind `no-tr`, weil der Beobachter Sätze mit Anführungszeichen und Punkt nicht findet.

## Test

`story.js` (Scratchpad), Handy (844 × 390, Touch) und PC: Abgabe „Der erste Seelenstein“ → Szene mit Bao, zwei Zeilen,
Antippen, Überspringen, Chat; Ankunft bei Hagen nach „Auf in den Dunkelwald“; Reiter „Geschichte“; Einstellung aus →
keine Szene. Auf Englisch: Sprecher, Text und Chronik übersetzt. `storycheck.js`: jede id hat eine Szene, keine
überzählige. Keine Fehler auf der Seite.
