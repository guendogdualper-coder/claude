# Begleiter für Gruppeninhalte

Wunsch: „Es sind noch wenige Spieler online. Gruppeninhalte sollen deshalb auch allein spielbar sein: KI-Begleiter
füllen die Gruppe auf.“ Code: `js/begleiter.js` (eine Datei, alles über Wrapper), Texte für die Übersetzung:
`neue-texte-begleiter.json` (seit 15.92 dazu `neue-texte-begleiter2.json`).

## Kurzfassung

- Begleiter gibt es in **Dungeons** (auch über Risse), den **Endboss-Hallen** der Karten, den **Instanzen** (Lv 60
  und Lv 80, Fünfergruppe), im **Höllenthron** (bis 7) und im **Turm der Verdammten** (höchstens 4 Begleiter).
- **Nur allein:** Ist man in einer Gruppe mit echten Spielern (`game.party` mit mindestens zwei Mitgliedern) oder steht
  ein echter Spieler im selben Inhalt (länger als 3 s), gehen die Begleiter.
- Aufgefüllt wird bis zur **Gruppengröße** des Inhalts: 4 Begleiter (Dungeon, Endboss, Instanz, Turm), 6 im Höllenthron.
- Rollen **Tank, Heiler, Schaden**: automatisch passend zur eigenen Rolle (die Rolle aus dem Gruppenfinder, Vorschlag
  nach Weg) oder selbst gewählt (Zähler je Rolle; fehlende Plätze werden Schaden).
- **Stärke** seit 15.92 etwa 55 % einer gleich ausgerüsteten Figur derselben Stufe: Leben × 0,65 (Tank × 0,65 × 0,78
  ≈ 0,51), Schaden gemessen ≈ 0,52, Heilung × 0,65, 2 Tränke je Kampf (vorher Leben × 0,8, Schaden ≈ 0,69, Heilung
  × 0,8, 3 Tränke). Seit 15.87 zählt ein Begleiter bei Inhalten, die mit der Spielerzahl wachsen, wie 0,6 Spieler.
- **Seit 15.92 selbstständig und mit klaren Rollen:** lockere Aufstellung um die Figur statt Gänsemarsch (Tank vorn,
  Nahkämpfer seitlich, Fernkämpfer und Heiler hinten, Totzone), Angriff aus eigenem Antrieb auf Monster nahe der Gruppe
  (der Tank zuerst), Fernkämpfer auf Abstand, Heiler hinten mit sichtbarem Heilstrahl, Rollen-Zeichen über dem Kopf.
  Ausführlich unter [Seit 15.92](#seit-1592-schwächer-selbstständig-rollen).
- **Miete in Gold je Betreten**, nach Stufe gestaffelt. Begleiter bekommen **keine Beute** und keine Erfahrung.
- Sichtbar in der **Gruppenanzeige** mit Leben und Rollen-Zeichen. Wer fällt, **steht nach dem Kampf wieder auf**.
- Wo Inhalte mit der Spielerzahl wachsen, zählt ein Begleiter wie **0,6 Spieler** (bis 15.86: 0,7).

## Seit 15.92: schwächer, selbstständig, Rollen

Wunsch: „Die KI-Begleiter sind immer noch viel zu stark; der Tank soll weniger Leben haben. Sie laufen einem ständig nur
hinterher – sie sollen selbstständig funktionieren, zusammen bleiben, aber auch von allein angreifen. Fernkämpfer auf
Abstand, Nahkämpfer nah ran. Man soll die Rollen erkennen, besonders den Heiler.“

### Werte

| Wert | 15.91 | 15.92 |
|---|---:|---:|
| Schaden `BEG.dmg` | 0,8 | **0,62** (dazu Drache neu × 1,2 in `BEG.weg`, siehe Messung) |
| Leben `BEG.hp` | 0,8 | **0,65** |
| Tank zusätzlich `BEG.roleHp.tank` | – | **0,78** (zusammen 0,65 × 0,78 ≈ **0,51**) |
| Heilkraft `BEG.heal.mul` | 0,8 | **0,65** |
| Tränke je Kampf `BEG.potions` | 3 | **2** |
| Gewicht bei der Skalierung `BEG.weight` | 0,6 | 0,6 (unverändert) |

Beispiel Stufe 70, Ausrüstung +7: Tank 4.238 → **2.686** Leben (eine Leib-Krieger-Figur hat 5.297), Heiler 3.863 →
3.139 (Heil-Schamane: 4.829). Einen Rollen-Faktor fürs Leben gab es vorher nicht (alle × `BEG.hp`); `begMake` rechnet
ihn jetzt nach `abotMake` ein.

### Messung (wie unten: Balance-Simulator, Stufe 70, +7, Boss-Puppe 40 s, 2 Würfe je Weg)

| Weg | 15.91 | **15.92** | Abstand zum Ziel 15.91 → 15.92 (px) |
|---|---:|---:|---:|
| Krieger · Klinge | 0,63 | **0,51** | 32 → 30 |
| Ninja · Dolch | 0,74 | **0,53** | 30 → 31 |
| Ninja · Falke | 0,71 | **0,49** | 196 → 306 |
| Schamane · Drache | 0,70 | **0,51** | 102 → 210 |
| Nekromant · Knochen | 0,69 | **0,56** | 102 → 204 |
| Magier · Feuer | 0,72 | **0,52** | 106 → 217 |
| Magier · Frost | 0,68 | **0,49** | 106 → 217 |
| Magier · Blitz | 0,68 | **0,52** | 106 → 217 |
| Magier · Erde | 0,70 | **0,53** | 106 → 217 |
| **Schnitt** | **0,69** | **0,52** | |

- Der Drache verlor auf Abstand seinen Wirbel (wirkt nur um ihn selbst): ohne Ausgleich 0,40, deshalb `BEG.weg`
  `schamane:0` = 1,2. Die übrigen Weg-Faktoren bleiben; je Lauf streuen die Werte um etwa ±0,05.
- **Gruppenkampf im Dungeon** (Drachenhort, Magier · Feuer Stufe 64 mit der Spieler-KI des Simulators, dazu Tank,
  Heiler, Ninja · Dolch, Magier · Blitz; 4 unsterbliche Monster Stufe 65 greifen an, 30 s, 6 Würfe): Schaden je Begleiter
  im Verhältnis zur Figur **0,22 → 0,16**, Anteil aller Begleiter am Gesamtschaden 0,46 → 0,40; geringstes Leben des
  Tanks 73–89 % → 47–79 %, niemand fällt.
- Mit vollem Leben gegen eine Gruppe aus 4 Monstern (Stufe 65–66), die die stillstehende Figur angreift: 15.91 in
  5,4–6,5 s erledigt (Tank min. 85–94 %), 15.92 in 7,4–15,2 s (Tank min. 34–81 %), in beiden ohne Gefallene. Greifen die
  Begleiter allein an (Figur kämpft nicht mit), fiel in 1 von 6 Läufen ein Teil der Gruppe.

### Wie die KI jetzt entscheidet

- **Welche Monster:** wie bisher alle „heißen“ (greifen die Figur, einen Begleiter oder einen eigenen Diener an, von einem
  Begleiter getroffen, Ziel der kämpfenden Figur), dazu neu jedes Monster bis **300 px um die Gruppe** (`BEG.ai.aggroR`:
  um die Figur und um jeden Begleiter, der höchstens 170 px von ihr steht – `homeR`, damit sie nicht Gruppe für Gruppe
  weiterziehen) mit **freier Sicht** (je Monster alle 0,5 s geprüft). Nicht dabei: Bosse (den Bosskampf beginnt man
  selbst), Seelensteine (nur, wenn die Figur sie angreift), Unsichtbare und Kristalle. Leine wie bisher `fightR` = 560 px
  um die Figur; liegt die Figur, ziehen sie nichts Neues.
- **Tank zuerst:** Er nimmt Monster, die jemand anderen angreifen, dann solche, die nur nah stehen, zuletzt die, die er
  schon hält (Abstand + 0 / + 160 / + 320, bisheriges Ziel − 140, Bosse − 60) und läuft 1,1-mal so schnell hin.
  **Schaden und Heiler** greifen ein nur nahes Monster erst an, wenn es heiß ist (der Tank hat zugeschlagen) oder nach
  2,5 s (`tankWait`; ohne Tank nach 0,6 s). Ihr Ziel bleibt: Ziel der Figur, sonst das des Tanks, sonst das bisherige,
  sonst das nächste.
- **Tank vorn:** in Nahkampfreichweite; hält er das Monster, stellt er sich auf die Seite, die der hinteren Reihe (Figur,
  Heiler, Fernkämpfer) abgewandt ist – das Monster schaut dann von der Gruppe weg. Er dreht, wenn er weniger als 70° von
  dieser Seite entfernt steht (cos < 0,34), um das Ziel herum (nicht hindurch), bis cos > 0,9; nicht bei Steinen und
  Kristallen und nicht, wenn das Ziel weiter als 400 px von der Figur steht.
- **Nahkämpfer** (Krieger · Klinge, Ninja · Dolch, Nekromant mit Sense) gehen in die Reichweite ihres Grundangriffs.
- **Fernkämpfer** (Ninja · Falke, Schamane · Drache, Nekromant · Knochen mit Stab, alle Magier) halten **60–80 % ihrer
  Reichweite** Abstand (Reichweite = Grundangriff, Bogen höchstens 520 wie seine Fertigkeiten): weiter als 80 % oder ohne
  Sicht gehen sie heran bis 70 %, auf einen Platz auf der Seite der hinteren Reihe (je Begleiter etwas versetzt); näher
  als 51 % weichen sie zurück bis 70 %. Kommt ihnen ein Monster näher als max(95 px, 33 % der Reichweite), weichen sie aus
  (weg vom Monster, etwas zur Gruppe hin). Fertigkeiten nur, was vom Platz aus reicht; keine Sprünge zum Ziel; Wirbel und
  Stiche nur, wenn ein Monster schon so nah ist; den Fluchtschritt, sobald eins zu nah ist.
- **Heiler:** Heilen geht vor (Gruppenheilung, Heilwelle, Fertigkeit „Heilung“ wie bisher, × 0,65). Er steht **etwa
  215 px hinter dem Tank** (von der Front aus gesehen, höchstens 330 px von der Figur, Totzone 60 px) und weicht zu nahen
  Monstern aus. Hat er nichts zu heilen, greift er nur schwach aus der Ferne an (Grundangriff, keine Schadensfertigkeiten)
  und läuft dem Ziel nicht hinterher. **Sichtbar:** ein weicher grüner Lichtstrahl von seinen Händen zum Geheilten
  (Effekt `begheal`: 2D drei Bahnen und ein sanfter Schein am Ziel, 3D leuchtende Stäbe und ein weicher Lichtfleck – keine
  Ringe, Runen oder Sterne) und eine grüne Zahl, seit 15.92 auch an Begleitern (Grafik „niedrig“: nur an der Figur). Die
  Gruppenheilung zeigt Strahlen zu allen Geheilten statt aufsteigender Ringe.
- **Aufstellung statt Gänsemarsch:** Ohne Ziel hat jeder einen Platz um die Figur, gedreht nach ihrer Laufrichtung (neu
  erst nach 48 px Weg, nicht bei jedem Schritt oder Schlag): **Tank vorn** (74 px), **Nahkämpfer links und rechts**
  (64 px), **Fernkämpfer hinten links und rechts** (118–134 px, ± 37°), **Heiler hinten in der Mitte** (160 px). Plätze in
  Mauern oder ohne Sicht zur Figur rücken heran. **Totzone:** Sie laufen erst los, wenn ihr Platz mehr als 64 px weg ist,
  und gehen dann bis auf 14 px heran (solange die Figur läuft, folgen sie durchgehend); angekommen schauen sie in die
  Blickrichtung. Nach dem Kampf kehren sie so in die Aufstellung zurück.
- **Leine:** Wer mehr als 520 px von der Figur steht, wird nach 6 s wie bisher neben sie gesetzt – seit 15.92 zählt die
  Zeit nicht, solange er ein Monster im Kampf vor sich hat; über 900 px immer.
- Unverändert: Ausweichen aus Warnflächen (`begAvoid`, `begEscape`), Wiederaufstehen nach 5 s Ruhe, Tränke unter 40 %,
  aller Schaden der Begleiter als Bedrohung beim Tank.

### Rollen erkennen

- **Zeichen über dem Kopf** (2D und 3D, über dem Schild mit Name und „KI-Begleiter · Rolle“): **Schild** in Blau (Tank),
  **grünes Kreuz** (Heiler), **Schwert** (Schaden im Nahkampf), **Bogen** (Schaden auf Abstand mit Bogen) bzw. **Funke**
  (Schaden auf Abstand als Zauberer) – schlicht, selbst gezeichnet, in den Rollenfarben des Gruppenfinders, etwa 15 px.
  Gezeichnet über eine Hülle um `drawLabel` mit `ovImg`/`labelBild` (in 3D sammelt `drawOverlay3` die Schilder mit
  denselben Helfern).
- **Liste** (Charakterfenster, Ausgang): die Zeile beginnt mit der Rolle („Tank“, „Heiler“, „Schaden · Nahkampf“,
  „Schaden · Fernkampf“), beim Darüberfahren steht ein kurzer Hinweis („Tank: geht vor und hält die Monster“ …); in der
  Gruppenanzeige trägt das Rollen-Zeichen denselben Zusatz.
- **Mitspieler** sehen die Begleiter weiterhin nicht: Sie gehen als Diener-Plätze ab `BEG.slot0` = 60 mit der Rolle
  (`t`/`h`/`s`) in `al` ans Netz, andere Geräte zeichnen diese Plätze nicht (`collectScene`, `syncAlly3`, kein Name).
  Ohne Figur gibt es dort auch kein Zeichen; das Netzformat bleibt unverändert.
- Neue Texte für die Übersetzung: `neue-texte-begleiter2.json` (10 Texte, 14 Sprachen).

## Anheuern

| Wo | Knopf | Was passiert |
|---|---|---|
| Eingang (Dungeon, Riss, Endboss, Instanz, Höllenthron) | „Mit Begleitern betreten“ | Anheuern wird vorgemerkt, dann der normale Eintritt (`enterDungeon`/`enterRift`); drinnen kommen die Begleiter dazu und die Miete wird abgebucht |
| Drinnen am Steinkreis des Ausgangs | „Mit Begleitern auffüllen“ | sofort anheuern (z. B. nach einem Neuladen) bzw. „Begleiter entlassen“ |
| Turm (Fenster am Turm) | „Mit Begleitern beginnen“ | eigener Durchgang („nur meine Gruppe“), die Begleiter kommen in der Halle dazu |
| Gruppenfinder (J) | Abschnitt „Begleiter“: „Mit Begleitern los“, im Formular „Gruppe eröffnen“ der Knopf „Begleiter“ | führt direkt hinein (Dungeon, Endboss, Höllenthron über `enterDungeon`, Instanzen über ihr `go`, Turm: zum Turm und Durchgang beginnen) |
| Charakterfenster, Seite „Begleiter“ | Einstellungen, „Begleiter entlassen“, drinnen „Mit Begleitern auffüllen“ | laufende Begleiter mit Leben, Rollenwahl, Miet-Tabelle, Regeln, Zähler |

Der Turm der Verdammten steht dafür neu im Gruppenfinder (eigene Kategorie, `GROUP_ACTIVITIES` + `GF_CATS`); „Los“
einer echten Gruppe führt dort zum Turm.

Vorgemerktes Anheuern (`beg.want`) gilt 90 s und nur für den genannten Inhalt. Die Rollen kommen aus der Einstellung
`p.begleiter.wahl` (`'auto'` oder `{ tank, heiler, schaden }`).

**Automatisch:** Empfehlung des Inhalts (1 Tank, 1 Heiler, 3 Schaden; Höllenthron 1/2/4) ohne die eigene Rolle.
Beispiel Schaden-Figur in einem Dungeon: Tank, Heiler, 2 × Schaden; Tank-Figur: Heiler, 3 × Schaden.

**Klassen je Rolle:** Tank = Krieger · Weg des Leibes, Heiler = Schamane · Weg der Heilung, Schaden = zufällig aus
den übrigen Wegen, möglichst verschiedene Klassen (ohne den Weg der Seelen: er lebt von Dienern, die Begleiter nicht
haben).

## Miete

Je Begleiter und Betreten: `(12 × Stufe + 0,4 × Stufe²) × Art`, auf 10 Gold gerundet (`BEG.rent`). Art: Dungeon 0,8,
Endboss 2, Instanz 1,5, Höllenthron 2,5, Turm 3. In Klammern: volle Gruppe (4 bzw. 6 Begleiter).

| Stufe | Dungeon | Endboss | Instanz | Höllenthron | Turm |
|---:|---:|---:|---:|---:|---:|
| 10 | 130 (520) | 320 (1.280) | 240 (960) | 400 (2.400) | 480 (1.920) |
| 20 | 320 (1.280) | 800 (3.200) | 600 (2.400) | 1.000 (6.000) | 1.200 (4.800) |
| 30 | 580 (2.320) | 1.440 (5.760) | 1.080 (4.320) | 1.800 (10.800) | 2.160 (8.640) |
| 40 | 900 (3.600) | 2.240 (8.960) | 1.680 (6.720) | 2.800 (16.800) | 3.360 (13.440) |
| 50 | 1.280 (5.120) | 3.200 (12.800) | 2.400 (9.600) | 4.000 (24.000) | 4.800 (19.200) |
| 60 | 1.730 (6.920) | 4.320 (17.280) | 3.240 (12.960) | 5.400 (32.400) | 6.480 (25.920) |
| 70 | 2.240 (8.960) | 5.600 (22.400) | 4.200 (16.800) | 7.000 (42.000) | 8.400 (33.600) |
| 80 | 2.820 (11.280) | 7.040 (28.160) | 5.280 (21.120) | 8.800 (52.800) | 10.560 (42.240) |

Einordnung (docs/gold-beute.md): Farmen bringt auf Stufe 50 etwa 127.000 Gold je Stunde, ein Dungeon-Lauf auf Stufe 50
grob 25.000 Gold (Bossbeute 300 × Stufe plus Kills); die volle Miete (5.120) ist gut ein Fünftel davon. Instanz,
Endboss, Höllenthron und Turm bringen deutlich mehr Gold; dort liegt die Miete bei etwa 10–25 % des Ertrags.

Wer den Inhalt verlässt (Ausgang, Tod mit Aufstehen in der Stadt, Teleport), hat **5 Minuten** (`BEG.keep`), um ohne
neue Miete zurückzukommen; die Begleiter warten so lange unsichtbar. Danach gehen sie. Ein neuer Inhalt beendet die
alte Miete. Gold wird nur abgebucht, wenn die Begleiter wirklich kommen; nicht genug Gold: Hinweis, kein Eintritt mit
Begleitern (der normale Eintritt bleibt).

## Aussehen und Werte

Gebaut mit der Bot-Technik der Turnierarena (`abotMake` in `js/arena-bots.js`):

- Spielerfiguren mit zufälligem Aussehen (Geschlecht, Frisur, Farben, Größe) und einem Namen aus Silben.
- Ausrüstung nach dem Vorbild der eigenen (`abotPeak`: die stärkste der letzten 10 Minuten): je Platz dasselbe Teil für
  ihre Klasse (Stufe, Plus, Seltenheit, Boni – Hauptwert bleibt Hauptwert –, Juwelen, Set).
- Statuspunkte wie ein üblicher Aufbau (alles in den Hauptwert, Rest Vitalität), Klassensegen als Dauer-Buff,
  Seelenstufen auf Stufe 80 wie die eigenen, Fertigkeitsstufe = Schnitt der eigenen fünf.
- Über dem Kopf: Name in Gruppenfarbe, Lebensbalken, darüber „KI-Begleiter · Tank“ (Zeile der Gilde).

## Stärke

- **Leben:** `playerStats` des erzeugten Charakters × `BEG.hp` = 0,65 (bis 15.91: 0,8), der Tank zusätzlich ×
  `BEG.roleHp.tank` = 0,78.
- **Rüstung (seit 16.00):** `def` aus `playerStats` × `BEG.def` = 0,6 (`b.defK`, gerechnet in `abotStats`; Arena-Bots
  ohne). Auf Stufe 80 kommt so etwa 25–40 % mehr Schaden an, beim Tank am meisten (Wunsch: „verlieren kaum Leben …
  weniger Rüstung, nicht den Schaden“). Messung (`dungeon.js`, Figur passiv, 4er-Gruppe, je ein bis zwei Läufe), tiefster
  Stand des Tanks: Drachenhort Stufe 64 58 % → 26 %, Gletschergruft (Stufe 60, Gegner dazu × 1,3) 36 %, Thron der Leere
  (Stufe 75, Gegner × 1,3) 43 % → 10–12 %; keiner fällt.
- **Schaden:** dieselbe Rechnung wie `hitMonster` für die eigene Figur (Stufenabstand, Stark gegen Monster und Arten,
  Weg, Grundangriff × `BASIC_MUL`, Krit, kritischer Schaden, Waffenspanne, Fertigkeiten × `dmgScale` × Fertigkeits-
  schaden, stapelnde Blutung des Aderlass, Gift aus der Ausrüstung, Lebensraub), mit den Werten des Begleiters ×
  `BEG.dmg` × `BEG.weg[Klasse:Weg]`. Die KI hat keine Ulti, keine Diener und Pausen wie ein Mensch (`ABOT.gcd`,
  `ABOT.cdSlack`); `BEG.dmg` = 0,95 gleicht das so aus, dass im Schnitt etwa 80 % herauskommen, `BEG.weg` dämpft die
  größten Abweichungen einzelner Wege. Seit 15.87 `BEG.dmg` 0,8 (≈ 0,69), seit 15.92 0,62 (≈ 0,52, siehe oben).
- **Tank** trägt Schwert und Schild (mehr Leben, Abwehr und Blocken als mit Zweihänder), **Heiler** heilt mit 65 %
  (bis 15.91: 80 %).

### Messung (bis 15.86, mit `BEG.dmg` 0,95; die von 15.92 steht oben)

Mit der Spieler-KI des Balance-Simulators (`tools/balance-sim.js`, `pageLib`: Rotation mit Ulti, Buffs vorher, Klassen-
segen, Ausrüstung je Stufe mit Boni): erst kämpft die Figur 40 s gegen eine Boss-Puppe ihrer Stufe, dann ein Begleiter
derselben Klasse, desselben Wegs und mit der Ausrüstung dieser Figur gegen dieselbe Puppe (die Figur tut nichts, der
Begleiter steht im Startraum eines Dungeons). Verhältnis Schaden je Sekunde Begleiter : Figur.

| Weg | St. 60, +7 (ohne Weg-Faktor) | St. 80, +9 mehr Boni (erste Faktoren) | **St. 70, +7 (Einstellung)** |
|---|---:|---:|---:|
| Krieger · Klinge | 0,74 (ohne Blutung) | 0,73 (ohne Blutung) | **0,80** |
| Ninja · Dolch | 0,68 | 1,03 | **0,75** |
| Ninja · Falke | 0,84 | 0,70 | **0,71** |
| Schamane · Drache | 0,80 | 0,81 | **0,85** |
| Nekromant · Knochen | 0,90 | 0,88 | **0,81** |
| Magier · Feuer | 0,75 | 0,67 | **0,81** |
| Magier · Frost | 0,87 | 0,76 | **0,86** |
| Magier · Blitz | 0,83 | 0,82 | **0,84** |
| Magier · Erde | 0,90 | 0,87 | **0,86** |
| **Schnitt** | **0,81** | **0,81** | **0,81** |

- Leben in allen Läufen genau 0,80 der Figur (Tank-Begleiter mit Schild; in der Messung als Schaden mit Zufallswaffe 0,74).
- Die Werte je Weg streuen von Lauf zu Lauf stark (ein Kampf hängt an wenigen Krits, Tarnungsangriffen, Flächen-
  ticks). `BEG.weg` gleicht deshalb nur 70 % der Abweichung vom Mittel der Läufe aus. Nach dem Lauf auf Stufe 70 noch
  Falke 1,00 → 1,03 und Frost 0,97 → 0,95 (erwartet ≈ 0,73 und ≈ 0,84).
- Tank und Heiler machen weniger Schaden (Tank als Schaden gemessen 0,49–0,64, Heiler 0,44–0,57 eines Heil-Schamanen
  mit Ulti) – ihre Aufgabe ist Halten und Heilen; Leben 0,8 wie alle.
- Nachmessen: im Browser `pageLib()` aus `tools/balance-sim.js` laden, `SIM.single(kl, weg, L, { plus, prof, T: 40 })`
  für die Figur; dann `SIM.make(…)`, die Figur auf `game.world.dungeons[k].start` eines Dungeons stellen,
  `begHire(begContentOf(k), [{ role: 'schaden', cls: kl, path: weg }], { free: true })`, `SIM.ai.mode = 'none'`,
  `SIM.dummies(L, 1, true)`, `SIM.track = { total: 0, bySrc: {} }`, `SIM.run(40)` → `SIM.track.total / 40`. Wichtig:
  vor `begHire` `beg.who = game.player` setzen – sonst entlässt der erste Takt die Begleiter (neue Figur aus `SIM.make`).

## KI

Je Bild (`begBotTick`), Entscheidungen alle 0,2–0,4 s (`begThink`). Seit 15.92 mit Aufstellung, Angriff aus eigenem
Antrieb und Rollen im Kampf – die Regeln stehen oben unter [Seit 15.92](#seit-1592-schwächer-selbstständig-rollen);
hier der Rest:

- **Kampf** heißt: Monster bis 560 px um die eigene Figur, die die Figur, einen Begleiter oder einen eigenen Diener
  angreifen, die ein Begleiter gerade getroffen hat oder die das Ziel der Figur sind, während sie kämpft
  (Seelensteine nur, wenn die Figur sie angreift). Seit 15.92 dazu Monster bis 300 px um die Gruppe (ohne Bosse); Flächen
  treffen nur Monster im Kampf.
- **Tank:** nimmt zuerst Monster, die jemand anderen angreifen (die nächsten zuerst, sein bisheriges bevorzugt, Bosse
  etwas lieber). Aller Schaden der Begleiter zählt als Bedrohung für ihn (Diener-Bedrohung × 6, Bosse × 3) – die
  Monster wechseln nach wenigen Zehntelsekunden zu ihm. Buff „Starker Körper“, Betäubungen.
- **Heiler:** Gruppenheilung (alle 11 s, wenn mindestens zwei unter 70 % sind: 14 % des Höchstlebens), Heilwelle (alle
  2,4 s auf den Schwächsten unter 85 %: 9 %), dazu die Fertigkeit „Heilung“ bei unter 55 % – alles × 0,65 × Heilkraft
  (bis 15.91: 0,8). Sonst greift er seit 15.92 nur mit dem Grundangriff aus der Ferne an (vorher auch Lichtsturz).
- **Schaden:** Ziel der eigenen Figur, sonst das des Tanks, sonst das nächste Monster der Figur. Steht ein
  Kristallschild (Endboss), zerschlagen sie zuerst die Kristalle.
- **Fertigkeiten** aus den Plänen der Bots (`abotPlan`: um sich, Einzelziel, Sprung, Fluchtschritt, Geschoss, Fläche,
  Strahl, Wirken, Buff, Heilung), Bild wie bei einem Mitspieler (`remoteSkillFx`), Abklingzeiten mit Pause wie ein Mensch.
- **Tränke:** 2 je Kampf (bis 15.91: 3; größte Größe der Stufe) unter 40 % Leben; außerhalb des Kampfes nach 4 s Ruhe
  2 % Leben je Sekunde und die Tränke wieder voll.
- **Folgen:** seit 15.92 in lockerer Aufstellung mit Totzone (oben); bis 15.91 hielt jeder einen Platz dicht hinter der
  Figur und trippelte ab 14 px nach. Mehr als 520 px weg für 6 s (ohne Monster vor sich) oder mehr als 900 px: sie stehen
  wieder neben der Figur (Lichtsäule).
- **Wege:** `navMove` der Monster (gerade bei freier Sicht, sonst A* um Mauern, seitliches Ausweichen beim Festhängen)
  auf einem eigenen Körper; Fernkampf und Zauber nur mit freier Sicht (`navSight`).
- **Ausweichen** (`begAvoid`, vor allem anderen): Warnflächen werden beim Ankündigen gemerkt (Reaktion 0,15–0,45 s).
  Steht ein Begleiter drin, läuft er zum nächsten sicheren Platz (Ringe um ihn, Rand großer Kreise, sichere Kreise,
  das sichere Viertel des Viertelschlags), in gerader Linie erreichbar; Strahl und Wirken brechen ab. Lichtkreise
  (Vernichtung, Instanz-Ult) und geteilte Splitterschläge: hinein statt hinaus. Seelenbann (Kharzul): Abstand zur Figur.
  Lachen der Instanzen und liegende Flächen der Bosse meiden sie. Aus Sicherheit laufen sie nie in eine aktive
  Gefahrenfläche hinein (der Schritt unterbleibt, sie warten am Rand) – auch nicht, um ihr Ziel zu erreichen.

## Monster und Begleiter

- Für die Monster ist jeder Begleiter ein Diener-Stellvertreter (`b.mx` mit `ally`): `allyPresent` (gültig, solange er
  lebt und die Miete läuft), `nextTarget` (ohne andere Ziele der nächste Begleiter), `releaseAllyTargets` (stirbt ein
  eigener Diener, bleiben Begleiter Ziel), Bedrohung über `damageMonster`/`addThreat`.
- **Nahkampf** (`monsterAttack`): wie gegen die eigene Figur – Stufenabstand, Flankieren und Zermürbung der Endgame-
  Monster, Ausweichen, Blocken, „Erlittener Schaden“ und Abwehr gegen die Angriffsart. Fernkämpfer schießen wie immer.
- **Geschosse** (`updateProjectiles`): Monster-Geschosse treffen auch Begleiter (Bosse immer).
- **Flächen:** `raidResolve` (Endbosse, Instanzen samt Ult, Kette, Sog, Ring, Kern; Höllenthron-Viertelschlag;
  Vernichtung), `bskLand` (eigene Boss-Angriffe), `endgameShareResolve` (Splitterschlag geteilt, Schmetterschlag),
  Stampfer der Dungeon-Bosse (`updateBoss`), Lachen (`INST_HAZ`) und liegende Flächen (`BSK_FIELDS`) – jeweils mit
  derselben Regel und demselben Faktor wie für die eigene Figur.
- **Endbosse:** Begleiter stehen in `raidPlayers` (Meteore auf jeden, Sprung und Sturm auch auf sie, Brut wählt auch sie).
- **Turm:** Begleiter in der Halle zählen als Kämpfer (`turmFighters`): neue Verdammte nehmen zuerst den Tank, und die
  Ebene beginnt erst von vorn, wenn auch sie liegen. **Höllenthron:** Begleiter zählen zur Gruppengröße 6–7 (`htChecks`).

## Skalierung (0,7 je Begleiter)

- **Turm:** `S.begEff = Spieler + 0,7 × Begleiter` (höchstens 10). Zahl der Gegner, Steine, Schlüssel, Belagerung mit
  der gerundeten Zahl (`S.players`); Leben und Schaden der Gegner und Hüter genau mit `S.begEff` (`turmTune`).
  Beispiel allein mit 4 Begleitern: 3,8 → Wellen wie für 4 Spieler, Leben der Verdammten × 1,336 statt × 1,36.
  Im Kanal meldet das Gerät dem Host die Zahl seiner Begleiter (`bg` beim Betreten, `vtb` bei Änderungen, geprüft 0–4).
- **Endbosse:** Seelenkristalle (3 + Spieler über 2) und Lichtkreise der Vernichtung (2 bzw. 3) zählen Begleiter mit
  je 0,7 (`raidSummonCrystals`, `raidDoom` mit `beg.countMode`).
- Dungeons, Instanzen und Höllenthron wachsen nicht mit der Spielerzahl; die Beute bleibt wie allein
  (`instGroupSize` zählt nur echte Mitglieder).

## Tod und Wiederaufstehen

Ein Begleiter fällt bei 0 Leben (Funken, „Gefallen“, Meldung im Chat), Monster suchen sich ein neues Ziel. Sobald
5 s lang kein Kampf war (kein Monster im Kampf, kein Treffer, die Figur lebt), stehen alle Gefallenen mit halbem
Leben neben der Figur wieder auf. Fällt die eigene Figur, kämpfen die Begleiter weiter; steht sie in der Stadt auf,
warten sie (5 Minuten, siehe Miete).

## Mehrspieler (Kanal)

Spieler treten seit 14.4 automatisch Kanal 1 bei; dort führt der Host (meist der Welt-Wächter) die Monster. Damit die
Begleiter auch dann Ziele sind:

- Das Gerät schreibt seine Begleiter als **Diener-Plätze ab 60** in die Liste `al` des eigenen Zustands (Feld 7 =
  Rolle `t`/`h`/`s`). Der Host baut daraus wie bei Dienern Stellvertreter; seine Monster greifen sie an und schicken
  den Treffer als `ahit` zurück. Jede Version ab 14.32 versteht das, auch ohne diese Datei.
- Treffer der Begleiter gehen als Treffer des **Tanks** (Platz `al`) zum Host, so landet die Bedrohung bei ihm; ohne
  Tank als eigene Treffer. Belohnung und Beteiligung bleiben bei der eigenen Figur.
- Flächen der Bosse kommen wie immer über `raid`/`share`/`warn`/`slam` und werden für die Begleiter auf dem eigenen
  Gerät gerechnet.
- Mit dieser Datei auf dem Host: Begleiter der Mitspieler zählen in `raidPlayers` und `turmFighters`, die
  Turm-Skalierung kennt ihre Zahl.
- Andere Geräte zeichnen diese Diener-Plätze nicht als Skelett (2D-Szene, `syncAlly3`, kein Zerfallen). Andere Spieler
  sehen die Begleiter in dieser Fassung nicht – es gibt sie ohnehin nur, solange kein echter Spieler im Inhalt ist.
- **Prüfungen fremder Daten:** `ahit` (nur vom Host, Platz ganze Zahl 60–69, Angriff 0–10⁹, Stufe 1–300),
  `warn`/`slam` (Ort, Radius bis 800, Zahlen endlich), Kreise der Boss-Angriffe (höchstens 64, endlich, Radius bis
  3.000), Flächen der eigenen Boss-Angriffe (höchstens 24, nur endliche Zahlen; vorher schon `bskClean`), Turm-Zähler
  (ganze Zahl 0–4, nur für den Absender selbst, Absender aus der Verbindung), Rolle in `al` (nur `t`/`h`/`s`). Namen
  der Begleiter entstehen auf dem eigenen Gerät und werden mit `escapeHtml` ausgegeben.
- Schadensanzeige: je Begleiter eine eigene Zeile; im Kanal ohne Tank rechnet der Host den Schaden der eigenen Figur zu
  (dann keine eigene Zeile).

## Anzeige und Leistung

- 2D: Figuren über `collectScene` (wie Mitspieler, `drawPlayer`), Name und Balken über `drawLabel` (Farbe über
  `pvpLabelInfo`). 3D: Figuren über `V3.extra` (`syncPlayer3`, geteilte Modelle wie bei Mitspielern), Schilder während
  `drawOverlay3`. Die Bots der Turnierarena haben Vorrang (`abot.run`). Seit 15.92 darüber das Rollen-Zeichen (Hülle um
  `drawLabel`, ein fertiges Bild je Art und Maßstab über `labelBild`) und der Heilstrahl `begheal` (2D über
  `EXTRA_EFFECTS`, 3D über `FX3_DRAW`/`FX3_TYPES`; für das Pixelbild mit `x`/`y` am unteren Ende, weil es Effekte nur im
  Streifen um `e.y` malt).
- Gruppenanzeige: Begleiter stehen unter der eigenen Gruppe (`partyExtraNames`, `partyMember`), mit Leben, Rollen-Zeichen
  und Aufblitzen bei Schaden; Antippen öffnet die Seite „Begleiter“. Beim Anheuern und Entlassen wird sie sofort neu
  aufgebaut (`partyHud(true)`, sonst bestimmt sie die Mitstreiter nur alle 0,5 s Spielzeit).
- Leistung: keine neuen Modelle oder Texturen; je Bild eine Liste der Monster im Kampf (einmal für alle), Wegsuche mit
  dem Budget der Monster (eine Suche je Bild dazu), sichere Plätze höchstens viermal je Sekunde je Begleiter. Grafik
  „niedrig“: höchstens ein Fertigkeitsbild der Begleiter je 0,25 s, weniger Funken, keine Zahlen über ihren Köpfen
  (Heilzahlen nur an der eigenen Figur). Seit 15.92: freie Sicht zu Monstern nahe der Gruppe je Monster höchstens alle
  0,5 s, Plätze der Aufstellung je Begleiter höchstens alle 0,2 s (bis zu vier Sicht-Prüfungen), keine neuen Modelle.

## Spielstand

`p.begleiter = { wahl: 'auto' | { tank, heiler, schaden }, mal: wie oft angeheuert, gold: Miete insgesamt }`
(`SAVE_FIELDS`). Die Begleiter selbst werden nicht gespeichert; nach dem Neuladen drinnen am Ausgang neu auffüllen.

## Umhüllte Funktionen

`updateAllies` (Takt), `allyPresent`, `releaseAllyTargets`, `nextTarget`, `monsterAttack`, `damageAlly`,
`updateProjectiles`, `raidTelegraph`, `raidResolve`, `raidPlayers`, `raidSummonCrystals`, `raidDoom`, `bskShow`,
`bskLand`, `endgamePlayersNear`, `endgameShareShow`, `endgameShareResolve`, `updateBoss`, `netPlayerState`,
`netClientDamage`, `netOnClientData`, `netRemoteAllies`, `allyCrumble`, `syncAlly3`, `turmFighters`,
`turmPickTarget`, `turmStartLevel`, `turmTune`, `turmToHost`, `turmSocial`, `turmWindowOpen`, `htChecks`,
`collectScene`, `drawOverlay3`, `v3Monsters`, `pvpLabelInfo`, `drawLabel` (seit 15.92: Rollen-Zeichen),
`partyExtraNames`, `partyMember`, `partyHudBuild`,
`gfRender`, `ui.renderDungeon`, `healParty` (Heilung der Figur für die Gruppe heilt Begleiter mit), `dmeterHost`
(Schaden über Zeit der Begleiter in ihre Zeile), beim Bau kurz `abotWeapon` (Tank mit Schwert und Schild). Dazu
`CHAR_TABS_EXTRA` (Seite „Begleiter“), `RATGEBER_WISSEN` (drei Einträge), `GROUP_ACTIVITIES`/`GF_CATS` (Turm), seit
15.92 der Effekt `begheal` in `EXTRA_EFFECTS` (2D) und `FX3_DRAW`/`FX3_TYPES` (3D).
Nicht geändert: `js/netz.js`, `js/interaktion.js`, `js/gemeinschaft.js`, `js/netz-signal.js` und alle anderen
Dateien außer dem Eintrag in `index.html` und `sw.js`.

## Tests

`node --check` für `js/begleiter.js` und `sw.js`. Playwright (Chromium, ohne Kanal), Spielzeit teils mit `update()`
vorgespult; in allen Läufen **keine `pageerror`** (2D und 3D):

1. **Rauchtest 2D und 3D** (Eisgrotte, Stufe 50, Magier): „Mit Begleitern betreten“-Weg (`begArm` + `enterDungeon`),
   4 Begleiter (Tank, Heiler, 2 × Schaden), Miete 5.120 Gold abgebucht. An einer Gruppe: alle Monster im Kampf
   wechseln zum Tank, er verliert Leben, die Begleiter stehen mit eigenen Zeilen in der Schadensanzeige.
2. **Mechanik** (Titanenschmiede, Stufe 60): Aggro 2 von 2 Monstern beim Tank (nach 4 s und 12 s); Heiler bringt die
   Figur in 4 s von 30 % auf 45–48 %; Meteor unter jedem Begleiter: 0 von 4 noch drin, kein Schaden, ein festgehaltener
   wird getroffen; Monster-Geschoss trifft; Gefallener steht nach 5 s Ruhe wieder auf; Netz: `al` mit Plätzen 60–63
   und Rollen, `ahit` zieht dem Tank Leben ab, kaputte `ahit` (Platz/Angriff/Stufe falsch) werden verworfen; Fenster:
   Ausgang, Charakterfenster (4 Zeilen), Gruppenfinder (41 Aktivitäten samt Turm), Gruppenanzeige (4 Zeilen mit
   Rollen-Zeichen); echte Gruppe → Begleiter gehen; Höllenthron: Gruppe ❌ ohne, ✅ mit „1 + 6 Begleiter“; Turm: Anweg
   6,5 s, 4 Begleiter in der Halle, Ebene 1 mit 3,8 Spielern (31 statt 14 Verdammte, Leben × 1,336 wie erwartet).
3. **Weitere Pfade** (Endboss-Halle, Stufe 70): `raidPlayers` 5, gewichtet 4; Stampfer eines Dungeon-Bosses:
   Warnfläche gemerkt, von 4 im Kreis werden 0–1 getroffen (Ausholen 1,1 s, Reaktion 0,15–0,45 s: wer mitten in
   einer Fertigkeit steckt oder weit innen steht, schafft es nicht immer); eigener Boss-Angriff
   (Axtwirbel): ausgewichen ohne Schaden, festgehalten ein Treffer über `bskLand`; Netz: Treffer eines Schaden-
   Begleiters geht als `dmg` mit `al: 60` (Tank) hinaus; `healParty` heilt Begleiter (+15 %).
4. **Stärke:** siehe Messung oben.
5. **Bilder** (3D, Grafik „mittel“): Drachenhort auf Stufe 64 mit 4 Begleitern im Kampf (Schilder, Gruppenanzeige mit
   Rollen-Zeichen); danach entlassen (Gruppenanzeige sofort leer) und das Fenster am Eingang einer Instanz mit dem
   Abschnitt „Begleiter“ (Miete Stufe 64: 3.610 je Begleiter, 14.440 für vier).

**15.92** (Playwright, Chromium, eigener Server, `sw.js` gesperrt; vorher = Datei von 15.91 ausgeliefert; Spielzeit mit
`update(1/30)` vorgespult; in allen Läufen **keine `pageerror`**, 2D und 3D):

6. **Echter Dungeon, Figur steht still** (Drachenhort, Magier Stufe 64, +7, geschützt, greift nicht an; Begleiter starten
   mit 60 % Leben): Monstergruppe 250–400 px vor der Figur. 15.91: 26 s lang kein Treffer, alle vier stehen 45–75 px
   hinter der Figur. 15.92 (2D / 3D): erster Treffer **Tank 1,1 / 1,3 s**, dann Nahkampf 1,6 / 1,8 s, Fernkampf 2,2 /
   2,0 s, Heiler 2,6 / 2,3 s; Gruppe erledigt (2 Monster in 4,9 s bzw. 4 in 14,6 s), niemand fällt. Im Kampf: Tank im
   Mittel 73 / 85 px am Ziel (74 / 77 % der Zeit in Nahkampfreichweite, hält es 81 / 74 %, cos zur abgewandten Seite
   0,44 / 0,63), Nahkampf 31 / 53 px (98 / 92 % in Reichweite), Fernkampf 250 / 213 px (74 / 94 % der Zeit bei 55–85 %
   der Reichweite 310 / 290), Heiler 230 / 220 px vom Ziel, 242 / 233 px vom Tank, **185 px hinter dem Tank**; 7 / 10
   Heilstrahlen und 7 / 11 grüne Zahlen an Begleitern (15.91: 0).
7. **Aufstellung danach** (Monster ringsum entfernt, bis alle stehen): Tank 49–73 px vorn, Nahkämpfer 57 px seitlich,
   Fernkämpfer 86–89 px und Heiler 108–119 px hinten. **Totzone:** Figur 30 px versetzt → 0 von 4 laufen los (15.91: 3–4
   von 4); 240 px gegangen → alle 4 folgen; danach nach 3 s niemand mehr in Bewegung.
8. **Stärke:** siehe Messung unter „Seit 15.92“ oben (Schnitt 0,69 → 0,52; Tank-Leben 0,80 → 0,51 einer Leib-Krieger-Figur), Gruppenkampf (je Begleiter zur Figur
   0,22 → 0,16) und volles Leben (15.91 5,4–6,5 s, 15.92 7,4–15,2 s für eine Gruppe aus 4).
9. **Fenster:** Seite „Begleiter“ mit Rollen-Zeilen („Schaden · Fernkampf · Magier · Weg des Frosts · Stufe 64“) und
   Hinweisen, neue Regeln („Etwa 55 % …“), Gruppenanzeige mit „Schaden · Nahkampf“ am Zeichen, Rollen-Zeichen als Bild
   18 × 18 (Schild, Kreuz, Schwert, Bogen, Funke). `node --check js/begleiter.js`, `neue-texte-begleiter2.json` gültig.

## Grenzen dieser Fassung

- Nur allein; andere Spieler sehen die Begleiter nicht (also auch ihre Rollen-Zeichen nicht).
- Bosse greifen sie nicht von selbst an (den Bosskampf beginnt man selbst); Monster hinter Mauern auch nicht.
- Keine Ulti, keine Diener, keine Flüche (wie die Bots der Turnierarena); Zustände wie Einfrieren durch Bosse treffen
  sie nicht.
- Nach dem Neuladen sind die Begleiter weg (drinnen am Ausgang neu auffüllen, kostet erneut).
