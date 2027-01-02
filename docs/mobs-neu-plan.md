# Plan: alle Monster neu (Körper, Augen, Gang)

Seit 16.24 haben die Hundeartigen ein Skelett mit Gelenken, echte Augen und einen Gang mit festen Pfoten
(`js/drei-wolf.js`, Auftrag in `docs/wolf-neu-prompt.md`), seit 16.25 auch die Katzen (`js/drei-katze.js`), seit
16.26 die Bären (`js/drei-baer.js`), seit 16.27 die Keiler (`js/drei-keiler.js`), seit 16.28 Hirsche und Steinbock
(`js/drei-hirsch.js`), seit 16.40 Spinnen und Skorpione (`js/drei-spinne.js`), seit 16.41 Schlangen und Nagas (`js/drei-schlange.js`), seit 16.42 die Geister (`js/drei-geist.js`), seit 16.43 Augen mit Lid für die Bosse (`bsEyeBones3` in `js/bosse3d.js`). Dieser
Plan überträgt das auf alle übrigen Monster, eine Bauart nach der anderen. Jede Bauart wird eine eigene Version:
Befund, Auftrag, Skizze, Bau, Prüfen, Vorher/Nachher, Veröffentlichen.

## 1. Bestandsaufnahme (16.24)

318 Monster, gezählt nach Bauweise (`buildMonster3`) und Bewegung (`animateCreature` in `js/drei-figuren.js`):

| Bauart | Anzahl | Bewegung heute | Befund |
|---|---:|---|---|
| Hundeartige (`wolf3`) | 28 | Zwei-Knochen-IK, Schritt/Trab/Galopp | seit 16.24 fertig |
| Katzen (`katze3`) | 13 | bis 16.24 jedes Bein ein steifer Stab, ±0,6 rad Pendel | seit 16.25 fertig: Skelett des Wolfs, eigenes Gangprofil (Schleichen, Rotationsgalopp, Sprung); die Greifen (Katzen mit Flügeln) seit 16.44 fertig: Löwenkörper mit Adlerflügeln aus Blender (`greiffluegel`, je Feder ein Knochen), angelegt an der Flanke, beim Sprung weit ausgebreitet (`js/drei-greif.js`) |
| Bären (`baer3`) | 5 | bis 16.25 wie Katzen, der Pendelgang passte nicht zum schweren Sohlengänger | seit 16.26 fertig: zwei Körper (Braunbär mit Buckel, Eisbär mit langem Hals und Kopf), Sohlengang, schneller Schritt statt Trab, schwerer Galopp, Aufrichten als Angriff; die Bärenbosse (Ursus, Brakkur, Bjarki) kommen mit den Bossen |
| Keiler (`keiler3`) | 4 | bis 16.26 wie Katzen, Körper aus einem Guss (16.19), Beine ohne Gelenke | seit 16.27 fertig: Keilform mit Borstenkamm, Rüsselscheibe und Hauern, zwei Hufe mit Afterklauen, Trab als Jagdgang, Wühlen im Stand, Sturm mit Hauerschlag als Angriff |
| Hirsche (`hirsch3`) | 3 | bis 16.27 altes Gerüst aus zwölf Knochen, Körper aus einem Guss (16.20), Beine ohne Gelenke | seit 16.28 fertig: Rothirsch mit Geweih (Augsprosse, Eissprosse, Mittelsprosse, Krone) und hellem Spiegel, Steinbock gedrungen mit Knotenhörnern und Kinnbart, nickender Schritt, hoher Trab, Galopp, Äsen im Stand, Geweihstoß bzw. Aufsteigen mit Hornschlag als Angriff |
| Mammuts (`mammut3`) | 2 | bis 16.28 wie Katzen, Körper aus einem Guss (16.21), Beine ohne Gelenke | seit 16.29 fertig: Säulenbeine mit Fußpolster und Nägeln, Schulterhöcker, Kuppe mit Haarschopf, Zottelrock, Rüssel mit vier Gliedern und Greiffinger, gedrehte Stoßzähne, seitliche Fußfolge auch beim Verfolgen (kein Galopp), Grasrupfen und Wittern im Stand, Trompeten und Stoßzahnschlag als Angriff |
| Drachen (`flugdrache3`) | 11 | bis 16.29 wie Katzen, Flügel ohne Gelenke schwingen gleichmäßig | seit 16.30 fertig: langer Hals im S-Bogen, Schlitzpupillen, Bauchplatten und Kamm, Flügel mit Ober- und Unterarm, drei Fingern und Flughaut, die sich wie ein Fächer anlegt; Schritt, Trab und Galopp mit halb offenen, mitschwingenden Flügeln; Aufbäumen mit ausgebreiteten Flügeln, dann Feueratem bzw. Biss als Angriff; die Drachenbosse kommen mit den Bossen, die Greifen folgen |
| Menschenartige (`humanoid3`, `golem3`) | 86 | bis 16.30 Beine und Arme je ein Stab, ±0,6 bzw. ±0,45 rad, Füße rutschen | seit 16.31 fertig für Menschen, Orks und Skelette (32 Arten und die zwei Rissherren; die übrigen Bosse haben eigene Modelle): Knie, Fuß und Ellbogen, Zwei-Knochen-IK, Füße bleiben im Stand liegen und rollen über Ferse und Ballen ab, Gehen und Laufen mit eigenem Takt, Arme im Gegenschwung, Augen mit Lid und Blinzeln; Orks breiter, gebeugt, mit Hauern und Bernsteinaugen; Skelette aus Knochen (Rippen, Becken, Wirbel, Schädel mit klapperndem Kiefer) und ruckendem Gang; seit 16.33 auch die 16 Brocken (Oger, Yetis, Ghule, Trolle, Minotauren, Riesen) mit Bauch, nackten Füßen mit Zehen bzw. Hufen, schwerem, breitbeinigem Gang und Angriff je Art (Fausthammer, Keule, Klaue, Hörnerstoß); seit 16.34 die 19 Golems: Ellbogen und Knie als glühende Fugen zwischen den Felsbrocken, Augen in dunklen Höhlen, die blinzeln, steifer, stampfender Gang und Steinfaust; seit 16.35 die 16 Dämonen, Harpyien und Gargoyles: Fledermausflügel mit Hand- und Fingerknochen bzw. Federflügel, die sich anlegen, strecken und im Kampf schlagen, Schwanz aus drei Gliedern, Krallen- und Vogelfüße, glühende Augen mit Lid, Reißzähne, Steinmaul, Hakenschnabel, Krallenhieb |
| Geister (`ghost3`) | 23 | bis 16.41 breiter, gepolsterter Rumpf, Stachelrock, Glockenärmel, runde Augen; die ganze Figur wippte | seit 16.42 fertig (`js/drei-geist.js`): schlanker Leib mit Nebelschweif aus vier Gliedern, Saumfetzen an vier Knochen, Kragen, tiefe Kapuze mit Zipfel, schmale Glutaugen mit Blinzeln, Arme mit Ellbogen und Handgelenk, Krallen; Schweben mit nachschwingendem Schweif, Neigung und wehende Fetzen beim Gleiten, Rollen in Kurven, Umschauen im Stand, Ausholen mit weiten Armen und Krallenstoß; im Tod Arme hoch, Kopf zurück, in die Länge gezogen |
| Spinnen (`spider3`) | 11 | bis 16.39 drehten die acht Beine nur vor und zurück, die Füße rutschten | seit 16.40 fertig (`js/drei-spinne.js`): jedes Bein aus Schenkel, Schiene und Fuß mit Knie- und Fußgelenk, Zwei-Knochen-IK, Gang in zwei Vierergruppen mit festen Füßen und Schwungbogen, Taster und Kieferklauen, Tasten mit den Vorderbeinen im Stand, Aufrichten mit erhobenen Vorderbeinen vor dem Biss; im Tod auf dem Rücken mit eingezogenen Beinen; die Spinnenbosse kommen mit den Bossen |
| Skorpione, Krabben (`scorpion3`) | 7 | bis 16.39 wie Spinnen, Schwanz und Scheren steif | seit 16.40 fertig: Beine wie die Spinnen, flacher und weiter gespreizt; Schwanz aus sechs Gliedern, Scheren aus Oberarm, Hand und beweglichem Finger; Schnappen im Stand, Ausholen und Stachelstoß im Bogen über den Kopf; im Tod liegen Beine und Schwanz flach am Boden |
| Schlangen, Nagas (`serpent3`) | 16 | bis 16.40 Sinuswelle quer, der ganze Leib schwenkte um den Kopf | seit 16.41 fertig (`js/drei-schlange.js`): Welle läuft beim Kriechen mit dem Tempo nach hinten, der Leib bleibt in der Spur und legt sich in Kurven in den Bogen; Hals und Kopf (Naga: Oberkörper und Kopf) an eigenen Knochen und ruhig; Unterkiefer und Zunge, Züngeln und Umschauen im Stand, Ausholen ins S und Biss mit offenem Maul; Naga wiegt den Oberkörper und stößt mit dem Dreizack zu; im Tod liegt der Kopf flach, Zunge heraus |
| Bosse (eigene Modelle, `bossAnim3`) | 111 | eigener Bossgang seit 15.95, seit 15.96 per IK mit festen Füßen (Zweibeiner, Vierbeiner, Spinnen), Augen ohne Lid | seit 16.43: jedes Auge an einem eigenen Knochen, Blinzeln, Kneifen beim Ausholen und bei Treffern, aufgerissen beim Brüllen, im Tod zu (87 Bosse; Spinnen, Liche, Schädel und Visiere ohne Lid); die fünf Rissherren mit dem Bossmodell ihrer Vorlage statt des Familienmodells |
| Sonstige (Seelenkristall, Aelvyr) | 2 | eigene | bleiben |

Seit 16.80 bekommen die Menschenartigen Körper und Bewegung der Bosse: `docs/mobs-koerper.md`.

## 2. Reihenfolge

1. **Katzen** (16.25 fertig) – am nächsten am Wolf: gleiche Knochen, anderer Körper (runder Kopf, kurze Schnauze,
   lange Rute, Schlitzpupillen), Schleichen und Ansprung.
2. **Bären** (16.26 fertig), **Keiler** (16.27 fertig), **Hirsche** (16.28 fertig), **Mammuts** (16.29 fertig) – Vierbeiner-System mit eigenen Fußfolgen und
   Gewichten.
3. **Drachen** (16.30 fertig, die Greifen 16.44) – Vierbeiner mit Flügeln (Flügel mit Ober-, Unterarm und Fingern), dazu die Greifen.
4. **Menschenartige** (16.31 Menschen, Orks und Skelette fertig, 16.33 die Brocken, 16.34 die Golems, 16.35 Dämonen, Harpyien und Gargoyles) – Knie, Fuß und Ellbogen, Zwei-Knochen-IK für Beine, Gegenschwung der Arme, Augen.
5. **Spinnen und Skorpione** (16.40 fertig) – Beine mit drei Gliedern, Schrittfolge in zwei Vierergruppen.
6. **Schlangen und Nagas** (16.41 fertig) – Welle, die nach hinten läuft, ruhiger Kopf.
7. **Geister** (16.42 fertig) – Augen, Form, Schweben.
8. **Bosse** (16.43: Augen mit Lid; Gang per IK mit festen Füßen schon seit 15.96) – übernehmen, was ihre Familie bekommen hat.

## 3. Gemeinsame Bausteine

- **Blender** (`tools/blender/`): Gerüst aus Gelenkpunkten, Hülle als Abstandsfeld (`Feld`), Gewichte je Knochen,
  Skelett und Ankerpunkte als Zusatzdaten (`x`), dazu eigene Augen- und Kieferstücke. Was Wolf und Katze teilen,
  steht seit 16.25 in `tools/blender/tier.py`, damit jede weitere Art nur ihre Form beschreibt.
- **Spiel** (`js/drei-wolf.js` und Nachfolger): Skelett aus den Zusatzdaten, Zwei-Knochen-IK mit festen Pfoten,
  Fußfolge, Schrittlänge und Haltung je Art als Profil (`WOLF3_PR`, `KATZE3_PR`, `BAER3_PR`, `KEILER3_PR`, `HIRSCH3_PR`, `STEINBOCK3_PR`), Augen mit Lid
  (blinzeln), Verhalten im Stand.
- **Vorbilder**: echte Tiere (Gangstudien, Anatomie), nie andere Spiele.

## 4. Abnahme je Version

- Alle Arten der Bauart im Spiel gerendert (Seite, Kopf), keine Seitenfehler.
- Gangfilm Vorher/Nachher mit Zeitlupe, Skizze mit Skelett und Fußfolge.
- Drei Spieltests (3D normal, Schulterkamera, 2D): 17 von 17 Gegnern, keine Fehler.
