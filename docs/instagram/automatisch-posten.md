# Instagram und TikTok automatisch posten

Reels aus `social/warteschlange.json` gehen von selbst auf Instagram und TikTok raus. Das erledigt
der Workflow `.github/workflows/social.yml` mit dem Skript `tools/social-posten.js`. Es gibt die
Posts an [Zernio](https://zernio.com) weiter, und Zernio veröffentlicht sie zur geplanten Zeit über
die offiziellen Schnittstellen von Instagram und TikTok. Es braucht kein Passwort und kein Facebook.

## Einrichten (einmalig)

1. **Profi-Konto.** In der Instagram-App: Profil → ☰ → „Kontoart und Tools“ → „Zu professionellem
   Konto wechseln“ → Creator.
2. **Zernio.** Auf zernio.com ein Konto anlegen und unter „Connections“ Instagram und TikTok
   verbinden. Das ist am 3.12.2026 erledigt.
3. **Schlüssel.** Bei Zernio unter „Developers“ → „API Keys“ einen Schlüssel erzeugen. Dann auf
   GitHub im Repo: Settings → Secrets and variables → Actions → „New repository secret“, Name
   `ZERNIO_API_KEY`. Den Schlüssel nirgends sonst hinschreiben, weder in den Chat noch ins Repo.
4. **Optional: Default-Branch umstellen.** Settings → General → Default branch →
   `claude/app-entwicklung-hhewbj`. Dann trägt der Workflow alle 3 Stunden „gepostet“ samt Links
   nach, und es gibt den Knopf „Run workflow“. Ohne die Umstellung passiert das erst beim nächsten
   Push der Warteschlange. Gepostet wird in beiden Fällen pünktlich, weil Zernio die Uhrzeit selbst
   plant.

## Posten

Das Video kommt nach `social/videos/`. Dazu gehört ein Eintrag in `social/warteschlange.json`:

```json
{
  "id": "legendaer-drop",
  "video": "social/videos/legendaer-drop.mp4",
  "text": "Bildunterschrift … #seelenstein",
  "zeit": "2026-12-05T18:00:00+01:00",
  "status": "geplant"
}
```

Einfacher geht es, wenn du Claude im Chat sagst: „Poste das Video Freitag um 18 Uhr.“

- `zeit` braucht immer eine Zeitzone: `+01:00` im Winter, `+02:00` im Sommer. Liegt die Zeit schon
  zurück, wird sofort gepostet.
- Optional `plattformen`: `["instagram"]` oder `["tiktok"]`. Ohne die Angabe gilt beides.
- Optional `text_tiktok`: ein eigener Text nur für TikTok.
- Optional `titelbild_ms`: die Stelle im Video in Millisekunden, die TikTok als Titelbild nimmt.
- Optional `eigenwerbung: true`: Auf TikTok erscheint dann die Kennzeichnung „Your Brand“
  (Werbung für die eigene Marke).
- Optional `tiktok_entwurf: true`: Das Video landet als Entwurf in der TikTok-App. Zur `zeit` kommt
  dort eine Benachrichtigung. Dann in der App einen Sound aus der TikTok-Bibliothek wählen, den Text
  einfügen und posten. Nur so bekommt ein Video einen TikTok-Sound, weil sich über die Schnittstelle
  kein Sound wählen lässt. In 24 Stunden sind höchstens 5 offene Entwürfe möglich.
- Vor dem Commit die Warteschlange mit `node tools/social-posten.js --pruefen` prüfen.

| status | Bedeutung |
|---|---|
| `entwurf` | Der Eintrag wird nicht weitergegeben. |
| `geplant` | Der Eintrag geht beim nächsten Lauf an Zernio, also direkt nach dem Push. |
| `uebergeben` | Der Post liegt bei Zernio (`zernio_id`) und geht zur `zeit` raus. Wird `zeit` geändert, plant der nächste Lauf ihn neu ein. Eine Zeit in der Vergangenheit heißt: sofort. |
| `gepostet` | Der Post ist online, die Links stehen in `links` und in `log.md`. Das Video wird aus dem Repo gelöscht, wenn kein anderer Eintrag es braucht. |
| `absagen` | Der Post wird bei Zernio gelöscht, danach steht `abgesagt` da. Ein schon veröffentlichter Post bleibt online. |
| `fehler` | Der Grund steht in `fehler`. Nach dem Beheben `status` auf `nochmal` setzen, wenn es eine `zernio_id` gibt (Zernio versucht es dann erneut). Sonst wieder auf `geplant` setzen. |

## Gut zu wissen

- **Musik.** Über die Schnittstellen gibt es keine Musik aus der Instagram- oder TikTok-Bibliothek.
  Der Ton muss schon im Video sein, also eigener oder lizenzierter Ton.
- **TikTok.** Posts sind öffentlich, höchstens 15 Videos in 24 Stunden. Ob Kommentare, Duett und
  Stitch erlaubt sind, richtet sich nach den Einstellungen im TikTok-Konto.
- **Video-Format.** MP4 mit H.264 und AAC, 9:16, 3 Sekunden bis 10 Minuten. Für das Repo lieber
  10 bis 20 MB, weil jedes Video in der Git-Historie bleibt. Höchstens 1080 × 1920, sonst meldet
  TikTok beim Entwurf nur „An error occurred“.
- **So speichern, dass TikTok-Entwürfe flüssig laufen.** Mit diesen Einstellungen lief am 4.12.2026
  zum ersten Mal ein Entwurf ohne Standbild und ohne Hänger. Vorher, mit High-Profil und B-Frames,
  zeigte der Entwurf oft nur ein Standbild. Es ist so gespeichert wie ein Handy-Video.

  ```
  ffmpeg -framerate 30 -i bilder/%05d.jpg -f lavfi -i anullsrc=r=44100:cl=stereo \
    -vf scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p \
    -c:v libx264 -preset slow -crf 20 -maxrate 7M -bufsize 14M -profile:v main -level:v 4.0 -bf 0 -refs 1 \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -g 30 -keyint_min 30 -sc_threshold 0 -r 30 -fps_mode cfr \
    -c:a aac -b:a 128k -ar 44100 -ac 2 -shortest -map_metadata -1 -movflags +faststart video.mp4
  ```

  Das heißt: H.264 Main ohne B-Frames, Farbraum BT.709, feste 30 Bilder pro Sekunde, ein
  Schlüsselbild pro Sekunde, AAC mit 44,1 kHz und die Indexdaten (moov) am Anfang der Datei.
  Prüfen lässt sich das mit `ffprobe`: `profile=Main`, `has_b_frames=0`, `color_space=bt709`.
- **Geduld beim Entwurf.** TikTok braucht nach der Übergabe 10 bis 45 Minuten. Solange zeigt der
  Entwurf in der App oft nur ein Standbild, auch wenn die Datei in Ordnung ist.
- **Kein doppeltes Posten.** Liegt derselbe Text aus den letzten 3 Tagen schon bei Zernio, wird der
  Eintrag nur nachgetragen.
- **Kosten.** Zernio ist für 2 verbundene Konten kostenlos (Stand Dezember 2026). Ab dem 3. Konto
  kostet es 6 $ pro Konto und Monat.
- **Was nicht automatisch läuft.** Kein Liken, Folgen oder Kommentieren. Das widerspricht den Regeln
  der Plattformen und gefährdet das Konto.
