# Meisterprüfung je Weg (seit 16.09)

Endgame-Idee 4 von 7 aus der Liste in `docs/endgame-langzeit.md` (Abschnitt 16). Allein gegen die Meister des eigenen
Weges, in einer Halle der Turnierarena: drei Kämpfe nacheinander – Schüler, Geselle, Meister. Die Gegner kämpfen mit
Klasse, Weg und Fertigkeiten der eigenen Figur. Wer den Meister besiegt, bekommt die Meisterwaffe des Weges für die
Garderobe und den Titel „Meister der Klinge“ (usw.).

Code: `js/meisterpruefung.js` (eigene Datei, nach `expeditionen.js` geladen). Die Gegner baut die Bot-Technik der
Turnierarena (`js/arena-bots.js`, `abotMake`), Halle, Countdown und Anzeige kommen aus `js/turnierarena.js`. Die Datei
legt sich um einige dieser Funktionen (siehe „Technik“) und rechnet das Ende selbst ab: keine Rangpunkte, kein Eintrag in
Rang, Saison und Siegen der Turnierarena.

![Turniermeister: Abschnitt Meisterprüfung, Schüler bestanden, nächster Gegner der Geselle](meisterpruefung/fenster.jpg)

## Ablauf

- **Start beim Turniermeister** (Stadt, Abschnitt „Meisterprüfung“ über den Rangstufen), **ab Stufe 80**. Darunter steht
  dort nur „Die Meisterprüfung öffnet sich ab Stufe 80.“
- **Drei Stufen je Weg:** Die Karten zeigen „Bestanden“, „Nächster Gegner“ oder „Gesperrt“, den Gegner und die Belohnung.
  „Antreten“ startet immer die nächste offene Stufe. Ein Weg gilt für die Figur, die ihn gerade geht: Wer beim
  Lehrmeister den Weg wechselt, beginnt dort bei Stufe 1 und kann alle Wege seiner Klasse meistern.
- **Kampf:** eine freie Halle „1 gegen 1“ der Turnierarena, fünf Sekunden Countdown („5 … 1“, darunter „Stufe 1 von 3 ·
  Schülerin Lysora“), dann „Kampf!“. Wer wartet in der Warteschlange der Turnierarena, verlässt sie dabei.
- **Zeit:** 4 Minuten Kampfzeit. Danach ist die Stufe nicht bestanden („Die Zeit ist um“).
- **Nicht bestanden** ist die Stufe auch, wenn man fällt, über „Verlassen → Ja, aufgeben“ geht oder die Halle verlässt.
  Das kostet nichts: kein Rangpunkt, keine Niederlage in der Wertung, die Figur steht wieder auf. Nach der kurzen Pause
  der Bot-Kämpfe (10 Sekunden, „Nächster Kampf in 9 s“) kann man es noch einmal versuchen.
- **Nach dem Ende** bleibt man 8 Sekunden in der Halle (Sieg: Jubelpose, goldene Funken; Niederlage: „Komm wieder, wenn
  du bereit bist.“), dann geht es zurück an den Ort vor dem Kampf.
- **Neu laden während des Kampfes:** Die Meisterprüfung legt keinen offenen Rangkampf an. Es gibt also keine Strafe, die
  Stufe ist einfach nicht bestanden.

![Kampf gegen Meister Raiden: Titel über dem Namen, Anzeige „Meisterprüfung“ links](meisterpruefung/kampf.jpg)

## Die Gegner

Alle drei sind KI-Figuren der Turnierarena mit Klasse und Weg der eigenen Figur: dieselben Fertigkeiten,
Ausrüstung, Statuspunkte, Klassensegen, Seelenstufen und Fertigkeitsstufe wie bei den Bots der Turnierarena (der eigenen
Figur nachgebaut, mit den Weg-Faktoren `ABOT.weg`), drei Lebenstränke. Ihre Rolle steht im Namen, wie bei Rollen-NPCs:

| Stufe | Name | Stärke | sagt zu Beginn |
|---|---|---|---|
| 1 | „Schüler …“ / „Schülerin …“ (zufälliger Name) | Leben und Schaden × 0,9 | „Zeig mir, was du gelernt hast!“ |
| 2 | „Geselle …“ / „Gesellin …“ | Schaden × 1, Leben × 1,12 | „Nur wer mich besiegt, darf zum Meister.“ |
| 3 | fester Meister des Weges (Tabelle unten) | Schaden × 1, Leben × 1,25, Meisterzorn | „Ich prüfe dich mit allem, was dieser Weg lehrt.“ |

- **Meisterzorn:** Fällt der Meister unter die Hälfte seines Lebens, ruft er „Jetzt kämpfe ich ernst!“, ein Banner
  „Meisterzorn! · Dein Gegner kämpft jetzt mit aller Kraft“ erscheint, Funken in seinen Farben steigen auf, und sein
  Schaden steigt auf × 1,15.
- **Der Meister** trägt die Meisterwaffe seines Weges und über dem Namen den Titel („«Meister der Klinge»“). Seine
  Ranganzeige (Rangabzeichen) fehlt, er hat ja keinen Rang.
- Die Faktoren wirken wie der Rangfaktor der Bots (`b.k` auf Leben und Schaden), dazu `b.mprHp` nur auf das Leben und
  `b.mprDmg` (Zorn) nur auf den Schaden.

![Meisterzorn bei halbem Leben](meisterpruefung/zorn.jpg)

## Belohnungen

Jede Stufe zahlt beim ersten Sieg einmal:

| Stufe | Gold | Seelensplitter | Ätherkerne | dazu |
|---|---:|---:|---:|---|
| Schüler | 60.000 | 6 | – | |
| Geselle | 120.000 | 12 | 1 | |
| Meister | 250.000 | 25 | 2 | Meisterwaffe für die Garderobe, Titel des Weges |

- **Meister erneut fordern:** Danach heißt der Knopf so. Ein Sieg bringt einmal am Tag je Weg 50.000 Gold und
  5 Seelensplitter („Jeden Tag einmal“), weitere Siege am selben Tag nur „Heute schon belohnt – morgen wieder.“ Der Tag
  ist der Kalendertag des Geräts.
- Banner: „Stufe bestanden! · Stufe 1 von 3“, beim Meister „Meisterprüfung bestanden! · Titel: Meister der Klinge“,
  beim erneuten Sieg „Sieg! · Der Meister ist erneut besiegt“, sonst „Nicht bestanden“.

![Alle drei Stufen bestanden: „Meister erneut fordern“](meisterpruefung/fenster-fertig.jpg)

## Meisterwaffe

Ein eigenes Aussehen je Weg für die Garderobe (`js/garderobe.js`), nur auf Ewig-Waffen (Stufe 80). Der Sieg über den
Meister legt es für jede Waffenart des Weges in die Sammlung: „Meisterschwert (Weg der Klinge)“, beim Weg des Leibes
zusätzlich der „Meisterzweihänder“. Schwert gilt wie in der Garderobe auch für die Axt, Zweihänder für die Streitaxt.
Die Ninja-Wege bekommen nur ihre Waffe (Dolch bzw. Bogen). Die Sammlung nimmt die Meisterwaffe auch dann auf, wenn sie
schon voll ist (800).

- **Anlegen** wie jedes andere Aussehen: Charakterfenster → Sammlung → Garderobe → Waffe. Werte, Boni und Plus bleiben.
  Mitspieler sehen die Meisterwaffe wie jedes andere Aussehen.
- **3D:** die Waffe in den Farben des Weges (dunkle Teile zur Stofffarbe, helle zum Metall, Leuchtteile zur Leuchtfarbe),
  dazu am Griff ein Ring, eine Quaste mit leuchtender Perle und ein Leuchtstein. Von weitem erkennbar: Schwert und
  Zweihänder tragen eine Leuchtrille die Klinge hinauf, Stäbe, Zepter, Sensen und Äxte drei Leuchtringe um den Schaft.
- **2D:** ein Hauch der Leuchtfarbe über der Waffe. **Symbol:** die Waffe in den Farben, dazu eine kleine Krone.
- **Name:** „Meister…“ und der Weg in Klammern (Meisterschwert, Meisterzweihänder, Meisterdolch, Meisterbogen,
  Meisterfächer, Meisterglocke, Meisterstab, Meistersense, Meisterzepter).

![Die Meisterwaffen der zwölf Wege](meisterpruefung/waffen.jpg)

| Weg | Meister | Stoff | Metall | Leuchtfarbe |
|---|---|---|---|---|
| Krieger · Klinge | Meister Raiden | `#24344e` | `#dce6f2` | `#9fd8ff` |
| Krieger · Leib | Meisterin Hagane | `#561a18` | `#9a8a80` | `#ff7a3a` |
| Ninja · Dolch | Meisterin Kage | `#1e1628` | `#77708a` | `#c47aff` |
| Ninja · Falke | Meister Takao | `#24402a` | `#c8a060` | `#a8f07a` |
| Schamane · Drache | Meister Ryu | `#6a1a14` | `#e8b850` | `#ffb43a` |
| Schamane · Heilung | Meisterin Hana | `#d8e8dc` | `#d8c070` | `#8ff0b0` |
| Nekromant · Seelen | Meister Yomi | `#123234` | `#c8d0c0` | `#6affe0` |
| Nekromant · Knochen | Meisterin Mukuro | `#3a0e12` | `#e0d6c0` | `#ff3a4a` |
| Magier · Flamme | Meisterin Homura | `#7a2a10` | `#f0c060` | `#ff8a2a` |
| Magier · Frost | Meister Fuyuki | `#2a5a7a` | `#e8f4ff` | `#bff0ff` |
| Magier · Blitz | Meisterin Inazuma | `#24205a` | `#d0d4f0` | `#fff07a` |
| Magier · Erde | Meister Daichi | `#4a3a22` | `#b88a4a` | `#e8c86a` |

![Garderobe: Waffe mit dem Aussehen „Meisterschwert (Weg der Klinge)“](meisterpruefung/garderobe.jpg)

## Titel und Erfolge

Neue Gruppe „Meisterprüfung“ in den Erfolgen (`js/erfolge.js`). Die Erfolge-Seite zeigt nur die Wege der eigenen Klasse.

| Erfolg | Bedingung | Punkte | Titel |
|---|---|---:|---|
| Prüfling | eine Stufe der Meisterprüfung bestanden | 5 | – |
| Meisterprüfung: Weg der Klinge (je Weg, 12) | Schüler, Geselle und Meister dieses Weges besiegt | 25 | Meister der Klinge (usw.) |
| Großmeister | die Meisterprüfung in jedem Weg der eigenen Klasse bestanden | 50 | Großmeister |

Die Titel: Meister der Klinge, des Leibes, des Dolches, des Falken, des Drachen, der Heilung, der Seelen, der Knochen,
der Flamme, des Frosts, des Blitzes, der Erde. Man wählt sie wie die anderen Titel auf der Erfolge-Seite.

## Messung: wie schwer?

Gemessen mit einer einfachen Spieler-KI (wie in `docs/pvp-bots.md`: Buffs zuerst, dann die stärkste bereite Fertigkeit,
die Ulti, Lebenstrank unter 40 %, sonst Grundangriff; läuft heran, weicht nicht aus). Die Testfigur hat denselben
Aufbau wie ihr Gegner: Ewig-Ausrüstung +7 in allen Plätzen, Statuspunkte im Hauptwert, Klassensegen, Fertigkeiten auf
Stufe 24, drei Lebenstränke. Gegen gleich starke Bots gewinnt diese Art KI gut die Hälfte (`docs/pvp-bots.md`: etwa
62 %). Ein Mensch weicht aus und nutzt die Halle, er gewinnt öfter.

Je Weg und Stufe zwei Kämpfe, alle 12 Wege (Siege der Spieler-KI):

| Klasse | Wege | Schüler | Geselle | Meister |
|---|---|---:|---:|---:|
| Krieger | Klinge, Leib | 4 / 4 | 1 / 4 | 0 / 4 |
| Ninja | Dolch, Falke | 4 / 4 | 3 / 4 | 2 / 4 |
| Schamane | Drache, Heilung | 4 / 4 | 2 / 4 | 1 / 4 |
| Nekromant | Seelen, Knochen | 2 / 4 | 2 / 4 | 2 / 4 |
| Magier | Flamme, Frost, Blitz, Erde | 6 / 8 | 2 / 8 | 2 / 8 |
| **gesamt** | 12 | **20 / 24 (83 %)** | **10 / 24 (42 %)** | **7 / 24 (29 %)** |

- Die ersten Werte (Geselle Leben × 1,35, Meister Schaden × 1,06, Leben × 1,8, Zorn × 1,2) waren viel zu hart: Der Meister
  hatte am Ende eines verlorenen Kampfes noch über die Hälfte seines Lebens. Lebenstränke heilen bei beiden gleich viel
  (3 × 3.145), darum wirkt mehr Grundleben schwächer als gedacht, mehr Schaden aber voll.
- Die Unterschiede zwischen den Wegen (Falke, Knochen, Heilung und Erde für die Test-KI leicht, Seelen schwer) kommen
  aus der Bot-Technik und den Weg-Faktoren der Turnierarena, nicht aus der Meisterprüfung. Bei zwei Kämpfen je Feld ist
  ein einzelnes Feld kaum aussagekräftig; die Summen zeigen die Stufen.
- Die Kämpfe dauerten meist 25–50 Sekunden, der längste 143 Sekunden. Die 4 Minuten reichen also, verhindern aber
  endlose Kämpfe (zwei Heiler).

## Technik

- **Spielstand:** `p.mpr = { w: { 'krieger:0': bestandene Stufen 0–3 }, tag: { 'krieger:0': JJJJMMTT der letzten
  Tagesbelohnung }, n: Siege insgesamt }` (in `SAVE_FIELDS`, beim Laden geprüft: nur bekannte Wege, Zahlen 0–3).
- **Meisterwaffe:** Garderobe-Farbe `m<Klasse><Weg>`, Schlüssel z. B. `waffe:sword:9:mkrieger0`. `gdLies` erkennt diese
  Schlüssel (auch die von Mitspielern), `gearHue` liefert die Farben, `itemName` den Namen, `drawItemArt` das Symbol.
  `drawPlayer` und `drawWeaponSprite` färben die 2D-Waffe, `playerConfig3` und `weapon3` bauen die 3D-Waffe (Schlüssel
  `~m:<Farbe>|` im 3D-Merkmal `v80`, damit der Figuren-Cache sie trennt).
- **Kampf:** `mprStart` baut wie `abotStart` einen Kampf mit einem Bot (Modus „r1“, eigene Kennung, `M.mpr`) und ruft
  `pvpOnMatch`. Während des Kampfes heißt der Modus „Meisterprüfung“. Eingriffe in fremde Funktionen (jeweils nur für
  `M.mpr`): `abotEnd` (eigenes Ende `mprEnde` statt `pvpOnEnd`), `pvpLeave` (Aufgeben ohne Strafe), `abotStats` /
  `abotOut` (Leben- und Zornfaktor), `pvpTick` (Countdown, Zorn), `pvpHud` (Text „Ja, aufgeben“, ohne „gegen Bots“),
  `pvpLabelInfo` (kein Rangabzeichen), `abotCleanup` (Modusname zurück), `pvpRenderMaster` (Abschnitt im Fenster).
- **Übersetzung:** alle Texte in allen 14 Sprachen. Rollen stehen vor dem Namen („Meisterin Homura“ → „Maître Homura“),
  Sprechblasen werden beim Setzen übersetzt.

## Tests

- **Ablauf** (`mptest.js`, 2D und 3D, feste Spielschritte): Fenster beim Turniermeister (drei Karten, Belohnungen,
  Knopf, vor den Rangstufen), Start (Name, Halle, Modusname, kein offener Rangkampf), Countdown-Banner, Sieg Stufe 1
  (60.000 Gold, Stufe 1 bestanden, Rangwerte unverändert, zurück in der Stadt, Modusname zurück, Pause), Sperre in der
  Pause, Niederlage Stufe 2 („Du bist gefallen.“, Figur steht wieder), Sieg mit Ätherkern, Meister (Name, Titel,
  Meisterwaffe, kein Rangabzeichen), Zorn (Banner, Sprechblase, Schaden × 1,15), Sieg (250.000 Gold, Garderobe-Schlüssel,
  Name, Symbol, Erfolg), erneuter Sieg am selben Tag (kein Gold) und am nächsten Tag (50.000 Gold), Aufgeben, Zeit um,
  Rangwerte am Ende unverändert, Meisterwaffe anlegen (3D-Schlüssel), Erfolge-Seite (eigener Weg, fremde Klassen
  ausgeblendet, Titel wählbar). Keine Fehler auf der Seite.
- **Bilder** (`mpbild.js`): jede Meisterwaffe aller 12 Wege im 3D-Figurenbild aus drei Richtungen, neben der Waffe ohne
  Meister-Aussehen.
- **Schwierigkeit** (`mpkampf.js`): die Messung oben.
- **Übersetzung:** alle neuen Texte mit `tools/sprachen/trtest.js` in allen Sprachen geprüft.
