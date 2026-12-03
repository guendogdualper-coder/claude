# Instagram automatisch posten

Reels aus `social/instagram/warteschlange.json` gehen von selbst auf Instagram raus. Das erledigt der
Workflow `.github/workflows/instagram.yml` mit dem Skript `tools/instagram-posten.js` über die offizielle
Instagram-Schnittstelle (Instagram API mit Instagram-Login). Es gibt kein Passwort, kein Einloggen und
kein Fernsteuern einer App. Der Workflow arbeitet nur mit einem Zugangsschlüssel, den du selbst bei Meta
erzeugst und selbst in GitHub einträgst.

## Einrichten (einmalig, ca. 15 Minuten)

1. **Profi-Konto.** In der Instagram-App: Profil → ☰ → „Kontoart und Tools“ → „Zu professionellem Konto
   wechseln“ → Creator oder Unternehmen. Das ist kostenlos, eine Facebook-Seite brauchst du dafür nicht.
2. **Meta-App anlegen.** Auf developers.facebook.com anmelden. Dann „Meine Apps“ → „App erstellen“ →
   Anwendungsfall „Nachrichten und Inhalte auf Instagram verwalten“ (englisch „Manage messaging & content
   on Instagram“). Als Name passt zum Beispiel „Seelenstein Poster“.
3. **Schlüssel erzeugen.** In der App: „Instagram“ → „API-Einrichtung mit Instagram-Login“ →
   „Zugriffsschlüssel generieren“ → „Konto hinzufügen“. Dort mit dem Instagram-Konto anmelden und den
   Berechtigungen `instagram_business_basic` und `instagram_business_content_publish` zustimmen.
   Danach den Schlüssel erzeugen und kopieren. Falls Meta es verlangt, das Konto vorher unter
   „App-Rollen“ → „Rollen“ als Instagram-Tester eintragen und die Einladung in Instagram annehmen.
   Eine App-Prüfung durch Meta ist für das eigene Konto nicht nötig.
4. **Secret eintragen.** Auf GitHub im Repo: Settings → Secrets and variables → Actions →
   „New repository secret“. Name `INSTAGRAM_TOKEN`, als Wert den Schlüssel einfügen. Den Schlüssel
   nirgends sonst hinschreiben, weder in den Chat noch ins Repo.
5. **Default-Branch umstellen.** Zeitgesteuerte Läufe (stündlich, montags) und der Knopf
   „Run workflow“ funktionieren bei GitHub nur für Workflows auf dem Default-Branch. Das ist hier `main`,
   und dort liegen keine Workflows. Deshalb: Settings → General → Default branch →
   `claude/app-entwicklung-hhewbj`. Danach läuft auch die nächtliche Bestenliste, die aus demselben
   Grund bisher nie gelaufen ist.
   Ohne Umstellung gehen Posts nur raus, wenn sich die Warteschlange ändert, und dann nur die schon
   fälligen. Geplante Uhrzeiten und das Verlängern des Schlüssels laufen ohne Umstellung nicht.
6. **Verlängern lassen (empfohlen).** Der Schlüssel gilt 60 Tage. Der Workflow verlängert ihn jeden
   Montag. Gibt Instagram dabei einen neuen Schlüssel aus, kann der Workflow ihn nur speichern, wenn er
   dafür ein eigenes Token hat. So legst du es an: GitHub → Profilbild → Settings → Developer settings →
   Personal access tokens → Fine-grained tokens → „Generate new token“. Bei „Repository access“ nur
   dieses Repo wählen, bei „Permissions“ → „Secrets“ die Stufe „Read and write“. Das Token als Secret
   `GH_SECRETS_TOKEN` speichern.
   Ohne dieses Token musst du alle 55 Tage oder früher einen neuen Schlüssel erzeugen (Schritt 3) und
   das Secret ersetzen.
7. **Testen.** Actions → „Instagram“ → „Run workflow“ → Aktion `probe`. Der Lauf zeigt das Konto,
   ob Posten erlaubt ist, und was in der Warteschlange steht.

## Posten

Das Video kommt nach `social/instagram/videos/`. Dazu gehört ein Eintrag in
`social/instagram/warteschlange.json`:

```json
{
  "id": "legendaer-drop",
  "video": "social/instagram/videos/legendaer-drop.mp4",
  "text": "Bildunterschrift … #seelenstein",
  "zeit": "2026-12-05T18:00:00+01:00",
  "status": "geplant",
  "titelbild_ms": 9000
}
```

Einfacher geht es, wenn du Claude im Chat sagst: „Poste das Video Freitag um 18 Uhr.“

- `zeit` braucht immer eine Zeitzone: `+01:00` im Winter, `+02:00` im Sommer.
- `titelbild_ms` ist optional. Es gibt die Stelle im Video in Millisekunden an, die als Titelbild dient.
- Vor dem Commit die Warteschlange mit `node tools/instagram-posten.js --pruefen` prüfen.

| status | Bedeutung |
|---|---|
| `entwurf` | Der Eintrag wird nicht gepostet. |
| `geplant` | Der Eintrag geht ab `zeit` raus. Der Lauf ist stündlich, GitHub verzögert ihn manchmal etwas. Ist `zeit` beim Push schon erreicht, geht er sofort raus. |
| `gepostet` | Der Eintrag ist online. `permalink` zeigt auf das Reel. Das Video wird aus dem Repo gelöscht, wenn kein anderer Eintrag es braucht. Die Zeile steht auch in `log.md`. |
| `fehler` | Der Grund steht in `fehler`. Nach dem Beheben `status` wieder auf `geplant` setzen. Bei Fehlern von Instagram versucht es der Workflow vorher dreimal. |

## Gut zu wissen

- **Musik.** Über die Schnittstelle gepostete Reels können keine Musik aus der Instagram-Bibliothek
  bekommen. Der Ton muss schon im Video sein, also eigener oder lizenzierter Ton. Für Reels mit
  Trend-Musik besser von Hand posten.
- **Video-Format.** MP4 mit H.264 und AAC, 9:16, 3 Sekunden bis 15 Minuten, höchstens 300 MB.
  Für das Repo lieber 10 bis 15 MB pro Reel, weil jedes Video in der Git-Historie bleibt.
- **So holt Instagram das Video.** Instagram lädt es selbst von
  `https://guendogdualper-coder.github.io/claude/social/instagram/videos/…`. Nach einem Push wartet der
  Lauf bis zu 10 Minuten, bis GitHub Pages die Seite neu gebaut hat. Normalerweise dauert das unter
  einer Minute.
- **Kein doppeltes Posten.** Steht derselbe Text schon unter den letzten 10 Beiträgen, wird der
  Eintrag nur als gepostet nachgetragen.
- **Limit.** Instagram erlaubt über die Schnittstelle höchstens 50 bis 100 Posts in 24 Stunden.
  Der Workflow postet höchstens einen pro Lauf.
- **Was nicht automatisch läuft.** Kein Liken, Folgen oder Kommentieren. Das widerspricht den Regeln
  von Instagram und gefährdet das Konto.
