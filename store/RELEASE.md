# Wateroo veröffentlichen – Checkliste

Alles, was im Code geht, ist erledigt. Diese Liste enthält, was **du** tun musst
(Konten, persönliche Angaben, Signatur, Hochladen), in sinnvoller Reihenfolge.

> Die Rechtstexte (Datenschutz, Impressum) sind sorgfältige Vorlagen, aber
> keine Rechtsberatung. Wenn du mit der App Geld verdienen willst, lass sie
> einmal prüfen.

---

## 1. Persönliche Angaben eintragen (15 Min.)

In diesen Dateien stehen gelb markierte Platzhalter wie `[Vor- und Nachname]`:

- `docs/imprint.html` – Impressum: Name, Anschrift, E-Mail (Pflicht in Deutschland, § 5 DDG)
- `docs/privacy.html` – Datenschutzerklärung: dieselben Angaben, Englisch und Deutsch

Danach sind die Platzhalter weg, wenn du in den Dateien nach `class="todo"` suchst
und die `<span class="todo">…</span>` durch deinen Text ersetzt.

**Gut zu wissen:** Name und Anschrift im Impressum sind öffentlich. Wer seine
Wohnadresse nicht zeigen will, nutzt eine ladungsfähige Geschäftsadresse
(z. B. einen Impressums-Service).

## 2. Homepage online stellen (10 Min.)

Die Homepage liegt im Ordner `docs/` (Startseite, Datenschutz, Impressum, Hilfe).

1. Branch `claude/zealous-albattani-o3318t` in `main` mergen.
2. Auf GitHub: Repository → **Settings → Pages** → *Deploy from a branch* →
   Branch `main`, Ordner `/docs` → Save.
3. Nach 1–2 Minuten ist sie erreichbar unter
   `https://guendogdualper-coder.github.io/claude/`
   (GitHub Pages ist im kostenlosen Plan nur für **öffentliche** Repositories verfügbar.)

Diese Adressen sind schon in der App eingetragen (`wateroo/lib/config.dart`):

| Zweck | URL |
|---|---|
| Datenschutz | `…/claude/privacy.html` |
| Impressum | `…/claude/imprint.html` |
| Support / Hilfe | `…/claude/support.html` |
| Marketing | `…/claude/` |

**Eigene Domain später?** Z. B. `wateroo.app`: in `config.dart` `websiteUrl` ändern
und in GitHub Pages die Custom Domain eintragen.

## 3. Entwicklerkonten anlegen

| | Apple App Store | Google Play |
|---|---|---|
| Kosten | 99 USD pro Jahr | 25 USD einmalig |
| Anmeldung | developer.apple.com/programs | play.google.com/console |
| Dauer | meist 1–2 Tage (Identitätsprüfung) | einige Tage (Identitätsprüfung) |
| Wichtig | Als Privatperson erscheint dein Name als Anbieter im Store. | **Neue private Konten müssen vor der Veröffentlichung 14 Tage lang mit mindestens 12 Testern testen** ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)). Plane das ein! |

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

Dafür brauchst du einen **Mac mit Xcode** (oder einen Cloud-Build-Dienst wie
Codemagic oder GitHub Actions mit macOS).

```bash
cd wateroo
flutter build ipa --release
```

1. `ios/Runner.xcworkspace` in Xcode öffnen → Runner → *Signing & Capabilities* →
   dein Team wählen.
2. Das erzeugte Archiv mit Xcode (*Organizer*) oder der App *Transporter* hochladen.
3. In App Store Connect: erst über **TestFlight** testen, dann zur Prüfung einreichen.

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

Weitere Angaben:

- **Kategorie:** Gesundheit & Fitness (Health & Fitness)
- **Preis:** kostenlos, keine In-App-Käufe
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
- Datenschutz-URL: `https://guendogdualper-coder.github.io/claude/privacy.html`

**Google – Datensicherheit (Data safety):**
- *Erfasst oder teilt deine App erforderliche Nutzerdaten?* → **Nein**
- Werbung: **Nein**
- Gesundheits-App-Erklärung (*App-Inhalte → Gesundheits-Apps*): Trink-Tracker /
  Gewohnheits-Tracker, **keine** medizinische App
- Berechtigungen: nur Benachrichtigungen und „nach Neustart Erinnerungen wiederherstellen“
  (`POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`). Keine genauen Wecker, keine
  besonderen Erklärungen nötig.

**Hinweis für die Apple-Prüfung** (Feld *Notizen für die Prüfung*):

> Wateroo works fully offline and needs no account. To see all features: enter
> a name (optional), pick a goal, allow notifications, then tap +500 ml a few
> times to fill the glass and unlock a badge and a note.

## 9. Die Seda-Version

Die Store-Version fragt nach dem Namen und zeigt allgemeine Botschaften.
Die persönliche Version mit Sedas Namen und deinen Liebesbotschaften baust du so:

```bash
flutter build appbundle --release --dart-define=SEDA_EDITION=true   # Android
flutter build ipa --release --dart-define=SEDA_EDITION=true          # iPhone
flutter build apk --release --dart-define=SEDA_EDITION=true          # APK direkt aufs Android-Handy
```

Am einfachsten: Seda bekommt diese Version als Tester (TestFlight bzw. interner
Test bei Google Play) oder die APK direkt aufs Handy. Botschaften ändern:
`wateroo/lib/personal.dart`.

## 10. Vor dem Absenden noch prüfen

- [ ] Platzhalter in Impressum und Datenschutz ausgefüllt, Homepage online
- [ ] Name „Wateroo“ in Markenregistern geprüft (WIPO, EUIPO, DPMA)
- [ ] App einmal auf einem echten iPhone und Android-Handy getestet,
      besonders: kommen die Erinnerungen pünktlich?
- [ ] Übersetzungen kurz von Muttersprachlern gegenlesen lassen (sie sind
      sorgfältig, aber maschinell erstellt)
- [ ] `version:` in `pubspec.yaml` und `appVersion` in `lib/config.dart` gleich (1.0.0)

## Bekannte Grenzen von Version 1.0

- Erinnerungen werden bei jedem Öffnen für 3 Tage im Voraus geplant. Wer die App
  länger nicht öffnet, bekommt danach keine Erinnerungen mehr.
- Homescreen-Widgets sind noch nicht eingebaut (brauchen eigenen iOS- und Android-Code).
- Die Liebesbotschaften der Seda-Version sind nur auf Englisch.
