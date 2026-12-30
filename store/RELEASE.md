# Wateroo veröffentlichen – Checkliste

Alles, was im Code geht, ist erledigt. Diese Liste enthält, was **du** tun musst
(Konten, persönliche Angaben, Signatur, Hochladen), in sinnvoller Reihenfolge.

> **Nur iPhone zuerst?** Dann reicht [`APP_STORE.md`](APP_STORE.md) – dort steht
> alles für den App Store Schritt für Schritt. Android (Schritt 5) kommt später.

> Die Rechtstexte (Datenschutz, Impressum) sind sorgfältige Vorlagen, aber
> keine Rechtsberatung. Wenn du mit der App Geld verdienen willst, lass sie
> einmal prüfen.

---

## 1. Persönliche Angaben ✅

Name, Anschrift und E-Mail stehen in `docs/imprint.html` und `docs/privacy.html`.
Alles ausgefüllt.

## 2. Homepage online stellen

Die Homepage (Ordner `docs/`) bekommt ein eigenes öffentliches Repository, damit
sie sich nicht mit deinem Spiel „Seelenstein“ in `guendogdualper-coder/claude`
in die Quere kommt.

1. Auf GitHub ein **leeres, öffentliches** Repository `wateroo` anlegen
   (ohne README).
2. Den Inhalt von `docs/` hochladen (macht Claude, sobald das Repository existiert).
3. Im neuen Repository: **Settings → Pages** → *Deploy from a branch* →
   Branch `main`, Ordner `/ (root)` → Save.
4. Nach 1–2 Minuten ist sie erreichbar unter
   `https://guendogdualper-coder.github.io/wateroo/`

Diese Adressen sind schon in der App eingetragen (`wateroo/lib/config.dart`):

| Zweck | URL |
|---|---|
| Datenschutz | `…/wateroo/privacy.html` |
| Impressum | `…/wateroo/imprint.html` |
| Support / Hilfe | `…/wateroo/support.html` |
| Marketing | `…/wateroo/` |

**Eigene Domain später?** Z. B. `wateroo.app`: in `config.dart` `websiteUrl` ändern
und in GitHub Pages die Custom Domain eintragen.

## 3. Entwicklerkonten anlegen

| | Apple App Store | Google Play |
|---|---|---|
| Kosten | 99 USD pro Jahr | 25 USD einmalig |
| Anmeldung | developer.apple.com/programs | play.google.com/console |
| Dauer | meist 1–2 Tage (Identitätsprüfung) | einige Tage (Identitätsprüfung) |
| Wichtig | Als Privatperson erscheint dein Name als Anbieter im Store. | **Neue private Konten müssen vor der Veröffentlichung 14 Tage lang mit mindestens 12 Testern testen** ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)). Plane das ein! |

## 3b. Weil die App etwas kostet

Mit einem Preis kommen ein paar Pflichten dazu. (Keine Rechts- oder Steuerberatung –
lass das im Zweifel kurz von einer Steuerberatung bestätigen.)

- **Apple:** In App Store Connect unter *Geschäftliches* den **Vertrag für kostenpflichtige
  Apps** annehmen, Bankverbindung und Steuerformular (für Deutschland: W-8BEN) eintragen.
- **Google:** In der Play Console ein **Händlerkonto** (Zahlungsprofil) mit Bankkonto anlegen.
- **EU-Händlerstatus (Digital Services Act):** Wer Apps verkauft, gilt als „Händler“.
  Apple und Google zeigen dann in der EU **Name, Anschrift, Telefonnummer und E-Mail**
  öffentlich an. Du brauchst also eine Telefonnummer, die du dort angeben magst.
- **Gewerbe und Steuern:** Wer regelmäßig etwas verkauft, braucht in der Regel eine
  **Gewerbeanmeldung** (Gewerbeamt Vlotho) und meldet sich beim Finanzamt an
  (*Fragebogen zur steuerlichen Erfassung* über ELSTER). Mit der Kleinunternehmerregelung
  bleibt das einfach; die Umsatzsteuer beim Verkauf an Endkunden führen Apple und Google
  in der EU selbst ab. Spenden an UNICEF kannst du steuerlich absetzen – Belege aufheben.

### Das Spendenversprechen einhalten

In App, Store-Texten, Homepage und Video steht: *Alle Erlöse (nach Abzug der Store-Gebühren)
gehen an UNICEF für Kinder in Gaza.* Damit das ehrlich bleibt und rechtlich hält:

1. Nach jeder Auszahlung von Apple/Google den Betrag an UNICEF spenden
   (bei UNICEF Deutschland den Zweck **Nothilfe Gaza / Nahost** wählen).
2. Belege sammeln und regelmäßig (z. B. alle drei Monate) auf der Homepage veröffentlichen
   (`docs/index.html` und `docs/de.html`, Abschnitt „Spendenbericht“).
3. Kein UNICEF-Logo verwenden und keine Partnerschaft behaupten – du spendest
   *an* UNICEF, du bist kein Partner. So ist es überall formuliert.

**Für die Apple-Prüfung** zusätzlich in die Notizen schreiben:

> The app itself does not collect donations. The developer donates the app's
> proceeds (after store fees) to UNICEF; this is stated in the description and
> in Settings as plain text, without links or payment features.

## 4. App-ID festlegen (vor dem ersten Hochladen!)

Aktuell: `com.wateroo.wateroo`. Sie kann **nach dem ersten Upload nie mehr geändert
werden**. Wenn du eine eigene willst (z. B. `de.deinname.wateroo`), ändere sie vorher:

- Android: `wateroo/android/app/build.gradle.kts` → `applicationId` und `namespace`
- iOS: in Xcode → Runner → *Signing & Capabilities* → *Bundle Identifier*

## 5. Android: signieren und bauen

Einmalig einen Upload-Schlüssel erzeugen (gut aufbewahren, nicht verlieren!):

```bash
keytool -genkey -v -keystore ~/wateroo-upload.jks -keyalg RSA -keysize 2048 \
  -validity 10000 -alias upload
```

Dann `wateroo/android/key.properties` anlegen (ist in `.gitignore`, wird **nie** committet):

```properties
storePassword=DEIN_PASSWORT
keyPassword=DEIN_PASSWORT
keyAlias=upload
storeFile=/PFAD/ZU/wateroo-upload.jks
```

Bauen:

```bash
cd wateroo
flutter build appbundle --release
# Ergebnis: build/app/outputs/bundle/release/app-release.aab
```

In der Play Console: App erstellen → *Testen → Geschlossener Test* → AAB hochladen →
12 Tester einladen → nach 14 Tagen Produktionszugang beantragen.

## 6. iPhone: bauen und hochladen

**Ausführliche Anleitung ohne Mac: [`APP_STORE.md`](APP_STORE.md)** – GitHub Actions baut die
App in der Cloud (`.github/workflows/wateroo-ios.yml`) und lädt sie zu TestFlight hoch.

Mit eigenem Mac geht es auch:

```bash
cd wateroo
flutter build ipa --release
```

Dann `ios/Runner.xcworkspace` in Xcode öffnen → *Signing & Capabilities* → Team wählen →
Archiv über den *Organizer* oder die App *Transporter* hochladen.

## 7. Store-Einträge ausfüllen

Alles liegt im Ordner `store/`:

| Was | Datei |
|---|---|
| Name, Untertitel, Beschreibung, Keywords – 7 Sprachen | `listing_en.md`, `listing_de.md`, `listing_es.md`, `listing_fr.md`, `listing_it.md`, `listing_pt.md`, `listing_tr.md` |
| iPhone-Screenshots 1320 × 2868 (6,9″) | `screenshots/ios/<sprache>/` |
| Android-Screenshots 1080 × 1920 | `screenshots/android/<sprache>/` |
| App-Store-Icon 1024 × 1024 | `app_store_icon_1024.png` |
| Play-Icon 512 × 512 | `play_icon_512.png` |
| Play-Titelgrafik 1024 × 500 | `feature_graphic_en.png`, `feature_graphic_de.png` |
| Werbevideo (optional) | `../promo/wateroo-promo.mp4` |
| Spenden-Video, Deutsch und Englisch | `../promo/wateroo-gaza-de.mp4`, `../promo/wateroo-gaza-en.mp4` |

Weitere Angaben:

- **Kategorie:** Gesundheit & Fitness (Health & Fitness)
- **Preis:** 0,99 € (Apple: kleinste Preisstufe; Google: 0,99 € als Basispreis), keine In-App-Käufe
- **Altersfreigabe:** Apple 4+ · Google/IARC: alle Fragen mit „Nein“ → USK 0 / PEGI 3
- **Zielgruppe (Google):** „13 Jahre und älter“ wählen. Wählst du jüngere Kinder, gelten
  die strengeren Familien-Richtlinien.
- **Support-E-Mail:** deine Adresse aus dem Impressum

## 8. Datenschutz-Fragebögen (Antworten)

Die App sammelt nichts, deshalb sind die Antworten kurz.

**Apple – App-Datenschutz („Nährwerttabelle“):**
- *Erfassen Sie oder Drittanbieter Daten von dieser App?* → **Nein, wir erfassen keine Daten**
  → Ergebnis: „Keine Daten erfasst“
- Tracking: **Nein**
- Kamera/Fotos: Das Foto zum Glas-Messen wird nur auf dem Gerät ausgewertet und nicht
  gespeichert oder gesendet. Laut Apple gilt das **nicht** als „Erfassen“ – Antwort bleibt
  „Keine Daten erfasst“.
- Datenschutz-URL: `https://guendogdualper-coder.github.io/wateroo/privacy.html`

**Google – Datensicherheit (Data safety):**
- *Erfasst oder teilt deine App erforderliche Nutzerdaten?* → **Nein**
- Werbung: **Nein**
- Gesundheits-App-Erklärung (*App-Inhalte → Gesundheits-Apps*): Trink-Tracker /
  Gewohnheits-Tracker, **keine** medizinische App
- Berechtigungen: nur Benachrichtigungen und „nach Neustart Erinnerungen wiederherstellen“
  (`POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`). Keine genauen Wecker, keine
  besonderen Erklärungen nötig.
- Kamera/Fotos: Die App öffnet die System-Kamera bzw. die System-Fotoauswahl. Dafür ist
  keine Kamera- oder Speicher-Berechtigung im Manifest nötig, und Fotos verlassen das
  Gerät nicht → bei *Fotos und Videos* **nichts** ankreuzen.

**Hinweis für die Apple-Prüfung** (Feld *Notizen für die Prüfung*):

> Wateroo works fully offline and needs no account. To see all features: enter
> a name (optional), pick a goal, allow notifications, then tap +500 ml a few
> times to fill the glass and unlock a badge and a note.
>
> Camera: under "My glasses → Add glass → Measure with camera" the user takes
> a photo of a glass with a bank card next to it as a size reference and marks
> both on the photo; the app calculates the volume on the device. The photo is
> not stored or sent anywhere. The feature is optional.

## 9. Vor dem Absenden noch prüfen

- [ ] Homepage online
- [ ] Name „Wateroo“ in Markenregistern geprüft (WIPO, EUIPO, DPMA)
- [ ] App einmal auf einem echten iPhone und Android-Handy getestet,
      besonders: kommen die Erinnerungen pünktlich? Und: ein echtes Glas mit
      Bankkarte ausmessen und mit einem Messbecher vergleichen.
- [ ] Übersetzungen kurz von Muttersprachlern gegenlesen lassen (sie sind
      sorgfältig, aber maschinell erstellt)
- [ ] `version:` in `pubspec.yaml` und `appVersion` in `lib/config.dart` gleich (1.0.0)

## Bekannte Grenzen von Version 1.0

- Erinnerungen werden bei jedem Öffnen für 3 Tage im Voraus geplant. Wer die App
  länger nicht öffnet, bekommt danach keine Erinnerungen mehr.
- Homescreen-Widgets sind noch nicht eingebaut (brauchen eigenen iOS- und Android-Code).
