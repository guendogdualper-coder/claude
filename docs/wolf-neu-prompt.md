# Prompt: Der Wolf, komplett neu (Form, Augen, Gang)

Dieser Auftrag beschreibt, wie der Wolf in Seelenstein neu entsteht – nicht als Feinschliff, sondern von Grund auf.
Er gilt für alle Hundeartigen (Wolf, Alpha-, Eis-, Moor-, Leeren-, Schatten-, Knochenwolf, Frostschatten, Warg,
Höllenhund, Wilder Hund, Aschehund, Fenris, Fuchs, Schakal, Klippenschakal, Hyäne, Aas- und Grabhyäne, Knochenhund).
Katzen, Bären und Drachen bleiben vorerst, wie sie sind; was hier entsteht (Skelett mit Gelenken, Gang mit festen
Pfoten, Augen), soll später für sie wiederverwendbar sein.

## 1. Befund: warum 16.23 „genau gleich“ aussah

1. **Gang.** Jedes Bein war *ein* steifer Knochen, der um Schulter bzw. Hüfte pendelte (±0,6 rad, Sinus). Kein
   Ellbogen, kein Handgelenk, kein Knie, kein Sprunggelenk; die Pfoten schleiften durch den Boden statt zu stehen.
   Es gab nur eine Bewegung für alle Tempi (Diagonalpendel), die Rute wedelte 1,4-mal je Sekunde wie bei einem
   freudigen Hund, Kopf und Hals blieben starr.
2. **Form.** Die Silhouette kam von den Code-Teilen: Kugelkopf, Kegelschnauze, sehr große Ohren, eine waagerecht
   abstehende Rute, stachelige Brustbüschel. Der neue Rumpf aus 16.23 lag darunter in denselben Maßen – an der
   Silhouette änderte sich fast nichts.
3. **Augen.** Vier aufgesetzte Kugeln (Lidrand, Iris, Pupille, Glanzpunkt), die Iris unbeleuchtet und pulsierend,
   dazu der dicke schwarze Umriss jedes Teils: Glubsch- bzw. Aufkleber-Augen ohne Lid und ohne Augenhöhle.

**Ziel:** Ein Wolf, den man auf den ersten Blick als Wolf erkennt – an Kopf, Mähne, langen Läufen, hängender Rute
und an der Art, wie er geht. Seine Augen sitzen in Augenhöhlen und schauen. Stilisiert (lesbar auf der Spielkamera),
aber anatomisch richtig.

## 2. Vorbilder (abgeschaut, nicht kopiert)

- **Echte Wölfe und Hunde**, nicht andere Spiele. Anatomie: Grauwolf (Canis lupus), Proportionen nach
  Schulterhöhe; Bewegung nach Gangstudien an Hunden.
- **Fußfolge:** Hunde gehen im Schritt in seitlicher Folge (hinten rechts, vorn rechts, hinten links, vorn links),
  mit zwei oder drei Pfoten am Boden; im Trab setzen die diagonalen Paare gemeinsam auf; im Galopp folgen erst die
  Hinterbeine, dann die Vorderbeine kurz nacheinander, mit Schwebephase. Quellen: University of Minnesota, „Canine
  Gaits“ (vanat.ahc.umn.edu/mGaits), Wikipedia „Gait (dog)“, Studien zu Stützdauer und Phasenlage (PMC4517757).
- **Wölfe reisen im Trab** (bis zu 100 Meilen am Tag) und schnüren dabei: die Hinterpfote tritt in die Spur der
  Vorderpfote, die Pfoten landen nah an der Mittellinie.
- **Technik:** Beine per inverser Kinematik (wie schon beim Drachen, `dmLegsIK3`): die Pfote im Stand steht fest
  am Boden, im Schwung hebt sie sich im Bogen; Schrittphase aus dem zurückgelegten Weg.

## 3. Proportionen

Einheit: Schulterhöhe (SH) = Widerrist über dem Boden, im Modell 0,86. Stilisierung in Klammern.

| Maß | Wolf echt | Seelenstein |
|---|---|---|
| Rumpflänge (Bug bis Sitzbein) | 1,1–1,2 SH | 1,05 SH |
| Brusttiefe (Widerrist bis Brustbein) | 0,45–0,5 SH | 0,5 SH |
| Ellbogen über dem Boden | 0,5 SH | 0,52 SH |
| Kopflänge (Hinterhaupt bis Nase) | 0,33 SH | 0,42 SH (etwas größer, lesbar) |
| Schnauze / Kopflänge | 0,5 | 0,5 |
| Ohrhöhe | 0,12 SH | 0,15 SH |
| Rute | 0,5–0,6 SH, hängt bis ans Sprunggelenk | 0,6 SH, hängend, buschig |
| Sprunggelenk über dem Boden | 0,25 SH | 0,23 SH |
| Pfotenlänge vorn | 0,13 SH | 0,12 SH (große Pfoten) |
| Brustbreite von vorn | schmal, Ellbogen dicht am Leib | 0,4 SH, Pfoten eng |

Haltung: Rücken gerade, Widerrist etwas höher als die Kruppe. Kopf im Stand etwa auf Widerristhöhe, im Trab tiefer
(auf Rückenhöhe), Ohren aufrecht und nach vorn. Rute hängt locker nach unten und leicht nach hinten.

## 4. Kopf

- **Schädel** breit und flach, von oben keilförmig; deutlicher, aber flacher **Stopp** (Stirnabsatz) zwischen den
  Augen; über den Augen ein **Brauenwulst**, unter dem die Augen im Schatten liegen.
- **Schnauze** lang und gerade (Nasenrücken ohne Knick), zur Spitze schmaler und niedriger; Oberlippe hängt etwas
  über den Unterkiefer; **Nasenspiegel** schwarz, breiter als hoch, mit zwei Nasenlöchern angedeutet.
- **Unterkiefer** als eigenes Stück, das sich öffnet: Maulspalte bis unter die Augen, Lefzen schwarz. Im Maul
  dunkelrot; Fangzähne nur sichtbar, wenn das Maul offen ist (bei wütenden Arten die Spitzen der oberen Fänge
  knapp unter der Lefze).
- **Backenfell (Backenbart):** Fell, das hinter den Mundwinkeln seitlich absteht und den Kopf von vorn breit macht.
- **Ohren** dreieckig, dick, mit leicht gerundeter Spitze, weit auseinander, aufrecht und nach vorn gedreht;
  innen helles Fell, außen die Ohrfarbe, Rand dunkler. Eigene Knochen: sie zucken und legen sich beim Angriff an.
- **Zeichnung:** helle Maske an Wangen, Schnauzenseiten und Kehle, helle Flecken über den Augen, dunkler
  Nasenrücken, dunkler Strich vom inneren Augenwinkel zur Schnauze.

## 5. Augen

1. **Form:** mandelförmig; der innere Winkel tiefer und näher an der Schnauze, der äußere höher zum Ohr hin
   (gut 15° schräg). Keine runden Knopfaugen.
2. **Lage:** an der Stirnseite des Kopfes knapp hinter dem Stopp, unter dem Brauenwulst, schräg nach vorn-außen
   gerichtet (etwa 30° von der Längsachse) – Wölfe schauen nach vorn.
3. **Augenhöhle:** Der Kopf hat dort eine flache Mulde; das Auge sitzt darin, sein Rand liegt unter dem Fell. Damit
   wirft der Brauenwulst einen Schatten, und das Auge wirkt eingesetzt statt aufgeklebt.
4. **Aufbau von außen nach innen:** schwarzer Lidrand (wie ein Lidstrich) – Iris füllt fast die ganze Öffnung
   (kaum Weiß sichtbar) – Iris außen dunkler (Ring), zur Pupille hin heller – runde schwarze Pupille (etwa 40 % der
   Iris) – ein kleiner Glanzpunkt oben, zum Licht hin. Fuchs: senkrechte Schlitzpupille.
5. **Farben:** Bernstein/Gold (#d8a03a) als Grundfarbe; jede Art behält ihre Augenfarbe (Eis blau, Moor grün,
   Alpha rot …). Leuchtende Augen leuchten in der Iris, die Pupille bleibt dunkel.
6. **Licht:** normale Augen sind beleuchtet (keine unbeleuchtete, pulsierende Fläche) und **ohne** schwarze
   Umrisshülle; der Umriss gehört zum Kopf, nicht zu jedem Augenteil.
7. **Leben:** Blinzeln alle 2,5 bis 6 Sekunden (0,12 s, je Tier versetzt); wütende Arten mit gesenktem inneren
   Brauenwinkel.

## 6. Körper und Fell

- **Hals und Mähne:** kräftiger Hals, darum ein dichter Fellkragen (Winterfell), der Hals, Kehle und Schultern
  bedeckt; von der Seite wirkt der Hals breit, der Kopf sitzt davor. Keine abstehenden Stacheln.
- **Brust** tief und schmal (Kiel), **Taille** hochgezogen, **Rücken** gerade, **Kruppe** leicht abfallend.
- **Läufe** lang und schlank: vorn Schulterblatt, Oberarm, Ellbogen dicht am Leib, gerader Unterarm,
  Handgelenk, leicht schräger Mittelfuß; hinten kräftige Keule, Knie nach vorn, Unterschenkel schräg nach
  hinten, Sprunggelenk, langer Mittelfuß. Fellhosen an den Keulen.
- **Pfoten** groß und oval, vier Zehenballen angedeutet, Krallen dunkel.
- **Rute** buschig, in der Mitte am dicksten, hängt; Spitze dunkel (Fuchs weiß).
- **Fellzeichnung als Farbmasken** (eine Hülle, Farben je Art): Grundfell; dunkler **Sattel** über Rücken und
  Schultern; helle **Unterseite** (Bauch, Brust, Kehle, Innenseite der Läufe); **Mähne** (eigene Farbe);
  **Gesichtsmaske**; **Schnauze**; dunkle **Socken** (je Art); **Ohrrücken**; **Rutenspitze**; schwarz für
  Nasenspiegel, Lefzen und Lidrand; dazu Umgebungsverdeckung (Falten dunkler).

## 7. Arten

| Art | Was sich ändert |
|---|---|
| Wolf, Eis-, Leeren-, Schattenwolf, Frostschatten | Grundform; Mähne in Kragenfarbe |
| Alpha-Wolf, Warg | größere Mähne, Rute höher getragen (Rang), Narbe übers Auge |
| Moorwolf | Rippen, Algen, nasse Strähnen |
| Höllenhund | lodernde Mähne bis zur Rute, Rückenzacken |
| Wilder Hund, Aschehund | dünnere Rute, ein Knick-Ohr, Rippen |
| Fuchs | kleiner, spitzere und längere Schnauze, große Ohren mit schwarzem Rücken, schwarze Socken, weiße Rutenspitze, Schlitzpupille |
| Schakal | große Ohren, schlanke Schnauze, dunkler Sattel, dunkle Rutenspitze |
| Hyäne | kurze, breite Schnauze, runde Ohren, Mähne als Kamm, abfallender Rücken (Hinterhand tiefer, Hinterläufe gebeugt), dünne Rute, Tupfen |
| Fenris | Fesseln an allen Läufen, Rune auf der Stirn |

Die Arten entstehen aus *einer* Hülle: Schnauzenlänge und -dicke, Ohrgröße und -form, Mähne und Rute werden im Spiel
verformt, die Farben kommen aus den Masken.

## 8. Skelett

27 Knochen (die bisherigen 0–11 behalten ihre Nummer und Bedeutung, damit Tod, Sitzen und Angriffe weiter passen):

| Nr. | Knochen | Drehpunkt |
|---|---|---|
| 0 | Wurzel | Boden |
| 1 | Rumpf (Brustkorb) | Mitte des Leibs |
| 12 | Hüfte (Becken) | Lende; Hinterläufe und Rute hängen daran |
| 26 | Brust (Atmen) | Brustkorb |
| 10 | Hals | Halsansatz |
| 2 | Kopf | Genick (hängt am Hals) |
| 11 | Unterkiefer | Kiefergelenk |
| 23, 24 | Ohren | Ohransatz |
| 25 | Augen (Blinzeln, beide zugleich) | Augenhöhe zwischen den Augen |
| 3/4 | Oberarm vorn links/rechts | Schultergelenk |
| 13/14 | Unterarm | Ellbogen |
| 17/18 | Vorderpfote | Handgelenk |
| 5/6 | Oberschenkel hinten links/rechts | Hüftgelenk |
| 15/16 | Unterschenkel | Knie |
| 19/20 | Hinterpfote | Sprunggelenk |
| 7, 21, 22 | Rute in drei Gliedern | Rutenansatz, Mitte, vorderes Ende |

Gewichte weich über die Gelenke (Ellbogen, Knie, Sprunggelenk, Schulterblatt); höchstens vier Knochen je Ecke.

## 9. Bewegung

**Grundsatz:** Die Pfote im Stand steht fest am Boden (keine Rutscher). Das Tempo bestimmt die Gangart, der Weg
die Schrittphase. Beine per IK in drei Gliedern: Winkel des Mittelfußes vorgeben, dann Oberarm und Unterarm (bzw.
Oberschenkel und Unterschenkel) per Zwei-Glied-IK zum Handgelenk (Sprunggelenk) lösen.

| | Schritt | Trab | Galopp |
|---|---|---|---|
| Fußfolge (Phase) | HR 0 · VR 0,25 · HL 0,5 · VL 0,75 | HR+VL 0 · HL+VR 0,5 | HR 0 · HL 0,1 · VL 0,45 · VR 0,55 |
| Stützdauer | 0,65 | 0,45 | 0,3 |
| Schrittlänge | 1,4 Beinlängen | 2,2 Beinlängen | 3,7 Beinlängen |
| Pfote hebt sich | wenig | mittel, Handgelenk klappt weit ein | hoch, weit vorgreifend |
| Rumpf | 2× je Schritt auf und ab, leichtes Rollen | 2× je Schritt, federnd, fast kein Rollen | Wiegen um die Querachse, Rücken beugt und streckt sich |
| Kopf | nickt mit den Vorderbeinen | ruhig, tief getragen | streckt sich, Ohren angelegt |
| Rute | pendelt langsam seitlich, nachschwingend | hängt, schwingt leicht | gestreckt nach hinten, wellt |

- **Übergänge** gleiten (Phasenlage, Stützdauer und Schrittlänge werden zwischen den Gangarten überblendet),
  kein Springen der Beine.
- **Schwung:** vorn klappt das Handgelenk weit ein (Pfote zeigt nach hinten oben), hinten beugen Knie und
  Sprunggelenk; am Ende des Stands rollt die Pfote über die Zehen ab.
- **Wenden:** Kopf und Hals führen in die Kurve, die Hüfte folgt.
- **Stand:** Atmen im Brustkorb, Gewicht auf drei Beinen (ein Hinterbein locker), Kopf schaut sich um, ab und zu
  Schnuppern mit gesenktem Kopf, Ohrenzucken, Blinzeln, Rute ruhig.
- **Angriff (Biss):** ducken (Vorderläufe beugen, Pfoten bleiben stehen), Ohren an, Lefzen hoch; dann Sprung nach
  vorn, Vorderpfoten lösen sich, Kopf stößt vor, Maul weit auf und schnappt zu; zurückfedern.
- **Treffer:** kurzes Zucken nach hinten. **Tod:** wie bisher zur Seite, Läufe knicken in den Gelenken ein.

## 10. Technik

- Hülle in Blender als Abstandsfeld (`Feld` in `tools/blender/gemeinsam.py`) aus dem Knochengerüst, eigenes
  Werkzeug `tools/blender/wolf.py`; Unterkiefer als zweites Stück, dazu ein grobes Schattenmodell.
- Mit der Hülle werden Gelenkpunkte und Ankerpunkte (Augen, Nase, Zähne, Ohransatz) gespeichert; das Spiel baut
  daraus Skelett, IK-Längen und die Lage der Kleinteile – Modell und Spiel können nicht auseinanderlaufen.
- Kleinteile im Spiel: Augen (Mandelscheibe mit Iris, Pupille, Lidrand, Glanzpunkt), Zähne, Krallen; Besonderheiten
  der Arten (Tupfen, Rippen, Zacken, Fesseln …) setzen sich auf die Oberfläche der Hülle.
- Weniger Dreiecke als 16.23 (dort 9316 beim Wolf); keine Wackelteile mehr außen herum.
- Eigene Datei `js/drei-wolf.js` für Bau und Bewegung; alte Posen (Tod, Sitzen, Monsterbuch) müssen weiter gehen.
- 2D bleibt unverändert.

## 11. Abnahme

- Konzeptblatt: Seitenansicht mit Skelett, Augen nah, Fußfolge der drei Gangarten.
- Vergleich alt/neu im Spiel (Seite, schräg, Kopf nah) und alle Hundeartigen nebeneinander.
- Video: Schritt, Trab, Galopp und Biss, jeweils seitlich, in echter Geschwindigkeit und in Zeitlupe; die Pfoten
  dürfen im Stand nicht rutschen.
- Alle drei Spieltests (3D normal, 3D Schulter, 2D) ohne Fehler, Dreiecke gemessen.
