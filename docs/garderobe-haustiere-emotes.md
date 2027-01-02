# Garderobe, Haustiere und Emotes

Drei Sammel- und Gemeinschaftsfunktionen, jede in einer eigenen Datei und nur über Wrapper eingehängt (keine
Änderung an bestehenden Spieldateien außer den Einträgen in `index.html` und `sw.js`):

| Datei | Inhalt |
|---|---|
| `js/garderobe.js` | Garderobe (Aussehen sammeln und übertragen) und die Seite „Sammlung“ im Charakterfenster |
| `js/haustiere.js` | Haustiere: Fundorte, Folgen, 2D-Bilder, 3D-Modelle, Sammlungsseite; seit 15.89 Stufen und Boni (Abschnitt 6); seit 15.90 17 Tiere – Igelchen zum Start, neun Farm-Tiere, sieben Mini-Bosse (Abschnitt 7) |
| `js/emotes.js` | sechs Emotes: Chat-Befehle, Emote-Menü am Chat, 2D-Bilder, 3D-Haltungen |
| `neue-texte-sammeln.json` | neue sichtbare Texte für die Wörterbücher (kurze Texte in 14 Sprachen, lange nur Englisch) |
| `neue-texte-haustiere.json` | neue Texte von 15.89 (Haustier-Stufen und Boni), gleiches Format |
| `neue-texte-haustiere2.json` | neue Texte von 15.90 (Fundorte, Mini-Bosse, neue Boni), gleiches Format |

Ladefolge: direkt nach `js/arena-bots.js` (also nach Erfolgen und Ereignissen, vor `js/spiel.js`).

Bedienung: **Charakterfenster → Reiter „Sammlung“** mit den Unterseiten Garderobe und Emotes; die Haustiere haben seit 15.91 einen **eigenen Reiter „Haustiere“** direkt nach „Begleiter“ (Abschnitt 8). Eine Schneiderin
in den Städten gibt es bewusst nicht: Die Garderobe soll überall gehen (auch unterwegs und ohne Kanal), und eine neue
Figur hätte in allen Städten beider Seiten in 2D und 3D aufgestellt werden müssen. Der Reiter „Sammlung“ trägt einen
roten Punkt für neue Haustiere; neue Aussehen zählen nur am Unterreiter „Garderobe“ (sie kommen mit fast jeder Beute).
Weil der Reiter auf Stufe 80 nicht mehr in eine Zeile passt, brechen die Reiter des Charakterfensters jetzt um
(`.char-tabs { flex-wrap: wrap }`, aus `garderobe.js`).

## 1. Garderobe

**Sammeln.** Jedes Aussehen, das die Figur einmal angelegt oder erbeutet hat, kommt in die Sammlung:
- erbeutet: alles, was über `addToBag` in die Tasche kommt (Beute, Händler, Handel, Post, Tagesbelohnung …),
- angelegt: alle 2 s ein Blick auf die Ausrüstung,
- beim ersten Start mit 15.83 einmal alles, was schon in Ausrüstung, Tasche und Lager liegt (ohne „neu“-Zähler).

Gesammelt wird nur, was die eigene Klasse tragen kann (fremde Klassenrüstungen und -waffen nicht). Stufe und Weg
zählen erst beim Übertragen.

**Was ein Aussehen ist.** Je Platz, Form und Stufe, mit der Farbe des Teils – als Schlüssel `Platz:Form:Stufe:Farbe`:

| Teil | Bedeutung |
|---|---|
| Platz | `waffe`, `ruestung`, `helm`, `schultern`, `umhang`, `schild`, `schuhe`, `guertel`, `koecher` |
| Form | Waffen: Waffenart (`sword`, `axe` …); Rüstung und Helm: Klasse; sonst leer |
| Stufe | 0–9 (Gegenstandsstufe) |
| Farbe | `u` Stufenfarbe (episch/legendär/Endboss-Teil, ab Göttlich), `v0`–`v9` Farbvariante (`gearVariant`), `z<Set>` Set (`ITEM_SETS`, auch Klassensets), `e<Prägung>-<Färbung>` Ewig-Teile mit Prägung/Färbung (endgame80.js) |

Beispiele: `ruestung:krieger:3:v4` (Drachenpanzer in Waidblau), `waffe:axe:4:u`, `ruestung:krieger:9:ewyrm-gold`.

**Übertragen.** Auf der Seite Garderobe einen Platz und ein gesammeltes Aussehen wählen: Die Figur links zeigt sofort
eine Vorschau (2D-Bild bzw. 3D-Figur über `drawDoll`), „Aussehen übernehmen“ kostet Gold, „Zurück zum Original“ ist
kostenlos. Werte, Boni, Plus, Seltenheit, Leuchten und Set-Boni bleiben die des echten Teils.

Erlaubt ist nur, was die Figur selbst tragen dürfte (`wearProblem`: Klasse, Weg, Stufe – ein Ewig-Aussehen erst ab
Stufe 80, Zweihänder nur auf dem Weg des Leibes). Waffen bleiben in ihrer Art oder Gruppe, damit Haltung und Schläge
passen: Schwert ↔ Axt, Zweihänder ↔ Streitaxt; Dolch, Bogen, Fächer, Glocke, Stab, Sense und Zepter nur in sich.
Gesperrte Aussehen zählt die Seite unter „Noch gesperrt (Stufe oder Weg)“.

Preis (`GD.preis`): `(80 + 40 × (Stufe+1)²) × (1 + Spielerstufe/20)`, auf 10 gerundet.

| Aussehen | Spielerstufe 10 | Spielerstufe 30 | Spielerstufe 60 | Spielerstufe 80 |
|---|---|---|---|---|
| Stufe 0 (Grundausrüstung, Lv 1) | 180 | 300 | 480 | 600 |
| Stufe 2 (Gut, Lv 10) | 660 | 1.100 | 1.760 | 2.200 |
| Stufe 5 (Meister, Lv 30) | — | 3.800 | 6.080 | 7.600 |
| Stufe 7 (Göttlich, Lv 60) | — | — | 10.560 | 13.200 |
| Stufe 9 (Ewig, Lv 80) | — | — | — | 20.400 |

(— = Aussehen auf dieser Stufe noch gesperrt.)

**Spielstand.** `p.garderobe = { L: [Schlüssel …], neu, init }` (höchstens 800 Einträge, rund 20 KB). Das übertragene
Aussehen steht am Gegenstand: `item.optik = Schlüssel`. Es bleibt am Teil, auch abgelegt in der Tasche. Handel, Post,
Auktionshaus und Konto-Lager gehen über `itemClean` (Weißliste) und nehmen es nicht mit – das Teil ist dort wieder im
Original, die Sammlung bleibt.

**Sichtbar machen (Technik).** Spiellogik, Werte und Speichern sehen immer die echte Ausrüstung. Nur beim Zeichnen
liegt für die Dauer des Aufrufs eine Sicht-Ausrüstung an der Figur (`gdSicht`): je Teil mit Aussehen ein Objekt, das
mit `Object.create` vom echten Teil erbt (Plus, Seltenheit, Boni, Leuchten) und Stufe, Waffenart, Farbvariante, Set,
Prägung und Färbung des Aussehens trägt. `gearHue` liefert für diese Teile genau die Farbe des Aussehens (Marke
`__gdc`). Gemerkt je Ausrüstung, solange dieselben Teile mit demselben Aussehen anliegen.

In 2D trägt die Figur diese Farbe seit 17.00 auch selbst (`playerLook().hue`, `figCol` in js/figuren.js); vorher sah man
sie dort nur am Symbol.

Umgebogen (Wrapper): `drawPlayer` (2D-Welt, Charakterbild, HUD-Bild), `playerLook` (Nachbilder), `playerKey3`,
`playerConfig3`, `syncPlayer3`, `v3Portrait` (3D-Welt und Figurenbilder), `gearHue`, `addToBag`, `itemCardHtml`
(Zeile „Aussehen: …“ in der Gegenstandskarte), `netPlayerState`, `netApplyState`.

**Mitspieler.** `netPlayerState` hängt an jedes Teil mit Aussehen `eq[Platz].optik` (Schlüssel). Beim Empfang liest
`netApplyState` die Schlüssel vor dem Original (falls das den Zustand säubert), prüft sie streng (`gdLies`: nur Plätze,
Waffenarten, Klassen, Stufen, Varianten, Sets, Prägungen und Färbungen aus den eigenen Tabellen; `gdPasst`: Form passt
zum Teil) und hängt nur geprüfte Schlüssel wieder an. Beim „Betrachten“ kommt die ganze Ausrüstung mit; die Puppe zeigt
das Aussehen, die Kacheln die echten Teile.

**Erfolge** (Kategorie „Sammlung“): Modebewusst (25 Aussehen, 10 Punkte), Volle Kleiderkammer (100 Aussehen,
25 Punkte, Titel „der Gutgekleidete“).

## 2. Haustiere

Kleine Begleiter, die einem folgen. Seit 15.89 hat jedes Tier einen eigenen Bonus und steigt bis Stufe 20 auf – siehe
Abschnitt 6. Seit 15.90 hat jede Figur zuerst nur das Igelchen; alle anderen Tiere sind seltene Beute beim Farmen, dazu
sieben Mini-Bosse – siehe Abschnitt 7 (dort auch die neuen Werte). Eigene Entwürfe, je ein 2D-Bild (Seitenansicht, bis
zu 6 Bewegungsbilder, im Spiel 1,3-fach, im Pixel-Stil 1,55-fach) und ein 3D-Modell (gemeinsames Skelett mit 11 Knochen,
Modellteile mit Zeichentrick-Schattierung und Umriss); die Mini-Bosse nehmen Bild und Modell ihres Bosses.

| Tier | Bewegung | Fundort seit 15.90 (bis 15.89) |
|---|---|---|
| Igelchen | läuft | von Anfang an (Erfolg „Erste Schritte“) |
| Eulenküken | hüpft, Flügelchen | Monster bei Nacht (Erfolg „Jäger“) |
| Laternenkäfer | fliegt, leuchtender Hinterleib | Monster in Dungeons (Erfolg „Steinbrecher“) |
| Fuchsjunges | läuft | Sonnenwiesen, Dunkelwald, Dämmerwiesen (Dungeon-Bosse, 2 %) |
| Glutsalamander | läuft, glühende Flecken | Feuerberg, Titanenkamm, Aschewald (Endbosse, 5 %) |
| Kristallgeist | schwebt, kreisende Splitter | Seelensteine (Weltbosse, 8 %) |
| Schneehase | hüpft | Frostgipfel, Nachtfrost (Winterfest) |
| Mondmotte | fliegt | Seelenhain, Nebelküste (7 Tage Serie) |
| Pilzling | watschelt | Totenmoor, Schwarzmoor, Nagadschungel (14 Tage Serie) |
| Wolkenschaf | schwebt | Himmelsterrassen, Donnerklamm (Erfolg „Tierfreund“) |
| sieben Mini-Bosse | wie ihr Boss | nur genau dieser Boss (neu in 15.90) |
| Sonnenlöwenjunges | läuft, Mähne | Ruf „Verbündet“ bei allen vier Lagern (neu in 16.11, `docs/ruf-lager.md`) |

Die Vergaben über Erfolge, Tagesserie, Winterfest und Boss-Zufall (bis 15.89) gibt es nicht mehr. Die Erfolge
Tierfreund (5 Tiere, 15 Punkte) und Tierflüsterer (alle Tiere, seit 15.90 also 17, 40 Punkte, Titel „Tierflüsterer“)
zählen nur noch. Ein gefundenes Tier wird nicht von selbst gerufen; es bekommt die Marke „Neu“.

**Folgen.** Jede Figur (eigene und Mitspieler) hat höchstens ein Tier, das jedes Gerät selbst bewegt (`hstTick`, jedes
Bild über `netUpdate`): beim Laufen schräg hinter der Figur, in Ruhe schnuppert es alle 2,5–6 s an einer anderen Stelle
um sie herum und schaut zur Figur. Höchstens 430 Pixel/s (auf dem Pferd 1,8-fach), ab 560 Pixel Abstand springt es nach.
Versteckt, wenn die Figur tot, unsichtbar, hoch auf dem Drachen oder in einer anderen Halle ist.

**Zeichnen.** 2D: in die sortierte Szenenliste eingefügt (`collectScene`, nach der Fußlinie) und über `drawSceneEntity`
gezeichnet – auch in der schrägen Pixelsicht; Bilder über `getSprite` (im Pixel-Stil hart gerastert). 3D: im selben
Durchgang wie die Spielerfiguren (`syncPlayer3`), Modelle über `model3`/`actorFor` (gemeinsame Geometrie, Pool); kein
echter Schatten, nur der weiche Bodenschatten. Gebaut in 2,5-facher Größe und klein gezeigt (dünnerer Umriss), in 3D
1,7-mal so groß wie die Maße der Bauanleitung (bis 15.88 1,5-mal). Von Mitspielern zeigt das Spiel die 8 nächsten Tiere,
bei Grafik „Niedrig“ die 3 nächsten.

**Netz.** `netPlayerState` sendet `pe` (Kennung des gerufenen Tiers) und seit 15.89 `pl` (Stufe des Tiers, Zahl). Beim
Empfang zählt nur eine Kennung aus der eigenen Liste (Objekt ohne Prototyp, `hasOwnProperty`), die Stufe nur als
endliche Zahl, gerundet und auf 1–20 geklemmt (sonst ohne Stufe).

**Spielstand.** `p.haustiere = { own: { id: Zeitpunkt }, aktiv: id | '', neu: [ids], ep: { id: Erfahrung }, gl: { id:
Glückszähler }, rs: 1 }` (`ep` seit 15.89, `gl` und `rs` seit 15.90).

## 3. Emotes

| Emote | Befehle | Dauer |
|---|---|---|
| Winken | /winken, /wink, /hallo, /hi, /wave | 2,6 s |
| Sitzen | /sitzen, /setzen, /sit | bis man sich bewegt |
| Tanzen | /tanzen, /tanz, /dance | bis man sich bewegt |
| Jubeln | /jubeln, /jubel, /cheer | 2,6 s |
| Verbeugen | /verbeugen, /verbeugung, /bow | 2,3 s |
| Lachen | /lachen, /lol, /haha, /laugh (mit Sprechblase „Haha!“) | 2,6 s |

`/emote` bzw. `/emotes` öffnet das Menü. Die Befehle werden schon beim Absenden abgefangen (kein Chat, keine Rückfrage
zu den Chat-Regeln); `netChat` ist zusätzlich umgebogen. **Emote-Menü:** runder Knopf mit Gesicht rechts im Chatkasten
unter dem Schreib-Knopf; das Menü öffnet sich über dem Chat, Tippen außerhalb schließt es. Dieselben Emotes stehen auch
auf der Seite „Emotes“ der Sammlung.

Laufen, Angreifen (auch Fertigkeiten), Sprünge, Wirbel, Aufsitzen und Sterben brechen ab (`emTick`, jedes Bild). Auf dem
Reittier geht kein Emote.

**2D.** Die Figur schaut für die Geste zum Betrachter (Verbeugung: von der Seite), Waffe und Schild sind weggesteckt,
beim Sitzen und Verbeugen auch der Umhang. Neue Bilder im Laufzyklus (`WALK`, figuren.js): ein oder zwei Arme hoch mit
Schwung (Umbiegen von `hArms`), Sitzhaltung mit verschränkten Beinen vor dem Oberkörper (`hLegs`/`gearBoots`), dazu für
Jubeln, Tanzen und Lachen die fröhlichen Augen. Die Verbeugung ist ein eigenes Bild aus der Seitenansicht: Beine stehen,
der Oberkörper neigt sich ab der Hüfte (zwei Stufen). Hüpfer über `p.leap` (der Schatten bleibt am Boden), Wiegen,
Spiegeln und Lachen-Zittern über die Zeichenfläche. Alles nur während `drawPlayer`; danach liegt der echte Zustand wieder an.

**3D.** Nach der normalen Bewegung (`syncPlayer3`) setzt `emPose3` die Knochen: Winken (linker Arm, Hand schwingt),
Sitzen (Hüfte am Boden, Knie angezogen, Arme um die Knie, Umhang liegt hinten), Tanzen (Hüfte wiegt, Arme im Wechsel,
Knie heben, Figur dreht sich langsam), Jubeln (beide Arme hoch, Hüpfer), Verbeugen (Oberkörper nach vorn, rechte Hand
an die Brust), Lachen (zurückgelehnt, schüttelnd). Weich hinein (0,25 s) und bei kurzen Gesten weich heraus (0,3 s).

**Netz.** `netPlayerState` sendet `em = [Nummer in EMOTES, Zähler]`, solange die Geste läuft; ein neuer Zähler startet
sie beim Empfänger neu. Beim Empfang gilt nur `[ganze Zahl 0–5, ganze Zahl]`, sonst wird die Geste beendet.

## 4. Für die Netz-Säuberung (15.83)

Wer `netApplyState` bzw. den Zustand zentral säubert: Die neuen Felder sind `pe` (Text), `pl` (Zahl, seit 15.89),
`em` (zwei Zahlen) und `eq[Platz].optik` (Text). Meine Wrapper lesen sie vor dem Original und prüfen sie selbst streng; damit sie ankommen,
dürfen sie nur nicht schon vor `netApplyState` (an der Aufrufstelle) entfernt werden. Beim Betrachten (`ir`) kommt
`optik` an den Teilen mit; wird es dort weggesäubert, zeigt nur die Puppe das Original.

## 5. Tests

Playwright (Chromium, SwiftShader), Charakter `newCharacter(…, 'krieger', 0)`, Stufe 80, in 2D (Pixel und fein) und 3D:
Sammeln über `addToBag` und Ausrüstung, Übertragen mit Preis, gesperrte Aussehen (Weg/Stufe), Vorschau, Kauf und
Original über die Seite, Haustiere aus allen Fundorten (Stand 15.83: Serie 7, Bosse mit erzwungenem Zufall, zu niedriger
Boss, Winterfest, Erfolge – die Tests von 15.90 stehen in Abschnitt 7), Rufen/Wegschicken, Emotes über Menü, Formular und `netChat`, Abbruch beim Laufen, Mitspieler
aus dem eigenen Zustand (Aussehen, Tier, Geste sichtbar) und mit Fremdwerten (`constructor`, `__proto__`, unbekanntes
Set, falsche Waffenart, falsche Emote-Nummer – alles verworfen), Spielstand (Felder drin, Hilfsfelder nicht),
Ratgeber-Einträge, Gegenstandskarte. Keine `pageerror`.

## 6. Haustier-Stufen und Boni (15.89)

Wunsch des Spielers: Tiere besser animiert (der Igel stand „halb im Boden“, Beine und Füße waren nicht zu sehen), ein
eigener Buff je Tier („stark gegen Monster 5–10 %, je nachdem, wie stark das Haustier ist“) und Stufen, mit denen der
Buff wächst. Alles in `js/haustiere.js`; dazu eine Zeile in `js/drei-kern.js` (Namensschilder der Tiere in 3D, Kommentar
„seit 15.89“) und die neuen Texte in `neue-texte-haustiere.json`.

### Bonus je Tier

> Stand 15.89. Seit 15.90 gelten neue Fundorte und Werte, dazu Mini-Bosse und zwei Spieler-Boni – siehe Abschnitt 7.
> Formel, Wirkwege, PvP-Sperre, Stufen und Erfahrung unten gelten weiter.

Jedes Tier hat genau einen Bonus. Er wirkt nur, solange das Tier gerufen ist (immer nur eines), nur gegen Monster und nie
im PvP. Stärke nach Seltenheit: leicht zu bekommen (Erfolge am Anfang) bis 5 %, mittel (Winterfest, 7 Tage Serie) bis
7 %, selten (Bossbeute, 14 Tage Serie, Sammel-Erfolg) bis 10 %. Andere Boni entsprechend: Höchstwert etwa eine voll
gewürfelte Bonuszeile eines Gegenstands (Lebensregeneration 0,6 %, Lauftempo 5 %), Erfahrung wie Gilde und Gerichte (5 %).
Kein Tier gibt Mana oder Leben.

| Tier | Seltenheit | Bonus | Stufe 1 | Stufe 10 | Stufe 20 |
|---|---|---|---|---|---|
| Igelchen | leicht (Erfolg Stufe 10) | Stark gegen Monster | +1 % | +2,9 % | +5 % |
| Eulenküken | leicht (1.000 Monster) | Erfahrung von Monstern | +1 % | +2,9 % | +5 % |
| Laternenkäfer | leicht (50 Seelensteine) | Seelensplitter von Monstern | +2 % | +5,8 % | +10 % |
| Mondmotte | mittel (7 Tage Serie) | Stark gegen Monster | +1,4 % | +4,1 % | +7 % |
| Schneehase | mittel (Winterfest) | Lauftempo außerhalb des Kampfes | +1 % | +2,9 % | +5 % |
| Fuchsjunges | selten (Dungeon-Bosse) | Gold von Monstern | +2 % | +5,8 % | +10 % |
| Pilzling | selten (14 Tage Serie) | Lebensregeneration | +0,12 % | +0,35 % | +0,6 % |
| Wolkenschaf | selten (5 Haustiere) | Abwehr gegen Monster | +1,6 % | +4,6 % | +8 % |
| Glutsalamander | selten (Endbosse) | Stark gegen Monster | +2 % | +5,8 % | +10 % |
| Kristallgeist | selten (Weltbosse) | Stark gegen Monster | +2 % | +5,8 % | +10 % |

Wert auf Stufe L: `Höchstwert × (0,2 + 0,8 × (L − 1) / 19)` – Stufe 1 ein Fünftel, dann gleichmäßig. Gerundet auf 0,1 %
(Lebensregeneration auf 0,01 %); gezeigt wird genau der Wert, mit dem gerechnet wird (`hstBonusAuf`).

**Wirkwege** (vorhandene Rechnungen, keine neuen Formeln):

| Bonus | Weg | Warum nicht im PvP |
|---|---|---|
| Stark gegen Monster | `playerStats().monsterDmg` (Hülle um `playerStats`) | nur `hitMonster` rechnet damit; Treffer auf Spieler gehen über `pvpOutgoing` (dort zählt nur „Stark gegen Menschen“) |
| Erfahrung von Monstern | `gainXp` innerhalb von `rewardKill`, mal (1 + Bonus) | nur im Kill-Rahmen eines Monsters |
| Seelensplitter von Monstern | `giveSplinters` innerhalb von `rewardKill`, zufällig gerundet wie Sammler und Amethyst | nur im Kill-Rahmen (Monster und Seelensteine) |
| Gold von Monstern | `playerStats().goldFind` (`monsterGold`) | gilt nur für Gold von Monstern und Seelensteinen |
| Lauftempo außerhalb des Kampfes | Fußtempo in `playerStats` (`footMul`, `speed`), Obergrenze `FOOT_SPEED_CAP` wie Schuhe | erst 5 s nach dem letzten Kampf, ohne verfolgendes Monster, nie im PvP |
| Lebensregeneration | `playerStats().regen` (`REGEN_RULES` wie Ausrüstung und Gerichte) | ruht im PvP (siehe unten) |
| Abwehr gegen Monster | wie die Abwehr je Angriffsart: `attackResist` bekommt den Wert nur während `damagePlayer` für einen Monstertreffer (gleiche Untergrenze: zusammen höchstens 60 % weniger) | `damagePlayer` ruft `attackResist` bei Spielertreffern nicht auf; `pvpIncoming` rechnet ohne den Bonus |

**PvP-Sperre** (`hstImPvp`): Solange ein Duell oder die Turnierarena läuft (`pvpActive`) oder in den letzten 15 s ein
Treffer von oder gegen einen Spieler fiel (Hüllen um `pvpReceiveHit` und `pvpOutgoing` – deckt auch den offenen Kampf der
Seiten ab), gibt `playerStats` keinen Bonus des Tiers, `hstWert` liefert 0. Die Werte-Zeile zeigt dann „(PvP)“.
`playerStats` läuft jedes Bild neu (`update` in `spiel.js`) – Rufen, Wegschicken, Stufen und PvP wirken sofort.

### Stufen und Erfahrung

Stufe 1–20 je Tier, gespeichert als gesammelte Erfahrung in `p.haustiere.ep` (Spielstand-Feld `haustiere` in
`SAVE_FIELDS`). Alte Spielstände haben kein `ep`, ihre Tiere beginnen auf Stufe 1. Beim Laden geprüft (`hstState`): nur
eigene Tiere, endliche Zahlen über 0, höchstens die Erfahrung für Stufe 20.

**Erfahrung je Kill** (nur für das gerufene Tier): Erfahrung des Monsters wie bei der eigenen Figur (`m.xp × xpFactor`),
geteilt durch die eines gewöhnlichen Monsters der eigenen Stufe (`monsterStats(Stufe).xp`). Ein Monster der eigenen Stufe
gibt also etwa 1 Punkt, ein Seelenstein 6, zähe Monster und Bosse bis 8, viel schwächere fast nichts (Stufe 40 gegen
Stufe 20: 0,02). Höchstens 50 Punkte je Kill. Das Tier bekommt nur etwas, wenn die Figur aus dem Kill selbst Erfahrung
bekam (beim Stadt-Angriff zählen Kills nur durch Wachen nicht). Auf Stufe 80 geht es genauso weiter (die eigene
Erfahrung fließt dort in die Seelenstufen). Der Kill-Rahmen ist eine Hülle um `rewardKill`, die erst nach dem Laden
aller Dateien gelegt wird (`DOMContentLoaded`) – so liegen auch die Sonderbelohnungen von Riss, Stadt-Angriff, Turm und
Prüfungsarena darin.

**Kurve:** Erfahrung von Stufe L nach L+1 = `18 × L^1,6`, auf 5 gerundet.

| Stufe | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| dafür | 20 | 55 | 105 | 165 | 235 | 315 | 405 | 500 | 605 | 715 | 835 | 960 | 1.090 | 1.230 | 1.370 | 1.520 | 1.675 | 1.835 | 2.000 |
| zusammen | 20 | 75 | 180 | 345 | 580 | 895 | 1.300 | 1.800 | 2.405 | 3.120 | 3.955 | 4.915 | 6.005 | 7.235 | 8.605 | 10.125 | 11.800 | 13.635 | 15.635 |

Bei etwa 500 Monstern der eigenen Stufe je Spielstunde: Stufe 2 nach wenigen Minuten, Stufe 5 nach rund 40 Minuten,
Stufe 10 nach etwa 5 Stunden, Stufe 20 nach gut 30 Stunden – mit 1–2 Stunden am Tag einige Spielwochen. Jedes Tier
steigt für sich auf.

**Stufenaufstieg:** Banner „Igelchen · Stufe 7“ mit dem neuen Bonus (läuft gerade ein anderes Banner, 3 s später),
Meldung im System-Chat „Haustier · Igelchen · Stufe 7 · Stark gegen Monster +2,3 %“, Ton, Freudensprung des Tiers mit
ein paar hellen Funken (keine Ringe, Runen oder Sterne). Mitspieler sehen den Sprung auch (ihre Stufe `pl` steigt).

### Anzeige

- **Sammlung → Haustiere:** je Tier Stufe („Stufe 7 / 20“), Erfahrungsbalken („40 / 405 EP“, auf Stufe 20
  „Höchststufe“), Bonus jetzt, auf der nächsten Stufe und Höchstwert; fehlende Tiere zeigen ihren Bonus mit Höchstwert
  („Gold von Monstern bis +10 %“). Kopfzeile mit gerufenem Tier, Stufe und Bonus.
- **Charakterfenster → Werte → Boni:** erste Zeile „Haustier · Igelchen (Stufe 7)“ mit dem Bonus, ohne Tier „keines
  gerufen“. „Stark gegen Monster“ und „Mehr Gold“ zeigen die Summe der Ausrüstung gegen ihre Obergrenze und das Tier
  extra („20 % / 20 % + 2,3 % Haustier“) – sonst stünde dort bei voller Ausrüstung z. B. „24 % / 20 %“.
- **Welt:** kleines Schild „Igelchen (Stufe 7)“ am Tier (2D unter den Füßen wie die Namen der Stadtbewohner, 3D über dem
  Tier, Höhe mit Flug und Boden), nur mit „Namen anzeigen“. Für Mitspieler aus ihrem Zustand (`pl`), der Name aus der
  eigenen Liste.
- **Betrachten:** Zeile „Haustier: Igelchen (Stufe 7)“ unter Stufe und Klasse (aus dem geprüften Zustand des Mitspielers).
- **Ratgeber:** „Wie bekomme ich ein Haustier?“ und „Sehen andere Spieler mein Haustier?“ angepasst, neu „Welchen Bonus
  gibt mein Haustier?“ und „Wie steigt mein Haustier eine Stufe auf?“.

### Boden und Bewegung (alle zehn Tiere, 2D und 3D, auch die Tiere der Mitspieler)

- **3D-Boden:** Die Wiese ist im 3D-Bodennetz leicht gewellt (bis ±0,035 Einheiten, `drei-kern.js`), Figuren stehen aber
  auf der Höhe 0. Bei den kleinen Tieren (Pfoten kaum 0,03 hoch) versanken Füße und Beine darum oft ganz im Boden. Die
  Tiere stehen jetzt auf der echten Bodenhöhe (`hstBoden3`, dieselbe Rechnung wie das Bodennetz). Der weiche
  Bodenschatten lag 0,012 über der Höhe 0 und damit meist unter der Wiese – jetzt 0,024 über dem Boden unter dem Tier,
  bei Fliegern und Schwebern kleiner, aber immer sichtbar.
- **Igelchen:** 2D und 3D höher auf eigenen Beinchen mit dunklen Pfoten (vorher verdeckte der Bauch die Füße), helle
  Bauchkante unter dem Stachelkleid; Schnuppern mit gehobener Nase.
- **Eulenküken:** Körper eine Fußhöhe höher, Beinchen und Zehen vor dem Bauch (2D vorher dahinter versteckt); im Sprung
  angezogen.
- **Pilzling:** auf zwei Beinchen mit Schuhen (vorher stand der Stiel am Boden), watschelt zur Seite des Standbeins,
  Ärmchen schwingen.
- **Glutsalamander:** etwas höher auf den gespreizten Beinen mit Füßen, schlängelt beim Laufen (Körper, Schwanz und Kopf
  gegeneinander).
- **Fuchsjunges:** Pfote hebt sich beim Vorschwingen, Schwanz wedelt, beim Schnuppern Schwanz hoch.
- **Läufer allgemein:** Schrittfolge nach dem Tempo (höchstens 4,2 Doppelschritte je Sekunde, die Pfoten rutschen kaum),
  diagonale Beinpaare, die Pfote hebt sich beim Vorschwingen, der Körper wippt und die Beine gehen gegenläufig mit
  (Pfoten bleiben am Boden). In Ruhe: Umsehen, Schnuppern, Ohrenzucken, Atmen (2D nur im feinen Stil).
- **Hüpfer (Eulenküken, Schneehase):** Der Sprungbogen läuft immer zu Ende und landet genau auf dem Boden (vorher hing
  ein Hüpfer beim Anhalten in der Luft bzw. sprang auf den Boden zurück), Sprungtakt nach dem Tempo.
- **Flieger und Schweber:** wie bisher in der Luft (2D 15 bzw. 8 Einheiten, 3D 0,42 bzw. 0,24), mit sichtbarem Schatten
  darunter; größere Schatten für Laternenkäfer und Mondmotte.
- **2D-Bilder:** schon beim Backen vergrößert (vorher wurde das fertige Pixelbild um 1,3 gestreckt – im Pixel-Stil
  verschwammen Beine und Augen), im Pixel-Stil 1,55-fach, Schatten dort kräftiger.
- **3D-Größe:** 1,7- statt 1,5-mal die Maße der Bauanleitung – im Verhältnis zur Figur so groß wie in 2D, Beine und
  Pfoten sind bei normalem Kameraabstand besser zu sehen.
- **„Rufen“-Knopf** auf der Sammlungsseite wieder golden (`.mini-btn` aus `style.css` überschrieb den Grund von
  `.btn-primary`: dunkle Schrift auf dunklem Knopf).

### Tests (15.89)

Playwright (Chromium, SwiftShader, eigener Server auf Port 91xx, Service Worker per Route aus, äußere Ziele blockiert):
Nahaufnahmen aller zehn Tiere in 3D (Seite und schräg von oben, Stand und zwei Laufbilder) und in 2D (fein und Pixel),
vorher und nachher; Bodenschatten über einem Flieger; Schaden gegen ein Monster ohne Tier, Igelchen Stufe 1 und 20,
Mondmotte und Kristallgeist Stufe 20 (Verhältnis 1,010 / 1,047 / 1,067 / 1,098 bei ganzzahligem Schaden); roher
PvP-Schaden mit und ohne Tier gleich, nach einem PvP-Treffer kein Bonus, eingehender Spielertreffer gleich; Abwehr
(1.000 → 920 bzw. 984), Gold (1.000 → 1.100), Regeneration (+0,006), Lauftempo (+5 %, im Kampf nicht); Erfahrung mit
Eulenküken (×1,05), Tier-Erfahrung je Kill (gleiche Stufe 1, viel schwächer 0,02, auf Stufe 80 weiter 1, Seelenstein 6,
Deckel 50); Stufenaufstieg mit Banner und Meldung; Seelensplitter im Kill-Rahmen (+10 %), außerhalb unverändert; Netz
(`pe`/`pl` durch `netCleanState`, fremde Werte 99 → 20, −3 → 1, Text → keine Stufe, `constructor`/`__proto__`
verworfen); Sammlungsseite, Werte-Zeile, Ratgeber; Speichern und Laden (Stufe 12 bleibt, alter Stand → Stufe 1).
Keine `pageerror`.

## 7. Neustart mit dem Igelchen, Tiere als Beute, Mini-Bosse (15.90)

Wünsche: „Setz mal alle zurück, nur ein Igelchen“, Tiere als Belohnung von Bossen, Dungeons und beim Farmen, das Igelchen
behält „Stark gegen Monster“, die anderen bekommen PvE-/PvP-Wirkungen (z. B. „stark gegen Seelensteine“), Boss-Tiere sind
Mini-Ausgaben ihres Bosses, und die Stufe der Tiere soll man sehen. Alles in `js/haustiere.js`; dazu eine Zeile in
`js/drei-figuren.js` (kein Leuchtkreis unter den Mini-Bossen, Kommentar „seit 15.90“) und die neuen Texte in
`neue-texte-haustiere2.json`.

### Einmaliger Umbau

Je Figur genau einmal (`hstUmbau`, Marke `p.haustiere.rs = 1`, beim ersten `hstState` nach dem Laden): danach gehört der
Figur nur das Igelchen (es kommt dazu, wenn es fehlte), `neu` ist leer, Erfahrung bleibt nur beim Igelchen, Glückszähler
leer. Gerufen ist das Igelchen – außer die Figur hatte bewusst keines gerufen (`aktiv: ''` bei vorhandenen Tieren), dann
bleibt es dabei. Neue Figuren haben das Igelchen gerufen. Alle alten Vergaben (Erfolge, Tagesserie, Winterfest,
Boss-Zufall, die 3-s-Prüfung) sind entfernt, sonst käme nach dem Umbau alles gleich wieder. Gefundene Tiere werden nicht
mehr von selbst gerufen.

### Fundorte, Chancen und Glückszähler

Ein **Versuch** ist ein besiegtes Monster, für das die Figur Erfahrung bekommt (derselbe Kill-Rahmen wie die
Tier-Erfahrung, `rewardKill`). Jeder würfelt selbst, je Versuch für jedes passende Tier, das er noch nicht hat:

| Tier | Fundort (Versuch) | Chance | sicher nach | im Schnitt |
|---|---|---|---|---|
| Fuchsjunges | Monster in Sonnenwiesen, Dunkelwald, Dämmerwiesen | 1 : 1.500 (0,067 %) | 3.750 | ≈ 1.380 Monster |
| Schneehase | Frostgipfel, Nachtfrost | 1 : 1.500 | 3.750 | ≈ 1.380 Monster |
| Pilzling | Totenmoor, Schwarzmoor, Nagadschungel | 1 : 1.500 | 3.750 | ≈ 1.380 Monster |
| Glutsalamander | Feuerberg, Titanenkamm, Aschewald | 1 : 1.500 | 3.750 | ≈ 1.380 Monster |
| Mondmotte | Seelenhain, Nebelküste | 1 : 1.500 | 3.750 | ≈ 1.380 Monster |
| Wolkenschaf | Himmelsterrassen, Donnerklamm | 1 : 1.500 | 3.750 | ≈ 1.380 Monster |
| Eulenküken | Monster bei Nacht (`isNight` oder Nachtwesen), nicht in Dungeons | 1 : 1.200 (0,083 %) | 3.000 | ≈ 1.100 Monster |
| Laternenkäfer | Monster in Dungeons | 1 : 1.200 | 3.000 | ≈ 1.100 Monster |
| Kristallgeist | Seelensteine | 1 : 70 (1,4 %) | 175 | ≈ 64 Steine |
| Mini-Ignar | Weltendrache Ignar | 1 : 16 (6,3 %) je Sieg | 40 | ≈ 15 Siege |
| Mini-Tarkon | Donnertitan Tarkon | 1 : 16 | 40 | ≈ 15 Siege |
| Mini-Morrak | Lichkönig Morrak | 1 : 16 | 40 | ≈ 15 Siege |
| Mini-Varnhal | Weltboss Kristallkoloss Varnhal | 1 : 12 (8,3 %) | 30 | ≈ 11 Siege |
| Mini-Aurun | Weltboss Seelenschemen Aurun | 1 : 12 | 30 | ≈ 11 Siege |
| Mini-Morvath | Weltboss Riffkönig Morvath | 1 : 12 | 30 | ≈ 11 Siege |
| Mini-Helyra | Weltboss Sonnenkoloss Helyra | 1 : 12 | 30 | ≈ 11 Siege |

Ziel: Farm-Tiere bei gezieltem Farmen im Schnitt 2–4 Stunden (gerechnet mit rund 500 Monstern bzw. 25 Seelensteinen je
Stunde: ≈ 2,2–2,8 h), Boss-Tiere im Schnitt 10–25 Siege; sicher spätestens beim 2,5-Fachen von 1/Chance. Die Mini-Bosse
kommen aus Karten, die beide Seiten erreichen (drei Endbosse und die vier Weltbosse).

- **Glückszähler** `p.haustiere.gl[id]`: zählt die Versuche ohne Fund; erreicht er `sicher`, kommt das Tier sicher. Ein
  Monster mehr als 10 Stufen unter der eigenen Figur zählt nur ¼ Versuch (Chance und Zähler), damit hohe Figuren in
  niedrigen Gebieten nicht in Minuten fertig sind; Bosse zählen immer voll. Gespeichert wie `ep`: beim Laden nur Tiere mit
  Fundort, die man noch nicht hat, endliche Zahlen über 0, höchstens `sicher`, auf 2 Stellen gerundet.
- **Fund** (`hstGeben`): Banner „Neues Haustier!“, Ton, Meldung im Protokoll, Marke „Neu“ (roter Punkt am Reiter
  „Sammlung“), Zähler gelöscht, Spiel gespeichert.
- **Gebiet** über `zoneAt(m.x, m.y)` (bzw. `m.zone`), Dungeon über `zone.dungeon`, Nacht über `isNight()`/`nightMob(m)`.

### Boni (Stufe 1 ein Fünftel, Stufe 20 der Höchstwert, Formel wie in Abschnitt 6)

| Tier | Bonus | Stufe 1 | Stufe 10 | Stufe 20 |
|---|---|---|---|---|
| Igelchen | Stark gegen Monster | +1 % | +2,9 % | +5 % |
| Fuchsjunges | Gold von Monstern | +1 % | +2,9 % | +5 % |
| Schneehase | Lauftempo außerhalb des Kampfes | +1 % | +2,9 % | +5 % |
| Pilzling | Lebensregeneration | +0,1 % | +0,29 % | +0,5 % |
| Eulenküken | Erfahrung von Monstern | +1,2 % | +3,5 % | +6 % |
| Glutsalamander | Abwehr gegen Monster | +1,2 % | +3,5 % | +6 % |
| Laternenkäfer | Seelensplitter von Monstern | +1,6 % | +4,6 % | +8 % |
| Kristallgeist | Stark gegen Seelensteine | +1,6 % | +4,6 % | +8 % |
| Mondmotte | Erfahrung von Monstern | +1,6 % | +4,6 % | +8 % |
| Wolkenschaf | Abwehr gegen Monster | +1,6 % | +4,6 % | +8 % |
| Mini-Ignar | Stark gegen Monster | +2 % | +5,8 % | +10 % |
| Mini-Varnhal | Stark gegen Seelensteine | +2 % | +5,8 % | +10 % |
| Mini-Helyra | Stark gegen Bosse | +2 % | +5,8 % | +10 % |
| Mini-Aurun | Stark gegen Bosse | +1,6 % | +4,6 % | +8 % |
| Mini-Morvath | Abwehr gegen Monster | +1,8 % | +5,2 % | +9 % |
| Mini-Morrak | Stark gegen Spieler | +1 % | +2,9 % | +5 % |
| Mini-Tarkon | Abwehr gegen Spieler | +1 % | +2,9 % | +5 % |

Kein Tier gibt Mana oder Leben. Neue Wirkwege:

| Bonus | Weg |
|---|---|
| Stark gegen Seelensteine / Bosse | Hülle um `kindDmgBonus` (wie „Stark gegen …“ der Ausrüstung): nur für die eigenen Werte (`game.stats`), nur gegen `m.isStone` bzw. Bosse und Endbosse (`type.boss`/`type.raid`, keine Seelenkristalle); ruht im PvP wie alle PvE-Boni (`hstImPvp`) |
| Stark gegen Spieler | Hülle um `pvpOutgoing`: roher Schaden an Spielern × (1 + Bonus), wie die Seelenstufen |
| Abwehr gegen Spieler | Hülle um `pvpIncoming` (nur für die eigenen Werte): eingehender roher Spielertreffer × (1 − Bonus), vor Rüstung und Deckeln |

Die beiden **Spieler-Boni** wirken nur im offenen Kampf der Seiten: läuft ein Duell oder die Turnierarena (`pvpActive`,
`hstPvpWert`), sind sie 0. Die PvE-Boni ruhen weiter in jedem PvP (Abschnitt 6). Die Sammlung schreibt dazu „(nur im
offenen Kampf der Seiten)“.

### Mini-Bosse

- **3D** (`hstMini3`): das echte Modell des Bosses über `monsterBuild` mit eigenem Modellschlüssel `hstmini:<typ>`
  (nichts mit dem Boss geteilt), verkleinert auf 0,56–0,74 Einheiten (`mini.h3`). Bewegt wie der Boss selbst: Endbosse
  mit eigenem Modell über `bossAnim3`, die anderen über `animateCreature`, mit einer Stellvertreter-Figur ohne Ziel
  (Atmen, Laufen, Umsehen; Geister schweben) – keine Angriffe, keine Dauereffekte (`BS_LIVE3` wird gelöscht), kein
  Boss-Schein, kein echter Schatten. Steht auf `hstBoden3` (Bodenhöhe wie bei den anderen Tieren), weicher Bodenschatten
  darunter. Der Leuchtkreis, den starke Monster am Boden tragen (`monsterFlair3`), fehlt: `b.ohneKreis` (eine Zeile in
  `drei-figuren.js`).
- **2D** (`hstMiniSprite`): das 2D-Bild des Bosses (`MONSTER_ART`), auf 20–25 Einheiten verkleinert (im Spiel 1,3-fach,
  im Pixel-Stil 1,55-fach), Laufbilder 0–3 beim Gehen; Geister schweben, die anderen wippen im Stehen leicht (höchstens
  gut einen Bildpunkt); Schatten wie bei den anderen Tieren.
- Netz: `pe` mit der Kennung des Mini-Bosses (aus der eigenen Liste), `pl` wie bisher.

### Stufe sichtbar

- **Welt:** an jedem Tier (eigene und die der Mitspieler) eine kleine runde goldene Plakette mit der Stufe – immer, nicht
  mehr nur mit „Namen anzeigen“; der Name steht mit „Namen anzeigen“ daneben. 2D unter den Füßen, 3D über dem Tier.
  Mitspieler ohne `pl` (ältere Versionen): nur der Name. Stufe der Mitspieler geklemmt 1–20, Name aus der eigenen Liste.
- **Sammlung → Haustiere:** jedes Bild rund wie das Porträt oben links (auf das Tier zugeschnitten, `hstZuschnitt`), bei
  eigenen Tieren die Stufe als runde Plakette unten rechts. Fehlende Tiere: dunkler Umriss, Bonus „bis …“, Fundort,
  Chance je Versuch und Glück („Glück 1.234 / 3.750“). Eigene Gruppe „Mini-Bosse“.
- **Ratgeber:** „Wie bekomme ich ein Haustier?“, „Sehen andere Spieler mein Haustier?“ und „Welchen Bonus gibt mein
  Haustier?“ neu geschrieben.

### Tests (15.90)

Playwright (Chromium, SwiftShader, eigener Server auf Port 91xx, Service Worker per Route aus, äußere Ziele blockiert),
2D (Pixel) und 3D:

- alter Spielstand mit acht Tieren, Erfahrung, gerufenem Fuchsjungen, erledigten Erfolgen, Winterfest und Serie → nur das
  Igelchen (Erfahrung 900 bleibt, Stufe 7), gerufen, `neu` leer; nach 4,5 s Spiel, Speichern und Laden weiter nur das
  Igelchen; bewusst keines gerufen → bleibt leer; neue Figur → Igelchen gerufen;
- Funde: echter Kill in den Sonnenwiesen zählt 1, zu schwaches Monster 0,25; Zähler 3.749 → nächster Kill bringt das
  Fuchsjunge (Banner, Marke „Neu“, Zähler weg); erzwungener Zufall am Seelenstein → Kristallgeist; Weltboss/Endboss
  zählen nur für ihren Mini-Boss, fremder Boss nicht; erzwungener Fund Mini-Ignar; Prüfung fremder Zähler (zu hoch →
  `sicher`, eigenes Tier, negativ, Text, `constructor` verworfen);
- Mini-Bosse in 3D: Modellhöhe wie `mini.h3`, Füße auf der Bodenhöhe (Geist schwebt 0,12–0,2), Schatten 0,024 darüber,
  Knochen bewegen sich im Stehen und beim Laufen, kein Leuchtkreis; in 2D Laufbilder wechseln, Geist schwebt;
- Spieler-Boni Stufe 20: offener Kampf roher Schaden 82 → 86 (Mini-Morrak), eingehend 19 → 18 (Mini-Tarkon); im Duell
  und in der Turnierarena unverändert; Stark gegen Seelensteine bzw. Bosse +10 % nur gegen Steine bzw. Bosse;
- Netz: `pe`/`pl` durch `netCleanState`, fremde Stufe 33 → 20, unbekannte Kennung verworfen; Speichern und Laden der
  Glückszähler; Sammlungsseite (17 Karten, 7 Mini-Bosse, Plaketten nur an eigenen Tieren), Werte-Zeile. Keine `pageerror`.

## 8. Eigener Reiter „Haustiere“ (15.91)

- **Wo:** Charakterfenster → Reiter **„Haustiere“**, direkt nach „Begleiter“ (vorher Sammlung → Haustiere; zu lange
  Wege). Die Zahl am Reiter zeigt neu gefundene Tiere. Die Sammlung hat nur noch Garderobe und Emotes.
- **Steckbrief oben:** das angeklickte Tier, sonst das gerufene, sonst das Igelchen – großes rundes Bild mit
  Stufen-Plakette, Beschreibung, Stufe und Erfahrungsbalken, Bonus jetzt / nächste Stufe / Höchstwert, wo der Bonus wirkt
  (gegen Monster bzw. nur im offenen Kampf der Seiten), Fundort, bei fehlenden Tieren Chance und Glück, „Rufen“ oder
  „Wegschicken“. Darunter alle Karten wie bisher; ein Klick auf eine Karte zeigt ihren Steckbrief (`HST_UI.wahl`).
- **Leben:** Haustiere kämpfen nicht und haben deshalb kein Leben; der Steckbrief zeigt Stufe und Erfahrung.
- Meldung, Werte-Zeile und Ratgeber verweisen auf „Charakterfenster → Haustiere“.

## 9. Porträts der Haustiere aus den 3D-Modellen (15.93)

Wunsch: Die Bilder der Mini-Bosse waren kaum zu erkennen. Sie sollten von vorn zu sehen sein und mehr Einzelheiten zeigen.

- **Vorher:** Karten und Steckbrief zeigten ein kleines 2D-Bild aus der Spielwelt. Bei den Mini-Bossen war es das
  verkleinerte 2D-Bild des Bosses, seitlich, dunkel und mit wenigen Bildpunkten.
- **Jetzt:** Jedes der 17 Tiere hat ein fertiges Porträt aus seinem echten 3D-Modell. Es ist von vorn gesehen, etwa 17°
  gedreht, damit es Tiefe hat. Die Mini-Bosse nutzen das Modell ihres Bosses (`monsterBuild`) in dessen ruhiger Haltung
  (`bossAnim3`), die anderen Tiere ihr Tiermodell (`HST_BAU3`).
  - Flache Tiere mit Flügeln sind schräg von oben gesehen: Mondmotte, Laternenkäfer und Glutsalamander.
  - Das Licht entspricht dem Figurenbild im Inventar, dazu kommt ein Gegenlicht für eine helle Kante vor dem dunklen Rund.
- **Dateien:** `bilder/haustiere/<id>.webp` (336 × 336, durchsichtig) und die dunkle Silhouette `<id>-d.webp` für
  noch nicht gefundene Tiere. Zusammen sind es 34 Dateien und rund 320 KB, vorab gespeichert im Service Worker (`sw.js`).
- **Erzeugen:** `node tools/haustier-bilder.js [URL] [Zielordner]` bei laufendem lokalem Server. Mit `NUR=id1,id2`
  entstehen nur diese Tiere. Nach einer Änderung an einem Modell einfach neu erzeugen.
- **Im Spiel:** `hstBildUrl` gibt für die Tiere in `HST_BILD_DATEI` den Dateipfad zurück, im 2D- und im 3D-Modus gleich.
  Ein künftiges Tier ohne fertiges Bild bekommt weiter das gebackene 2D-Bild (`hstBildGebacken`).
- **Unverändert:** Die Tiere in der Spielwelt selbst (2D-Bild bzw. 3D-Modell) sehen aus wie bisher.

## 10. Gezeichnete Bilder der Mini-Bosse (15.94)

Wunsch: Auch mit den Bildern aus 15.93 waren die Mini-Bosse kaum zu erkennen, etwa Mini-Tarkon, Mini-Morvath,
Mini-Helyra und Mini-Aurun. Die Bilder sollten neu gemacht werden und viel mehr Einzelheiten zeigen.

- **Ursache:** Die 3D-Modelle der Bosse bestehen aus wenigen groben Grundformen. Als kleines Bild bleibt davon nur ein
  Umriss übrig.
- **Jetzt:** Jeder der 7 Mini-Bosse hat eine eigene Zeichnung von vorn als SVG in `tools/haustier-svg/<id>.svg`. Sie haben
  einen dunklen Umriss, Schattierung durch Verläufe, Glanzlichter, große Augen und die Merkmale ihres Bosses:

| Mini-Boss | Merkmale |
|---|---|
| Mini-Ignar | Roter Drache mit Hörnern, Flügeln, Bauchschuppen, Flammenschwanz und einem Wölkchen warmer Luft |
| Mini-Tarkon | Steintitan mit Gewitterwolken-Bart, Blitzkrone, leuchtenden Blitzadern und Steinhammer |
| Mini-Morrak | Totenschädel mit riesiger, schiefer Krone, Robe mit Goldsaum, Stab mit grüner Kugel und grüner Flamme |
| Mini-Varnhal | Golem aus geschliffenen lila Kristallen mit leuchtendem Kern und Kristallkrone |
| Mini-Aurun | Schwebender Geist mit Kapuze, Zackenkrone mit Blättern, leuchtenden Augen und goldenen Seelenlichtern |
| Mini-Morvath | Riff-Skorpion mit großen Scheren, Stielaugen, Korallenkrone und Stachelschwanz |
| Mini-Helyra | Marmorkoloss mit Goldbrustplatte, Sonnenstein und Sonnenscheibe hinter dem Kopf |

- **Erzeugen:** `tools/haustier-bilder.js` nimmt das SVG statt des Modells, sobald eins für das Tier da ist. Zuschnitt,
  Größe 336 × 336, WebP und Silhouette `-d` sind gleich wie bei den anderen Tieren. Die 10 übrigen Haustiere behalten
  ihre Bilder aus den 3D-Modellen.
- **Im Spiel:** Die Dateinamen bleiben gleich (`bilder/haustiere/<id>.webp`), deshalb ändert sich am Code nichts.
