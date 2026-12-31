# Natürlichere Bewegungen der Bosse und Tode (seit 15.96)

Wunsch des Besitzers: alle Bosse noch einmal ansehen. Die Flügel des Drachen wirkten unnatürlich, die anderen Bosse
bewegten sich ebenso wenig natürlich (einzelne Körperteile wirkten verbuggt), der Reitdrache lief am Boden „richtig
komisch“, und im Schulterblick kippten sterbende Tiere und Monster seltsam um. Vor allem die großen Bosse sollen
sich natürlich bewegen. Nur Animations- und Modellcode; Mechanik, Zeiten, Treffer und die 2D-Ansicht bleiben gleich.

## Ursachen (gemessen)

Prüfstand: Chromium mit SwiftShader, Spiel mit festen Bildschritten, Bosse laufen mit dem echten Tempo (133 px/s).
Gemessen wurde, wie weit ein Fuß in der Welt rutscht, während er auf dem Boden steht, geteilt durch den Weg des Leibs
(0 = steht fest, 1 = rutscht so weit, wie der Boss läuft).

| Was | Vorher | Ursache |
|---|---|---|
| Gang aller Bosse | Füße rutschen 0,5–3,8 (Weltendrache 3,3, Fenris 2,8) | Schrittphase lief mit fester Zeit (gleich viele Schritte je Sekunde, egal wie schnell und wie groß) |
| Spinnen-Bosse | 0,9–1,4 | Beine schwangen nur um die Hochachse der Hüfte; Vorder- und Hinterbeine rutschten dazu seitwärts |
| Reitdrache am Boden | 1,2–1,8 | Beine schwangen fest 1,7-mal je Sekunde um die Hüfte, egal wie schnell der Drache lief |
| Weltbosse (allgemeine Modelle, über fünfmal vergrößert) | liefen auf der Stelle | allgemeiner Gang fest 11 rad/s bzw. nach dem Tempo der Art, nicht nach der Größe |
| Drachenflügel angelegt | starres Brett | alle Finger fest an der Hand: der Fächer blieb offen und stand nach hinten über den Schwanz hinaus |
| Fledermausflügel der Dämonen | Segel hinter dem Rücken | dasselbe bei den Zweibeinern; Schlag als starre Platte im Sinustakt |
| Aelvyr angelegt | V über dem Rücken | Finger spreizten sich weit nach außen, die Flügelebene stand 43° schräg nach oben |
| Tod der Zweibeiner | Knie und Arme im Boden, Flügel ragen in die Luft | Drehung um die Füße; versank schon während des Umfallens um die halbe Höhe |
| Tod der Vierbeiner/Drachen | halber Leib im Boden, Beine und ein Flügel steif in der Luft | Rollen um die Leibesmitte |
| Tod gewöhnlicher Monster | in knapp 0,25 s um die Fußmitte zur Seite, halber Leib im Boden, Blick nach Süden | ein Ablauf für alle Körperbauten; die Figur aus dem Vorrat hatte ihre Richtung verloren |
| Tod der Schlangen | Schwanz ragte schräg in die Luft | Knochen 1 trägt Kopf und die ganze Kette des Leibs |
| Tod der Spinnen | stand weiter wie lebendig | sackte nur ein wenig ab |

## Neu

### Gang aus dem Weg (`bsGait3`, `js/bosse3d.js`)
- Die Phase rückt je Bild genau um den Weg des Bosses vor: je Schrittzyklus eine Schrittlänge (Anteil der
  Beinlänge, mit dem Tempo länger, im Rennen mit Schwebephase), höchstens `maxHz` Zyklen je Sekunde. Große Bosse
  schreiten langsam und weit aus, kleine trippeln. Tempo, Gewicht des Gehens (`S.gw`), Rennen (`S.gRun`), Anteil am
  Boden, Schritt- und Fußhöhe liegen in `a.bs`. Werte je Bauart: `BS_GAIT_B3` (Zweibeiner), `BS_GAIT_F3`
  (Schwebende), `BS_GAIT_Q3` (Vierbeiner, Drachen), `BS_GAIT_SPI3` (Spinnen).
- Zweibeiner: Fuß im Stand fest, rollt am Ende über die Zehen ab, schwingt im Bogen vor und setzt mit leicht
  angehobenen Zehen auf; Becken hebt und senkt sich, dreht und neigt sich; Brust dreht gegen, Arme schwingen etwas
  später. Riesen (`def.gait` < 1) gehen tiefer in den Knien, schwanken stärker, setzen schwer auf. Das Fußziel kommt
  ins System des Beckens (Gier und Rollen ausgeglichen), sonst schwenken die stehenden Füße mit.
- Vierbeiner und Drachen: Beine per IK (`bsQuadIK3`), Zehen im Stand fest, Pfote rollt ab, Rumpf wiegt, Schwanz und
  langer Hals pendeln versetzt im Takt.
- Spinnen-Bosse: acht Beine per IK (seit 16.83 `spnStand3`, `js/mobs3d-spinnen.js`): Hüfte → Knie → Fußgelenk in der
  senkrechten Ebene des Beins, Ebene dreht zum Ziel, das Endglied behält seine Richtung; Wechselgang zu je vier Beinen.
- Aelvyr (`js/aelvyr.js`): Phase aus dem Weg (`AEL_STEP3`).
- Allgemeine Monster und Brocken (`animateCreature`, `brockenGang3`): Phase aus dem Weg je Bild (`a.wd3`) und der
  Beinlänge mal Größe der Figur – die Weltbosse schreiten schwer statt auf der Stelle zu rennen.

Gemessen danach (Fuß im flachen Teil des Stands): Zweibeiner 0,02–0,03, Vierbeiner und Drachen 0,05–0,12, Spinnen
0,05–0,15, Reitdrache 0,04–0,17.

### Flügel
- Drachen: vier Fingerknochen je Flügel (`BD3.fL/fR`), die Haut zwischen zwei Fingern ist auf beide gewichtet.
  Angelegt (`bsDrakeFold3`, `BS_DRAKE_FOLD3`) steht der Arm schräg nach oben hinten, der Fächer schließt sich und liegt
  an der Flanke. Schlag (`bsFlapA3`): schneller kräftiger Abschlag, langsamer Aufschlag, Hand und Finger schwingen nach,
  im Aufschlag halb eingeklappt, rechter Flügel ein wenig später.
- Fledermausflügel der Zweibeiner (Dämonen, Gargoyles, Abaddor, Kharzul; `J.bat`): ebenfalls vier Fingerknochen
  (`BB3.fL/fR`), angelegt ragt das Handgelenk über die Schulter und die geschlossenen Finger hängen hinter dem Rücken
  (`bsBatFold3`, `BS_BAT_FOLD3`); derselbe Schlag (`bsBipWings3`), Umhüllen beim Schild wie bisher. Die Drehungen
  rechnet `bsFoldQ3` einmal je Modell.
- Federflügel (Harpyien): wie bisher nach hinten geschwenkt, aber mit dem neuen Schlag.
- Aelvyr: Finger angelegt enger, die angelegten Flügel hängen wie ein Umhang über die Flanken.
- Mini-Ignar (Haustier) fliegt beim Folgen mit schlagenden Flügeln und angelegten Beinen, landet beim Stehenbleiben.

### Reitdrache am Boden (`js/drei-drache.js`)
Phase aus dem Weg (je Zyklus eine Schrittlänge), Beine per IK (`dmLegsIK3`): der stehende Fuß bleibt fest, der
schwingende hebt sich im Bogen; im schnellen Tempo Sprunggalopp. Rumpf wiegt, Schwanz pendelt versetzt.

### Tode
- Zweibeiner-Bosse: aufbäumen, auf beide Knie sinken, mit wachsendem Tempo vornüber auf die Brust (Drehpunkt vor den
  Knien, kurzes Nachfedern, `bsBipFall3`). Kopf zur Seite gedreht, ein Arm zur Seite geschleudert, der andere locker
  am Leib, Schwanz zu den Füßen am Boden, Flügel halb offen über den Boden gebreitet. Schwebende sinken zu Boden.
- Vierbeiner-Bosse und Drachen: aufbäumen, Beine knicken ein, Leib sinkt auf den Bauch, Hals und Kopf legen sich auf
  den Boden, Drachen breiten die Flügel halb über den Boden. Spinnen-Bosse ziehen die Füße ein, sacken ab und kippen auf den Rücken,
  Ulgor sinkt schlaff in sich zusammen (seit 16.83).
- Leiche der Bosse (`bossCorpse3`, `BS_TOD3`): liegt still und versinkt erst danach langsam und nur um ihre Dicke,
  unter einer zweiten, ruhigen Staubwolke.
- Gewöhnliche Monster (`tod3Setup`, `tod3Pose`, `js/drei-figuren.js`) je Körperbau: Zweibeiner kippen nach hinten über
  die Fersen, Vierbeiner rollen über die Füße einer Seite auf die Flanke, Spinnen kippen auf den Rücken und krümmen
  die Beine, Skorpione sacken flach zu Boden, Schlangen legen den Kopf ab und bleiben geschwungen liegen, Geister
  steigen auf und vergehen. Fallzeit wächst mit der Größe, Nachfedern beim Aufschlag, dann liegen, dann versinken.
  Gedreht wird um den Punkt am Boden, über den der Körper kippt – nichts fährt mehr durch den Boden. Die Leiche
  behält die Blickrichtung des lebenden Monsters.

## Neue Bewegung aller Bosse (seit 16.77)

Wunsch des Besitzers: Monster sollen nicht „statisch“ und nicht „gebottet“ wirken, Bewegungen und Attacken sollen
natürlicher, sanfter und geschmeidiger sein – gerade bei den Bossen. Mechanik, Zeiten und Trefferflächen sind gleich.

### Was vorher steif wirkte
- Schläge waren kurze Stöße: die Haltung wechselte für 75 ms (Aushol- und Trefferhaltung wurden kaum erreicht).
- Drehen mit fester Geschwindigkeit ohne Schwung, Anlaufen und Anhalten in einem Bild auf vollem Tempo.
- Im Stand ein Sinus für alles: Atem, Kopf, Arme und Schwanz liefen im selben Takt.
- Alle Gelenke wechselten gleichzeitig. Bei echten Tieren führt der Rumpf, Arme, Waffe und Schwanz kommen später.

### Werkzeuge (`js/drei-bewegung.js`, für alle Monster gedacht)
- `BwFeder`/`bwFeder(w, z)`: gedämpfte Feder, je Bild genau ausgerechnet (`takt(dt)`), also bei jeder Bildrate gleich
  und nie instabil. `bwZieh` zieht einen Wert {x, v} zum Ziel, `bwKanaele` eine ganze Pose.
- `bwDreh3`: Drehen mit Anlauf und Auslauf, höchstens so schnell, wie die Größe es glaubhaft macht.
- `bwWehen`: ruhiges, nie wiederkehrendes Wandern statt eines Sinus.
- `bwSchlag3`: Schlaguhr. Aus `windup` und `attackAnim` macht sie Ausholen, Schlag (beginnt 0,13 s vor dem Treffer,
  `BW_VORLAUF`), Treffer und Nachschwung. Der Treffer im Bild fällt auf den Treffer im Spiel.
- `bwBein3`, `bwFuesse3`: Bein aus festem Fußpunkt; `bwStaub3`: kleine Staubwolken bei schweren Tritten.

### Rahmen für die Bosse (`js/bosse3d.js`)
- `bsTafel3`: je Haltungswert eine Feder; Federn werden mit der Größe träger (klein, mittel, groß) und beim Schlag
  schneller. Kleine Bosse sind flink, Riesen schwer.
- `bsPrelude3` liefert je Bild Blick, Atem, Schlaguhr (`c.sl`), Trefferreaktion (`bsZuck3`), Beben; `bsOrt3` zieht den
  Leib weich hinter dem echten Ort her; `bsTraeg3` lässt Umhang, Schwanz und Flügel nachschwingen; `bsWucht3` setzt den
  Staub beim Aufprall.
- `bsHieb3`: jeder Schlag hat drei Haltungen: A ausgeholt, B Treffer, C durchgeschwungen (`BS_BIP_HIEB3`,
  `BS_QUAD_HIEB3`, `BS_NAGA_HIEB3`).
- Ohne Gegner stehen Bosse nicht mehr starr: Gewicht verlagern, umsehen, scharren, sich schütteln (`BS_GESTEN3`,
  `BS_QUAD_GESTEN3`, je Bauart, zufällige Pausen).
- `bsGait3` macht jetzt auch beim Drehen auf der Stelle Schritte.
- `bsRueck3`: steht der Gegner dicht vor einem Vierbeiner oder einer Spinne, rückt der Leib nur im Bild zurück, bis die
  Schnauze vor der Figur steht. Vorher war die Figur unter Kopf und Brust verschwunden.
- Vierbeiner stehen immer mit den Pfoten am Boden (`bsQuadIK3`, `_bsFest3`), auch beim Ducken, Drehen und Sterben.
- Bosse werden vor der eigenen Figur durchscheinend (`addFadeFigur`, `js/drei-kern.js`).

### Behobene Fehler
- **Alle fünf Naga-Bosse hatten keinen Oberkörper:** Schlangenleib und Rumpf nutzten denselben Namen im
  Zwischenspeicher (`id + ':leib'`), der Rumpf bekam die Form des Leibs. Der Leib heißt jetzt `id + ':schlange'`.
- Die toten Nagas standen aufrecht in der Luft, tote Harpyien schlugen weiter mit den Flügeln, beim Tod der Vierbeiner
  fuhren die Vorderpfoten in den Boden, `punch` holte in die falsche Richtung aus.
- Sehr große Bosse verschwanden am Bildrand, solange noch ein Teil zu sehen war (`monRand3`, `js/drei-figuren.js`).

Rechenzeit der Bewegung je Boss und Bild am PC: 0,03–0,09 ms.

Seit 16.78 weht der Umhang im Lauf nach hinten (vorher war das Vorzeichen verdreht), hängt beim Vorbeugen senkrecht
und legt sich beim gefallenen Boss über Rücken und Beine. Die Körper dazu: `docs/boss-koerper.md`.

### Nachschwingen und liegende Waffen (seit 16.79)

- `BOSS3[id].nach(a, e, dt, corpse)`: Haken ganz am Ende der Bossbewegung. Die Harpyien lassen damit die Beine locker
  hängen (`bsHarpyBeine3`): Sie pendeln, ziehen im Flug nach hinten und setzen beim Landen auf.
- `bsWaffeLiegt3`: Fällt ein Boss mit langer Waffe (Schaft reicht mehr als 0,42 aus der Hand), dreht sich der Unterarm
  ein und das Handgelenk gleicht den Rest aus, bis der Schaft waagerecht liegt. Der Boss kippt dabei zur anderen Seite.
  Gilt für Zweibeiner und Nagas, `def.zwei` nimmt auch die linke Waffe mit (Vritra, Vethra).
- Nagas haben wie die Zweibeiner halbe Schulterknochen (23, 24), damit gehobene Arme nicht einknicken.

### Der Boss passt ins Bild (seit 16.78)

Am Handy im Querformat ragte ein Boss nördlich der Figur weit über den oberen Rand: Im Kampf sah man Beine und Bauch.
`v3BossBlick` (`js/drei-kern.js`, Werte in `BOSS3_CAM`) rückt die feste Kamera in der Nähe eines lebenden Bosses weich
zurück (höchstens 24 %) und schaut höher (höchstens 1,5 Kacheln im Bild). Beides nur so weit, dass der Kopf unter der
Bossleiste Platz hat; steht der Boss südlich oder ist er klein, bleibt die Kamera wie sonst. Schulterblick, Bauen daheim
und Drachenflug sind ausgenommen. Reicht das Schild über dem Kopf bis an die Bossleiste (`ui.bossZeig`), fällt es weg,
denn Name und Leben stehen dort schon.

### Kein Sprung (seit 16.92)

Alle 111 Bosse und 207 Monster wurden durch Stehen, Gehen, Umdrehen, Anhalten, drei Schläge, Treffer, Einfrieren, alle
Zauber und den Tod geführt. In jedem Bild wurde gemessen, ob ein Punkt der Haut in einem einzigen Bild weiter springt, als sein
Schwung erklärt (ab 1,2 % der Körperhöhe). Eine allgemeine Glättung über alle Knochen war schlechter als die Ursachen zu
beheben: Sie griff im normalen Gang ein und machte selbst Sprünge. Was hilft:

1. **Phasen aufsummieren.** `sin(zeit * tempo)` springt, sobald sich das Tempo ändert. Richtig ist `S.takt += dt * tempo`.
2. **Keine harten Schalter** wie `tot ? 0 : wert` oder `x > 0.3 ? … : 0`. Im Tod klingt das Leben aus:
   `leb = Math.exp(-13 * (now - e.start))`, Schwellen werden zu `bwStufe(a, b, x)`.
3. **Sturzhaltungen mischen** statt setzen: `alt * (1 - fall) + neu * fall`.
4. **Weiches Knie.** Kurz vor dem gestreckten Bein läuft der Abstand Hüfte–Fuß mit `exp` aus, sonst schnappt das Knie beim
   Beugen auf (`bwBein3`, `bsLegIK3`, `bsQuadIK3`, `spnStand3`).
5. **Nicht durch das Gelenk hindurch.** Kommt ein Ziel zu nah an Schulter oder Hüfte, klappt das Glied um: Die Pranke der
   Drachen führt um die Schulter herum, ein hoch angezogener Fuß bleibt darunter, der Ellbogen der Geister schwenkt höchstens
   zügig herum (`geiArm3`).
6. **Winkel und ganze Drehungen.** `a.heading` läuft von −π bis π und springt dort um 2π; wer Winkel dagegen merkt, zieht
   die ganze Drehung nach (`mkrLeibAmBoden3`).
7. **Tempo weich nehmen.** Neigungen, die direkt am Tempo hängen, nicken beim Anhalten in einem Bild. Erst glätten
   (`G.vn`), dann neigen. Beim Sprung hebt der Leib ab, wenn die Bewegung nach vorn beginnt (`GDR_ABSTOSS3`).
8. **Die eigene Figur behalten.** `dropActor` merkt sich, wem eine Figur gehörte (`wer3`); `syncCorpse3` holt genau diese.
   Sonst bekam bei Flächenangriffen jeder Gefallene die Haltung eines anderen.

Der Schrittsetzer `bwFuesse3` kennt dafür: `reich` (so weit darf ein Fuß zurückbleiben, dann setzt er schnell nach), ein
einmal gewähltes Landeziel (`f.um`), eine weich nachgeführte Schwunggeschwindigkeit (`f.ur`) und hält einen Fuß erst ab
`frei > 0.25` für gehoben. Der Leib der Schlangen und Nagas folgt in Weltlage wie ein Seil (`W.X`, `W.Z`): Jedes Glied zieht
das nächste, höchstens 17 rad/s schnell und höchstens 1,5 rad gebogen.

### Eis und Kristalle (seit 16.92)

Eissplitter, Zacken und Kristalle waren additive Kegel ohne Schattierung. Auf hellem Grund sahen sie wie weiße
Papierzacken aus. Jetzt gibt es in `drei-fx.js` zwei geschliffene Formen (`fx3KristallGeo`): `splitter` (an beiden Enden
spitz, für alles, was fliegt) und `zacke` (breiter Fuß, wächst aus dem Boden). Jede der sechs Seiten hat eine eigene
Helligkeit als Eckenfarbe. Maße wie der Kegel: Achse +y, Höhe 1, Radius 1.

- Neu setzen mit `fx3Kristall(h, 'splitter' | 'zacke', farbe)`. Zum Verschwinden kleiner machen, nicht durchsichtig: nur
  voll deckende Teile fasst `fxb3Solid` zu einem Aufruf zusammen.
- Benutzt von `aelShard3`, `aelFxFall3`, `bsDebris3`, `bsFxFall3`, `bsFxErupt3`, `bsFxQuake3`, `bsOrbit3`, den Kristallen
  des Endbosses, `shards3`, Blizzard, Eislanze, `mcrys3`, Frostfeldern und eingefrorenen Gegnern.
- Eigene Formen anderer Dateien meldet man in `FX3_EIGEN` an; der Drache des Schamanen (`js/geisterdrache.js`) macht das
  für Leib, Kopf und Unterkiefer (drei Zeichenaufrufe je Drache).
- Spiralen und andere Kurven zeichnet man als ein Band aus einem Stück statt als Kette gerader Stäbe: `bowBand3` in `js/fernninja.js` (seit
  17.04, Durchschuss) hat 24 Stellen je Umdrehung, dreht seine Fläche zur Kamera und braucht einen Zeichenaufruf.

## Prüfen

Vergleichstafeln (vorher/nachher, gleiche Bildnummern) entstehen mit dem Prüfstand im Notizordner der Sitzung
(`cap2.js`, `cap-tod.js`, `lab2.js`, `lab-mount.js`, `compare.py`). Ohne Prüfstand: im Spiel einen Boss laufen lassen
und auf die Füße achten; einen Boss und ein paar gewöhnliche Monster im Schulterblick besiegen.

## Lichtsäulen und Staub (17.05)

- **Lichtsäulen** (`column3`, `pillar`, `lightbeam`, `ultbeam` in `js/drei-fx.js`) waren offene Zylinder. Ihre Ränder standen
  als harte Kanten im Bild, und die helle Mitte sah aus der Nähe wie ein weißer Kasten aus. Jetzt ist jede Säule eine
  aufrechte Fläche (Teil `saeule`), die sich um die Hochachse zur Kamera dreht. Ihr Bild läuft zu den Seiten und nach oben
  weich aus, hat einen runden Fuß und zarte Lichtbahnen.
- Setzen mit `fx3Saeule(o, x, z, radius, höhe, oben)`; `oben` heißt: hell am oberen Ende (Licht vom Himmel).
- `wall` (Zylinder) bleibt für niedrige, weite Wände, zum Beispiel die Schockwelle.
- **Staub** bei Landung und Flügelschlag der Drachen (`aelFxGust3` in `js/aelvyr.js`) quillt in 0,12 s auf, auch die hellen
  Splitter darin. Vorher war er vom ersten Bild an in voller Größe da.

## Feuer, Flackern und Gang (17.05)

- **Phönix** (`mphoenix3` in `js/feuerfeld.js`): Der Schlag geht beim Sturz weich in die angelegten Flügel über, und nach dem
  Einschlag drehen sich die Flügel in 0,2 s (`PHX_AUF`) in die aufrechte Feuersilhouette. Vorher sprang beides in einem Bild.
  Die Federaugen sind Tropfen, die vor dem Rand enden; Federspitzen und Hinterkante laufen aus.
- **Zauberkugel und Explosion** (`mcast3`, `mburst3` in `js/magier-neu.js`) wachsen in 0,1 s und 0,07 s, statt fertig dazustehen.
  Die Asche kommt erst, wenn das Feuer abkühlt. Feuerkugeln haben ab „Hoch“ feinere Umrisse (`flmBallF`).
- **Flammenbilder** (`fireTex`) und Feuersäulen (`flmFunnel`) laufen unten und an den Seiten weich aus.
- **Kein Flackern**: `fx3Release` legt die Teile eines Bilds rückwärts in den Vorrat zurück. So bekommt jede Stelle eines
  Effekts im nächsten Bild dasselbe Teil. Vorher tauschten sie die Plätze, und Flächen mit gleicher Tiefe (alle `flmSheet`
  stehen im Ursprung) lagen abwechselnd vorn und hinten. Bei gleicher Tiefe entscheidet jetzt `fx3Reihe`: Was der Effekt
  später holt (`fxNr`), liegt vorn.
- **Gang** (`bwFuesse3` in `js/drei-bewegung.js`): Läuft ein Tier oder Drache kurz nach einem Halt wieder los, beginnt der Takt
  der Beine neu. Rumpf und Kopf nehmen `G.ct`, das den Unterschied mitträgt und ausklingen lässt. Für alles, was am Leib im
  Takt schwingt, `G.ct` nehmen, nicht `G.cyc`.
