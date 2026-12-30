// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get tabToday => 'Today';

  @override
  String get tabReminders => 'Reminders';

  @override
  String get tabRewards => 'Rewards';

  @override
  String get greetingMorning => 'Good morning';

  @override
  String get greetingAfternoon => 'Good afternoon';

  @override
  String get greetingEvening => 'Good evening';

  @override
  String get greetingNight => 'Still up';

  @override
  String greetingWithName(String greeting, String name) {
    return '$greeting, $name';
  }

  @override
  String get todayTitle => 'Today';

  @override
  String levelChip(int level) {
    return 'Level $level';
  }

  @override
  String streakChip(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count-day streak',
      one: '1-day streak',
      zero: 'Start a streak today',
    );
    return '$_temp0';
  }

  @override
  String get remindersOffChip => 'Reminders off';

  @override
  String get noRemindersPlanned => 'No reminders planned';

  @override
  String get doneForToday => 'Done for today';

  @override
  String nextReminder(String time) {
    return 'Next reminder $time';
  }

  @override
  String ofGoal(String goal, int percent) {
    return 'of $goal ml · $percent%';
  }

  @override
  String get editGoal => 'Edit daily goal';

  @override
  String get glassFullGreatJob => 'Glass full! Great job.';

  @override
  String get addDrink => 'Add a drink';

  @override
  String get undoLast => 'Undo last';

  @override
  String drinkLogged(String ml, int xp) {
    return '+$ml ml · +$xp XP';
  }

  @override
  String get undo => 'Undo';

  @override
  String glassSemantics(int percent) {
    return 'Glass $percent% full';
  }

  @override
  String get celebrateGlassFull => 'Glass full!';

  @override
  String celebrateGlassFullSub(int xp) {
    return 'Daily goal reached · +$xp XP bonus';
  }

  @override
  String get celebrateLevelUp => 'Level up!';

  @override
  String celebrateLevelUpSub(int level, String title) {
    return 'Level $level · $title';
  }

  @override
  String get celebrateNewBadge => 'New badge';

  @override
  String get keepGoing => 'Keep going';

  @override
  String noteTitle(int number) {
    return 'Note #$number';
  }

  @override
  String get dailyGoal => 'Daily goal';

  @override
  String get mlPerDay => 'ml per day';

  @override
  String get save => 'Save';

  @override
  String get cancel => 'Cancel';

  @override
  String get decreaseGoal => 'Decrease by 250 ml';

  @override
  String get increaseGoal => 'Increase by 250 ml';

  @override
  String get remindersTitle => 'Reminders';

  @override
  String get remindMeToDrink => 'Remind me to drink';

  @override
  String remindersPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'About $count reminders a day',
      one: 'About 1 reminder a day',
    );
    return '$_temp0';
  }

  @override
  String get remindersAreOff => 'Reminders are off';

  @override
  String get howOften => 'How often';

  @override
  String get everyHour => 'Every hour';

  @override
  String get customInterval => 'Custom';

  @override
  String get everyMinutesLabel => 'Every … minutes';

  @override
  String minutesShort(int count) {
    return '$count min';
  }

  @override
  String get activeHours => 'Active hours';

  @override
  String get fromLabel => 'From';

  @override
  String get untilLabel => 'Until';

  @override
  String get startEarlier => 'Start earlier';

  @override
  String get startLater => 'Start later';

  @override
  String get endEarlier => 'End earlier';

  @override
  String get endLater => 'End later';

  @override
  String get pauseWhenFull => 'Pause when glass is full';

  @override
  String get pauseWhenFullSub => 'No more reminders once you reach your goal';

  @override
  String get notificationsBlocked =>
      'Notifications are turned off for Wateroo. You can allow them in your phone\'s settings.';

  @override
  String get rewardsTitle => 'Rewards';

  @override
  String levelLabel(int level) {
    return 'LEVEL $level';
  }

  @override
  String xpProgress(int current, int total, int remaining, String next) {
    return '$current / $total XP · $remaining XP to $next';
  }

  @override
  String get xpToNextLevel => 'XP to next level';

  @override
  String streakTitle(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count-day streak',
      one: '1-day streak',
      zero: 'No streak yet',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Best: $count days',
      one: 'Best: 1 day',
    );
    return '$_temp0';
  }

  @override
  String get todayShort => 'Today';

  @override
  String dayGoalReached(String day) {
    return '$day: goal reached';
  }

  @override
  String dayGoalNotReached(String day) {
    return '$day: goal not reached';
  }

  @override
  String badgesCount(int count, int total) {
    return 'Badges · $count of $total';
  }

  @override
  String badgeUnlocked(String name, String date) {
    return '$name, unlocked $date';
  }

  @override
  String badgeLocked(String name, String hint) {
    return '$name, locked: $hint';
  }

  @override
  String notesHeader(int count, int total) {
    return 'Notes · $count of $total';
  }

  @override
  String get notesExplain =>
      'Every day your glass is full, a new note unlocks.';

  @override
  String noteLockedToday(int number) {
    return 'Note #$number unlocks when your glass is full today.';
  }

  @override
  String noteLockedTomorrow(int number) {
    return 'Note #$number unlocks when your glass is full tomorrow.';
  }

  @override
  String get badgeFirstGlass => 'First Glass';

  @override
  String get badgeFirstGlassHint => 'Log your first drink';

  @override
  String get badgeGlassFull => 'Glass Full';

  @override
  String get badgeGlassFullHint => 'Reach your daily goal';

  @override
  String get badgeEarlyBird => 'Early Bird';

  @override
  String get badgeEarlyBirdHint => 'Drink before 9 am';

  @override
  String get badgeStreak3 => '3-Day Streak';

  @override
  String get badgeStreak3Hint => 'Goal 3 days in a row';

  @override
  String get badgeStreak7 => '7-Day Streak';

  @override
  String get badgeStreak7Hint => 'Goal 7 days in a row';

  @override
  String get badgeStreak30 => '30-Day Legend';

  @override
  String get badgeStreak30Hint => 'Goal 30 days in a row';

  @override
  String get level1 => 'Tiny Drop';

  @override
  String get level2 => 'Little Splash';

  @override
  String get level3 => 'First Wave';

  @override
  String get level4 => 'Steady Stream';

  @override
  String get level5 => 'Hydro Pro';

  @override
  String get level6 => 'Glass Master';

  @override
  String get level7 => 'River Runner';

  @override
  String get level8 => 'Ocean Keeper';

  @override
  String get level9 => 'Wateroo Legend';

  @override
  String get note1 =>
      'You did it! Glass full – and you took care of yourself today.';

  @override
  String get note2 => 'Hydrated and happy. That\'s a great day.';

  @override
  String get note3 => 'Two days of full glasses. A habit is starting.';

  @override
  String get note4 => 'Your body thanks you. Every single glass counts.';

  @override
  String get note5 => 'Five full glasses! You\'re on a roll.';

  @override
  String get note6 => 'Small steps, big difference. Keep going.';

  @override
  String get note7 => 'You\'re doing amazing. Same time tomorrow?';

  @override
  String get note8 => 'Water: the easiest win of the day – and you got it.';

  @override
  String get note9 => 'Nine days! Wateroo is proud of you.';

  @override
  String get note10 =>
      'Ten full glasses. You\'re a real Wateroo Legend in the making.';

  @override
  String get welcomeTitle => 'Meet Wateroo';

  @override
  String get welcomeBody =>
      'Your thirsty little buddy. Gentle reminders, a glass that fills as you drink – and a little surprise every time it\'s full.';

  @override
  String get nameLabel => 'What should Wateroo call you?';

  @override
  String get nameHint => 'Your first name (optional)';

  @override
  String get getStarted => 'Get started';

  @override
  String get back => 'Back';

  @override
  String stepOf(int step, int total) {
    return 'Step $step of $total';
  }

  @override
  String get goalQuestion => 'How full should your glass get each day?';

  @override
  String get goalSub => 'Pick a daily goal. You can change it anytime.';

  @override
  String get presetEasy => 'Easy start';

  @override
  String get presetEasySub => 'Build the habit first';

  @override
  String get presetEveryday => 'Everyday';

  @override
  String get presetEverydaySub => 'A solid daily routine';

  @override
  String get presetActive => 'Active';

  @override
  String get presetActiveSub => 'Sport or a warm day';

  @override
  String get presetPower => 'Power';

  @override
  String get presetPowerSub => 'Lots of movement';

  @override
  String get continueButton => 'Continue';

  @override
  String litersShort(String liters) {
    return '$liters L';
  }

  @override
  String get remindQuestion => 'When should Wateroo remind you?';

  @override
  String remindSub(String from, String to) {
    return 'Between $from and $to. You can fine-tune this later in Reminders.';
  }

  @override
  String everyNMinutes(int count) {
    return 'Every $count minutes';
  }

  @override
  String aboutPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'about $count a day',
      one: 'about 1 a day',
    );
    return '$_temp0';
  }

  @override
  String get previewLabel => 'Your reminders will look like this';

  @override
  String get allowNotifications => 'Allow notifications';

  @override
  String get notNow => 'Not now';

  @override
  String get readyTitle => 'You\'re all set!';

  @override
  String get readySub => 'Your glass is empty and ready. Let\'s fill it.';

  @override
  String get readyRemindersOff => 'Off – turn on anytime';

  @override
  String readyEveryHour(String from, String to) {
    return 'Every hour, $from – $to';
  }

  @override
  String readyEveryN(int count, String from, String to) {
    return 'Every $count min, $from – $to';
  }

  @override
  String get levelWord => 'Level';

  @override
  String levelWithTitle(int level, String title) {
    return '$level · $title';
  }

  @override
  String firstBadgeWaiting(String badge) {
    return 'First badge waiting: log your first glass to unlock “$badge”.';
  }

  @override
  String get startFirstGlass => 'Start my first glass';

  @override
  String get reminderA => 'Time to drink water! Your glass is waiting.';

  @override
  String reminderANamed(String name) {
    return '$name, time to drink water! Your glass is waiting.';
  }

  @override
  String get reminderB => 'A glass of water now? Your future self says thanks.';

  @override
  String reminderBNamed(String name) {
    return '$name, a glass of water now? Your future self says thanks.';
  }

  @override
  String get reminderC => 'Keep your streak alive – grab a drink!';

  @override
  String get reminderD => 'Quick break: one glass of water, then back to it.';

  @override
  String get channelName => 'Drink reminders';

  @override
  String get channelDescription => 'Gentle reminders to drink water';

  @override
  String get settingsTitle => 'Settings';

  @override
  String get yourName => 'Your name';

  @override
  String get nameNotSet => 'Not set';

  @override
  String get privacyPolicy => 'Privacy policy';

  @override
  String get imprint => 'Imprint & contact';

  @override
  String get dataNote =>
      'All your data stays on this device. Wateroo has no account, no ads and no tracking.';

  @override
  String get medicalDisclaimer =>
      'Wateroo helps you build a drinking habit. It is not a medical app – if you have health questions, please ask a doctor.';

  @override
  String version(String version) {
    return 'Version $version';
  }

  @override
  String get deleteAllData => 'Delete all data';

  @override
  String get deleteConfirmTitle => 'Delete all data?';

  @override
  String get deleteConfirmBody =>
      'Your progress, badges and settings will be removed from this device. This can\'t be undone.';

  @override
  String get delete => 'Delete';

  @override
  String get linkFailed => 'Couldn\'t open the page. Please try again later.';

  @override
  String get myGlasses => 'My glasses';

  @override
  String get addGlass => 'Add glass';

  @override
  String get addGlassTitle => 'Add a glass';

  @override
  String get measureWithCamera => 'Measure with camera';

  @override
  String get measureWithCameraSub => 'Photo with a bank card as a ruler';

  @override
  String get enterSize => 'Enter size';

  @override
  String get enterSizeSub => 'If you know how much fits in';

  @override
  String get glassName => 'Name';

  @override
  String get glassNameHint => 'e.g. Favourite glass';

  @override
  String get defaultGlassName => 'My glass';

  @override
  String get saveGlass => 'Save glass';

  @override
  String deleteGlass(String name) {
    return 'Delete $name';
  }

  @override
  String get measureTitle => 'Measure a glass';

  @override
  String get measureIntro =>
      'Stand a bank card upright right next to the glass, at the same distance from the camera. Take the photo straight from the side, with the phone at the height of the glass.';

  @override
  String get measureCardNote =>
      'Any card in bank card size works (85.6 × 54 mm).';

  @override
  String get photoStaysOnPhone =>
      'The photo stays on your phone and is not saved.';

  @override
  String get takePhoto => 'Take photo';

  @override
  String get choosePhoto => 'Choose photo';

  @override
  String get stepCard => 'Mark the card';

  @override
  String get stepCardHint =>
      'Drag both dots to the ends of the card\'s long side.';

  @override
  String get stepGlass => 'Mark the glass';

  @override
  String get stepGlassHint =>
      'Move the four dots to the inside of the glass: the rim at the top, the base at the bottom.';

  @override
  String get next => 'Next';

  @override
  String get measureResultTitle => 'Your glass holds about';

  @override
  String get measureAccuracy =>
      'An estimate, about ±15 %. Adjust it if you know better.';

  @override
  String get retake => 'New photo';

  @override
  String get photoFailed =>
      'The photo couldn\'t be loaded. Please try another one.';

  @override
  String get decreaseSize => '10 ml less';

  @override
  String get increaseSize => '10 ml more';

  @override
  String get thoughtTitle => 'Thought for today';

  @override
  String get thoughtContinue => 'Continue';

  @override
  String get thoughtNotificationTitle => 'Your thought for today';

  @override
  String get thoughtChannelName => 'Thought of the day';

  @override
  String get thoughtChannelDescription =>
      'A short thought about water and gratitude every morning';

  @override
  String get thoughtSetting => 'Thought of the day';

  @override
  String thoughtSettingSub(String time) {
    return 'Every morning at $time: a short thought about water and gratitude. It also appears when you first open Wateroo each day.';
  }
}
