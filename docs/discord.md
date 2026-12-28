# Discord-Server

Der Server wird von einem Programm aufgebaut. Kanäle, Rollen, Rechte, Regeln und alle Texte stehen in `tools/discord/plan.js`, die Bilder in `tools/discord/bilder/`, die Klänge kommen aus `snd/` und `tools/discord/klaenge/`.

## Einmal einrichten

1. In Discord links auf das **Plus**, dann **Selbst erstellen**. Name: Seelenstein. Der Server bleibt leer. (Bots dürfen keine Server anlegen, das muss ein Mensch machen.)
2. Auf `discord.com/developers/applications` **New Application** anlegen, Name Seelenstein. Links auf **Bot**, dann **Reset Token** und den Schlüssel kopieren.
3. Den Schlüssel nur in das sichere Formular der Sitzung eintragen (Host `discord.com`, Kopfzeile `Authorization`, Präfix `Bot`) oder als Umgebungsvariable `DISCORD_BOT_TOKEN` setzen. Er gehört nie in den Chat und nie ins Projekt.
4. `node tools/discord/server.js einladen` gibt den Link aus, mit dem der Bot auf den Server kommt.
5. `node tools/discord/server.js bauen --nur-zeigen` zeigt, was passieren würde. `node tools/discord/server.js bauen --ergebnis datei.json` baut auf und speichert die Einladungslinks.

Der Bot braucht das Recht „Administrator“. Kommt die Meldung, dass er eine Rolle nicht ändern darf: Servereinstellungen → Rollen → die Rolle des Bots ganz nach oben ziehen und noch einmal bauen.

## Deutsch und Englisch

- Beim Beitreten kommt zuerst die Pflichtfrage „Sprache · Language“. Wer „Deutsch“ wählt, sieht die deutschen Kanäle, wer „English“ wählt, die englischen. Beides zusammen geht auch. Umschalten kann man jederzeit oben in der Kanalliste unter „Kanäle & Rollen“.
- Jeder deutsche Kanal hat ein englisches Gegenstück (`paare` in `plan.js`). Für alle da sind `screenshots`, `mainbase` und die Sprachkanäle, das Team spricht deutsch.
- Gesperrt ist dafür nichts: Die Sprache blendet Kanäle nur ein und aus. Wem der Server gehört, der sieht immer alle.
- Wer einen deutschen Text ändert, ändert den englischen gleich mit. Die Probe meldet, wenn eine Seite einen Kanal, ein Schild oder eine Nachricht mehr hat.

## Später ändern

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
