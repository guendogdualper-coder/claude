# Set-Ausrüstung (seit 14.55)

Jede Lv-60-Instanz, der Höllenthron (Thron der Unterwelt, Abaddor), die beiden Lv-80-Instanzen im Kristallabgrund und
(seit 15.45) die vier Lv-80-Instanzen der Nebelküste und der Himmelsterrassen haben ein eigenes Set. Wer mehrere Teile desselben Sets anlegt, bekommt zusätzliche Boni in Stufen.

## Regeln

- **Welche Teile:** jedes **epische oder legendäre** Teil ab Göttlich (Lv 60), das in dieser Instanz fällt:
  Instanzboss (`instFinalLoot` → `instEpicItem`, `dropLegendary`), Wächter (`instMiniLoot`), im Höllenthron auch die
  Wächter Zerberos/Ifrah (`htGuardLoot`), die neuen Wächter und Abaddor (`raidLoot`, `htLoot`).
  Normale Beute (`rollLoot`), Händlerware, Endbosse der Maps und Teile unter Lv 60 tragen **nie** ein Set.
- **Kennung:** `item.set = '<id>'` (Zeichenkette, gleich der Kennung der Instanz in `DUNGEONS`), Daten in
  `ITEM_SETS` (js/daten/gegenstaende.js), Logik in js/seltenheit.js (`setTagItem`, `setCounts`, `setBonusStats`,
  `setInfoHtml`, `setCharHtml`).
- **Teile eines Sets:** die Plätze der Klasse – Waffe, Rüstung, Helm, Schultern, Umhang, Schuhe, Gürtel, bei Krieger
  und Ninja dazu Schild / Nebenhand / Köcher (7 bzw. 8 Plätze). Welche Klasse und welcher Gegenstand fallen, bleibt
  wie bisher (für die eigene Klasse, Hauptwerte passend).
- **Zählen:** nur **angelegte** Teile, die die Figur tragen kann (eine Waffe in der Nebenhand nur, wenn sie dort
  wirkt). Die Stufen zählen zusammen: bei 6 Teilen wirken die Boni für 2, 4 und 6.
- **Wirkung:** die Set-Boni werden in `playerStats` (js/spieler.js) zu den Boni der Ausrüstung gezählt, **vor** den
  Obergrenzen (`BONUS_CAPS`), können also keine Obergrenze überschreiten. `main` ist der Hauptwert der Klasse
  (Krieger Stärke, Ninja Geschick, Schamane/Nekromant/Magier Intelligenz).
- **PvP:** Leben aus Set-Boni zählt wie Leben aus Ausrüstungs-Boni nur zu 30 % (`s.bonusHp`, `PVP_DMG.lifeShare`).
  Alles andere wirkt wie gleich hohe Ausrüstungs-Boni (gleiche Obergrenzen, gleiche PvP-Faktoren `PVP_DMG`,
  `PATH_DMG`); eine eigene PvP-Dämpfung der Set-Boni gibt es nicht, weil die Werte bewusst klein sind (6 Teile ≈ drei
  zusätzliche epische Bonuszeilen, verteilt auf sechs Teile, die man dafür statt freier Wahl tragen muss).
- **Erhalten bleibt `set`** beim Schmieden (+), Verstärken, Switcher, Sternenstein, im Spielstand (lokal und Cloud),
  im Konto-Lager, im direkten Handel, in Post und Auktionshaus (`itemClean` übernimmt nur bekannte Sets, nur episch
  ab Göttlich) und im Netz (`netPlayerState` sendet `eq[slot].set` für die Set-Optik bei Mitspielern).

## Anzeige

- Hinweis (Inventar, Lager, Handel, Auktionshaus, Post – alle über `itemTipHtml`), Detailansicht im Inventar,
  Betrachten eines Mitspielers, Handelsdetail: Kasten mit Set-Name (Farbe `SET_COLOR` #3fe0a8), „angelegt/Plätze“,
  Liste der Plätze (angelegte hell mit ✓), Stufen (aktive grün, inaktive grau).
- Schmied: Zeile „Set: Name“ unter der Seltenheit.
- Beute: zusätzliche Chatzeile „Set-Teil: Name (n/m angelegt)“ in Set-Farbe.
- Charakterfenster, Seite „Werte“: Abschnitt „Set-Boni“ mit allen Sets, von denen mindestens 2 Teile angelegt sind.
- Eingang der Instanz: Hinweis, welches Set es dort gibt.

## Sets und Boni

Stufe 60 (acht Instanzen, Teile Lv 60–70):

| Instanz | Set | 2 Teile | 4 Teile | 6 Teile |
|---|---|---|---|---|
| Gletschergruft | Raureifgewand der Frostkönigin | Angriff +20, Abwehr gegen Magie +3 % | Leben +400, Hauptwert +6 | Krit. Schaden +8 %, Krit. Treffer +2 % |
| Feste des Nordlichts | Wehr des Winterfürsten | Verteidigung +15, Leben +300 | Angriff +20, Hauptwert +6 | Schadensreduktion +3 %, Max. Leben +3 % |
| Versunkene Moorkrypta | Moorgeflecht der Moormutter | Angriff +20, Vergiftungschance +2 % | Leben +400, Hauptwert +6 | Fertigkeitsschaden +4 %, Lebensraub +1 % |
| Knochenkathedrale | Knochenornat des Totenfürsten | Angriff +20, Stark gegen Untote +4 % | Leben +400, Hauptwert +6 | Fertigkeitsschaden +3 %, Erlittener Schaden −2 % |
| Donnerschmiede | Blitzharnisch des Donnerschmieds | Angriff +20, Angriffstempo +3 % | Verteidigung +15, Leben +400 | Hauptwert +8, Krit. Schaden +6 % |
| Sturmhorst | Sturmfedern der Sturmkönigin | Angriff +20, Lauftempo +2 % | Leben +400, Hauptwert +6 | Angriffstempo +5 %, Ausweichen +2 % |
| Glutkessel | Glutpanzer des Magmafürsten | Angriff +20, Abwehr gegen Nahkampf +3 % | Leben +400, Hauptwert +6 | Normaler Schaden +4 %, Krit. Schaden +4 % |
| Aschenzitadelle | Aschenkrone des Aschenkaisers | Angriff +20, Krit. Treffer +1 % | Leben +400, Hauptwert +6 | Fertigkeitsschaden +3 %, Krit. Schaden +5 % |

Höllenthron (Thron der Unterwelt, Wächter Lv 64–69, Abaddor Lv 72; etwa ×1,2):

| Instanz | Set | 2 Teile | 4 Teile | 6 Teile |
|---|---|---|---|---|
| Thron der Unterwelt | Höllenornat des Abaddor | Angriff +25, Stark gegen Teufel und Dämonen +4 % | Leben +500, Hauptwert +7 | Fertigkeitsschaden +4 %, Schadensreduktion +3 % |

Stufe 80 (Kristallabgrund, Teile Lv 70–80; etwa ×1,5):

| Instanz | Set | 2 Teile | 4 Teile | 6 Teile |
|---|---|---|---|---|
| Spiegelgruft | Spiegelglas der Herrin Aelthys | Angriff +30, Abwehr gegen Magie +4 % | Leben +600, Hauptwert +9 | Fertigkeitsschaden +5 %, Krit. Treffer +2 % |
| Thron der Leere | Leerenpanzer des Nihilor | Angriff +30, Lebensraub +1 % | Leben +600, Hauptwert +9 | Krit. Schaden +8 %, Schadensreduktion +3 % |

Stufe 80 (Nebelküste, Map 18, und Himmelsterrassen, Map 19, seit 15.45; Teile Lv 70–80, gleich stark, eigene
Schwerpunkte):

| Instanz | Ecke | Set | Farbe | 2 Teile | 4 Teile | 6 Teile |
|---|---|---|---|---|---|---|
| Gezeitengrotte | Nebelküste oben links | Perlmutt der Gezeitenherrin | #5fe8d8 | Angriff +30, Lebensregeneration +0,3 % | Leben +600, Hauptwert +9 | Max. Leben +4 %, Fertigkeitsschaden +4 % |
| Nebelwrack | Nebelküste unten rechts | Nebelmantel des Geisterkapitäns | #a8d8b0 | Angriff +30, Abwehr gegen Fernkampf +4 % | Leben +600, Hauptwert +9 | Normaler Schaden +5 %, Ausweichen +2 % |
| Sonnentempel | Himmelsterrassen oben links | Sonnenpanzer des Sonnenwächters | #ffd36a | Angriff +30, Verteidigung +20 | Leben +600, Hauptwert +9 | Schadensreduktion +3 %, Erlittener Schaden −2 % |
| Wolkenhort | Himmelsterrassen unten rechts | Sturmschwingen des Sturmdrachen | #bfe4ff | Angriff +30, Lauftempo +2 % | Leben +600, Hauptwert +9 | Angriffstempo +5 %, Krit. Treffer +2 % |

## Einordnung der Werte

- Eine epische Bonuszeile auf Lv 60 bringt etwa Angriff +10–48, Leben 200–1000, 2–6 % bei Prozent-Boni.
- 6 Teile eines Lv-60-Sets ≈ Angriff +20 (+3 aus dem Hauptwert bei Stärke), Leben +400, zwei kleine Prozentwerte –
  zusammen etwa drei zusätzliche Bonuszeilen. Gemessen (Krieger Lv 70, Gletschergruft): 2 Teile Angriff +20; 4 Teile
  Angriff +23, Leben +400; 6 Teile dazu Krit. Treffer +2 %, Krit. Schaden +8 %.
- Ein Spieler mit Lv-70-Gesamtwerten von rund 700 Angriff und 5000 Leben gewinnt damit etwa 3 % Angriff und 8 %
  Leben (im PvP davon 30 %).

## Erweitern

Neues Set: Eintrag in `ITEM_SETS` mit der Kennung der Instanz (`DUNGEONS[].id`), Name, `from`, `color`, `tiers`.
Neue Bonus-Schlüssel müssen in `playerStats` ausgewertet werden (alle aus `BONUS_TYPES`, `SPECIAL_BONUS_TYPES` und
`main` sind es schon). Texte zusätzlich in js/sprachen/en.js.

## Klassen-Sets (seit 15.40, zweite Reihe seit 15.45)

Je Klasse zwei legendäre Lv-80-Sets mit eigenem Aussehen (js/klassensets.js, `KLASSEN_SETS` und `KLASSEN_SETS2`, in
`ITEM_SETS` mit `cls` und `reihe`). Die beiden Reihen haben eigene Kennungen und zählen getrennt; man kann sie mischen
(z. B. 3 + 3 Teile: von jeder Reihe die Stufe für 2 Teile).

Erste Reihe – aus Spiegelgruft, Thron der Leere und Thron der Unterwelt (`KS.quellen`):

| Klasse | Set | Kennung | Farbe | Merkmale in 3D |
|---|---|---|---|---|
| Krieger | Rüstung des Drachenkaisers | drachenkaiser | #ff6a2a | Rückenkamm eines Drachen vom Stirnrand bis in den Nacken, Glutzacken auf den Schultern, Drachenschwingen im Rücken |
| Ninja | Gewand des Mondschattens | mondschatten | #8a6aff | breite silberne Mondsichel an der Stirn (Spitzen nach oben), Sichelklingen auf den Schultern, Mondring hoch hinter dem Kopf |
| Schamane | Tracht des Sturmgeists | sturmgeist | #3fe0c8 | Goldbogen mit Stirnjuwel und Federn, Federmantel, Geisterperlen, Schwingen |
| Nekromant | Ornat des Seelenkönigs | seelenkoenig | #6fe88a | Krone aus Knochenzacken auf der Kapuze, Schädel vorn, Seelenflamme über dem Scheitel, Schädel auf den Schultern, Rippen, Seelenfeuer |
| Magier | Robe des Sternenwebers | sternenweber | #6ab8ff | Sternenkranz um den Hut, Sternbild quer über das Schultercape, Sternenring hoch hinter dem Kopf |

Zweite Reihe – aus Gezeitengrotte, Nebelwrack, Sonnentempel, Wolkenhort und dem Turm der Verdammten (`KS.quellen2`;
der Turm trägt sich in js/turm.js selbst ein):

| Klasse | Set | Kennung | Farbe | 2 Teile | 4 Teile | 6 Teile | Merkmale in 3D |
|---|---|---|---|---|---|---|---|
| Krieger | Rüstung des Sonnenlöwen | sonnenloewe | #f0b840 | Angriff +35, Abwehr gegen Nahkampf +4 % | Leben +800, Hauptwert +12 | Fertigkeitsschaden +6 %, Max. Leben +4 % | Goldkamm aus Platten, Löwenkopf an der Stirn, Löwenmähne im Nacken, goldene Lamellen-Schultern mit Mähne, Wappenschild auf der Brust, Rundschild auf dem Rücken |
| Ninja | Gewand des Nebelfuchses | nebelfuchs | #7ad8b0 | Angriff +35, Ausweichen +2 % | Leben +600, Hauptwert +12 | Normaler Schaden +6 %, Krit. Treffer +2 % | Fuchsohren und Fuchsmaske, Lack-Lamellen mit Kunai, gekreuzte Gurte mit Jadescheibe, zwei gekreuzte Klingen |
| Schamane | Tracht des Gezeitenrufers | gezeitenrufer | #3ab8e0 | Angriff +30, Lebensregeneration +0,4 % | Leben +700, Hauptwert +12 | Fertigkeitsschaden +6 %, Max. Leben +4 % | Muschelkrone mit Perlen und Korallengeweih, Jakobsmuscheln, Perlenanhänger, Muschelhorn und Tang |
| Nekromant | Ornat des Laternenfürsten | laternenfuerst | #9ad8c0 | Angriff +30, Abwehr gegen Magie +4 % | Leben +700, Hauptwert +12 | Fertigkeitsschaden +6 %, Krit. Schaden +6 % | Käfigkrone mit Geisterlicht, Laternen an den Schultern, Kette mit Schloss, Laternenstab und zerschlissene Bahnen |
| Magier | Robe der Mittagssonne | mittagssonne | #ffcf5a | Angriff +30, Max. Mana +150 | Leben +600, Hauptwert +12 | Fertigkeitsschaden +7 %, Krit. Treffer +3 % | Krone aus Goldblättern mit Sonnenstein, Goldblätter auf den Schultern, Halskragen, Lichtprismen im Rücken |

Werte der ersten Reihe: Krieger Angriff +35/Verteidigung +20 · Leben +800/Hauptwert +12 · Normaler Schaden +6 %/
Schadensreduktion +4 %; Ninja Angriff +35/Krit. +2 % · Leben +600/Hauptwert +12 · Krit. Schaden +10 %/Angriffstempo
+5 %; Schamane Angriff +30/Mana +150 · Leben +700/Hauptwert +12 · Fertigkeitsschaden +7 %/Schadensreduktion +3 %;
Nekromant Angriff +30/Lebensraub +1 % · Leben +700/Hauptwert +12 · Fertigkeitsschaden +7 %/Erlittener Schaden −2 %;
Magier Angriff +30/Krit. +2 % · Leben +600/Hauptwert +12 · Fertigkeitsschaden +8 %/Krit. Schaden +6 %.

- **Woher:** legendäre Teile (Ewig, Lv 80) aus den Quellen einer Reihe gehören mit 70 % (`KS.chance`) zum Set dieser
  Reihe für die Klasse, für die das Teil gemacht ist (Teile ohne Klasse: zur eigenen), sonst wie bisher zum Set der
  Instanz (der Turm hat kein eigenes Set: dort bleibt das Teil ohne Set). In den Lv-80-Instanzen fällt ein legendäres
  Teil beim Boss mit 20 % (`INST.legendary80`) und bei jedem Wächter mit 3 % (`INST.miniLegendary80`); im Turm beim
  Wächter mit 20 %, bei den Hütern mit 3 %.
- **Zählen:** nur für die Klasse des Sets (`setCounts`), jede Reihe für sich. Stufen bei 2, 4 und 6 Teilen, etwas über
  den Lv-80-Instanz-Sets (Angriff +30–35, Leben +600–800, Hauptwert +12, zwei Prozentwerte).
- **Aussehen:** Helm, Schultern, Rüstung und Umhang tragen je ein Merkmal (`KS_LOOK`, `KS_LOOK2`, über
  `playerConfig3`); je Platz das Merkmal der Reihe, zu der das angelegte Teil gehört. Farbe wie bei allen Sets aus
  `ITEM_SETS[].color`. In 2D zeigt sich das Set nur in der Farbe – seit 17.00 auch an der Figur selbst (`figCol`,
  js/figuren.js), vorher nur am Symbol.
- **Aufbau der Verzierungen (seit 17.00):** Sie saßen teils im Helm, in der Kapuze oder unter dem Schultercape und waren
  kaum zu sehen. Jetzt gilt:
  - `schlicht: true` in `KS_LOOK`/`KS_LOOK2` lässt den Schmuck der Stufe 9 weg (`HELM_SCHLICHT3`), damit sich Zacken und
    Krone nicht mit dem Merkmal des Sets überlagern.
  - `helm(H, K)` bekommt den Kopfrahmen `H` und mit `K` die Maße des Stirnreifs (`kopfreifMass3`): `K.pt(winkel, hoch,
    raus)` ist ein Punkt auf dem Reif. Alles, was am Reif sitzt, wird so gesetzt, nicht auf einem Kreis.
  - `brust` und `ruecken` fragen `g.capelet`: Trägt die Figur ein Schultercape, liegt das Merkmal darauf.
  - Bei „Helm: Versteckt“ entfällt auch der Kopfschmuck des Sets.
  - Der Umhang nimmt die Set-Farbe an (`tU` über `CAPE9_CLS3`); seit 16.01 trug er immer die Farbe der Klasse.
  - Prüfen: jedes Set von vorn, schräg und hinten ansehen, Mann und Frau (ein Reif folgt dem Kopf, siehe
    `docs/figuren-ueberarbeitung.md`, Abschnitt 15).
- **Eingang:** Das Fenster am Tor nennt das Set der Instanz und das Klassen-Set der Reihe, die dort fällt.
