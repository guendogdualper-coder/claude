# Haustier-Expeditionen (seit 16.08)

Endgame-Idee 3 von 7 aus der Liste in `docs/endgame-langzeit.md` (Abschnitt 16). Ein eigenes Haustier geht für 1, 4
oder 8 Stunden auf Expedition. Die Zeit läuft über die Uhr des Geräts weiter, auch wenn das Spiel zu ist. Zurück bringt
das Tier Gold, Seelensplitter und Monster-Teile, manchmal Ätherkerne oder Juwelen und ganz selten ein Ei mit einem neuen
Haustier.

Code: `js/expeditionen.js` (eigene Datei, nach `schatzkarten.js` geladen). Die Datei baut sich in den Reiter
„Haustiere“ (`js/haustiere.js`) ein und sperrt `hstRufen` für Tiere, die unterwegs sind.

![Reiter Haustiere: Steckbrief mit Losschicken, darunter die Expeditionen](haustier-expeditionen/seite.jpg)

## Regeln

- **Ab Stufe 10.** Darunter steht im Steckbrief nur „Expeditionen ab Stufe 10“.
- **Plätze:** einer, ab 4 Haustieren zwei, ab 8 drei. Jedes Tier kann nur einmal gleichzeitig unterwegs sein.
- **Dauer:** 1, 4 oder 8 Stunden. Die Beute zählt 1, 3 und 5 Einheiten. Wer oft vorbeischaut, holt mit kurzen
  Expeditionen etwas mehr. Die lange Expedition bringt öfter Eier.
- **Das gerufene Tier** verlässt einen beim Losschicken. Sein Bonus fällt dann weg. Der Steckbrief sagt das vorher.
- **Tiere auf Expedition** lassen sich nicht rufen. Auf ihrer Karte steht „Unterwegs“ statt „Rufen“. Ein Klick auf
  „Rufen“ von anderswo meldet „Dieses Tier ist auf Expedition.“
- **Zurückrufen** geht jederzeit mit zwei Klicks („Zurückrufen“, dann „Wirklich? Ohne Beute“). Das Tier kommt sofort
  zurück, ohne Beute.
- **Offline:** Start und Ende stehen als Uhrzeit im Spielstand. Wer das Spiel nach Ablauf öffnet, bekommt die Meldung
  „Expedition zurück · Name · Charakterfenster → Haustiere“ mit einer Glocke. Am Reiter zählt die Zahl fertige
  Expeditionen mit.
- **Uhr zurückgestellt:** Das Ende rückt höchstens auf die volle Dauer ab jetzt. Ein Vorstellen der Uhr lässt sich ohne
  Server nicht erkennen. Das gilt wie bei den anderen Tages- und Zeitfunktionen.
- **Gleiche Beute nach Neuladen:** Beim Losschicken wird ein Würfel gespeichert. Die Beute entsteht erst beim Abholen,
  aber immer aus diesem Würfel. Neuladen vor dem Abholen ändert also nichts.
- **Hinweis:** Einmal je Figur ab Stufe 10 kommt die Meldung „Neu · Haustier-Expeditionen · Charakterfenster →
  Haustiere“.

## Beute

Die Menge richtet sich nach der Stufe der Figur beim Losschicken (L), der Dauer (Einheiten u) und der Stufe des Tiers.
Jede Tierstufe über 1 bringt +2,5 % (Stufe 20: × 1,475).

| Beute | Menge |
|---|---|
| Gold | Grundgold eines Kills (3,5 × L + 20) × 30 × u, gestreut 85–115 %. „Mehr Gold“ zählt nicht, das gilt nur für Monster. |
| Seelensplitter | 1,5 × u, zufällig gerundet |
| Monster-Teile | 2–3 × u, höchstens zwei Arten |
| Ätherkern | ab Stufe 45: Chance 4 % / 15 % / 30 % (1 / 4 / 8 Std.) |
| Juwel | auf Stufe 80: Chance 1 % / 4 % / 10 %, ein Viertel davon Stufe II |
| Ei | Chance 0,15 % / 0,8 % / 2 % |
| Erfahrung für das Tier | 50 / 180 / 320 |

- **Monster-Teile** sind die, die die angelegte Ausrüstung beim Schmied als Nächstes braucht (`upgradeMaterial`). Nicht
  dazu zählen Endboss-Teile legendärer Stücke und Teile, die schon +20 sind. Braucht die Ausrüstung noch keine, kommen
  die Teile der Gegenstandsstufe zur eigenen Stufe. Die Schattenseite bekommt ihre eigenen Teile (`addMobMat` mit
  `matForSide`).
- **Ei:** Es schlüpft ein normales Haustier, das man noch nicht hat. Mini-Bosse gibt es nur bei ihrem Boss,
  das Sonnenlöwenjunge nur von den vier Lagern (seit 16.96, `docs/ruf-lager.md`). Es erscheint das Banner „Neues Haustier!“. Hat man alle normalen Tiere, gibt das Ei 400 Erfahrung für das Tier.
- **Erfahrung** geht an das Tier, das unterwegs war, auch wenn ein anderes gerufen ist. Steigt es auf, kommt das
  gewohnte Banner.

### Was jede Art besser kann

Nach dem Bonus des Tiers:

| Bonus | Unterwegs | Wirkung |
|---|---|---|
| Gold (Fuchsjunges) | Bringt mehr Gold | Gold × 1,5 |
| Splitter (Laternenkäfer) | Bringt mehr Seelensplitter | Splitter × 1,6 |
| Stein, Boss (Kristallgeist, Mini-Varnhal, Mini-Aurun, Mini-Helyra) | Findet öfter Ätherkerne | Kern-Chance × 2. Unter Stufe 45 gibt es stattdessen mehr Monster-Teile. |
| Erfahrung (Eulenküken, Mondmotte) | Lernt unterwegs mehr | Tier-Erfahrung × 1,5 |
| Tempo (Schneehase) | Findet öfter ein Ei | Ei-Chance × 2 |
| alle anderen | Bringt mehr Monster-Teile | Teile × 1,5 |

### Gemessen

Mittelwerte über 3000 Würfel je Fall, Stufe 80, Tier auf Stufe 1:

| Fall | Gold | Splitter | Teile | Ätherkern | Juwel | Ei | Tier-EP |
|---|---:|---:|---:|---:|---:|---:|---:|
| Igelchen 1 Std. | 9.000 | 1,5 | 3,7 | 0,04 | 1 % | 0 % | 50 |
| Igelchen 4 Std. | 27.000 | 4,5 | 11,2 | 0,15 | 3,9 % | 0,6 % | 180 |
| Igelchen 8 Std. | 45.000 | 7,5 | 18,8 | 0,29 | 9,2 % | 1,7 % | 320 |
| Igelchen 8 Std., Tier auf Stufe 20 | 66.400 | 11,1 | 27,7 | 0,44 | 13,9 % | 1,7 % | 320 |
| Fuchsjunges 8 Std. | 67.500 | 7,5 | 12,5 | 0,29 | 9,2 % | 1,7 % | 320 |
| Laternenkäfer 8 Std. | 45.000 | 12 | 12,5 | 0,29 | 9,2 % | 1,7 % | 320 |
| Kristallgeist 8 Std. | 45.000 | 7,5 | 12,5 | 0,6 | 9,2 % | 1,7 % | 320 |
| Eulenküken 8 Std. | 45.000 | 7,5 | 12,5 | 0,29 | 9,2 % | 1,7 % | 480 |
| Schneehase 8 Std. | 45.000 | 7,5 | 12,5 | 0,29 | 9,2 % | 3,8 % | 320 |
| Igelchen 8 Std., Stufe 10 | 8.250 | 7,5 | 18,8 | – | – | 1,7 % | 320 |
| Igelchen 8 Std., Stufe 45 | 26.600 | 7,5 | 18,8 | 0,29 | – | 1,7 % | 320 |

Zum Vergleich: Eine Stunde Farmen bringt auf Stufe 80 etwa 200.000 Gold (`docs/gold-beute.md`). Drei Expeditionen
über Nacht mit 8 Stunden bringen 135.000 bis 200.000 Gold, je nach Tierstufe. Das ist etwa eine Stunde Farmen, als
Bonus für die Zeit ohne Spiel.

## Oberfläche

Alles steht im Reiter „Haustiere“ des Charakterfensters:

- **Steckbrief:** Unter dem gewählten Tier steht, was es unterwegs besser kann. Darunter folgen die Knöpfe
  „Losschicken: 1 Std. · 4 Std. · 8 Std.“. Sind alle Plätze belegt, sind die Knöpfe grau mit dem Hinweis „Alle Plätze
  sind belegt.“. Ist das Tier unterwegs, steht dort „Unterwegs“ mit der Restzeit, und wenn es zurück ist, „Abholen“.
- **Abschnitt „Expeditionen“** zwischen Steckbrief und Tieren. Er zeigt die Plätze (z. B. „Plätze: 1 / 3“) und eine
  Karte je Expedition mit Bild, Stufe, Dauer, Balken und Restzeit („noch 2 Std. 13 Min.“). Fertige Karten sind golden
  und haben den Knopf „Abholen“. Freie Plätze sind gestrichelt, gesperrte zeigen „Ab 4 Haustieren“ und „Ab 8
  Haustieren“. Ab zwei fertigen Expeditionen gibt es „Alle abholen“.
- **Restzeit und Balken** laufen bei offenem Fenster jede Sekunde mit. Wird eine Expedition fertig, zeichnet sich die
  Seite neu.
- **Tierkarten:** Tiere auf Expedition haben ein blasses Bild und das Schild „Unterwegs“.

![Tierkarten mit „Unterwegs“](haustier-expeditionen/tiere.jpg)

## Erfolge und Titel

Neuer Bereich „Haustiere“ in den Erfolgen (`erfolge.js`):

| Erfolg | Bedingung | Punkte | Titel |
|---|---|---|---|
| Erste Reise | eine Expedition abholen | 5 | – |
| Reiseleiter | 25 Expeditionen | 15 | – |
| Weltenbummler | 100 Expeditionen | 30 | Weltenbummler |
| Nestfund | ein Ei auf einer Expedition finden | 20 | Nesthüter |

![Erfolge im Bereich Haustiere](haustier-expeditionen/erfolge.jpg)

## Spielstand

`p.hexp` (`SAVE_FIELDS`) hat diesen Aufbau:

```
{ l: [{ id, h, t0, t1, L, s }], n, e, tipp }
```

| Feld | Bedeutung |
|---|---|
| `l` | laufende und fertige Expeditionen |
| `id` | das Tier |
| `h` | Stunden |
| `t0`, `t1` | Start und Ende in Millisekunden |
| `L` | Stufe der Figur beim Losschicken |
| `s` | Würfel |
| `n` | abgeholte Expeditionen |
| `e` | gefundene Eier |
| `tipp` | Hinweis schon gezeigt |

Ungültige Einträge fallen beim Laden weg: unbekannte oder nicht besessene Tiere, doppelte Tiere, falsche Dauer.

## Übersetzungen

45 Einträge in allen 14 Wörterbüchern (`tools/sprachen/spalten.js`). „noch {0} Std.“, „noch {0} Min.“ und „{0} Std.“
gab es bisher nur auf Englisch, jetzt in allen Sprachen. Meldungen sind aus Teilen mit „ · “ gebaut, damit die
Tiernamen die vorhandenen Einträge nutzen. Englisch heißt es „Expeditions“, die Plätze „Slots:“. Geprüft mit
`trtest.js` (en, ja, zh) und im Spiel auf Englisch.

## Geprüft

Prüfskript `bosstest/hxtest.js` im Scratchpad, im echten Spiel mit einem Krieger auf Stufe 80 (3D auf Deutsch, 2D auf
Englisch):

- **Plätze:** 1 mit einem Tier, 2 mit vier, 3 mit acht.
- **Kein Losschicken** in diesen Fällen: Figur unter Stufe 10, ein Tier zweimal, falsche Dauer, ein Tier, das man nicht
  hat, alle Plätze voll.
- **Gerufenes Igelchen losgeschickt:** Es war nicht mehr gerufen, und „Stark gegen Monster“ fiel von 1 % auf 0.
  „Rufen“ ging nicht und brachte die Meldung.
- **Restzeit:** Die Texte stimmten von „noch 1 Min.“ bis „noch 2 Std. 13 Min.“. Eine Expedition, die in 3 Sekunden
  endete, wurde gemeldet, die Seite zeichnete sich neu, und „Alle abholen“ erschien.
- **Abholen:** genau die vorher berechnete Beute, zum Beispiel 9.300 Gold, 1 Splitter, 4 Teile Steintitan und 50
  Erfahrung (Stufe 2). „Alle abholen“ holte zwei Expeditionen auf einmal.
- **Zurückrufen:** Der erste Klick zeigt „Wirklich? Ohne Beute“. Der zweite holt das Tier zurück, ohne Gold.
- **Uhr zurückgestellt** (Start 5 Std. in der Zukunft): Die Restzeit wurde auf 8 Std. gekürzt.
- **Ei:** Mit Würfel 22 schlüpfte die Mondmotte, mit Banner, „neu“-Marke und der Meldung „Expedition zurück · Schneehase
  · Ein Ei!“. Mit allen Tieren gab es stattdessen 400 Erfahrung.
- **Eulenküken:** 480 Erfahrung in 8 Stunden, von Stufe 1 auf Stufe 5.
- **Erfolge:** „Erste Reise“ und „Nestfund“ sind freigeschaltet.
- **Speichern:** `hexp` steht im Spielstand.
- **Unter Stufe 10:** kein Abschnitt, im Steckbrief „Expeditionen ab Stufe 10“.
- Keine Seitenfehler, keine Konsolenfehler. Die drei Rauchtests (3D normal, 3D Schulter, 2D) laufen sauber.
