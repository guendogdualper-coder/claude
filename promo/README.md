# Wateroo Werbevideo „Gedanke des Tages“

`wateroo-gedanke-de.mp4` und `wateroo-gedanke-en.mp4`: 16 Sekunden, Hochformat
1080×1920, 30 fps, ohne Stimme. Passt für Instagram Reels, TikTok, YouTube
Shorts und den WhatsApp-Status.

| Zeit | Bild |
|---|---|
| 0–3,6 s | Ein Tropfen fällt ins Wasser: „Für dich ist Wasser ein Griff zum Hahn. Für viele ist es ein Weg von Stunden.“ |
| 3,6–6 s | Sperrbildschirm, Benachrichtigung „Dein Gedanke des Tages“ |
| 6–9,2 s | Der Gedanke des Tages in der App |
| 9,2–12,2 s | Heute: +250 ml, das Glas füllt sich |
| 12,2–14,2 s | Glas per Foto mit Bankkarte messen: „Etwa 620 ml“ |
| 14,2–16 s | Logo, „Trink. Halte inne. Sei dankbar.“ |

Ton: weiches, wie von Hand gespieltes Klavier, Wasser, ein Tropfen, eine leise
Benachrichtigung, Einschenken, Kameraauslöser, mit Raumhall. Alles selbst gezeichnet
und selbst erzeugt (nachgebildete echte Klänge, keine fremden Aufnahmen; braucht numpy und scipy).

```bash
cd promo
python3 gedanke_sounds.py audio.wav
SCENE=gedanke.html SECONDS=16 QUERY='?lang=de' node render.js frames 30
ffmpeg -framerate 30 -i frames/%04d.png -i audio.wav -c:v libx264 -crf 18 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart wateroo-gedanke-de.mp4
```

Für Englisch `QUERY='?lang=en'`. Die Texte stehen oben in `gedanke.html` (`TXT`).

# Älteres Video

`wateroo-promo.mp4`: 10 Sekunden, Hochformat 1080×1920, 30 fps. Ohne Stimme,
nur mit Geräuschen. Passt für Instagram Reels, TikTok, YouTube Shorts und den
WhatsApp-Status.

| Zeit | Bild | Ton |
|---|---|---|
| 0–2 s | Eine Frau am Tisch, Handy vibriert, Benachrichtigung „Time to drink water!" | Vibration, Benachrichtigungston |
| 2–5,4 s | Sie greift zum Glas und trinkt | Glas-Klirren, vier Schlucke, kleines Funkeln |
| 5,4–8,2 s | Kreis-Übergang in die App: +500 ml, das Glas füllt sich, Liebesbotschaft #1 | Whoosh, Tippen, aufsteigende Blubberblasen, Erfolgston |
| 8,2–10 s | Logo, „Your thirsty little buddy.", „No ads · No tracking" | Akkord und Funkeln |

Alles ist selbst gezeichnet und selbst erzeugt: keine fremden Bilder, Videos
oder Sounds.

## Neu erzeugen

```bash
cd promo
python3 sounds.py audio.wav           # Ton (braucht numpy)
node render.js frames 30              # 300 Bilder (braucht Playwright + Chromium)
ffmpeg -framerate 30 -i frames/%04d.png -i audio.wav \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k \
  -shortest -movflags +faststart wateroo-promo.mp4
```

- `scene.html`: die Animation. `render(t)` zeichnet das Bild zur Sekunde `t`.
  Texte wie die Benachrichtigung oder die Liebesbotschaft stehen direkt darin.
- `sounds.py`: die Geräusche, mit den Zeitpunkten oben in der Datei.
- `render.js`: speichert die Bilder. Mit `node render.js vorschau 30 1.2,4.0,7.9`
  werden nur einzelne Zeitpunkte zur Kontrolle erzeugt.
