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
- Spinnen-Bosse: acht Beine per IK (`bsSpiderIK3`, `js/bosse3d-modelle3.js`): Hüfte → Knie → Fußgelenk in der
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
  den Boden, Drachen breiten die Flügel halb über den Boden. Spinnen-Bosse drehen sich wie bisher auf den Rücken.
- Leiche der Bosse (`bossCorpse3`, `BS_TOD3`): liegt still und versinkt erst danach langsam und nur um ihre Dicke,
  unter einer zweiten, ruhigen Staubwolke.
- Gewöhnliche Monster (`tod3Setup`, `tod3Pose`, `js/drei-figuren.js`) je Körperbau: Zweibeiner kippen nach hinten über
  die Fersen, Vierbeiner rollen über die Füße einer Seite auf die Flanke, Spinnen kippen auf den Rücken und krümmen
  die Beine, Skorpione sacken flach zu Boden, Schlangen legen den Kopf ab und bleiben geschwungen liegen, Geister
  steigen auf und vergehen. Fallzeit wächst mit der Größe, Nachfedern beim Aufschlag, dann liegen, dann versinken.
  Gedreht wird um den Punkt am Boden, über den der Körper kippt – nichts fährt mehr durch den Boden. Die Leiche
  behält die Blickrichtung des lebenden Monsters.

## Prüfen

Vergleichstafeln (vorher/nachher, gleiche Bildnummern) entstehen mit dem Prüfstand im Notizordner der Sitzung
(`cap2.js`, `cap-tod.js`, `lab2.js`, `lab-mount.js`, `compare.py`). Ohne Prüfstand: im Spiel einen Boss laufen lassen
und auf die Füße achten; einen Boss und ein paar gewöhnliche Monster im Schulterblick besiegen.
