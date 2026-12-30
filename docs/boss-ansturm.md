# Boss-Ansturm (seit 16.10)

Endgame-Idee 5 von 7 aus der Liste in `docs/endgame-langzeit.md` (Abschnitt 16). Alle zehn Endbosse der eigenen Seite
nacheinander in einer Halle der Prüfungsarena, auf Zeit – allein oder mit bis zu zwei Gruppenmitgliedern. Die schnellste
Zeit der Woche steht in der Bestenliste, je Klasse und getrennt nach „allein“ und „Gruppe“.

Code: `js/bossansturm.js` (eigene Datei, nach `meisterpruefung.js` geladen). Halle, Wellen, Leben, Anzeige und
Einladungen kommen aus der Prüfungsarena (`js/herausforderung.js`). Die Datei legt sich um einige ihrer Funktionen (siehe
„Technik“). Die Bosse kämpfen mit ihren eigenen Angriffen wie in der Welt (`js/bossangriffe.js`, `js/endboss.js`).

![Arenameister: Abschnitt Boss-Ansturm mit den zehn Bossen, Zeiten der Woche und Tagesbelohnung](boss-ansturm/fenster.jpg)

## Ablauf

- **Start beim Arenameister** (Prüfungsarena, Abschnitt „Boss-Ansturm“ unter dem der Arena), **ab Stufe 80**. Darunter
  ist der Knopf gesperrt („Ab Stufe 80“). Der Abschnitt zeigt die zehn Bosse, die eigenen Zeiten dieser Woche (allein,
  Gruppe), die Bestzeit allein, die Zahl der Abschlüsse und die Tagesbelohnung („heute schon erhalten“).
- **Allein oder mit der Gruppe:** „Boss-Ansturm allein“ oder „Mit Gruppe (2)“ bzw. „(3)“. Mit kommen die oben im
  Fenster gewählten Gruppenmitglieder (wie bei der Arena), wenn sie Stufe 80 haben und eine Version mit dem
  Boss-Ansturm spielen. Sie bekommen die Einladung „Boss-Ansturm“: „… geht mit der Gruppe zum Boss-Ansturm: alle
  Endbosse nacheinander, auf Zeit. Mitkommen?“. Wer unter Stufe 80 ist, lehnt automatisch ab („Den Boss-Ansturm gibt es
  erst ab Stufe 80.“).
- **Host im Kanal:** Die Halle führt, wer die Monster führt (allein man selbst, im Kanal der Host). Spielt der Host eine
  ältere Version, steht im Abschnitt „Der Host des Kanals spielt eine ältere Version – der Boss-Ansturm geht erst, wenn
  er neu lädt.“ und die Knöpfe sind gesperrt.
- **Die Bosse:** die zehn Endbosse der Karten in der Reihenfolge ihrer Stufe (Tabelle unten). Die Schattenseite hat bis
  Stufe 55 ihre eigenen Bosse (Skarn, Brakkur, Vharok, Sereth, Skadur, Veyla), danach dieselben wie die Lichtseite.
- **Kampf:** Nach dem Betreten „Boss-Ansturm · 10 Endbosse · Die Uhr läuft ab dem ersten“, kurz darauf erscheint der
  erste Boss im Norden der Halle („Boss 1 von 10 · Fenris, der Urwolf“). Die Mitte der Halle ist sein Platz
  (Vernichtung, Kristalle). Fällt ein Boss, verschwinden seine übrigen Helfer, es kommt „Boss besiegt! · Fenris, der
  Urwolf · Zeit 0:15“ und nach 2,5 Sekunden Pause der nächste.
- **Uhr:** läuft vom Erscheinen des ersten Bosses bis zum Fall des letzten. Pausen, Tode und Wege zählen mit. Die
  Anzeige links zeigt „Boss 3/10“, den Namen, die Uhr, den Fortschritt, die Leben und die Wochenbestzeit.
- **Fünf Leben** (die Arena hat drei). Nach einem Tod: „Noch 4 von 5 Leben. Starte hier neu und kämpf weiter – die Uhr
  läuft weiter.“ Jeder Tod kostet Zeit (5 Sekunden bis zum Neustart, dann halbes Leben), aber nicht gleich den ganzen
  Lauf. Der Boss behält dabei sein Leben (seit 17.02, vorher heilte er nach wenigen Sekunden). Nach dem fünften ist der
  Lauf vorbei („Boss-Ansturm verloren · 8 von 10 Bossen besiegt“).
- **Aufgeben:** über die Anzeige („Boss-Ansturm aufgeben?“ → „Ja, aufgeben“) oder durch Verlassen der Halle. Das Ende
  zählt dann nicht.
- **Ende:** Die Figur geht vor die Halle, dann kommt das Banner („Boss-Ansturm geschafft! · Zeit 7:45 · Neue
  Wochenbestzeit“) und die Übersicht: Zeit, Wertung (allein, zu zweit, zu dritt), Zwischenzeit jedes Bosses, eigene
  Wochenzeiten und Tagesbelohnung.

![Kampf gegen Fenris, links die Anzeige des Boss-Ansturms](boss-ansturm/kampf.jpg)

## Die Bosse und ihre Werte

Alle Bosse kämpfen auf Stufe 80. Leben und Schaden sind Faktoren auf die Grundwerte eines Monsters der Stufe 80
(`monsterStats`, Schaden mit dem `atkMul` des Bosses). Vom ersten bis zum letzten Boss steigen sie gleichmäßig: Leben
× 4 bis × 9, Schaden nur leicht von × 0,26 bis × 0,28. Ignar, Tarkon und Aelvyr haben ohnehin einen höheren eigenen
Angriff, darum der Sprung ab Boss 8. Die Bosse der Schattenseite sind Abwandlungen der Lichtbosse und haben dieselben
Werte.

| # | Lichtseite | Schattenseite | Leben | Angriff |
|---:|---|---|---:|---:|
| 1 | Fenris, der Urwolf | Skarn, der Nachtwolf | 150.340 | 1.196 |
| 2 | Ursus, der Waldtyrann | Brakkur, der Kohlenfürst | 171.221 | 1.206 |
| 3 | Großkhan Gorbag | Gebeinfürst Vharok | 192.101 | 1.217 |
| 4 | Höllenfürst Azaroth | Blutfürstin Sereth | 212.982 | 1.280 |
| 5 | Frostriese Ymir | Nachtriese Skadur | 233.862 | 1.291 |
| 6 | Schlangengöttin Vritra | Moormutter Veyla | 254.743 | 1.301 |
| 7 | Lichkönig Morrak | Lichkönig Morrak | 275.623 | 1.362 |
| 8 | Weltendrache Ignar | Weltendrache Ignar | 296.504 | 1.722 |
| 9 | Donnertitan Tarkon | Donnertitan Tarkon | 317.384 | 1.834 |
| 10 | Aelvyr, Wyrm des Abgrunds | Aelvyr, Wyrm des Abgrunds | 338.265 | 1.809 |

- **Angriffe:** wie in der Welt – die eigenen Angriffe der Bosse mit Warnflächen (`bossangriffe.js`), Raserei,
  Kristallschild und Vernichtung (`endboss.js`), wo der Boss sie hat. Gegen die Vernichtung hilft nur ein Lichtkreis.
- **Gruppe:** zu zweit Leben × 1,85 und Schaden × 1,1, zu dritt Leben × 2,6 und Schaden × 1,2 (der Schaden verteilt sich
  auf mehr Ziele).
- **Helfer** (Beschwörungen der Bosse): Stufe 80, 45 % des Lebens eines Monsters ihrer Art, Schaden mit gut einem
  Drittel (35 %) des Faktors ihres Bosses, also × 0,09 bis × 0,1. Mit vollem Stufe-80-Schaden trafen sie in der Messung
  härter als der Boss selbst. Seelenkristalle behalten ihre Werte (Anteil am Bossleben).

## Belohnungen

- **Je Boss:** Erfahrung wie ein Wellenmeister (6 × ein Monster der Stufe 80) und Gold (16.000–24.000, davon zahlt die
  Arena wie bei allen ihren Monstern die Hälfte). Gegenstände gibt es keine, wie überall in der Prüfungsarena.
  Seit 16.93 gilt das auch für Mitspieler: Ihr Gerät baut den Boss nur aus Art und Stufe nach und rechnete vorher mit dessen
  Grundwerten (rund 120 Gold). Jetzt kommt der Lohn aus den Regeln (`arenaLohn`), und Helfer, die mit ihrem Boss
  verschwinden, zählen nicht mehr als Sieg (`netBroadcastKill(m, true)`).
- **Haustiere:** Mini-Morrak, Mini-Ignar und Mini-Tarkon können wie in der Welt bei einem Sieg über ihren Boss kommen
  (1 zu 16, spätestens beim 40. Sieg, `docs/garderobe-haustiere-emotes.md`). Das ist so gewollt: Wer den Ansturm
  schafft, hat auch diese Bosse besiegt.
- **Einmal am Tag** beim ersten Abschluss: 100.000 Gold, 10 Seelensplitter und 1 Ätherkern. Weitere Läufe am selben Tag
  zählen für Zeiten und Erfolge.
- **Titel und Erfolge:** siehe unten.

![Übersicht am Ende: Zeit, Zwischenzeiten der zehn Bosse, Wochenzeiten und Tagesbelohnung](boss-ansturm/ergebnis.jpg)

## Bestenliste

- **Reiter „Boss-Ansturm“** in der Bestenliste: Klasse wählen, dazu „Allein“ oder „Gruppe“. Darunter „Schnellste Zeit
  dieser Woche (Montag bis Sonntag, Weltzeit). Neue Woche in 4 Tagen.“ und „Aktualisieren“. Die eigene Zeile ist
  hervorgehoben, in der Gruppenliste steht „zu zweit“ oder „zu dritt“ dabei.
- **Weltweite Liste** in der Datenbank: `ansturm/<Woche>/<klasse>_<a|g>/<uid>_<platz>` mit `{ name, t, n, lv, path,
  at }`. Geschrieben wird nur eine neue eigene Wochenbestzeit und nur mit Konto. Zeiten unter 2 Minuten und über 60
  Minuten zählen nicht (im Spiel und in den Regeln). Gelesen werden die 50 schnellsten Einträge, jeder Eintrag wird beim
  Lesen geprüft (Name, Zeit, Spieler, Stufe).
- **Datenbank-Regeln:** Block `ansturm` in `docs/firebase-regeln.json`, Anleitung in `docs/konten-einrichten.md`
  („Boss-Ansturm: Wochenbestenliste“). Die Regeln müssen in der Firebase-Konsole eingespielt werden, das geschieht nicht
  automatisch. Bis dahin lehnt die Datenbank ab. Der Reiter zeigt dann „Die weltweite Liste ist gerade nicht erreichbar.
  Hier die Spieler in deinem Kanal und deine Charaktere auf diesem Gerät.“ und fragt eine Stunde lang nicht wieder.
- **Ohne Datenbank** (oder ohne Netz): die eigene Figur, die Spieler im Kanal (ihre Wochenzeiten kommen mit dem
  Spielerzustand, Feld `bz`) und die eigenen Charaktere auf dem Gerät.

![Bestenliste, Reiter Boss-Ansturm (ohne Netz: eigene Charaktere)](boss-ansturm/bestenliste.jpg)

## Titel und Erfolge

Neue Gruppe „Boss-Ansturm“ in den Erfolgen (`js/erfolge.js`):

| Erfolg | Bedingung | Punkte | Titel |
|---|---|---:|---|
| Bossjäger | den Boss-Ansturm abgeschlossen | 10 | Bossjäger |
| Unermüdlich | den Boss-Ansturm 10-mal abgeschlossen | 20 | – |
| Gemeinsam stark | den Boss-Ansturm in der Gruppe abgeschlossen | 10 | – |
| Sturmläufer | allein in unter 10 Minuten | 25 | Sturmläufer |
| Bezwinger der Endbosse | allein in unter 7 Minuten | 50 | Bezwinger der Endbosse |

## Messung: wie schwer?

Gemessen mit einer Spieler-KI (`bakampf.js`): Stufe 80, Ausrüstung wie ein Bot der Turnierarena mit der besten Stufe
+7, Statuspunkte im Hauptwert, Klassensegen, Fertigkeiten auf Stufe 10. Sie weicht den Warnflächen aus wie ein
Begleiter (Reaktion 0,3–0,6 s), läuft bei der Vernichtung in den nächsten Lichtkreis, schlägt bei einem Kristallschild
zuerst die Kristalle, trinkt unter 40 % Leben einen Lebenstrank XXL (3.700 Leben, 80 dabei) und kämpft sonst mit Ulti,
Buffs, der stärksten bereiten Fertigkeit und dem Grundangriff. Helfer greift sie nicht gezielt an. Ein Mensch sieht die
Angriffe kommen und räumt Helfer ab.

Mit den Werten oben, je Klasse ein Lauf allein (erster Weg der Klasse):

| Klasse (Weg) | Bosse besiegt | Zeit | Tode | Tränke |
|---|---:|---:|---:|---:|
| Ninja (Dolch) | 10 / 10 | 8:00 | 1 | 20 |
| Magier (Flamme) | 10 / 10 | 9:47 | 4 | 28 |
| Krieger (Klinge) | 10 / 10 | 12:45 | 3 | 52 |
| Nekromant (Seelen) | 10 / 10 | 15:04 | 2 | 53 |
| Schamane (Drache) | 9 / 10 | – | 5 | 47 |

- Die ersten Werte (Leben × 9 bis × 22, Schaden × 0,5 bis × 0,75) waren viel zu hart: Die KI fiel schon beim ersten
  Boss. Den größten Teil des Schadens machten die Helfer mit vollem Stufe-80-Schaden, darum hängt ihr Schaden jetzt am
  Faktor ihres Bosses (erst die Hälfte, nach weiteren Läufen 35 %).
- Danach stieg der Schaden noch von × 0,28 auf × 0,33 bzw. × 0,36. Ignar, Tarkon und Aelvyr treffen aber schon mit ihrem
  eigenen Angriff 35–45 % härter als Fenris; mit dem Faktor obendrauf wurden die letzten drei zur Mauer. Jetzt steigt er
  nur noch leicht (× 0,26 bis × 0,28).
- Mit drei Leben wie in der Arena kam die KI auch mit diesen Werten meist nur bis Boss 8 oder 9 (Krieger 7, Magier 8,
  Schamane 9 von 10 besiegt). Die Tode kommen aus einzelnen Spitzen: ein Spezialangriff, dem sie nicht ausweicht, bei
  wenig Leben. Weniger Schaden änderte daran kaum etwas. Darum fünf Leben: Ein Tod kostet Zeit, aber nicht gleich den
  ganzen Lauf.
- Überleben hängt vor allem am Trankvorrat: Ein Lebenstrank XXL heilt 3.700 bei 2 Sekunden Abklingzeit. Die KI braucht
  für einen Lauf 20 bis 55 Tränke.
- Die Zeiten liegen je nach Klasse zwischen 8 und 15 Minuten; die Bestenliste ist darum je Klasse getrennt. „Unter 10
  Minuten“ (Sturmläufer) schaffen gut ausgerüstete, schnelle Figuren, „unter 7 Minuten“ (Bezwinger der Endbosse) nur
  sehr schnelle mit sehr guter Ausrüstung.

## Technik

- **Spielstand:** `p.ba = { wk: Woche, a: beste Zeit allein in dieser Woche, g: in der Gruppe, gn: wie viele dabei
  waren, ba / bg: Bestzeit allein bzw. in der Gruppe insgesamt, n: Abschlüsse, ng: davon in der Gruppe, runs: Läufe,
  tag: JJJJMMTT der letzten Tagesbelohnung }` (in `SAVE_FIELDS`). Beim Laden geprüft: Zeiten außerhalb 2–60 Minuten
  gelten als leer, in einer neuen Woche beginnen die Wochenwerte von vorn.
- **Ein Modus der Prüfungsarena:** Beim Betreten fragt `baEnter` wie „Arena betreten“ nach einer Halle, mit dem Wunsch
  `ba: 'l' | 's'` (Seite der eigenen Figur). Eingriffe in fremde Funktionen (jeweils nur für Hallen mit `S.ba` bzw.
  Läufe mit `run.ba`): `arenaHostRequest` (Stufe 80), `arenaAlloc` (Liste der Bosse), `arenaJoin` (Stufe und Version),
  `arenaInvite` und `netSocial` (Einladung mit Kennzeichen), `arenaBatches` (genau ein Boss je Welle, Uhr ab dem
  ersten), `arenaSpawnOne` (Boss im Norden, Werte `baTune`), `arenaSeen` (kein „Wellenmeister:“ im Namen, kein
  eigenes Banner), `arenaTune` (Helfer), `arenaTickHost` (Helfer verschwinden mit dem Boss, Ende mit Zeit),
  `arenaOnMsg` (eigene Nachricht `arb`: Liste der Bosse, am Ende Zeit und Spielerzahl), `arenaGo`, `arenaInviteShow`,
  `arenaStop`, `arenaDeath`, `arenaHud` und `arenaRenderMaster` (Abschnitt im Fenster).
- **Version:** Jeder Spieler meldet im Spielerzustand `bac: 1`. Fehlt das beim Host oder einem Mitspieler, läuft der
  Boss-Ansturm mit ihm nicht (ohne Spielerzustand des Hosts: nach seiner Version).
- **Zeiten:** Die Halle misst mit der Uhr des Hosts (`arenaNow`), die Anzeige und die Zwischenzeiten mit der eigenen.
  Gewertet wird die Zeit des Hosts.
- **Bestenliste:** neuer Reiter in `RANK_TABS` (`bestenliste.js`), eigene Zeichnung in `rankRender`. Abfrage mit
  `orderBy "t"` und `limitToFirst 50`, eine Minute zwischengespeichert. 400, 401 und 403 gelten als „Regeln fehlen“.
- **Übersetzung:** alle Texte in allen 14 Sprachen (66 neue Einträge, „Boss-Ansturm“: Boss Rush, Assaut des boss,
  Asalto de jefes, Assalto ai boss, Szturm bossów, Bazenstorm, Investida de chefes, Boss Akını, Serbuan Bos, Натиск
  боссов, Công phá trùm, 首领突袭, ボスラッシュ, 보스 러시).

## Tests

- **Ablauf** (`batest.js`, 2D, feste Spielschritte): Abschnitt beim Arenameister (zehn Bosse, Knöpfe, Zeiten, nach dem
  Arena-Abschnitt), Lauf allein über alle zehn Bosse (Namen, Banner, Stufe, Leben, Angriff, Helfer verschwinden, Uhr,
  Zwischenzeiten, Zeit, Tagesbelohnung 100.000 Gold, 10 Splitter, 1 Ätherkern, Übersicht, Banner nach dem Verlassen,
  Spielerzustand `bac` und `bz`), zweiter Lauf am selben Tag (keine Tagesbelohnung, Wochenbestzeit bleibt), fünf Tode
  (Texte, Herzen, Ende „verloren“), Aufgeben, Bestenliste (Reiter, Klassen, Gruppe, Liste ohne Datenbank), Einladung
  (Text, Stufe zu niedrig), Schattenseite, Erfolge, Datenbank (Kennung, Schreiben nur ab 2 Minuten, Pfad und Felder,
  ungültige und zu schnelle Einträge fallen weg, Namen werden nicht als HTML gelesen, eigene Zeile markiert, nach 401
  zurück zur Liste ohne Datenbank und eine Stunde Pause). Keine Fehler auf der Seite.
- **Schwierigkeit** (`bakampf.js`): die Messung oben.
- **Bilder** (`babilder.js`, 3D): die Bilder in dieser Datei. Die Zwischenzeiten in der Übersicht sind die eines
  früheren KI-Laufs mit dem Ninja (die Uhr wird vor jedem Sieg auf diese Zeit gestellt).
- **Übersetzung:** alle neuen Texte mit `tools/sprachen/trtest.js` geprüft.
