# Eigenes Zuhause (seit 16.45)

Endgame-Idee 7 von 7 aus `docs/endgame-langzeit.md` (Abschnitt 16): „Haus mit Garten, Trophäen, Rüstungsständer,
Angelteich, Besuch von Freunden“. Weil die Idee groß ist, kommt sie in Teilen, jeder einzeln getestet und
veröffentlicht. Teil 5 baut das Zuhause weiter aus: selbst einrichten, Wohnstufe mit „Ausgeruht“ und Gartenstufe.
Teil 6 bringt den Bauen-Modus (Stücke frei stellen), mehr Beete, neue Saaten und klar erkennbare Pflanzen.
Teil 7 bringt Mauern und Tore und Überfälle in Wellen, die mit jeder Welle stärker werden.
Teil 8 bringt Wachtürme, stärkere Mauern und Schaden, der bis zur Reparatur bleibt. Teil 9 macht daraus ein kleines
Verteidigungsspiel mit Frost- und Feuertürmen und Mauern bis Metall, dazu einen Garten, den man gießen muss.
Teil 10 macht Türme und Mauern höher und schöner, gibt Türmen eigene Fähigkeiten, bringt Samen und neue Pflanzen.
Teil 11 fängt noch einmal von vorn an: Aus dem fertigen Tal wird ein eigenes, größeres Stück Land im Wald, das am Anfang
leer ist. Alles darauf baut man selbst, mehr Land gibt es für Gold. **Was in Teil 1, 2, 5 und 6 über das fertige Tal,
feste Plätze und den alten Bauen-Modus steht, gilt seit 16.57 nicht mehr** – maßgeblich ist Teil 11.
Teil 12 lässt Mauern bis an den Rand des Landes zu und macht die Tore so groß, dass man die Figur hindurchgehen sieht.
Teil 13 macht aus dem Haus eine Mainbase mit zehn Stufen (seit Teil 18 sind es 20), die als kleine Hütte anfängt. Alles lässt sich antippen und
verbessern, der Ausbau braucht Zeit und nur Gold; dazu kommen Goldmine und Wasserblock. **Was in Teil 7 bis 11 über
Hausgröße nach Feldern, Freischalten nach Wohnstufe oder abgewehrten Überfällen und sofort fertige Ausbauten steht, gilt seit 16.59 nicht mehr.**
Teil 14 gibt der Mainbase mit jeder Stufe einen besseren Baustoff (von Holz und Stroh bis Seelenstein), lässt Wände und Dach
in 15 Farben streichen und stellt richtige Figuren auf die Türme.
Teil 15 räumt den Bildschirm am Handy auf, macht aus dem Baumenü einen Laden mit Abteilungen (Goldmine und Beete stehen unter
„Ressourcen“) und baut die Goldmine neu. **Die Gruppennamen im Baumenü aus Teil 11 bis 14 gelten seit 16.61 nicht mehr.**
Teil 16 baut die Grafik daheim neu: eigene Figuren auf den Türmen, Mauern aus einzelnen Steinen, Dachziegel, Wiese, Garten und Kochstelle.
Teil 17 stellt kleine Bauleute an jede Baustelle, Teil 18 macht die Mainbase kleiner und gibt ihr 20 Stufen.
Teil 19 lässt die Wellen auf Knopfdruck kommen, größer statt stärker und ohne Ruckeln. **Was in Teil 7 bis 14 über die Überfall-Leiste,
feste Uhrzeiten, Größe, Stärke und Lohn der Wellen steht, gilt seit 16.65 nicht mehr.**
Teil 20 lässt Pflanzen nur noch mit Wasser wachsen, macht fast alles drehbar und setzt neue Preise. **Alle Preise und Rückzahlungen in Teil 5 bis 18
gelten seit 16.66 nicht mehr**, auch nicht, dass Beete ohne Wasser langsam weiterwachsen.
Teil 21 bringt vier besondere Türme ab Mainbase Stufe 8: Gewitter-, Golem-, Drachen- und Seelenturm.
Teil 22 bringt den Bauernhof (Eier, Honig, Milch) und die Saftpresse: neun Säfte, die eine Stunde wirken.
Teil 23 macht das Verbessern sichtbar: Jede Stufe ist ein Stein, der golden aufspringt.
Teil 24 macht den Ausbau deutlich teurer, gibt Türmen zwanzig Stufen mit neuem Aussehen alle fünf Stufen und zeigt trockene Beete mit einem Wassertropfen. **Die Preise für
Mainbase, Goldmine, Türme, Fähigkeiten, Mauern und Bauernhof in Teil 20 bis 22 gelten seit 16.70 nicht mehr**, auch nicht die fünf Turmstufen.
Teil 25 baut den Golemturm als richtigen Turm und übersetzt das ganze Zuhause ins Englische (Regeln und Werkzeuge: `docs/sprachen.md`).
Teil 26 gibt jeder Welle bis zu drei Sterne, dazu Truhen und einen Reiter in der Bestenliste. Teil 27 bringt jeden Tag drei kleine Aufgaben für daheim.

Code: `js/zuhause.js` (eigene Datei, nach `ruf.js` geladen), `js/zuhause-bau.js` (seit 16.50) und `js/zuhause-ueberfall.js` (seit 16.51), seit 16.57 `js/zuhause-grund.js`, `js/zuhause-baukasten.js`, `js/zuhause-bauansicht.js` und `js/zuhause-karte.js`, seit 16.59 `js/zuhause-ausbau.js` und `js/zuhause-werk.js`, seit 16.60 `js/zuhause-baustoff.js` und `js/zuhause-turmwache.js`, seit 16.61 `js/zuhause-handy.js`, `js/zuhause-laden.js` und `js/zuhause-goldmine.js`, seit 16.62 `js/zuhause-besatzung.js` und `js/zuhause-feinwerk.js`, seit 16.65 `js/zuhause-wellen.js` und `js/zuhause-fluessig.js`, seit 16.66 `js/zuhause-drehen.js`, seit 16.67 `js/zuhause-turmneu.js`, `js/zuhause-turmwesen.js`, `js/zuhause-turmzauber.js` und `js/zuhause-turmneu2d.js`, seit 16.68 `js/zuhause-hof.js`, `js/zuhause-hoftiere.js`, `js/zuhause-hofwerk.js`, `js/zuhause-hof2d.js`, `js/zuhause-presse.js` und `js/zuhause-saft.js`, seit 17.07 `js/zuhause-sterne.js` und `js/zuhause-aufgaben.js`, seit 16.54 dazu `js/zuhause-tuerme.js`, `js/zuhause-tuerme2d.js`, `js/zuhause-turmkraft.js`, `js/zuhause-samen.js` und `js/zuhause-pflanzen.js`; das Gewässer „Hausteich“ steht in `js/angeln.js`.

## Teil 1 (16.45): das Tal mit Haus, Garten und Teich

- **Ab Stufe 10** hat jede Figur ein eigenes kleines Tal: eine Wiese zwischen Felsen mit Bäumen, Kirschbäumen und
  Blumen, ein Haus zum Hineingehen, ein Blumengarten, ein Teich mit Sandufer, Brunnen, Holzstoß, Fass, Wäscheleine,
  Blumenkübel, eine Bank am Teich und Laternen am Weg. Ab Stufe 10 kommt einmal je Figur die Meldung
  „Neu · Dein eigenes Zuhause · Charakterfenster → Zuhause“.
- **Das Haus** (8 × 6 Kacheln, Fachwerk mit Giebeldach und Schornstein) ist begehbar wie die Häuser im Dorf: Wer
  hineingeht, sieht Dach und Vorderwand nicht mehr. Drinnen stehen Kamin, Regal, Kräuterbord, Tisch, Bett,
  Teppich, Kiste, Fass und Krug (`HOUSE_ROOMS.heim`).
- **Der Hausteich** ist ein eigenes Gewässer mit fünf Arten, die es nirgends sonst gibt (Fangbuch „Hausteich“):

  | Fisch | Seltenheit | Besonderes |
  |---|---|---|
  | Moderlieschen | Normal | – |
  | Goldschleie | Gewöhnlich | – |
  | Gartenkoi | Selten | – |
  | Laternenkoi | Episch | nachts doppelt so oft |
  | Herzenskoi | Legendär | ab Angelstufe 30 |

  Preise und Schätze richten sich nach der Stufe des Gewässers (30, wie die Oasen und Dschungelflüsse etwa).
- **Hin:** Charakterfenster → Reiter „Zuhause“ → „Nach Hause“. Das geht von überall, nur nicht mitten im Kampf (sechs
  Sekunden nach dem letzten Treffer), in der Turnierarena, in der Prüfungsarena oder im Boss-Ansturm, im Turm, im
  Risslauf, im Duell und während eine Karte lädt. Eine laufende Angel wird eingeholt.
- **Zurück:** durch das Tor im Süden (kurz darin stehen bleiben), mit „Verlassen“ in der Anzeige oben links oder mit
  „Zurück nach draußen“ im Reiter – genau an die Stelle, an der man losging. Ist die Stelle nicht mehr frei, geht es in
  die Stadt der eigenen Seite. Wer im Tal ausloggt, steht beim nächsten Mal wieder dort.
- **Reiter „Zuhause“:** kurze Beschreibung, wie viele der fünf Teichfische schon gefangen sind, wie oft man heimgekehrt
  ist, und der Knopf. Unter Stufe 10 fehlt der Reiter.
- **Ratgeber** (Karten & Reisen: „Habe ich ein eigenes Zuhause?“) und ein Tipp im Ladebild ab Stufe 10.

## Teil 2 (16.46): Trophäen und Rüstungsständer

- **Trophäenhof:** Südwestlich des Hauses liegt ein Platz aus Steinplatten mit neun Sockeln im Bogen, einer für jeden
  Endboss der eigenen Seite (dieselben neun wie im Endboss-Auftrag, nach Stufe). Nach dem Sieg über einen Endboss steht
  seine Statue aus Bronze auf ihrem Sockel, dazu die Meldung „Neue Trophäe · … steht jetzt als Bronzestatue in deinem
  Zuhause.“ Jeder Sieg zählt, auch ohne angenommenen Auftrag; was der Endboss-Auftrag schon gezählt hat, steht sofort
  da. Leere Sockel warten auf ihren Boss.
- **Die Statuen** sind die echten Boss-Modelle: in 3D im Ruhestand aus Bronze (dunkle Teile dunkle Bronze, helle Teile
  blanke Bronze, ohne Leuchten und Funken), in 2D das Bild des Bosses, verkleinert und bronzen getönt. Alle schauen zur
  Mitte des Platzes.
- **Anzeige oben links:** Wer an einem Sockel steht, liest „Trophäe: Name“ oder „Leerer Sockel – wartet auf Name“, an
  der Puppe „Rüstungsständer – Aussehen im Reiter „Zuhause““.
- **Rüstungsständer:** Im Haus steht neben dem Bett eine Kleiderpuppe aus hellem Holz, ohne Gesicht und Haare, auf
  einem runden Holzfuß. Im Reiter „Zuhause“ zieht „Aktuelles Aussehen anziehen“ ihr an, was die Figur gerade trägt
  (Waffe, Helm, Rüstung, Schultern, Umhang, Gürtel, Schuhe), übertragenes Aussehen aus der Garderobe samt Farben, Sets
  und Prägungen inklusive. Sie behält es, auch wenn die Figur später anderes trägt; „Puppe leeren“ zieht sie wieder
  aus. Die Puppe steht still, hat kein Namensschild und keinen Lebensbalken.
- **Reiter „Zuhause“:** zwei neue Karten, „Trophäen“ (n / 9 und die neun Endbosse mit ✔) und „Rüstungsständer“
  (seit wann die Puppe das Aussehen trägt, die beiden Knöpfe). Dazu ein Ladebild-Tipp ab Stufe 40 und die Antwort im
  Ratgeber.
- Statuen und Puppe sieht nur, wer im eigenen Tal ist; Besuch kommt mit Teil 4.

## Teil 3 (16.47): Gemüsegarten

- **Sechs Hochbeete:** Westlich des Weges ist aus der Mitte des Blumengartens ein Gemüsegarten geworden: sechs
  Hochbeete aus Holz (zwei Spalten, drei Reihen, je drei Kacheln breit) auf Erdwegen, ringsum bleibt ein Rand aus Blumen.
  Die Gasse vom Weg führt bis an den Garten, gleich daneben steht eine **Kochstelle** wie in den Städten.
- **Säen** (seit 16.54 mit Samen statt Gold, siehe Teil 10)**:** Im Reiter „Zuhause“ wählt man das Saatgut und sät es für Gold in ein freies Beet („Möhren säen“) oder in
  alle freien Beete auf einmal. Direkt am Beet geht es auch: Die Anzeige oben links zeigt „Beet 3 ist frei“ mit dem
  Knopf „Möhren säen · 30 Gold“ (gewählt ist zuletzt benutztes Saatgut) und „Saatgut“ (öffnet den Reiter).

  | Saatgut | wächst | Ernte | Preis |
  |---|---|---|---|
  | Kräuter | 30 Min. | 3 Kräuterbund | 60 Gold |
  | Möhren | 1 Std. | 3 Möhren | 30 Gold |
  | Zwiebeln | 1 Std. 30 Min. | 3 Zwiebeln | 30 Gold |
  | Kartoffeln | 2 Std. | 4 Kartoffeln | 40 Gold |
  | Sonnenbeeren | 4 Std. | 4 Sonnenbeeren | 150 Gold |
  | Kürbisse | 6 Std. | 3 Kürbisse | 110 Gold |

- **Wachsen in echter Zeit:** gezählt ab dem Zeitpunkt der Saat, also auch, wenn man nicht spielt. Man sieht vier
  Stufen: Saatreihe mit Erdhügeln, Keimlinge, halb gewachsen, reif (Möhren mit orangem Kopf, Zwiebeln, Kartoffelkraut
  mit weißen Blüten, Büsche mit orangen Beeren, Kürbisse). Wird etwas reif, meldet das Spiel „Dein Garten · Möhren in
  Beet 2 sind reif.“ (mehrere auf einmal: „… 3 Beete sind reif.“), auch unterwegs und nach dem Einloggen.
- **Ernten:** im Reiter (je Beet oder „Alles ernten“) oder am Beet mit „Ernten“. Jedes fünfte Mal im Schnitt gibt es
  eine gute Ernte mit einem Stück mehr. Die Ernte liegt als Zutat im Vorrat (Angeln & Kochen).
- **Vier Gartenrezepte**, die es nur mit Gemüse aus dem Garten gibt: Gemüsesuppe (Kochstufe 12: Möhre, Zwiebel,
  Kräuterbund; Lebensregeneration und Leben), Ofenfisch mit Kartoffeln (32: Fisch, 2 Kartoffeln, Butter; Leben und
  Erfahrung), Kürbiseintopf (50: Kürbis, Zwiebel, Wildfleisch; Leben und Verteidigung), Sonnenbeerenkuchen (70:
  2 Sonnenbeeren, Butter, Fladenbrot; Erfahrung und Lebensregeneration). In der Küche stehen alle Rezepte nach Kochstufe.
- **Kein Goldbrunnen:** Saatgut kostet mehr, als die Ernte beim Händler bringt, und Gartengerichte verkaufen sich unter
  den Kosten ihrer Zutaten. Der Garten ist für die Küche da.
- **Erfolge:** „Erste Ernte“, „Grüner Daumen“ (100 Ernten, Titel) und „Aus eigenem Anbau“ (jedes Gartenrezept einmal).
  „Feinschmecker“ zählt weiter nur die neun Grundrezepte.
- **Reiter „Zuhause“:** neue Karte „Gemüsegarten“ zwischen „Dein Zuhause“ und „Trophäen“: Saatgut mit Zeit und Preis,
  die sechs Beete mit Fortschrittsbalken und Restzeit (läuft im offenen Fenster mit), reife Beete hervorgehoben. Dazu
  die Antwort „Wie baue ich Gemüse an?“ im Ratgeber und ein Ladebild-Tipp.
- Ein Lagerfeuer gibt es im Tal nicht (nur auf den Karten der Welt); „Lagerfeuer entzünden“ zeigt dort „Zu Hause kochst
  du an der Kochstelle neben dem Garten.“

## Teil 4 (16.48): Besuch aus der Gruppe

- **Einladen:** Wer in einer Gruppe ist, findet im Reiter „Zuhause“ die Karte „Besuch“ (gleich unter „Dein Zuhause“):
  wer aus der Gruppe gerade im Kanal ist, und den Knopf „Gruppe einladen“. Wer nicht zu Hause ist, sieht „Nach Hause
  und Gruppe einladen“ und geht dabei selbst hin (mit denselben Regeln wie „Nach Hause“). Höchstens alle 10 Sekunden
  eine Einladung.
- **Annehmen:** Die anderen sehen oben „*Name* lädt dich zu sich nach Hause ein. Mitkommen?“ mit „Annehmen“ und
  „Ablehnen“ (20 Sekunden lang, wie Gruppeneinladungen). Wer annimmt, kommt vor das Tor im Tal des Gastgebers; der
  Rückweg ist wie bei „Nach Hause“ die Stelle, an der man losging. Gäste brauchen keine Mindeststufe; nicht möglich ist
  es wie sonst mitten im Kampf, in Arena, Turm, Risslauf und Duell. Lädt gerade eine Karte, wartet die Annahme kurz.
- **Was Gäste sehen:** die Trophäen, den Rüstungsständer (die Puppe hat den Körper der Figur des Gastgebers und trägt
  dessen Aussehen) und den Gemüsegarten des Gastgebers; die Pflanzen wachsen weiter. Die Anzeige oben links zeigt „Zu
  Besuch bei *Name*“ und an Sockeln, Puppe und Beeten, was dort steht („Beet 2: Möhren – reif in 30 Min.“), aber keine
  Knöpfe zum Säen oder Ernten – das kann nur der Gastgeber. Im Hausteich angeln und an der Kochstelle kochen geht auch
  als Gast.
- **Gastgeber:** sieht oben links „Zu Besuch: *Namen*“ und bekommt beim Ankommen eines Gastes die Meldung „Zuhause ·
  *Name* ist bei dir zu Besuch.“ Sät oder erntet der Gastgeber, sehen die Gäste es gleich darauf.
- **Ende des Besuchs:** durch das Tor im Süden oder mit „Verlassen“, zurück an den eigenen Rückweg. Wer nicht mehr mit
  dem Gastgeber in einer Gruppe ist, geht nach 8 Sekunden von selbst zurück. Nach einem Neuladen mitten im Tal geht der
  Besuch weiter, solange der Gastgeber in der Gruppe im Kanal ist.
- **Erfolge:** „Zu Gast“ (ein Gruppenmitglied zu Hause besuchen) und „Offene Tür“ (Besuch aus der Gruppe empfangen), je
  5 Punkte. Im Reiter stehen die Zähler „Besuch empfangen“ und „selbst zu Gast“. Dazu die Antwort „Kann ich meine
  Gruppe zu mir nach Hause einladen?“ im Ratgeber und ein Ladebild-Tipp.
- **Wellen mit Besuch (seit 16.95):** Gäste sehen Mauern und Türme fallen, die Zahl der Plünderer, die noch kommen, und die
  Meldungen der Welle; in der Zonenzeile steht „bei *Name*“ statt „Dein eigenes Land“. Der Besitzer schickt dafür `zhw`
  (`zuGaesteSagen` → `zuGastMeldung`). Den Countdown sehen nur die Leute daheim, Gäste erst „Überfall!“.

## Teil 5 (16.49): Einrichten, Wohnstufe, Gartenstufe

- **Selbst einrichten:** Im Reiter „Zuhause“ steht ganz oben die Karte „Einrichten“. Im Haus gibt es acht Plätze
  (Teppich, Bett, Tisch, Regal, Rückwand, linke Wand, Ecke vorn links, Ecke vorn rechts), draußen drei (Kübel an der
  Tür, Wiese am Teich, am Gemüsegarten). Auf jedem Platz steht zuerst die bisherige Grundausstattung, dazu gibt es
  Stücke für Gold, manche erst ab einer Wohn- oder Gartenstufe. Der erste Klick auf ein neues Stück fragt „Kaufen für
  … Gold?“, der zweite kauft und stellt es auf. Gekauftes behält man und stellt es jederzeit wieder um, auch zurück
  auf die Grundausstattung – ohne neue Kosten. Im Tal zeigt die Anzeige oben links den Platz, vor dem man steht
  („Bett: Himmelbett“), mit dem Knopf „Einrichten“, der den Reiter genau bei diesem Platz öffnet.

  | Platz | Stücke (♥ Gemütlichkeit, Preis in Gold, nötige Stufe) |
  |---|---|
  | Teppich | Roter Teppich (1) · Blauer Rundteppich (2, 1.200) · Fellteppich (3, 8.000, Wohnstufe 2) · Prachtteppich (5, 150.000, Wohnstufe 4) |
  | Bett | Schlichtes Bett (1) · Bett mit Flickendecke (2, 2.500) · Himmelbett (5, 60.000, Wohnstufe 3) |
  | Tisch | Schlichter Tisch (1) · Gedeckter Tisch (2, 1.800) · Festtafel (4, 40.000, Wohnstufe 3) |
  | Regal | Bücherregal (1) · Alchemieregal (3, 3.000) · Schatzregal (4, 200.000, Wohnstufe 4) |
  | Rückwand | Kräuterbord (1) · Gemälde (2, 1.500) · Wandteppich (2, 2.800) · Wappen (3, 10.000, Wohnstufe 2) |
  | Linke Wand | Fass (1) · Zimmerpflanze (2, 600) · Zitronenbäumchen (3, 7.000, Wohnstufe 2) |
  | Ecke vorn links | Kiste (1) · Truhe (2, 1.600) · Kerzenleuchter (3, 9.000, Wohnstufe 2) |
  | Ecke vorn rechts | Krüge (1) · Blumenvase (2, 500) · Lesesessel (3, 35.000, Wohnstufe 3) |
  | Kübel an der Tür | Blumenkasten (1) · Farn im Baumstumpf (1, 400) · Tännchen im Bottich (2, 900) · Leuchtpilze (2, 6.000, Wohnstufe 2) · Palme im Topf (3, 30.000, Wohnstufe 3) |
  | Wiese am Teich | Wiese (0) · Vogeltränke (2, 2.000) · Sonnenuhr (3, 12.000, Wohnstufe 2) · Zierbrunnen (5, 250.000, Wohnstufe 4) |
  | Am Gemüsegarten | Wiese (0) · Regentonne (1, 800) · Vogelscheuche (2, 4.000, Gartenstufe 2) · Bienenstock (3, 12.000, Gartenstufe 4) |

- **Wohnstufe:** Jedes aufgestellte Stück bringt Gemütlichkeit (♥), dazu +1 für den angezogenen Rüstungsständer und
  +1 je Trophäe. Die Grundausstattung allein gibt 9 ♥, alles zusammen höchstens 51. Steigt die Wohnstufe, kommen ein
  Banner und die Meldung, welche Stücke neu zu haben sind. Freigeschaltet bleibt freigeschaltet (es zählt die höchste
  erreichte Stufe), auch wenn man später wieder schlichter einrichtet.

  | Wohnstufe | ab ♥ | Ausgeruht |
  |---|---|---|
  | 1 Schlicht | 0 | +2 % Erfahrung |
  | 2 Wohnlich | 12 | +3 % Erfahrung · +1 % Leben |
  | 3 Gemütlich | 20 | +4 % Erfahrung · +2 % Leben |
  | 4 Behaglich | 29 | +6 % Erfahrung · +3 % Leben |
  | 5 Prächtig | 38 | +8 % Erfahrung · +4 % Leben |
  | 6 Märchenhaft | 47 | +10 % Erfahrung · +5 % Leben |

- **Ausruhen:** Wer im eigenen Tal am Bett steht, sieht oben links den Knopf „Ausruhen“ (zu Hause auch im Reiter).
  Leben und Mana füllen sich ganz, und man ist eine Stunde Spielzeit lang „Ausgeruht“ (Symbol bei den Stärkungen mit
  Restzeit): mehr Erfahrung und ab Wohnstufe 2 mehr Leben, je nach der Wohnstufe beim Ausruhen. Die Zeit läuft nur,
  während man spielt; erneutes Ausruhen setzt sie wieder auf eine Stunde. Als Gast kann man nicht ausruhen.
- **Gartenstufe:** Jede Ernte gibt Garten-Erfahrung – je länger das Saatgut wächst, desto mehr (Kräuter 4, Möhren 6,
  Zwiebeln 7, Kartoffeln 8, Sonnenbeeren 12, Kürbisse 15). Bestehende Spielstände beginnen mit 6 je bisheriger Ernte.
  Beim Aufstieg kommen ein Banner und die Meldung, was die neue Stufe bringt.

  | Gartenstufe | ab Erfahrung | neu |
  |---|---|---|
  | 1 | 0 | sechs Beete |
  | 2 | 30 | 10 % schneller wachsen · Vogelscheuche |
  | 3 | 80 | Beet 7 |
  | 4 | 150 | Steinrahmen für die Beete · Bienenstock |
  | 5 | 250 | +1 Ernte je Beet |
  | 6 | 380 | 20 % schneller wachsen · Beet 8 |
  | 7 | 540 | öfter eine gute Ernte (35 % statt 20 %) |
  | 8 | 740 | edle Rahmen für die Beete |
  | 9 | 980 | 30 % schneller wachsen |
  | 10 | 1.260 | +2 Ernte je Beet |

  Die Beete 7 und 8 liegen in einer neuen Reihe nördlich der anderen; vorher sind sie leer und zeigen „ab
  Gartenstufe 3“ bzw. „6“. Die Wachstumszeit gilt ab der Saat: Was vor einem Aufstieg gesät wurde, wächst mit der
  alten Zeit fertig. Im Reiter steht bei jedem Saatgut die Zeit mit der aktuellen Stufe, darüber ein Balken bis zur
  nächsten Stufe und was sie bringt.
- **Besuch:** Gäste sehen die Einrichtung des Gastgebers drinnen und draußen, die Beetrahmen seiner Gartenstufe und
  oben links seine Wohn- und Gartenstufe. Einrichten kann nur der Gastgeber.
- **Erfolge:** „Eingerichtet“ (Wohnstufe 3, 10 Punkte), „Traumhaus“ (Wohnstufe 6, 30), „Sammelleidenschaft“ (20 Stücke
  gekauft, 15), „Gut verwurzelt“ (Gartenstufe 5, 10) und „Volle Blüte“ (Gartenstufe 10, 25). Dazu die Antwort „Wie
  richte ich mein Zuhause ein?“ im Ratgeber und zwei Ladebild-Tipps.
- **Kein Goldbrunnen:** Gekauftes lässt sich nicht verkaufen; alles zusammen kostet gut 850.000 Gold.

## Teil 6 (16.50): Bauen, mehr Beete, neue Saaten

- **Bauen:** Im eigenen Tal öffnet „Bauen“ (Anzeige oben links) den Bauen-Modus. Über dem Tal liegt ein Gitter, die
  Kamera geht etwas zurück. Beete, Kübel und Schmuck greift man mit der Maus oder dem Finger und zieht sie auf einen
  freien Platz: Das Feld darunter leuchtet grün (frei) oder rot (belegt), das Stück selbst ist grün oder rot getönt.
  Lässt man auf Rot los, bleibt es, wo es war. „Fertig“ beendet den Modus, ebenso das Verlassen des Tals. Frei sind
  Wiese und Sand im Tal; Haus (mit einem Feld Abstand), Wege, Teich, Platz vor der Tür und die festen Stücke (Laternen,
  Bank, Wäscheleine, Feuerstelle, Brunnen, Holzstapel) bleiben frei. Gäste sehen das Tal so, wie es gebaut ist.
- **Mehr Beete:** Zu den acht Hochbeeten (Beet 7 ab Gartenstufe 3, Beet 8 ab Stufe 6) baut man vier weitere dazu:
  Beet 9 ab Gartenstufe 2 für 2500 Gold, Beet 10 ab Stufe 4 für 8000, Beet 11 ab Stufe 6 für 20.000, Beet 12 ab
  Stufe 8 für 50.000 – in der Gartenkarte oder im Bauen-Modus. Neue Beete stehen zuerst am Rand des Gartens.
- **Neue Saaten:** Erdbeeren (ab Gartenstufe 2), Tomaten (3), Mais (5) und Sonnenblumen (7). Gesperrte Saaten zeigen
  in der Gartenkarte die Stufe. Neue Gartenrezepte: Tomatensuppe, Gemüsespieß, Körnerbrot und Erdbeertorte.
- **Pflanzen erkennen:** Jede Saat hat in 3D und 2D eine eigene Form in allen drei Ständen (Keimling, wachsend, reif):
  Kräuter mit Lavendelrispen, Möhren mit Fiederlaub, Zwiebeln mit Röhrenblättern, Kartoffeln mit weißen Blüten, Beeren
  am Strauch, Kürbisse mit großen Blättern, Erdbeeren mit Dreiblatt und Früchten, Tomaten am Stab, Mais mit Kolben und
  Rispe, Sonnenblumen mit Blütenkopf. Am Beet steckt ein Schild mit der Farbe der Saat.
- **Schmuck draußen:** fünf Plätze („Schmuck 1“ bis „Schmuck 5“, die letzten ab Wohnstufe 2, 3 und 4), je mit
  Regentonne, Laterne, Vogeltränke, Bank, Vogelscheuche, Rosenbogen, Sonnenuhr, Bienenstock und Brunnen (2 × 2 Felder,
  ab Wohnstufe 4). Laterne, Bank und Rosenbogen sind neu, die übrigen Stücke haben mehr Einzelheiten.
- **Ernte:** Die Früchte springen als kleine Bilder aus dem Beet.

## Teil 7 (16.51): Mauern, Tore und Überfälle

- **Mauern ziehen:** Im Bauen-Modus gibt es oben vier Werkzeuge: „Verschieben“ (wie bisher), „Mauer“, „Tor“ und
  „Abreißen“. Mit „Mauer“ wischt man über die Wiese, die Linie zeigt grün, was gebaut wird (rot: belegt). Beim Loslassen
  werden die Stücke gebaut, soweit das Gold reicht. Höchstens 160 Mauerstücke und 6 Tore. Nicht auf Haus, Wege, Teich,
  den Platz vor der Tür und die festen Stücke; die Reihe ganz unten am Talrand bleibt frei.
- **Tore:** „Tor“ auf ein Mauerstück macht daraus ein Tor (400 Gold), noch einmal angetippt wird es wieder eine Mauer
  (200 Gold zurück). Die eigene Figur und Gäste gehen hindurch, Plünderer nicht – sie müssen es einschlagen (Tore halten
  anderthalbmal so viel aus).
- **Abreißen:** über Stücke wischen, sie verschwinden, die Hälfte des Preises kommt zurück.
- **Mauerstufen:** Holzpalisade (40 Gold je Stück), Steinmauer ab Wohnstufe 2 (90 Gold, Ausbau aller Stücke 6000 Gold),
  Festungsmauer ab Wohnstufe 4 (160 Gold, Ausbau 25.000 Gold). Je fester, desto länger halten sie.
- **Überfall-Leiste:** Unter der Anzeige im Tal füllt sich eine Leiste, die Uhrzeit des nächsten Überfalls steht dabei.
  Vor Welle 1 ist sie in 30 Minuten voll, vor Welle 2 in einer Stunde, danach in zwei Stunden (auch offline). Sie beginnt
  beim ersten Heimkommen. Ist sie voll und man ist unterwegs, kommt eine Meldung; die Welle wartet, bis man daheim ist.
- **Die Welle:** Im eigenen Tal kommt die Warnung „Plünderer im Anmarsch!“, zwölf Sekunden später die Welle. Plünderer
  kommen aus mehreren Richtungen (aus der Portal-Nische, später auch von Westen, Osten und Norden), ein Teil gleich,
  der Rest 14 Sekunden später. Sie ziehen zu den bepflanzten Beeten; wer zwei Sekunden an einem Beet steht, zertrampelt
  es. Stehen Mauern im Weg, schlagen sie eine Bresche, Schutt bleibt liegen. Wer ihnen zu nahe kommt, wird angegriffen.
- **Stärker je Welle:** Welle n hat 3 + 2n Plünderer (höchstens 22), auf etwas höherer Stufe und mit mehr Leben und
  Schaden. Erst Banditen und Schützen, ab Welle 3 Orks, ab Welle 6 Berserker und Schamanen, ab Welle 10 Elite-Orks und
  Trollkrieger. Ab Welle 3 sind Elite-Plünderer dabei, jede fünfte Welle bringt einen Anführer.
- **Sieg und Niederlage:** Sind alle besiegt, gibt es Gold und Erfahrung, die nächste Welle wird stärker. Verloren ist der
  Überfall, wenn man fällt, länger als acht Sekunden aus dem Tal ist oder nach vier Minuten noch Plünderer da sind; dann
  kommt dieselbe Welle beim nächsten Mal wieder. Danach stehen alle Mauern wieder, zertrampelte Beete bleiben leer.
- **Zu Gast:** Gruppenmitglieder, die gerade im Tal sind, kämpfen mit. Gäste sehen Mauern und Tore wie gebaut.

## Teil 8 (16.52): Türme, stärkere Mauern, Schaden und Reparatur

- **Wachtürme:** Im Bauen-Modus gibt es das Werkzeug „Turm“. Ein Tipp auf eine freie Kachel baut einen Holzturm
  (1.500 Gold). Ein Tipp auf einen Turm wählt ihn aus; dann steht oben „Verbessern: <nächste Stufe> · Preis“.
  Mit dem Werkzeug „Turm“ zieht man einen Turm auf einen anderen freien Platz (kostet nichts).
  Türme schießen Pfeile über die Mauern auf Plünderer in Reichweite.
- **Turmstufen:**

  | Stufe | Name | Preis | ab Wohnstufe |
  |---|---|---|---|
  | 1 | Holzturm | 1.500 Gold | 1 |
  | 2 | Steinturm | 4.000 Gold | 2 |
  | 3 | Wehrturm | 10.000 Gold | 3 |
  | 4 | Bollwerkturm | 24.000 Gold | 4 |
  | 5 | Zitadellenturm | 50.000 Gold | 5 |

  Mit jeder Stufe hält der Turm mehr aus, trifft härter, schießt schneller und weiter. Ein Ausbau macht ihn auch wieder
  heil. Wie viele Türme man stellen darf, hängt von der Wohnstufe ab: 2, 3, 4, 5, 6 und 8. Die Türme helfen nur –
  eine Welle abwehren muss man selbst.
- **Neue Mauerstufen:** Bollwerk ab Wohnstufe 5 (240 Gold je Stück, Ausbau aller Stücke 60.000 Gold) und
  Zitadellenmauer ab Wohnstufe 6 (330 Gold, Ausbau 120.000 Gold). Der Knopf heißt jetzt „Verbessern: <Name> · Preis“.
- **Größere Wellen:** Welle n bringt 6 + 3n Plünderer (höchstens 44), ab Welle 2 aus zwei, ab Welle 4 aus drei und ab
  Welle 7 aus vier Richtungen. Sie kommen in zwei Gruppen, ab 12 Plünderern in drei, je 15 Sekunden auseinander.
  Höchstens 22 sind zugleich im Tal. Elite-Plünderer gibt es schon ab Welle 2, jede fünfte Welle einen Anführer,
  ab Welle 15 zwei. Die Plünderer greifen jetzt auch das Haus und die Türme an, nicht nur die Beete.
- **Das Haus hat Leben:** Während eines Überfalls steht oben ein Balken „Haus“ von 100 % bis 0 %. Es hält mehr aus, je
  höher die Wohnstufe. Bei 0 % ist das Haus zerstört: Der Überfall ist dann **nicht** verloren, die Welle geht weiter.
  Man sieht den Schaden: Löcher im Dach, vernagelte Fenster, Ruß, Trümmer vor der Tür und Rauch.
- **Schaden bleibt:** Eingeschlagene und beschädigte Mauern, Tore und Türme bleiben nach dem Überfall so. Beschädigt
  sieht man Risse, abgebrochene Mauerkronen, fehlende Zinnen und Löcher im Turmdach; eingeschlagen liegen Schutt oder
  eine Turmruine da. Ein zerstörtes Haus erlaubt kein Ausruhen im Bett, bis es repariert ist.
- **Reparieren:** Unter der Anzeige im Tal steht nach einem Überfall „Schaden: …“ und der Knopf „Reparieren · Preis“
  (auch im Bauen-Modus). Reicht das Gold nicht für alles, wird so viel repariert, wie es geht – zuerst das Haus, dann
  die Türme, dann die am schwersten getroffenen Mauern. Ein eingeschlagenes Mauerstück kostet 30 % seines Preises, ein
  Tor 25 %, ein Turm 350 Gold je Stufe (angeschlagen entsprechend weniger), das Haus je nach
  Spielerstufe (zerstört auf Stufe 10 etwa 400 Gold, auf Stufe 80 etwa 2.800). Wer ein beschädigtes Stück abreißt,
  bekommt weniger zurück.

## Teil 9 (16.53): Frost- und Feuertürme, Mauern bis Metall, Gießen und Wasserspender

- **Drei Turmarten:** Im Werkzeug „Turm“ wählt man oben die Art: **Pfeil** (wie bisher), **Frost** und **Feuer**.
  Frosttürme schießen Eissplitter, machen wenig Schaden, bremsen das Ziel aber deutlich (gebremste Plünderer
  glitzern blau, Eiskristalle kreisen um sie) und suchen sich bevorzugt Plünderer, die noch nicht gebremst sind.
  Feuertürme werfen Feuerkugeln im Bogen: Das Ziel bekommt den vollen Schaden, alle im Umkreis drei Viertel davon.
  Jede Art hat fünf Stufen; verbessert wird wie bisher (Turm antippen, „Verbessern“).

  | Stufe | Frost | Preis | ab Wohnstufe | bremst | Feuer | Preis | ab Wohnstufe | Umkreis |
  |---|---|---|---|---|---|---|---|---|
  | 1 | Reifturm | 3.000 | 2 | 35 % für 2 s | Glutturm | 4.000 | 3 | 1,2 Kacheln |
  | 2 | Frostturm | 7.000 | 2 | 42 % für 2,2 s | Feuerturm | 9.000 | 3 | 1,35 |
  | 3 | Eisturm | 16.000 | 3 | 50 % für 2,5 s | Flammenturm | 20.000 | 4 | 1,5 |
  | 4 | Gletscherturm | 34.000 | 4 | 56 % für 2,8 s | Glutbastion | 42.000 | 5 | 1,65 |
  | 5 | Frostzitadelle | 70.000 | 5 | 62 % für 3 s | Feuerzitadelle | 85.000 | 6 | 1,8 |

  Wie viele Türme (alle Arten zusammen) man stellen darf, hängt von der Wohnstufe ab: 2, 3, 4, 6, 8 und 10.
  Der gewählte Turm zeigt seine Reichweite als leicht getönte Kacheln im Bauraster.
- **Mauern bis Metall:** Nach der Zitadellenmauer kommen drei Stufen, die man sich mit abgewehrten Überfällen
  erspielt (ab Wohnstufe 6): **Eisenmauer** (nach 8 abgewehrten Überfällen, Ausbau 180.000 Gold), **Stahlmauer**
  (nach 15, 320.000 Gold) und **Seelensteinmauer** (nach 25, 500.000 Gold) mit leuchtenden Kristallen. Der Knopf zeigt,
  wie weit man ist („nach 8 abgewehrten Überfällen (5/8)“). Tore bekommen eiserne und stählerne Torflügel.
- **Gießen:** Saaten wachsen jetzt in Minuten statt Stunden – Kräuter 2, Möhren 3, Zwiebeln 4, Erdbeeren 5,
  Tomaten 6, Kartoffeln 8, Mais 10, Sonnenbeeren 12, Sonnenblumen 15, Kürbisse 20 Minuten (mit der Gartenstufe bis
  30 % schneller). Dafür wächst ein Beet nur, solange die Erde nass ist: Frisch gesät ist es trocken. „Gießen“ am Beet
  (Anzeige oben links, dort auch „Alle gießen“) oder im Reiter hält 6 Minuten. Nasse Erde ist dunkel mit Pfützen,
  trockene hell und rissig. Wird ein Beet trocken, kommt einmal eine Meldung.
- **Wasserspender:** Neues Werkzeug „Wasser“ im Bauen-Modus: **Regentonne** (2.000 Gold, gießt 3,5 Kacheln weit),
  **Wasserspender** (Pumpe mit Trog, 8.000 Gold, ab Wohnstufe 2, 5 Kacheln) und **Sprühbrunnen** (25.000 Gold, ab
  Wohnstufe 4, 7 Kacheln). Er gießt alle Beete, deren Mitte in seiner Reichweite liegt – auch, wenn man nicht spielt.
  Wie viele: 1, 2, 2, 3, 3 und 4 nach Wohnstufe. Plünderer können ihn einschlagen; dann gießt er erst nach der
  Reparatur wieder. Mauern laufen an Türme heran, nicht an Wasserspender. Seit 16.53.3 flackert das Wasser im Trog
  nicht mehr, und in Regentonne und Sprühbrunnen sieht man es.
- **Schilder über den Beeten:** Über jedem bepflanzten Beet steht, was wächst und wie lange noch („Möhren 2:15“) mit
  einem kleinen Balken, „Gießen!“ (orange), wenn es trocken ist, und „Reif!“ (grün). Auch Gäste sehen die Schilder.
  Während eines Überfalls sind sie ausgeblendet (seit 16.53.2), damit sie die Plünderer nicht verdecken.
- **Mehr Felder:** Bis zu 20 Beete. Die acht neuen baut man wie die Beete 9–12 mit Gold (Standardplätze: eine dritte
  Reihe östlich des Gartens und je eine Reihe im Norden und Süden; seit 16.53.1 nicht mehr am Westrand des Tals, wo
  Plünderer ankommen). Die Reihenfolge richtet sich nach der Gartenstufe (Beet 10 ab Stufe 3 für 5.000 Gold …
  Beete 19 und 20 ab Stufe 10 für 125.000 und 150.000 Gold). Wer schon Beete gebaut hat, behält sie.
- **Garten-Erfahrung:** Weil alles viel schneller wächst, gibt eine Ernte weniger Garten-Erfahrung (Kräuter und
  Möhren 1, Zwiebeln, Erdbeeren und Tomaten 2, Kartoffeln und Mais 3, Sonnenbeeren 4, Sonnenblumen 5, Kürbisse 6).
  Beim Dranbleiben steigt die Gartenstufe trotzdem schneller als vorher. Saatgut kostet weiter mehr, als die Ernte
  beim Händler bringt; erst mit hoher Gartenstufe bleibt ein wenig übrig – der Garten ist für die Küche da.

## Teil 10 (16.54): Hohe Türme mit Fähigkeiten, neue Mauern, Samen und schönere Pflanzen

- **Türme, die man sieht:** Alle Türme sind neu gebaut und zwei- bis dreimal so hoch wie die Figur: Schaft aus
  Balken oder Mauerwerk, vorkragende Krone mit Zinnen, Erker, Spitzdächer, Fahnen und Banner, Fenster mit Licht und eine
  Tür. Auf Pfeiltürmen steht eine Wache an einer großen Armbrust, die auf das Ziel dreht, schießt und nachspannt. Über
  Frosttürmen schwebt ein Kristall, auf Feuertürmen brennt eine Feuerschale. Mit jeder Turmstufe kommen Teile dazu.
- **Mauern und Tore:** Die Mauern sind mannshoch, laufen gerade durch und haben je Stufe ihr eigenes Gesicht (angespitzte
  Pfähle, Bruchstein, Zinnen, Quader, helle Zitadelle, genietetes Eisen, Stahl, Seelenstein mit leuchtenden
  Kristallen). Pfeiler stehen nur an Ecken, Enden und Abzweigen. Tore haben Türme, einen Bogen und zwei Flügel, die
  aufschwingen, wenn die eigene Figur oder Gäste davorstehen. Beschädigte Stücke zeigen Risse und Breschen.
- **Geschosse:** Pfeile mit Spitze, Schaft und Federn fliegen im Bogen von der Turmspitze, ziehen einen Schweif und bleiben
  kurz stecken. Eissplitter zerspringen, Feuerkugeln schleppen Glut und Rauch hinter sich her und lassen Funken regnen.
- **Fähigkeiten der Türme:** Werkzeug „Turm“, einen Turm antippen: Unter „Verbessern“ stehen seine Fähigkeiten mit
  Symbol, Punkten, Wirkung und Preis. Jeder Turm wird für sich besser; eine Fähigkeit geht höchstens so hoch wie die Turmstufe.

  | Fähigkeit | je Stufe | Stufen | Preis (Pfeil) |
  |---|---|---|---|
  | Schussrate | 6 % kürzerer Abstand zwischen zwei Schüssen | 5 | 800 / 2.000 / 5.000 / 12.000 / 26.000 |
  | Reichweite | 0,4 Kacheln weiter | 5 | ebenso |
  | Schaden | +10 % | 5 | ebenso |
  | Spezial | siehe unten, ab Turmstufe 2, 3 und 5 | 3 | 6.000 / 18.000 / 55.000 |

  Frosttürme kosten 25 %, Feuertürme 50 % mehr, Wasserspender 25 % weniger. Beim Abreißen kommt die Hälfte zurück.

  | Turm | Spezial 1 | Spezial 2 | Spezial 3 |
  |---|---|---|---|
  | Pfeil | Doppelpfeil: 2 Pfeile auf einmal | Dreifachpfeil: 3 Pfeile auf einmal | Pfeilhagel: jeder 6. Schuss regnet Pfeile auf die Gruppe |
  | Frost | Kettenfrost: springt auf 2 Plünderer daneben über | Einfrieren: jeder 4. Schuss friert das Ziel ein | Schneesturm: jeder 6. Schuss bremst alle ringsum |
  | Feuer | Brandsatz: Getroffene brennen 3 s weiter | Zwillingskugel: 2 Feuerkugeln auf einmal | Meteor: jeder 6. Schuss lässt einen Meteor einschlagen |
  | Wasserspender | Dünger: jede 4. Ernte in Reichweite bringt 1 mehr | Guter Dünger: jede 2. Ernte | Seelendünger: jede Ernte |

  Wasserspender haben Reichweite und Dünger (je bis zur Stufe des Spenders).
- **Samen:** Zum Säen braucht man jetzt einen Samen der Pflanze, kein Gold mehr. Samen verkauft die **Gärtnerin**, die in
  jeder Stadt und jedem Lager vor ihrem Samenstand steht (30 bis 150 Gold je Samen, so viel wie vorher das Säen;
  einzeln, zu fünft oder zu zehnt). Neue Sorten gibt es ab ihrer Gartenstufe. **Jede Ernte bringt 1–2 Samen zurück**
  (auf Gartenstufe 1 in der Hälfte der Fälle zwei, auf Stufe 10 in 77 %), so wächst der Vorrat von selbst. Zum
  Start liegen ein paar Samen bereit, wer schon einen Garten hat, bekommt etwas mehr. Am freien Beet steht oben links ein
  Knopf je Sorte mit Samentüte und Zahl, im Reiter „Zuhause“ sät man wie bisher auch alle freien Beete auf einmal. Bei
  der Gärtnerin verkauft man auch die Ernte.
- **Pflanzen:** Alle zehn Sorten sind neu: fünf bis acht einzelne Pflanzen je Beet (Kürbisse drei; Beeren, Tomaten und Sonnenblumen vier)
  mit echten Blattformen, Blüten und Früchten in sechs Ständen – Samen in der Furche, Keimling, junge Pflanze, Blüte, unreife und reife
  Frucht. Dazwischen wachsen sie stufenlos. Tomaten hängen am Holzgitter, Mais und Sonnenblumen stehen mannshoch, Kürbisse
  liegen an der Ranke. Die Pflanzen wiegen sich im Wind und weichen der Figur aus, über blühenden Beeten flattert ein
  Schmetterling, über reifen glitzert es. Die Erde hat Hügelreihen, nass steht Wasser in den Furchen, trocken reißt sie.
- **Hilfe:** Antworten „Woher bekomme ich Samen?“ und „Wie verteidige ich mein Zuhause?“ im Ratgeber, zwei Ladebild-Tipps.

## Teil 11 (16.57): Alles selbst bauen, größeres Land, Karte wie in echt

- **Leerer Anfang:** Wer sein Zuhause zum ersten Mal betritt, steht auf einer leeren Wiese im Wald. Nur das Tor nach
  draußen ist schon da (es lässt sich versetzen, aber nicht abreißen). Das Baumenü geht von selbst auf und führt in fünf
  kurzen Schritten durch Haus, Weg, Beet und Bett; „Überspringen“ beendet die Anleitung.
- **Das Land** ist zu Beginn 48 × 36 Felder groß (vorher 46 × 34 mit runden Ecken) und wächst auf bis zu 80 × 68. Unter **Bauen → Land**
  wählt man eine Seite (in der Leiste oder direkt im Bild, der neue Streifen ist markiert): je Kauf vier Felder dazu,
  16 Käufe für 1.500 bis 220.000 Gold (zusammen 1.019.500).
- **Rundherum nur Wald:** Um das Land steht dichter Mischwald, wie am Rand der übrigen Karten. Nachbarn sieht man
  nirgends, weder im Spiel noch auf der Karte.
- **Bauen, Versetzen, Abreißen** sind die drei Werkzeuge im Baumenü unten. Die Kamera schwebt dabei frei über dem Land:
  ein Finger baut, zwei Finger schieben und zoomen das Bild (am PC rechte Maustaste, Mausrad und WASD).
  - *Bauen:* Stück wählen, auf den Boden tippen oder ziehen. Unter dem Finger steht das echte Stück als Vorschau, die Felder
    darunter leuchten **grün** (passt) oder **rot** (passt nicht), daneben stehen Anzahl, Preis oder der Grund.
  - *Gerade Linien:* Wege, Boden, Mauern und Bäume entstehen beim Ziehen als Linie, die waagerecht oder senkrecht
    einrastet, auch wenn der Finger schräg läuft; sie schließt an vorhandene Stücke an. Dazu Rahmen, Fläche und freies Malen,
    Wege ein bis drei Felder breit. Gebaut wird erst beim Loslassen. Das Bild steht dabei still, auch wenn der Finger in die
    Leiste rutscht; erst am Rand des Bildschirms wandert das Land langsam mit (seit 16.57.1).
  - *Versetzen:* antippen, ziehen, loslassen. Am alten Platz bleibt ein Rahmen, das Stück hängt am Finger; passt es nicht,
    kommt es zurück. Drehen in Viertelschritten. Zieht man das Haus, kommt alles mit, was darin steht.
  - *Abreißen:* antippen oder einen Rahmen ziehen. Alles Betroffene leuchtet rot, erst „Abreißen“ entfernt es. Die Hälfte
    des Goldes kommt zurück.
  - *Rückgängig* nimmt bis zu 40 Schritte zurück, das Gold stimmt danach wieder genau.
- **Was es gibt** (fast 80 Stücke; von vielem ist eine Grundmenge umsonst, danach kostet jedes weitere Gold):

  | Gruppe | Inhalt |
  |---|---|
  | Haus | fünf Dächer, 15 Farben für das Dach und 15 für die Wände (seit 16.60, Teil 14), Tür links, in der Mitte oder rechts; die Größe kommt seit 16.59 von der Stufe der Mainbase (Teil 13), der Baustoff seit 16.60 auch |
  | Möbel | 27 Stücke; frei im Haus auf halbe Felder genau, Wandstücke an der Rückwand |
  | Boden | Erdweg, Kopfsteinpflaster, Steinplatten, Sand, Blumenwiese, Wasser (wird Teich, darin beißen die Hausteich-Fische), Holzsteg |
  | Garten | bis zu 20 Beete (6 umsonst), Kochstelle, Laub-, Nadel- und Kirschbäume, Büsche, Felsen, Regentonne, Vogelscheuche, Bienenstock, Heuballen |
  | Mauern, Türme | wie in Teil 7 bis 10, jetzt bis 320 Mauerstücke und 10 Tore; seit 16.58 bis ans letzte Feld des Landes (Teil 12) |
  | Deko | 27 Stücke von der Laterne bis zum großen Springbrunnen |
  | Trophäen | eine Bronzestatue je besiegtem Endboss und der Rüstungsständer, frei aufstellbar |

- **Karte:** Kleine und große Karte zeigen das eigene Land so, wie es wirklich aussieht: Haus mit Dach, Wege, Beete, Teich,
  Mauern und Türme, Bäume und den Wald ringsum. Das Spiel macht dafür ein Foto von oben und erneuert es, sobald 2,5
  Sekunden nichts mehr gebaut wurde (gewachsene Pflanzen höchstens alle zwei Minuten, seit 16.76). Auf der großen Karte stehen dazu Ausgang und „Reif!“ über fertigen Beeten.
- **Wohnstufe:** Gemütlichkeit bringt jede Sorte einmal (das beste Stück der Gruppe zählt), dazu die angezogene Puppe und
  jede aufgestellte Trophäe.
- **Überfälle** beginnen erst, wenn ein Haus steht. Plünderer kommen aus dem Wald.
- **Bestehende Zuhause** fangen ebenfalls auf dem leeren, größeren Land an. Alles Bezahlte (Möbel, Schmuck, Beete, Mauern,
  Türme samt Fähigkeiten) kommt **voll als Gold zurück**, gesäte Beete als Samen. Wohnstufe (als Freischaltung),
  Gartenstufe, Samen, Vorrat, Trophäen, Puppe und die Welle der Überfälle bleiben. Beim ersten Bauen steht oben, wie viel
  Gold zurückgekommen ist. Der alte Stand liegt als Sicherung im Spielstand (`Z.alt`).
- **Hilfe:** Antworten „Habe ich ein eigenes Zuhause?“, „Wie baue ich mein Zuhause?“ und „Wie verteidige ich mein
  Zuhause?“ im Ratgeber neu geschrieben, dazu die Ladebild-Tipps.

## Teil 12 (16.58): Mauern bis an den Rand, große Tore

- **Bis an den Rand:** Mauern, Tore und Türme stehen jetzt bis ans letzte Feld des Landes. Rutscht der Finger beim Ziehen über den
  Rand hinaus, zählt das letzte Feld, die Mauer liegt also genau auf der Kante. Rings um das Land liegt dafür ein zwei Felder breiter
  Streifen Unterholz mit Büschen und jungen Bäumen: Dort kommt man durch, wenn ein Tor am Rand steht, und dort brechen die
  Plünderer aus den Bäumen. Dahinter beginnt der dichte Wald.
- **Das ganze Land im Blick** (seit 16.58.1): Beim Bauen am Handy quer lässt sich bis 4,4 statt 3,2 herauszoomen. Dann steht das ganze
  Land (48 × 36) über der Leiste, und „Rahmen“ zieht die Mauer in einem Zug einmal rundherum: 164 Mauerstücke, von Ecke zu Ecke. Bei
  1920 × 1080 bleibt es bei 3,2, dort passt das Land ohnehin ins Bild; auf noch größeren oder sehr breiten Bildschirmen ist früher
  Schluss (`zbkZoomMax`).
- **Nirgends hinter den Wald** (seit 16.58.1): Der Wald reicht rund 70 Kacheln zu beiden Seiten der Landmitte, 60 nach hinten und 54 nach
  vorn (`ZBK_WALD`). Weit herausgezoomt bleibt die Kamera deshalb näher an der Mitte (`zbkGrenze`), beim Herauszoomen rückt sie von selbst
  dorthin. Vorher sah man in den Ecken das Ende der Karte. Nah am Boden reicht sie wie bisher bis knapp über den Rand des Landes.
- **Der Zeiger trifft auch hinten** (seit 16.58.1): Er reichte vorher höchstens 90 Kacheln weit. Ganz herausgezoomt landete die Mauer am
  hinteren Rand auf großen Bildschirmen davor: bei 1920 × 1080 in den Ecken bis zu 7, bei 2560 × 1440 bis zu 20 Felder.
- **Das Tor in der Mauer** ist ein Torhaus und drei Felder breit: zwei Türme (2,9 Felder hoch), dazwischen ein Bogen, unter dem die
  Figur mit Abstand hindurchpasst (2,2 Felder, die Figur ist 1,7 hoch). Die zwei Flügel schwingen von der Figur weg auf und hinter ihr
  zu. Jede der acht Mauerstufen hat ihr eigenes Torhaus, vom Holztor mit Strohdach bis zum Seelensteintor. Plünderer müssen es
  einschlagen, sie gehen nicht hindurch.
- **Tor bauen:** Es kostet weiter 400 Gold. In der Nähe einer Mauer rastet es von selbst in ihr ein, in ihrer Richtung; Mauerstücke
  darunter gehen darin auf und werden zur Hälfte erstattet. Frei auf der Wiese dreht man es mit „Drehen“. Schiebt man es an der
  Mauer entlang, schließt sich die Mauer am alten Platz von selbst.
- **Alte Tore** (ein Feld) werden beim ersten Laden einmal groß, wenn Platz ist; für ersetzte Mauerstücke kommt der volle Preis als
  Gold zurück. Ist kein Platz, bleibt das kleine Tor stehen.
- **Der Ausgang** war ein kniehoher Stein mit Licht. Jetzt ist er ein Hoftor: zwei gemauerte Pfeiler, ein runder Bogen mit
  Schlussstein, Ziegeldach, zwei Laternen, Kletterrosen und ein Schleier aus blauem Licht. Wer hindurchgeht, ist genau in der Mitte
  draußen; wer darin stehen bleibt, nach einer halben Sekunde. Während eines Überfalls zählt nur das Stehenbleiben, beim Bauen gar
  nichts. Der Platz bleibt 2 × 2 Felder, versetzen geht wie bisher.

## Teil 13 (16.59): Mainbase mit Stufen, alles antippen, Goldmine, Wasserblock

- **Mainbase:** Das Haus fängt als kleine Hütte an (4 × 4 Felder, vorher 8 × 6) und wird mit jeder Stufe größer, höher und
  schöner: Schornstein, Blumenkästen, Gauben, Vordach, Ecktürme, Obergeschoss, Dachreiter mit Fahne, zuletzt goldene Firste und
  ein Wappen mit Seelenstein. Dach, Farben und Tür wählt man weiter frei. Name und Baustoff je Stufe: seit 16.60 (Teil 14). **Die Tabelle
  galt bis 16.63; seit 16.64 sind es 20 Stufen und das Haus ist viel kleiner (Teil 18).**

  | Stufe | Name | Felder | Gold | Bauzeit | Türme | Goldmine bis | Bauarbeiter |
  |---|---|---|---|---|---|---|---|
  | 1 | Holzhütte | 4 × 4 | umsonst | 10 Sek. | 2 | 2 | 2 |
  | 2 | Bretterhaus | 6 × 4 | 500 | 20 Sek. | 3 | 4 | 2 |
  | 3 | Fachwerkhaus | 6 × 5 | 1.500 | 1 Min. | 4 | 6 | 3 |
  | 4 | Steinhaus | 8 × 6 | 4.000 | 5 Min. | 5 | 8 | 3 |
  | 5 | Backsteinhaus | 8 × 7 | 12.000 | 15 Min. | 6 | 10 | 3 |
  | 6 | Eisenfeste | 10 × 7 | 30.000 | 45 Min. | 7 | 12 | 4 |
  | 7 | Stahlburg | 10 × 8 | 70.000 | 2 Std. | 8 | 14 | 4 |
  | 8 | Marmorschloss | 12 × 8 | 140.000 | 4 Std. | 9 | 16 | 4 |
  | 9 | Goldpalast | 12 × 9 | 260.000 | 8 Std. | 10 | 18 | 5 |
  | 10 | Seelenpalast | 14 × 10 | 500.000 | 12 Std. | 10 | 20 | 5 |

- **Alles antippen:** Ein Tipp auf Mainbase, Turm, Mauer, Tor, Goldmine, Wasserblock oder Beet öffnet unten eine Karte: was das Stück
  jetzt kann, was die nächste Stufe bringt, was sie kostet und wie lange sie dauert. „Verbessern“ legt los, „Umstellen“ hängt
  das Stück an den Zeiger (Teil 18), Türme haben dazu „Skills“. Dasselbe geht im Baumenü.
- **Nur Gold:** Jeder Ausbau kostet nur Gold. Türme und Mauern werden durch die Stufe der Mainbase freigeschaltet (vorher Wohnstufe und
  abgewehrte Überfälle).
- **Bauzeit:** Die ersten Ausbauten dauern 10 bis 20 Sekunden, dann immer länger. Türme: 10 Sek., 20 Sek., 2 Min., 15 Min., 1 Std.;
  Mauern (alle auf einmal): 20 Sek., 1 Min., 5 Min., 15 Min., 45 Min., 2 Std., 4 Std. Um die Baustelle steht ein Gerüst, darüber läuft die
  Restzeit. Gebaut wird auch, wenn man nicht spielt. Solange arbeitet alles auf seiner alten Stufe weiter. Während eines Überfalls wird
  nichts fertig. Gleichzeitig laufen so viele Ausbauten, wie Bauarbeiter da sind.
- **Goldmine** (Bauen → Ressourcen, eine je Zuhause, umsonst): fördert von selbst Gold, auch offline. 20 Stufen: 100, 160, 230, 310,
  400, 500, 620, 750, 880, 1.000, 1.200, 1.400, 1.650, 1.900, 2.200, 2.550, 2.950, 3.400, 4.000 und 5.000 Gold in der Stunde. Der Ausbau
  kostet 500 bis 150.000 Gold und dauert 20 Sekunden bis 8 Stunden. Das Lager fasst 24 Stunden; über der Mine schwebt eine Münze, sobald sich das
  Einsammeln lohnt. Antippen sammelt alles ein.
- **Pflanzen:** Ein freies Beet antippen und unter den Samen wählen, die man hat – auf Wunsch gleich für alle freien Beete. Am bepflanzten Beet zeigt
  die Karte die Restzeit, dazu „Gießen“ oder „Ernten“.
- **Pflanzkästen** in drei Ausführungen: Holz mit Eckpfosten und Schildchen, Stein (ab Gartenstufe 4), weiß mit goldenen Kappen (ab Gartenstufe 8).
- **Wasserblock** (Bauen → Ressourcen, der erste umsonst, dann je 250 Gold, höchstens 8): Wachsen braucht Wasser. Ein Block bewässert
  bis zu fünf Beete: die nächsten im Umkreis von drei Feldern, und von einem Beet fließt es ins angrenzende weiter. Beim
  Setzen leuchten die Beete blau, die Wasser bekommen. Ein selbst gemalter Teich wirkt genauso, Gießen von Hand und die Regentonne gehen weiter.
- **Bestehende Zuhause** behalten ihr Haus, ihre Mauern und Türme. Die Stufe der Mainbase ergibt sich aus der Größe des Hauses (6 × 5 → 3,
  8 × 6 → 4, höchstens 6). Wer mit der kleinen Hütte anfangen will, reißt das Haus ab und setzt es neu.
- **Anleitung** beim ersten Betreten: Mainbase, Goldmine, Weg, Beet, Wasserblock, Bett.

## Teil 14 (16.60): Baustoff je Stufe, Farben für das Haus, Besatzung auf den Türmen

- **Baustoff:** Mit jeder Stufe wird die Mainbase nicht nur größer, sie wird aus etwas Besserem gebaut. Wände, Sockel, Ecken, Fenster, Säulen,
  Türme, Dach, Schornstein und der Boden im Haus gehören dazu:

  | Stufe | Name | Wände | Dach |
  |---|---|---|---|
  | 1 | Holzhütte | Rundholz | Stroh |
  | 2 | Bretterhaus | Bretter mit hellem Rahmen | Schindeln |
  | 3 | Fachwerkhaus | Fachwerk mit Putz | Tonziegel |
  | 4 | Steinhaus | Bruchstein mit hellen Ecken | Schiefer |
  | 5 | Backsteinhaus | Backstein | Kupfer |
  | 6 | Eisenfeste | Eisenplatten mit Nieten | Eisenblech |
  | 7 | Stahlburg | Stahlplatten | Stahlblech |
  | 8 | Marmorschloss | Marmor mit goldenen Kanten | königsblaue Ziegel |
  | 9 | Goldpalast | Gold und heller Marmor | Goldblech |
  | 10 | Seelenpalast | Seelenstein mit Kristallen | Seelenstein |

  Die Karte zum Verbessern zeigt den Baustoff der nächsten Stufe. Wem ein früherer besser gefällt, der wählt ihn unter „Farben“ → „Baustoff“; die Größe
  bleibt.
- **Farben:** Mainbase antippen → „Farben“: Wände und Dach je in 15 Farben oder „Natur“ (die Farbe des Baustoffs). Umsonst, sofort und jederzeit zu ändern.
  Das Muster des Baustoffs bleibt sichtbar. Dasselbe steht im Baumenü unter Mainbase, dort auch rückgängig. Besucher und beide Karten zeigen die Farben.
- **Besatzung der Türme:** Statt einer einfachen Wache steht auf jedem Turm eine richtige Figur mit Gesicht, Händen und eigener Ausrüstung.
  - *Pfeilturm:* Späher (Steppwams, Lederkappe), Armbrustschütze (Kettenhemd, Eisenhut), Burgwache (Harnisch, Federbusch), Festungswache (dunkler Stahl,
    Umhang), Königsgarde (Gold und Blau, Flügelhelm). Kurbelt die Armbrust auf, legt an, zielt und fängt den Rückstoß ab.
  - *Frostturm:* eine Eismagierin auf einer Kanzel neben dem Kristall; sie hält ihn in der Schwebe und stößt beim Schuss den Stab zum Ziel.
  - *Feuerturm:* ein Feuerhüter mit Lederschürze und Schürhaken; er stochert in der Glut und schleudert sie zum Ziel.
  - Das Strohdach des ersten Pfeilturms liegt nur noch über der hinteren Hälfte, damit man den Späher sieht.
- **Bestehende Zuhause** bekommen den Baustoff ihrer Stufe. Die Dachfarbe bleibt (nur das frühere „Ziegelrot“, die Vorgabe, wird zu „Natur“).
- **2D-Ansicht:** Häuser zum Hineingehen passen jetzt zur Vorderwand (vorher war das Zimmer schmaler und ragte unten heraus), und eine beschädigte Mainbase
  zeigt Löcher im Dach und vernagelte Fenster wie in 3D.

## Teil 15 (16.61): Aufgeräumtes Handy, Bauladen mit Abteilungen, neue Goldmine

- **Bildschirm am Handy:** Solange niemand angreift, sind Angriff, Fertigkeiten, Tränke, Auftragsliste und EP-Leiste zu Hause weg. Unten
  rechts liegt groß „Bauen“, daneben ein kleiner Knopf mit Schwertern, der die Kampftasten zeigt. Bei einem Überfall kommen sie von selbst.
  Das Fenster „Dein Zuhause“ ist zu kleinen Schildern oben neben der Lebensanzeige geworden (nächste Welle, laufende Bauten); antippen klappt
  es auf. Was gerade zu tun ist, steht als Knopf unten rechts: Einsammeln, Ernten, Gießen, Ausruhen, Reparieren. Bei einem Besuch liegt dort
  „Verlassen“. PC und Tastatur behalten ihre Anzeige.
- **Chat am Handy:** Neue Nachrichten stehen kurz über den Knöpfen unten links und verblassen dann. Eine rote Zahl am Chatknopf zeigt, wie
  viele ungelesen sind.
- **Bauladen:** „Bauen“ öffnet am Handy einen Laden über das ganze Bild. Neun Abteilungen mit Bild: **Ressourcen** (Goldmine, Beet, Wasserblock,
  Wasserspender, Kochstelle, Regentonne und was sonst zum Hof gehört), **Verteidigung** (Mauer, Tor, Türme), Mainbase, Wege, Natur, Deko, Möbel,
  Trophäen und Land. Jedes Stück ist eine große Karte mit Bild, Nutzen, Preis und Anzahl. Nach der Wahl geht der Laden zu; man sieht nur das Land
  und wenige große Knöpfe. Tablet und PC zeigen dieselben Karten in der Leiste am unteren Rand.
- **Antippen am Handy:** Statt der großen Karte erscheinen der Name des Stücks und eine Reihe großer Tasten am unteren Rand. „Verbessern“ zeigt,
  was die nächste Stufe bringt, kostet und wie lange sie dauert.
- **Goldmine neu gebaut:** Ein kleiner Berg aus Felsblöcken mit Goldadern, Gras und Tannen, ein Stollen mit Holzausbau, davor ein Gleis mit Lore,
  daneben ein Förderturm mit Seilrad, Winde und Kübel und eine Goldkiste. Die Kiste füllt sich mit dem Lager. Rad, Kübel und Lore bewegen sich.
  Fünf Ausbauformen, alle vier Stufen eine neue: Rundholz, starkes Holz, Stein und Eisen, Stahl mit Dampfwinde, Marmor mit Gold und
  Seelensteinen. Dazwischen kommen mit jeder Stufe Adern und Kleinkram dazu.

## Teil 16 (16.62): Alles daheim von Hand gebaut

Wunsch: Die Leute auf den Türmen sahen aus wie „KI-Models“ – glatte Puppengesichter mit großen Augen, jede Figur gleich gebaut und nur anders
angezogen. Alles daheim soll detailreicher wirken und so, als hätte es jemand Stück für Stück gebaut.

- **Schützen:** Waldläufer mit grüner Kapuze, rotem Halstuch und Köcher → Armbruster mit Eisenhut, Schnauzbart und Setzschild → Burgwache mit
  geschlossenem Visier, Schachbrettschurz und Bart, der unten herausschaut → Festungswache mit Wolfskopf über dem Topfhelm und Fellkragen → Königsgarde
  mit Flügelhelm, Federbusch und Hermelin.
- **Eismagierin:** Fellkapuze, darunter ein Gesicht im Schatten mit gemaltem blauem Band und leuchtenden Augen, geflochtene Zöpfe mit Ringen, offener Mantel
  über dem hellen Kleid, Wurzelstab mit Eissplitter in einer Klaue. Mit jeder Stufe wächst mehr Eis: Splitter auf der Kapuze, Zacken aus den Schultern, ein
  Geweih, zuletzt ein Kranz aus Eis.
- **Feuerhüter:** breiter Schmied mit feuerrotem Bart, Lederschürze voller Brandlöcher und Gürtel aus Tau; erst Schweißbrille auf der Stirn, dann vor den Augen und
  eine Kiepe voll glühender Kohlen auf dem Rücken, danach eiserne Maske, Hörner und zuletzt eine goldene Maske mit Flammen.
- **Mauern, Tore, Türme:** einzelne, ungleiche Steine statt glatter Flächen, Moos in den Fugen, Efeu und Blüten, Fackeln und Schilder, Holzgang hinter den
  Zinnen, Steine und Kräuter am Fuß. An den Türmen lehnen Kisten, Fässer, Säcke, Pfeile und Zielscheiben. Benachbarte Stücke sehen nie gleich aus.
- **Mainbase:** Reihen einzelner Ziegel mit Moos und verrutschten Stücken, bei Metall ein Schneefang, Wetterhahn, Schornstein mit Rauch, Blumenkästen vor den Fenstern,
  Bank, Regentonne, Holzstapel, Gartengerät, Beete mit Randsteinen und ein ausgetretener Fleck vor der Tür.
- **Wiese und Garten:** Gänseblümchen, Butterblumen, Blütenblätter und Laub im Gras; an den Beeten Gießkannen, Körbe, Töpfe, ein Strohhut, Vögel und Schnecken.
- **Kochstelle:** aus Feldsteinen und Ziegeln gemauert, mit Kessel, Brett, Pfanne und Brennholz – auch in den Städten.
- **Umrisse:** Die Linie um Figuren und Bauten hat jetzt die dunkle Farbe der Fläche statt Schwarz. Das gilt im ganzen Spiel.
- **2D-Ansicht:** Die Turmbesatzung ist passend zu 3D neu gezeichnet. Mauern, Türme, Haus und Beete bleiben dort, wie sie waren.

## Teil 17 (16.63): Bauleute auf der Baustelle, neues Gerüst

Wunsch: Man soll sehen, dass gebaut wird – kleine Männchen, die an der Baustelle arbeiten, und ein Gerüst mit mehr Einzelheiten.

- **Wann:** solange ein Auftrag läuft (Mainbase, Turm, Goldmine, Mauern). Neue Leute kommen nacheinander in einer kleinen Staubwolke. Ist alles fertig, springen
  alle herum und jubeln, dann gehen sie. Während eines Überfalls sind sie in Sicherheit.
- **Wer:** Zimmermann mit Schlapphut (auf der Bühne), Säger mit Strohhut, Maurer mit Kopftuch, Träger mit Wollmütze, Seilzieher und Schmied mit Glatze, Polier mit
  Plan, Lehrling mit Schiebermütze. Jede Baustelle hat eigene Farben für Kleidung, Haare und Mützen.
- **Was:** Balken durchsägen, Rahmen nageln, Steine einzeln setzen und festklopfen, am Amboss schmieden (mit Funken), Mörtel rühren, Bretter vom Stapel holen und
  ablegen, Eimer am Seil hochziehen, Wand verputzen, auf den Plan schauen und zeigen. Dazu leise Geräusche, wenn man nahe dran ist.
- **Baustoff:** Der Arbeitsplatz passt zur nächsten Stufe – Holz: Rahmen, Stein, Ziegel, Marmor und Seelenstein: Mauerstück, Eisen und Stahl: Schmiede.
- **Gerüst:** gebundene Stangen auf Steinplatten, Bühne aus einzelnen Brettern, Geländer, Kreuzstreben, Leiter, Kran mit Rolle, Plane, Wimpel, Laterne (leuchtet nachts) und bei
  großen Baustellen ein Richtbäumchen. Die Haustür bleibt frei.
- **2D-Ansicht:** dieselben Leute, dasselbe Gerüst, dieselben Bewegungen.
- **Auftragsliste am Laptop:** Unter 840 Punkten Bildhöhe steht sie links neben den Menüknöpfen, vorher lag sie auf „Charakter“ und „Inventar“.

## Teil 18 (16.64): Kleineres Haus mit 20 Stufen, Umstellen ohne Baumenü

Wunsch: Das Haus soll nicht riesig werden, dafür 20 Stufen haben, und die höchsten Stufen soll es erst mit hohem Charakterlevel geben. „Umstellen“ soll nur umstellen und
nicht in die Baueinstellung führen.

- **Größe:** Die Mainbase bleibt klein, höchstens 6 × 6 Felder (vorher 14 × 10). Mit jeder Stufe wird sie höher und schöner statt breiter. Zwei Stufen teilen sich einen
  Baustoff: Die ungerade bringt ihn, die gerade neuen Schmuck. Neu sind Vordach mit Pfosten und Gartenzaun, Wetterhahn, goldener Balkon, Kronen auf allen Türmen und auf Stufe 20
  ein großer Seelenstein mit schwebenden Splittern.
- **Charakterlevel:** Ab Stufe 5 braucht eine Stufe der Mainbase das Vierfache als Level der eigenen Figur. Am Schloss steht, ab wann es weitergeht. Wer schon weiter war, behält sein Haus.

  (Spalte „Gold“: Preise bis 16.65, die neuen stehen in Teil 20.)

  | Stufe | Name | Felder | Gold | Bauzeit | Charakterlevel | Türme | Bauarbeiter |
  |---|---|---|---|---|---|---|---|
  | 1 | Holzhütte | 4 × 4 | umsonst | 10 Sek. | 10 | 2 | 2 |
  | 2 | Blockhütte | 4 × 4 | 200 | 15 Sek. | 10 | 2 | 2 |
  | 3 | Bretterhaus | 4 × 4 | 400 | 20 Sek. | 12 | 3 | 2 |
  | 4 | Landhaus | 4 × 4 | 700 | 40 Sek. | 16 | 3 | 2 |
  | 5 | Fachwerkhaus | 6 × 4 | 1.000 | 1 Min. | 20 | 4 | 3 |
  | 6 | Gutshaus | 6 × 4 | 1.800 | 2,5 Min. | 24 | 4 | 3 |
  | 7 | Steinhaus | 6 × 4 | 2.800 | 5 Min. | 28 | 5 | 3 |
  | 8 | Rittersitz | 6 × 4 | 5.000 | 10 Min. | 32 | 5 | 3 |
  | 9 | Backsteinhaus | 6 × 5 | 8.000 | 15 Min. | 36 | 6 | 3 |
  | 10 | Backsteinburg | 6 × 5 | 13.000 | 30 Min. | 40 | 6 | 3 |
  | 11 | Eisenfeste | 6 × 5 | 19.000 | 45 Min. | 44 | 7 | 4 |
  | 12 | Eisenburg | 6 × 5 | 30.000 | 1,25 Std. | 48 | 7 | 4 |
  | 13 | Stahlburg | 6 × 5 | 42.000 | 2 Std. | 52 | 8 | 4 |
  | 14 | Stahlbastion | 6 × 6 | 60.000 | 3 Std. | 56 | 8 | 4 |
  | 15 | Marmorschloss | 6 × 6 | 85.000 | 4 Std. | 60 | 9 | 4 |
  | 16 | Königsschloss | 6 × 6 | 115.000 | 6 Std. | 64 | 9 | 4 |
  | 17 | Goldpalast | 6 × 6 | 155.000 | 8 Std. | 68 | 10 | 5 |
  | 18 | Kaiserpalast | 6 × 6 | 210.000 | 10 Std. | 72 | 10 | 5 |
  | 19 | Seelenpalast | 6 × 6 | 300.000 | 12 Std. | 76 | 11 | 5 |
  | 20 | Thron der Seelen | 6 × 6 | 500.000 | 16 Std. | 80 | 12 | 5 |

- **Alte Spielstände:** Aus Stufe n wird Stufe 2n − 1 mit demselben Baustoff; alles Freigeschaltete bleibt frei. Die Haustür bleibt an ihrem Platz. Möbel rücken nach innen, was
  keinen Platz mehr hat, wird voll bezahlt. Beim ersten Heimkommen steht das im Chat.
- **Goldmine:** höchstens eine Stufe über der Mainbase, Stufe 20 also ab Mainbase 19. Preise und Bauzeiten der Goldmine sind wie bisher.
- **Umstellen:** Etwas antippen, dann „Umstellen“: Nur dieses Stück hängt am Zeiger, das Spielbild bleibt, wie es war. Grün passt es, rot steht dabei, warum nicht. Mit der Maus stellt ein
  Klick es ab, R dreht, Esc bricht ab. Am Handy zieht man es mit dem Finger oder tippt auf den neuen Platz; darunter stehen ✗, ↻ (wenn es sich drehen lässt) und ✓. Danach geht es sofort weiter.
  Die Mainbase nimmt alles mit, was in ihr steht. Das geht mit Mainbase, Türmen, Mauern, Toren, Goldmine, Beeten, Wasserblöcken, Möbeln und Schmuck. Mehrere Stücke auf einmal ordnet
  man weiter mit „Bauen“ → „Versetzen“.
- **Beet am Handy:** „Umstellen“ steht jetzt ganz vorn, vorher war es hinter den Samen versteckt.

## Teil 19 (16.65): Wellen per Knopf, größer statt stärker, ohne Ruckeln

Wunsch: Wellen sollen nicht irgendwann von selbst kommen, sondern auf Knopfdruck. Sie sollen größer werden statt stärker, und die Plünderer hatten zu viel Leben. Außerdem hat es daheim
stark geruckelt, sobald eine Welle kam.

- **Knopf „Welle“:** Am Handy ist es der runde Knopf mit dem Horn, am PC stehen „Welle starten“ und „Aussuchen“ im Kasten „Dein Zuhause“. Das Fenster zeigt, wer kommt, in wie vielen
  Gruppen, aus wie vielen Richtungen und was es bringt. Zur Wahl stehen die nächste Welle und alle schon geschafften (bis zu 60 zurück). Nach dem Start bleiben fünf Sekunden, abbrechen geht.
- **Von selbst** kommt keine Welle mehr. Wer das möchte, stellt es im selben Fenster ein: alle 30 Minuten, jede Stunde oder alle zwei Stunden.
- **Größer:** Welle n bringt 12 + 4 × (n − 1) Plünderer, höchstens 150. Leben und Angriff bleiben in jeder Welle gleich: 55 % vom Leben und 65 % vom Angriff eines Monsters draußen auf dieser
  Stufe. Zwischen den Plünderern laufen ab Welle 3 ein paar Elite-Kämpfer mit (doppeltes Leben), jede fünfte Welle bringt Anführer (fünffaches Leben).

  | Welle | Plünderer | Gruppen | Richtungen | Anführer |
  |---|---|---|---|---|
  | 1 | 12 | 2 | 1 | – |
  | 5 | 28 | 3 | 3 | 1 |
  | 10 | 48 | 4 | 4 | 1 |
  | 15 | 68 | 4 | 4 | 2 |
  | 20 | 88 | 5 | 4 | 2 |
  | 30 | 128 | 7 | 4 | 3 |
  | ab 36 | 150 | 8 | 4 | 3 (jede fünfte) |

- **Acht Horden** wechseln sich ab: Banditen, Wölfe, Orks, Spinnen, Untote, Wüstenbestien, Trolle, Dämonen. Ab Welle 9 kommen zwei zusammen. Die Gruppen folgen im Abstand von 15 bis 9
  Sekunden; ein Kriegshorn und eine kurze Meldung mit Pfeil sagen, von wo die nächste kommt.
- **Lohn:** Eine neue Welle zahlt am meisten (das Anderthalbfache), eine schon geschaffte nur noch ein Fünftel. Je Plünderer gibt es Erfahrung und Gold nach seinem Leben, in großen Wellen weniger
  je Kopf. Je Stunde bringt das etwa so viel wie das Jagen draußen.
- **Kein Ruckeln:** Was in einer Welle neu ist, wird vorher fertig gebaut: hinter dem Ladebild, nebenbei daheim und solange das Fenster „Welle“ offen ist. Gemessen auf einem fünffach
  gebremsten Prozessor mit Mainbase 8 und Welle 12: in 3D brauchte das längste Bild in zwei Läufen 65 und 120 statt 389 und 521 Millisekunden, das mittlere 25 und 28 statt 34 und 43. In 2D ist der Unterschied klein (im Mittel 25 und 29 statt 32 und 29).

## Teil 20 (16.66): Wachsen nur mit Wasser, Sachen drehen, Ausbau teurer

Wunsch: Pflanzen sollen wirklich nur mit Wasser wachsen. Sachen soll man nicht nur verschieben, sondern auch drehen können. Und der Ausbau soll mehr kosten, auf der höchsten
Stufe mehrere 100.000 Gold, damit man nicht zu schnell am Ende ist.

- **Ohne Wasser wächst nichts:** Ist die Erde trocken, steht das Wachstum. Die Erde wird hell und rissig, Blätter hängen und werden blass. Sterben kann keine Pflanze, nach dem Gießen geht es
  dort weiter, wo es aufgehört hat. Frisch Gesätes muss man auch gießen.
  - **Einmal gießen** hält zwei Minuten. „Alle gießen“ versorgt den ganzen Garten.
  - **Wasserblock:** hält bis zu fünf Beete daneben immer feucht (höchstens drei Kacheln Abstand). Der Knopf auf der Karte vom Beet stellt ihn gleich an einen passenden Platz.
  - **Schild und Karte** zeigen zwei Balken: grün das Wachstum, blau die Feuchtigkeit. „trocken“ steht in Orange dabei.
  - **Alte Gärten:** Wer noch länger Wasser im Beet hatte, behält zwei Minuten davon; was gewachsen ist, bleibt gewachsen.
- **Drehen:** Auf der Karte steht neben „Umstellen“ jetzt „Drehen“, beim Bauen und Umstellen dreht auch die Taste R (am Handy ↻). Jeder Tipp ist eine Vierteldrehung, nach vieren steht alles wieder
  genau an seinem Platz. (Nur Möbel direkt an einer Wand rücken beim ersten Drehen eine halbe Kachel, danach bleibt ihr Platz stabil.)
  - In **Vierteln** drehen sich Türme samt Kanzel und Fahnen, Goldmine, Kochstelle, Bänke, Fässer, Kisten, Statuen, Rüstungsständer, Trophäen und Möbel. **Quer oder längs** stehen Beete und Tore.
  - Die **Mainbase** schaut immer nach vorn; bei ihr versetzt der Knopf die Tür (links, Mitte, rechts).
  - **Ohne Vorderseite** sind Mauern, Bäume, Büsche, Laternen, Brunnen und Wasserblöcke, die drehen sich nicht. Was an der Wand hängt, bleibt an der Rückwand.
  - In der 2D-Ansicht hat jedes Stück ein eigenes Bild je Seite. Statuen, Trophäen und der Rüstungsständer schauen dort nur nach rechts oder links.
- **Neue Preise** (Mainbase, Goldmine, Türme, Fähigkeiten und Mauern seit 16.70 neu, siehe Teil 24): Bauzeiten, Freischaltung und Einnahmen der Mine sind gleich geblieben. Was schon steht, bleibt stehen und kostet nichts nach.

  | Stufe | Mainbase | Goldmine | Charakterlevel |
  |---|---|---|---|
  | 2 | 500 | 800 | 10 |
  | 3 | 1.200 | 1.400 | 12 |
  | 4 | 2.500 | 2.400 | 16 |
  | 5 | 5.000 | 3.800 | 20 |
  | 6 | 9.000 | 5.800 | 24 |
  | 7 | 15.000 | 8.500 | 28 |
  | 8 | 24.000 | 12.000 | 32 |
  | 9 | 36.000 | 16.000 | 36 |
  | 10 | 52.000 | 21.000 | 40 |
  | 11 | 72.000 | 30.000 | 44 |
  | 12 | 96.000 | 38.000 | 48 |
  | 13 | 125.000 | 50.000 | 52 |
  | 14 | 160.000 | 62.000 | 56 |
  | 15 | 200.000 | 80.000 | 60 |
  | 16 | 250.000 | 100.000 | 64 |
  | 17 | 320.000 | 125.000 | 68 |
  | 18 | 420.000 | 155.000 | 72 |
  | 19 | 560.000 | 210.000 | 76 |
  | 20 | 750.000 | 300.000 | 80 |

  Eine Stufe der Mine zahlt sich nach gut einem halben Tag (Stufe 2) bis zwei Wochen (Stufe 20) zurück.

  | Türme (Gold je Stufe) | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | Pfeilturm | 1.500 | 6.000 | 24.000 | 75.000 | 200.000 |
  | Frostturm | 4.000 | 12.000 | 40.000 | 110.000 | 260.000 |
  | Feuerturm | 7.000 | 20.000 | 60.000 | 150.000 | 320.000 |
  | Wasserspender | 2.500 | 12.000 | 45.000 | – | – |
  | Fähigkeit (Pfeilturm) | 1.000 | 3.000 | 8.000 | 20.000 | 45.000 |
  | Besondere Fähigkeit (Pfeilturm) | 8.000 | 28.000 | 90.000 | – | – |

  Fähigkeiten kosten beim Frostturm ein Viertel mehr, beim Feuerturm die Hälfte mehr, beim Wasserspender ein Viertel weniger.

  | Mauern | Holz | Stein | Festung | Bollwerk | Zitadelle | Eisen | Stahl | Seelenstein |
  |---|---|---|---|---|---|---|---|---|
  | je Stück | 40 | 100 | 180 | 280 | 400 | 540 | 700 | 900 |
  | alle verbessern | – | 4.000 | 20.000 | 60.000 | 130.000 | 240.000 | 400.000 | 650.000 |

  - **Land:** 16 Käufe von 2.000 bis 330.000 Gold (zusammen 1.538.000). **Weitere Beete:** 3.500 bis 240.000 Gold (zusammen 989.500).
  - **Möbel und Schmuck** ab etwa 1.000 Gold kosten rund ein Viertel mehr. Kleine Sachen, Böden und Bäume kosten so viel wie vorher, Reparieren auch.
  - **Abreißen** gibt die Hälfte zurück, bei Türmen und der Goldmine ein Viertel. So verdient niemand Gold daran, etwas abzureißen, das er noch zu alten Preisen gebaut hat.
  - **Wie lange dauert das?** Alles zusammen kostet jetzt 16,3 statt 8 Millionen Gold. Das sind rund 100 statt 50 Stunden Jagen draußen, dazu kommt Gold aus Mine, Garten und Wellen. Für Stufe 10
    der Mainbase jagt man auf dem passenden Level etwa eine halbe Stunde, für Stufe 20 knapp vier Stunden.

## Teil 21 (16.67): Vier neue Türme – Gewitter, Golem, Drache, Seele

Wunsch: Es soll noch andere Türme geben, die cooler aussehen, und zwar erst ab höheren Stufen der Mainbase.

- **Vier Arten** stehen im Bauladen unter „Verteidigung“. Was noch gesperrt ist, zeigt die Karte in Grau mit der nötigen Stufe.
  - **Gewitterturm:** Kupferspule mit kreisenden Reifen. Der Blitz springt von Plünderer zu Plünderer, auf Stufe 1 auf zwei weitere, auf Stufe 5 auf fünf.
  - **Golemturm:** Ein Steinriese sitzt bis zur Hüfte im Turm, hebt einen Felsen und wirft ihn mitten in die Gruppe. Langsam, aber weit und hart.
  - **Drachenturm:** Auf dem Horst sitzt ein echter Drache: Moosdrache, Kupferdrache, Feuerdrache, schwarzer Glutdrache und goldener Sonnenwyrm. Er schaut sich um, schlägt mit den Flügeln und speit Feuer
    über alle, die vor ihm stehen.
  - **Seelenturm:** Zwischen vier steinernen Krallen schwebt eine Seele. Ihr Strahl bleibt an einem Plünderer hängen und wird immer stärker, je länger er trifft.
- **Höchstzahl je Art:** vier Gewittertürme, drei Golems, zwei Drachen, zwei Seelentürme. Sie zählen bei der Gesamtzahl der Türme mit (höchstens zwölf auf Mainbase Stufe 20).
- **Fünf Stufen**, jede mit eigenem Aussehen (seit 16.70 zwanzig Stufen mit fünf Aussehen und neuen Preisen, siehe Teil 24). In Klammern steht die nötige Stufe der Mainbase:

  | Turm (Gold je Stufe) | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | Gewitterturm | 15.000 (8) | 40.000 (10) | 95.000 (13) | 190.000 (16) | 350.000 (19) |
  | Golemturm | 25.000 (10) | 60.000 (12) | 125.000 (14) | 230.000 (17) | 400.000 (19) |
  | Drachenturm | 45.000 (12) | 95.000 (14) | 175.000 (16) | 290.000 (18) | 480.000 (20) |
  | Seelenturm | 80.000 (15) | 150.000 (16) | 240.000 (17) | 380.000 (18) | 600.000 (20) |

- **Skills:** Schussrate, Reichweite und Schaden wie bei allen Türmen, dazu eine besondere Fähigkeit in drei Schritten (ab Turmstufe 2, 3 und 5):

  | Turm | 1. Schritt | 2. Schritt | 3. Schritt |
  |---|---|---|---|
  | Gewitterturm | Weitsprung: der Blitz springt auf 2 mehr | Lähmung: jeder 3. Blitz lähmt alle Getroffenen kurz | Gewitter: jeder 6. Schuss trifft die ganze Gruppe vom Himmel |
  | Golemturm | Splitter treffen auch weiter außen | Erschütterung: Getroffene taumeln kurz | Steinhagel: jeder 6. Wurf sind fünf Felsen |
  | Drachenturm | Langer Atem: 1 Kachel weiter | Drachenglut: Getroffene brennen 4 Sekunden weiter | Sturzflug: jeder 6. Angriff fliegt der Drache über die Gruppe |
  | Seelenturm | Seelenband: der Strahl trifft 2 | Seelenfessel: Getroffene laufen viel langsamer | Seelenkraft: jeder Sieg flickt die am stärksten beschädigte Stelle |

  Sie kosten mehr als beim Pfeilturm: Gewitter 1,6-mal, Golem 1,7-mal, Drache 1,9-mal, Seele 2,1-mal so viel.
- **Wie stark?** Zwölf alte Türme auf Stufe 5 schaffen auf Mainbase 20 ohne Hilfe Welle 20, ab Welle 30 leidet das Haus. Mit den elf neuen und einem alten Turm fallen auch die größten Wellen in knapp
  zwei Minuten. Auf mittleren Stufen sind sie eine Hilfe, ersetzen die eigene Figur aber nicht.
- **Beschädigt und zerstört** hat jeder Turm eigene Bilder, die Figur verschwindet, bis er repariert ist. Drehen, Umstellen, Besuch und Gerüst mit Bauleuten gehen wie bei allen anderen.

## Teil 22 (16.68): Bauernhof und Säfte

Wunsch: Neben der Goldmine soll es noch eine andere Farm geben. Aus Möhren und Co. soll man einen Saft oder ein Essen machen können, das eine Stunde lang hilft, zum Beispiel mit mehr Erfahrung oder
Intelligenz. Dann hat das Ernten einen Sinn.

### Bauernhof

- **Aufstellen:** Bauen → „Ressourcen“, ab Mainbase Stufe 2, ein Hof je Zuhause (5 × 4 Kacheln, drehbar). Hühner legen Eier, Bienen machen Honig, Kühe geben Milch, auch wenn man nicht spielt.
  Das Lager fasst einen Tag. Antippen sammelt alles ein, auf der Karte steht auch der Ausbau.
- **Zehn Stufen**, alle zwei Stufen mit neuem Aussehen (Knüppelholz und Stroh, Bretter, Scheune, rot-weiß mit Ziegeln, Schiefer und Gold; Preise seit 16.70 siehe Teil 24):

  | Hofstufe | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | ab Mainbase | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 20 |
  | Gold | 1.000 | 3.000 | 8.000 | 18.000 | 36.000 | 70.000 | 120.000 | 190.000 | 280.000 | 400.000 |
  | Bauzeit | 10 s | 1 min | 5 min | 15 min | 45 min | 1,5 h | 3 h | 4,5 h | 6 h | 8 h |
  | Eier je Stunde | 2 | 3 | 3 | 4 | 4 | 5 | 6 | 7 | 8 | 10 |
  | Honig je Stunde | – | – | 1 | 1 | 2 | 2 | 3 | 3 | 4 | 5 |
  | Milch je Stunde | – | – | – | – | 1 | 2 | 2 | 4 | 5 | 6 |

- **Tiere:** Hühner, Hahn, Perlhuhn, Kühe, Kälbchen und Bienen laufen, picken, grasen und fliegen frei auf dem Hof (3D und 2D). Je voller das Lager, desto mehr liegt auf dem Hoftisch.
- **Verkauf** bei jedem Händler und der Fischerin: Ei 35, Honig 110, Milch 80 Gold. Mehr bringt es, daraus Säfte und Gerichte zu machen.
- **Abreißen** gibt wie bei der Goldmine die Hälfte des Kaufpreises und ein Viertel der Ausbauten zurück. Was im Lager liegt, wird zum Verkaufspreis ausgezahlt.

### Saftpresse

- **Aufstellen:** Bauen → „Ressourcen“, 2.500 Gold, 2 × 2 Kacheln, eine je Zuhause, drehbar. Antippen: Saft aussuchen, „Pressen“ (oder gleich mehrere), „Trinken“.
- **Neun Säfte.** Jeder wirkt **eine Stunde Spielzeit**. Es wirkt immer nur ein Saft, eine Mahlzeit darf zusätzlich wirken:

  | Saft | Zutaten | Wirkung |
  |---|---|---|
  | Möhrensaft | 3 Möhren | Erfahrung +8 % |
  | Kräuterlimonade | 3 Kräuterbunde | Mana +10 %, Lebensregeneration +0,3 % |
  | Sonnenbeersaft | 3 Sonnenbeeren | Intelligenz +15 |
  | Tomatensaft | 3 Tomaten | Angriff +4 % |
  | Erdbeermilch | 3 Erdbeeren, 1 Milch | Leben +6 % |
  | Kürbispunsch | 2 Kürbisse, 1 Honig | Verteidigung +6 %, Leben +2 % |
  | Goldmost | 3 Maiskolben, 1 Honig | Gold von Monstern +10 % |
  | Saft der Weisheit | 2 Sonnenbeeren, 2 Möhren, 1 Honig | Erfahrung +12 %, Intelligenz +20 |
  | Seelennektar | 2 Sonnenbeeren, 2 Erdbeeren, 1 Milch, 1 Honig | Erfahrung +15 %, Intelligenz +25, Gold von Monstern +10 % |

- **Intelligenz** hilft allen Klassen: Sie macht Fähigkeiten stärker und gibt Mana. Beim Magier, Schamanen und Nekromanten ist sie der Hauptwert, dort bringt sie am meisten.
- **Unterwegs trinken** geht im Inventar unter „Vorräte“. Säfte lassen sich verschicken und im Auktionshaus verkaufen. Vor dem Ersetzen eines Safts fragt das Spiel nach.
- **Restzeit** steht als Symbol in der Leiste mit den Wirkungen. Drei Minuten vor Schluss kommt ein Hinweis. Die Zeit läuft nur im Spiel. Im PvP helfen Säfte nicht.
- **Gerichte aus eigener Ernte** wirken seit 16.68 auch eine Stunde statt einer halben. Fünf neue Rezepte mit Eiern, Milch und Honig stehen in `docs/angeln-kochen.md`.
- **Erfolge:** Frisch gepresst (erster Saft), Saftladen (100 Säfte), Einmal alles, bitte (jeder der neun Säfte, Titel „Saftmeister“).

## Teil 23 (16.69): Upgrades, die man sieht

Wunsch: Beim Skillen stand zwar oben eine Meldung, aber im Kästchen selbst passierte nichts. Die Punkte sollen dort golden werden, und man soll sich über das Upgrade freuen.

- **Fähigkeiten der Türme:** Jede Karte hat eine Reihe Steine, für jede Stufe einen. Beim Skillen springt der nächste Stein golden auf, Funken fliegen, ein Lichtstreif läuft über die Karte und neben dem Namen
  steigt auf, was es gebracht hat („+6 %“). Dazu gibt es einen Klang, der mit jeder Stufe höher wird, und am Handy eine kurze Vibration.
- **Voll ausgebaut:** Beim letzten Stein bekommt die Karte einen goldenen Rahmen, und die Feier fällt größer aus.
- **Warten auf die nächste Turmstufe:** Die Karte bleibt farbig und zeigt mit einem Schloss, ab welcher Turmstufe es weitergeht. Bis 16.68 wurde sie direkt nach dem Skillen grau.
- **Zu wenig Gold:** Die Karte lässt sich trotzdem antippen, dann steht da, wie viel Gold noch fehlt.
- **Gebäude:** Mainbase, Goldmine, Bauernhof, Mauern und Türme zeigen auf ihrer Karte dieselbe Leiste. Jeder fünfte Stein ist größer. Wird ein Ausbau fertig, während die Karte offen ist, springt der neue Stein auf.
- Wer am Gerät „Bewegung reduzieren“ eingeschaltet hat, sieht den Stein golden werden, ohne Funken und Springen.

## Teil 24 (16.70): Deutlich teurer, alle fünf Stufen ein neuer Look, Wassertropfen

Wunsch: Stufe 10 der Mainbase für 50.000 Gold ist zu billig. Je höher etwas wird, desto teurer soll es werden, damit Gold sammeln Sinn hat. Alle fünf Stufen soll alles krasser aussehen. Und
man soll besser sehen, dass die Pflanzen Wasser brauchen.

- **Neue Preise:** Was schon steht, bleibt stehen und kostet nichts nach.

  | Stufe | Mainbase | Goldmine | Mine: Gold je Stunde |
  |---|---|---|---|
  | 2 | 800 | 1.000 | 160 |
  | 3 | 2.500 | 2.000 | 240 |
  | 4 | 6.000 | 4.000 | 340 |
  | 5 | 14.000 | 7.000 | 460 |
  | 6 | 30.000 | 12.000 | 600 |
  | 7 | 60.000 | 19.000 | 770 |
  | 8 | 110.000 | 28.000 | 960 |
  | 9 | 170.000 | 40.000 | 1.180 |
  | 10 | 250.000 | 55.000 | 1.420 |
  | 11 | 350.000 | 78.000 | 1.700 |
  | 12 | 470.000 | 105.000 | 2.050 |
  | 13 | 620.000 | 140.000 | 2.450 |
  | 14 | 800.000 | 180.000 | 2.900 |
  | 15 | 1.000.000 | 230.000 | 3.450 |
  | 16 | 1.300.000 | 300.000 | 4.050 |
  | 17 | 1.650.000 | 380.000 | 4.750 |
  | 18 | 2.050.000 | 480.000 | 5.600 |
  | 19 | 2.500.000 | 620.000 | 6.600 |
  | 20 | 3.000.000 | 800.000 | 8.000 |

  | Turmstufe | Pfeil | Frost | Feuer | Wasser | Gewitter | Golem | Drache | Seele |
  |---|---|---|---|---|---|---|---|---|
  | 1 | 1.500 | 4.000 | 7.000 | 2.500 | 20.000 | 30.000 | 50.000 | 90.000 |
  | 2 | 2.200 | 5.400 | 9.500 | 4.000 | 23.000 | 34.000 | 56.000 | 100.000 |
  | 3 | 3.200 | 7.500 | 12.000 | 6.000 | 27.000 | 40.000 | 65.000 | 110.000 |
  | 4 | 4.800 | 10.000 | 17.000 | 9.500 | 32.000 | 46.000 | 70.000 | 120.000 |
  | **5** | 7.000 | 14.000 | 22.000 | 15.000 | 36.000 | 52.000 | 80.000 | 130.000 |
  | 6 | 9.500 | 18.000 | 28.000 | 21.000 | 44.000 | 60.000 | 95.000 | 150.000 |
  | 7 | 13.000 | 24.000 | 36.000 | 29.000 | 52.000 | 75.000 | 110.000 | 170.000 |
  | 8 | 18.000 | 30.000 | 46.000 | 40.000 | 60.000 | 90.000 | 130.000 | 190.000 |
  | 9 | 24.000 | 40.000 | 58.000 | 54.000 | 75.000 | 100.000 | 150.000 | 210.000 |
  | **10** | 32.000 | 52.000 | 75.000 | 75.000 | 90.000 | 120.000 | 180.000 | 240.000 |
  | 11 | 42.000 | 65.000 | 90.000 | – | 110.000 | 150.000 | 210.000 | 270.000 |
  | 12 | 54.000 | 80.000 | 110.000 | – | 130.000 | 170.000 | 240.000 | 320.000 |
  | 13 | 70.000 | 100.000 | 140.000 | – | 150.000 | 200.000 | 280.000 | 360.000 |
  | 14 | 85.000 | 120.000 | 160.000 | – | 180.000 | 240.000 | 320.000 | 400.000 |
  | **15** | 110.000 | 150.000 | 200.000 | – | 220.000 | 280.000 | 380.000 | 460.000 |
  | 16 | 130.000 | 180.000 | 240.000 | – | 260.000 | 320.000 | 440.000 | 520.000 |
  | 17 | 160.000 | 210.000 | 280.000 | – | 300.000 | 380.000 | 500.000 | 600.000 |
  | 18 | 190.000 | 250.000 | 320.000 | – | 360.000 | 440.000 | 580.000 | 700.000 |
  | 19 | 230.000 | 300.000 | 380.000 | – | 420.000 | 520.000 | 650.000 | 800.000 |
  | **20** | 280.000 | 360.000 | 450.000 | – | 500.000 | 600.000 | 750.000 | 900.000 |

  | Alle Mauern verbessern | Stein | Festung | Bollwerk | Zitadelle | Eisen | Stahl | Seelenstein |
  |---|---|---|---|---|---|---|---|
  | Gold | 8.000 | 45.000 | 150.000 | 350.000 | 700.000 | 1.300.000 | 2.200.000 |

  | Stufe | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Bauernhof | 1.000 | 4.000 | 15.000 | 40.000 | 90.000 | 180.000 | 320.000 | 500.000 | 750.000 | 1.100.000 |
  | Fähigkeit (Pfeilturm) | 1.200 | 4.500 | 18.000 | 50.000 | 120.000 | – | – | – | – | – |
  | Besondere Fähigkeit (Pfeilturm) | 12.000 | 55.000 | 180.000 | – | – | – | – | – | – | – |

  - **Gleich geblieben:** ein einzelnes Mauerstück, Tore, Reparieren, Land, Beete, Möbel und Schmuck, dazu die Bauzeiten von Mainbase, Mine, Mauern und Hof.
  - **Die Goldmine bringt mehr:** ab Stufe 3 etwas, auf Stufe 20 8.000 statt 5.000 Gold in der Stunde.
  - **Wie lange dauert das?** Auf dem Level, ab dem es die Stufe gibt, jagt man für Mainbase 5 rund eine Viertelstunde, für Stufe 10 gut zwei Stunden, für Stufe 15 gut sechs und für Stufe 20 knapp
    fünfzehn. Alles zusammen kostet rund 99 statt 29 Millionen Gold (mit den vier besonderen Türmen und dem Hof). Dazu kommt Gold aus Mine, Garten, Hof und Wellen.
  - **Abreißen** rechnet bei Türmen, Fähigkeiten, Goldmine und Bauernhof weiter mit den Preisen bis 16.69 und gibt davon ein Viertel zurück. Sonst bekäme jemand mehr heraus, als er damals
    bezahlt hat. Die Mainbase gibt wie immer die Hälfte des wirklich bezahlten Goldes zurück.
- **Türme haben zwanzig Stufen**, der Wasserspender zehn. Jede Stufe macht den Turm ein kleines Stück stärker, auf 5, 10, 15 und 20 bekommt er ein neues Aussehen und einen neuen Namen.
  - **Alte Türme** stehen gleich an der passenden Stelle: aus Stufe 1 bis 5 wird Stufe 1, 5, 10, 15 und 20, mit den neuen Modellen. Kraft und Fähigkeiten bleiben gleich, auch ein laufender Ausbau zählt richtig weiter.
  - **Nötige Mainbase:** Sie steigt gleichmäßig von Aussehen zu Aussehen. Beim Pfeilturm zum Beispiel Stufe 5 ab Mainbase 3, Stufe 10 ab 7, Stufe 15 ab 11, Stufe 20 ab 15.
  - **Bauzeit:** 10 Sekunden bis 2 Stunden, früher waren es für fünf Stufen 10 Sekunden bis 1 Stunde.
  - **Besondere Fähigkeit:** die drei Schritte ab Turmstufe 5, 10 und 20, das ist dieselbe Stelle wie vorher.
- **Alle fünf Stufen ein neuer Look:** Mainbase und Türme auf 5, 10, 15 und 20, Goldmine auf 5, 9, 13 und 17, Bauernhof auf 3, 5, 7 und 9, Mauern mit jeder Stufe.
  - **Neu gebaut** sind sieben Gebäude und die vierte Mauer. Vorher sah jede Form aus wie die davor mit etwas mehr Schmuck, jetzt ist jede ein eigenes Bauwerk:

    | | Stufe 1 | Stufe 5 | Stufe 10 | Stufe 15 | Stufe 20 |
    |---|---|---|---|---|---|
    | Frostturm | Feldsteine im Schnee, Astgabel mit Kristall | bereifter Rundturm mit Eisenklauen | Schaft aus blauem Eis, oben eine Eisblüte | Schieferturm, vom Gletscher gesprengt, mit gefrorener Welle | Eispalast mit vier Ecktürmen |
    | Feuerturm | rußiger Turm mit Eisenkorb | Basalt mit Glut in den Fugen und Hörnern | Basaltsäulen, an denen Lava herabläuft | Klauen aus Obsidian um einen glühenden Kern | Krater mit Lavasee und goldenen Drachenköpfen |
    | Gewitterturm | Fachwerk mit Drahtspule | blauer Schiefer mit Kupferbändern | grünes Kupferdach, Röhren voller Blitz | genieteter Stahl mit vier Masten | Marmor und Gold mit Zackenkrone |
    | Golemturm (neu seit 16.71) | Turm aus Feldstein, dicke Eckzinnen, Moos | hölzerner Wehrgang oben, Laufrad und Kran am Fuß | Sandstein mit Steinköpfen und Augen aus Jade | achteckiger Stahlturm mit Zahnrädern, Schloten und Ketten | Marmorturm mit Goldbändern, zwei Ecktürmen und Feuerschalen |
    | Drachenturm | Felsnadeln mit wildem Nest | Mauer am Fels, Holzbühne mit Pfählen | Rippen eines Riesen um den Horst | schwarzer Basalt mit Drachenköpfen | goldener Drache um den Turm, oben der Schatz |
    | Seelenturm | schiefer Obelisk | Rippen und zwei steinerne Wächter | gotischer Turm mit leuchtenden Fenstern | dunkle Feste mit Kristallspitzen | Amethyst und Gold mit Kristallflügeln |

    | Goldmine | Stufe 1 | Stufe 5 | Stufe 9 | Stufe 13 | Stufe 17 |
    |---|---|---|---|---|---|
    | | Rundholz mit Brettdach | Feldstein mit Schindeldach | Tor mit Treppengiebel und rotem Dach | Stahlhalle mit Schornsteinen | Tempel aus Marmor mit goldener Kuppel |

    Das **Bollwerk** (vierte Mauer) hat angespitzte Bohlen mit Eisenbändern und Dornen vor dem Stein, Schieferdächer auf den Pfeilern und ein Fallgitter im Tor. Bis 16.69 sah es der
    Festungsmauer zum Verwechseln ähnlich. Pfeilturm, Wasserspender, Mainbase, Hof und die übrigen Mauern unterschieden sich schon deutlich genug.
  - **Vorschau:** Auf der Karte steht mit Bild, wie das nächste Aussehen wird („Neuer Look ab Stufe 10 · Wehrturm“). Bringt schon die nächste Stufe den neuen Look, leuchtet die Zeile golden.
  - **Leiste:** Die großen Steine stehen genau bei den Stufen mit neuem Look.
  - **Wenn er da ist:** „Neuer Look!“ groß im Bild, dreimal Goldfunken über dem Gebäude und die große Feier in der Leiste.
- **Wasser deutlich sichtbar:** Pflanzen wachsen weiter nur mit Wasser (Teil 20). Neu ist, dass man es sofort sieht:
  - Über jedem trockenen Beet hüpft ein großer **Wassertropfen**.
  - Am Handy erscheint unten rechts ein blauer Knopf **„Gießen ×4“** mit der Zahl der trockenen Beete, am PC „Beete gießen (4)“ im Kasten „Dein Zuhause“. Ein Tipp gießt alle auf einmal. Ist alles feucht,
    verschwindet er wieder.
  - In der 2D-Ansicht lagen die Schilder dicht stehender Beete übereinander. Dort steht jetzt nur noch die Zeit, bei trockenen nur der Tropfen.

## Teil 26 (17.07): Sterne je Welle, Truhen und Bestenliste

Wunsch: etwas, für das man gern wiederkommt. Je heiler das Zuhause bleibt, desto mehr Sterne bringt eine Welle.

- **Drei Sterne je Welle**, jeder mit eigener Bedingung:
  1. Welle abgewehrt.
  2. Die Mainbase hat am Ende noch mindestens 50 % Leben.
  3. Nichts ist zerstört: keine Mauer, kein Tor, kein Turm, kein Beet zertrampelt. Was schon vorher Schutt war, zählt nicht.
- **Man sammelt sie einzeln.** Was eine Welle einmal gebracht hat, bleibt. Fehlende Sterne lassen sich jederzeit nachholen, das Fenster „Wellen“ zeigt dafür alle geschafften Wellen (vorher nur die letzten 60).
- **Alte Stände:** Für jede Welle, die vor 17.07 geschafft war, steht der erste Stern schon da.
- **Truhen:** Hat eine Welle zum ersten Mal alle drei Sterne, gibt es eine Truhe. Truhen warten, bis man sie öffnet, und verfallen nicht. Was drin ist, entscheidet sich beim Öffnen, das Gold richtet sich nach der Stufe, mit
  der man die Truhe bekommen hat.

  | Truhe | gibt es für | Inhalt |
  |---|---|---|
  | Sternentruhe (blau) | drei Sterne in einer Welle | Gold wie für die neue Welle, 3–5 Samen, in jeder dritten ein einfacher Saft |
  | Große Sternentruhe (rot) | drei Sterne in jeder fünften Welle | Gold mal 2,5, 6–8 Samen, ein guter Saft, dazu 1–2 Verstärkungen oder 2–5 Seelensplitter |
  | Tagestruhe (braun) | alle drei Aufgaben eines Tages (Teil 27) | Gold wie 60 Monster, 3–5 Samen, in jeder zweiten ein Saft |
  | Wochentruhe (grün) | sieben geschaffte Tage (Teil 27) | Gold wie 250 Monster, 10 Samen, Seelennektar und ein zweiter guter Saft, 6 Seelensplitter, ein Erfahrungsring (ab Stufe 80 ein Ätherkern) |

- **Nach der Welle** springen die Sterne auf einer Karte nacheinander auf, darunter Gold und Erfahrung, die Truhe und die Knöpfe „Reparieren“, „Nochmal“ und die nächste Welle. Fehlt ein Stern, steht da, warum („3 zerstört“).
- **Während der Welle** sieht man drei kleine Sterne (am Handy als Schild oben, am PC im Kasten). Fällt etwas, erlischt der Stern sofort, und im Chat steht, woran es lag.
- **Gäste** sehen nach der Welle, wie viele Sterne es gab.
- **Bestenliste:** neuer Reiter „Sterne“ mit allen Sternen und der höchsten geschafften Welle, zu öffnen auch mit dem Pokal im Fenster „Wellen“. Bei gleich vielen Sternen zählt die höchste Welle.

## Teil 27 (17.07): Tagesaufgaben für zu Hause

- **Jeden Tag drei kleine Aufgaben:** eine aus dem Garten, eine für die Wellen, eine vom Bauen und Sammeln. Es kommt nur, was mit dem eigenen Zuhause geht, und möglichst nichts vom Vortag.

  | Gruppe | Aufgabe | Ziel |
  |---|---|---|
  | Garten | Beete ernten | jedes Beet zweimal, 3 bis 20 |
  | Garten | eine schnelle Sorte ernten | so viel, wie alle Beete einmal geben, 5 bis 30 |
  | Garten | Beete bepflanzen | jedes Beet zweimal, 4 bis 16 |
  | Wellen | eine Welle abwehren | 1 |
  | Wellen | Sterne holen | 3, auch in schon geschafften Wellen |
  | Wellen | Plünderer besiegen | etwas mehr als eine Welle, 20 bis 150 |
  | Bauen und Sammeln | etwas bauen oder verbessern | 1 |
  | Bauen und Sammeln | Gold aus der Goldmine holen | was sie in zweieinhalb Stunden bringt |
  | Bauen und Sammeln | Eier, Honig oder Milch holen | was der Hof in zweieinhalb Stunden bringt |
  | Bauen und Sammeln | Säfte pressen, Gerichte kochen | je 2 |
  | Bauen und Sammeln | im eigenen Bett ausruhen | 1 |

- **Lohn:** Jede Aufgabe gibt sofort Gold wie 25 und Erfahrung wie 12 Monster der eigenen Stufe. Für alle drei gibt es die Tagestruhe.
- **Wochentruhe:** Nach sieben geschafften Tagen. Die Tage müssen nicht hintereinander liegen; wer Pause macht, verliert nichts.
- **Tauschen:** Eine Aufgabe am Tag darf man gegen eine andere tauschen.
- **Wo:** am Handy ein schmales Schild oben neben der Mainbase („Aufgaben 1/3“, kurz auch der Fortschritt: „Möhren 15/20“), am PC drei Zeilen im Kasten „Dein Zuhause“. Antippen öffnet das Fenster. Sind alle drei geschafft,
  verschwindet das Schild bis zum nächsten Tag.
- **Neue Aufgaben** kommen um Mitternacht (Uhr des Geräts, wie die Tagesbelohnung).

## 16.55: Haus-Knopf an der Karte, Freunde einladen

- **Haus-Knopf:** Ab Stufe 10 sitzt unten rechts auf dem Rand der kleinen Karte ein runder Knopf mit einem Haus (am Handy
  und am PC). Antippen reist nach Hause, genau wie der Reiter „Zuhause“ im Charakterfenster. Im Tal (eigenes oder zu
  Besuch) wird der Knopf grün und führt wieder hinaus, dorthin, wo man losging. Was gerade nicht geht (Kampf, Arena,
  Turm, Duell …), steht im Chat. Technik: `zhKartenKnopf` (aus `zhTick`), Lage aus `#minimap` (`offsetLeft/Top`, ohne
  die Skalierung aus „HUD anpassen“), Klicks gehen nicht an die Karte weiter.
- **Freunde einladen:** In der Freundesliste (Taste G → Freunde) steht neben jedem Freund, der im Kanal ist, „Einladen“.
  Das geht auch ohne gemeinsame Gruppe: Man geht selbst nach Hause, der Freund bekommt dieselbe Einladung wie bei
  „Gruppe einladen“ (`zhb`). Gast und Gastgeber lassen Besuch zu, wenn der andere in der eigenen Gruppe **oder** in der
  eigenen Freundesliste steht (`zhDarf`). Wer niemanden mehr davon ist, muss nach kurzer Zeit wieder hinaus. Je Freund
  höchstens eine Einladung alle 10 s; warum es nicht geht, steht im Fenster.

## Technik

(Lage, Bau und die festen Plätze der Teile 1, 2, 5 und 6 sind seit 16.57 abgelöst, siehe „Technik Teil 11“.)

- **Lage:** 16 Täler im Fels unter den Gildenhallen, zwei Reihen zu acht (`ZH`: Kacheln x 1094–1566, y 1290–1388;
  vorher war dort nur Fels, geprüft über die ganze Karte). Jedes Feld 52 × 44 Kacheln, 60 bzw. 54 Kacheln Abstand.
- **Welches Tal:** aus dem Namen der Figur (FNV-Prüfsumme modulo 16, seit 17.03 `zhWunsch`); ist dort schon jemand
  daheim, ein freies (siehe „Jeder hat sein Grundstück für sich“ in „Technik Teil 11“).
- **Bau:** `zhBuild` über `generateWorld` (wie die Hallen der Turnierarena und die Gildenhallen): Wiese als
  abgerundetes Rechteck mit welligem Felsrand (`zhInPlot`), Nische mit dem Tor im Süden, Weg zur Haustür, Gassen zu
  Teich und Garten (`townLane`), das Haus über `placeHouse` und `world.houses`, Bäume als `OBJ.TREE`/`OBJ.BLOSSOM`,
  Schmuck als Props. Eigenes Gebiet `zuhause` (Zone, Stimmung `MOOD3.zuhause`, grüner Felsrand), auf der kleinen Karte
  als eigener Bereich (`mapAreaAt`).
- **Hausteich:** `anGewaesser` (angeln.js) gibt außerhalb der Karten für Wasser in einem Tal das Gewässer `teich`
  zurück; die Arten stehen in `AN_FISCHE`. Seit 16.48.1 lässt auch `anKann` das Angeln im Tal zu (`zhSlotAt`);
  vorher brach die Prüfung dort ab, weil `mapOfTile` außerhalb der Weltkarten nichts findet.
- **Spielstand:** `p.zuhause = { ret: { x, y }, tipp: 1, n, tro, st, beet, wahl, ernten, gast, wirt }` (Rückweg, Hinweis
  gezeigt, Heimkehren; Trophäen und Rüstungsständer seit Teil 2, Beete seit Teil 3, Besuche seit Teil 4), in `SAVE_FIELDS`. `zhState` bereinigt alles beim Lesen.
- **Tod im Tal** (dort gibt es keine Monster): Wiederbeleben am Rückweg (`villageSpawn`).
- **Keine Dungeon-Risse im Tal** (seit 16.48.2): `updateRifts` (quests.js) öffnet Risse nur auf den Weltkarten
  (`mapOfTile`); vorher konnte sich im Tal ein Riss öffnen, weil dort jede Stelle als „gleiche Karte“ galt.
- **Haustür ohne Flackern** (seit 16.49.1): Die Schwelle in `house3Open` (drei-welt.js) liegt 2 cm über dem
  Dielenboden (Oberseite 0,08). Vorher lagen beide Oberseiten auf 0,06 und überdeckten sich auf 30 cm, deshalb
  flackerte an jeder Haustür ein Streifen (Z-Fighting), innen, durch die offene Tür und von oben. Gilt für alle
  begehbaren Häuser.
- **Kein Blitzen im Garten** (seit 16.49.2): Pflanzen und Statuen haben in 3D einen festen Schlüssel je Beet bzw.
  Sockel (`zhpfl:<Tal>:<Beet>`, `zhtro:<Tal>:<Sockel>`). Vorher legte `zhShowUpdate` bei jeder Änderung (ein Beet
  wächst) alle Einträge neu an, und jeder bekam über `entityKey` einen neuen Zufallsschlüssel. Weil `actorFor` je Bild
  nur `NEW3_PER_FRAME` neue Figuren baut, fehlten manche Beete für ein Bild. Ist die Figur eines neuen Stands noch
  nicht gebaut, zeigt `zhPflanze3` so lange die alte (`zh.pfl3`).

### Technik Teil 2

- **Trophäen:** `zhBosse()` (die ersten neun aus `raidBossList()`), `p.zuhause.tro` (Monsterarten, höchstens 40),
  übernimmt `p.quests.raidsDone`. `questEvent` ist umhüllt: Ein Sieg über einen der neun merkt die Trophäe
  (`zhTroAdd`).
- **Sockel:** Prop `zhsockel` (2D `PROP_ART`, 3D `PROP3`, Schattenbild `PROP_CASTER3`), Lage aus `zhSockel(s)` (Bogen
  auf einer Ellipse um den Hof, Blick zu einem Punkt südlich davon), blockieren wie Säulen. Der Hof selbst ist
  `G.FLAGSTONE` (`zhHof`), eine Gasse führt vom Weg hinüber.
- **3D-Statuen:** `zhStatue3` über `V3.extra` während `v3SyncActors` (wie die Begleiter): Figur aus `monsterBuild`
  unter eigenem Modellschlüssel `zhtro:<Art>`, Ruhestand (`resetBones`), Material `zhBronze3` (Toon-Material, die
  Farbe zählt nur als Helligkeit), Schein, Aura und Funken aus, verkleinert auf einen Kasten von 1,35 × 1,3 Einheiten,
  auf 0,62 Einheiten Sockelhöhe.
- **2D-Statuen:** `zhStatueSprite` (Bild aus `monsterSprite`, höchstens 31 px hoch, getönt, gemerkt über `getSprite`),
  in der Szene als `worldObj: 'zhtro'` (`collectScene`, `drawWorldObject`), im Pixel- und im feinen Stil.
- **Puppe:** eine Spielerfigur ohne Bewegung (`zhPuppeFig`: `remote`, `zhPuppe`), Aussehen mit `look.puppe`
  (figuren.js: Holzhaut `PUPPE_HAUT`, keine Augen; drei-figuren.js: kein Gesicht `face3`, keine Ohren), Glatze, ohne
  Bart. Die Ausrüstung kommt aus `p.zuhause.st = { k: { Platz: Garderoben-Schlüssel }, at }` über `gdLies`/`gdTeil`
  (garderobe.js). 3D über `V3.extra` mit stehender Zeit, 2D über `collectScene`/`drawPlayer`, ohne `drawLabel`. Der
  Holzfuß ist das Prop `zhpuppe`.
- **Aktualisieren:** `zhShowUpdate` (viermal je Sekunde aus `zhTick`, nur im eigenen Tal – seit Teil 4 auch zu Besuch,
  dann mit dem Stand des Gastgebers –, neu gebaut nur bei
  Änderung von Trophäen, Puppe, Klasse, Weg oder Aussehen).

### Technik Teil 3

- **Garten:** `ZH.beete` (Spalten, Reihen, Breite, Fläche der Erdwege, Lage der Kochstelle), `zhBeetAt(s, i)` (Kacheln
  und Mitte), `zhGemuese` (Erdwege, `G.PATH`, vor dem Blumengarten). In `zhBuild`: je Beet drei blockierte Kacheln und
  das Prop `zhbeet` (2D `PROP_ART`, 3D `PROP3` eine Viertelkachel nach Süden versetzt, kleines Schattenbild
  `PROP_CASTER3`), die Kochstelle als NPC `kochstelle` wie in angeln.js (Kochen, Bild und 3D-Modell aus kochen.js).
- **Saatgut und Zustand:** `ZH.saat`/`ZH.saatBy` (Ernte-Zutat, Menge, Minuten, Preis). `p.zuhause.beet` = sechs Plätze
  `{ c, t, m }` (Saatgut, Zeitpunkt der Saat in ms, Reife gemeldet) oder `null`; `zhBeetPruefen` (aus `zhState`)
  wirft Unbekanntes hinaus und setzt Saaten aus der Zukunft (zurückgestellte Uhr) auf jetzt. `zhBeetStand(b, now)`:
  Anteil, Stufe (unter 20 % Saat, unter 55 % Keimling, sonst halb, ab 100 % reif), Restzeit.
- **Säen und Ernten:** `zhSaeen`, `zhErnten` (Zutat über `fangAdd`, 20 % eins mehr, Zähler `ernten`), `zhAllesErnten`,
  `zhAllesSaeen`, Klicks aus Reiter und Anzeige über `zhGartenKlick`. `zhBeetNahe` (Abstand der Füße zum Beet höchstens
  0,9 Kacheln) für die Anzeige oben links.
- **Takt:** `zhGartenTick` einmal je Sekunde aus `zhTick` (überall, nicht nur im Tal): Reife melden, im offenen Reiter
  Restzeit und Balken (`data-zh-rest`) weiterzählen, bei neuer Reife neu zeichnen.
- **Pflanzen** (seit 16.54 neu in `js/zuhause-pflanzen.js`, siehe Technik Teil 10)**:** `zhShowUpdate` nimmt Saatgut und Stufe je Beet in seinen Schlüssel. 3D über `V3.extra` (`zhPflanze3`,
  feste Figur `zhPflanzeBuild3` je Saatgut und Stufe unter `zhpfl:<Saat>:<Stufe>`, drei Pflanzen je Beet, auf
  Erdhöhe 0,18), 2D als `worldObj: 'zhpfl'` direkt nach dem Beet (`zhPflanzeSprite`, `ZH_PFL2D`).
- **Küche:** Zutaten `moehre`, `zwiebel`, `kartoffel`, `sonnenbeere`, `kuerbis` in `FANG` (Bilder `FANG_KUNST`:
  `moehre`, `zwiebel`, `kartoffel`, `beere`, `kuerbis`, dazu `kuchen` für den Kuchen). Rezepte mit `garten: 1` in
  `KOCH_REZEPTE`/`KOCH_BY_ID` (Verkaufswert `15 + Stufe × 1,5`), danach `KOCH_REZEPTE` nach Kochstufe sortiert. Der
  Wert von „Feinschmecker“ (`ERFOLG_BY_ID.kochrezepte.val`) lässt `garten` und `ruf` aus. `kochFeuer` ist umhüllt:
  im Tal (außerhalb der Karten) nur der Hinweis auf die Kochstelle.

### Technik Teil 4

- **Nachrichten** über `netSocial` (über den Host weitergereicht); `onSocial` ist für `/^zh[bfd]$/` umhüllt
  (`zhOnSocial`): nur von Mitgliedern der eigenen Gruppe (`inMyParty`), Absender aus der Verbindung (`netSenderName`),
  nicht von Blockierten (`isBlocked`).
  - `zhb` Einladung (Gastgeber → Mitglied; nur von Figuren ab Stufe 10, je Gastgeber eine offene Einladung),
  - `zhf` Bitte um den Stand (Gast → Gastgeber; beim Ankommen und alle 4 s, bis der Stand da ist),
  - `zhd` Stand (Gastgeber → Gast): `{ tro: [Monsterart oder '' je Sockel], st: { Platz: Schlüssel } oder 0,
    beet: [[Saatgut, Restzeit in s] oder 0 je Beet] }` – Restzeit statt Zeitpunkt, damit eine falsch gehende Uhr
    nicht stört.
- **Prüfung beim Gast** (`zhStandBekommen`): nur vom Gastgeber des laufenden Besuchs; Trophäen nur Endbosse aus
  `RAID_BOSSES`/`RAID_BOSSES_SCHATTEN` (höchstens neun), Puppe nur Schlüssel, die `gdLies` für genau diesen Platz
  annimmt, Beete nur bekanntes Saatgut (eigene Eigenschaft von `ZH.saatBy`) mit Restzeit zwischen 0 und der
  Wachstumszeit.
- **Gastgeber** (`zh.gaeste`: Name → pid, Zeitpunkt der Bitte, letzte Antwort, Kennung): `zhGastBittet` antwortet
  sofort (höchstens alle 1,5 s), `zhBesuchTick` schickt jede Sekunde neu, wenn sich die Kennung (Trophäen, Schlüssel,
  Saatgut und Zeitpunkt der Saat) geändert hat, sonst alle 30 s. Ein Gast fällt aus der Liste, wenn er nicht mehr im
  Kanal oder in der Gruppe ist oder 10 s nach der Bitte nicht mehr im Tal steht; höchstens acht Gäste.
- **Gast** (`zh.besuch = { name, s, pid, dat, body, ask, aus }`): `zhQuelle(p, B)` liefert `zhShowUpdate`, `zhNahe` und
  `zhBeetNahe` den Stand des Gastgebers statt des eigenen; die Puppe (`zhPuppeFig(body, stk, s)`) bekommt Klasse, Weg,
  Stufe und Aussehen der Figur des Gastgebers, wie sie im Kanal ankommt (`zhKoerper`). `zhBlock(p, true)` prüft ohne
  Mindeststufe, `zhLeave` beendet den Besuch; nach dem Neuladen findet `zhBesuchTick` den Gastgeber unter den
  Freunden und Gruppenmitgliedern im Kanal (seit 17.03 über `rp.zhPl`, also wo er wirklich daheim ist).
- **Prüfung im Spiel** ohne zweiten Spieler: `net.mode` auf `host` ohne Verbindungen, eine Mitspielerin als Eintrag in
  `net.players`, `netSocial` abgefangen, Nachrichten direkt über `onSocial` (3D und 2D).

### Technik Teil 5

- **Daten:** `ZH.deko` (Plätze mit Stücken: `kind` für `FURN3`/`FURN2`, `g`, `preis`, `ws`/`gs`; drinnen `drin` als
  Lage im Haus, `nah` und beim Bett `r` = halbe Breite und Länge, ab deren Rand gemessen wird), `ZH.dkPlatz`,
  `ZH.dkKauf`, `ZH.dekoAussen` (Anker draußen und belegte Kacheln; der Zierbrunnen braucht vier Kacheln und steht
  etwas weiter südöstlich), `ZH.wohn`, `ZH.ruhe`, `ZH.gstufe`/`ZH.gstufeNeu`, `gxp` je Saatgut in `ZH.saatBy`.
- **Spielstand** `p.zuhause`: `dk` (Platz → Stück, ohne Eintrag die Grundausstattung), `hab` (gekaufte
  `Platz:Stück`), `wsMax` (höchste erreichte Wohnstufe), `gxp`, `ruhe` (Sekunden), `ruheS` (Wohnstufe beim Ausruhen),
  je Beet zusätzlich `d` (Wachstumszeit in Minuten beim Säen). `zhDekoPruefen` (aus `zhState`) wirft Unbekanntes und
  nicht Gekauftes hinaus und hält alles in den Grenzen; `beet` hat jetzt acht Plätze.
- **Möbel:** weiter aus `HOUSE_ROOMS.heim.furn`. `zhFurnFor(s)` baut je Tal die Liste aus der Einrichtung; die Hüllen
  um `house3Open` (3D), `collectWorldObjects`, `houseRoomSprite` (Schlüssel mit Tal und Einrichtung) und
  `drawHouseInside` (2D) setzen sie kurz ein und stellen danach die Grundliste wieder her (`try`/`finally`). Neue
  Möbel in `FURN3` und `FURN2` (`zh…`), hohe 2D-Bilder mit eigenem Rahmen (`ZH_FURN2_GROSS`), Teppiche in 2D im
  Raumbild (`ZH_TEPPICH2`), Schein von Kerzen und Kessel in 2D (`ZH_GLOW2`).
- **Draußen:** Kübel, Schmuck und Beetrahmen sind Props in `w.props` (gemerkt in `w.zhProps[s]`). `zhDekoAnwenden`
  (aus `zhShowUpdate`) stellt sie nach der Einrichtung um: Kübel und Beetrahmen über `roof`, Schmuck als Prop
  `zhdeko` (`roof` = Stück, 3D `ZH_DEKO3` über `PROP3.zhdeko`, 2D `ZH_DEKO2` über `PROP_ART.zhdeko`).
  `zhDekoBlocker` setzt belegte Kacheln auf `OBJ.PILLAR` (nur freie) und schiebt die Figur bei Bedarf heraus. In 3D
  baut `zhRebake3` nur die betroffenen Blöcke neu: hängt der Block in der Szene, gleich (`objectJob` bis zum Ende,
  Tausch, Speicher über `zhBytes3` neu gezählt – nach dem Hochladen sind die Listen freigegeben), sonst wird sein
  Inhalt verworfen und beim nächsten Laden neu gebaut; ein laufender Ladeauftrag für denselben Block wird verworfen.
- **Stufen:** `zhGemuet(p)` (Stücke, Puppe, Trophäen), `zhWs`, `zhGs`, `zhWohnPruefen` (aus `zhGartenTick` und nach
  dem Einrichten), `zhGartenXp` (aus `zhErnten`), Wirkung über `zhWachsK`, `zhErtragPlus`, `zhGutChance`,
  `zhBeeteFrei`, `zhRahmen`. Gesperrte Beete (`zhBeetAbStufe`) nehmen keine Saat an, `zhAllesSaeen` sät nur in offene.
- **Ausgeruht:** `zhAusruhen` (nur im eigenen Tal, nicht als Gast), Hüllen um `playerStats` (`maxHp` über `bonusHp`)
  und `gainXp`; der Zähler läuft je Sekunde nur bei laufendem Spiel und sichtbarer Seite; Symbol `buff-ruhe` in
  `#buffList` über eine Hülle um `ui.update`.
- **Anzeige oben links:** `zhPlatzNahe` (Platz vor der Figur, drinnen nur im Haus); Sockel und Puppe gewinnen nur,
  wenn sie deutlich näher sind (unter 0,7 des Abstands zum Platz) – das Bett steht gleich neben dem Rüstungsständer.
- **Besuch:** `zhd` schickt dazu `dk`, `gs`, `ws` und je Beet die Wachstumszeit; `zhStandBekommen` nimmt nur
  bekannte Plätze und Stücke, Stufen in den Grenzen und Restzeiten bis zur Wachstumszeit.
- **Prüfung im Spiel** (3D und 2D): Kauf mit Rückfrage, Sperren nach Stufe, Rückkehr zur Grundausstattung ohne
  Kosten, Blocker des Brunnens, Beete 7 und 8, Gartenstufe, Wohnstufe, Ausruhen und Erfahrung, Besuch, Prüfung des
  Spielstands; Bilder je Einrichtung (Holz, Stein, edel und Grundausstattung).

### Technik Teil 6

- **Datei:** `js/zuhause-bau.js` (nach `js/zuhause.js`): Saaten, Rezepte, Pflanzen, Schmuck, Ernte-Flug, Bauen-Modus.
- **Lage:** `Z.lage = { b0..b11, k0, k1, schmuck, beetrand, zier1..3: [tx, ty] }` (Kachel links oben, vom Talmittelpunkt
  aus), geprüft in `zhLagePruefen`. `zhTeile(s, dk, plus)` liefert je Stück Größe und belegte Kacheln (Beet 3 × 1,
  Kübel und Schmuck 1 × 1, Brunnen 2 × 2). `zhLageAufloesen` legt vor dem Aufstellen fest, wo jedes Stück steht:
  ist sein Platz nicht frei (`zhKachelFrei`), sucht `zhLageSuchen` spiralförmig den nächsten freien. Das Ergebnis steht
  in `w.zhLage[s]`; im eigenen Tal wird eine Verschiebung in `Z.lage` übernommen. Die Kennung in `w.zhSig[s]` hängt an
  der übergebenen Lage, darum gibt es beim Besuch keine Schleife.
- **Sperren:** `zhSperrenLoesen` hebt die alten `OBJ.PILLAR` des Tals auf, `zhDekoBlocker` setzt sie auf alle belegten
  Kacheln (nur wo `obj` frei ist) und schiebt die Figur heraus. `zhDecoFrei` blendet Bodendeko unter Stücken aus
  (`w.deco` aus `w.zhDeco0`), baut die 3D-Blöcke neu und löscht die 2D-Bodenstücke im `chunkCache`.
- **Bauen-Modus (`ZHB`):** Zeigerereignisse am Fenster in der Einfangphase; trifft der Druck kein Stück (oder nicht die
  Spielfläche), geht er normal ans Spiel. Das gegriffene Stück wird über `w.zhVersteckt` ausgeblendet und als Geist
  gezeigt (3D: `tplProp` → `Bake3` mit Tönung, 2D: `propSprite`). Gitter als Canvas (16 Pixel je Kachel): in 3D als
  Fläche knapp über dem Boden, in 2D über eine Hülle um `drawDuelArena`. Nur im eigenen Tal, nicht als Gast und nicht im
  Wächter-Modus.
- **Beete bauen:** `ZH.beete.kauf` (Gartenstufe und Preis je Beet), `zhBeetBauen`, gezählt in `Z.plus` (0–4);
  `zhBeetDa(i, plus)` sagt, ob Beet `i` steht, `zhBeetOffen` zusätzlich, ob es schon offen ist.
- **Besuch:** `zhd` schickt `lage` und `plus` mit; der Gast stellt die Stücke an dieselben Stellen.
- **Prüfung im Spiel** (3D und 2D): Grundstellung bleibt erhalten (kein Stück wird beim ersten Laden verschoben),
  keine fremden Stücke auf freien Kacheln, Ziehen mit der Maus auf einen freien Platz (Lage gespeichert, im Besuchsstand
  enthalten) und auf einen belegten (bleibt stehen), Beete 9–12 bauen, alle zehn Saaten reif und wachsend, Ernte mit
  Früchte-Flug, Nahbilder aller Schmuckstücke.

### Technik Teil 7

- **Datei:** `js/zuhause-ueberfall.js` (nach `js/zuhause-bau.js`).
- **Stand:** `Z.mauer = [[ox, oy, t]]` (t 1 = Tor), `Z.ms` (Stufe 1–3), `Z.welle`, `Z.siege`, `Z.ueb` (Beginn der
  Leiste in ms), geprüft in `zuMauerPruefen`. `zuKachelOk` sagt, wo gebaut werden darf; vorgemerkte Plätze
  (`ZH_BAU_RES`) nur, wenn dort nichts steht (`zuResFrei`), damit ein Ring um den Garten geschlossen werden kann.
- **Aufstellen:** `zuAnwenden(s)` (über eine Hülle um `zhDekoAnwenden`) legt Props `zhmauer` und `zhtor` (Kennung in
  `roof`: Stufe, Nachbarn als Bitmaske O=1, S=2, W=4, N=8, `x` = eingeschlagen) und `OBJ.PILLAR` auf heile Stücke.
  Tore sind ebenfalls gesperrt; die Hülle um `canStand` lässt Spieler durch Tor-Kacheln (`ZU_TORE`), Monster nicht.
  `zhKachelFrei` und `zhDecoFrei` kennen die Mauern.
- **Bauen:** `zuBauHud` liefert Werkzeug-Knöpfe und Zeilen für die Bauen-Anzeige; Zeiger in der Einfangphase
  (`zuDown`, `zuMove`, `zuUp`), Linien über `zuLinie`, Gitter über `zuGitterMalen`.
- **Leiste:** `zuLeiste(Z, now)` → `{ k, voll, at }`, `zuTick` alle 250 ms (Warnung, Start, Abbruch beim Verlassen).
- **Welle:** `zuWelleBauen` (Anzahl, Richtungen, Elite, Anführer), `zuSpawn` (Stufe, Leben und Schaden je Welle).
  `zuHostTick` (über `raidWatch`): Ziel je Plünderer (`zuZielSetzen`: Platz vor dem nächsten bepflanzten Beet, sonst die
  Haustür), Bresche (`zuBresche`, `zuVorWand`: kommt ein Plünderer 2,5 s nicht näher, stellt er sich vor das Stück nahe
  bei sich, das dem Ziel am nächsten liegt, und schlägt es ein), Trampeln, Ende. `zuEnde` vergibt Gold und Erfahrung.
- **Mehrspieler:** Die Plünderer rechnet, wer die Monster rechnet (allein man selbst, im Kanal der Host bzw. der
  Welt-Wächter). `zur` (Bitte mit Mauern und Beeten), `zus` (Stand), `zuw` (Mauer fällt), `zut` (Beet zertrampelt),
  `zue` (Ende), `zua` (Absage), `zux` (Abbruch durch den Besitzer). Gäste bekommen `mauer` und `ms` im Besuchsstand.
- **Prüfung im Spiel** (3D und 2D): Ring aus 50 Stücken mit Tor bauen, Mauerlinie und Abriss mit der Maus, Tor für die
  Figur offen und für Monster zu, Warnung, Welle mit Breschen, Sieg (Welle 2, Gold, Erfahrung, Mauern wieder heil),
  Niederlage beim Verlassen, Karte im Reiter, Nahbilder aller Stufen und des Schutts.

### Technik Teil 8

- **Stand:** `Z.mauer` mit viertem Wert `h` (Schaden in Prozent, 0 = eingeschlagen, ohne = heil), `Z.turm = [[ox, oy,
  Stufe, h]]`, `Z.hausHp` (fehlt: 100). Geprüft in `zuMauerPruefen`, `zuTurmPruefen`, `zuPruefen`. `zuQuelle` liefert
  für das eigene Tal und für Gäste `{ m, st, turm, hh, kaputt, hp }`.
- **Bild:** `zuAnwenden` legt den Zustand je Stück in die Kennung (`''`, `d` beschädigt unter 50 %, `x` eingeschlagen):
  Props `zhmauer`/`zhtor` wie bisher, neu `zhturm` (`w<Stufe><d|x>`) und `zhtruemmer` (Trümmer vor dem Haus). Neu
  gebacken werden nur Blöcke mit geänderten Stücken, bei neuer Hausstufe auch der Block des Hauses. Das Dach des
  Zuhauses bekommt in `zuDachSchaden3` (Hülle um `WORLD3.house`) Löcher, Bretter vor den Fenstern und Ruß; das liegt
  im Dach-Mesh und verschwindet mit ihm beim Betreten. 3D: `zuTurm3`, `zuTurmRiss3`, `zuDachLoch3`, `zuStein3`,
  `zuRiss3`, `zuTruemmer3`. 2D: `zuTurm2`, `zuWand2`, `zuTruemmer2`.
- **Bauen:** Werkzeug „Turm“ (`zuTurmTippen`, `zuTurmBauen`), Auswahl `ZUB.wahl`, Ziehen eines Turms mit demselben
  Werkzeug (`zuTurmVersetzen`), Ausbau `zuTurmAusbauen` (macht heil). `zuSchaden(p)` sammelt die Schäden mit Kosten,
  `zuReparieren` bezahlt in der Reihenfolge Haus, Türme, Mauern (schwerster Schaden zuerst), auch teilweise.
- **Überfall:** `zuWelleBauen` (Größe, Richtungen, Gruppen, Elite, Anführer), `zuZielSetzen` (Beete, Haus, Türme),
  `zuHausTreffer`, `zuTuermeSchiessen` (Pfeile mit `hoch`: fliegen über Mauern, `arrowWallStop` in `kampf.js` und die
  Höhe in `bowProj3` in `fernninja.js` kennen das), `zuTurmTreffer`. Der Turmschaden richtet sich nach dem Leben der
  einfachen Plünderer der Welle (`R.turmDmg`). `zuEnde` merkt sich den Schaden (`zuSchadenMerken`).
- **Mehrspieler:** neu `zuh` (Haus zerstört) und `zuf` (Schüsse der Türme); `zus` und `zue` tragen `hh` und den Schaden
  der Mauern und Türme. Gäste bekommen `turm` und `hh` im Besuchsstand.
- **Prüfung im Spiel** (3D und 2D): Türme bauen (Höchstzahl), ausbauen bis Stufe 5, versetzen; Mauern bis
  Zitadellenmauer; Welle mit Hausschaden bis 0 %, Schaden bleibt, kein Ausruhen, Teil- und Vollreparatur, Abriss mit
  Schaden; Nahbilder aller Turmstufen heil, beschädigt und als Ruine, der Mauerstufen 3–5 und des Hauses bei 100, 60,
  30 und 0 %.

### Technik Teil 9

- **Turmarten:** `ZU.arten` (pfeil, frost, feuer, wasser), je mit `stufen`. Im Spielstand steht die Art in der Stufe:
  Code = Art × 10 + Stufe (Pfeil 1–5 wie bisher, Frost 11–15, Feuer 21–25, Wasser 31–33). Hilfen `zuTAi`, `zuTSt`,
  `zuTDef`, `zuTCode`, `zuIstWasser`, `zuTGueltig`; `zuTurmPruefen` zählt Türme und Wasserspender getrennt
  (`ZU.turm.max`, `ZU.wasserMax`). Kennung des Props `zhturm`: `w<Code>[d|x]`, `zuRoof` liest sie.
- **Schießen:** `zuTuermeSchiessen` (Frost wählt ungebremste Ziele zuerst) → `zuSchuss`: Pfeile wie bisher, sonst ein
  Geschoss mit `style` `zufrost`/`zufeuer` (Höhe `zuH0`, Bogen `zuBogen`), Treffer über `onRemoteHit` →
  `zuTreffBild` (Teilchen, Splitter, Rauch, Licht) und `zuTurmWirkung` (Frost: `setSlow`, Feuer: Fläche). Bild der
  Geschosse in 3D im Haken `zuFx3` (setzt `pr.body3`), in 2D über eine Hülle um `drawProjectile` (`zuGeschoss2`).
  Gebremste Plünderer (`m.slow`) bekommen in `zuFx3` kreisende Eiskristalle. Mitspieler bekommen den Code mit `zuf`.
- **Modelle:** 3D `zuFrost3`, `zuFeuer3`, `zuWasser3` (Regentonne, Pumpe mit Trog, Sprühbrunnen; je mit Ruine),
  2D `zuFrost2`, `zuFeuer2`, `zuWasser2`; Flammen, Glühen und Wasser der Turmköpfe bewegt `zuFx3`. Wasserflächen liegen
  mindestens 6 mm über der Deckfläche darunter (16.53.3: im Trog lagen beide bei 0,30 und flackerten; in Fass und Becken
  lag das Wasser unter dem Zylinderdeckel). Der Trog hat einen Rand aus vier Leisten mit Messingbändern.
- **Mauern 6–8:** `ZU.stufen` mit `sieg` (abgewehrte Überfälle, `Z.siege`); `zuStein3`/`zuTor3` und `zuWand2`/`zuTor2`
  mit Eisenbändern, Nieten, Stahlkappen und leuchtenden Rissen bzw. Kristallen.
- **Gießen** (`js/zuhause.js`): Beet `{ c, t, g, u, w, gz, d }` – `g` gewachsen bis `u` (ms), `w` nass bis (ms), `gz`
  ein Wasserspender gießt. `zhGewachsen`, `zhBeetFalten`, `zhBeetStand` (dazu `nass`, `trocken`, `wRest`),
  `zhGiessen`, `zhAllesGiessen`, `zhGiessBild`. `zhBeetPruefen` setzt alte Beete auf gegossen. `zhGartenTick` gleicht
  jede Sekunde mit `zuGiessBeete(s, Z)` (Abstand Spendermitte–Beetmitte höchstens `giess`) ab und faltet vorher das
  Gewachsene; trockene Beete melden sich einmal (`b.tm`). Pflanzen-Kennung `c:Stufe[:n|:t]` für nasse/trockene Erde
  (`zhErde3`, `zhPflanzeArt`). Gäste bekommen je Beet die Sekunden Wasser (`-1`: Wasserspender) als vierten Wert.
- **Schilder** (`js/zuhause-bau.js`): `zbSchilder` nach jedem `render` (Hülle), HTML vor `#hud` im Dokument (über der
  Welt, unter allen Anzeigen), Lage über `zbBildschirm`, Text nur bei Änderung. Aus, solange im Tal ein Überfall läuft
  (`ZUL.s` gleich dem Tal und `ZUL.ph === 'lauf'`, 16.53.2); nach `zuEnde` (`ZUL = null`) sofort wieder da.
- **Beete 13–20:** `ZH.beete.n` 20, `extra` und `kauf` (nach Gartenstufe sortiert), `zhLagePruefen` bis `b19`. Die
  Standardplätze halten Abstand zu den Anlaufpunkten von `zuSpawnPunkte` (16.53.1: Beete 13–16 bei `x = -7` statt am
  Westrand `x = -22`).
- **Prüfung im Spiel** (3D und 2D): alle Turmarten und Stufen, Mauern 6–8, Welle mit gebremsten Plünderern und
  Flächentreffern; Garten mit 20 Beeten, trocken/nass/Wasserspender, Gießen am Beet und im Reiter, Schilder, Reiter.

### Technik Teil 10

- **Dateien:** `js/zuhause-tuerme.js` (3D-Modelle von Mauern, Toren, Türmen und Wasserspendern, Schatten am Boden),
  `js/zuhause-tuerme2d.js` (dieselben in 2D), `js/zuhause-turmkraft.js` (Fähigkeiten, Schießen, Geschosse, alles Bewegliche),
  `js/zuhause-samen.js` (Samen, Gärtnerin, Laden), `js/zuhause-pflanzen.js` (Pflanzen und Erde in 3D und 2D). Sie laden nach
  `zuhause-ueberfall.js` und ersetzen dort die früheren Modelle (`zuFrost3`, `zuStein3`, `zuFx3`, `ZH_PFL3` … gibt es nicht mehr).
- **Modelle 3D:** Klötze mit gefasten Kanten (`ztKlotz`, `ztFase`, höchstens 44 Dreiecke; die Umriss-Hülle bleibt geschlossen),
  Muster aus dem Bau-Material (`BAU3_QUADER` … `BAU3_STROH`). `ztZug` zieht gerade Mauerstücke, `ztPfeiler` nur an Ecken,
  Enden und Abzweigen, Nachbar-Bits × 16 in `pr.roof` lassen die Mauer bis an einen Turmschaft reichen. Höhe der
  Spitze für die Geschosse: `zuSpitzeH(code)`. Schatten über `ztWirft3` ins Schattenbild des Blocks, nach jedem Umbau neu
  (`ztSchattenNeu`).
- **Turm-Code:** Art × 10 + Stufe + 100 × (Schussrate + 10 × Reichweite + 100 × Schaden + 1.000 × Spezial). `ztZiffer(c, i)`
  liest eine Fähigkeit, `zuTWerte(c)` rechnet die Werte, `zuCodePruefen` begrenzt fremde Codes auf das, was die Turmstufe erlaubt
  (Spielstand, Besuch, Anfrage beim Host, Schussmeldung). Alte Codes unter 100 haben einfach noch keine Fähigkeiten.
- **Schießen** (Host, `zuTuermeSchiessen`): 1 bis 3 Geschosse je Schuss auf verschiedene Ziele (das zweite und dritte mit 55 %
  Schaden), jeder 6. Schuss groß (Spezial 3), jeder 4. friert ein (Frost, Spezial 2). `zuf` trägt als fünften Wert die Art des
  Schusses; Meldungen mit einem Start über 40 Kacheln vom Ziel werden verworfen.
- **Geschosse:** eigene Liste `ZT_FLUG` statt `game.projectiles`: feste Flugzeit, Bogen, das Ziel darf laufen; bei Ankunft
  `ztTreff` (Bild) und beim Host `onHit` (Schaden). Zeichnen in `ztGeschosse3` bzw. `ztBild2`, Nachbilder in `ztNachbilder3`.
- **Samen:** `Z.samen = { Saat: Zahl }`, `zsPruefen` (aus `zhBeetPruefen`) legt beim ersten Mal den Startvorrat an. `zhSaeen` nimmt
  einen (`zsNehmen`), `zhErnten` gibt `zsZurueck(gs)` zurück (1 + Zufall 50 % + 3 % je Gartenstufe). Die Gärtnerin ist ein
  Bewohner je Stadt (`ZS.namen`), ihr Platz wird in `zsPlatz` frei von Wegen und anderen Ständen gesucht. `zsHinweis`
  erklärt die Samen einmal beim Betreten des eigenen Tals (`Z.samenTipp`).
- **Pflanzen:** `zpStand(S)` macht aus dem Anteil sechs Stände (Grenzen `ZPS.grenzen`), `zpAnteil` den Fortschritt darin. Je Saat ein
  Eintrag in `ZPFL` (Zahl, Reihen, Abstand, Höhe, `bau` für 3D, `bild` für 2D). Zwei Figuren je Beet (`zpFigur`): Erde
  (`zherde:<nass|trocken>:<Reihen>`) und Pflanzen (`zhpfl:<Saat>:<Stand>`, ein Knochen je Pflanze). `zpBewegen` macht Wind, Ausweichen,
  Wachsen und das kurze Federn beim Standwechsel; bis die neue Figur gebaut ist, bleibt die alte stehen. Formen mit
  Eckenfarben (`zpGeo`), feine Teile ohne Umriss (`mat: 'face'`). Ein voller Garten braucht mit rund 65.000 Dreiecken
  etwa 40 % von 16.53 (162.000). Leere Beete zeigen nur die Erde (`leer:0`).
- **Prüfung im Spiel** (3D und 2D, Hoch bis Niedrig): alle Türme, Mauern, Tore, Schäden und Ruinen, alle Geschosse und
  Fähigkeiten, Welle 8 und 25; Laden, Säen und Ernten mit echten Klicks (1280 × 720, 844 × 390, 667 × 330); alle zehn Saaten in
  sechs Ständen, Bauen-Modus, Gastdaten, trockene und nasse Erde.

### Technik Teil 11

- **Dateien:** `js/zuhause-grund.js` (Land, Stücke, Preise, Spielstand, Aufbau in der Welt, Umbau der 3D-Blöcke, Umzug),
  `js/zuhause-baukasten.js` (Werkzeuge, Regeln, Gesten, Kamera, Rückgängig, Anleitung), `js/zuhause-bauansicht.js` (Leiste,
  Symbole, Markierungen und Vorschau in 3D und 2D), `js/zuhause-karte.js` (Foto für die Karten).
- **Lage:** 16 Grundstücke im Osten der Welt, Mitte `cx = 1142 + 102 · (s mod 8)`, `cy = 1355 + 109 · floor(s / 8)`. Der ganze
  Streifen ist Wald (`zgWaldKachel`, fester Zufall je Kachel). Gerodet ist nur das Land, das man gerade sieht (eigenes, zu
  Besuch oder beim Host während eines Überfalls); `zgAufraeumen` forstet die anderen wieder auf. Zwischen zwei größten
  Grundstücken liegen mindestens 22 Felder Wald. `WORLD_VERSION` bleibt 15.
- **Spielstand** (`p.zuhause`, `v: 2`): `land` [West, Nord, Ost, Süd] ab der Mitte, `bd` (Boden als Lauflängen-Text, `zgBdLesen`,
  `zgBdSchreiben`), `hs` [x, y, Breite, Höhe, Wand, Dach, Farbe, Tür] oder `null`, `bau` [[Stück, x, y, Drehung] …], `lage` und
  `plus` für die Beete, `mauer`, `turm`, `ms` wie bisher, `tut` (Anleitung, 9 = fertig), `alt` (Sicherung). `zhState` prüft alles beim
  Lesen (`zgPaketPruefen`), Gäste und Host bekommen dasselbe als Paket (`zgPaket`).
- **Aufbau:** `zhDekoAnwenden(s, Q)` rechnet aus dem Stand das ganze Grundstück (`zgZiel`), vergleicht es mit der Welt und ändert nur,
  was anders ist. 3D: `zhRebake3` merkt die betroffenen Blöcke, `zg3Arbeit` baut sie in Zeitscheiben und tauscht sie erst dann. 2D:
  `zg2Flicken` flickt Bodenbild und Bodenblöcke. Neues Land gibt dem Gebiet eine neue Kennung (`zh<Platz>:<Nr>`).
- **Kosten:** `zgWert(Z)` rechnet den Wert aller Bauten; `zbkMach` bucht den Unterschied (bauen voll, abreißen halb zurück) und legt
  den alten Stand für „Rückgängig“ ab. So kann kein Weg Gold erzeugen.
- **Vorschau:** `zbkZugVorschau` (Linie, Rahmen, Fläche, frei) und `zbkSetzVorschau` (einzelne Stücke) liefern Felder, Preis und
  Grund; `zbvBild` zeichnet daraus Marken und das durchscheinende Stück. Was am Finger hängt, fehlt so lange am alten
  Platz (`w.zhVersteckt`, `zgWegSet`).
- **Bildrand** (seit 16.57.1): `zbkAmRand` liefert die Richtung, in die das Land beim Ziehen wandert – nur am Rand des Bildschirms, nur
  wenn der Finger mindestens 24 Pixel dorthin gezogen wurde, nie quer zu einer geraden Linie; nach 0,25 s, höchstens 11 Felder je
  Sekunde. Vorher begann das über der Leiste und war mehr als doppelt so schnell.
- **Umbau in Scheiben, saubere Schatten** (seit 16.57.2): ändern sich Mauern oder Türme, während der Boden eines Blocks neu gebaut wird,
  kennt dessen Schattenbild noch den alten Stand. `ztSchattenNeu` zählt deshalb jede Änderung (`ZT_SNR`); `zg3Arbeit` merkt sich den Stand beim
  Beginn und lässt das Bild sonst mit `ztSchattenBlock` noch einmal malen. In 2D erneuert `zg2Flicken` jeden Bodenblock bis zwei Kacheln neben
  einer Änderung (so weit reicht der weiche Übergang der Bodenfarben).
- **Karte:** `zkFoto3` fotografiert die 3D-Szene mit gerader Projektion in Teilen von 512 × 512 Punkten (Tag, ohne Nebel, Figuren
  und Marken; auch Blöcke, die gerade nicht in der Szene hängen), `zkFoto2` malt mit den 2D-Bildern. Ein Teil je Bild, danach
  ist die Karte nur noch ein Bild. Fehlen am Handy Blöcke (Speicher), malt die 2D-Fassung. Seit 16.76 holt das Spiel die Teile
  über einen Puffer ab, ohne auf die Grafikkarte zu warten (`pxLesen3` in `js/drei-kern.js`); das Warten ließ das Spiel daheim
  immer wieder sekundenlang ruckeln (`docs/leistung.md`, 16.76).
- **Wechsel des Gastgebers mitten in der Welle (seit 16.95):** `zuTick` merkt, dass eine andere Stelle die Welle führen muss
  (`zuFuehrer() !== ZUL.wer`), und fordert sie mit `zur` und `r` = Zahl der fehlenden Plünderer neu an (`zuWeiter`); der neue Host
  setzt nur diese noch einmal auf den Weg (`zuHostRest`). Ist der Host selbst Gast auf dem Land, übernimmt er es für die Dauer
  (`zuHostGast`); vorher lehnte er die Welle ab.
- **Jeder hat sein Grundstück für sich (seit 17.03):** Im Streifen liegen 16 Grundstücke für alle im Kanal, bis 17.02 zählte nur
  der Wunschplatz aus dem Namen. Waren zwei Fremde mit demselben Wunschplatz zugleich daheim, stand die andere Figur im eigenen
  Hof (jede sah ihr eigenes Land), ihre Plünderer liefen hindurch, und von zwei Wellen ging nur eine. Jetzt:
  - **Ansage:** Wer bei sich daheim ist, schickt in seinem Zustand die Nummer mit (`zp` → `rp.zhPl`, zuletzt `rp.zhPlZ`), auch
    in der eigenen Welle, solange die Figur kurz draußen ist.
  - **Beim Heimgehen** (`zhPlatzWaehlen`): laufende Welle → dorthin; mit Gästen → dorthin, wo sie sind; sonst Wunschplatz, das
    letzte Ausweichgrundstück oder ein anderes freies. Besetzt (`zhBesetzt`) heißt: Dort wohnt jemand, dort stehen Fremde (so
    fallen auch ältere Fassungen auf, die nichts ansagen), oder dieses Gerät führt dort einen fremden Überfall. Sind alle 16
    besetzt, teilt man sich wie früher den Wunschplatz.
  - **Schon daheim, dann erst im Kanal** (`zhPlatzTick`, viermal je Sekunde): Eine der beiden Figuren zieht um, wer eben
    dazugekommen ist nach ein bis drei Sekunden, sonst nach sieben bis neun, mit Gästen 20 Sekunden später. Nie beim Bauen,
    Angeln und Kämpfen, mit offenem Fenster oder in einer Welle. `zhUmziehen` baut das Land am neuen Ort auf und setzt die Figur
    mit Begleitern an dieselbe Stelle; Gäste kommen nach (`zhGastNach`).
  - **Spielstand:** `pl` steht nur drin, solange man ausweicht. Beim nächsten Heimgehen zählt wieder zuerst der Wunschplatz.
  - **Welcher Platz ist meiner?** Immer `zhSlotOf(p.name)` für die eigene Figur, `zhPlatzBei(name, rp)` für andere. Den Platz
    immer erst setzen (`zhPlatzSetzen`), dann das Land aufbauen (`zhDekoAnwenden`): Mauern und Türme fragen danach.
- **Überfall beim Host:** Mitspieler schicken Land und Bauten mit (`zur`), der Host baut sie für die Dauer auf (`zuHostLand`) und forstet
  danach wieder auf.
- **Prüfung im Spiel** (3D und 2D, Handy und PC): erster Besuch mit Anleitung, alle Stücke setzen und drehen, gerade Linien und
  Rahmen mit dem Finger, versetzen, abreißen, rückgängig (Gold auf den Punkt), Haus vergrößern und umbauen mit Möbeln und Figur
  darin, Land kaufen, größtes Land mit 239 Stücken, 150 Mauern und 728 Bodenfeldern (Aufwand je Bild wie im Dorf), Übernahme
  eines Standes von 16.56, Überfälle allein und beim Host, Besuch, Kochen, Angeln, Säen und Gießen, Karte bei Tag und Nacht.

### Technik Teil 12

- **Rand:** `ZG_SAUM` (2) Kacheln Unterholz um das Land (`zgSaumKachel`, `zhImSaum`), begehbar, aber nicht bebaubar. Die Karte und die Größe
  der Grundstücke rechnen ihn mit (`zkArea`, `ZG.hw`). `zbkAnsLand` zieht Finger-Kacheln knapp außerhalb auf das letzte Feld. Vor einem
  Tor am Rand hält `zuTorVor` (`w.zuVor[s]`) den Streifen frei und legt einen Trampelpfad.
- **Tor im Spielstand:** `[ox, oy, 1, h, b]` mit der Mitte (ox, oy), h immer dabei (100: heil), b 1 = drei Kacheln von West nach Ost, 2 =
  von Nord nach Süd. `zuKacheln(e)` liefert die Kacheln jedes Stücks, `zuMitSchaden` setzt den Schaden. Ohne b ist es ein altes, kleines
  Tor; `zuToreBreiter` macht es beim ersten Lesen eines Stands groß und merkt sich das Gold in `Z.torGeld`, `zuTorGeld` zahlt es daheim aus.
- **Hindurchgehen:** `ZU_TORE` (Kachel → `{ b, x, y }`) und `zuTorFrei`: frei ist nur der Streifen bis `ZU.tor.weit` (28 Bildpunkte) neben der Mitte,
  die Türme sind fest. Monster lässt `canStand` nicht durch.
- **Platz suchen:** `zbkTorOrt` wägt alle Lagen bis anderthalb Kacheln um den Finger ab (Abstand, Mauer oder Lücke in der Mauer, Ecken) und
  nimmt die beste; `zbkTorPruef` prüft Platz und Preis, `zbkTorVersetzen` tauscht Mauerstücke beim Verschieben.
- **3D:** `ztTorhaus` (Maße in `ZT_TH`), Ruine `ztTorhausRuine`, Flügel als eigene Figuren (`ztTorblattGeo`, `ztTorAuf`): Sie öffnen sich für die
  eigene Figur und Mitspieler im Umkreis und merken sich die Seite (`pr.ztRi`). Kennung im Dachfeld: `t<Stufe>h3` oder `v3`, dazu `d` oder `x`.
- **2D:** `zt2Torhaus` malt vordere Hälfte, Bogen und Türme getrennt (`zhtor`, `zhtorh`, `zhtorv`), damit die Figur dazwischen steht; durchsichtig wird nur
  der Teil, der die Figur verdeckt.
- **Ausgang:** Typ `zhausgang` (3D und 2D) und `zhausgangb` (nur 2D, Schwelle und Rückseite). `ztAusgang` baut das Tor (Maße in `ZT_AG`), `ztAusgang3`
  bewegt Schleier, Lichtpunkte und Laternenschein, `zt2Schleier` malt das Licht in 2D und macht es vor der eigenen Figur dünner.
  `zhTorTick` läuft jedes Bild und verlässt das Land, sobald die Figur die Linie des Bogens kreuzt. Die Gildenhalle behält ihren
  Wegstein (`portal`).
- **Prüfung im Spiel** (3D und 2D): Mauern an allen vier Rändern mit dem Finger, Tor setzen, drehen, verschieben, abreißen, rückgängig;
  alle acht Stufen heil, beschädigt und eingeschlagen; Überfälle mit 42 Plünderern aus dem Unterholz gegen Mauern am Rand, innen und
  ohne Mauern; 3.000 zufällige alte Spielstände verbreitert; Hoftor von beiden Seiten durchlaufen, versetzt, beim Überfall und im
  Baumenü; Besuch, Host-Überfall, Karte, größtes Land.

### Technik Teil 13

- **Regeln** stehen in `js/zuhause-ausbau.js` (Vorsilbe `za`): `ZA.base` (zehn Stufen: Größe, Gold, Sekunden, Wandhöhe `hoch`), `ZA.mine`, `ZA.turm`,
  `ZA.mauer`, `ZA.bauer`, `ZA.wasser`. **Aussehen** steht in `js/zuhause-werk.js` (Vorsilbe `zw`), 3D und 2D.
- **Spielstand:** `mb` (Stufe der Mainbase), `mbG` (darin verbautes Gold, für die Erstattung), `gm` = [Stufe, Zeit, Rest] der Goldmine,
  `jobs` = [{ a, z, s, e, g, x, y, hs }] mit a = `mb`, `ms` (Mauern), `gm` oder `t` (Turm bei x, y), z = Zielstufe (1: neu gebaut), s/e = Beginn und Ende
  (`Date.now()`), g = bezahltes Gold, hs = Platz des größeren Hauses. `zaPruefen` putzt alles beim Lesen; Stände ohne `mb` bekommen die Stufe aus der
  Größe (`zaStufeAus`).
- **Bauaufträge:** `zaAuftrag` legt an, `zaTick` (aus `zhTick`) trägt Fertiges ein (`zaFertig`), auch nach dem Laden. Uhr zurückgestellt: Der
  Auftrag beginnt neu, die Mine zählt ab jetzt.
- **Platz für das größere Haus:** `zaHausZiel` sucht die Lage mit der Tür am alten Platz, `zaPlatz` rückt Beete, Türme und Kleinkram zur
  Seite und nennt sonst den Grund (Mauer, Ausgang, Landrand). Der Platz bleibt bis zum Ende des Baus frei (`zaBaustelle`, Kachel `'bau'` in `zgBelegung`).
- **Antippen:** `selectAt` ist umhüllt: Trifft der Tipp nichts anderes, sucht `zaTreffer` das vorderste Stück, dessen Umriss auf dem Bildschirm
  (`zaHuelle`, Kasten über der Grundfläche) unter dem Finger liegt. Mit der Maus bleibt die Haustür zum Hineingehen frei. Karte: `#zaKarte`,
  Angaben aus `zaInfo`, Knöpfe `data-za`.
- **Münze und Balken zählen mit** (seit 16.59.1): `zaZeichnen` merkt sich, wo die Münze über der Goldmine und die Balken über den Baustellen
  stehen (`ZAZ.punkte`), `zaTreffer` schaut zuerst dort nach. Vorher schwebte die Münze je nach Kamera über dem Umriss der Mine: Der Tipp
  ging daneben, und die Figur lief los.
- **Ruhige Hand** (seit 16.59.2, `js/zuhause-baukasten.js`): `zbkRuhig` hält die Stelle unter dem Finger fest, solange er sich weniger als 0,12
  Kacheln bewegt. Vorher rundete die Vorschau jede Bewegung neu; genau zwischen zwei Feldern reichte ein Zittern von einem Bildpunkt, und das
  Stück sprang hin und her. Gilt für Setzen, Versetzen, Linien und die Maus.
- **Bild in der Karte** (seit 16.59.2): Ändert sich das Aussehen eines Stücks (Goldhaufen der Mine, neue Stufe), zeigt `zaBildHtml` das alte Bild
  aus `ZA_ALT`, bis `zbvIconArbeit` das neue gezeichnet hat. Vorher war der Platz kurz leer.
- **Funken über reifen Beeten** (seit 16.59.1): `zpFunkeln` übergab `particles` einzelne Zahlen statt Spannen, der Aufruf brach ab und mit ihm
  der Rest von `zhTick`. Es funkelte nie, und bei vielen reifen Beeten wurden Baustellen etwas verspätet fertig.
- **Wasser:** `zaTraenkt` verteilt je Wasserstelle fünf Beete (nächste zuerst, dann angrenzende), `zaWasserBeete` alle Stellen nacheinander;
  `zuGiessBeete` nimmt sie dazu. Beete, die schon ein Wasserspender gießt, zählen nicht mit.
- **Mainbase 3D:** `zwHaus3` hängt sich an `house3Open` und baut den Schmuck je Stufe an; `zgHausBau` gibt `look.stufe` und `look.tall` mit. In 2D
  hängt sich `zwHaus2` an `houseSprite` (eigener Schlüssel je Stufe). Walm- und Pagodendach liegen auf großen Häusern etwas höher (`house3Roof`), sonst
  stach die Mauerkrone durch.
- **Besuch und Host-Überfall** schicken `mb`, `gm` und `jobs` mit (`zaPaket`, Zeiten als Abstand zu jetzt).
- **Prüfung im Spiel** (3D und 2D, Handy und PC): alle Karten, Ausbau von Mainbase, Mauern, Turm und Mine samt Gold und Zeit, Einsammeln, volles
  Lager, offline fertig, Uhr zurück, Bauarbeiter belegt, Platz schaffen, Abreißen und Rückgängig, Pflanzen einzeln und überall, Wasserblock mit sechs Beeten
  (genau fünf nass), alte und kaputte Spielstände, Besuch, Überfall, Anleitung.

### Technik Teil 14

- **Baustoffe und Farben** stehen in `js/zuhause-baustoff.js` (Vorsilbe `zf`), geladen vor `js/zuhause-grund.js`: `ZF_STOFF` (zehn Baustoffe mit allen Farben),
  `ZF_WAND` und `ZF_DACH` (je 16 Einträge, Stelle 0 = „Natur“).
- **Spielstand:** `hs` = [x, y, b, t, Baustoff, Dachform, Dachfarbe, Tür, Wandfarbe] – neun Einträge. Baustoff 0 heißt: immer der neueste der Stufe;
  ein höherer als die Stufe wird beim Zeichnen begrenzt (`zfStoffNr`). `zgHausPruefen` stellt Stände mit acht Einträgen um (dort war Stelle 4 die Wandart). Ist ein
  Ausbau fertig, bleiben die Stellen ab 4, wie sie gerade sind – Streichen während des Baus geht nicht verloren.
- **Farbe über dem Muster:** `deck` je Baustoff sagt, wie stark eine gewählte Wandfarbe ihn überdeckt (`zfFarben`). In 3D kommt das Muster aus dem Shader der
  Bauten (`BAU3_FRAG` in `js/drei-welt.js`, neu: Ziegel, Marmor, Blech, Rostblech und runde Fassungen davon für Säulen und Ecktürme), in 2D malen es `zfMuster2`
  (Wände) und `zfDach2` (Dach).
- **Haken:** `house3Open`, `haus3C`, `haus3Wand` und `haus3Dach` (`js/drei-welt.js`), `haus2C` (`js/umgebung.js`), `zwHaus3`/`zwHaus2` (`js/zuhause-werk.js`). Schmuck je Baustoff:
  `ZF_ZIER3`, `ZF_ECKEN3`, `ZF_FENSTER3` und `zfDachZier3`, in 2D `ZF_ZIER2`, `ZF_FENSTER2` und `zfHausDach2`. `zfSig` gehört in jeden Schlüssel eines gemerkten
  Bildes, sonst zeigt es die alte Farbe.
- **Schaden:** 3D-Löcher neben den Gauben (`ZU_DACHLOCH_4`, `ZU_DACHLOCH_5` in `js/zuhause-ueberfall.js`), in 2D `zfLoecher2` und `zfBretter2` (`ZF_BRETT` trägt die Stufe
  des Schadens in `houseWindow2`).
- **Zimmer in der geneigten 2D-Ansicht:** `tiltRaum` (`js/pixel2d.js`) verzieht den Boden Zeile für Zeile und stellt Seitenwände, Rückwand und Vorderseite einzeln auf.
  Vorher hatte das ganze Zimmer den Maßstab seiner hinteren Kante und passte nicht zur Vorderwand. Gilt für alle Häuser zum Hineingehen.
- **Besatzung:** `js/zuhause-turmwache.js` (Vorsilbe `tw`) stellt und bewegt die Figuren; gebaut wurden sie bis 16.61 mit `humanoid3`, seit 16.62 siehe Teil 16. `twModell3` hält ein Modell je Art und Stufe, `twFigur3` je Turm ein
  eigenes Skelett, `twHaltung3` stellt es je Bild (Stand, Kurbeln, Zielen, Schuss). Frost- und Feuerturm haben dafür an der Ostseite eine Kanzel
  (`ZT_KANZEL`, `ztKanzel` in `js/zuhause-tuerme.js`). 2D: `zt2Wache`, bis 16.69 auch `zt2Magierin` und `zt2Hueter` (seither entstehen diese beiden aus den 3D-Modellen, Technik Teil 24). Bilder im Baumenü: `ztStill3` und `twStehend3`.
- **Last** (zehn Türme der Stufe 5, Mainbase 10, ganze Base im Bild): 352.000 statt 248.000 Dreiecke bei Mittel, 186.000 statt 134.000 bei Niedrig, zwei bis fünf Zeichenaufrufe
  mehr, gleiche Zeit je Bild bei Niedrig.
- **Prüfung im Spiel** (3D und 2D, Handy und PC): alle zehn Stufen in allen Dachformen, natürlich und gestrichen, Tag und Nacht, hohe und niedrige Grafik; Zimmer,
  Gerüst, drei Stufen Schaden; Streichen über Karte und Baumenü, Rückgängig, Speichern; Stände mit vier, acht und neun Einträgen, kaputte Werte, Besuchspaket; Überfall
  (39 Plünderer, 3D und 2D); kleine und große Karte samt neuem Foto nach dem Streichen; Haus in der Stadt von innen.

### Technik Teil 15

- **Handy:** `js/zuhause-handy.js` (Vorsilbe `zhh`). `zhhLage()` liefert zu Hause mit Touch-Bedienung, was gerade gilt (eigenes Land, Besuch, Überfall, Kampf); danach
  blendet `zhhTick` Teile der Anzeige über Klassen am `body` aus, auch auf dem Tablet. `zhhKlein()` erkennt den kleinen Bildschirm: nur dort gibt es den
  Laden über das ganze Bild und die Tasten beim Antippen (`zhhKarteHtml`, von `zaKarte` aufgerufen).
- **Bauladen:** `js/zuhause-laden.js` (Vorsilbe `zl`). Abteilungen stehen in `ZG.kats` (`js/zuhause-grund.js`), der Inhalt kommt aus `zbkListe`
  (`js/zuhause-baukasten.js`), die Karten baut `zlKarten` für Laden und Leiste gemeinsam. Bilder: `zbvIcon` (192 Punkte, doppelt so groß gezeichnet und
  verkleinert).
- **Goldmine:** `js/zuhause-goldmine.js` (Vorsilbe `gm`), ersetzt die alte Mine aus `js/zuhause-werk.js`. `gmMine3` baut das feste Stück je Stufe und Füllung,
  `gmTick3` bewegt Rad, Kübel, Lore und Rauch, `gmStill3` legt sie für Bilder still, `gmMine2` malt die 2D-Fassung. Eigene Bauteile mit wenigen Dreiecken
  (`gmQ`, `gmBuschel`, `gmStamm`, `gmFleck` …). Bodenschatten: `gmWirft3`. 12.200 Dreiecke in der ersten Form, 20.300 in der letzten; es gibt nur eine Mine je Zuhause.
- **Prüfung im Spiel** (3D und 2D; Handy 874 × 402 und 667 × 375, Tablet, PC): alle neun Abteilungen, Wählen und Setzen mit dem Finger, Anleitung von Null, Karte für
  Mine, Turm samt Fähigkeiten, Beet und Mainbase, Überfall, Besuch, große Karte, Mine unter dem Gerüst, Chat, „HUD anpassen“.

### Technik Teil 16

- **Figuren:** `js/zuhause-besatzung.js` (Vorsilbe `bz`), geladen vor `js/zuhause-turmwache.js`. Bauteile: `bzFlaeche` (Fläche aus einem Gitter, je Feld bemalt, weich oder
  kantig), `bzStrang` (Strähne, Riemen, Stab), `bzZotteln` (Fell), `bzHuelle` (Tuch rund um den Körper), `bzAermel`, `bzKapuze`, `bzSchulter`, `bzUmhang`. Das Skelett ist
  das der Spielfiguren, die Haltungen in `twHaltung3` blieben. Umrisslinie: `bzAn` legt um jedes Teil eine Hülle in seiner mittleren Farbe (`bzTon`); feine Teile bekommen
  mit `mat: 'umriss'` eine gemeinsame oder gar keine. 5.500 bis 9.100 Dreiecke je Figur.
- **Bauten und Boden:** `js/zuhause-feinwerk.js` (Vorsilbe `fw`), geladen nach `js/zuhause-tuerme.js`. `fwMauer`, `fwTor`, `fwTurm` ergänzen die Bauten aus
  `js/zuhause-tuerme.js`, `fwHaus` und `fwDach` die Mainbase (Aufruf in `js/zuhause-werk.js`), `fwBeet` die Beete, `fwHerd3` die Kochstelle (`js/kochen.js`,
  Baumenü in `js/zuhause-bauansicht.js`), `fwBoden3` streut die Wiese (Aufruf in `objectJob`, `js/drei-welt.js`), `fwRauch3` ist der Rauch.
- **Spielarten:** `fwSpielart(x, y, …)` bestimmt aus dem Ort, was an einem Stück hängt. Sie steht als `va` am Bauteil und gehört in `zgPropKey` und in den Schlüssel der
  Vorlage (`tplProp`), sonst sähen Nachbarn gleich aus oder ein Stück behielte nach dem Versetzen sein altes Aussehen. Bei „Niedrig“ entfällt `va`.
- **Umrisse:** `outlineMat` (`js/drei-kern.js`) nimmt ohne feste Farbe die Farbe der Ecken, abgedunkelt; `OUT3_LICHT` macht sie nachts und in Höhlen dunkler. Mit fester
  Farbe (Trophäen aus Bronze) bleibt sie, wie sie war.
- **Last bei „Mittel“** (Handy 874 × 402, Mainbase 3, sechs Türme, Beete voll): nah 914.000 statt 825.000 Dreiecke und 191 statt 181 Zeichenaufrufe, weit 1.325.000 statt
  1.254.000 und 268 statt 256. „Niedrig“ lässt alle Feinheiten weg: 370.000 und 110.
- **Prüfung im Spiel:** alle 15 Figuren auf ihren Türmen, Mauern, Tore und Türme jeder Stufe, Mainbase 1 bis 10, Tag und Nacht, drei Stufen Schaden und zerstört, Mittel und Niedrig, Bilder im
  Bauladen, Überfall, 2D-Ansicht, Dorf und Wiesen.

### Technik Teil 17

- **Baustelle:** `js/zuhause-bauhof.js` (Vorsilbe `bh`). `zaGeruest` hängt den Baustoff der Zielstufe an (`bhStoff`), `bhBauhof` (Hülle um `zgZiel`) sucht freie Plätze für die
  Stücke `zhbau` (roof `'Art,Baustoff'`) und legt für den Träger einen Weg. Plätze direkt hinter Mauern meidet es. `bhMass` liefert alle Maße des Gerüsts.
- **Leute:** `js/zuhause-bauleute.js` (Vorsilbe `bl`). `blOrte` leitet Plätze aus den Stücken ab, deshalb sehen Gäste dasselbe. `blWer` entscheidet, wer da ist (höchstens 14/9/5 bei
  Hoch/Mittel/Niedrig, eine neue Figur alle 90 ms), `blHaltung` stellt die Haltung aus der Zeit ein (kein Zufall, also in Videos wiederholbar).
- **2D:** `js/zuhause-bauleute2d.js` (Vorsilbe `b2`). `b2Raster` malt die Dreiecke der 3D-Modelle ohne Grafikkarte in ein Bild (Tiefenspeicher, drei Lichtstufen, dunkle Innenkanten).
  Je Bewegung gibt es wenige feste Bilder (`b2Takt`), höchstens ein neues alle 50 ms. Das Werkstück wird beim Malen einer Figur mitgerechnet, aber nicht mitgezeichnet – so sitzt
  das Werkzeug genau. Gemessen: 0,6 ms je Bild für 14 Leute, rund 250 Bilder brauchen im Pixel-Stil unter 1 MB.

### Technik Teil 18

- **Stufen:** `ZA.base` (20 Einträge: Name, Maß, Gold, Sekunden), `zaLv(n)` Charakterlevel je Stufe, `zfStoffAb(stufe)` Baustoff, `zwGrad(stufe)` Schmuckgrad (1–11) für `js/zuhause-werk.js`.
  `zfUnterDach` senkt Kränze und Ecksteine unter die Traufe, weil kleine Häuser steile Dächer haben.
- **Umrechnen:** Im Stand steht neben `mb` dieselbe Zahl als `mb20`. Fehlt sie, ist der Stand von vor 16.64, und `zaUmrechnen` macht ihn neu (auch laufende Aufträge). `zaMoebelRuecken` sucht
  Plätze für die Möbel, `mbNeu` merkt Gold und Anzahl für `zaNeuesHaus` (Hinweis und Auszahlung daheim). Geprüft mit 120 zufälligen alten Ständen: Stücke und Gold gehen auf, ein zweiter Durchlauf ändert nichts.
- **Besuch und Überfall:** Das Paket trägt `mb` in der alten Zählung (für Gäste mit einer früheren Version) und `mb20` mit der echten Stufe; beim Überfall ebenso `ws` und `ws20`.
- **Umstellen:** `js/zuhause-umstellen.js` (Vorsilbe `zum`). `zumStart` nutzt Regeln, Vorschau und Geistermodell des Baukastens (`ZBK`), lässt aber Kamera, Zoom und Anzeige in Ruhe. Die Geste heißt
  `griff`; losgelassen steht der Ort in `G.welt`. `zbkDown/Move/Up`, `zbkTaste`, `zbvSchichten` und `zbvBild` fragen zuerst `ZUM.an`. Kommt ein Überfall, endet der Modus über `zhBauEnde`.

### Technik Teil 19

- **Wellen:** `js/zuhause-wellen.js` (Vorsilbe `wl`). `WL` hat alle Zahlen, `WL_HORDEN` die Arten, `wlPlan(n)` rechnet ohne Zufall aus, wer kommt (Fenster und Welle nehmen denselben Plan).
  `zuWelleBauen` verteilt die Gruppen auf Zeit und Seiten, `wlSatz` und `wlLohn` bestimmen den Lohn. `Z.wauto` sind die Minuten für „Von selbst“ (0 = aus), `wlErstesMal` stellt alte
  Stände darauf um. Gleichzeitig laufen höchstens 40 Plünderer (PC), 32 (Handy) oder 28 (Niedrig).
- **Vorbereiten:** `js/zuhause-fluessig.js` (Vorsilbe `zv`). `zvPlan` sammelt, was der nächsten Welle fehlt: Modelle aller Arten samt vereinfachter Form, Teile der Türme und Geschosse, Stimmen und
  Bilder der Beute. `model3Steps` (`js/drei-figuren.js`) und `Bake3.steps` (`js/drei-kern.js`) bauen in Häppchen von wenigen Millisekunden. Geprüft: 43 Modelle, Punkt für Punkt gleich mit `model3`.
- **Ursachen des Ruckelns und was jetzt gilt:**
  - Bei vielen Gegnern schalten die Schatten ab. Dabei entstanden alle Shader neu (12 Programme, bis zu 1,6 s Stillstand). `v3SchattenRuhe` lässt die Shader, wie sie sind, und zeichnet nur keine
    Schattenkarte mehr.
  - Jeder neue und jeder gefallene Plünderer ließ die Liste aller rund 8.700 Monster der Welt neu entstehen. `monIndexAdd` hängt neue nur an, gefallene nimmt `lastIndexOf` heraus.
  - Türme suchten Ziele in der ganzen Welt, jetzt nur noch in der Nähe (`monstersNear`, `v3Monsters`).
  - Der Spielstand wurde mehrmals je Bild vollständig geprüft. Zum Lesen gibt es `zhLesen` (ganze Prüfung höchstens alle 0,25 s); wer etwas ändert, nimmt weiter `zhState`.
  - Mauerschaden baute den Boden-Block bei jedem Treffer neu, jetzt nur, wenn sich das Aussehen ändert, und während der Welle in kleineren Häppchen (`zg3Arbeit`).
  - Blöcke daheim sind früher in Viertel geteilt (`SPLIT3_HEIM`): Was neben dem Bild liegt, wird nicht mehr gezeichnet. Eine Welle braucht damit rund 460.000 statt 670.000 Dreiecke je Bild.
- **Klang:** `snd/sfx/kriegshorn.mp3` entsteht aus `tools/klang-synth/kriegshorn.py`. Lädt eine Stimme noch, bleibt sie kurz stumm (`sfxFiles.laedt`), statt mitten im Kampf erzeugt zu werden.

### Technik Teil 20

- **Feuchtigkeit:** `ZH.wasser.dauer` (zwei Minuten). Ein Beet merkt sich `g` (gewachsene Zeit bis `u`), `w` (feucht bis) und `gz` (Wasser daneben). `zhBeetStand` rechnet daraus `k`, `feucht` und
  `TROCKEN`; gezählt wird nur die Zeit, in der die Erde feucht war. Alte Stände schneidet `zhState` auf höchstens eine Kanne zu. `zhDurst` sagt, wie sehr eine Pflanze hängt, `zpSchlaff`/`zpWelk` (3D) und
  `zp2Welk` (2D) biegen und färben sie. Schilder `ZB_SCHILD` (`js/zuhause-bau.js`), Karte `zaBeetBalken`, Wasserblock vom Beet aus `zaBlockEintrag` und `zaBlockPlatz`.
- **Drehen:** `js/zuhause-drehen.js` (Vorsilbe `zq`). Schmuck und Möbel haben die Vierteldrehung an vierter Stelle in `bau`, Türme als Ziffer in ihrem Code (`zuDreh`, `zuMitDreh`, `ZT_DREHUNG`),
  Beete als Bit in `bl`. `zbkDrehe` rundet hin und zurück so, dass vier Drehungen genau am Anfang enden. Die Mainbase dreht nur ihre Tür (`hs[7]`). Bilder für die 2D-Ansicht malt `js/zuhause-bauleute2d.js`
  aus dem 3D-Modell, Türme `js/zuhause-tuerme2d.js` von vier Seiten, Beete längs `zqBeet2`. Das Besuchspaket trägt die Drehung mit; ein Spiel bis 16.65 zeigt dieselben Stücke ungedreht.
- **Preise:** `ZA.base`, `ZA.mine.gold`, `ZU.stufen`, `ZU.turm`, `ZU.arten`, `ZT_PREIS`, `ZG.landPreis`, `ZH.beete.neu`, `ZG.liste`. Rückgabe `ZU.rueck` (Hälfte) und `ZU.rueckTurm` (Viertel). Beim Umrechnen von
  Ständen vor 16.57 gelten die alten Preise (`ZG_ALT_*` in `js/zuhause-grund.js`), damit niemand mehr Gold bekommt, als er bezahlt hat.

### Technik Teil 21

- **Werte:** `ZU.arten[4…7]` in `js/zuhause-turmneu.js` mit `je` (Höchstzahl der Art), `kette`, `flaeche`, `atem` und `strahl`; Fähigkeiten `ZT_EIGEN[4…7]`, Aufpreis `ZT_PREIS_ART`. Der Turmcode bleibt gleich
  gebaut (Art × 10 + Stufe, dazu Fähigkeiten und Drehung), deshalb brauchen Spielstand und Besuchspaket nichts Neues; ein Spiel bis 16.66 zeigt unbekannte Arten als Pfeilturm.
- **Aussehen in 3D:** Der feste Turm steckt in `PROP3.zhturm` (`tnTurm3`, Ruine `tnRuine`). Was sich bewegt, ist je Turm eine einzige Figur mit Knochen (`tnModell3`, `tnHaltung3` in `js/zuhause-turmwesen.js`): Spule
  mit Reifen, Golem, Drache (Körper und Flügel wie die Flugdrachen, `flugdrache3`) und Seele. Das ist ein Zeichenaufruf je Figur statt vieler Einzelteile.
- **Angriffe:** `tnAngriff` läuft auf dem Rechner des Gastgebers und entscheidet, wer getroffen wird; `tnNachwirken` rechnet Feuer am Boden, Brennen und Nachbeben. Gäste bekommen wie bisher nur „Schuss von Turm x auf y“
  mit einer Kennzahl für die Sonderangriffe, `tnSchuss` macht daraus Blitze, Felsen, Feuer und Strahl (`js/zuhause-turmzauber.js`).
- **2D-Ansicht:** `js/zuhause-turmneu2d.js` malt Turm und Figur aus denselben 3D-Modellen über `js/zuhause-bauleute2d.js`, je Haltung ein Bild im Zwischenspeicher. Höhen in der gekippten Ansicht rechnet `ztOrt2`, der
  fliegende Drache ist ein eigenes Objekt (`tnflug`), damit er vor und hinter Mauern richtig liegt.
- **Vorab gebaut:** Figuren, Felsen und Strahlen der stehenden Türme entstehen vor der Welle (`zvPlan` in `js/zuhause-fluessig.js`), damit der erste Schuss nicht ruckelt.

### Technik Teil 22

- **Bauernhof:** Werte in `HOF` (`js/zuhause-hofwerk.js`), Stand `Z.hof = [Stufe, Zeit, Eier, Honig, Milch]` (die drei letzten sind Reste vom letzten Rechnen). `zaHofRechnen` zählt bis zum Lager hoch, auch über die Zeit
  ohne Spiel; `zaHofPruefen` prüft geladene Stände. Ausbau ist ein Auftrag `hf` in `Z.jobs`. Gäste sehen Stufe und Füllstand (`zaHofPaket`), ein Spiel bis 16.67 zeigt den Hof gar nicht.
- **Aussehen:** Gebäude, Zaun und Tisch stehen fest in `PROP3.zhhof` (`js/zuhause-hof.js`), Form je zwei Stufen (`hoForm`). Die Tiere sind je Art ein Modell mit Knochen (`js/zuhause-hoftiere.js`), ihre Runden kommen aus festen
  Wegen, nicht aus dem Netz. Der Hofboden besteht aus echten Bodenkacheln, flache Flächen knapp über der Wiese flimmern.
- **2D-Ansicht:** `js/zuhause-hof2d.js` und der hintere Teil von `js/zuhause-presse.js` malen dieselben Modelle über `js/zuhause-bauleute2d.js`. Halme und Grasbüschel werden direkt gemalt, als Teil eines Stücks bekäme jeder Halm einen Umriss.
- **Saftpresse:** Das Gestell ist fest (`saftPresse3`), Spindel, Obst und Saftspiegel bewegen sich beim Pressen (`saftStart`, `saftLauf`). Ein weiterer Druck auf „Pressen“ läuft gleich danach ab (`SAFT_AN.dann`).
- **Säfte:** `SAFT_REZEPTE` in `js/zuhause-saft.js`; jeder Saft ist ein Vorrat (`FANG[id]`, Art `saft`). Was wirkt, steht in `p.koch.saft` und `p.koch.saftT` (Sekunden), gezählt in `saftN` und `saftRez`. Eingehängt in `playerStats`
  (Werte), `gainXp` (Erfahrung) und die Leiste mit den Wirkungen (`saftBuffTick`). Im PvP schaltet `saftImPvp` die Kampfwerte ab.

### Technik Teil 23

- `js/zuhause-glanz.js`: `zgxSteine` (Reihe je Fähigkeit), `zgxLeiste` (Leiste je Gebäude, bis 20 Steine), `zgxSkill` und `zgxBau` (Stein, Funken, Streif, Text, Klang, Vibration). Alle Teile sind eigene Elemente im Dokument
  mit `Element.animate` und räumen sich danach selbst weg.
- **Karte sofort neu:** `ztFkAusbauen` baut die Karte gleich nach dem Kauf neu und spielt erst dann die Bewegung ab. Der Klick in `js/zuhause-ueberfall.js` leert `zaK.key` deshalb **vor** der Aktion; danach hätte der
  nächste Takt die Karte noch einmal gebaut und die Bewegung weggerissen.
- Das große Banner in der Bildmitte kommt nur noch, wenn keine Karte offen ist.

### Technik Teil 24

- **Turm-Code:** Die Form (1–5) steht weiter in der Einerstelle, dazu kommt vorn die Feinstufe: `… + ZT_FEIN (10 Millionen) × 0–4`. Stufe = `ZU.formAb[Form − 1] + Feinstufe`. Alte Codes ohne Feinstufe
  stehen damit von selbst auf 1, 5, 10, 15 oder 20. `zuTSt` liefert die Form (für Modelle und Bilder), `zuTStufe` die Stufe 1–20, `zuTDef` die Werte der Stufe, `zuTCodeSt(ai, st)` und
  `zuCodeStufe(c, st)` bauen Codes. `zuCodePruefen` begrenzt die Feinstufe je Form.
- **Werte je Stufe:** `zuTTafel(ai)` rechnet einmal alle Stufen zwischen den fünf Formen gleichmäßig aus (Leben, Schaden, Reichweite, Zeit je Schuss, Bremsen, Fläche, Gießweite …). Preise stehen in `ZU.preise`,
  Bauzeiten in `ZA.turm`.
- **Aufträge** tragen `v: 20`. Fehlt es, stammt der Auftrag aus der Zeit mit fünf Stufen und wird beim Laden umgerechnet (`zaPruefen`).
- **Rückgabe:** `ZA.mine.alt`, `HOF.alt`, `ZT_ALT`, `ZT_ALT_EIGEN` und `preis` in den Formen sind die Preise bis 16.69.
- **Neuer Look:** `ZA_LOOK` und `zaLookVon` nennen die Stufen, `zaInfo` ergänzt `look` und `kommt`, `zaLookHtml` baut die Zeile. Bilder wie `haus@10`, `mauer@3` und `turm2:3` liefert `zbvIcon`.
  Mauern stehen darauf als drei Kacheln mit Pfeilern (`zbvMauerReihe`), an einem einzelnen Pfeiler sieht man die Stufe kaum. Die große Flamme zeichnet dort `ztStill3` mit denselben Zungen wie in den
  Feuerbecken (`ztLohe`), im Spiel macht das der Feuer-Shader.
- **Formen:** `ztFrost1`–`5` und `ztFeuer1`–`5` in `js/zuhause-tuerme.js`, Gewitter, Golem (`tnSteinwerfer1`, `tnKran2`, `tnJadeturm3`, `tnFestung4`, `tnBergkoenig5`, seit 16.71), Drache und Seele in
  `js/zuhause-turmneu.js`, die Mine in `js/zuhause-goldmine.js`. Bewegte Flammen und Splitter der
  hohen Formen liegen in einem Stück je Turm (`ztZier3`, `ztZierLauf`). Die 2D-Bilder entstehen aus denselben Modellen: Frost und Feuer über `ZT2W` (`js/zuhause-tuerme2d.js`), die vier besonderen
  Türme über `tn2Roh`, die Mine über `gm2Bild`. Jedes Bild wird einmal gezeichnet und dann behalten. Bollwerk: `ztBohlen`, `ztSchieferdach`, in 2D `zt2Bohlen` und
  `zt2Schieferdach` (`js/zuhause-tuerme2d.js`).
  Weil sich Türme drehen lassen, braucht jede Form auch eine Rückseite.
- **Golemturm (16.71):** Bis 16.70.1 waren die Formen breite Klötze, auf denen der Golem saß (Pyramide, Steinhände mit Thron) – das erkannte niemand als Turm. Jetzt sind alle fünf schlanke Türme mit Zinnen: Höhe
  der Plattform `ZT_PH[5]` 1,95 bis 3,05 Kacheln, Golem `TN.gr[5]` nur noch 0,62 bis 0,8. Er steht bis zur Hüfte in einer Luke (`tnLuke`) und wirft über die Zinnen. `tnFeldschaft` mauert den Schaft der Formen 1 und 2,
  `tnGoldader` legt Goldadern in den Sockel der Form 5. Wurfhöhe, Schatten (`tnGolemSchatten`), Ruine, Münze und Baubalken rechnen mit denselben Zahlen.
- **Last** (zwölf gemischte Türme der höchsten Form, Mine 20, Hof 10): bei Mittel 612.000 statt 649.000 Dreiecke und 145 statt 181 Zeichenaufrufe, bei Niedrig 214.000 statt 209.000 und 72 statt 70.
  In der 2D-Ansicht 4,4 statt 7,6 ms je Bild.
- **Höhe von Münze und Baubalken:** `zaMineHoch` und `zaBauOrt` rechnen mit der Höhe der Form (`zuSpitzeH`), `zaHoch2` streckt sie für die 2D-Ansicht. Vorher standen beide vor Flamme, Kristall und Kuppel.
- **Tropfen und Kurztext:** `ZB_TROPF` und `el.__k` in `js/zuhause-bau.js` (kurz, wenn der lange Text breiter wäre als das Beet im Bild), Knopf in `js/zuhause-handy.js` (`data-zhh="giessen"`) und `js/zuhause.js`
  (`zhTrockene`).

### Technik Teil 25

- **Golemturm:** siehe „Technik Teil 24“, Absatz „Golemturm (16.71)“. Die 2D-Bilder und die Bilder im Bauladen entstehen aus denselben Modellen.
- **Englisch:** Alle Texte aus `js/zuhause*.js` stehen in `js/sprachen/en.js`. Neue Texte im Zuhause bitte gleich mit übersetzen, prüfen mit
  `node --expose-internals tools/sprachen/schablonen.js en zuhause`.
- **Kurze Namen in engen Feldern** sind auch auf Englisch kurz („waters 3 tiles“, „Off“). Längere Übersetzungen schneidet die Karte im Bauladen mit „…“ ab.

### Technik Teil 26

- `js/zuhause-sterne.js`. Spielstand: `p.zuhause.sterne` = eine Ziffer je geschaffter Welle (1 abgewehrt + 2 Mainbase + 4 nichts zerstört), `p.zuhause.tru` = `[[Art 1–4, Stufe, Welle], …]` (höchstens 200, darüber öffnet sich
  die älteste von selbst). `zstPruefen` hängt an `zhDekoPruefen` und räumt beides auf: falsche Länge, falsche Zeichen, fehlender erster Stern.
- **Wertung:** `zstNoch(L)` während der Welle (für die Anzeige), `zstWertung(Z, L, schutt)` am Ende in `zuEnde`. `L.hh0` merkt sich das Leben der Mainbase vom Anfang, `L.zertreten` die Beete; beides bleibt beim Wechsel des Hosts stehen.
- **Nachricht an Gäste:** `zue` trägt `st` (die Ziffer). Ältere Spielfassungen übergehen das Feld. Führt ein Gast den
  Kanal, wartet er nach einer abgewehrten Welle bis zu 1,5 s auf diese Meldung, denn nur der Besitzer zählt die Sterne.
- **Ansage:** `wlRufWeg()` nimmt die Ansage der nächsten Gruppe (`#wlRuf`) weg, sobald die Welle vorbei ist. Sonst läge
  sie über dem Ergebnis.
- **Erfahrung:** `zstXp` gibt zurück, was wirklich ankam (Doppel-EP, Säfte, Gilde), damit Karte und Zahl über dem Kopf gleich sind.
- **Bestenliste:** Die Datenbank-Regeln erlauben keine neuen Felder. Die Sterne stehen deshalb im Feld `liga`, das nie jemand gelesen hat: `s0123w041` (`zstRang`, gelesen von `rankStars` in `js/bestenliste.js`). Mehr dazu in
  `docs/konten-einrichten.md`.
- **Bilder:** Sterne und Truhen sind gezeichnete SVG (`zstStern`, `zstTruheBild`), als Bild für Listen `zstBild`.

### Technik Teil 27

- `js/zuhause-aufgaben.js`. Spielstand: `p.zuhause.auf` = `{ d: Tag, l: [[Art, Ziel, Stand, Sorte], …], t: getauscht, w: geschaffte Tage, h: heute alle geschafft, o: Fenster schon geöffnet }`. `zauPruefen` wirft kaputte Stände weg und
  behält dabei die geschafften Tage.
- **Auswahl:** `zauHeute` würfelt mit dem Namen und dem Tag (`aufgRng`), also auf jedem Gerät dasselbe. `ZAU_ART` beschreibt jede Aufgabe: Gruppe, wann sie geht, Ziel, Text, Bild.
- **Zählen:** `zauPlus(art, n, sorte)`. Die Funktionen, die es schon gab, sind am Ende der Datei umhüllt (`zhErnten`, `zuEnde`, `zaMineLeeren`, `zaAuftrag` …). Im Baukasten zählt erst das Verlassen: wenn etwas bezahlt wurde oder mehr
  dasteht als vorher. So bringt Bauen und Rückgängig nichts.
- **Meldung:** `zauMelden` zeigt Geschafftes nacheinander und wartet, solange eine Welle läuft oder Karte, Truhe, Fenster oder Baukasten offen sind.

## Die siebenundzwanzig Teile

| Teil | Inhalt | Stand |
|---|---|---|
| 1 | Tal mit Haus, Garten und Hausteich | 16.45 |
| 2 | Trophäen der besiegten Endbosse als kleine Statuen auf Sockeln; Rüstungsständer mit einem gespeicherten Aussehen der eigenen Figur | 16.46 |
| 3 | Garten: Beete bepflanzen, Kräuter und Gemüse wachsen in echter Zeit (auch offline), Ernte für das Kochen | 16.47 |
| 4 | Besuch: Gruppenmitglieder kommen ins eigene Tal; der Gastgeber schickt Trophäen, Ständer und Garten mit | 16.48 |
| 5 | Selbst einrichten (11 Plätze, 28 Stücke zum Kaufen), Wohnstufe mit „Ausgeruht“, Gartenstufe mit schnellerem Wachstum, mehr Ernte, Beeten 7 und 8 | 16.49 |
| 6 | Bauen-Modus (Beete, Kübel und Schmuck frei stellen), Beete 9–12, vier neue Saaten und Rezepte, Pflanzen klar erkennbar, fünf Schmuckplätze | 16.50 |
| 7 | Mauern und Tore bauen, Überfall-Leiste mit Uhrzeit, Wellen von Plünderern, die mit jeder Welle stärker werden | 16.51 |
| 8 | Wachtürme (5 Stufen), Bollwerk und Zitadellenmauer, größere Wellen, Haus mit Leben, Schaden bleibt bis zur Reparatur | 16.52 |
| 9 | Frost- und Feuertürme, Eisen-, Stahl- und Seelensteinmauer, Gießen, Wasserspender, Schilder über den Beeten, 20 Beete, Wachstum in Minuten | 16.53 |
| 10 | Hohe, detaillierte Türme, Mauern und Tore, neue Geschosse, Fähigkeiten je Turm (Doppelpfeil bis Meteor), Samen von der Gärtnerin, Pflanzen in sechs Ständen | 16.54 |
| 11 | Leeres, größeres Land im Wald: alles selbst bauen, versetzen und abreißen, gerade Linien, Land für Gold, Karte wie in echt | 16.57 |
| 12 | Mauern bis ans letzte Feld, Torhäuser mit zwei Flügeln, Hoftor mit Lichtschleier als Ausgang, Unterholz ringsum; am Handy so weit herauszoomen, dass das ganze Land im Bild ist (16.58.1) | 16.58 |
| 13 | Mainbase mit zehn Stufen von der Hütte bis zum Palast, alles antippen und verbessern, Bauzeiten, nur Gold, Goldmine mit 20 Stufen, Samen direkt am Beet wählen, neue Pflanzkästen, Wasserblock für fünf Beete | 16.59 |
| 14 | Baustoff je Stufe von Holz bis Seelenstein (Wände, Dach, Zimmer, Ecktürme), Wände und Dach in 15 Farben streichen, Schützen, Eismagierinnen und Feuerhüter auf den Türmen | 16.60 |
| 15 | Bildschirm am Handy aufgeräumt, Bauladen mit neun Abteilungen (Ressourcen, Verteidigung …) und großen Karten, Goldmine neu gebaut mit Förderturm, Lore und Goldkiste | 16.61 |
| 16 | Grafik daheim neu: von Hand gebaute Turmbesatzung, Mauern aus einzelnen Steinen, Dachziegel, Rauch, Wiese, Garten, Kochstelle, farbige Umrisse | 16.62 |
| 17 | Kleine Bauleute an jeder Baustelle, neues Gerüst mit Kran und Leiter, Arbeitsplätze passend zum Baustoff (3D und 2D), Auftragsliste am Laptop | 16.63 |
| 18 | Mainbase viel kleiner, dafür 20 Stufen mit Grenze nach Charakterlevel, alte Stände umgerechnet, „Umstellen“ verschiebt nur das eine Stück | 16.64 |
| 19 | Wellen auf Knopfdruck mit Vorschau, 12 bis 150 Plünderer in acht Horden, weniger Leben, Kriegshorn, kein Ruckeln mehr in der Welle | 16.65 |
| 20 | Pflanzen wachsen nur mit Wasser, Türme, Beete, Möbel und Schmuck drehen, neue Preise bis 750.000 Gold | 16.66 |
| 21 | Gewitter-, Golem-, Drachen- und Seelenturm ab Mainbase Stufe 8, je fünf Stufen mit eigenen Figuren und Fähigkeiten | 16.67 |
| 22 | Bauernhof mit Hühnern, Bienen und Kühen (zehn Stufen, sammelt auch offline), Saftpresse mit neun Säften und fünf neue Gerichte, je eine Stunde Wirkung | 16.68 |
| 23 | Steine je Stufe, die beim Skillen und Ausbauen golden aufspringen, mit Funken, Klang und Vibration | 16.69 |
| 24 | Ausbau deutlich teurer (Mainbase bis 3 Millionen), Türme mit 20 Stufen, alle fünf Stufen ein neuer Look mit Vorschau, Wassertropfen und Gießen-Knopf | 16.70 |
| 25 | Golemturm als schlanker Turm mit Zinnen (alle fünf Formen), das ganze Zuhause auf Englisch | 16.71 |
| 26 | Bis zu drei Sterne je Welle, Sternentruhen, Karte nach der Welle, Reiter „Sterne“ in der Bestenliste | 17.07 |
| 27 | Jeden Tag drei kleine Aufgaben für daheim mit Gold, Erfahrung, Tagestruhe und Wochentruhe | 17.07 |
