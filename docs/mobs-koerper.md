# Körper und Bewegung der gewöhnlichen Monster (seit 16.80)

Wunsch des Besitzers: Alle Monster sollen natürlicher aussehen und sich weicher bewegen, nicht nur die Bosse. Bis 16.79
bestanden die gewöhnlichen Menschenartigen aus Kugeln, Röhren und Kästen und schlugen mit fertigen Posen zu.

## Aufbau

`js/mobs3d.js` (Vorsilbe `gmo`, Pläne in `GMO3`) beschreibt jede Art als Plan: Gestalt, Kopf, Haut, Farben, Zubehör. Gebaut
wird mit dem Baukasten der Bosse (`docs/boss-koerper.md`), bewegt mit deren Bewegung (`docs/boss-animationen.md`).

- **Gestalten (`GMO_F3`)**: Gelenke und Umfang je Körperbau – Oger, Yeti, Ghul, Troll, Stier, Riese, Fels, Standbild.
- **Köpfe (`GMO_KOPF3`)**: aus den Kopfnetzen der Bosse mit eigenen Reglern (`GMO_REGLER3`), Hörnern, Hauern, Haar.
- **Zubehör**: Keule, Gurt, Kette (`gmoKette3`), Fell und Moos als spitze Strähnen ohne Umriss (`gmoLocken3`), Felsgürtel der
  Golems (`gmoHueftplatten3`), Kristalle, Rippen, Goldschmuck.
- **Weitere Dateien (seit 16.81)**: `js/mobs3d-horden.js` (Orks, Dämonen, Gargoyles, Glutwicht: Waffen, Fell aus vielen schmalen
  Zacken `gmoPelz3`, Flammen `gmoFlammen3`, Hörner, Flügel) und `js/mobs3d-skelette.js` (Knochengerüst `gmoKnochen3`, Kleidung und
  Panzer über den Rippen). Beide tragen nur Gestalten, Köpfe und Pläne in die Tabellen von `js/mobs3d.js` ein.
- **Bewegung (`GMO_DEF3`)**: Angriffe, Gangart und Ruhepose je Bewegungsart. Der Plan trägt sie als `def3`, daran erkennen
  `bossAnim3` und `animateCreature` ein gewöhnliches Monster mit neuem Körper.
- **`gmoAnim3`**: setzt den Schwung zurück, wenn eine Figur aus dem Vorrat ein neues Monster bekommt, hält die Pose im
  Klingenbogen, wirft hoch. Auch Verbündete, beschworene Geister und Mini-Haustiere laufen darüber.
- **`gmoCorpse3`**: aufbäumen, umfallen, kurz liegen, im Boden versinken.
- **Auflage der Gefallenen (seit 16.81, `bsAuflage3` in `js/bosse3d.js`)**: `gmoAuflage3` gibt jeder Gestalt ihren Umfang mit. Beim Fallen
  senkt sich der Leib, bis er aufliegt, Kopf, Arme und Beine legen sich auf den Boden (`bsAuflegen3`), Waffen und Schilde liegen flach
  (`bsWaffeLiegt3`, `bsSchildLiegt3`). Vorher schwebten die Leiber, und die Hände steckten im Boden.

## Unterschiede zu den Bossen

- Kein Brüllen mit Effekten: nur manche brüllen kurz, wenn sie dich sehen (`def.bruell`), und nicht alle zugleich.
- Schneller Tod (`GMO_TOD3`), danach versinkt der Körper.
- `durch: true`: durchscheinend vor der eigenen Figur wie die Bosse. Damit benutzen sie dieselben, schon übersetzten
  Grafikprogramme, und der erste Anblick ruckelt nicht.
- Die Rissmonster (`js/risslauf.js`) finden den Plan ihrer Vorlage über `vorlage`.
- Die Zuschauer im Turm (`js/tribuene-bild.js`) behalten ihre alten Körper: Haltungen und Umrisse sind darauf abgestimmt
  (`GMO_SCHALTER3.aus`).

## Regeln beim Bauen

- Nah und fern gleich viele Knochen, dieselben Netzarten und gleich viele Augen, sonst gibt es kein fernes Netz.
- Fell, Zacken und Zähne ohne Umriss (`mat: 'face'`), sonst wirken sie wie Eiszapfen mit schwarzem Rand.
- Zwischenspeicher-Namen enthalten die `id`, sonst bekommt eine Kopie (Blutoger) die Farben der Vorlage.
- `kuppe` (Körper) hält die Schulterkuppe unter dem Hals, `bauch` macht den Bauch rund, `zu` schließt Hörner und Keulen.

## Stand

- 16.80: Oger, Yetis, Ghule, Trolle, Minotauren, Riesen und alle Golems (27 Arten, dazu sechs Rissmonster).
- 16.81: Orks (8), Dämonen, Gargoyles und Glutwicht (10), Skelette (7), dazu ihre Rissmonster.
- Offen: Harpyien, Nagas, Schlangen, Spinnen, Skorpione, Geister, kleine Drachen.
