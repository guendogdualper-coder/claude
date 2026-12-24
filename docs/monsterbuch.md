# Monsterbuch (seit 16.06)

Endgame-Idee 2 von 7 aus der Liste in `docs/endgame-langzeit.md` (Abschnitt 16). Ein langes Sammelziel für Stufe 80,
das ganz allein funktioniert: Jede Monsterart der offenen Welt hat eine Seite im Buch, die sich mit den eigenen Siegen
füllt. Dazu kommt ein kleiner Bonus gegen die Familie der Art und ein Titel für jedes volle Kapitel.

Code: `js/monsterbuch.js` (eigene Datei, nach `kochen.js` geladen) und eine Zeile in `questEvent` (`js/quests.js`).

![Monsterbuch, Kapitel Sonnenwiesen](monsterbuch/seite.jpg)

## Was man sieht

Charakterfenster → **Sammlung** → **Monsterbuch** (neben Garderobe und Emotes).

- Oben stehen die Seiten (aufgedeckt / alle), Kenner und Meister, darunter die Regeln in drei Zeilen.
- Darunter liegen die zwölf Kapitel als Knöpfe mit „Meister / Arten“. Ein volles Kapitel hat einen Stern. Beim Öffnen
  ist das Kapitel der Karte gewählt, auf der die Figur steht; außerhalb der Wildnis ist es das erste unvolle Kapitel.
- Jede Art ist eine Karte mit Bild. Unbekannte Arten (unter 10 Siegen) sind ein schwarzer Umriss mit „???“ und
  „3 / 10 Siege“. Nachtwesen tragen einen Mond (☾).
- Aufgedeckte Seiten zeigen Name, Stufe, Familie (Tiere, Menschen, Orks und Riesen, Untote und Geister, Teufel und
  Dämonen), Angriffsart (Nahkampf, Fernkampf, Magie), Gebiet, Stufe im Buch, Bonus und den Fortschritt zur nächsten Stufe.
- Der Reiter „Monsterbuch“ zeigt mit einer Zahl, wie viele neue Stufen seit dem letzten Blick dazugekommen sind.
- Die Bilder kommen aus dem Wiki (`wiki/bilder/monster-<art>.webp`, 256 × 256, je etwa 7 KB). Ohne Netz oder in einer
  App ohne Wiki bleibt der Platz leer.

| Siege | Stufe | Bonus gegen die Familie |
|---|---|---|
| 10 | Entdeckt | – (die Seite ist aufgedeckt) |
| 100 | Kenner | +2 % Schaden |
| 500 | Meister | +4 % Schaden und +4 % Abwehr |

Meldungen: „Monsterbuch · Neue Seite · Wolf“, „Monsterbuch · Kenner · Wolf · +2 % Schaden“, bei Meister dazu ein Banner.

## Kapitel

Ein Kapitel ist eine Karte. Bis Stufe 49 hat jede Seite ihre eigenen Karten. Die Schattenkarten spiegeln die Lichtkarten
derselben Stufe, deshalb hat jede Seite gleich viele Arten. Ab Stufe 50 sind die Karten gemeinsam. Der Seelenhain (Map 17)
hat nur Arten des Kristallabgrunds und darum kein eigenes Kapitel. Eine Art steht nur im ersten Kapitel, in dem sie
vorkommt; das betrifft etwa den Leerenwolf, der nachts auch auf den Himmelsterrassen läuft. Der Name ist das Gebiet, wenn
die Karte nur eines hat (Sonnenwiesen statt der Stadt Kazehana), sonst die Karte.

| Kapitel | Licht | Schatten | Arten (davon nachts) | Titel |
|---|---|---|---|---|
| 1 | Sonnenwiesen (Map 1) | Dämmerwiesen (Map 11) | 8 (2) | Wolfsbann |
| 2 | Dunkelwald (4) | Aschewald (12) | 8 (2) | Waldläufer |
| 3 | Rostschlucht (5) | Knochenwüste (13) | 7 (2) | Skorpionjäger |
| 4 | Ödland (6) | Blutsteppe (14) | 6 (2) | Ogertöter |
| 5 | Frostgipfel (7) | Nachtfrost (15) | 7 (2) | Frostbezwinger |
| 6 | Schlangental (2) | Schattenklippen (16) | 10 (2) | Schlangenbändiger |
| 7 | Totenmoor (8) | gemeinsam | 6 (2) | Moorwächter |
| 8 | Donnerklamm (3) | gemeinsam | 9 (2) | Titanenbrecher |
| 9 | Feuerberg (9) | gemeinsam | 6 (2) | Drachentöter |
| 10 | Kristallabgrund (10) | gemeinsam | 8 (2) | Abgrundwächter |
| 11 | Nebelküste (18) | gemeinsam | 3 | Nebelläufer |
| 12 | Himmelsterrassen (19) | gemeinsam | 3 | Sonnenjäger |

Zusammen 81 Arten je Seite (115 verschiedene über beide Seiten). Das ganze Buch auf Meister braucht 40.500 Siege. Seltene
Arten wie Mammut oder Hirsch stehen nur fünfmal auf ihrer Karte; für sie dauert Meister am längsten. Das ist gewollt, denn
das Buch ist ein Langzeitziel.

## Regeln

- **Zählen:** jeder Sieg mit Anspruch auf Belohnung (`rewardKill` → `questEvent('kill')` → `mbuchSieg`). Das gilt allein,
  als Host und als Mitspieler, in der Gruppe nur für Beteiligte (`netEligible`). Gezählt wird nur die Art selbst. Kopien in Instanzen, Turm und Riss zählen nicht, ebenso Bosse, Seelensteine und Spieler. Die Zählung
  beginnt mit 16.06 bei null, weil ältere Spielstände nur die Gesamtzahl der Siege kennen.
- **Familie:** die Art selbst, wenn sie im Buch steht, sonst die erste Buchart in ihrer Aussehen-Kette (`look`). So gilt
  der Bonus für die Glutkatze auch gegen die Kesselkatze der Instanz und für die Sumpfhexe gegen den Verdammten Hexer
  im Turm. Schattenarten haben eigene Seiten, weil sie selbst im Buch stehen.
- **Schaden:** über `kindDmgBonus`, also wie „Stark gegen …“ in `hitMonster` (zusammen mit „Stark gegen Monster“). Er
  gilt nur für die eigene Figur. Begleiter rechnen mit eigenen Werten, Diener und Haustiere treffen als Verbündete ohne
  diesen Bonus.
- **Abwehr:** über `attackResist`, solange `damagePlayer` einen Monstertreffer rechnet. Sie zählt wie die Abwehr je
  Angriffsart und hat dieselbe Untergrenze: zusammen mit Schadensreduktion höchstens 60 % weniger Schaden.
- **Nie** gegen Bosse aller Art (`boss`, `raid`, `raidBoss`, `crystal`, `weltboss`, `inst`), Seelensteine und Spieler.
- **Spielstand:** `p.mbuch = { k: { art: Siege }, neu: neue Stufen seit dem letzten Blick }` über `SAVE_FIELDS`.

## Erfolge und Titel

Neuer Bereich „Monsterbuch“ in den Erfolgen (`erfolge.js`), 14 Einträge:

| Erfolg | Bedingung | Punkte | Titel |
|---|---|---|---|
| Erste Seiten | 25 Seiten aufgedeckt | 10 | – |
| Monsterbuch · <Kapitel> (12×) | alle Arten des Kapitels auf Meister | 20 (Kapitel 1–6), 30 (7–12) | je einer, siehe oben |
| Das ganze Buch | alle 81 Arten auf Meister | 100 | Meister des Monsterbuchs |

Name und Anzahl der Arten hängen von der Seite ab (Monsterbuch · Sonnenwiesen oder Monsterbuch · Dämmerwiesen). Darum
sind `name` und `need` in diesen Einträgen Getter. Die Titel passen zu beiden Seiten.

![Erfolge im Bereich Monsterbuch](monsterbuch/erfolge.jpg)

## Übersetzungen

34 neue Einträge in allen 14 Wörterbüchern (`tools/sprachen/spalten.js` mit `+Schlüssel`-Zeilen). Englisch heißt das Buch
„Bestiary“. Die Zeilen sind aus Teilen mit „ · “ gebaut, damit Namen von Monstern und Gebieten die vorhandenen Einträge
nutzen. Geprüft mit `trtest.js` (en, fr, ja).

## Geprüft

Prüfskript `bosstest/mbtest.js` im Scratchpad (echtes Spiel, Stufe 80, Krieger, Licht):

- Kapitel: 81 Arten je Seite, 115 über beide.
- Familien: `i_glutkatze` → Glutkatze, `turm_hexer` → Sumpfhexe, `wb_kristall` → Kristallgolem (ohne Bonus, Weltboss),
  `ignar` → keine.
- Bonus gegen den Wilden Hund nach 0, 100 und 500 Siegen über `questEvent`: 0 / 0,02 / 0,04. Die Kesselkatze bekommt
  0,04 nach 500 Glutkatzen, der Wolf 0. Die Kopie zählt nicht mit.
- Abwehr: `attackResist` 0,04 gegen den Hund, 0 gegen den Wolf und ohne Angreifer. Ein echter Treffer über `damagePlayer`
  mit 1000 Schaden kostet 960 Leben vom Hund und 1000 vom Wolf.
- Meldungen bei 10, 100 und 500 Siegen. Kapitel 1 voll ergibt den Erfolg „Monsterbuch · Sonnenwiesen“ mit Titel
  „Wolfsbann“ über der Figur. Auf der Schattenseite heißt er „Monsterbuch · Dämmerwiesen“.
- Speichern: `mbuch` steht im Spielstand.
- Seite: 8 Karten, alle 8 Bilder geladen. Keine Seitenfehler und keine Konsolenfehler.
- Die drei Rauchtests (3D normal, 3D Schulter, 2D) laufen sauber.
