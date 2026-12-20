# Instagram-Skills

Die 13 Skills unter `.claude/skills/ig-*` stammen aus
[Jakeschincariol/instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill)
(Stand: Commit d03c56b, MIT-Lizenz, `LICENSE` liegt in jedem Skill-Ordner).

Aufruf im Chat mit `/ig-reel`, `/ig-caption`, `/ig-carousel`, `/ig-story`, `/ig-profile`,
`/ig-plan`, `/ig-human`, `/ig-comment`, `/ig-reply`, `/ig-dm`, `/ig-repurpose`,
`/ig-audit` und `/ig-viral`.

Die Skills schreiben nur Texte und Pläne. Sie posten, liken, folgen und
kommentieren nichts selbst. Reels kann der Workflow `social.yml` über Zernio automatisch auf
Instagram und TikTok posten, siehe [automatisch-posten.md](automatisch-posten.md).

## Änderung gegenüber dem Original

Die Skills speichern ihre Dateien (`voice.md`, `plan.md`, `log.md`, `swipe.md`) hier in
`docs/instagram/` statt in `~/.claude/instagram/`. Grund: Der Home-Ordner der
Cloud-Sitzungen geht verloren, das Repo bleibt.

Außerdem stehen in `ig-reel` und `ig-carousel` Dollarbeträge ohne `$`-Zeichen
(zum Beispiel „4,200 dollars“). Grund: Claude Code ersetzt `$4` und ähnliche Stellen
in einem Skill durch die Wörter, die man beim Aufruf mitgibt.

## Erst einrichten

`voice-vorlage.md` ausfüllen und als `voice.md` speichern. Alle Skills lesen diese Datei.

## Grenzen

Die Prüfwerkzeuge (Hook-Score, Caption-Check, Humanizer) sind auf Englisch
ausgelegt. Bei deutschen Texten erkennen sie zum Beispiel Pronomen und Fragen
als Handlungsaufruf nicht zuverlässig. Die Längen-, Hashtag- und Zeichenprüfungen
funktionieren trotzdem.
