# Komplett-Download (seit 15.95)

In den Apps (iPhone/iPad, Android, Windows) liegen alle Spieldaten auf dem Gerät: Klänge, Musik, Bilder und
Wörterbücher. Beim ersten Start lädt die App alles einmal herunter, nach einem Update nur die Dateien, die sich
geändert haben. Im Spiel lädt danach nichts mehr nach – vor allem keine Klänge mitten in großen Kämpfen –, und das
Spiel startet auch ohne Internet.

Im normalen Browser bleibt alles wie bisher (Laden bei Bedarf). Dort gibt es dasselbe auf Wunsch über
**Einstellungen → Audio → Spieldaten → „Alles herunterladen“**.

## Dateien

| Datei | Was |
|---|---|
| `js/komplett-download.js` | neu: Ablauf, Hintergrund-Faden (Web Worker mit derselben Datei), Anzeige, Einstellungen |
| `tools/komplett-liste.js` | neu: schreibt `komplett-liste.json` (bei jedem Release, siehe unten) |
| `komplett-liste.json` | neu, erzeugt: jede Spieldatei mit Größe und Prüfsumme |
| `sw.js` | Speicher `DATEN`, Download-Anfragen durchlassen, Merkzettel prüfen (`vorratGilt`), Bilder aus `DATEN`, Klänge ohne Nachsehen, `klangAblegen`, offline auch aus `DATEN`; `js/komplett-download.js` in `FILES` |
| `js/klang-dateien.js` | `sfxFiles.load` ohne Berührung (Dekodieren im `OfflineAudioContext`), `sfxFiles.vorab`, `sfxKampfSatz`, `sfxLeerlauf` |
| `js/klang-welt.js` | `snd.vorabUmkreis`: Monsterlaute im weiten Umkreis vorab dekodieren |
| `js/optionen.js` | Reiter Audio: Abschnitt „Spieldaten“ (`kdOptHtml`, `kdOptWire`) |
| `index.html` | `<script src="js/komplett-download.js">` nach `js/retten.js` (zuletzt) |
| `neue-texte-download.json` | neue Anzeigetexte für die Übersetzung (19 Einträge, alle 14 Sprachen) |

Keine Änderung an Spielstand, Netzwerk, Server oder Datenbank-Regeln.

Seit 16.91 stehen auch die Bilder der 2D-Monster (`bilder/mobs2d/`) in der Liste, mit einer 2 am Ende des Eintrags. Der
Download lädt sie nur, wenn beim Start die 2D-Ansicht eingestellt ist; wer in 3D spielt, lädt sie nie. Ohne den Download
holt das Spiel den Bogen einer Art, sobald ein Monster in der Nähe ist (`mob2dVorlauf`).

## Wann es läuft

- **Apps:** bei jedem Start. Erkannt wie überall im Spiel über `sozialStoreApp()` (sozial-freischalten.js): Capacitor
  (`?quelle=ios`), TWA (`?quelle=play`, Referrer `android-app://`), Electron/Windows (`?quelle=desktop`), Store-PWA
  (`?quelle=msstore`); für die Sitzung gemerkt.
- **Browser:** nur nach „Alles herunterladen“. Das merkt sich das Gerät (`localStorage` `seelenstein.komplett`, Feld
  `an`), danach läuft es bei jedem Start wie in der App. „Vom Gerät entfernen“ nimmt alles wieder weg.
- **Nie:** ohne Service Worker oder Cache-Speicher (dann nützt der Speicher nichts), im Wächter-Modus (`WAECHTER`).

Der Start wartet auf nichts, was das Spiel braucht: erst nach dem `load`-Ereignis der Seite (höchstens 3 s) plus 0,6 s,
und beim allerersten Start, bis der Service Worker installiert ist (höchstens 60 s). Die ganze Arbeit – Liste, Abgleich,
Laden, Prüfsummen – macht ein Web Worker, damit kein Bild des Spiels darauf wartet. Gibt es keinen Worker oder hat er
keinen Zugriff auf den Cache-Speicher, rechnet die Seite selbst (gleicher Code, `kdKern`).

## Ablauf

1. **Liste holen** (`komplett-liste.json`, rund 25 KB, an allen Zwischenspeichern vorbei).
2. **Abgleich** (`kdAbgleich`): jede Datei der Liste mit genauer Adresse im Speicher nachschlagen.
   - *Gleicher Stand wie beim letzten vollständigen Lauf* (der übliche Start): nur nachsehen, ob jede Datei noch mit
     Prüfsumme daliegt. Kein Netz, nichts wird gelöscht, 50–70 ms am PC im Hintergrund-Faden. Fehlt etwas (der
     Browser kann Speicher unter Druck leeren) oder hat ein Eintrag keine Prüfsumme mehr, kommt nur das in den Plan.
   - *Neuer Stand* (erster Lauf, Update mit geänderten Dateien): Einträge mit anderer Prüfsumme und Dateien, die nicht
     mehr in der Liste stehen, werden gelöscht. Einträge ohne Prüfsumme (früher bei Bedarf geladen) werden selbst
     geprüft und übernommen, statt sie neu zu laden.
3. **Merkzettel** `komplett-stand` in `DATEN` schreiben (Kopfzeile `x-vorrat-sw` = `VERSION` aus der Liste). Erst damit
   vertraut der Service Worker dem Speicher (siehe unten).
4. **Platz prüfen** (`navigator.storage.estimate`, mit 10 % und 30 MB Reserve). Zu knapp → „Speicher voll“.
5. **Laden** (`kdLaden`, `kdDatei`): zuerst schon vorhandene (nur prüfen), dann Kampfklänge, Bilder, Tierlaute, Musik,
   der Rest, zuletzt Wörterbücher; je Gruppe kleine zuerst. Vor dem Spiel drei Dateien gleichzeitig, im laufenden Spiel
   eine nach der anderen mit 0,3 s Pause. Jede Datei wird gegen die Prüfsumme der Liste geprüft; weicht sie ab
   (Zwischenspeicher, CDN), wird sie einmal mit `?v=<prüfsumme>` und `cache: 'reload'` neu geholt. Gespeichert wird immer
   mit der Prüfsumme des echten Inhalts, nie mit einer falschen Marke. Eine halbe Datei wird nie gespeichert.
6. **Fertig:** `seelenstein.komplett` bekommt `stand` und `bytes`; Meldung „Alle Spieldaten sind auf dem Gerät“ (nur wenn
   die Anzeige lief); danach die Kampfklänge vorab dekodieren.

Fortsetzen: Bricht der Download ab (App geschlossen, kein Netz), liegen alle fertigen Dateien schon im Speicher. Der
nächste Start (oder „wieder online“, die Rückkehr in die App, spätestens 90 s später) lädt nur den Rest; der
Fortschritt beginnt beim schon Geladenen.

## Speicher und Service Worker

| Speicher | Inhalt | gefüllt von | übersteht Updates |
|---|---|---|---|
| `seelenstein-v…` (`VERSION`) | `FILES`: Skripte, Stile, Seiten, Schriften, einige Bilder und Klänge | Service Worker beim Installieren (wie bisher) | nein |
| `seelenstein-klang-1` (`KLANG`) | `snd/`: Klänge, Tierlaute, Musik | Download (mit Prüfsumme) und wie bisher der Service Worker bei Bedarf (ohne) | ja |
| `seelenstein-daten-1` (`DATEN`) | Bilder, Wörterbücher, alles übrige außerhalb von `FILES`, dazu der Merkzettel | nur der Download | ja |

Jeder Eintrag des Downloads trägt seine Prüfsumme in der Kopfzeile `x-vorrat-hash` (SHA-256, die ersten 16 Zeichen,
wie in der Liste). Dateien aus `FILES` (außer `snd/` und `bilder/`) lädt der Download nicht noch einmal; sie sind in der
Liste mit einer `1` markiert.

Änderungen in `sw.js`:

- Anfragen mit der Kopfzeile `x-seelenstein-vorrat` (der Download) gehen am Service Worker vorbei.
- `vorratGilt()`: Der Merkzettel passt zur eigenen `VERSION`. Nur dann kommen Bilder zuerst aus `DATEN` und Klänge mit
  Prüfsumme ohne Nachsehen im Netz aus `KLANG`. Sonst gilt das bisherige Verhalten (Bilder aus dem Netz, Klänge einmal
  je Sitzung nachsehen) – nie veraltete Dateien, auch wenn die Liste beim Release vergessen wurde.
- `klangAblegen()`: Sieht der Service Worker bei einem Klang im Netz nach (Merkzettel passt noch nicht, z. B. direkt nach
  einem Update), ersetzt er einen Eintrag des Downloads mit gleichem Inhalt nicht. Vorher verlor der Eintrag dabei seine
  Prüfsumme und wurde danach in jeder Sitzung wieder im Netz nachgesehen. Eine andere Fassung ersetzt ihn wie bisher.
- Ohne Netz: zuerst `VERSION`, dann `DATEN`.
- Beim Aktivieren einer neuen Version bleibt `DATEN` erhalten (wie `KLANG`).
- Klänge mit `cache: 'reload'` (Musik in veralteter Fassung, klang-dateien.js) holt der Service Worker zuerst aus dem Netz.
- **Wörterbücher ziehen mit um (seit 17.01, `worteMitnehmen`):** Sie stehen bewusst nicht in `FILES` (jedes Gerät lädt nur
  seine Sprache). Beim Aktivieren einer neuen Version übernimmt der Worker sie aus dem alten Speicher; vorher fehlten sie
  bis zum nächsten Start mit Internet, und das Spiel lief ohne Internet auf Deutsch. Beim allerersten Besuch reicht
  `worteSichern()` (`js/spiel.js`) sie nach, sobald der Worker bereitsteht.
- **Jedes Skript und jeder Stil aus `index.html` muss in `FILES` stehen.** `tools/komplett-liste.js` bricht sonst ab
  (seit 17.01; `js/blender-modelle.js` fehlte dort seit 16.19, ohne Internet standen die Monster ohne Körper da).

## Fehlende Dateien beim Start (`js/laden.js`, seit 17.01)

Das Spiel besteht aus rund 280 Skripten, die Teile voneinander umhüllen. Kommt unterwegs eine Datei nicht an (Funkloch,
Wechsel zwischen WLAN und Mobilfunk), darf es nicht still ohne sie laufen: Dann fehlen Fenster oder Fähigkeiten.

- `js/laden.js` läuft als erste Datei im `<head>` und merkt sich in `LADEN.fehlt` jede eigene Datei, die nicht ankam. Ist
  die Seite durch, lädt sie bis zu zweimal von selbst neu (nur das Fehlende reist noch einmal). Hilft das nicht, steht
  oben „Ein Teil des Spiels ist nicht angekommen“ mit „Neu laden“; kommt das Internet zurück, lädt sie von selbst.
- Solange etwas fehlt, startet kein Spiel (`startGame`, `rettenWeiter`), damit nichts Unvollständiges gespeichert wird.
- Wörterbücher (`LADEN.worte`) sperren nichts: Nach denselben zwei Versuchen darf man trotzdem spielen.
- Geht es beim Laden 25 s nicht weiter, erscheint „Das Laden stockt“ mit „Neu laden“; lädt es doch, verschwindet es.
- Titelbildschirm: Ein Tipp auf „Spielen“, „Einstellungen“ oder „Sprache“ gilt auch, bevor alles da ist. Der Knopf zeigt
  dann den Fortschritt (Anteil der gelaufenen Skripte; die Gesamtzahl steht als `data-skripte` in `index.html`, das
  Werkzeug hält sie aktuell).
- **Neue Felder des Spielstands gehören immer in `SAVE_FIELDS` in `js/spieler.js`**, nicht nur per `push` ins eigene Modul:
  Fehlt das Modul einmal, ginge sein Stand sonst beim nächsten Speichern verloren.

## Anzeige

- Im **Titelbildschirm** über der Versionszeile (`.titel-fuss`), sonst im **Startbildschirm** unten in der Mitte:
  goldener Balken und „Spieldaten werden geladen … 45 % · 18 von 43 MB“ (nach einem Update „… werden aktualisiert …“).
- **Nie über dem laufenden Spiel.** Startet das Spiel während des Downloads, verschwindet die Anzeige; geladen wird
  weiter, aber sanfter (eine Datei nach der anderen).
- Erst ab 2 MB, die wirklich aus dem Netz kommen: Kleine Updates laufen still.
- Kurze Meldungen an derselben Stelle: „Alle Spieldaten sind auf dem Gerät“, „Keine Verbindung – geht später weiter“,
  „Nicht genug Speicher – Klänge und Bilder laden bei Bedarf“ (im Spiel stattdessen als Zeile im Protokoll).
- Höchstens fünfmal je Sekunde neu gezeichnet. Die Texte sind deutsch und werden wie alle Texte beim Anzeigen übersetzt
  (Teile mit „ · “ einzeln, Zahlen als `{0}`).

## Einstellungen → Audio → Spieldaten

| Zustand | Text | Knopf |
|---|---|---|
| Browser, noch nicht geladen | „Klänge, Musik und Bilder einmal auf dieses Gerät laden (43 MB). …“ | Herunterladen |
| lädt / prüft | Balken mit Fortschritt | Anhalten |
| angehalten | „Angehalten · 12 von 43 MB“ | Fortsetzen |
| kein Netz | „Keine Verbindung – geht später weiter“ | Fortsetzen |
| Speicher voll | „Nicht genug Speicher – …“ | Erneut versuchen |
| fertig (Browser) | „Alle Spieldaten sind auf dem Gerät · 43 MB“ | Vom Gerät entfernen |
| fertig (App) | „Die App hält Klänge, Musik und Bilder auf dem Gerät …“ | – |
| ohne Service Worker | „In diesem Browser nicht möglich.“ | – |

Die Größe im Hinweis kommt aus der Liste (still im Hintergrund geholt, wenn der Reiter aufgeht).

## Fehlerfälle

- **Kein Netz oder Liste nicht lesbar:** Das Spiel startet normal (aus dem Speicher, wenn schon einmal alles da war).
  Neuer Versuch bei „online“, bei der Rückkehr in die App oder nach 90 s.
- **Einzelne Datei fehlt auf dem Server (HTTP-Fehler):** wird ausgelassen; das Spiel lädt sie bei Bedarf wie bisher, der
  nächste Start versucht es noch einmal.
- **Speicher voll** (Schätzung vorher oder Fehler beim Schreiben): Meldung, `DATEN` wird gelöscht (samt Merkzettel).
  Damit arbeitet der Service Worker wieder wie im Browser, und Platz wird frei. Neuer Versuch erst bei neuem Stand, nach
  drei Tagen oder von Hand („Erneut versuchen“). `navigator.storage.persist()` wird in den Apps erbeten.
- **Liste beim Release vergessen:** Der Merkzettel trägt dann die alte `VERSION`, der Service Worker vertraut ihm nicht
  und arbeitet wie bisher. In der Konsole steht „[komplett] Liste ist für Version …“.
- **Update des Service Workers während des Downloads:** Der Download geht am Service Worker vorbei; `klangAblegen`
  verhindert, dass ein noch nicht abgeglichener Service Worker Prüfsummen löscht; das Vorab-Dekodieren wartet, bis der
  neue Service Worker übernommen hat (höchstens 30 s).

## Klänge vorab dekodieren

Bisher wurden Klangdateien erst nach der ersten Berührung geladen und dekodiert, Monsterlaute erst, wenn ein Monster
näher als 900 Pixel war – im großen Kampf kamen die ersten Laute neuer Familien deshalb noch aus dem erzeugten Klang.

- `sfxFiles.load` braucht keine Berührung mehr: Dekodiert wird im `OfflineAudioContext` (32 kHz, mono), abgespielt
  später im Klang-Kontext des Spiels. Nur sehr alte Browser ohne ihn warten weiter auf den Klang-Kontext.
- `sfxFiles.vorab(ids)`: in der Leerlaufzeit des Browsers (`requestIdleCallback`, Safari kurz danach), höchstens zwei
  Dateien zugleich. Mit ausgeschalteten Klängen nichts.
- Nach dem Abgleich (oder ohne Netz, wenn schon einmal alles da war) dekodiert `kdVorab` den Kampf-Satz
  (`sfxKampfSatz`): Treffer, Schwünge, Einschläge, alle Fertigkeiten, Bosslaute – am PC dazu alle Monsterlaute.
  Dekodiert im Arbeitsspeicher: Kampf 5,9 MB, Fertigkeiten 5,6 MB, Bosse 1 MB, alle Monster 14,3 MB. Musik nie (ein
  Stück dekodiert ≈ 20–30 MB).
- Im Spiel meldet `snd.vorabUmkreis` alle 2,5 s die Monsterfamilien bis 2600 Pixel an (Handy und PC).

## Release: Liste neu erzeugen (wichtig)

Bei **jedem** Release, nachdem `GAME_VERSION` (js/spiel.js) und `VERSION` (sw.js) erhöht sind:

```
node tools/komplett-liste.js
```

und `komplett-liste.json` mit einchecken. Das Werkzeug liest die Speichernamen und `FILES` aus `sw.js`, die Version aus
`js/spiel.js` und schreibt eine Zusammenfassung (Dateien je Gruppe, wie viel die Seite lädt). Neue Dateien in `css/`,
`fonts/`, `icons/`, `js/`, `bilder/`, `snd/` und neue Seiten im Hauptordner sind automatisch dabei; `video/`, `wiki/`,
`docs/`, `tools/`, `server/`, die App-Ordner und `sw.js` nicht.

Prüfen ohne zu schreiben (z. B. vor dem Hochladen oder in einer GitHub Action):

```
node tools/komplett-liste.js --pruefen
```

Exit-Code 1 und eine Liste der geänderten Dateien, wenn die Liste nicht mehr passt.

Vergessen ist nicht gefährlich, nur langsamer: Der Service Worker fällt aufs bisherige Verhalten zurück (siehe
Fehlerfälle), bis eine passende Liste kommt. Geänderte Dateien kommen dann bei Bedarf aus dem Netz.

Der „stand“ in der Liste ist eine Prüfsumme über alle Dateien, die der Download selbst lädt. Ändern sich bei einem
Release nur Skripte (`FILES`), bleibt er gleich: kein Abgleich mit Löschen nötig, nur der Merkzettel bekommt die neue
`VERSION`.

## Größe und Dauer

Stand 15.94 (`node tools/komplett-liste.js`):

| | Dateien | Größe |
|---|---|---|
| Liste gesamt | 398 | 53,2 MB |
| davon lädt der Download | 183 | 42,7 MB |
| – Musik | 14 | 28,8 MB |
| – Bilder | 63 | 6,3 MB |
| – Wörterbücher (alle 14 Sprachen) | 14 | 5,3 MB |
| – Klänge und Tierlaute | 91 | 2,0 MB |
| – Rest (Symbol) | 1 | 0,2 MB |
| `FILES` des Service Workers (wie bisher) | 265 | 12,1 MB |

Auf dem Gerät liegen damit rund 55 MB. Nach einem Update kommen nur die geänderten Dateien.

Dauer des ersten Downloads (42,7 MB) je nach Verbindung: 100 Mbit/s ≈ 4 s, 50 Mbit/s ≈ 7 s, 20 Mbit/s (gutes
4G) ≈ 18 s, 10 Mbit/s ≈ 36 s, 2 Mbit/s ≈ 3 min. Die eigene Arbeit (Prüfsummen, Speichern) ist klein: ungebremst am
lokalen Testserver dauerte der ganze Download 1,1 s. Der übliche Start kostet die Liste (25 KB) und den leichten
Abgleich (50–70 ms am PC, im Hintergrund).

## Tests

Playwright gegen eine Kopie des Spiels auf einem Testserver mit ETag/304, `max-age=600` (wie GitHub Pages), Drossel und
Offline-Schalter, je Test ein eigenes Browser-Profil (Neustart = Browser zu und wieder auf):

- **T1 App (`?quelle=ios`):** erster Start mit Fortschritt im Titel, alle 183 Dateien mit Prüfsumme, je Datei genau eine
  Anfrage; offline: Spiel startet, Kampf-Satz ohne Berührung dekodiert, Klang, Musik, Bild und Wörterbuch aus dem
  Speicher; Neustart online: nur die Liste, kein Klang und kein Bild aus dem Netz; Selbstheilung (fehlendes Bild,
  Klang ohne Prüfsumme).
- **T2 Update:** drei geänderte Dateien → genau diese drei geladen, alle 183 Einträge behalten ihre Prüfsumme, keine
  Anzeige; Update nur an Skripten → nichts geladen; Liste vergessen → Bilder wieder aus dem Netz, mit neuer Liste wieder
  aus dem Speicher.
- **T3 Browser:** ohne Einstellung kein Download, keine Liste, Klänge wie bisher; „Alles herunterladen“ mit Fortschritt
  in den Einstellungen, Neustart nur mit Liste, „Vom Gerät entfernen“, danach wieder wie bisher.
- **T5 Abbruch:** App bei gut 30 % geschlossen → der nächste Start lädt nur den Rest.
- **T6 Speicher voll:** Schätzung zu knapp und Fehler beim Schreiben → Meldung, `DATEN` gelöscht, Bilder wieder aus dem
  Netz, kein neuer Versuch beim Neustart, „Erneut versuchen“ in den Einstellungen (Kern auf der Seite, ohne Worker).
- **T7 ohne Liste:** Spiel startet normal, Download pausiert still.
- **T8 im Spiel:** Anzeige vor dem Spiel sichtbar, im Spiel versteckt, Download läuft weiter und wird fertig.
- In allen Tests: keine Seitenfehler (`pageerror`).

Übersetzungen: Jede Zeile, die der Download zeigen kann, wurde mit `trText` aus js/sprache.js in allen 14 Sprachen
nachgeschlagen (mit den Einträgen aus `neue-texte-download.json`); alle übersetzt, Platzhalter stimmen.

## Offene Punkte und Risiken

- **Übersetzungen einpflegen:** `neue-texte-download.json` in die Wörterbücher (js/sprachen/*.js) übernehmen, Ablauf
  wie in docs/sprachen.md. Bis dahin erscheinen die neuen Texte deutsch.
- **iPhone/iPad (WKWebView):** Service Worker gibt es nur dank App-Bound Domains (ios/README.md). Seit iOS 17 darf eine
  App je Herkunft bis etwa 15 % des Gerätespeichers nutzen; ältere iOS-Fassungen haben feste, kleinere Grenzen. Reicht
  es nicht, greift „Speicher voll“ (Rückfall wie im Browser). Unter Speicherdruck kann iOS die Daten löschen; dann lädt
  der nächste Start alles neu (der leichte Abgleich merkt das).
- **Android (TWA, Chrome):** bis 60 % des Speichers je Herkunft, aber „best effort“: Unter Speicherdruck kann Chrome die
  Daten der ganzen Seite räumen, wenn `navigator.storage.persist()` nicht gewährt wurde. Folge wie oben: neuer Download.
- **Mobile Daten:** Der erste Start lädt rund 43 MB ohne Rückfrage, auch im Mobilfunk und im Datensparmodus.
- **Erster Start:** Der Download teilt sich die Leitung mit dem Spiel (vor dem Spiel drei Dateien gleichzeitig, im
  Spiel eine).
- **Liste beim Release:** siehe oben. `--pruefen` könnte in eine GitHub Action, damit es nicht vergessen wird.
