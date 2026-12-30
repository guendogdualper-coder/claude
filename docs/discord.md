# Discord-Server

Der Server wird von einem Programm aufgebaut. Kanäle, Rollen, Rechte, Regeln und alle Texte stehen in `tools/discord/plan.js`, die Bilder in `tools/discord/bilder/`, die Klänge kommen aus `snd/` und `tools/discord/klaenge/`.

**Stand:** Der Server steht seit dem 28.12.2026. Der Link für alle ist `seelenstein.online/discord`. Er führt bis zum 4. Januar 2027 auf die Einladung mit der Rolle Gründungsmitglied, danach von selbst auf die dauerhafte. Diese Seite schreibt `node tools/discord/seite.js ergebnis.json` (die Ergebnisdatei kommt aus `bauen --ergebnis`). Den Knopf gibt es auf dem Startbildschirm, in der Hilfe, in den Einstellungen und im Wiki.

## Einmal einrichten

1. In Discord links auf das **Plus**, dann **Selbst erstellen**. Name: Seelenstein. Der Server bleibt leer. (Bots dürfen keine Server anlegen, das muss ein Mensch machen.)
2. Auf `discord.com/developers/applications` **New Application** anlegen, Name Seelenstein. Links auf **Bot**, dann **Reset Token** und den Schlüssel kopieren.
3. Den Schlüssel als GitHub-Secret speichern: Repository → Settings → Secrets and variables → Actions → **New repository secret**, Name `DISCORD_BOT_TOKEN`. Er gehört nie in den Chat und nie ins Projekt. Gemeint ist der **Token** von der Seite „Bot“, nicht der „Public Key“ (General Information) und nicht das „Client Secret“ (OAuth2).
4. Den Bot auf den Server holen: `https://discord.com/oauth2/authorize?client_id=<Application ID>&scope=bot&permissions=8&guild_id=<Server-ID>` öffnen und bestätigen (Rechte des Bots: Administrator).
5. In `tools/discord/auftrag.json` steht, was `server.js` tun soll, zum Beispiel `{ "nr": 1, "befehl": ["bauen", "--nur-zeigen"] }` (zeigt nur, was passieren würde) und danach `{ "nr": 2, "befehl": ["bauen"] }`. Jede Änderung an dieser Datei startet den GitHub-Lauf „Discord-Server“ (`.github/workflows/discord.yml`). Die Einladungslinks stehen am Ende im Protokoll.

Ohne GitHub geht es auch: `DISCORD_BOT_TOKEN` als Umgebungsvariable setzen (oder den Schlüssel im sicheren Formular der Sitzung speichern: Host `discord.com`, Kopfzeile `Authorization`, Präfix `Bot`) und `node tools/discord/server.js bauen --ergebnis datei.json` selbst starten.

Der Bot braucht das Recht „Administrator“. Kommt die Meldung, dass er eine Rolle nicht ändern oder die Rollen nicht sortieren darf: Servereinstellungen → Rollen → die Rolle des Bots ganz nach oben ziehen und noch einmal bauen.

## Wer ist neu? Kanal „neu-dabei“ und Begrüßungs-Bot

Ganz oben auf dem Server steht `🎉・neu-dabei・new-here`. Alle sehen ihn, egal welche Sprache sie gewählt haben, schreiben kann dort nur das Team. Der Bot (`tools/discord/bot.js`) begrüßt dort jeden, der neu ist: ein Satz mit Namen, ein Bild mit Profilbild, Mitgliedsnummer und der gewählten Klasse, dazu 👋. Auf Deutsch, auf Englisch oder zweisprachig, je nachdem, was beim Beitreten gewählt wurde. Wählt jemand Sprache oder Klasse erst später (innerhalb einer Stunde), ändert der Bot seine Begrüßung ohne zweiten Ping. Sätze und Beschriftung stehen in `plan.js` unter `begruessung`, die Hintergründe sind `bilder/karte-*.jpg`, gezeichnet wird das Bild in `karte.js`.

**Installieren** (einmal, auf dem eigenen Server, Anmeldung wie in `docs/server-einrichten.md`):

1. `discord.com/developers/applications` → Seelenstein → **Bot** → **Reset Token** und den Schlüssel kopieren.
2. Als root starten, der Befehl fragt nach dem Schlüssel (nur dort einfügen, nie in den Chat):
   ```
   curl -fsSL https://seelenstein.online/server/discord-bot.sh | bash
   ```

Am Ende steht „FERTIG: Der Bot ist online“. Beim ersten Start legt er den Kanal an, stellt ihn als Kanal für Systemnachrichten ein, nimmt ihn in die Standardkanäle auf und begrüßt alle, die schon da sind (Nummer 1 ist, wem der Server gehört).

- **Neue Fassung** nach einer Änderung an `plan.js`, `bot.js` oder den Bildern: denselben Befehl noch einmal starten, sobald die Seite den neuen Stand hat. Von selbst holt er sich nichts. Nach dem Schlüssel fragt er dann nur, wenn der alte nicht mehr stimmt.
- **Neuer Schlüssel** (Reset Token): Der alte gilt sofort nicht mehr, der Bot hört auf. Denselben Befehl noch einmal starten und den neuen eingeben. Wird `DISCORD_BOT_TOKEN` bei GitHub benutzt, dort ebenfalls ändern, es ist derselbe.
- **Nachsehen:** `systemctl status seelenstein-bot`, Protokoll: `journalctl -u seelenstein-bot -n 50`. **Abschalten:** `systemctl disable --now seelenstein-bot`.
- **War der Bot aus,** meldet Discord neue Leute selbst als schlichte Zeile im selben Kanal. Er holt die Begrüßungen nach, sobald er wieder läuft.
- Schlicht bleibt es auch bei Bots, bei Leuten, die gleich wieder gegangen sind, und wenn mehr als acht in einer Minute kommen (Überfall). Namen, die der Wortfilter sperrt, stehen nicht im Bild.
- **Wer den Kanal nicht sieht:** oben in der Kanalliste „Kanäle & Rollen“ → „Kanäle durchsuchen“ → Haken bei `neu-dabei`. Das kann nur bei Leuten vorkommen, die schon vor dem Bot da waren.
- **Was er nicht tut:** Er liest keine Chattexte und braucht dafür keine Sonderfreigabe bei Discord. Auf dem Server merkt er sich nur Nummern (IDs), keine Namen, und die höchstens eine Stunde. Er läuft als eigener Nutzer ohne Rechte, den Schlüssel kann nur root lesen.

Ganz ohne Bot geht es schlichter: in Discord selbst einen Kanal anlegen und unter Servereinstellungen → Übersicht als Kanal für Systemnachrichten wählen. Discord schreibt dann jeden Beitritt als kurze Zeile hinein.

## Deutsch und Englisch

- Beim Beitreten kommt zuerst die Pflichtfrage „Sprache · Language“. Wer „Deutsch“ wählt, sieht die deutschen Kanäle, wer „English“ wählt, die englischen. Beides zusammen geht auch. Umschalten kann man jederzeit oben in der Kanalliste unter „Kanäle & Rollen“.
- Jeder deutsche Kanal hat ein englisches Gegenstück (`paare` in `plan.js`). Für alle da sind `screenshots`, `mainbase` und die Sprachkanäle, das Team spricht deutsch.
- Gesperrt ist dafür nichts: Die Sprache blendet Kanäle nur ein und aus. Wem der Server gehört, der sieht immer alle.
- Wer einen deutschen Text ändert, ändert den englischen gleich mit. Die Probe meldet, wenn eine Seite einen Kanal, ein Schild oder eine Nachricht mehr hat.

## Später ändern

- Dafür braucht der Bot wieder einen gültigen Schlüssel. Ist der alte ungültig gemacht: auf der Seite „Bot“ **Reset Token** drücken und den neuen als Secret `DISCORD_BOT_TOKEN` speichern (Schritt 3 oben). Der Server selbst läuft auch ohne Bot weiter.
- Text, Kanal oder Rolle in `plan.js` ändern und `bauen` noch einmal starten. Was schon stimmt, bleibt. Was abweicht, wird angepasst. Gelöscht wird nie etwas, auch keine selbst angelegten Kanäle.
- Neues zum Spiel: den Text auf Deutsch und auf Englisch in je eine Datei schreiben, dann `node tools/discord/server.js neuigkeit text.md --en text-en.md --bild bild.jpg --bild-en bild-en.jpg`. Ohne `--bild-en` nimmt der englische Kanal dasselbe Bild. Mit `--rufen` bekommen alle Bescheid, die „Neuigkeiten“ oder „News“ gewählt haben, jeder in seiner Sprache. Fehlt `--en`, kommt der Text nur in den deutschen Kanal. Derselbe Text wird nicht zweimal geschrieben, und eine fehlende Sprache lässt sich später mit demselben Befehl nachholen.
- Neue Emojis: Bild (128 × 128, unter 256 KB) in `bilder/emoji/` legen. Der Dateiname ist der Name.
- Die Termine für das Doppel-EP-Wochenende rechnet das Programm selbst aus (erstes und drittes Wochenende im Monat, Freitag 18 Uhr bis Sonntag 24 Uhr). Alle paar Wochen einmal `bauen` starten, dann stehen die nächsten drin.

## Wer macht was

- **Spielleitung**: darf alles. Bekommt, wem der Server gehört.
- **Moderation**: Nachrichten löschen, Auszeiten geben, kicken und bannen.
- **Helfer**: beantworten Fragen. Keine Team-Rechte, nur ohne Wartezeit zwischen zwei Nachrichten.
- **Gründungsmitglied**: bekommt, wer über die Gründer-Einladung der ersten sieben Tage kommt.
- Sprache, Klasse und Benachrichtigungen wählt sich jeder beim Beitreten oder unter „Kanäle & Rollen“ selbst.

Neue Leute fürs Team: auf den Namen tippen → Rollen → Moderation oder Helfer.

## Schutz

Discord prüft jede Nachricht nach acht Regeln: Beleidigungen (dieselbe Liste wie im Spiel, `js/spielerschutz.js`), Einladungen zu anderen Servern, Spam, zu viele Erwähnungen, Betrug und Verkauf gegen echtes Geld, Telefonnummern, Sexuelles (Liste von Discord) und Namen, die nach Team aussehen. Die Hinweise dazu sind zweisprachig. Treffer landen in `team-protokoll`. Wer neu ist, braucht eine bestätigte E-Mail-Adresse.

## Prüfen

`node tools/discord/probe.js` stellt Discord nach (Grenzen, Rechte, Bremse) und baut den Server darauf auf: frisch auf Deutsch und Englisch, ein zweites Mal, nach Änderungen von Hand und ohne Rechte. Dazu prüft sie, wer nach der Sprachfrage welche Kanäle sieht, und ob der Wortfilter Harmloses durchlässt. Das dauert wenige Sekunden und braucht keinen Schlüssel.

`node tools/discord/probe-bot.js` prüft den Begrüßungs-Bot am selben nachgestellten Discord (rund 20 Sekunden): erster Start, neue Leute mit und ohne Rollen, später gewählte Klasse, Abbrüche der Verbindung, Nachholen nach einer Pause, Überfall, Schimpfnamen, falscher Schlüssel. Mit `--bilder ordner` legt sie die Bilder ab. `--laufen 8123` lässt das nachgestellte Discord offen, um `server/discord-bot.sh` auf einem Testrechner auszuprobieren. Ein einzelnes Bild zeichnet `node tools/discord/karte.js bild.jpg --name Mira --klasse ninja --sprache de --nummer 12`.
