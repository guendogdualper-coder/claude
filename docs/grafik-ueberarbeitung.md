# Grafik-Überarbeitung: handgemacht statt „KI-Look“

Dieses Dokument ist der große Arbeitsauftrag (Prompt) für die Überarbeitung der Grafik von Seelenstein. Es gilt für die
3D-Ansicht (feste Kamera und Schulterblick) und für 2D, auf **allen Grafikstufen**. Der Maßstab ist ausdrücklich die
Stufe **Mittel**, die Standardstufe am Handy, ohne Nachbearbeitung. „Plus“ darf etwas hinzufügen, darf aber nie nötig
sein, damit das Bild fertig aussieht.

Anlass: Viele Rückmeldungen sagen, das Spiel sehe „KI-mäßig“ aus. Das ist kein Geschmacksurteil über den Stil (rund,
freundlich, mit Umrissen), sondern ein Urteil über **fehlende Absicht**: Flächen, Muster und Wiederholungen wirken
errechnet statt gestaltet. Dieses Dokument benennt die Ursachen im Bild und im Code. Es legt eine eigene Stilrichtung
fest und zerlegt die Arbeit in prüfbare Pakete.

---

## 0. So benutzt man dieses Dokument

1. **Vor jeder Grafikänderung** die Abschnitte 3 (Stilrichtung), 4 (Verbote) und 5 (Rahmen) lesen. Sie sind
   verbindlich.
2. Die Arbeit läuft in **Paketen G1–G11** (Abschnitt 6). Jedes Paket hat:
   - Ziel und Fundstellen im Code;
   - Schritte;
   - Abnahme (wann es fertig ist);
   - Kosten (Leistungsbudget).
3. Jedes fertige Paket wird mit **Vorher-Nachher-Bildern** derselben Orte geprüft (Abschnitt 9) und mit dem **KI-Test**
   (Abschnitt 8) abgenommen.
4. Für eine einzelne kleine Änderung (ein Baum, ein Dach, ein Symbol) reicht die **Kurzvorlage** in Abschnitt 10.

---

## 1. Der Auftrag in drei Sätzen

> Seelenstein soll aussehen wie eine **von Hand bemalte Miniaturwelt**: bewusste Formen, ruhige Flächen, klares
> Sonnenlicht mit lesbaren Schatten, Materialien mit Abnutzung und Spuren von Leben. Kein Bildteil darf nach
> „Rauschfilter“, „Kopie neben Kopie“ oder „Plastik“ aussehen. Das gilt auf Mittel genauso wie auf Plus, in 3D wie in 2D.

---

## 2. Befund

### 2.1 Vorher-Bilder (Stand 16.11)

3D, feste Kamera, Grafikstufe Mittel. Oben links Dunkelwald, oben rechts Frostgipfel, unten links Totenmoor, unten
rechts Feuerberg:

![3D Mittel, vier Gebiete](grafik-ueberarbeitung/vorher-mittel-1.jpg)

3D Mittel. Oben links Nagadschungel, oben rechts Sandschlangenwüste, unten links Himmelsterrassen, unten rechts
Orkfestung:

![3D Mittel, vier weitere Gebiete](grafik-ueberarbeitung/vorher-mittel-2.jpg)

3D Plus (mit Leuchten, Farbkorrektur, Weichzeichner am Rand und echten Schatten der Welt am PC). Kazehana,
Sonnenwiesen, Dunkelwald, Feuerberg:

![3D Plus](grafik-ueberarbeitung/vorher-plus.jpg)

Schulterblick, Mittel:

![Schulterblick](grafik-ueberarbeitung/vorher-schulter.jpg)

### 2.2 Woran man „KI-Look“ erkennt

Diese neun Zeichen lassen ein Bild errechnet statt gestaltet wirken. Jedes kommt in Seelenstein vor:

1. **Weiches Rauschen als sichtbare Oberfläche.** Verschwommene Flecken ohne Form, wie ein Filter über dem Bild.
2. **Regelmäßige Muster.** Sinuswellen, gleiche Zellen, gleiche Abstände; das Auge erkennt die Formel.
3. **Kopie neben Kopie.** Dasselbe Modell in derselben Größe und Drehung, gleichmäßig verstreut.
4. **Grelle, gleich helle Farben.** Große Flächen in reinem Limettengrün, Gelb oder Weiß, ohne Hell-Dunkel-Ordnung.
5. **Licht ohne Richtung.** Alles gleich hell, keine klaren Schatten und keine Verdunkelung am Fuß von Dingen.
6. **Plastik.** Glatte, glänzende, makellose Oberflächen ohne Abnutzung und Materialunterschied.
7. **Sinnlose Details.** Gestempelte Ellipsen, Flächen ohne Bedeutung, seltsame Formen am Bildrand.
8. **Stilbruch.** Glänzende Kugel-Symbole in einer gemalten Welt, Schrift mit falschen Ziffern („LVL 8o“).
9. **Keine Bildordnung.** Überall gleich viel (oder gleich wenig) Detail, keine ruhigen und keine dichten Stellen.

### 2.3 Befund im Einzelnen

| Nr | Was man sieht | Ursache im Code | Paket |
|---|---|---|---|
| K1 | Der Boden füllt 70–90 % des Bildes und besteht aus verschwommenen Flecken. Im Sand laufen gleichmäßige Sinusrippeln, am Feuerberg gleich große Rissszellen. | `groundMat` (drei-kern.js) multipliziert weiches Rauschen (`tNoise`, `tMacro`) auf die Eckenfarben. Sand: `sin(dot(vGW.xz, …))`. Risse: ein 6 × 6-Zellgitter in `groundTextures`. | G1 |
| K2 | Graspinsel, Blumen, Pilze und Kiesel in gleicher Größe gleichmäßig verteilt | Deko je Kachel per Zufall (welt.js, DECO), ohne Gruppen | G5 |
| K3 | Gras wirkt grell limettengrün, Himmelsterrassen verwaschen gelb mit weißen Flecken, helle Wände und Statuen brennen zu flachem Weiß aus | Sonne (0,95) plus Himmelslicht (0,62) ergeben etwa das 1,5-Fache. Ohne Tonwertkurve wird jede helle Farbe abgeschnitten (three r128, lineare Ausgabe). Dazu kräftige Grundfarben (`GROUND_SHADES`). | G2, G3 |
| K4 | Alles ist rund und glatt, Stein, Holz und Stoff sehen gleich aus, weiße Statuen wie Spielzeug | einheitliches Toon-Material, keine Materialstruktur, keine Kantenabnutzung | G7, G9 |
| K5 | Tannen sind gestapelte Kegel, alle gleich; Laubbäume sind Kugelhaufen („Brokkoli“) | WORLD3 (drei-welt.js) baut wenige feste Modelle; Varianten nur über Größe | G4 |
| K6 | Schatten sind große, weiche, runde Flecken; kaum Verdunkelung am Fuß von Dingen | eingebackene Schatten je Ecke mit halber Kachel Auflösung (`shadowCasters`, `terrainJob`) | G3, G6 |
| K7 | Weite leere Flächen (Nagadschungel, Feuerberg), dann wieder Gedränge | Verteilung ohne Komposition | G5 |
| K8 | Weg und Wiese gehen über eine ganze Kachel verschwommen ineinander über | Eckenfarben werden zwischen den Kachelmitten linear gemischt | G1 |
| K9 | Schachbrett-Raster beim Durchsehen, riesige einfarbige Dachflächen am Bildrand, dunkler Torbalken über der Figur, leuchtende Ellipsen unter Säulen | `addFade` (Raster 2 × 2), Dächer ohne Struktur, Kameraabstand | G7, G8 |
| K10 | „LVL 8o“ statt „LVL 80“, glänzende Kugel-Symbole über NPCs | Alegreya Sans hat als Standard Mediävalziffern; Symbole mit Glanzpunkt | G8, G9 |
| K11 | Totenmoor und Dungeons unter flachem grauem oder grünem Dunst | Nebel beginnt früh und hat eine flache Farbe (MOOD3) | G11 |

### 2.4 Was gut ist und bleibt

- **Grundstil:** runde, freundliche Formen, dunkle Umrisse und Toon-Schattierung in drei Stufen mit kühlen Schatten.
  Das ist eine gute Grundlage; der Stil bleibt, die Ausführung wird besser.
- **2D-Pixelstil:** wirkt schon heute deutlich handgemachter als 3D. Er ist die Referenz für „bewusst gesetzte Pixel“.
- **Figuren** seit der Überarbeitung 16.02–16.05 (Umrisse, Kopfform, Umhänge): Sie bleiben, sie bekommen nur weniger
  Glanz (G9).
- **Wasser und Lava** sind lebendig und schon gestaltet. Sie werden höchstens farblich angepasst.

---

## 3. Stilrichtung „Bemalte Miniaturwelt“

### 3.1 Leitbild

Stell dir eine Spielwelt vor, die ein Mensch als Diorama gebaut und mit Pinsel bemalt hat:

- Die Formen sind einfach und weich, aber **nie zufällig**. Jeder Baum hat eine eigene Haltung.
- Der Boden ist mit wenigen, sicheren Pinselstrichen gemalt: große ruhige Farbflächen und an den Rändern klare,
  unregelmäßige Kanten.
- Das Licht kommt aus einer Richtung. Es ist warm, die Schatten sind kühl und farbig, nie schwarz.
- Jedes Material hat eine eigene Handschrift: Stein ist kantig und kühl, Holz streifig und warm, Stoff weich, Metall hat
  harte Glanzpunkte.
- Überall gibt es kleine Geschichten: ein Trampelpfad quer über die Wiese, Moos auf der Nordseite, abgeschlagene
  Kanten, Pfützen am Wegrand.

Die Welt ist **eigenständig**. Sie ahmt kein bestimmtes Spiel und keinen bestimmten Zeichenstil nach, weder in Namen
noch in Formen noch in Farben.

### 3.2 Sieben Grundregeln

1. **Form – groß, mittel, klein (70/20/10).** Etwa 70 % des Bildes sind große ruhige Formen (Bodenflächen,
   Baumkronen), 20 % mittlere (Büsche, Felsen, Häuser), 10 % feine Details (Blumen, Kiesel, Halme). Feines Detail
   sammelt sich an wenigen Stellen und ist nicht gleichmäßig verteilt.
2. **Wert vor Farbe.** Im Schwarz-Weiß-Bild muss man die Ordnung lesen können:
   - Figuren und Gegner sind am kontrastreichsten;
   - danach kommen wichtige Dinge (NPCs, Seelensteine, Truhen);
   - der Boden ist am ruhigsten.

   Der Boden hat einen kleinen Wertumfang, etwa 20 % zwischen hellster und dunkelster Stelle, ohne Schatten.
3. **Begrenzte Paletten.** Je Gebiet 5–7 Farben und genau ein Akzent (Abschnitt 3.4). Helle Stellen werden wärmer und
   gelber, dunkle Stellen kühler und blauer. Variation entsteht durch Farbtemperatur, nicht nur durch Helligkeit.
4. **Licht mit Richtung.** Die Sonne steht für alle Gebiete gleich, vom Bild aus gesehen rechts unten (Schatten fallen
   nach links oben, `SUN_DX`/`SUN_DZ` in drei-kern.js). Jedes stehende Ding hat einen erkennbaren Schatten in diese
   Richtung und einen dunklen Fuß.
5. **Material statt Plastik.** Glanz gibt es nur auf Metall, Edelsteinen, Wasser, Eis und Augen. Stein, Holz, Erde,
   Stoff und Laub sind matt. Kanten sind leicht heller (abgenutzt), Fußzonen leicht dunkler (Schmutz, Feuchte).
6. **Gruppen statt Streuung.** Dinge stehen in Gruppen von 3–7, mit einem großen, zwei mittleren und mehreren kleinen.
   Zwischen den Gruppen bleiben ruhige Flächen. Übergänge haben eine Übergangszone, zum Beispiel ein Waldrand mit
   Büschen und jungen Bäumen.
7. **Geschichte.** Jedes Gebiet erzählt mit dem Boden, wo Menschen gehen, wo Wasser steht und wo es brennt: Trittspuren,
   ausgetretene Mitte auf Wegen, feuchte dunkle Ränder an Ufern, verkohlte Ränder an Lava.

### 3.3 Licht und Schatten

- **Sonne:** warm (Richtung Pfirsich und Creme), stärker als das Himmelslicht. Das Himmelslicht (Hemisphäre) füllt nur
  auf. Ist es zu stark, wird alles flach und hell.
- **Belichtung:** Eine beleuchtete Fläche darf ihre Grundfarbe nicht in Weiß oder reine Grundfarben treiben. Ein heller
  Kanal soll weich auslaufen statt hart abzuschneiden („weiche Schulter“).
- **Schattenfarbe:** blau-violett getönt (Toon-Stufen in `toonRamp`); Bodenschatten kühler als der Boden, nie grau oder
  schwarz.
- **Schattenform:** Schatten haben eine klare, leicht unregelmäßige Kante. Ein Baumschatten zeigt die Kronenform mit
  Ausbuchtungen und ist kein runder Fleck. Hausschatten sind Rechtecke mit weicher Kante.
- **Kontaktschatten:** dunkler, schmaler Saum direkt am Fuß jedes Objekts (Baumstamm, Felsen, Hauswand, Zaun, Truhe).
- **Nacht und Dungeons:** Das Licht sinkt nicht einfach ab. Die Farbe wird kühler, Laternen und Feuer werden zu warmen
  Inseln.

### 3.4 Paletten je Gebiet (Startwerte)

Die Werte sind **Albedo** (Grundfarbe vor Licht) für 3D und dienen als Ausgangspunkt. Sie werden im Bild geprüft und
nachgezogen. „Boden hell/dunkel“ entspricht den zwei Endpunkten von `GROUND_SHADES`. Für 3D gelten sie über eine eigene
3D-Abstufung, damit 2D nicht ungewollt mitwandert.

| Gebiet | Boden hell / dunkel | Weg / Stein | Pflanzen | Akzent | Stimmung |
|---|---|---|---|---|---|
| Kazehana (Stadt) | `#76924f` / `#4f6a3a` | Pflaster `#a59d8c` / `#7c7568` | Laub `#5e8a44`, Kirschblüte `#e3a5b4` | Lackrot `#a8473a` | warm, belebt, saubere Kanten |
| Sonnenwiesen | `#86a053` / `#587a3f` | Erdweg `#b79c70` / `#8c7351` | Halme `#9fb35c`, Blumen gelb `#e6c75a` | Mohn `#d4664a` | offen, sonnig, Wind in Gras |
| Dunkelwald | `#4f6a3c` / `#2f4632` | Waldweg `#8f7a58` / `#6a5a44` | Tanne `#2f4a3c` bis `#46684e`, Moos `#6a8a42` | Pilzrot `#c4513a` | kühl, Lichtflecken warm |
| Rostschlucht | `#bb915e` / `#8d6a46` | Fels `#9c6c4c` | Trockengras `#aa9c5c` | Rost `#b5532e` | trocken, heiß, harte Schatten |
| Ödland | `#6e635c` / `#4c4440` | Knochen `#d6cdb6` | totes Holz `#5e5248` | Glut `#e07a3a` | staubig, leer, aber nicht flach |
| Frostgipfel | `#e2eaf0` / `#b4c4d6` | Fels `#6c7482` | Tanne `#2f4a4a` | Laternenlicht `#f2b450` | klar, blaue Schatten, kein reines Weiß |
| Totenmoor | `#56663f` / `#34432f` | Steg `#6a5640` | Schilf `#8c8a52`, tote Bäume `#4a4038` | Irrlicht `#c9e07a` | feucht, dunstig, aber mit Tiefe |
| Feuerberg | `#4a3c38` / `#2a2224` | Basaltplatten `#5e504a` | verkohlte Stümpfe `#3a2e2a` | Lava `#ff8a2a` | dunkel, Glut nur in Adern |
| Sandschlangenwüste | `#d6b47c` / `#ab8a5a` | Sandstein `#b98456` | Palmen `#5f8a4a` | Türkis `#3aa8a0` | gleißend, Dünenschatten warm-violett |
| Nagadschungel | `#55703a` / `#34502f` | Wurzelpfad `#7a6446` | großes Laub `#3f7a3e` bis `#74a046` | Blüte `#d84a6a` | dicht, feucht, viele Ebenen |
| Himmelsterrassen | `#b8a65c` / `#8d8648` | Elfenbeinstein `#ddd2b8`, Schatten `#a8a6b6` | Blütenbäume `#e8a8b6` | Sonnengold `#e8b84a` | hoch, licht, aber nicht verwaschen |

Für die übrigen Gebiete gilt dasselbe Muster: hell = wärmer, dunkel = kühler, Sättigung höchstens mittel, ein Akzent.

### 3.5 Boden

Der Boden ist das größte Bildelement und deshalb die wichtigste Stelle gegen den KI-Look.

- **Pinsel statt Rauschen.** Variation entsteht aus wenigen klaren Tonstufen (2–3) mit weicher, aber definierter
  Kante: große Flecken in Meter-Größe und darin kurze Striche. Weiches Rauschen darf nur als unsichtbare Maske dienen,
  die Kanten verbiegt.
- **Richtung.** Grasstriche stehen „nach oben“ im Bild (vom Betrachter weg), mit dunklem Ansatz und heller Spitze.
- **Übergänge.** Weg, Platz, Sand und Schnee grenzen mit **unregelmäßiger, klarer Kante** an die Wiese. Es gibt keinen
  Verlauf über eine ganze Kachel. An der Kante liegt ein schmaler dunklerer Saum: Gras hängt über den Wegrand.
- **Material je Boden:**
  - Gras hat Halmbüschel und hellere Sonnenflecken.
  - Erdweg hat Kiesel (hell auf der Sonnenseite, dunkel auf der Schattenseite), eine ausgetretene, hellere Mitte und
    Trittspuren.
  - Sand hat gebrochene, gebogene Rippelkämme mit hellem Grat und dunkler Leeseite, unterschiedlich lang. Es gibt keine
    durchlaufenden Sinusstreifen.
  - Asche und Basalt haben unregelmäßige Risse mit verschiedenen Breiten (manche enden blind) und kantige Splitter.
  - Schnee hat weiche blaue Mulden und wenige Glitzerpunkte, nicht flächendeckend.
- **Sonnenrichtung in der Textur:** Licht- und Schattenseiten in der Bodentextur passen zur Sonne (Licht von rechts
  unten, Schatten nach links oben).

### 3.6 Pflanzen

- **Mindestens drei Formvarianten** je Baumart. Dazu je Exemplar:
  - Größe 0,75–1,3;
  - Drehung frei;
  - Neigung bis 6°;
  - Farbe ±6 % Helligkeit und ±4° Farbton.
- **Tannen:** asymmetrische Etagen, nicht jede Etage gleich breit, einzelne Äste stehen vor, Spitze leicht schief. Junge
  Tannen sind schlanker und heller.
- **Laubbäume:** Kronen aus 3–5 großen, abgeflachten Laubbüscheln statt vieler gleicher Kugeln. Die Oberseite ist heller
  und wärmer, die Unterseite dunkel und kühl. Sichtbare Äste zwischen den Büscheln.
- **Büsche und Gras:** Büschel in Gruppen. Am Waldrand dichter, auf offener Wiese locker, an Wegrändern höher.
- **Blumen:** in Flecken (5–20 Stück) mit einer Farbe je Fleck und nicht als Konfetti.

### 3.7 Gebäude und Dinge

- **Dächer:**
  - Ziegel- oder Schindelreihen als Streifen in der Eckenfarbe;
  - Firstlinie heller, Traufkante dunkler;
  - leichte Unregelmäßigkeit (einzelne hellere oder dunklere Ziegel);
  - große Dachflächen nie einfarbig.
- **Wände:** Putz nicht reinweiß, sondern Elfenbein mit Schmutzsaum unten. Holzbalken mit Maserungsstreifen.
  Steinsockel mit Fugen.
- **Stein und Statuen:** abgeschlagene Kanten, Fugen, Moos auf der Schattenseite. Statuen sind aus Stein (grau-beige
  mit Struktur), nicht aus weißem Plastik.
- **Kisten, Fässer, Zäune:** Holzmaserung, Metallbänder mit Glanz, Abnutzung an Kanten.

### 3.8 Figuren und Symbole

- Figuren behalten ihre Form. Das Randlicht bleibt; Glanzpunkte gibt es nur auf Metall, Edelsteinen und Augen.
- **Symbole über NPCs:** flache, gemalte Plaketten in der Palette (Pergament, Holz, Metallrand), ohne
  Kugel-Glanzpunkt.
- **Schrift:** Ziffern immer als Versalziffern („LVL 80“). Namen gut lesbar, mit dunkler Kontur.

### 3.9 Atmosphäre

- **Luftperspektive:** Ferne Dinge werden heller, blauer und kontrastärmer. Die Nebelfarbe liegt nahe am Himmel des
  Gebiets und ist nie neutralgrau.
- **Dunst in Moor und Dungeon:** Er beginnt weiter hinten und ist farbig (Moor grün-oliv, Dungeon violett-braun). Die
  nahe Umgebung bleibt klar und kontrastreich.
- **Effekte:** nur Partikel. Keine Bodenkreise, Runen oder Sterne als Effekt und keine leuchtenden Ellipsen.

### 3.10 2D

- Der Pixelstil bleibt. Dieselben Regeln gelten in Pixeln:
  - Gruppen statt Raster;
  - Varianten je Baum;
  - klare Wegkanten;
  - begrenzte Paletten.
- Besonders: Die Tannenwälder in 2D stehen heute im fast gleichmäßigen Raster mit identischen Bäumen. Sie brauchen
  Lichtungen, Größenunterschiede und Ränder.

---

## 4. Verbote

1. Kein weiches Rauschen als sichtbare Oberfläche. Rauschen nur als Maske hinter klaren Formen.
2. Keine regelmäßigen Muster: keine durchlaufenden Sinuswellen, keine gleich großen Zellen, keine gleichen Abstände.
3. Keine identischen Kopien nebeneinander. Jedes wiederholte Objekt variiert in mindestens drei von fünf Merkmalen
   (Form, Größe, Drehung, Neigung, Farbe).
4. Keine großen Flächen in reiner, voll gesättigter Farbe. Kein reines Weiß über `#f4f4f4` und kein reines Schwarz auf
   großen Flächen.
5. Kein Leuchten (Bloom) als Ersatz für Gestaltung. Leuchten nur an echten Lichtquellen.
6. Keine Bodenkreise, Runen, Sterne oder leuchtenden Ellipsen als Effekt. Effekte bestehen aus Partikeln.
7. Kein Plastikglanz auf Stein, Holz, Stoff, Erde oder Laub.
8. Keine weichen Verläufe als Übergang zwischen Bodenarten.
9. Keine Mediävalziffern in Zahlen der Oberfläche („8o“).
10. Kein Stilbruch: keine glänzenden 3D-Kugeln als Symbole in der gemalten Welt.
11. Nichts aus anderen Spielen nachbauen: keine Namen, Figuren, Bauwerke, Musik oder erkennbaren Markenzeichen.
12. Keine Bilder aus Bildgeneratoren ins Spiel übernehmen. Alle Formen entstehen im Code nach diesen Regeln.
13. Nichts, das nur auf Plus gut aussieht. Mittel muss für sich fertig wirken.

---

## 5. Technischer Rahmen und Budget

- **3D:** three.js r128, eigene Toon-Materialien mit Eckenfarben (`toonMat`), Umriss als aufgeblasene Rückseite
  (`outlineMat`), Toon-Stufen `toonRamp`, Durchsicht `addFade`.
  - Boden je Block 16 × 16 Kacheln, zwei Ecken je Kachel (`terrainJob`), Shader `groundMat` (ab Mittel) und
    `groundLowMat` (Niedrig).
  - Objekte werden je Block gebacken (drei-welt.js, `objectJob`).
  - Stimmung je Gebiet in `MOOD3`.
  - Alles in drei-kern.js, außer wo angegeben.
- **2D:** Boden als vorgezeichnete Blöcke (umgebung.js), Bäume `TREE_ART`, Schmuck `PROP_ART`, Häuser `houseArt`.
- **Grafikstufen** (optionen.js):
  - Niedrig: einfacher Boden;
  - Mittel: Standard am Handy, Figurenschatten, keine Wolken;
  - Hoch und Ultra: mehr Auflösung;
  - Plus: Nachbearbeitung in grafik-plus.js.
- **Gemeinsame Farben:** `GROUND_SHADES` speist 2D und 3D. Farbänderungen nur für 3D laufen über eine eigene
  3D-Abstufung (`groundColorsRGB`), damit 2D stabil bleibt, bis G10 es bewusst anfasst.
- **Leistungsbudget:**
  - **Mittel:** Bildzeit höchstens +10 % gegenüber vorher, gemessen im selben Prüfaufbau an denselben Orten.
  - **Niedrig:** keine zusätzliche Texturabfrage im Boden; Bildzeit höchstens +3 %.
  - **Speicher:** neue Texturen zusammen höchstens 2 MB, je Bodenblock höchstens 20 KB zusätzlich.
  - **Blockbau:** höchstens +20 % Rechenzeit je Block. Der Bau bleibt in kleinen Schritten (yield).
- **Sicherheit:** Jede Änderung läuft durch die drei Rauchtests (3D normal, 3D Schulter, 2D). Danach gilt: keine Fehler
  in der Konsole.

---

## 6. Arbeitspakete

### G1 – Boden: klare Übergänge und gemaltes Bodenbild

**Ziel.** Der Boden sieht gemalt aus statt gerechnet (K1, K8).

**Wo.** drei-kern.js: `groundTextures`, `groundVertex3`, `groundMat`, `groundLowMat`, `terrainJob`, `tileSample`.

**Schritte.**
1. **Zweite Eckenfarbe `under`:** Je Ecke wird zusätzlich die Farbe des Bodens *unter* Weg, Platz, Sand und Schnee
   gespeichert (wie im 2D-Boden: unter dem Weg liegt der Boden der Zone). Der Shader trennt damit Grund und Auflage:
   `auflage = under + (color − under) / max(w, 0,15)`, mit `w` = Gewicht der Auflage (`soil.y + soil.w`, Sand, Schnee).
   Die Kante ist `smoothstep(0,45, 0,55, w + Rauschen)` mit Rauschen in zwei Größen. Das ergibt unregelmäßige, klare
   Kanten ohne zusätzliche Texturabfrage. An der Kante liegt ein schmaler dunkler Saum auf der Grasseite. Die
   eingebackenen Schatten, Nässe und Glut gelten für beide Farben.
2. **Neue Bodentextur** (gleiche vier Kanäle, gleiche Größe):
   - **R:** Farbtupfer in drei Stufen mit klaren Kanten, länglich in Pinselrichtung.
   - **G:** Grasbüschel aus 3–5 Halmen, die von einem Ansatz fächern, mit dunklem Ansatz und heller Spitze.
   - **B:** Kiesel mit Licht rechts unten und Schatten links oben, dazu Trittspuren.
   - **A:** unregelmäßige Risse mit wechselnder Breite, Lücken und blinden Enden, dazu wenige Glitzerpunkte.
3. **Großflecken stufen:** `tMacro` nicht mehr weich verrechnen, sondern in drei Stufen mit definierter Kante. Hell =
   wärmer und gelber, dunkel = kühler und blauer.
4. **Sand:** statt durchgehender Sinuswellen gebrochene Rippelkämme. Ein schmaler heller Grat, dahinter eine dunkle
   Leeseite. Die Kämme sind von Rauschen unterbrochen und verschieden lang.
5. **Feines Rauschen** (`0,86 + nz · 0,28`) ersetzen durch die Tupfer aus R mit halber Stärke und Farbtemperatur.
6. **Niedrig** (`groundLowMat`): dieselben Kanten (Schritt 1, keine zusätzliche Abfrage). Tupfer und Gras aus der neuen
   Textur.

**Abnahme.**
- Kein Bildausschnitt zeigt verschwommene Flecken als Hauptmuster.
- Wegkanten sind auf jedem Vorher-Nachher-Bild klar und unregelmäßig.
- Sand zeigt keine durchlaufenden Streifen.
- Feuerberg zeigt keine gleich großen Zellen.

**Kosten.**
- Mittel: gleiche Zahl an Texturabfragen (4), etwa 15 zusätzliche Rechenschritte je Pixel.
- Niedrig: gleich viele Abfragen (3).
- Je Ecke 3 Byte mehr (Block: etwa 3 KB).

### G2 – Farben: Paletten je Gebiet

**Ziel.** Weniger grell, mehr Bildordnung (K3).

**Wo.** drei-kern.js `groundColorsRGB` (3D-Abstufung), `MOOD3` (Himmel, Nebel); umgebung.js `GROUND_SHADES` erst in G10.

**Schritte.**
1. 3D-Abstufung je Bodenart: Sättigung von Gras, Wiese und Wald senken. Helle Stufen gelber, dunkle Stufen blauer
   (Farbtonverschiebung ±6–10°). Startwerte aus Abschnitt 3.4.
2. Himmelsterrassen: goldenes Gras dunkler und satter, heller Stein elfenbein statt weiß.
3. Himmelsfarben in MOOD3 leicht entsättigen. Die Ferne soll blauer werden, nicht grauer.

**Abnahme.**
- Kein großes Bodenstück hat im Bild einen Kanal über 245, außer Schnee mit höchstens 240.
- Die Graustufenansicht zeigt die Figur klar vor dem Boden.

**Kosten.** keine.

### G3 – Licht: Belichtung, Sonne, Schattenform

**Ziel.** Licht mit Richtung, keine ausgebrannten Flächen (K3, K6).

**Wo.** drei-kern.js `v3MakeRenderer`, `MOOD3`, `toonRamp`, `shadowCasters`, `terrainJob`.

**Schritte.**
1. **Weiche Schulter:** eigene Tonwertkurve (`CustomToneMapping`). Bis 0,72 bleibt alles unverändert, darüber läuft es
   weich gegen 1 statt hart abzuschneiden. Gilt für alle Stufen und kostet wenige Rechenschritte.
2. **Sonne und Himmelslicht ausbalancieren:** Himmelslicht −25 bis −30 %, Sonne leicht wärmer. Figuren dürfen dabei nicht
   dunkler werden als vorher; das wird mit Bildern geprüft.
3. **Schattenkanten:** Die eingebackenen Schatten bekommen eine klare Form. Baumkronen werden gelappt statt rund,
   Häuser rechteckig, alles mit schmaler weicher Kante. Weg dorthin: Schattenbild je Block (etwa 4–8 Bildpunkte je
   Kachel), einmal beim Bau gerechnet; oder Eckenschatten mit Formfunktion. Gewählt wird nach Messung (G6 baut darauf
   auf).

**Abnahme.**
- Statuen und helle Wände zeigen auf der Lichtseite noch Schattierung.
- Baumschatten sind als Baumschatten erkennbar.
- Figuren sind gleich hell oder heller als vorher.

**Kosten.** Schulter: wenige Rechenschritte. Schattenbild: eine Textur je Block (höchstens 16 KB), keine Abfrage auf
Niedrig.

### G4 – Pflanzen mit Variation

**Ziel.** Keine Kopien (K5).

**Wo.** drei-welt.js `WORLD3` (ab Zeile 207), `objectJob`; 2D umgebung.js `TREE_ART`.

**Schritte.**
1. Tanne: drei Formen. Etagen sind ungleich breit und leicht versetzt, einzelne Astspitzen ragen heraus, die Spitze
   neigt sich.
2. Laubbaum: Krone aus 3–5 abgeflachten Büscheln. Oberseite heller und wärmer, Unterseite dunkler und kühler, Äste
   sichtbar.
3. Je Exemplar aus dem Kachel-Hash:
   - Größe 0,75–1,3;
   - Neigung bis 6°;
   - Farbe ±6 % Helligkeit und ±4° Farbton;
   - Drehung frei.
4. Büsche: zwei Formen, Farbe je Gruppe.

**Abnahme.**
- In keinem Testbild stehen zwei gleiche Bäume in gleicher Größe nebeneinander.
- Brokkoli-Kronen sind verschwunden.

**Kosten.** gleiche Dreieckszahl je Baum (±10 %). Der Blockbau darf höchstens 10 % länger dauern.

### G5 – Verteilung in Gruppen

**Ziel.** Komposition statt Konfetti (K2, K7).

**Wo.** welt.js (Deko und Bäume bei der Welterzeugung), drei-welt.js `objectJob`.

**Schritte.**
1. Deko (Gras, Blumen, Pilze, Kiesel) über eine Maske aus Großrauschen setzen. Wo die Maske hoch ist, entstehen dichte
   Gruppen; wo sie niedrig ist, bleiben ruhige Flächen. Blumen bekommen eine Farbe je Fleck.
2. Waldränder: Übergangsstreifen mit Büschen und jungen Bäumen.
3. Leere Gebiete (Nagadschungel, Feuerberg): Ankergruppen (Felsgruppe, umgestürzter Baum, Lavaspalte mit Glut). Die
   Spielwege bleiben frei. Die Kollision ändert sich nicht, wo Wege und Lager sind.

**Abnahme.**
- Auf jedem Testbild gibt es mindestens eine dichte und eine ruhige Stelle.
- Kein gleichmäßiges Raster ist erkennbar.

**Kosten.** Gleiche oder kleinere Zahl an Objekten.

**Wichtig.** Das Gameplay ändert sich nicht. Laufwege, Kollision und Gegnerplätze bleiben, wo sie sind.

### G6 – Kontaktschatten und Verdeckung

**Ziel.** Dinge stehen auf dem Boden (K6).

**Wo.** `shadowCasters` (Fußschatten, heute `r · 0,55`), Objektfarben beim Backen (`ao` in der Teile-Liste).

**Schritte.**
1. Schmaler, dunkler Fußsaum für jedes stehende Objekt im Schattenbild (G3.3).
2. Eckenverdunkelung an Objekten nach Höhe: unten dunkler und kühler, oben heller.
3. Wände: dunkler Saum am Boden.

**Abnahme.** Kein Objekt wirkt schwebend; Fußschatten sind in allen Testbildern sichtbar.

**Kosten.** keine zusätzliche Abfrage (im Schattenbild enthalten).

### G7 – Gebäude und Dächer

**Ziel.** Keine Plastikflächen, keine einfarbigen Dachflächen (K4, K9).

**Wo.**
- 3D: drei-welt.js `house3Closed` (Zeile 710), `house3Open` (Zeile 848), `PROP3` (Zeile 1332), Statuen und Säulen in
  stadtschmuck.js.
- 2D: umgebung.js `houseArt`.

**Schritte.**
1. Dachflächen:
   - Ziegelreihen als Eckenfarb-Streifen, mit eigener Geometrie oder Schachbrett-Varianz je Reihe;
   - First hell, Traufe dunkel;
   - einzelne Ziegel abweichend.
2. Putz Elfenbein mit Schmutzsaum unten, Fachwerk mit Maserung.
3. Statuen: Stein statt Weiß. Fugen, Moos, abgeschlagene Kanten.
4. Dachflächen nahe an der Kamera ausblenden oder abdunkeln, damit sie nicht als große Farbfläche am Bildrand stehen.

**Abnahme.**
- Kein Dach zeigt im Bild eine einfarbige Fläche größer als 5 % der Bildfläche.
- Statuen lesen sich als Stein.

**Kosten.** Dreiecke höchstens +15 % je Haus.

### G8 – Störendes entfernen

**Ziel.** Nichts, was nach Fehler aussieht (K9, K10).

**Schritte.**
1. **Ziffern:** Alegreya Sans so umstellen, dass die Ziffern Versalziffern sind (`lnum` fest in die Schriftdateien
   übernehmen). Das gilt in HTML und Canvas gleichermaßen.
2. **Durchsicht:** Das Raster in `addFade` wird feiner und weicher: 4 × 4-Bayer-Muster mit Verlauf zum Rand statt
   hartem 2 × 2-Schachbrett.
3. **Leuchtende Ellipsen** unter Seelenstein-Säulen und Ähnliches durch Partikel oder gar nichts ersetzen. Dabei auf
   Bodenkreise verzichten.
4. **Torbalken über der Figur** (Pagodentor): Balken beim Durchgehen ausblenden wie Dächer.

**Abnahme.** Keine der genannten Erscheinungen ist auf den Testbildern zu sehen.

### G9 – Figuren und Symbole

**Ziel.** Weniger Plastik, ein Stil (K4, K10).

**Schritte.**
1. Glanz (`shine`) nur auf Metall, Edelsteinen und Augen. Haare bekommen statt Glanz eine weiche hellere Strähne.
2. NPC-Symbole: flache Plaketten (Pergament oder Holz mit Metallrand), ohne Kugelglanz. Gleiche Bildsprache wie die
   Oberfläche.
3. Randlicht auf Figuren etwas schwächer, wenn die weiche Schulter (G3) sie schon heller macht.

**Abnahme.** Im Bild wirkt keine Figur „lackiert“; die Symbole passen zur Oberfläche.

### G10 – 2D nachziehen

**Ziel.** Dieselben Regeln im Pixelstil.

**Wo.** umgebung.js (`TREE_ART`, Boden, `GROUND_SHADES`), welt.js (Baumverteilung).

**Schritte.**
1. Waldverteilung mit Lichtungen, Rändern und Größenstufen statt Raster.
2. Weg- und Platzränder mit unregelmäßiger Kante und Saum.
3. Paletten aus 3.4 für 2D übernehmen, sofern der Pixel-Stil sie trägt.

**Abnahme.** Kein Wald steht als Raster da; Wege haben klare Kanten.

### G11 – Atmosphäre und Himmel

**Ziel.** Tiefe statt Dunst (K11).

**Wo.** `MOOD3` (`near`, `far`, Farben), tag-nacht.js, kartenrand.js.

**Schritte.**
1. Nebel in Moor und Dungeons weiter nach hinten und farbig statt grau.
2. Luftperspektive: Nebelfarbe je Gebiet am Himmel ausrichten, entsättigt und kühl.
3. Optional ab Hoch: langsam ziehende Wolkenschatten auf dem Boden (eine Abfrage, nur Hoch, Ultra und Plus).

**Abnahme.** Im Moor und im Dungeon bleibt die Umgebung im Umkreis von 10 Kacheln klar.

---

## 7. Reihenfolge und Versionen

| Version | Pakete | Warum zuerst |
|---|---|---|
| 16.12 | G1, G2, G3 (Schulter, Balance), G8.1 (Ziffern) | Boden und Licht sind 80 % jedes Bildes |
| 16.13 | G3.3 und G6 (Schattenbild), G4, G5 | Formen und Komposition |
| 16.14 | G7, G8 (Rest), G9 | Gebäude, Störendes, Figuren |
| 16.36 | G10, G11 | 2D und Atmosphäre (16.15 und 16.16 waren Korrekturen der Handy-Fenster, 16.17 brachte Inschriften und neue Ladebilder, 16.18 weitere Sätze über die Liebe, 16.19 bis 16.22 Wildschwein, Hirsch, Mammut und alle übrigen Vierbeiner aus Blender, 16.23 ein eigener Wolfskörper aus Knochengerüst, Muskeln und Fell, siehe docs/blender-modelle.md, 16.24 der Wolf noch einmal ganz neu mit Skelett, Gelenken, Augen und Gang, siehe docs/wolf-neu-prompt.md, 16.25 die Katzen auf demselben Bau, 16.26 die Bären, 16.27 die Keiler, 16.28 Hirsche und Steinbock, 16.29 die Mammuts, 16.30 die Drachen, 16.31 Menschen, Orks und Skelette, siehe docs/mobs-neu-plan.md, 16.32 Handy-Startfenster, Bossleiste und Modellfehler, 16.33 die Brocken, 16.34 die Golems, 16.35 die Dämonen) |

Jede Version wird für sich fertig, getestet und mit Vorher-Nachher-Bildern gezeigt.

---

## 8. KI-Test (Prüfliste für jedes Bildschirmfoto)

Jede Frage muss mit „ja“ beantwortet werden. Geprüft wird auf **Mittel** in 3D (feste Kamera und Schulterblick) und in
2D, je an mindestens acht Gebieten.

1. **Augen zusammenkneifen:** Ist die Figur der kontrastreichste Teil des Bildes und der Boden der ruhigste?
2. **Rauschen:** Gibt es kein verschwommenes, filterartiges Muster als Hauptfläche?
3. **Muster:** Findet man keine Formel (Streifen, gleiche Zellen, gleiche Abstände)?
4. **Kopien:** Stehen nirgends zwei gleiche Objekte in gleicher Größe und Drehung nebeneinander?
5. **Übergänge:** Haben Wegränder, Strände und Schneeränder klare, unregelmäßige Kanten?
6. **Farbe:** Ist keine große Fläche grell (Limette, reines Gelb, reines Weiß)?
7. **Licht:** Kann man an jedem stehenden Ding die Sonnenrichtung ablesen?
8. **Fuß:** Hat jedes Objekt einen dunklen Fuß, und schwebt nichts?
9. **Material:** Sieht Stein nach Stein aus, Holz nach Holz und Laub nach Laub, und nichts nach Plastik?
10. **Geschichte:** Gibt es Spuren (Trampelpfad, Moos, Pfütze, Abnutzung)?
11. **Komposition:** Gibt es dichte und ruhige Stellen?
12. **Ränder:** Gibt es keine riesigen einfarbigen Flächen am Bildrand und keine seltsamen Formen über der Figur?
13. **Schrift und Symbole:** Stimmen die Ziffern („80“), und passen die Symbole zum Stil?
14. **Stufen:** Sieht Mittel genauso fertig aus wie Plus, nur einfacher?

---

## 9. Prüfablauf

- **Bilder:** Szenen-Werkzeug im Prüfaufbau (`szenen.js`) an zehn festen Orten:
  - Kazehana, Sonnenwiesen, Dunkelwald, Frostgipfel, Totenmoor, Feuerberg, Nagadschungel, Sandschlangenwüste,
    Himmelsterrassen, Orkfestung;
  - jeweils feste Kamera, Schulterblick, Plus und 2D;
  - Vorher-Stand als Kopie der alten Skripte; gleiches Tageslicht.
- **Leistung:** Bildzeit auf Mittel an denselben Orten. Es zählt der Vergleich vorher/nachher im selben Aufbau. Der
  Software-Grafiktreiber des Prüfaufbaus ist langsamer als echte Geräte, die Verhältnisse stimmen aber.
- **Rauchtests:** 3D normal, 3D Schulter, 2D. Jeweils 17 von 17 Gegnern besiegt, keine Fehler.
- **Sprachen:** Neue sichtbare Texte (falls es welche gibt) in alle 14 Sprachen übersetzen.

---

## 10. Kurzvorlage für eine einzelne Grafikänderung

> Du überarbeitest **[Objekt/Fläche]** in Seelenstein (3D, three.js r128, Toon-Material mit Eckenfarben und Umriss;
> 2D-Pixelstil). Halte dich an `docs/grafik-ueberarbeitung.md`, Abschnitte 3–5.
> - **Form:** [Grundform] mit Absicht: asymmetrisch, 70/20/10, keine Kugelhaufen, keine Kegelstapel.
> - **Farbe:** Palette des Gebiets [Gebiet] aus 3.4. Hell wärmer, dunkel kühler, ein Akzent, keine reinen Farben.
> - **Licht:** Sonne von rechts unten. Lichtseite warm, Schattenseite kühl, dunkler Fuß, erkennbarer Schatten.
> - **Material:** [Material] mit Abnutzung an Kanten und Schmutz unten. Glanz nur bei Metall, Edelstein, Wasser, Augen.
> - **Variation:** mindestens 3 von 5 (Form, Größe, Drehung, Neigung, Farbe), aus dem Kachel-Hash, nicht zufällig je
>   Bild.
> - **Kosten:** Mittel höchstens +10 % Bildzeit, Niedrig ohne neue Texturabfrage.
> - **Prüfen:** Vorher-Nachher-Bild am selben Ort, KI-Test (Abschnitt 8), Rauchtests.

---

## 11. Stand der Umsetzung

### 16.12 – Boden, Farben, Licht, Ziffern (G1, G2, G3.1–3.2, G8.1)

Links vorher, rechts nachher, jeweils 3D Mittel, feste Kamera. Von oben nach unten: Sonnenwiesen, Dunkelwald,
Sandschlangenwüste:

![Vorher-Nachher 1](grafik-ueberarbeitung/vorher-nachher-16-12-1.jpg)

Feuerberg, Himmelsterrassen, Kazehana:

![Vorher-Nachher 2](grafik-ueberarbeitung/vorher-nachher-16-12-2.jpg)

Schulterblick (Kazehana, Sonnenwiesen) und Frostgipfel:

![Vorher-Nachher Schulterblick](grafik-ueberarbeitung/vorher-nachher-16-12-schulter.jpg)

![Vorher-Nachher Schnee](grafik-ueberarbeitung/vorher-nachher-16-12-schnee.jpg)

**Umgesetzt.**
- **Übergänge (G1):**
  - Jede Bodenecke kennt zusätzlich die Farbe des Bodens unter der Auflage (`under`, wie im 2D-Boden).
  - Farbe, Grund und Bodenart werden aus vier versetzten Proben gemittelt.
  - Der Shader schneidet den Übergang mit Rauschen in drei Größen scharf und legt einen dunklen Saum auf die Grasseite.

  Ergebnis: Wege schlängeln sich mit klarer Kante, ohne Treppe im Kachelraster. Es gibt keine zusätzliche
  Texturabfrage, auch auf Niedrig nicht.
- **Bodenbild (G1):**
  - neue Textur: Tupfer in drei Tonstufen, Grasbüschel, Kiesel mit Licht- und Schattenseite, Risse mit wechselnder
    Breite und Lücken in zwei Größen und in Gruppen, Pflaster aus verschieden breiten Steinen;
  - Großflecken in drei Stufen (hell wärmer, dunkel kühler);
  - Sandrippeln als gebrochene Kämme;
  - Schnee ohne flächendeckendes Glitzern.
- **Farben (G2):** eigene 3D-Abstufung je Bodenart (`GROUND3_GRADE`). Gras weniger satt, Farbton hell gelber und dunkel
  kühler; goldenes Gras dunkler. 2D bleibt unverändert.
- **Licht (G3):**
  - weiche Schulter als Tonwertkurve ab 0,76 (`v3SoftShoulder`), halb je Kanal und halb farbtreu;
  - Himmelslicht −14 %, Sonne +4 % (`LIGHT3`).
- **Ziffern (G8.1):** Alegreya Sans zeigt Versalziffern (`fonts/*-latin-lnum.woff2`).

**Gemessen.**
- Bildzeit auf Mittel an fünf Orten: vorher 1.724 ms, nachher 1.715 ms (Summe der Mediane im Prüfaufbau). Je Ort
  höchstens +3 %, also im Budget.
- Shader auf Mittel, Niedrig und Plus fehlerfrei übersetzt.

### 16.13 – Schattenformen, Bäume, Gruppen (G3.3, G4, G5, G6)

Links 16.12, rechts 16.13, jeweils 3D Mittel, feste Kamera. Von oben nach unten: Sonnenwiesen, Dunkelwald,
Nagadschungel:

![Vorher-Nachher 1](grafik-ueberarbeitung/vorher-nachher-16-13-1.jpg)

Frostgipfel, Kazehana, Himmelsterrassen:

![Vorher-Nachher 2](grafik-ueberarbeitung/vorher-nachher-16-13-2.jpg)

Schulterblick (Sonnenwiesen, Dunkelwald, Kazehana):

![Vorher-Nachher Schulterblick](grafik-ueberarbeitung/vorher-nachher-16-13-schulter.jpg)

**Umgesetzt.**
- **Schattenbild (G3.3, G6):**
  - Jeder Bodenblock (16 × 16 Kacheln) bekommt beim Bauen ein eigenes Schattenbild mit 4 Punkten je Kachel
    (`shadeImage3`). Es speichert nicht die Dunkelheit, sondern den Abstand zur Schattenkante und die Stärke. Der
    Shader schneidet daraus eine klare Kante, die nur mit der Entfernung leicht weicher wird.
  - Formen (`shadeCasters3`):
    - Laubbaum: je Kronenballen eine Ellipse mit gewellter Kante, dazu der Stamm als Strich;
    - Tanne: je Ast-Stufe eine Ellipse;
    - Fußschatten an jedem Baum und Stein;
    - Häuser und Mauern: der Grundriss in Sonnenrichtung durchgezogen (Hülle), am Fuß ein dunklerer Kontaktstreifen;
    - dichter Wald: ein länglicher Fleck je Kachel, der nach Nordwesten fällt.
  - Alle Schatten fallen in die Richtung, die das Licht vorgibt (nach links oben).
  - Auf Niedrig bleiben die alten Eckschatten: kein zusätzlicher Speicher, keine zusätzliche Texturabfrage.
- **Bäume (G4):**
  - Laubbaum (`treeCrown3`): drei bis fünf Kronenballen mit breiten Beulen statt vieler gleich großer Kugeln. Die
    Oberseiten sind heller, die Unterseiten dunkler.
  - Tanne (`pineTiers3`): vier bis sechs gezackte Ast-Stufen mit hängenden Spitzen, leicht versetzt, die oberste etwas
    schräg. Die Tannen im dichten Wald bekommen hängende Spitzen bei gleicher Dreieckszahl.
  - Jeder Baum hat eigene Größe (0,82–1,20), Höhe, Neigung (bis 0,08), Drehung und Farbe (Helligkeit und Farbton je
    ±6 %, `treeVar3`). Der Schatten folgt derselben Variation.
  - Das gilt auch für Blütenbäume, Küste, Himmelsinseln und die Schattenwelt (Asche, Nacht, Moor).
- **Gruppen (G5):**
  - Eine großflächige Maske aus zwei Rauschgrößen (`patch3`) entscheidet, wo Grasbüschel, Blumen und Kiesel dicht
    stehen. Dazwischen bleiben ruhige Flächen.
  - Blumen blühen je Fleck in einer Farbe (rot, gelb, weiß oder rosa). Büsche wechseln leicht den Farbton.

**Gemessen.**
- Bildzeit auf Mittel an fünf Orten (Summe der Mediane): 16.12 1.751 ms, 16.13 1.666 ms (−4,8 %). Je Ort höchstens
  +5,7 % (Feuerberg), also im Budget.
- Dreiecke: Dunkelwald 230.000 → 198.000, Sonnenwiesen 310.000 → 291.000 (weniger, dafür gruppierte Grasbüschel).
- Bauzeit je Block (Boden und Dinge): Sonnenwiesen 7,1 → 6,1 ms, Dunkelwald 4,9 → 2,9 ms, Kazehana 6,2 → 6,2 ms.
  Davon braucht das Schattenbild 0,6–1,2 ms; es wird in Stücken von höchstens 2 ms gebaut.
- Speicher: +8,7 KB je Block (66 × 66 Punkte zu 2 Byte).
- Shader auf Niedrig, Mittel und Plus fehlerfrei übersetzt. Smoke-Tests 3D (normal, Schulter) und 2D: je 17 von 17
  Gegnern besiegt, keine Seitenfehler.

### 16.14 – Gebäude, Störendes, Figuren (G7, G8.2–8.4, G9)

Links 16.13, rechts 16.14, jeweils 3D Mittel, feste Kamera. Oben Kazehana, unten Sonnenwiesen (Figur unter dem
Tor):

![Vorher-Nachher 1](grafik-ueberarbeitung/vorher-nachher-16-14-1.jpg)

Ausschnitte, doppelt vergrößert: Statue, Dach, Tor über der Figur, Symbole über den Köpfen:

![Vorher-Nachher Ausschnitte](grafik-ueberarbeitung/vorher-nachher-16-14-2.jpg)

Schulterblick (Kazehana, Sonnenwiesen):

![Vorher-Nachher Schulterblick](grafik-ueberarbeitung/vorher-nachher-16-14-schulter.jpg)

**Umgesetzt.**
- **Gebäude-Material (G7):**
  - Dächer, Stein und Putz liegen in einem eigenen Mesh je Block mit eigenem Shader (`worldBauMat`, drei-welt.js).
  - Welche Art ein Teil ist, steht in seinem Glanzwert, den die Welt sonst nicht nutzt: `BAU3_ROOF`, `BAU3_STONE`,
    `BAU3_STATUE`.
  - Auf Niedrig nehmen diese Teile das einfache Material.
- **Dächer (G7.1):**
  - Ziegel sind Rinnen längs des Hangs mit Reihen quer dazu. Jede Reihe hat unten eine Schattenkante, und jede
    zweite ist um einen halben Ziegel versetzt.
  - Jeder Ziegel hat einen eigenen Ton, einzelne sind deutlich heller oder dunkler. Auf dunklen Dächern wächst Moos
    in großen Flecken. An den Graten von Walm- und Pagodendächern läuft eine dunkle Linie.
  - Seit 16.49.1 hat diese Gratlinie eine Mindestbreite (`max(2.5 * fwidth(gd), 1e-3)`). Auf ebenen Dachflächen ist
    `fwidth(gd)` meist genau 0, und `smoothstep` mit zwei gleichen Grenzen ist undefiniert. Je nach Grafikchip kam
    dort 0 heraus, dann lag die Linie in zufälligen Bildpunkten über dem ganzen Dach: körniges Flimmern, sobald
    sich die Kamera bewegte.
  - Die Reihen folgen der Hauptachse der Dachfläche, auch auf den fast flachen Teilen an der Traufe.
  - Wird ein Ziegel kleiner als etwa zwei Bildpunkte, läuft das Muster aus. So flimmert es in der Ferne nicht.
  - Die drei Ziegelleisten aus Geometrie je Satteldachseite sind weg, weil das Muster sie ersetzt.
- **Putz und Stein (G7.2):**
  - Gilt für Wände, Sockel, Schornsteine, Anbauten, Stadtmauern und Torhäuser.
  - Die Flächen haben Flecken in zwei Größen und unten einen Schmutzsaum mit unruhiger Kante, nur an senkrechten
    Flächen.
  - Der alte Schmutzstreifen aus Geometrie an Lehmwänden ist weg.
- **Statuen und Brunnen (G7.3):**
  - Sie sind aus verwittertem Stein statt weiß: gedecktere Farben (Kazehana, Sahra, Sonnenhof und andere), leicht
    entsättigt.
  - Dazu kommen kräftige Flecken, senkrechte Regenspuren an den Seiten sowie Moos und Schmutz auf den Oberseiten.
  - Eis, Kristall und Mondstein bleiben glatt (`glatt` in `STADT_LOOK`).
- **Durchsicht (G8.2, G8.4):**
  - Ein 4 × 4-Bayer-Raster ersetzt das 2 × 2-Schachbrett. Um die Figur ist alles frei, nach außen fallen immer
    weniger Bildpunkte weg.
  - Der Umriss der Welt wird jetzt mit ausgeblendet. Vorher blieb im Raster die schwarze Umrisshülle stehen; daher
    kam der dunkle Balken über der Figur unter Toren und Dächern.
- **Leuchtende Ellipsen (G8.3):**
  - Weg sind: die Leuchtscheibe unter Seelensteinen, der Leuchtring unter starken Monstern, die Runen und der
    Doppelring unter Endbossen und der pulsierende Schein unter Bossen.
  - Es bleiben Zielring und Markierung eigener Begleiter, weil sie Spielinformation sind.
- **Figuren (G9.1, G9.3):**
  - Glanzpunkte gibt es erst ab Metallstärke: unter 0,4 keine, ab 0,85 volle. Haare, Haut, Stoff und Leder sind
    matt; Metall, Edelsteine und Augen glänzen.
  - Das helle Band im Haar ist nur noch eine hellere Strähne ohne Glanzpunkt.
  - Das Randlicht ist schwächer: 0,3 statt 0,42.
- **Symbole (G9.2):**
  - Die Plaketten über den NPCs sind flach wie eine bemalte Holz- oder Emailplakette: kein Kugelverlauf, kein
    Glanzfleck, ein matter Bronzerand mit eingetiefter Innenlinie.
  - Das gilt in 2D und 3D.
- **Nicht umgesetzt:**
  - Maserung im Fachwerk: Sie ist aus der Spielkamera kleiner als ein Bildpunkt.
  - Dächer nahe der Kamera abdunkeln (G7.4): Mit Ziegelmuster steht keine einfarbige Fläche mehr am Bildrand.

**Gemessen.**
- Bildzeit auf Mittel an fünf Orten (Summe der Mediane): 16.13 1.666 ms; 16.14 1.668 ms und 1.656 ms in zwei
  Läufen. Das ist kein messbarer Unterschied.
- Kazehana hat die meisten Gebäude: 406 ms → 408 bzw. 416 ms (+0,5 bis +2,5 %).
- Zeichenaufrufe in Kazehana: 126 → 141–144, weil jeder Block ein Gebäude-Mesh mit Umriss dazubekommt.
- Bauzeit je Block (Dinge): Kazehana 5,6 → 5,1 ms, Sonnenwiesen 4,0 → 3,9 ms.
- Shader auf Niedrig, Mittel und Plus fehlerfrei übersetzt.
- Smoke-Tests 3D (normal, Schulter) und 2D: je 17 von 17 Gegnern besiegt, keine Seitenfehler.

**Noch offen.**
- 16.36: 2D (G10), Moor- und Dungeon-Dunst (G11).
