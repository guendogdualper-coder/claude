# Inschriften: Grabsteine und Zettelpfähle (seit 16.17)

Kleine Fundstücke in der Welt, auf denen Sätze über Liebe, Glück, Hass, Abschied und Hoffnung stehen. Man liest sie im
Vorbeigehen; manche treffen genau im richtigen Moment.

## Was es gibt

| Art | Wo | Inhalt |
|---|---|---|
| Grabstein | vor jeder Stadt, bevorzugt an einem Weg (Kazehana: drei nebeneinander in den Sonnenwiesen; Dunkelwald, Schlangental, Seelenhain, Ödland und Totenmoor: zwei; sonst einer) – zusammen 26 | fester Spruch je Stein: „Hier ruht“, Name, wer sie oder er war, ein Satz |
| Zettelpfahl | in jeder Stadt einer, in Kazehana zwei (Totenmoor keiner: das Pfahldorf hat keinen freien Platz) – zusammen 19 | jedes Lesen ein anderer Gedanke aus 58 (seit 16.18; 16.17: 47); erst wenn alle gefunden sind, wiederholen sie sich |

- **Lesen:** antippen oder anklicken (bis 3,2 Kacheln sofort, sonst läuft die Figur bis vor den Stein und liest dann),
  am PC auch **F** (Sprechen) oder der Knopf **Lesen** (Handy: über dem Sprechen-Knopf; PC: unten in der Mitte mit
  Taste). Steht eine Person näher als die Inschrift, spricht F mit ihr; der Knopf „Lesen“ bleibt trotzdem da.
- **Karte:** Grabstein als Steintafel mit rundem Kopf, Zettel als Pergament mit roter Nadel. Die Zeilen blenden
  nacheinander ein (Kopf, Name, Satz, Unterschrift, Zähler). Schließen: antippen/klicken, Esc, F oder weggehen
  (mehr als 3,4 Kacheln).
- **Zähler:** „Grabsteine gelesen: n von 26“ und „Gedanken gefunden: n von 58“ (die Zahl folgt der Liste).
- **Seit 16.18:** elf weitere Gedanken über die Liebe (Nummern 47–57), alle eigene Sätze, keine bekannten Zitate.
- **Hinweis:** Über Ungelesenem steigen ab und zu ein paar Lichtpunkte auf (runde Teilchen, kein Bodenzeichen).
- **Ladebild-Tipp:** „Vor jeder Stadt steht ein Grabstein, in jeder Stadt ein Zettelpfahl …“.

## Technik (`js/inschriften.js`)

- **Platz:** Hülle um `generateWorld` (nach `stadtschmuck.js`, vor `schmuckplatz.js`). Grabsteine: feste
  Zufallsfolge je Karte (`insRng`, Startwert aus der Karten-Nummer), Abstand `half + 3` bis `half + 17` Kacheln vom
  Stadtkern, in der eigenen Kartenfläche, mindestens 12 Kacheln zum nächsten Stein; zuerst Stellen mit Weg in 3 Kacheln
  (`insAmWeg`, nicht direkt auf dem Weg), sonst irgendwo. Zettelpfähle: Ringsuche wie `spSites` (Diagonalen zuerst,
  Tore frei). Beide prüfen `spFree` (keine Mauern, Häuser, Wasser, Leute, anderer Schmuck), eine freie Lesestelle
  davor und die Sperrfläche um Brücken (`brueckenSperre` aus `schmuckplatz.js`). Alles ohne echten Zufall – alle
  Mitspieler sehen dieselben Steine.
- **Daten:** `game.world.inschriften` = `{ id: 'g0'… / 'z0'…, art: 'grab' | 'zettel', map, x, y (Pixel), n (Spruch) }`;
  dazu je ein Bauteil in `w.props` (`grabstein` mit Form `a` rund, `b` Kreuz, `c` spitz; `zettel`).
- **Aussehen:** 2D `PROP_ART`/`PROP_BOUNDS`; 3D `PROP3` (Grabstein im verwitterten Stein der Statuen über
  `bauWrap3(b, BAU3_STATUE)`, Zeilen, Moos, Blumen; Pfahl mit Satteldach, Brett, vier Zetteln mit Nadeln),
  Schatten `PROP_CASTER3`.
- **Eingabe:** `inschriftTap(clientX, clientY, wx, wy)` in `eingabe.js selectAt` nach den Teleportsteinen – in 3D
  über den Bildschirm (`v3Project`: Abstand des Fingers zur Strecke Fuß–Kopf der Inschrift), in 2D über den Boden.
  `interact` (F) ist umhüllt (`insVorNpc`: die Inschrift gewinnt, wenn sie näher ist als die nächste Person).
- **Je Bild:** `inschriftTick()` in `spiel.js` (Ankunft nach dem Hinlaufen, Karte zu beim Weggehen, Lichtpunkte).
- **Spielstand:** `p.inschriften = { g: [Grabstein-ids], z: [Pfahl-ids], s: [Nummern gefundener Gedanken] }`
  (`SAVE_FIELDS`).
- **Aufnahmen:** `INS.naechste = [Nummern]` legt die nächsten Gedanken fest (für Videos).

## Inhalte ändern

- **Grabsprüche:** `INS_GRAB` (`n` Name, `r` wer, `t` Satz, `k` bevorzugte Karte). Die Reihenfolge bestimmt die
  Verteilung: Kazehana bekommt die ersten drei, sonst erst ein Spruch mit passendem `k`, dann der nächste freie. Neue
  Steine brauchen neue Sprüche (je Stein einer, keiner doppelt).
- **Gedanken:** `INS_GEDANKEN`. Neue Sätze **hinten anhängen** – der Spielstand merkt sich die Nummern; mitten
  einfügen verschiebt sie.
- Alle Sätze sind für das Spiel geschrieben, keine bekannten Zitate. Neue Sätze vor dem Einbau kurz prüfen, ob es sie
  schon als bekanntes Zitat gibt.
- **Sprachen:** bisher nur Deutsch (die Sätze stehen nicht in `js/sprachen/*.js`). Offen: englische Fassung.

## Prüfen

Spiel in 2D und 3D starten, zu den Grabsteinen vor Kazehana gehen (Sonnenwiesen, westlich der Stadt): Antippen aus der
Nähe öffnet die Karte, Esc schließt; einen Zettelpfahl in Kazehana von weiter weg antippen – die Figur läuft hin und
liest; F schließt und öffnet wieder; der Knopf „Lesen“ erscheint in der Nähe. Danach die drei Rauchtests.
