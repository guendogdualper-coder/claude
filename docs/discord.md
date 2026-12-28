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
