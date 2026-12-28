# Discord-Server

Der Server wird von einem Programm aufgebaut. Kanäle, Rollen, Rechte, Regeln und alle Texte stehen in `tools/discord/plan.js`, die Bilder in `tools/discord/bilder/`, die Klänge kommen aus `snd/` und `tools/discord/klaenge/`.

## Einmal einrichten

1. In Discord links auf das **Plus**, dann **Selbst erstellen**. Name: Seelenstein. Der Server bleibt leer. (Bots dürfen keine Server anlegen, das muss ein Mensch machen.)
2. Auf `discord.com/developers/applications` **New Application** anlegen, Name Seelenstein. Links auf **Bot**, dann **Reset Token** und den Schlüssel kopieren.
3. Den Schlüssel nur in das sichere Formular der Sitzung eintragen (Host `discord.com`, Kopfzeile `Authorization`, Präfix `Bot`) oder als Umgebungsvariable `DISCORD_BOT_TOKEN` setzen. Er gehört nie in den Chat und nie ins Projekt.
4. `node tools/discord/server.js einladen` gibt den Link aus, mit dem der Bot auf den Server kommt.
5. `node tools/discord/server.js bauen --nur-zeigen` zeigt, was passieren würde. `node tools/discord/server.js bauen --ergebnis datei.json` baut auf und speichert die Einladungslinks.

Der Bot braucht das Recht „Administrator“. Kommt die Meldung, dass er eine Rolle nicht ändern darf: Servereinstellungen → Rollen → die Rolle des Bots ganz nach oben ziehen und noch einmal bauen.

## Später ändern

- Text, Kanal oder Rolle in `plan.js` ändern und `bauen` noch einmal starten. Was schon stimmt, bleibt. Was abweicht, wird angepasst. Gelöscht wird nie etwas, auch keine selbst angelegten Kanäle.
- Neues zum Spiel: Text in eine Datei schreiben, dann `node tools/discord/server.js neuigkeit text.md --bild bild.jpg`. Mit `--rufen` bekommen alle mit der Rolle „Neuigkeiten“ eine Nachricht. Derselbe Text wird nicht zweimal geschrieben.
- Neue Emojis: Bild (128 × 128, unter 256 KB) in `bilder/emoji/` legen. Der Dateiname ist der Name.
- Die Termine für das Doppel-EP-Wochenende rechnet das Programm selbst aus (erstes und drittes Wochenende im Monat, Freitag 18 Uhr bis Sonntag 24 Uhr). Alle paar Wochen einmal `bauen` starten, dann stehen die nächsten drin.

## Wer macht was

- **Spielleitung**: darf alles. Bekommt, wem der Server gehört.
- **Moderation**: Nachrichten löschen, Auszeiten geben, kicken und bannen.
- **Helfer**: beantworten Fragen. Keine Team-Rechte, nur ohne Wartezeit zwischen zwei Nachrichten.
- **Gründungsmitglied**: bekommt, wer über die Gründer-Einladung der ersten sieben Tage kommt.
- Klasse und Benachrichtigungen wählt sich jeder beim Beitreten oder unter „Kanäle & Rollen“ selbst.

Neue Leute fürs Team: auf den Namen tippen → Rollen → Moderation oder Helfer.

## Schutz

Discord prüft jede Nachricht nach acht Regeln: Beleidigungen (dieselbe Liste wie im Spiel, `js/spielerschutz.js`), Einladungen zu anderen Servern, Spam, zu viele Erwähnungen, Betrug und Verkauf gegen echtes Geld, Telefonnummern, Sexuelles (Liste von Discord) und Namen, die nach Team aussehen. Treffer landen in `team-protokoll`. Wer neu ist, braucht eine bestätigte E-Mail-Adresse.

## Prüfen

`node tools/discord/probe.js` stellt Discord nach (Grenzen, Rechte, Bremse) und baut den Server darauf auf: frisch auf Deutsch und Englisch, ein zweites Mal, nach Änderungen von Hand und ohne Rechte. Das dauert wenige Sekunden und braucht keinen Schlüssel.
