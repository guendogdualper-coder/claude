# Boni in Version 15.88: Leben in glatten Stufen, kein Mana mehr

Wunsch: Leben-Boni sollen „coole“ Werte haben wie 250, 500 und 1000 statt krummer Zahlen wie 315. Mana als Bonus braucht
keiner mehr.

## Leben (`hp`)

Drei Stufen je Gegenstandsstufe: ein Viertel, die Hälfte und der volle Wert (`HP_STEPS_TIER`, `js/daten/gegenstaende.js`).

| Gegenstandsstufe | 1 | 5 | 10 | 15 | 22 | 30 | 45 | 60 | 70 | 80 |
|---|---|---|---|---|---|---|---|---|---|---|
| Stufen | 15/30/60 | 25/50/100 | 40/80/160 | 60/125/250 | 100/200/400 | 125/250/500 | 150/300/600 | 200/400/800 | 250/500/1000 | 250/500/1000 |
| Höchstwert bis 15.87 | 60 | 100 | 160 | 250 | 350 | 500 | 650 | 800 | 900 | 1000 |

**Häufigkeit:** Die Gewichte sind die der alten vier Stufen (`LIFE_STEP_WEIGHTS`, `js/ausruestung.js`). Die beiden
unteren zählen zusammen für die untere Stufe. Je höher die Gegenstandsstufe, desto öfter kommen die großen Werte.

**Vorhandene Teile** rücken beim Laden auf die neue Treppe (`snapLife` über `fixLifeBonus`, auch für Lager, Handel, Post
und Auktionshaus):

| alter Wert | neue Stufe |
|---|---|
| 20 % | unten |
| 35 % | Mitte |
| 50 % | Mitte |
| 100 % | oben |

Beispiele: Stufe 70 macht aus 180 / 315 / 450 / 900 jetzt 250 / 500 / 500 / 1000. Stufe 80 macht aus 200 / 350 / 500 /
1000 jetzt 250 / 500 / 500 / 1000. Andere Werte rücken nach ihrem Anteil am Höchstwert: bis ¼ nach unten, bis ½ in die
Mitte, darüber nach oben.

## Mana (`mp`)

- **Kein Bonus mehr:** Der Bonus wird nicht mehr gewürfelt (`noManaFor` gilt für alle Klassen, `slots: []`), auch nicht
  als Schwerpunkt der Prismen-Teile. Dort steht jetzt Leben.
- **Vorhandene Mana-Boni** werden zu Leben (`manaZuLeben`): doppelter Wert wie seit 14.15 bei Krieger und Ninja, zu einem
  vorhandenen Leben-Bonus addiert, danach auf die Stufe gerückt. Auf Waffen, wo es kein Leben gibt, wird daraus ein
  anderer passender Bonus.
- **Gerichte:** Fischsuppe gibt jetzt Leben +2 % und Lebensregeneration +0,3 %, Frostminzfilet Verteidigung +4 % und
  Erfahrung +3 %, Meeresplatte Erfahrung +4 % und Leben +3 %.
- **Unverändert:** Mana als Kraftquelle der Fertigkeiten und der Grund-Mana-Wert von Helm, Umhang und
  Zaubererwaffen bleiben.

## Test

| Prüfung | Ergebnis |
|---|---|
| neue Würfe, je Stufe 70 und 80 | nur 250/500/1000 |
| neue Würfe, Stufe 60 | nur 200/400/800 |
| Mana-Boni in 7.500 Würfen, alle Klassen | 0 |
| Helm Stufe 70 mit 315 | 500 |
| Helm Stufe 70 mit 315 + Mana 40 | 500 |
| Umhang Stufe 80 mit Mana 120 | Leben 250 |
| Waffe mit Mana | ein anderer Bonus |
| Seitenfehler | keine |
