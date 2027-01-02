# Konten einrichten (Version 7.4)

Damit man sich in Seelenstein registrieren und anmelden kann und die Charaktere auf jedem Gerät
(Handy, PC) gleich sind, braucht das Spiel einen kleinen Server zum Speichern. Dafür nimmt es ein
eigenes, kostenloses **Firebase-Projekt** (Google). Das dauert etwa 5 Minuten und braucht keine
Kreditkarte (Tarif „Spark“).

Solange das nicht eingerichtet ist, läuft alles wie bisher: Die vier Charakterplätze gibt es trotzdem,
sie liegen dann nur auf dem jeweiligen Gerät.

## 1. Projekt anlegen

1. <https://console.firebase.google.com> öffnen und mit einem Google-Konto anmelden.
2. **Projekt erstellen** → Name z. B. `seelenstein` → Google Analytics kann aus bleiben → **Projekt erstellen**.

## 2. Anmeldung mit Passwort einschalten

1. Links **Build → Authentication** → **Jetzt starten**.
2. Reiter **Anmeldemethode** → **E-Mail-Adresse/Passwort** → den ersten Schalter **aktivieren**
   (den zweiten „E-Mail-Link“ aus lassen) → **Speichern**.

Das Spiel macht aus dem Kontonamen intern eine Adresse wie `alper@spieler.seelenstein.app`. Es wird
nie eine Mail verschickt, man muss nichts bestätigen.

## 3. Datenbank anlegen

1. Links **Build → Realtime Database** → **Datenbank erstellen**.
2. Standort **Belgien (europe-west1)** → **Im gesperrten Modus starten** → **Aktivieren**.
3. Reiter **Regeln** → alles ersetzen durch:

```json
{
  "rules": {
    "konten": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
}
```

4. **Veröffentlichen**. Damit kann jedes Konto nur seine eigenen Charaktere lesen und schreiben.

## 4. Zugangsdaten holen

1. Oben links das Zahnrad → **Projekteinstellungen** → unten bei „Meine Apps“ auf **`</>` (Web)**.
2. Einen Namen eingeben (z. B. `seelenstein-web`), Hosting **nicht** anhaken → **App registrieren**.
3. Es erscheint ein Block `const firebaseConfig = { ... }`. Davon werden nur zwei Werte gebraucht:
   - `apiKey` (fängt mit `AIza` an)
   - `databaseURL` (z. B. `https://seelenstein-xxxx-default-rtdb.europe-west1.firebasedatabase.app`)

   Fehlt `databaseURL` im Block, steht die Adresse auch oben auf der Seite **Realtime Database**.

Der `apiKey` ist kein Geheimnis – er steht bei jeder Firebase-Webseite offen im Code. Geschützt wird
alles durch die Regeln aus Schritt 3.

## 5. Ins Spiel eintragen

In `js/konto-config.js` die Zeile `const CLOUD_CONFIG = null;` ersetzen durch:

```js
const CLOUD_CONFIG = {
  apiKey: 'AIza...',
  databaseURL: 'https://seelenstein-xxxx-default-rtdb.europe-west1.firebasedatabase.app'
};
```

Danach erscheint auf dem Startbildschirm das Feld **Konto** mit „Anmelden“ und „Registrieren“.

## Optional: Schlüssel absichern

In der Google Cloud Console (**APIs & Dienste → Anmeldedaten** → den „Browser key“ des Projekts)
kann man unter **Websitebeschränkungen** `https://guendogdualper-coder.github.io/*` eintragen. Dann
funktioniert der Schlüssel nur noch auf der Spielseite.

## Was gespeichert wird

- Unter `konten/<Konto-ID>`: die vier Charakterplätze (als Text), welcher zuletzt gespielt wurde,
  welches Gerät welchen Charakter zuletzt übernommen hat (zufällige Kennung) und die Zeit des letzten
  Abgleichs.
- Passwörter speichert nur Firebase selbst (verschlüsselt); das Spiel merkt sich auf dem Gerät nur
  einen Anmeldeschlüssel, damit man angemeldet bleibt.

## Wie der Abgleich funktioniert

- Beim Start (angemeldet) und nach dem Anmelden holt das Spiel die Charaktere vom Konto.
- Beim Spielen wird höchstens alle 15 Sekunden hochgeladen, dazu sofort, wenn die App in den
  Hintergrund geht oder man „Charakter wechseln“ drückt.
- Wer einen Charakter startet, übernimmt ihn für sein Gerät. Ist derselbe Charakter auf einem anderen
  Gerät noch offen, merkt das Gerät es beim nächsten Abgleich (spätestens beim Zurückkehren in die App),
  speichert nicht mehr und lädt den neueren Stand. Ein vergessenes, offenes Spiel überschreibt also keinen
  neueren Fortschritt.
- Erste Anmeldung auf einem Gerät: Alle Charaktere, die schon auf dem Gerät sind, kommen mit ins Konto –
  auf freie Plätze, ohne einen Charakter im Konto zu überschreiben. Gleicher Name und gleiche Klasse gelten
  als derselbe Charakter (der weitere Stand bleibt). Ist kein Platz frei, wartet der Charakter auf dem Gerät
  und kommt dazu, sobald einer frei wird.
- Gelöschte Charaktere werden auch auf den anderen Geräten gelöscht.
- Beim Abmelden werden die Charaktere vom Gerät entfernt (sie bleiben im Konto).

Seit 16.93:

- **Zwei Geräte gleichzeitig:** Hochgeladen wird bedingt mit dem ETag des gelesenen Stands (`cloudExchange`, `cloudGet`,
  `cloudPut`). War ein anderes Gerät schneller, liest das Spiel neu, führt zusammen und schreibt noch einmal, bis zu
  viermal, danach ohne Bedingung. Vorher überschrieb das langsamere Gerät den neueren Stand (im Test in 38 von 40 Runden).
- **Derselbe Charakter auf zwei offenen Geräten:** Das ältere Gerät lädt einmal neu und bleibt dann in der
  Charakterauswahl (`accountStale` löscht den Merker zum Weiterspielen). Vorher übernahm es den Charakter gleich wieder,
  und beide warfen sich alle paar Sekunden gegenseitig hinaus.
- **Abmelden ohne Netz:** Lässt sich der neueste Fortschritt nicht hochladen, bleibt man angemeldet und bekommt eine
  Meldung. Vorher verschwand er mit den Charakteren vom Gerät.
- **Konto auf einem anderen Gerät gelöscht:** Findet das Spiel auf dem Server nichts mehr, obwohl es dort schon einen
  Stand dieses Geräts gab, prüft es die Anmeldung neu. Gilt sie nicht mehr, meldet es ab und sagt das auch mitten im
  Spiel; die Charaktere bleiben auf dem Gerät. Vorher legte es die gelöschten Daten wieder an.
- **Konto ohne Charakter** gilt nicht mehr als leer (sonst kam nach jedem Neuladen der Pflichtdialog für ein neues Passwort).
- Beim Schließen der App gehen Stände über 50.000 Zeichen ohne `keepalive` hinaus (der Browser erlaubt dort nur 64 KB).
  „Charakter wechseln“ wartet höchstens 6 Sekunden auf das Hochladen.

## Post, Auktionshaus und Konto-Lager (seit 13.63)

Briefe, Auktionen und das gemeinsame Lager eines Kontos liegen ebenfalls in der Realtime Database. Damit das
funktioniert, müssen die **Regeln** erweitert werden (sonst meldet das Spiel „Der Server hat abgelehnt …“):

1. Firebase-Konsole → **Build → Realtime Database** → Reiter **Regeln**.
2. Alles ersetzen durch den folgenden Block (die bisherige Regel für `konten` ist darin enthalten) → **Veröffentlichen**.

```json
{
  "rules": {
    "konten": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "lager": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid",
        ".validate": "!newData.exists() || (newData.child('items').isString() && newData.child('items').val().length <= 400000)"
      }
    },
    "namen": {
      ".read": "auth != null",
      "$name": {
        ".write": "auth != null && (!data.exists() || data.child('uid').val() === auth.uid) && (!newData.exists() || newData.child('uid').val() === auth.uid)",
        ".validate": "!newData.exists() || (newData.child('uid').isString() && newData.child('name').isString() && newData.child('name').val().length <= 14)"
      }
    },
    "post": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid",
        "$id": {
          ".write": "auth != null && !data.exists() && newData.child('vonUid').val() === auth.uid",
          ".validate": "newData.hasChildren(['an', 'von', 'vonUid', 'at']) && newData.child('text').isString() && newData.child('text').val().length <= 500 && newData.child('betreff').isString() && newData.child('betreff').val().length <= 40 && newData.child('gold').isNumber() && newData.child('gold').val() >= 0 && (!newData.child('ware').exists() || (newData.child('ware').isString() && newData.child('ware').val().length <= 20000))"
        }
      }
    },
    "auktion": {
      ".read": "auth != null",
      "$id": {
        ".write": "auth != null && ((!data.exists() && newData.child('uid').val() === auth.uid && newData.child('at').val() <= now + 60000 && newData.child('ende').val() <= now + 172860000 && !newData.child('kaeufer').exists()) || (data.exists() && !newData.exists() && data.child('kaeufer').exists() && (data.child('kaeufer/uid').val() === auth.uid || (data.child('uid').val() === auth.uid && data.child('kaeufer/at').val() < now - 3600000))) || (data.exists() && newData.exists() && !data.child('kaeufer').exists() && newData.child('kaeufer/uid').val() === auth.uid && newData.child('uid').val() === data.child('uid').val() && newData.child('von').val() === data.child('von').val() && newData.child('ware').val() === data.child('ware').val() && newData.child('preis').val() === data.child('preis').val() && newData.child('ende').val() === data.child('ende').val()))",
        ".validate": "newData.hasChildren(['uid', 'von', 'ware', 'preis', 'at', 'ende']) && newData.child('ware').isString() && newData.child('ware').val().length <= 5000 && newData.child('preis').isNumber() && newData.child('preis').val() >= 1 && newData.child('preis').val() <= 999999999 && newData.child('ende').val() <= newData.child('at').val() + 172800000",
        "kaeufer": {
          ".validate": "newData.hasChildren(['uid', 'art', 'at']) && ((newData.child('art').val() === 'kauf' && now < data.parent().child('ende').val() && data.parent().child('uid').val() !== auth.uid) || (newData.child('art').val() === 'abbruch' && data.parent().child('uid').val() === auth.uid) || (newData.child('art').val() === 'ablauf' && now >= data.parent().child('ende').val()))"
        }
      }
    }
  }
}
```

Was die Regeln sicherstellen:

- `konten/<uid>` und `lager/<uid>`: nur das eigene Konto liest und schreibt.
- `namen/<name>`: Jeder Charaktername gehört dem ersten Konto, das ihn anmeldet (zum Adressieren von Briefen).
  Lesen dürfen alle angemeldeten Spieler.
- `post/<uid>`: Nur der Empfänger liest, ändert (gelesen, abgeholt) und löscht seine Briefe. Andere dürfen dort nur
  **neue** Briefe anlegen, und nur mit ihrer eigenen Konto-Kennung als Absender.
- `auktion/<id>`: Alle angemeldeten Spieler sehen die Angebote. Einstellen nur im eigenen Namen (höchstens 48 Stunden).
  Ein Angebot kann genau einmal „übernommen“ werden (Kauf vor Ablauf, Abbruch nur durch den Verkäufer, Ablauf erst
  nach dem Ende) – ein zweiter Käufer wird vom Server abgewiesen, auch wenn sein Spiel den ETag-Abgleich nicht hätte.
  Löschen darf nur, wer übernommen hat (bzw. nach einer Stunde der Verkäufer, falls die Abrechnung hängt).

### So funktioniert es im Spiel

- **Post** (Postmeisterin in jeder Stadt und jedem Lager): Briefe an einen Charakternamen mit Text, Gold und bis zu
  sechs Sachen. Porto 10 Gold. Gold und Sachen werden erst gespeichert abgezogen, wenn der Server den Brief bestätigt
  hat; sonst bekommt man alles zurück. Abholen schreibt den Brief bedingt (ETag) ohne Anhänge zurück – so kann
  niemand Anhänge doppelt abholen, auch nicht auf zwei Geräten gleichzeitig.
- **Auktionshaus** (Auktionator in jeder Stadt und jedem Lager): Sofortkauf mit 12, 24 oder 48 Stunden Laufzeit,
  Einstellgebühr 1/2/3 % (mindestens 5 Gold), höchstens 20 Angebote je Konto. Gekauftes kommt per Post zum Käufer,
  der Erlös per Post zum Verkäufer; abgebrochene und abgelaufene Angebote kommen per Post zurück.
- **Konto-Lager**: Zugang kauft jeder Charakter einzeln (1.000 Gold), der Inhalt gehört dem ganzen Konto. Ohne Konto
  gehört er allen Charakterplätzen auf dem Gerät. Alte Lager einzelner Charaktere wandern beim nächsten Spielen
  automatisch ins gemeinsame Lager (nichts geht verloren; passt es nicht, gibt es zusätzliche Seiten zum Herausnehmen).
- Ohne Konto zeigen Post und Auktionshaus nur den Hinweis „nur mit Konto“.
- **Netzabbruch mitten im Schreiben (seit 16.93):** Kommt keine Antwort, ist offen, ob der Server geschrieben hat.
  `hdbSicher(tun, da)` sieht deshalb nach (bis zu viermal in rund 6 s) und schreibt nur dann noch einmal, wenn nichts
  angekommen ist: beim Abholen am Zeitstempel `abgeholt`, beim Kaufen und Abbrechen am `kaeufer`, beim Anbieten an der
  Kennung, beim Lager an `at`. Fremde Briefkästen kann man nicht lesen: Dort wird derselbe Brief noch einmal geschickt,
  und lehnt der Server ab, war er schon da. Vorher konnten beim Abholen Sachen verschwinden und beim Verschicken doppelt
  entstehen.
- **Einlagern** läuft wie Post und Auktionshaus über Treuhand (`klStore`): Die Sachen verlassen die Tasche sofort und
  kommen nur bei einem Fehler zurück.

### Grenzen

Die ganze Spiellogik läuft im Browser. Die Regeln verhindern doppelte Käufe, fremde Briefkästen und das Überschreiben
fremder Angebote, aber nicht, dass jemand mit einem manipulierten Spiel Gold oder Gegenstände „aus dem Nichts“ in einen
Brief oder ein Angebot schreibt (das gilt genauso für die Spielstände selbst). Echter Betrugsschutz bräuchte einen
eigenen Server, der Gold und Gegenstände verwaltet.


## Melden, Blockieren und Konto löschen (seit 13.77)

Für Google Play braucht das Spiel drei Dinge, die ebenfalls die Datenbank nutzen:

- **Konto löschen** (im Spiel: Startbildschirm → Konto → „Konto löschen“ oder Einstellungen → Konto; ohne Spiel:
  `konto-loeschen.html`, diese Adresse kommt in der Play Console unter „URL zum Löschen des Kontos“). Der Ablauf steht in
  `js/konto-loeschen.js`: Anmelden mit Name und Passwort (Firebase verlangt für das Löschen eine frische Anmeldung), dann
  `namen/<name>` (nur Namen mit der eigenen uid), eigene Auktionen (offene werden zuerst als „abbruch“ übernommen und dann
  gelöscht), `lager/<uid>`, `post/<uid>`, `meldezeit/<uid>` und `konten/<uid>` löschen und zuletzt das Konto selbst
  (`accounts:delete`). Das klappt schon mit den bisherigen Regeln; neu ist nur `.indexOn` bei `namen` (damit das Spiel die
  eigenen Namen gezielt findet statt alle zu lesen).
- **Blockieren**: Die Liste liegt auf dem Gerät und mit Konto zusätzlich in `konten/<uid>/blockiert` (keine neue Regel nötig).
- **Melden**: schreibt nach `meldungen/<id>` (nur schreiben, niemand außer dir in der Firebase-Konsole kann sie lesen) und
  gleichzeitig den Zeitpunkt nach `meldezeit/<uid>`. Die Regeln lassen höchstens eine Meldung pro Minute und Konto zu.

Dafür die Regeln (Firebase-Konsole → **Realtime Database** → **Regeln**) komplett durch diesen Block ersetzen
→ **Veröffentlichen** (enthält alle bisherigen Regeln):

```json
{
  "rules": {
    "konten": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "lager": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid",
        ".validate": "!newData.exists() || (newData.child('items').isString() && newData.child('items').val().length <= 400000)"
      }
    },
    "namen": {
      ".read": "auth != null",
      ".indexOn": ["uid"],
      "$name": {
        ".write": "auth != null && (!data.exists() || data.child('uid').val() === auth.uid) && (!newData.exists() || newData.child('uid').val() === auth.uid)",
        ".validate": "!newData.exists() || (newData.child('uid').isString() && newData.child('name').isString() && newData.child('name').val().length <= 14)"
      }
    },
    "post": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid",
        "$id": {
          ".write": "auth != null && !data.exists() && newData.child('vonUid').val() === auth.uid",
          ".validate": "newData.hasChildren(['an', 'von', 'vonUid', 'at']) && newData.child('text').isString() && newData.child('text').val().length <= 500 && newData.child('betreff').isString() && newData.child('betreff').val().length <= 40 && newData.child('gold').isNumber() && newData.child('gold').val() >= 0 && (!newData.child('ware').exists() || (newData.child('ware').isString() && newData.child('ware').val().length <= 20000))"
        }
      }
    },
    "auktion": {
      ".read": "auth != null",
      "$id": {
        ".write": "auth != null && ((!data.exists() && newData.child('uid').val() === auth.uid && newData.child('at').val() <= now + 60000 && newData.child('ende').val() <= now + 172860000 && !newData.child('kaeufer').exists()) || (data.exists() && !newData.exists() && data.child('kaeufer').exists() && (data.child('kaeufer/uid').val() === auth.uid || (data.child('uid').val() === auth.uid && data.child('kaeufer/at').val() < now - 3600000))) || (data.exists() && newData.exists() && !data.child('kaeufer').exists() && newData.child('kaeufer/uid').val() === auth.uid && newData.child('uid').val() === data.child('uid').val() && newData.child('von').val() === data.child('von').val() && newData.child('ware').val() === data.child('ware').val() && newData.child('preis').val() === data.child('preis').val() && newData.child('ende').val() === data.child('ende').val()))",
        ".validate": "newData.hasChildren(['uid', 'von', 'ware', 'preis', 'at', 'ende']) && newData.child('ware').isString() && newData.child('ware').val().length <= 5000 && newData.child('preis').isNumber() && newData.child('preis').val() >= 1 && newData.child('preis').val() <= 999999999 && newData.child('ende').val() <= newData.child('at').val() + 172800000",
        "kaeufer": {
          ".validate": "newData.hasChildren(['uid', 'art', 'at']) && ((newData.child('art').val() === 'kauf' && now < data.parent().child('ende').val() && data.parent().child('uid').val() !== auth.uid) || (newData.child('art').val() === 'abbruch' && data.parent().child('uid').val() === auth.uid) || (newData.child('art').val() === 'ablauf' && now >= data.parent().child('ende').val()))"
        }
      }
    },
    "meldungen": {
      "$id": {
        ".write": "auth != null && !data.exists() && newData.exists()",
        ".validate": "newData.hasChildren(['vonUid', 'von', 'gegen', 'grund', 'zeit']) && newData.parent().parent().child('meldezeit/' + auth.uid).val() === now",
        "vonUid": { ".validate": "newData.val() === auth.uid" },
        "von": { ".validate": "newData.isString() && newData.val().length <= 40" },
        "figur": { ".validate": "newData.isString() && newData.val().length <= 40" },
        "gegen": { ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 40" },
        "grund": { ".validate": "newData.isString() && newData.val().matches(/^(beleidigung|betrug|spam|name|sonstiges)$/)" },
        "text": { ".validate": "newData.isString() && newData.val().length <= 500" },
        "chat": { ".validate": "newData.isString() && newData.val().length <= 3000" },
        "ort": { ".validate": "newData.isString() && newData.val().length <= 60" },
        "version": { ".validate": "newData.isString() && newData.val().length <= 20" },
        "zeit": { ".validate": "newData.val() === now" },
        "$other": { ".validate": false }
      }
    },
    "meldezeit": {
      "$uid": {
        ".write": "auth != null && auth.uid === $uid && (!newData.exists() || !data.exists() || data.val() < now - 60000)",
        ".validate": "newData.val() === now"
      }
    }
  }
}
```

Was die neuen Regeln sicherstellen:

- `meldungen/<id>`: Jedes angemeldete Konto darf **neue** Meldungen anlegen, aber keine lesen, ändern oder löschen. Absender
  (`vonUid`) muss das eigene Konto sein, Grund ist einer von `beleidigung`, `betrug`, `spam`, `name`, `sonstiges`, Text höchstens
  500 Zeichen, Chatauszug höchstens 3000 Zeichen, keine weiteren Felder, Zeit = Serverzeit.
- `meldezeit/<uid>`: Zeitpunkt der letzten Meldung. Eine Meldung wird nur angenommen, wenn im selben Schreibvorgang dieser Zeitpunkt
  auf die Serverzeit gesetzt wird – und das geht nur, wenn die letzte Meldung über 60 Sekunden her ist.

### Meldungen bearbeiten

- Firebase-Konsole → **Realtime Database** → **Daten** → `meldungen`. Jede Meldung enthält `von` (Kontoname), `figur`, `vonUid`,
  `gegen` (gemeldeter Charaktername), `grund`, `text`, `chat` (die letzten bis zu 10 Chatnachrichten des Gemeldeten als JSON-Text),
  `ort` (Server · Kanal), `version` und `zeit` (Millisekunden seit 1970).
- Die Konto-Kennung zum gemeldeten Namen steht unter `namen/<name klein>` → `uid`. Ein Konto sperren: Firebase-Konsole →
  **Authentication** → Nutzer suchen (Kennung) → **Konto deaktivieren** (das Spiel meldet dann „Dieses Konto ist gesperrt.“).
- Laut Datenschutzerklärung werden Meldungen nach der Prüfung, spätestens nach 6 Monaten gelöscht – bitte erledigte Meldungen in der
  Konsole löschen.
- Kontaktadresse: In `js/spielerschutz.js` (`KONTAKT_EMAIL`) und in `datenschutz.html` die Platzhalter durch die echte Adresse ersetzen.
  Dann bietet das Spiel Spielern ohne Konto beim Melden eine E-Mail an.

### Feedback aus dem Spiel (bewerten.js)

Spieler mit Konto können unter Einstellungen → Konto (und über einen seltenen Hinweis im Spiel) **Feedback senden**: Art
(`fehler`, `wunsch`, `lob`), freiwillig 1–5 Sterne, Text 10–1000 Zeichen. Das Spiel schreibt in **einem** Vorgang nach
`feedback/<uid>/<id>` und die Serverzeit nach `feedbackzeit/<uid>` (wie beim Melden). Dafür in der Firebase-Konsole →
**Realtime Database** → **Regeln** den vollständigen Block aus `docs/firebase-regeln.json` einfügen → **Veröffentlichen**.
Neu sind darin nur `feedback` und `feedbackzeit`:

- `feedback/<uid>/<id>`: nur das eigene Konto, nur **neue** Einträge (kein Ändern), Pflichtfelder `von`, `art`, `text`,
  `zeit`; erlaubt sind außerdem `figur`, `klasse`, `stufe` (1–80), `sterne` (1–5), `geraet` (≤ 160 Zeichen), `version`;
  keine weiteren Felder; `zeit` = Serverzeit. Lesen kann niemand außer dir (Konsole/Dienstkonto). Ganz löschen darf nur
  der Besitzer (`feedback/<uid>`, beim Löschen des Kontos über `konto-loeschen.js`).
- `feedbackzeit/<uid>`: höchstens ein Feedback je 10 Minuten und Konto (das Spiel prüft das zusätzlich selbst).
- Lesen: Firebase-Konsole → **Daten** → `feedback` → je Konto die Einträge mit `von` (Kontoname), `figur`, `klasse`,
  `stufe`, `art`, `sterne`, `text`, `geraet` (App/Browser, 2D/3D, Bildschirm, User-Agent), `version`, `zeit`.
  Erledigtes bitte löschen; in der Datenschutzerklärung sollte das Feedback erwähnt werden.
- Ohne die neuen Regeln lehnt der Server jedes Feedback ab (das Spiel zeigt dann „Der Server hat das Feedback abgelehnt“).

### Grenzen beim Löschen

- Kauft gerade jemand ein Angebot des gelöschten Kontos, rechnet der Käufer es ab; der Erlös-Brief landet dann unter `post/<alte uid>`,
  ohne dass es das Konto noch gibt (selten, kann in der Konsole gelöscht werden).
- Ist das Spiel mit dem Konto auf einem anderen Gerät noch offen, gilt dessen Anmeldeschlüssel noch bis zu einer Stunde; lädt es in der
  Zeit hoch, entsteht `konten/<alte uid>` neu (ohne Konto dahinter). Danach meldet das Gerät sich von selbst ab.

## Bestenliste

Das Fenster **Bestenliste** (Startbildschirm, im Spiel Taste P bzw. Menü, am Handy auch unter „Freunde & Gilde“) zeigt die
besten 50 Charaktere nach **Stufe**, nach **Rangpunkten der Turnierarena** und seit 17.07 nach den **Sternen** aus den Wellen
daheim. Die Einträge liegen unter
`rangliste/<uid>_<platz>` als `{ name, cls, path, level, xp, rp, liga, at }` (ein Eintrag je Charakterplatz). Das Spiel
schreibt sie nach dem Hochladen ins Konto (`js/bestenliste.js`): Stufe, Rangpunkte, Sterne, Name, Klasse oder Weg geändert →
sofort, nur Erfahrung → höchstens alle 5 Minuten. Gelöschte Charaktere verlieren ihren Eintrag beim nächsten Abgleich,
„Konto löschen“ entfernt alle Einträge des Kontos.

**Die Regeln müssen dafür neu eingespielt werden**, sonst zeigt das Fenster „Bestenliste gerade nicht erreichbar“ (das
Spiel läuft trotzdem normal weiter): Firebase-Konsole → **Build → Realtime Database** → Reiter **Regeln** → alles durch den
Inhalt von `docs/firebase-regeln.json` ersetzen → **Veröffentlichen**. Neu darin ist nur dieser Teil:

```json
"rangliste": {
  ".read": true,
  ".indexOn": ["level", "rp", "liga"],
  "$id": {
    ".write": "auth != null && $id.beginsWith(auth.uid + '_') && $id.length === auth.uid.length + 2",
    ".validate": "newData.hasChildren(['name', 'cls', 'level', 'xp', 'rp', 'at'])",
    "name": { ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 16" },
    "cls": { ".validate": "newData.isString() && newData.val().matches(/^[a-z]{3,20}$/)" },
    "path": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9" },
    "level": { ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 80" },
    "xp": { ".validate": "newData.isNumber() && newData.val() >= 0" },
    "rp": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 50000" },
    "liga": { ".validate": "newData.isString() && newData.val().length <= 12" },
    "at": { ".validate": "newData.isNumber() && newData.val() <= now + 60000" },
    "$other": { ".validate": false }
  }
}
```

- `.read: true`: Die Liste kann jeder lesen, auch ohne Anmeldung (Startbildschirm). Sichtbar sind nur Charaktername,
  Klasse, Weg, Stufe, Erfahrung und Rangpunkte – und die uid im Schlüssel, aber kein Kontoname.
- Schreiben darf jedes Konto nur unter dem eigenen uid-Präfix (`<uid>_` plus eine Ziffer für den Platz).
- `.indexOn` ist nötig, weil das Spiel mit `orderBy="level"` bzw. `orderBy="rp"` und `limitToLast=100` abfragt; ohne Index
  lehnt der Server die Abfrage ab.
- **Sterne** (seit 17.07) stehen im Feld `liga`, das vorher niemand gelesen hat: `s0123w041` heißt 123 Sterne, höchste geschaffte
  Welle 41. So brauchte der Reiter keine neuen Regeln. Er holt alle Einträge (bis zu 500) und sucht hier die besten aus. Erst wenn
  es mehr als 500 Charaktere in der Liste gibt, fragt er zusätzlich mit `orderBy="liga"`; dafür steht `liga` seit 17.07 in
  `.indexOn`. Solange die alten Regeln eingespielt sind, fehlen ab 500 Charakteren nur die Sterne niedriger Stufen.
- Das Spiel blendet zusätzlich unplausible Einträge aus (Stufe über 80, Rangpunkte unter Stufe 10, unbekannte Klasse) und zeigt
  Namen nur als Text. Wer die Werte über die Schnittstelle fälscht, kann trotzdem eine falsche Stufe bis 80 eintragen –
  solche Einträge in der Konsole unter `rangliste` löschen.
## Bestenliste nachtragen (auch wer offline ist)

Die Reiter **Stufe** und **Turnierarena** zeigen alle eingetragenen Charaktere – egal ob ihr Besitzer gerade spielt.
Eingetragen wird ein Charakter aber vom Spiel seines Besitzers, also erst, wenn dieser nach dem Einspielen der Regeln
einmal angemeldet spielt. Damit auch alle anderen sofort in der Liste stehen, gibt es das Werkzeug
`tools/bestenliste-nachtragen.js`. Es liest alle Konten und legt die fehlenden Einträge an; vorhandene bleiben
unberührt. Charaktere von vor dem offiziellen Start (Konten ohne die Kennung des Neustarts) trägt es nicht ein.
Das Ausrüstungslevel (GS) fehlt bei nachgetragenen Einträgen, bis der Besitzer wieder spielt.

Es läuft über GitHub (Workflow **Bestenliste**, `.github/workflows/bestenliste.yml`): jede Nacht von selbst und auf
Knopfdruck. Einmalig einzurichten:

1. Zuerst die Regeln einspielen (Abschnitt „Bestenliste“ oben).
2. Firebase-Konsole → Zahnrad → **Projekteinstellungen** → Reiter **Dienstkonten** → **Neuen privaten Schlüssel
   generieren**. Es wird eine JSON-Datei heruntergeladen. Diese Datei ist ein Generalschlüssel für die Datenbank:
   nie verschicken, nie in einen Chat kopieren, nie ins Repository legen.
3. GitHub → Repository → **Settings → Secrets and variables → Actions → New repository secret**:
   Name `FIREBASE_DIENSTKONTO`, als Wert den gesamten Inhalt der JSON-Datei einfügen → **Add secret**.
   Danach die heruntergeladene Datei löschen.
4. GitHub → **Actions → Bestenliste → Run workflow**. Im Protokoll steht, wie viele Charaktere eingetragen wurden.

Ohne das Secret tut der Workflow nichts (er endet grün mit einem Hinweis).


## Boss-Ansturm: Wochenbestenliste (seit 16.10)

Der Reiter **Boss-Ansturm** im Fenster **Bestenliste** zeigt die schnellsten Zeiten der Woche (Montag bis Sonntag, Weltzeit)
je Klasse, getrennt **allein** und **in der Gruppe** (docs/boss-ansturm.md). Die Einträge liegen unter
`ansturm/<Woche>/<klasse>_<a|g>/<uid>_<platz>` als `{ name, t, n, lv, path, at }`: Woche als Jahr und Kalenderwoche
(z. B. `202650`), `a` allein, `g` Gruppe, `t` die Zeit in Sekunden, `n` wie viele mitgekämpft haben. Das Spiel schreibt
einen Eintrag nur bei einer neuen eigenen Wochenbestzeit und nur angemeldet.

**Die Regeln müssen dafür neu eingespielt werden** (wie bei der Bestenliste oben: Inhalt von `docs/firebase-regeln.json`
in der Firebase-Konsole unter **Realtime Database → Regeln** einfügen → **Veröffentlichen**). Bis dahin zeigt der Reiter
die Spieler im eigenen Kanal und die eigenen Charaktere auf dem Gerät; das Spiel läuft normal weiter. Neu ist nur dieser
Teil:

```json
"ansturm": {
  ".read": true,
  "$woche": {
    "$liste": {
      ".indexOn": ["t"],
      "$id": {
        ".write": "auth != null && $id.beginsWith(auth.uid + '_') && $id.length === auth.uid.length + 2 && $woche.matches(/^20[0-9]{4}$/) && $liste.matches(/^(krieger|ninja|schamane|nekromant|magier)_(a|g)$/)",
        ".validate": "newData.hasChildren(['name', 't', 'n', 'lv', 'at'])",
        "name": { ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 16" },
        "t": { ".validate": "newData.isNumber() && newData.val() >= 120 && newData.val() <= 3600" },
        "n": { ".validate": "newData.isNumber() && (($liste.endsWith('_a') && newData.val() === 1) || ($liste.endsWith('_g') && newData.val() >= 2 && newData.val() <= 3))" },
        "lv": { ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 80" },
        "path": { ".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() <= 9" },
        "at": { ".validate": "newData.isNumber() && newData.val() <= now + 60000" },
        "$other": { ".validate": false }
      }
    }
  }
}
```

- Lesen darf jeder (auch ohne Anmeldung). Sichtbar sind Charaktername, Stufe, Weg, Zeit und Gruppengröße.
- Schreiben darf jedes Konto nur unter dem eigenen uid-Präfix, nur in gültige Wochen und Listen und nur Zeiten zwischen
  2 und 60 Minuten.
- `.indexOn` ist nötig, weil das Spiel mit `orderBy="t"` und `limitToFirst=50` abfragt.
- Die Zeit misst das Spiel selbst; wer die Schnittstelle fälscht, kann trotzdem eine falsche Zeit (ab 2 Minuten)
  eintragen. Solche Einträge in der Konsole unter `ansturm` löschen. Alte Wochen kann man dort ebenfalls löschen
  (das Spiel liest nur die laufende).
