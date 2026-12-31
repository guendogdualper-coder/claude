# Wateroo in den App Store bringen – Schritt für Schritt (ohne Mac)

Code, Texte, Screenshots und Rechtstexte sind fertig. Gebaut wird die App mit
**GitHub Actions** auf einem Mac in der Cloud (wie Seelenstein); die fertige App landet
automatisch in App Store Connect (TestFlight). Du klickst nur im Browser.

Dauer: ca. 2–3 Stunden verteilt, plus Wartezeit auf Apple (Konto 1–2 Tage,
Prüfung meist 1–2 Tage).

**Bevor du startest:**

- [ ] **Homepage online** (Datenschutz- und Support-Link sind bei Apple Pflicht):
      Repository `wateroo` anlegen, Claude lädt `docs/` hoch, dann
      *Settings → Pages → Branch `main`, `/ (root)`* (siehe `RELEASE.md`, Schritt 2).
- [ ] **App-ID** ist `com.wateroo.wateroo`. Sie kann nach dem ersten Upload **nie mehr**
      geändert werden. Wenn du eine andere willst, sag es Claude *vorher*.

---

## Schritt 1 – Apple-Entwicklerkonto (einmalig)

1. <https://developer.apple.com/programs/> → *Enroll* → als **Einzelperson**
   (99 USD/Jahr). Du brauchst eine Apple-ID mit Zwei-Faktor-Anmeldung.
2. Warten, bis Apple das Konto freischaltet (Mail, meist 1–2 Tage).
3. In **App Store Connect** (<https://appstoreconnect.apple.com>) → *Geschäftliches*:
   - **Vertrag für kostenpflichtige Apps** annehmen,
   - Bankverbindung eintragen,
   - Steuerformular ausfüllen (für Deutschland: **W-8BEN**),
   - **EU-Händlerstatus (DSA):** „Ich bin Händler“ → Name, Anschrift, **Telefon**
     und E-Mail angeben (werden in der EU öffentlich angezeigt; Telefon wird per
     Code bestätigt).

   Ohne den Vertrag für kostenpflichtige Apps kann die App nicht für 0,99 € erscheinen.

## Schritt 2 – App-ID registrieren

<https://developer.apple.com/account/resources/identifiers/list> → **+** →
*App IDs* → *App* → weiter:

| Feld | Eintrag |
|---|---|
| Description | `Wateroo` |
| Bundle ID | *Explicit* → `com.wateroo.wateroo` |
| Capabilities | nichts ankreuzen (lokale Erinnerungen brauchen kein Push) |

→ *Continue* → *Register*.

## Schritt 3 – App in App Store Connect anlegen

App Store Connect → *Apps* → **+** → *Neue App*:

| Feld | Eintrag |
|---|---|
| Plattform | iOS |
| Name | `Wateroo: Water Reminder` (aus `listing_en.md`; ist der Name vergeben, eine Variante wählen) |
| Primäre Sprache | Englisch (USA) |
| Bundle-ID | `com.wateroo.wateroo` |
| SKU | `wateroo-ios` |
| Benutzerzugriff | Vollzugriff |

## Schritt 4–6 – Bauen und hochladen (läuft automatisch)

Gebaut wird mit **GitHub Actions**, genau wie Seelenstein – mit demselben
App-Store-Connect-Schlüssel („GitHub Actions Seelenstein“), der schon als Secret im
Repository `guendogdualper-coder/claude` liegt. **Du musst nichts einrichten.**

- Der Bau startet von selbst, sobald Claude etwas in `wateroo/` auf den Branch
  `claude/zealous-albattani-o3318t` hochlädt (Workflow `.github/workflows/wateroo-ios.yml`).
- Er führt die Tests aus, baut die App, holt sich Zertifikat und Profil über die API,
  signiert und lädt zu TestFlight hoch. Dauer: ca. 20–30 Minuten.
- Verfolgen: <https://github.com/guendogdualper-coder/claude/actions> → *Wateroo iOS*.
- Danach verarbeitet Apple den Build noch 5–30 Minuten; dann steht er in App Store
  Connect unter *TestFlight*.

> Schlägt der Bau fehl (rotes ×), sag Claude Bescheid – Claude kann den Lauf und seine
> Protokolle selbst ansehen.

## Schritt 7 – Auf dem eigenen iPhone testen (TestFlight)

1. App Store Connect → *TestFlight* → *Interne Tests* → Gruppe anlegen → dich hinzufügen.
2. Auf dem iPhone die App **TestFlight** installieren → Einladung annehmen → Wateroo installieren.
3. Kurz prüfen:
   - [ ] Onboarding, Erinnerungen erlauben – kommt eine Erinnerung zur geplanten Zeit?
   - [ ] Glas füllen, Abzeichen und Botschaft erscheinen
   - [ ] *Glas hinzufügen → Mit der Kamera messen*: echtes Glas mit Bankkarte messen und
         mit einem Messbecher vergleichen (Ziel: etwa ±15 %)
   - [ ] Einstellungen → Datenschutz/Impressum öffnen die Homepage
   - [ ] Gerät auf Deutsch und auf Englisch stellen – Texte passen?

## Schritt 8 – Store-Eintrag ausfüllen

App Store Connect → deine App → *Distribution*.

### Sprachen

Unter *App-Informationen* bei *Lokalisierbare Informationen* oben rechts die Sprache
wechseln bzw. hinzufügen. Für jede Sprache die Texte aus der passenden Datei kopieren:

| App-Store-Sprache | Datei |
|---|---|
| Englisch (USA) – primär | `listing_en.md` |
| Deutsch | `listing_de.md` |
| Spanisch (Spanien) | `listing_es.md` |
| Französisch | `listing_fr.md` |
| Italienisch | `listing_it.md` |
| Portugiesisch (Brasilien) | `listing_pt.md` |
| Türkisch | `listing_tr.md` |

Pro Sprache: **Name**, **Untertitel**, **Werbetext**, **Beschreibung**, **Keywords**
(Felder „Kurzbeschreibung – Google Play“ ignorieren). „Neuigkeiten“ braucht es erst ab Version 1.1.

### Screenshots

Bei *iPhone 6,9″-Display* je Sprache die 5 Bilder aus `screenshots/ios/<sprache>/`
in dieser Reihenfolge hochziehen: `1-today`, `2-glass-full`, `3-rewards`,
`4-reminders`, `5-measure`. Kleinere iPhones übernimmt Apple automatisch.
iPad-Screenshots sind **nicht** nötig (die App ist nur fürs iPhone).

### App-Informationen

| Feld | Eintrag |
|---|---|
| Kategorie | Primär: **Gesundheit und Fitness**, Sekundär: Lifestyle (optional) |
| Inhaltsrechte | „Enthält keine Inhalte Dritter“ |
| Altersfreigabe | Fragebogen: alles **Nein / Keine**. Bei „Gesundheits- oder Wellness-Themen“ **Ja** (Trink-Tracker), „medizinische Inhalte“ **Nein** → erwartet: **4+** |

### Version 1.0 – weitere Felder

| Feld | Eintrag |
|---|---|
| Support-URL | `https://guendogdualper-coder.github.io/wateroo/support.html` |
| Marketing-URL | `https://guendogdualper-coder.github.io/wateroo/` |
| Copyright | `2026 Alper Gündogdu` |
| Build | den hochgeladenen Build auswählen (aus GitHub Actions) |
| Freigabe | *Diese Version manuell freigeben* (dann bestimmst du den Starttag) |

### Preis und Verfügbarkeit

- Basisland **Deutschland**, Preis **0,99 €** (Apple rechnet die anderen Länder um).
- Verfügbarkeit: alle Länder **außer China (Festland)** – dort verlangt Apple eine
  zusätzliche staatliche Registrierung (ICP).

### App-Datenschutz

- Datenschutzrichtlinien-URL: `https://guendogdualper-coder.github.io/wateroo/privacy.html`
- *Datenerfassung* → **„Nein, wir erfassen keine Daten von dieser App“** → veröffentlichen.
  (Das Foto zum Glas-Messen wird nur auf dem Gerät verarbeitet und nicht gespeichert –
  das gilt bei Apple nicht als Erfassen.)

### Informationen für die App-Prüfung

- Anmeldung erforderlich: **Nein**
- Kontakt: dein Name, Telefonnummer, E-Mail
- **Notizen** (so einfügen):

```
Wateroo is a simple water-drinking reminder for iPhone. It works fully offline,
has no account and needs no login. A screen recording from an iPhone is
attached to our reply in App Review.

1. Screen recording: attached in App Review. It starts with launching the app
and shows the typical flow: welcome and daily goal, allowing notifications,
logging drinks until the glass is full, saved glasses and measuring a glass
with the camera, reminders, rewards and settings (including "Delete all data").
The app has no account registration or login, no user-generated content and no
paid content inside the app.

2. Purpose and audience: many adults simply forget to drink enough water during
the day. Wateroo helps them build the habit: the user sets a daily goal, logs
drinks with one tap, sees a glass fill up, gets gentle reminders during their
active hours, and is motivated by streaks, levels and badges. A short thought
about water and gratitude appears once a day. Audience: adults and teenagers
who want a simple, private habit tracker. It is not a medical app.

3. How to use it: no setup or credentials are needed. Open the app, optionally
enter a name, pick a daily goal, allow notifications and tap "Start my first
glass". On "Today", tap +150 / +250 / +500 ml to log drinks; filling the glass
unlocks a celebration and badges. "Today -> My glasses -> Add glass" lets the
user save a glass by entering its size or by measuring it: take a photo of the
glass with a bank card next to it as a size reference, mark both, and the app
calculates the volume on the device. The photo is not stored or sent anywhere,
and "Enter size" works without the camera. The "Reminders" tab sets the
reminder schedule, "Rewards" shows levels and badges, and Settings (gear icon)
changes the name and the goal and can delete all data.

4. External services: none. Everything runs on the device. Reminders use
Apple's local notifications. There is no server, no analytics, no ads, no
third-party SDKs, no payment processor other than the App Store purchase, and
no AI services. The glass volume is plain geometry calculated on the device.

5. Regional differences: none. The app works the same in all regions. It is
localized in English, German, Spanish, French, Italian, Portuguese and Turkish.
It is not offered in mainland China.

6. Regulated industry / protected material: not applicable. Wateroo is not a
medical device and makes no medical claims; it only records how much water the
user says they drank. All texts and graphics are our own; the font Inter is
used under the SIL Open Font License.

7. In-App Purchase: none. Wateroo is a paid app (one-time purchase in the App
Store); all features are included and there is nothing to buy inside the app.
```

## Schritt 9 – Zur Prüfung einreichen

Oben rechts **Zur Prüfung hinzufügen** → *Einreichen*. Apple antwortet meist in
1–2 Tagen per Mail. Bei einer Ablehnung: den Text der Mail an Claude geben.

Nach der Freigabe: *Version freigeben* klicken – Wateroo ist im App Store. 🎉

---

## Später: neue Version hochladen

1. Claude ändert den Code und erhöht `version:` in `wateroo/pubspec.yaml`
   (z. B. `1.0.1+2`) und `appVersion` in `wateroo/lib/config.dart`.
2. Der Bau läuft nach dem Hochladen automatisch (siehe Schritt 4–6); die Build-Nummer zählt sich selbst hoch.
3. In App Store Connect eine neue Version anlegen, „Neuigkeiten“ ausfüllen, Build wählen, einreichen.

## Nach dem Start nicht vergessen

- Gewerbe- und Finanzamt-Anmeldung (siehe `RELEASE.md`, Schritt 3b).
