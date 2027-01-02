# Ruf bei den vier Lagern (seit 16.11)

Endgame-Idee 6 von 7 aus der Liste in `docs/endgame-langzeit.md` (Abschnitt 16). Ab Stufe 75 sammelt man Ruf bei den
vier Lagern der Stufe-80-Karten. Wer dort kämpft, Seelensteine zerstört, den Weltboss der Karte besiegt, Schatztruhen
hebt und den täglichen Lagerauftrag erledigt, steigt beim Lager auf. Jede Stufe bringt etwas: ein Kochrezept, eine Färbung
für Ewig-Ausrüstung und einen Titel. Wer bei allen vier Lagern „Verbündet“ ist, bekommt ein eigenes Haustier, das
Sonnenlöwenjunge.

Code: `js/ruf.js` (eigene Datei, nach `bossansturm.js` geladen). Rezepte und Färbungen hängen sich in die Listen von
`js/kochen.js` und `js/endgame80.js`, das Haustier steht in `js/haustiere.js`. Den Stand zeigt der Älteste jedes Lagers.

![Auf dem Sonnenhof: Krieger auf Stufe 80 mit dem Sonnenlöwenjungen](ruf-lager/welt.jpg)

## Die vier Lager

| Lager | Karte | Älteste(r) | Weltboss | Kochrezept | Färbung | Titel |
|---|---|---|---|---|---|---|
| Lichtwacht | Kristallabgrund | Aurelia | Kristallkoloss Varnhal | Kristallklarer Fischsud | Kristallglanz | Hüter von Lichtwacht |
| Seelenwacht | Seelenhain | Maruna | Seelenschemen Aurun | Mondfisch im Kräutermantel | Mondsilber | Hüter von Seelenwacht |
| Leuchtwacht | Nebelküste | Gerold | Riffkönig Morvath | Fischertopf der Leuchtwacht | Küstennebel | Hüter von Leuchtwacht |
| Sonnenhof | Himmelsterrassen | Helion | Sonnenkoloss Helyra | Grillplatte vom Sonnenhof | Morgenrot | Hüter des Sonnenhofs |

Die vier Karten gehören beiden Seiten. Der Ruf gilt je Charakter und je Lager getrennt.

## Stufen

| Stufe | ab Ruf | Belohnung beim Lager |
|---|---:|---|
| Fremd | 0 | – |
| Bekannt | 500 | Kochrezept des Lagers (in der Kochstelle, ab Kochstufe 60) |
| Geschätzt | 2.000 | Färbung des Lagers für Ewig-Ausrüstung (beim Veredler, „Färben“) |
| Verbündet | 5.000 | zählt für das Sonnenlöwenjunge (bei allen vier Lagern „Verbündet“) |
| Hüter | 10.000 | Titel des Lagers (Erfolg „Hüter von …“) |

Mehr als 10.000 Ruf gibt es nicht. Beim Aufstieg kommen ein Banner („Ruf · Bekannt“, darunter das Lager), eine Zeile im
Protokoll, ein Klang und ein paar Funken um die Figur (nur Partikel, keine Ringe oder Runen am Boden). Ab „Bekannt“ nennt
das Protokoll das neue Rezept, ab „Geschätzt“ die neue Färbung, ab „Verbündet“ wie viele Lager schon verbündet sind.

## So gibt es Ruf

Immer für das Lager der Karte, auf der es passiert (Dungeons zählen für die Karte ihres Eingangs). In den sicheren
Lagern selbst gibt es keinen Ruf.

| Quelle | Ruf |
|---|---:|
| Monster ab Stufe 70 | +1 |
| Elite-Monster (Stufe 80) | +5 |
| Seelenstein | +20 |
| Weltboss der Karte (jeder, der mitgekämpft hat) | +150 |
| Schatztruhe (Schatzkarten) | +40 |
| Schatztruhe nach einem Wächter | +60 |
| Schatzgewölbe | +120 |
| Lagerauftrag (einmal am Tag je Lager) | +250 |

Keinen Ruf geben: Bosse, Raid- und Instanz-Gegner, Kristalle, Helfer von Raidbossen, Wächter der Schatzkarten (die Truhe
danach zählt), Duell-Gegner, Monster unter Stufe 70 und Seelensteine, die für die eigene Stufe zu niedrig sind (wie bei
der Beute). Unter Stufe 75 gibt es noch keinen Ruf.

Monster und Steine melden sich nicht einzeln im Protokoll, sondern alle 250 Punkte mit einer Zeile („Ruf · Sonnenhof ·
2.250 / 5.000“). Weltboss, Truhe und Lagerauftrag haben eine eigene Zeile.

## Lagerauftrag

Jedes Lager hat jeden Tag einen eigenen Auftrag: entweder **60 Monster** oder **4 Seelensteine** auf seiner Karte. Welcher
es ist, hängt vom Tag und vom Lager ab, ist also für alle gleich. Der Tag wechselt wie bei der Tagesbelohnung. Den
Fortschritt zeigt die Liste der Aufträge, solange man auf der Karte des Lagers ist (grüne Zeile wie bei den
Nebenaufgaben). Ist er erfüllt, meldet das Protokoll „✔ Abgeben beim Ältesten“. Abgeben beim Ältesten bringt
**250 Ruf und 50.000 Gold**. Danach steht im Kasten „Erledigt – morgen gibt es einen neuen Lagerauftrag.“

![Liste der Aufträge auf den Himmelsterrassen: Lagerauftrag Sonnenhof, 24 von 60 Monstern](ruf-lager/auftrag.jpg)

## Kasten beim Ältesten

Im Fenster des Ältesten der vier Lager steht unter den Aufgaben ein eigener Kasten:

- der Name des Lagers, ein Satz des Ältesten, die eigene Stufe, der Ruf bis zur nächsten Stufe und ein Balken,
- die vier Stufen mit ihrer Belohnung (erreichte mit Haken),
- der Lagerauftrag des Tages mit Balken und dem Knopf „Abgeben“,
- woher es auf dieser Karte Ruf gibt (mit dem Weltboss der Karte),
- die Stufen bei den anderen drei Lagern.

Unter Stufe 75 steht statt Auftrag und Quellen nur „Ruf gibt es ab Stufe 75.“

![Kasten beim Ältesten auf dem Sonnenhof: Geschätzt, 3.240 von 5.000, Lagerauftrag 24 von 60](ruf-lager/kasten.jpg)

## Belohnungen

### Kochrezepte (ab „Bekannt“)

Vier neue Gerichte in der Kochstelle, alle ab Kochstufe 60. Ohne den Ruf steht dort „Erst ab Ruf „Bekannt“ · Lager“
(grau, ohne Kochen). Sie zählen nicht für den Erfolg „Feinschmecker“ (der zählt weiter die neun alten Rezepte).

| Gericht | Lager | Zutaten | Wirkung (30 Minuten) |
|---|---|---|---|
| Kristallklarer Fischsud | Lichtwacht | 2 Fisch, 1 Meersalz, 1 Kräuterbund | Leben +4 %, Verteidigung +5 % |
| Mondfisch im Kräutermantel | Seelenwacht | 1 Süßwasserfisch, 2 Kräuterbund, 1 Butter | Lebensregeneration +0,4 %, Leben +4 % |
| Fischertopf der Leuchtwacht | Leuchtwacht | 2 Meeresfisch, 1 Fladenbrot, 1 Butter | Erfahrung +5 %, Leben +4 % |
| Grillplatte vom Sonnenhof | Sonnenhof | 1 Fisch, 2 Wildfleisch, 1 Kräuterbund | Erfahrung +4 %, Verteidigung +5 % |

![Kochstelle: die vier Gerichte der Lager, der Fischertopf noch gesperrt](ruf-lager/kochen.jpg)

### Färbungen (ab „Geschätzt“)

Vier neue Färbungen für Ewig-Ausrüstung beim Veredler. Ohne den Ruf haben sie ein Schloss, der Knopf „Färben“ ist aus
und darunter steht, was fehlt. Gefärbte Teile kommen wie alle anderen in die Garderobe.

| Färbung | Grundton | Glanz | Lager |
|---|---|---|---|
| Kristallglanz | `#3a9ab8` | `#e8fbff` | Lichtwacht |
| Mondsilber | `#8890aa` | `#f2f4ff` | Seelenwacht |
| Küstennebel | `#4a6a70` | `#c8dce0` | Leuchtwacht |
| Morgenrot | `#b8482a` | `#ffd890` | Sonnenhof |

![Veredler, Färben: Morgenrot gewählt, Kristallglanz und Küstennebel noch gesperrt](ruf-lager/faerben.jpg)

### Haustier: Sonnenlöwenjunges

Wer bei allen vier Lagern „Verbündet“ ist, bekommt das Sonnenlöwenjunge (Banner „Neues Haustier!“). Ein eigenes, kleines
Löwenjunges mit Mähne, goldenem Fell und Quaste am Schwanz, in 2D und 3D (kein verkleinerter Sonnenlöwe). Bonus: Gold von
Monstern, auf Stufe 20 +10 %. In der Sammlung steht bis dahin „Ruf: Verbündet bei allen vier Lagern“ und
„Lager verbündet 2 / 4“.

### Titel und Erfolge

Neue Gruppe „Ruf“ in den Erfolgen:

| Erfolg | Bedingung | Punkte | Titel |
|---|---|---:|---|
| Gern gesehen | bei einem Lager „Bekannt“ | 10 | – |
| Hüter von Lichtwacht | 10.000 Ruf bei Lichtwacht | 25 | Hüter von Lichtwacht |
| Hüter von Seelenwacht | 10.000 Ruf bei Seelenwacht | 25 | Hüter von Seelenwacht |
| Hüter von Leuchtwacht | 10.000 Ruf bei Leuchtwacht | 25 | Hüter von Leuchtwacht |
| Hüter des Sonnenhofs | 10.000 Ruf beim Sonnenhof | 25 | Hüter des Sonnenhofs |
| Freund der vier Lager | bei allen vier Lagern „Verbündet“ | 30 | – |
| Hüter der vier Lager | bei allen vier Lagern „Hüter“ | 60 | Hüter der vier Lager |

## Wie lange dauert das?

Grob geschätzt: Auf Seelenhain, Nebelküste und Himmelsterrassen gibt es kaum Monster, aber überall Seelensteine; wer dort
eine Stunde lang Steine zerstört (etwa 25), bekommt rund 500 Ruf. Im Kristallabgrund kommt etwa gleich viel über Monster
zusammen. Mit Lagerauftrag und Weltboss sind das je Lager ungefähr

| Ziel | Spielzeit |
|---|---|
| Bekannt (Rezept) | etwa 1 Stunde |
| Geschätzt (Färbung) | 3 bis 4 Stunden |
| Verbündet | 8 bis 10 Stunden |
| Hüter (Titel) | 15 bis 20 Stunden |

Das Sonnenlöwenjunge braucht also bei allen vier Lagern zusammen etwa 35 bis 40 Stunden, die vier Hüter-Titel etwa das
Doppelte. Wer nur die Lageraufträge macht (250 Ruf und das, was der Auftrag selbst bringt), braucht für „Verbündet“ bei
einem Lager gut zwei Wochen.

## Technik

- **Spielstand:** `p.ruf = { w: { lager: Ruf }, tag: Tag, a: { lager: Fortschritt des Auftrags }, ab: { lager: 1 } }`
  (in `SAVE_FIELDS`). Beim Laden geprüft: nur bekannte Lager, Werte 0 bis 10.000, an einem neuen Tag beginnen Auftrag
  und Abgabe von vorn. Lesen (`rufWert`, `rufStufeBei`, `rufZahl`) fasst den Spielstand nicht an.
- **Quellen:** `js/ruf.js` legt sich um `questEvent` (Monster und Steine, auch bei Siegen der Gruppe), `weltbossLoot`
  (Weltboss der Karte) und `schatzTruhe` (Truhe, Wächter, Gewölbe). Fehler darin stören den Sieg nie (eigenes
  `try`). Welches Lager: `zoneAt` des Monsters (bei Dungeons die Karte des Eingangs), für Truhen `mapOfTile`.
- **Lagerauftrag:** Art aus einer Prüfsumme von Tag und Lager (`rufHash`), Zeile in der Auftragsliste über
  `aufgTrackRows`, Abgabe im Fenster des Ältesten (`ui.renderElder` wird um den Kasten ergänzt).
- **Sperren:** `kochKochen` und `kochRender` (`js/kochen.js`) fragen `rufRezeptFrei`, `e80Faerben` und `e80DyeHtml`
  (`js/endgame80.js`) fragen `rufFarbeFrei`. Gesperrt ist nur, was ein Feld `ruf` hat; alle alten Rezepte und Färbungen
  bleiben wie sie sind.
- **Haustier:** `fund: { art: 'ruf' }`, vergeben von `rufTierPruefen` beim Aufstieg auf „Verbündet“ und beim Öffnen des
  Kastens (für Spielstände, die schon vorher alle vier hatten). Bilder in `bilder/haustiere/sonnenjunges.webp` und
  `sonnenjunges-d.webp` (mit `tools/haustier-bilder.js` aus dem 3D-Modell).
- **Übersetzung:** alle Texte in allen 14 Sprachen (63 neue Einträge; „Ruf“: Reputation, Réputation, Reputación,
  Reputazione, Reputacja, Reputatie, Reputação, İtibar, Reputasi, Репутация, Danh vọng, 声望, 評判, 평판). „Nächste
  Stufe“ und der Name der Stufe stehen in eigenen Textknoten: am Stück hielte der Übersetzer „Stufe:“ für einen Namen
  („Next Stufe:“).

## Tests

- **Ablauf** (`ruftest.js`, 2D, feste Spielschritte): Tabellen (vier Lager, 12 Färbungen davon 4 mit Ruf, 13 Rezepte
  davon 4, Haustier, sieben Erfolge, Spielstand, Ratgeber), Kasten beim Ältesten von Seelenwacht und kein Kasten beim
  Ältesten der ersten Karte, Monster +1, Elite +5, Stein +20, keine Punkte für Boss, Stufe 65, fremde Karte, Wächter und
  Spieler unter 75, Lagerauftrag 0/4 bis 4/4 mit Abgabe (+50.000 Gold, +250 Ruf, Banner, kein zweites Mal, Zeile weg),
  Weltboss +150 mit Aufstieg auf „Bekannt“ und neuem Rezept, Gewölbe +120 und keine Punkte für Truhen anderswo, Rezept-
  und Färbesperre vorher und nachher, Haustier beim letzten Punkt, Erfolge und Titel, Grenze 10.000, Speichern und ein
  kaputter Spielstand. Keine Fehler auf der Seite.
- **Sprachen** (`rufen.js`): Kasten, Erfolge, Haustier, Sperrtexte und Protokollzeilen auf Englisch, Japanisch und
  Chinesisch.
- **Bilder** (`rufbilder.js`, 3D und 2D): die Bilder in dieser Datei.
