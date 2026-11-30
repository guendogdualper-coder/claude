# Wateroo 💧

*Your thirsty little buddy.* Eine Trink-Erinnerungs-App für iPhone und Android,
gebaut mit Flutter. Veröffentlichen: siehe [`../store/RELEASE.md`](../store/RELEASE.md).

- **Glas, das sich füllt:** +150 / +250 / +500 ml bis zum Tagesziel, mit
  „Letztes rückgängig“.
- **Erinnerungen:** stündlich oder alle 15–120 Minuten, nur in den aktiven
  Stunden, optional Pause, wenn das Glas voll ist.
- **Erfolgserlebnis:** XP, 9 Level, Tagesserien, 6 Abzeichen und jeden vollen Tag
  eine neue Botschaft (10 Stück).
- **Onboarding:** Name (optional), Tagesziel, Erinnerungen.
- **Einstellungen:** Name, Ziel, Datenschutz, Impressum, alle Daten löschen.
- **Sprachen:** Englisch, Deutsch, Spanisch, Französisch, Italienisch,
  Portugiesisch, Türkisch – automatisch nach Handy-Sprache.
- **Datenschutz:** kein Konto, kein Server, keine Analyse. Alles bleibt auf dem Gerät.

## Starten

Voraussetzung: [Flutter](https://docs.flutter.dev/get-started/install) 3.50 oder neuer.

```bash
cd wateroo
flutter pub get
flutter run                                   # öffentliche Version
flutter run --dart-define=SEDA_EDITION=true   # Seda-Version
flutter test                                  # alle Tests
```

## Zwei Varianten aus einem Code

| | Öffentliche Version (Store) | Seda-Version |
|---|---|---|
| Name | fragt im Onboarding | „Seda“ vorausgefüllt |
| Botschaften | allgemeine, motivierende (übersetzt) | Liebesbotschaften aus `lib/personal.dart` |
| „Made with ♥ for Seda“ | in den Einstellungen | im Onboarding und in den Einstellungen |

Umschalten mit `--dart-define=SEDA_EDITION=true` (siehe `lib/config.dart`).

## Aufbau

| Ordner / Datei | Inhalt |
|---|---|
| `lib/logic/` | Reine Logik ohne UI: Level, Serien, Abzeichen, Erinnerungszeiten |
| `lib/state/app_state.dart` | App-Zustand, Speicherung auf dem Gerät |
| `lib/services/notification_service.dart` | Plant die Erinnerungen (in der Handy-Sprache) |
| `lib/l10n/app_*.arb` | Alle Texte, eine Datei pro Sprache |
| `lib/ui/` | Theme, das animierte Glas, Texte/Formate (`texts.dart`) und die Screens |
| `lib/config.dart` | Version, Homepage-Links, Seda-Schalter |
| `lib/personal.dart` | Sedas Name und Liebesbotschaften |
| `assets/branding/` | App-Icon, Android-Icon-Ebenen, Startbildschirm |
| `test/` | Logik, Zustand, kompletter Ablauf und alle Sprachen auf kleinem Handy |

## Texte ändern oder eine Sprache hinzufügen

1. Text in `lib/l10n/app_en.arb` ändern (Vorlage) und in den anderen `app_*.arb`.
2. Neue Sprache: `app_xx.arb` anlegen, `flutter gen-l10n` ausführen und `xx` in
   `ios/Runner/Info.plist` unter `CFBundleLocalizations` ergänzen.
3. `flutter test` prüft automatisch, dass in jeder Sprache nichts abgeschnitten wird.

## Icons und Startbildschirm neu erzeugen

```bash
node ../promo/render_icons.js assets/branding     # Grafiken (braucht Playwright)
dart run flutter_launcher_icons
dart run flutter_native_splash:create
```

## Wie die Erinnerungen funktionieren

Wateroo plant lokale Benachrichtigungen für heute und die nächsten zwei Tage
(höchstens 60, so viele erlaubt iOS gleichzeitig) und plant bei jedem Öffnen neu –
aber nur, wenn sich Einstellungen, Tag oder Zielstatus geändert haben.
Wer die App drei Tage nicht öffnet, bekommt danach keine Erinnerungen mehr.

## Web-Version

`flutter build web --wasm` baut die schnelle WebAssembly-Version (skwasm);
ältere Browser bekommen automatisch die JavaScript-Version. Im Browser gibt es
keine Benachrichtigungen.

Schriften: Inter und Space Grotesk, SIL Open Font License (`assets/fonts/OFL-*.txt`),
als feste Stärken eingebunden (fontTools `varLib.instancer`).
