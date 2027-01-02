# Sprachen (seit 13.9, erweitert 15.46, 16.71, 16.74 und 16.75)

## Sprache wählen

- Auf dem Titelbildschirm über „Sprache · Language“, auf dem Startbildschirm über den Globus oben rechts.
- In den Einstellungen (O) unter „Sprache · Language“.
- Ohne eigene Wahl (seit 15.46) nimmt das Spiel die erste Sprache aus den Spracheinstellungen des Geräts
  (`navigator.languages`), die es gibt. Deutsche Geräte bleiben deutsch, alle anderen ohne passende Sprache bekommen Englisch.
  „in“ (alte Kennung) zählt als Indonesisch, „zh-TW/zh-HK“ bekommen 简体中文.
- Die Namen in `LANGS` (`js/sprache.js`) stehen in der eigenen Schrift der Sprache; Titel, Startbildschirm und
  Einstellungen bauen ihre Listen daraus, neue Sprachen erscheinen dort von selbst.

## Umfang je Sprache

Stand 16.75 (Einträge im Wörterbuch). Englisch ist vollständig bis auf die Versionsliste in der Hilfe; die anderen Sprachen sind es bis 15.46, Neueres zeigen sie auf Englisch:

| Sprache | Code | Einträge | Umfang |
|---|---|---|---|
| Deutsch | de | – | Original |
| English | en | 10.442 | alles, was im Spiel steht: Oberfläche, Fertigkeiten mit Texten, Monster, Gebiete, Gegenstände, Quests, Instanzen, Turm, Arena, Sets, Endgame Stufe 80, Einführung, Lernaufträge, Inschriften, Zuhause, Hilfe |
| Français, Español, Italiano, Polski, Nederlands, Português, Türkçe | fr es it pl nl pt tr | 6636–6647 | Oberfläche und alle kurzen Texte bis 100 Zeichen (Namen, Knöpfe, Meldungen, Infofelder), Stand 15.46. Längere und neuere Texte erscheinen auf Englisch. |
| Bahasa Indonesia, Русский, Tiếng Việt, 简体中文, 日本語, 한국어 | id ru vi zh ja ko | 6232–6234 | wie die Zeile darüber (seit 15.46). Weniger Einträge, weil die älteren Wörterbücher noch Schlüssel früherer Versionen enthalten. |

Nicht übersetzt werden: die Versionsliste in der Hilfe, die Antworten der Ratgeberin (`.rg-list`, eigene Datei, siehe unten), Namen von
Spielern und Eigennamen von NPCs (Vornamen bleiben, Rollen wie „Waffenhändler“ werden übersetzt; in 简体中文/日本語/한국어
und Русский sind die Namen der Dorfbewohner umschrieben).
Meldungen, die mit einem Namen beginnen („Goro hat die Gruppe verlassen.“), übersetzt das Spiel seit 15.46 (siehe unten);
Namen mitten im Satz übersetzen die Muster mit `{a}` (seit 16.71).

### Was noch fehlt (Stand 16.75)

- **Englisch:** nur noch die Versionsliste in der Hilfe.
- **Alle anderen Sprachen** zeigen alles, was nach 15.46 dazugekommen ist, auf Englisch (eigene Einträge fehlen, `en.js` springt ein), dazu die Antworten der Ratgeberin.
- Geprüft für 16.74: alle Fenster und Reiter mit jeder Klasse und jedem Weg (am PC oder am Handy quer, 874 × 402), alle 102 Bewohner auf beiden Geräten, alle Monster,
  Orte, Aufträge und Gegenstände mit echten Werten. Nur Eigennamen bleiben stehen.

## Ratgeberin (seit 16.75)

- Die deutschen Fragen und Antworten stehen in `js/daten/ratgeber-wissen.js` und in den `RATGEBER_WISSEN.push(…)` anderer Dateien, die englischen in
  `js/sprachen/ratgeber-en.js` (Schlüssel ist die deutsche Frage). Die Datei wird erst geholt, wenn jemand das Fenster in einer anderen Sprache öffnet;
  sie steht darum nicht im Vorrat von `sw.js`. Klappt das Laden nicht, zeigt das Fenster die deutschen Antworten mit Hinweis.
- Alle Sprachen außer Deutsch bekommen die englischen Antworten. Damit „cheval“, „馬“ oder „лошадь“ trotzdem „horse“ findet, baut `rgFremdBauen`
  (`js/ratgeber.js`) aus dem eigenen Wörterbuch und `en.js` eine Wortliste; was dort fehlt, steht unter `fremd` in `ratgeber-en.js`.
- Neue oder geänderte Antwort auf Deutsch: die englische nachziehen, dann prüfen mit `node --expose-internals tools/sprachen/ratgeber.js`
  (meldet fehlende, überzählige und veraltete Fassungen) und den Stand mit `--stand` festhalten.
- `p` an einem Eintrag ist der Vorrang in der Suche (0–5): Bei gleich guten Treffern steht der wichtigere oben.

## Zahlen (seit 16.75)

Das Spiel schreibt alle Zahlen deutsch (1.200 und 4,5). Auf Englisch, Chinesisch, Japanisch und Koreanisch macht `trZahlen` daraus 1,200 und 4.5, dazu
„35%“ ohne Leerzeichen; `toLocaleString('de-DE')` liefert dort gleich die englische Schreibweise. Alle übrigen Sprachen schreiben Zahlen wie auf Deutsch
oder verstehen sie so. Wer eine angezeigte Zahl wieder einliest, muss beide Formen kennen (Beispiel: `skvNums` in `js/fertigkeit-vorschau.js`).

## Schrift

- Chinesisch, Japanisch, Koreanisch: Systemschriften der Geräte (PingFang, Microsoft YaHei, Hiragino, Yu Gothic, Malgun
  Gothic, Noto CJK …), kein Download. Für Fenster in `css/style.css` (`:root:lang(..)` setzt `--font-body`/`--font-display`),
  für die Zeichenfläche (Namen über Köpfen, schwebende Texte, 3D-Beschriftungen) in `js/sprache.js`: der Setter von
  `ctx.font` fügt dieselben Schriften vor `sans-serif`/`serif` ein (`I18N_FONTS`).
- Vietnamesisch: Alegreya Sans und Marcellus SC haben die Zeichen mit zwei Akzenten (ế, ữ …) nicht – Fenster und
  Zeichenfläche nehmen Systemschriften (Segoe UI, Roboto, Arial …).
- `<html lang>` ist der Sprachcode (Chinesisch `zh-CN`), damit Browser die richtige Schriftform der Zeichen wählen.
  Die Knöpfe der Sprachliste tragen ihr eigenes `lang`.
- Lange Wörter (Russisch, Indonesisch, Vietnamesisch, Koreanisch) dürfen umbrechen, wenn sie sonst überlaufen würden
  (`overflow-wrap: break-word`, nicht `anywhere` – sonst zerfallen schmale Reiter wie „Гильдия“), Koreanisch bricht
  zwischen Wörtern um (`word-break: keep-all`). Russische und indonesische Feldbeschriftungen im Inventar stehen ohne Großbuchstaben.
- Satzzeichen am Ende („!“, „.“, „?“, „:“), die das Spiel von einem Schlüssel abtrennt, werden nach chinesischem oder
  japanischem Text in volle Breite gesetzt („胜利！“).

## So funktioniert es

- `js/sprache.js` lädt das Wörterbuch der gewählten Sprache (`js/sprachen/<code>.js`) noch vor den übrigen Skripten,
  bei allen Sprachen außer Englisch zusätzlich `en.js` als Rückfall für fehlende Einträge.
- Ein MutationObserver ersetzt jeden angezeigten Text, der einem Eintrag entspricht. Das gilt auch für `title`, `aria-label` und `placeholder`.
- Reihenfolge (seit 15.46): erst das eigene Wörterbuch mit allen Regeln unten, dann Zeilen mit „ · “ Teil für Teil im
  eigenen Wörterbuch, erst danach Englisch. So gewinnt nie ein englischer Eintrag mit Satzzeichen („Sieg!“) gegen den
  eigenen ohne („Sieg“).
- Zahlen werden zu Platzhaltern: Aus „Stufe 12“ wird zum Nachschlagen „Stufe {0}“. Ohne passenden Eintrag wird ein Wort
  vor einer Zahl allein übersetzt („Stufe 1/15“) – seit 15.46 nur, wenn hinter der Zahl kein Text mehr folgt.
- Zeichen am Rand gehören nicht zum Schlüssel: „· Lauftempo“, „(Dungeon)“, „📍 Sonnenwiesen“, „Tasche sortiert.“ finden
  „Lauftempo“, „Dungeon“, „Sonnenwiesen“, „Tasche sortiert“ (alle Zeichen, die weder Buchstabe noch Ziffer sind).
- „Name (Zusatz)“ wird in zwei Teilen übersetzt, wenn es beide Einträge gibt („Rotfuchs (Stufe 5)“ → „Red Fox (Level 5)“).
- „Bezeichnung: Text“ wird in zwei Teilen übersetzt, wenn es beide Einträge gibt („Tipp: Mit zwei Fingern …“ im
  Ladebild, „Ziel: Wilder Hund“; seit 15.46).
- Zeilen mit „ · “ werden Teil für Teil übersetzt („Dolch · Ninja · Selten · ab Stufe 15“); Teile ohne Eintrag, die
  auch Englisch nicht kennt (Ortsnamen), bleiben stehen.
- Steht eine Rolle vor einem Namen („Waffenhändler Goro“), wird nur die Rolle übersetzt – seit 15.46 nur, wenn danach
  wirklich ein Name steht (ein oder zwei großgeschriebene Wörter), damit „Keine Ausrüstung in der Tasche“ nicht zu
  „None Ausrüstung …“ wird.
- Steht ein Name vor einer Meldung („Goro hat die Gruppe verlassen.“, „Höllenhund taumelt – jetzt angreifen!“), bleibt
  der Name (Monsternamen werden übersetzt) und der Rest wird nachgeschlagen (seit 15.46). Wörter wie „Du“, „Der“, „Keine“
  gelten nicht als Name (`I18N_NOT_NAME`).
- Weiche Trennstellen (`&shy;`) entfernt `trText` vor dem Nachschlagen, der Schlüssel steht also ohne sie da (seit 16.71).
- **Aufzählungen** („Banditen, Skelette und Spinnen“) werden Teil für Teil übersetzt, aber nur, wenn jeder Teil einen Eintrag hat; das „und“
  kommt aus dem Eintrag „und“ (seit 16.71).
- **Muster mit Namen** (seit 16.71): Schlüssel dürfen neben Zahlen `{0}` auch `{a}` bis `{d}` enthalten, zum Beispiel
  `"{a} gibt es ab Mainbase Stufe {0}.": "{a} unlocks at Main Base level {0}."`. `i18nMuster` setzt nur ein, was wirklich ein Name, eine Dauer oder eine Aufzählung ist (`i18nName`),
  und übersetzt es dabei mit. Passt etwas nicht, bleibt der ganze Satz deutsch – lieber ganz deutsch als halb. `"„{a}“": "“{a}”"` gilt nur, wenn der Inhalt einen
  Eintrag hat.
- **Sätze im Spielcode so bauen, dass sie sich übersetzen lassen:** Teile mit „ · “ trennen statt Halbsätze aneinanderzuhängen, keine Beugung in Vorlagen,
  Zusätze wie „(Bauen → Verteidigung)“ in denselben Textknoten. Ein `<b>` mitten im Satz macht daraus drei Schlüssel.
- **Nichts wird zweimal übersetzt** (seit 16.71.1): Der Beobachter meldet auch die eigenen Änderungen. `I18N_FERTIG` merkt sich deshalb je Textknoten und
  Attribut, was `sprache.js` selbst eingesetzt hat, und `trText` legt fertige Texte im Speicher auf sich selbst. Sonst wird aus „Rot Hound“ (Faulhund) „Red Hound“
  und auf Französisch aus „Voie du Corps“ „Voie toi Corps“. Prüfen: `node tools/sprachen/doppelt.js en fr es` (übrig bleiben nur Wörter, die zugleich deutsche Schlüssel
  sind, wie „Siege“; im Spiel fängt sie `I18N_FERTIG` ab).
- Texte auf der Zeichenfläche laufen über `trText`. Das betrifft Namen über den Köpfen (`trName` in `zeichnen.js`) und schwebende Hinweise (`addText`).
  **Wer einen Namen malt, ruft immer `trName` auf:** Bis 16.73 standen die Namen über den Monstern, die Beute am Boden und der Zauberbalken in jeder Sprache auf Deutsch.
- **Stücke mit Zusatz** (seit 16.74): In einer Aufzählung darf jedes Stück einen Zusatz haben („Höhlenspinne (Stufe 18), Netzweber (Stufe 21)“, „3 × Drachenblut (M)“, `trStueck`).
  Text, der auf „ und“ endet, weil danach ein Bild kommt, wird ohne das „und“ nachgeschlagen, danach kommt es wieder dazu.
- **Was als Name gilt** (`i18nName`, seit 16.74 strenger): bis zu vier Wörter, das erste und das letzte groß geschrieben („Weg des Falken“), dazu Dauern („1 h 5 min“).
  Sonst hielt `{a} erwacht!` aus „Abaddor ist erwacht!“ „Abaddor ist“ für einen Namen.
- **Hinweise mit Umbrüchen** (`\n` im Hinweis, etwa bei Buffs; seit 16.74): `trZeilen` sucht zuerst den ganzen Hinweis (Umbrüche als Leerzeichen), sonst Zeile für
  Zeile, die Umbrüche bleiben. Neue Einträge also je Zeile anlegen („noch {0} min Spielzeit“).
- `trSetzen(el, text)` setzt einen Text gleich übersetzt ein und merkt ihn als fertig. Nötig, wenn direkt danach gemessen wird (Hinweiskasten, Sprechknopf, Ortsname).
- **Allgemeine Muster** (seit 16.74), die viele Einzeleinträge sparen und mit den eigenen Namen jeder Sprache arbeiten: `LVL {0} {a}`, `Map {a}`, `{a} oder {b}`, `Sprich mit {a}`,
  `Drei {a} erheben sich aus dem Boden.`
- **Platz für längere Wörter** (seit 16.74): Reiter im Charakterfenster brechen nicht mitten im Text um. `schriftPassend(el, rand)` in `oberflaeche.js` verkleinert die Schrift,
  bis der Text in sein Feld passt (runder Sprechknopf am Handy: „Tournament“). Lange Ortsnamen unter der kleinen Karte stehen am Handy in zwei Zeilen (`.zone-name.lang`).
- **Texte für beide Seiten nennen nie nur Kazehana** (seit 17.01): Schatten-Charaktere beginnen in Mondfall und dürfen vor
  Stufe 80 nicht nach Kazehana. In Antworten der Ratgeberin steht `{stadt}` (eigene Startstadt), sonst neutral „in jeder
  Stadt und jedem Lager“. Namen von Bewohnern dort immer über `{n:rolle}`.
- **Klingt ein Satz am Handy ganz anders als am PC** (seit 17.01): in Antworten der Ratgeberin `[[am PC|am Handy]]`, z. B.
  `[[drück {k:interact}|tipp auf den Sprechen-Knopf]]`; in den Lernaufträgen `lernJe(pc, handy)`, beide Fassungen brauchen
  einen Eintrag im Wörterbuch.
- **Tasten nie fest in einen Text schreiben** (seit 16.96): Am Handy gibt es keine, und am PC kann man sie umbelegen. Helfer in `js/tasten.js`: `keyHint('char')` = „ (C)“, `keyOder('ride')` = „ oder Taste R“,
  `serverWeg()` = „Server-Knopf (N)“ – am Handy bleiben die ersten beiden leer, der dritte heißt dort „Menü → Server“. In den Antworten der Ratgeberin steht `(Taste {k:char})`; `rgFill` setzt die belegte Taste ein und lässt
  die Klammer am Handy weg. Wörterbuch: `Taste {a}` und Muster mit `({a})` statt eines festen Buchstabens.
- Elemente mit der Klasse `no-tr` werden nicht übersetzt.

## Abdeckung prüfen und Wörterbücher erweitern

Die Werkzeuge liegen in `tools/sprachen/` (Aufruf dort: `cd tools/sprachen`). Zwischenergebnisse landen in
`tools/sprachen/daten/` und `tools/sprachen/ue/` (nicht im Repo; vorher `mkdir -p daten ue`):

| Skript | Aufgabe |
|---|---|
| `sammeln.js [port]` | startet das Spiel (Playwright, `python3 -m http.server <port>` im Repo), spielt alle Klassen und Wege, öffnet alle Fenster und Reiter, spricht alle NPCs an, rendert Infofelder von Gegenständen und Fertigkeiten und liest alle Datentabellen → `daten/laufzeit.json`, `daten/daten.json` (dauert 5–8 Minuten; `sammeln.js` und `bilder.js` schalten im Testbrowser die Sicherheitsregeln der Seite aus, `bypassCSP`, sonst lädt `helfer.js` nicht) |
| `statisch.js` | sucht deutsche Zeichenketten in `js/` und `index.html` (Meldungen, die selten erscheinen), auch den Rest von „${name} hat …“ → `daten/statisch.json` |
| `vorlagen.js` | Vorlagen mit Zahlen („… ab Stufe ${GF.level} …“, Ladebild-Tipps): Zahl-Ausdrücke werden zu „7“ → `daten/vorlagen.json` |
| `nachtrag-bauen.js <txt…>` | macht aus Textlisten anderer Helfer (`neue-texte-*.txt`) `daten/nachtrag.json` (ohne Überschriften, Erklärzeilen und Ratgeber-Abschnitte) |
| `pruefen.js` | schlägt jeden gesammelten Text mit derselben Logik wie das Spiel (`trOne` aus `sprache.js`) im eigenen Wörterbuch nach → Bericht je Sprache, `daten/fehlt-<code>.json`; liest `laufzeit`, `daten`, `statisch`, `vorlagen`, `nachtrag`, `alt` |
| `block.js <code> [von] [anzahl] [--kurz\|--lang]` | Arbeitsliste einer Sprache: `id <TAB> deutsch <TAB> englisch` |
| `master.js <codes> [von] [anzahl]` | gemeinsame Arbeitsliste mehrerer Sprachen (Vereinigung der fehlenden Schlüssel, ohne Muster-Einträge) |
| `einfuegen.js <code> <datei…>` | schreibt Übersetzungen (`id <TAB> Text` oder `+Schlüssel <TAB> Text`) ins Wörterbuch, prüft die Platzhalter; `=` heißt „nie übersetzen“ (→ `ignorieren.txt`), `==` heißt „in dieser Sprache gleich“ |
| `spalten.js <datei>` | mehrsprachige Datei (`#spalten fr es …`, je Zeile `id <TAB> fr <TAB> es …`, `-` = nichts) aufteilen und einfügen |
| `muster.js <code>` | zusammengesetzte Einträge aus Mustern („Fertigkeit: X“, „Endboss: X“, „X besiegen“ …, `muster-texte.js`) und den schon übersetzten Namen → `ue/<code>-muster.tsv` |
| `e80.js` | Namen der zwölf Prägungen der Stufe-80-Ausrüstung („Splitterschwert“) aus den „Ewigkeits…“-Einträgen aller Sprachen → `ue/<code>-e80.tsv` |
| `schablonen.js <code> <Dateianfang> [--alle] [--klein]` | liest die Texte direkt aus dem Quelltext (auch Vorlagen mit Verzweigungen und langes HTML), setzt sie zu den Textknoten zusammen, die das Spiel später anzeigt, und schlägt sie nach. Aufruf im Repo: `node --expose-internals tools/sprachen/schablonen.js en zuhause`. Liest seit 16.74 auch `js/daten/` und `index.html`; `--jetzt` zeigt dahinter die heutige Übersetzung und Wörter, die darin deutsch geblieben sind. Übrig bleiben auch Fehltreffer (CSS-Klassen, Tastennamen) (seit 16.71) |
| `alt-check.js <code>` / `altlauf.js <code>` | Schlüssel, die die älteren Sprachen haben und die eine neue Sprache (noch) nicht übersetzt |
| `trtest.js <code> "Text" …` | einen Text so übersetzen wie das Spiel (eigenes Wörterbuch zuerst, dann Englisch) |
| `ladetest.js <port> [codes…]` | lädt jede Sprache einmal (ohne Bilder): Seitenfehler, `html lang`, Schrift in Fenstern und auf der Zeichenfläche |
| `bilder.js <port> <b> <h> <tag> <codes…>` | Bilder je Sprache: Titel, Sprachliste, Startbildschirm, HUD, Inventar, Charakter, Schmied, Einstellungen |

Ablauf für neue Texte:

1. `node statisch.js`, `node vorlagen.js` und `node sammeln.js 8821` (Server auf Port 8821), danach `node pruefen.js`.
2. Englisch zuerst: `node block.js en 0 300`, Übersetzungen in eine Datei schreiben, `node einfuegen.js en datei.tsv`.
3. Danach alle anderen Sprachen gemeinsam: `node master.js fr,zh 0 200` (zeigt Deutsch und Englisch), eine Datei mit
   `#spalten fr es it pl nl pt tr id ru vi zh ja ko` schreiben, `node spalten.js datei.tsv`. Danach je Sprache
   `node muster.js <code>` und `node einfuegen.js <code> ue/<code>-muster.tsv` für die zusammengesetzten Einträge.
4. `node pruefen.js` muss für jede Sprache „fehlt: 0“ melden; jede Datei mit `node --check` prüfen.

Nachtrag aus einer Textliste (z. B. neue Texte eines Updates): entweder die Listen der Helfer mit
`node nachtrag-bauen.js ../neue-texte-*.txt` umwandeln oder selbst ein JSON-Array nach `daten/nachtrag.json` legen
(eine Zeile je Text, Zahlen dürfen drinstehen, sie werden zu `{0}`; Platzhalter `{0}` vorher durch Beispielzahlen
ersetzen). Dann ab Schritt 2 wie oben – `pruefen.js` liest `nachtrag.json` mit. Neue Gegenstandsnamen der Stufe 80:
`node e80.js` und je Sprache `node einfuegen.js <code> ue/<code>-e80.tsv`.
