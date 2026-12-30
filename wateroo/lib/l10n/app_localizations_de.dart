// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for German (`de`).
class AppLocalizationsDe extends AppLocalizations {
  AppLocalizationsDe([String locale = 'de']) : super(locale);

  @override
  String get tabToday => 'Heute';

  @override
  String get tabReminders => 'Erinnerungen';

  @override
  String get tabRewards => 'Erfolge';

  @override
  String get greetingMorning => 'Guten Morgen';

  @override
  String get greetingAfternoon => 'Guten Tag';

  @override
  String get greetingEvening => 'Guten Abend';

  @override
  String get greetingNight => 'Noch wach';

  @override
  String greetingWithName(String greeting, String name) {
    return '$greeting, $name';
  }

  @override
  String get todayTitle => 'Heute';

  @override
  String levelChip(int level) {
    return 'Level $level';
  }

  @override
  String streakChip(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Tage in Folge',
      one: '1 Tag in Folge',
      zero: 'Starte heute eine Serie',
    );
    return '$_temp0';
  }

  @override
  String get remindersOffChip => 'Erinnerungen aus';

  @override
  String get noRemindersPlanned => 'Keine Erinnerungen geplant';

  @override
  String get doneForToday => 'Für heute geschafft';

  @override
  String nextReminder(String time) {
    return 'Nächste Erinnerung: $time';
  }

  @override
  String ofGoal(String goal, int percent) {
    return 'von $goal ml · $percent %';
  }

  @override
  String get editGoal => 'Tagesziel ändern';

  @override
  String get glassFullGreatJob => 'Glas voll! Super gemacht.';

  @override
  String get addDrink => 'Getränk eintragen';

  @override
  String get undoLast => 'Letztes rückgängig';

  @override
  String drinkLogged(String ml, int xp) {
    return '+$ml ml · +$xp XP';
  }

  @override
  String get undo => 'Rückgängig';

  @override
  String glassSemantics(int percent) {
    return 'Glas zu $percent % voll';
  }

  @override
  String get celebrateGlassFull => 'Glas voll!';

  @override
  String celebrateGlassFullSub(int xp) {
    return 'Tagesziel erreicht · +$xp XP Bonus';
  }

  @override
  String get celebrateLevelUp => 'Neues Level!';

  @override
  String celebrateLevelUpSub(int level, String title) {
    return 'Level $level · $title';
  }

  @override
  String get celebrateNewBadge => 'Neues Abzeichen';

  @override
  String get keepGoing => 'Weiter so';

  @override
  String noteTitle(int number) {
    return 'Botschaft #$number';
  }

  @override
  String get dailyGoal => 'Tagesziel';

  @override
  String get mlPerDay => 'ml pro Tag';

  @override
  String get save => 'Speichern';

  @override
  String get cancel => 'Abbrechen';

  @override
  String get decreaseGoal => 'Um 250 ml verringern';

  @override
  String get increaseGoal => 'Um 250 ml erhöhen';

  @override
  String get remindersTitle => 'Erinnerungen';

  @override
  String get remindMeToDrink => 'Erinnere mich ans Trinken';

  @override
  String remindersPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Etwa $count Erinnerungen pro Tag',
      one: 'Etwa 1 Erinnerung pro Tag',
    );
    return '$_temp0';
  }

  @override
  String get remindersAreOff => 'Erinnerungen sind aus';

  @override
  String get howOften => 'Wie oft';

  @override
  String get everyHour => 'Stündlich';

  @override
  String get customInterval => 'Individuell';

  @override
  String get everyMinutesLabel => 'Alle … Minuten';

  @override
  String minutesShort(int count) {
    return '$count Min.';
  }

  @override
  String get activeHours => 'Aktive Zeit';

  @override
  String get fromLabel => 'Von';

  @override
  String get untilLabel => 'Bis';

  @override
  String get startEarlier => 'Früher beginnen';

  @override
  String get startLater => 'Später beginnen';

  @override
  String get endEarlier => 'Früher enden';

  @override
  String get endLater => 'Später enden';

  @override
  String get pauseWhenFull => 'Pausieren, wenn das Glas voll ist';

  @override
  String get pauseWhenFullSub =>
      'Keine Erinnerungen mehr, sobald du dein Ziel erreichst';

  @override
  String get notificationsBlocked =>
      'Benachrichtigungen sind für Wateroo ausgeschaltet. Du kannst sie in den Einstellungen deines Handys erlauben.';

  @override
  String get rewardsTitle => 'Erfolge';

  @override
  String levelLabel(int level) {
    return 'LEVEL $level';
  }

  @override
  String xpProgress(int current, int total, int remaining, String next) {
    return '$current / $total XP · noch $remaining XP bis $next';
  }

  @override
  String get xpToNextLevel => 'XP bis zum nächsten Level';

  @override
  String streakTitle(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Tage in Folge',
      one: '1 Tag in Folge',
      zero: 'Noch keine Serie',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Rekord: $count Tage',
      one: 'Rekord: 1 Tag',
    );
    return '$_temp0';
  }

  @override
  String get todayShort => 'Heute';

  @override
  String dayGoalReached(String day) {
    return '$day: Ziel erreicht';
  }

  @override
  String dayGoalNotReached(String day) {
    return '$day: Ziel nicht erreicht';
  }

  @override
  String badgesCount(int count, int total) {
    return 'Abzeichen · $count von $total';
  }

  @override
  String badgeUnlocked(String name, String date) {
    return '$name, freigeschaltet: $date';
  }

  @override
  String badgeLocked(String name, String hint) {
    return '$name, gesperrt: $hint';
  }

  @override
  String notesHeader(int count, int total) {
    return 'Botschaften · $count von $total';
  }

  @override
  String get notesExplain =>
      'An jedem Tag, an dem dein Glas voll wird, schaltest du eine neue Botschaft frei.';

  @override
  String noteLockedToday(int number) {
    return 'Botschaft #$number wird freigeschaltet, wenn dein Glas heute voll ist.';
  }

  @override
  String noteLockedTomorrow(int number) {
    return 'Botschaft #$number wird freigeschaltet, wenn dein Glas morgen voll ist.';
  }

  @override
  String get badgeFirstGlass => 'Erstes Glas';

  @override
  String get badgeFirstGlassHint => 'Trag dein erstes Getränk ein';

  @override
  String get badgeGlassFull => 'Glas voll';

  @override
  String get badgeGlassFullHint => 'Erreiche dein Tagesziel';

  @override
  String get badgeEarlyBird => 'Frühaufsteher';

  @override
  String get badgeEarlyBirdHint => 'Trink vor 9 Uhr';

  @override
  String get badgeStreak3 => '3-Tage-Serie';

  @override
  String get badgeStreak3Hint => 'Ziel 3 Tage in Folge';

  @override
  String get badgeStreak7 => '7-Tage-Serie';

  @override
  String get badgeStreak7Hint => 'Ziel 7 Tage in Folge';

  @override
  String get badgeStreak30 => '30-Tage-Legende';

  @override
  String get badgeStreak30Hint => 'Ziel 30 Tage in Folge';

  @override
  String get level1 => 'Tröpfchen';

  @override
  String get level2 => 'Spritzer';

  @override
  String get level3 => 'Erste Welle';

  @override
  String get level4 => 'Steter Strom';

  @override
  String get level5 => 'Hydro-Profi';

  @override
  String get level6 => 'Glasmeister';

  @override
  String get level7 => 'Flussflitzer';

  @override
  String get level8 => 'Ozeanhüter';

  @override
  String get level9 => 'Wateroo-Legende';

  @override
  String get note1 =>
      'Geschafft! Glas voll – und du hast heute gut auf dich geachtet.';

  @override
  String get note2 => 'Gut versorgt und gut gelaunt. Ein richtig schöner Tag.';

  @override
  String get note3 =>
      'Zwei Tage mit vollem Glas. Da entsteht gerade eine Gewohnheit.';

  @override
  String get note4 => 'Dein Körper sagt danke. Jedes einzelne Glas zählt.';

  @override
  String get note5 => 'Fünf volle Gläser! Du bist richtig in Fahrt.';

  @override
  String get note6 => 'Kleine Schritte, großer Unterschied. Bleib dran.';

  @override
  String get note7 => 'Du machst das großartig. Morgen wieder?';

  @override
  String get note8 =>
      'Wasser: der leichteste Erfolg des Tages – und du hast ihn geholt.';

  @override
  String get note9 => 'Neun Tage! Wateroo ist stolz auf dich.';

  @override
  String get note10 =>
      'Zehn volle Gläser. Aus dir wird gerade eine echte Wateroo-Legende.';

  @override
  String get welcomeTitle => 'Das ist Wateroo';

  @override
  String get welcomeBody =>
      'Dein kleiner durstiger Kumpel. Sanfte Erinnerungen, ein Glas, das sich beim Trinken füllt – und jedes Mal eine kleine Überraschung, wenn es voll ist.';

  @override
  String get nameLabel => 'Wie soll Wateroo dich nennen?';

  @override
  String get nameHint => 'Dein Vorname (optional)';

  @override
  String get getStarted => 'Los geht\'s';

  @override
  String get back => 'Zurück';

  @override
  String stepOf(int step, int total) {
    return 'Schritt $step von $total';
  }

  @override
  String get goalQuestion => 'Wie voll soll dein Glas jeden Tag werden?';

  @override
  String get goalSub => 'Wähle ein Tagesziel. Du kannst es jederzeit ändern.';

  @override
  String get presetEasy => 'Sanfter Start';

  @override
  String get presetEasySub => 'Erst mal die Gewohnheit aufbauen';

  @override
  String get presetEveryday => 'Alltag';

  @override
  String get presetEverydaySub => 'Eine solide tägliche Routine';

  @override
  String get presetActive => 'Aktiv';

  @override
  String get presetActiveSub => 'Sport oder ein warmer Tag';

  @override
  String get presetPower => 'Power';

  @override
  String get presetPowerSub => 'Viel Bewegung';

  @override
  String get continueButton => 'Weiter';

  @override
  String litersShort(String liters) {
    return '$liters L';
  }

  @override
  String get remindQuestion => 'Wann soll Wateroo dich erinnern?';

  @override
  String remindSub(String from, String to) {
    return 'Zwischen $from und $to. Feinjustieren kannst du das später unter Erinnerungen.';
  }

  @override
  String everyNMinutes(int count) {
    return 'Alle $count Minuten';
  }

  @override
  String aboutPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'etwa $count-mal am Tag',
      one: 'etwa 1-mal am Tag',
    );
    return '$_temp0';
  }

  @override
  String get previewLabel => 'So sehen deine Erinnerungen aus';

  @override
  String get allowNotifications => 'Benachrichtigungen erlauben';

  @override
  String get notNow => 'Jetzt nicht';

  @override
  String get readyTitle => 'Alles bereit!';

  @override
  String get readySub => 'Dein Glas ist leer und bereit. Lass es uns füllen.';

  @override
  String get readyRemindersOff => 'Aus – jederzeit einschaltbar';

  @override
  String readyEveryHour(String from, String to) {
    return 'Stündlich, $from – $to';
  }

  @override
  String readyEveryN(int count, String from, String to) {
    return 'Alle $count Min., $from – $to';
  }

  @override
  String get levelWord => 'Level';

  @override
  String levelWithTitle(int level, String title) {
    return '$level · $title';
  }

  @override
  String firstBadgeWaiting(String badge) {
    return 'Dein erstes Abzeichen wartet: Trag dein erstes Glas ein, um „$badge“ freizuschalten.';
  }

  @override
  String get startFirstGlass => 'Mein erstes Glas starten';

  @override
  String get reminderA => 'Zeit, Wasser zu trinken! Dein Glas wartet.';

  @override
  String reminderANamed(String name) {
    return '$name, Zeit, Wasser zu trinken! Dein Glas wartet.';
  }

  @override
  String get reminderB =>
      'Jetzt ein Glas Wasser? Dein zukünftiges Ich sagt danke.';

  @override
  String reminderBNamed(String name) {
    return '$name, jetzt ein Glas Wasser? Dein zukünftiges Ich sagt danke.';
  }

  @override
  String get reminderC => 'Halte deine Serie am Leben – trink ein Glas Wasser!';

  @override
  String get reminderD => 'Kurze Pause: ein Glas Wasser, dann geht\'s weiter.';

  @override
  String get channelName => 'Trink-Erinnerungen';

  @override
  String get channelDescription => 'Sanfte Erinnerungen, Wasser zu trinken';

  @override
  String get settingsTitle => 'Einstellungen';

  @override
  String get yourName => 'Dein Name';

  @override
  String get nameNotSet => 'Nicht festgelegt';

  @override
  String get privacyPolicy => 'Datenschutzerklärung';

  @override
  String get imprint => 'Impressum & Kontakt';

  @override
  String get dataNote =>
      'Alle deine Daten bleiben auf diesem Gerät. Wateroo hat kein Konto, keine Werbung und kein Tracking.';

  @override
  String get medicalDisclaimer =>
      'Wateroo hilft dir, regelmäßig genug zu trinken. Es ist keine medizinische App – wenn du Fragen zu deiner Gesundheit hast, frag bitte eine Ärztin oder einen Arzt.';

  @override
  String version(String version) {
    return 'Version $version';
  }

  @override
  String get deleteAllData => 'Alle Daten löschen';

  @override
  String get deleteConfirmTitle => 'Alle Daten löschen?';

  @override
  String get deleteConfirmBody =>
      'Dein Fortschritt, deine Abzeichen und Einstellungen werden von diesem Gerät entfernt. Das kann nicht rückgängig gemacht werden.';

  @override
  String get delete => 'Löschen';

  @override
  String get linkFailed =>
      'Die Seite konnte nicht geöffnet werden. Bitte versuch es später noch einmal.';

  @override
  String get myGlasses => 'Meine Gläser';

  @override
  String get addGlass => 'Glas hinzufügen';

  @override
  String get addGlassTitle => 'Neues Glas';

  @override
  String get measureWithCamera => 'Mit der Kamera messen';

  @override
  String get measureWithCameraSub => 'Foto mit einer Bankkarte als Maßstab';

  @override
  String get enterSize => 'Größe eingeben';

  @override
  String get enterSizeSub => 'Wenn du weißt, wie viel reinpasst';

  @override
  String get glassName => 'Name';

  @override
  String get glassNameHint => 'z. B. Lieblingsglas';

  @override
  String get defaultGlassName => 'Mein Glas';

  @override
  String get saveGlass => 'Glas speichern';

  @override
  String deleteGlass(String name) {
    return '$name löschen';
  }

  @override
  String get measureTitle => 'Glas messen';

  @override
  String get measureIntro =>
      'Stell eine Bankkarte aufrecht direkt neben das Glas, genauso weit von der Kamera entfernt. Fotografiere gerade von der Seite, mit dem Handy auf Höhe des Glases.';

  @override
  String get measureCardNote =>
      'Jede Karte im Bankkartenformat passt (85,6 × 54 mm).';

  @override
  String get photoStaysOnPhone =>
      'Das Foto bleibt auf deinem Handy und wird nicht gespeichert.';

  @override
  String get takePhoto => 'Foto aufnehmen';

  @override
  String get choosePhoto => 'Foto auswählen';

  @override
  String get stepCard => 'Karte markieren';

  @override
  String get stepCardHint =>
      'Zieh beide Punkte an die Enden der langen Kartenseite.';

  @override
  String get stepGlass => 'Glas markieren';

  @override
  String get stepGlassHint =>
      'Schieb die vier Punkte an die Innenseite des Glases: oben an den Rand, unten an den Boden.';

  @override
  String get next => 'Weiter';

  @override
  String get measureResultTitle => 'In dein Glas passen etwa';

  @override
  String get measureAccuracy =>
      'Eine Schätzung, etwa ±15 %. Pass sie an, wenn du es genauer weißt.';

  @override
  String get retake => 'Neues Foto';

  @override
  String get photoFailed =>
      'Das Foto konnte nicht geladen werden. Bitte versuch ein anderes.';

  @override
  String get decreaseSize => '10 ml weniger';

  @override
  String get increaseSize => '10 ml mehr';

  @override
  String get thoughtTitle => 'Gedanke des Tages';

  @override
  String get thoughtContinue => 'Weiter';

  @override
  String get thoughtNotificationTitle => 'Dein Gedanke des Tages';

  @override
  String get thoughtChannelName => 'Gedanke des Tages';

  @override
  String get thoughtChannelDescription =>
      'Jeden Morgen ein kurzer Gedanke über Wasser und Dankbarkeit';

  @override
  String get thoughtSetting => 'Gedanke des Tages';

  @override
  String thoughtSettingSub(String time) {
    return 'Jeden Morgen um $time: ein kurzer Gedanke über Wasser und Dankbarkeit. Er erscheint auch, wenn du Wateroo am Tag zum ersten Mal öffnest.';
  }
}
