# Körper, Köpfe und Kleidung der Bosse (seit 16.78)

Wunsch des Besitzers: Die Bosse sollen nicht „so quadratisch“ sein, sondern natürlicher und schöner – Körper, Flügel,
Gesichter. Vorher bestanden sie aus Kugeln, Zylindern und Kästen, die ineinander steckten. Mechanik, Größe, Angriffe und
Farben sind gleich geblieben.

## Aufbau

`js/bosse3d-koerper.js` (nach `js/bosse3d.js` geladen) baut aus den Netzen in `js/blender-modelle.js` einen Leib aus einem
Stück und zieht ihm Kleidung an. Vorsilbe `bko` (die Vorsilbe `bsk` gehört den Angriffen).

- **Leib (`bkoLeib3`)**: ein Hüne mit echten Muskeln (`huene`, `huene_arm`, Hände, Füße; je nah und fern). Die Netze
  werden an das Skelett des Bosses angepasst: Gelenke `J`/`P` wie bisher, Umfang über `rows` (Höhe, Mitte, Breite, vorn,
  hinten), `arm` und `leg`. `muskel` (0–1) blendet die Muskelzeichnung, `glatt` macht den Leib weich (Hemden, Kutten).
- **Farbe**: `ao`, `falte` und `grat` aus Blender werden in die Eckfarben gerechnet. Im flachen Spiellicht sieht man
  Muskeln nur so. `C.risse` malt leuchtende Risse in die Haut (Glutdämonen, Lavariesen, Runenriesen).
- **Haut** (`js/drei-haut.js`): Arten `haut`, `glutrisse`, dazu `fell`, `fels`, `leder` … Alles über Uniforms, es entsteht
  kein weiteres Grafikprogramm.
- **Köpfe (`bkoKopf3`)**: ein Gesicht aus einem Stück mit beweglichem Kiefer. Fünf Netze (`kopf_riese`, `kopf_schaedel`,
  `kopf_affe`, `kopf_stier`, `kopf_frau`), daraus zwölf Arten über Regler (`BKO_GESICHT`): Riese, Troll, Ork, Golem,
  Schlund, Mann, Schädel, Yeti, Stier, Dämon, Dämonin, Wasserspeier. `ort(x, y, z)` gibt Punkte auf der Haut für Bart,
  Brauen, Hauer, Augen.
- **Haar (`bkoStraehnen3`)**: einzelne gebogene Strähnen für Bart, Mähne, Fell, Tang und Flammen.
- **Stoff**: `bkoRock3` und was darauf aufbaut (Schurz, Bahnen, Schürze), `bkoUmhang3` legt Falten in jeden Umhang.
- **Rüstung**: `bkoPanzer3` (folgt dem Leib), `bkoSchulter3`, `bkoStulpe3`, `bkoStiefel3`, `bkoHelm3` (geschlossener Helm,
  `ritter` oder `topf`), `bkoTaschen3` (Platten an der Hüfte), `bkoZug3` (Riemen, Ketten, Hörner, Kanten).
- **Flügel (`bsWing3`, `js/bosse3d-modelle.js`)**: Arm mit Muskeln und Daumenkralle, vier gebogene Finger, dazwischen Haut
  mit eingebuchtetem Saum, Falten und Adern, durch die das Licht scheint.
- **Schultern (`bsHalb3`)**: ein halber Drehknochen je Seite, damit gehobene Arme nicht einknicken.

## Stand

Umgebaut: Orks und Krieger, alle Riesen und Felsbosse, Dämonen mit Flügeln und Abaddor, Ritter, Räuber, Yetis, Stier,
Knochenkoloss, Gildenboss, Kantor (nur der Kopf), Liche (nur der Schädel). Noch mit altem Leib: Gewänder und Liche,
Zauberinnen, Harpyien, Nagas, Vierbeiner.

## Behobene Fehler

- Umhänge drückten sich im Gehen in die Beine, statt nach hinten zu wehen (Vorzeichen), und standen bei gefallenen
  Bossen ab. Jetzt fliegt der Umhang im Sturz hoch und legt sich dann über den Körper.
- Leuchtende Kristalle wurden bei toten Bossen schwarz (Untergrenze 0,3).
- Rückenzacken der Riesen schwebten hinter dem Rücken, die Träger der Schmiedeschürze endeten in der Luft.

## Regeln beim Weiterbauen

- Teile ohne Hautstruktur (Metall, Schmuck) brauchen `haut: 0`.
- Gleicher Schlüssel in `geo3`/`bsSheet3` heißt gleiche Form: Schlüssel immer mit der Kennung des Bosses beginnen.
- Gürtel und Bänder nie frei Hand setzen: Punkte auf dem Leib liefern `bsTorsoAt3`, `bkoStoffRing3`, `bkoRuecken3`.
- Figuren sind an Hüfte und Brust immer bedeckt.
- Dreiecke je Boss: nah 17.000–37.000, fern 7.000–15.000 (am Handy trägt ein Boss in normaler Entfernung das ferne Netz).
  Bewegung je Bild 0,02–0,04 ms, Aufbau in Häppchen von etwa 3 ms.
