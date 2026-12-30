import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_de.dart';
import 'app_localizations_en.dart';
import 'app_localizations_es.dart';
import 'app_localizations_fr.dart';
import 'app_localizations_it.dart';
import 'app_localizations_pt.dart';
import 'app_localizations_tr.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('de'),
    Locale('en'),
    Locale('es'),
    Locale('fr'),
    Locale('it'),
    Locale('pt'),
    Locale('tr'),
  ];

  /// No description provided for @tabToday.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get tabToday;

  /// No description provided for @tabReminders.
  ///
  /// In en, this message translates to:
  /// **'Reminders'**
  String get tabReminders;

  /// No description provided for @tabRewards.
  ///
  /// In en, this message translates to:
  /// **'Rewards'**
  String get tabRewards;

  /// No description provided for @greetingMorning.
  ///
  /// In en, this message translates to:
  /// **'Good morning'**
  String get greetingMorning;

  /// No description provided for @greetingAfternoon.
  ///
  /// In en, this message translates to:
  /// **'Good afternoon'**
  String get greetingAfternoon;

  /// No description provided for @greetingEvening.
  ///
  /// In en, this message translates to:
  /// **'Good evening'**
  String get greetingEvening;

  /// No description provided for @greetingNight.
  ///
  /// In en, this message translates to:
  /// **'Still up'**
  String get greetingNight;

  /// No description provided for @greetingWithName.
  ///
  /// In en, this message translates to:
  /// **'{greeting}, {name}'**
  String greetingWithName(String greeting, String name);

  /// No description provided for @todayTitle.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get todayTitle;

  /// No description provided for @levelChip.
  ///
  /// In en, this message translates to:
  /// **'Level {level}'**
  String levelChip(int level);

  /// No description provided for @streakChip.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{Start a streak today} =1{1-day streak} other{{count}-day streak}}'**
  String streakChip(int count);

  /// No description provided for @remindersOffChip.
  ///
  /// In en, this message translates to:
  /// **'Reminders off'**
  String get remindersOffChip;

  /// No description provided for @noRemindersPlanned.
  ///
  /// In en, this message translates to:
  /// **'No reminders planned'**
  String get noRemindersPlanned;

  /// No description provided for @doneForToday.
  ///
  /// In en, this message translates to:
  /// **'Done for today'**
  String get doneForToday;

  /// No description provided for @nextReminder.
  ///
  /// In en, this message translates to:
  /// **'Next reminder {time}'**
  String nextReminder(String time);

  /// Below the amount drunk today, e.g. 'of 2,000 ml · 63%'.
  ///
  /// In en, this message translates to:
  /// **'of {goal} ml · {percent}%'**
  String ofGoal(String goal, int percent);

  /// No description provided for @editGoal.
  ///
  /// In en, this message translates to:
  /// **'Edit daily goal'**
  String get editGoal;

  /// No description provided for @glassFullGreatJob.
  ///
  /// In en, this message translates to:
  /// **'Glass full! Great job.'**
  String get glassFullGreatJob;

  /// No description provided for @addDrink.
  ///
  /// In en, this message translates to:
  /// **'Add a drink'**
  String get addDrink;

  /// No description provided for @undoLast.
  ///
  /// In en, this message translates to:
  /// **'Undo last'**
  String get undoLast;

  /// No description provided for @drinkLogged.
  ///
  /// In en, this message translates to:
  /// **'+{ml} ml · +{xp} XP'**
  String drinkLogged(String ml, int xp);

  /// No description provided for @undo.
  ///
  /// In en, this message translates to:
  /// **'Undo'**
  String get undo;

  /// No description provided for @glassSemantics.
  ///
  /// In en, this message translates to:
  /// **'Glass {percent}% full'**
  String glassSemantics(int percent);

  /// No description provided for @celebrateGlassFull.
  ///
  /// In en, this message translates to:
  /// **'Glass full!'**
  String get celebrateGlassFull;

  /// No description provided for @celebrateGlassFullSub.
  ///
  /// In en, this message translates to:
  /// **'Daily goal reached · +{xp} XP bonus'**
  String celebrateGlassFullSub(int xp);

  /// No description provided for @celebrateLevelUp.
  ///
  /// In en, this message translates to:
  /// **'Level up!'**
  String get celebrateLevelUp;

  /// No description provided for @celebrateLevelUpSub.
  ///
  /// In en, this message translates to:
  /// **'Level {level} · {title}'**
  String celebrateLevelUpSub(int level, String title);

  /// No description provided for @celebrateNewBadge.
  ///
  /// In en, this message translates to:
  /// **'New badge'**
  String get celebrateNewBadge;

  /// No description provided for @keepGoing.
  ///
  /// In en, this message translates to:
  /// **'Keep going'**
  String get keepGoing;

  /// No description provided for @noteTitle.
  ///
  /// In en, this message translates to:
  /// **'Note #{number}'**
  String noteTitle(int number);

  /// No description provided for @dailyGoal.
  ///
  /// In en, this message translates to:
  /// **'Daily goal'**
  String get dailyGoal;

  /// No description provided for @mlPerDay.
  ///
  /// In en, this message translates to:
  /// **'ml per day'**
  String get mlPerDay;

  /// No description provided for @save.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get save;

  /// No description provided for @cancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancel;

  /// No description provided for @decreaseGoal.
  ///
  /// In en, this message translates to:
  /// **'Decrease by 250 ml'**
  String get decreaseGoal;

  /// No description provided for @increaseGoal.
  ///
  /// In en, this message translates to:
  /// **'Increase by 250 ml'**
  String get increaseGoal;

  /// No description provided for @remindersTitle.
  ///
  /// In en, this message translates to:
  /// **'Reminders'**
  String get remindersTitle;

  /// No description provided for @remindMeToDrink.
  ///
  /// In en, this message translates to:
  /// **'Remind me to drink'**
  String get remindMeToDrink;

  /// No description provided for @remindersPerDay.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{About 1 reminder a day} other{About {count} reminders a day}}'**
  String remindersPerDay(int count);

  /// No description provided for @remindersAreOff.
  ///
  /// In en, this message translates to:
  /// **'Reminders are off'**
  String get remindersAreOff;

  /// No description provided for @howOften.
  ///
  /// In en, this message translates to:
  /// **'How often'**
  String get howOften;

  /// No description provided for @everyHour.
  ///
  /// In en, this message translates to:
  /// **'Every hour'**
  String get everyHour;

  /// No description provided for @customInterval.
  ///
  /// In en, this message translates to:
  /// **'Custom'**
  String get customInterval;

  /// No description provided for @everyMinutesLabel.
  ///
  /// In en, this message translates to:
  /// **'Every … minutes'**
  String get everyMinutesLabel;

  /// No description provided for @minutesShort.
  ///
  /// In en, this message translates to:
  /// **'{count} min'**
  String minutesShort(int count);

  /// No description provided for @activeHours.
  ///
  /// In en, this message translates to:
  /// **'Active hours'**
  String get activeHours;

  /// No description provided for @fromLabel.
  ///
  /// In en, this message translates to:
  /// **'From'**
  String get fromLabel;

  /// No description provided for @untilLabel.
  ///
  /// In en, this message translates to:
  /// **'Until'**
  String get untilLabel;

  /// No description provided for @startEarlier.
  ///
  /// In en, this message translates to:
  /// **'Start earlier'**
  String get startEarlier;

  /// No description provided for @startLater.
  ///
  /// In en, this message translates to:
  /// **'Start later'**
  String get startLater;

  /// No description provided for @endEarlier.
  ///
  /// In en, this message translates to:
  /// **'End earlier'**
  String get endEarlier;

  /// No description provided for @endLater.
  ///
  /// In en, this message translates to:
  /// **'End later'**
  String get endLater;

  /// No description provided for @pauseWhenFull.
  ///
  /// In en, this message translates to:
  /// **'Pause when glass is full'**
  String get pauseWhenFull;

  /// No description provided for @pauseWhenFullSub.
  ///
  /// In en, this message translates to:
  /// **'No more reminders once you reach your goal'**
  String get pauseWhenFullSub;

  /// No description provided for @notificationsBlocked.
  ///
  /// In en, this message translates to:
  /// **'Notifications are turned off for Wateroo. You can allow them in your phone\'s settings.'**
  String get notificationsBlocked;

  /// No description provided for @rewardsTitle.
  ///
  /// In en, this message translates to:
  /// **'Rewards'**
  String get rewardsTitle;

  /// No description provided for @levelLabel.
  ///
  /// In en, this message translates to:
  /// **'LEVEL {level}'**
  String levelLabel(int level);

  /// No description provided for @xpProgress.
  ///
  /// In en, this message translates to:
  /// **'{current} / {total} XP · {remaining} XP to {next}'**
  String xpProgress(int current, int total, int remaining, String next);

  /// No description provided for @xpToNextLevel.
  ///
  /// In en, this message translates to:
  /// **'XP to next level'**
  String get xpToNextLevel;

  /// No description provided for @streakTitle.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No streak yet} =1{1-day streak} other{{count}-day streak}}'**
  String streakTitle(int count);

  /// No description provided for @bestStreak.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{Best: 1 day} other{Best: {count} days}}'**
  String bestStreak(int count);

  /// No description provided for @todayShort.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get todayShort;

  /// No description provided for @dayGoalReached.
  ///
  /// In en, this message translates to:
  /// **'{day}: goal reached'**
  String dayGoalReached(String day);

  /// No description provided for @dayGoalNotReached.
  ///
  /// In en, this message translates to:
  /// **'{day}: goal not reached'**
  String dayGoalNotReached(String day);

  /// No description provided for @badgesCount.
  ///
  /// In en, this message translates to:
  /// **'Badges · {count} of {total}'**
  String badgesCount(int count, int total);

  /// No description provided for @badgeUnlocked.
  ///
  /// In en, this message translates to:
  /// **'{name}, unlocked {date}'**
  String badgeUnlocked(String name, String date);

  /// No description provided for @badgeLocked.
  ///
  /// In en, this message translates to:
  /// **'{name}, locked: {hint}'**
  String badgeLocked(String name, String hint);

  /// No description provided for @notesHeader.
  ///
  /// In en, this message translates to:
  /// **'Notes · {count} of {total}'**
  String notesHeader(int count, int total);

  /// No description provided for @notesExplain.
  ///
  /// In en, this message translates to:
  /// **'Every day your glass is full, a new note unlocks.'**
  String get notesExplain;

  /// No description provided for @noteLockedToday.
  ///
  /// In en, this message translates to:
  /// **'Note #{number} unlocks when your glass is full today.'**
  String noteLockedToday(int number);

  /// No description provided for @noteLockedTomorrow.
  ///
  /// In en, this message translates to:
  /// **'Note #{number} unlocks when your glass is full tomorrow.'**
  String noteLockedTomorrow(int number);

  /// No description provided for @badgeFirstGlass.
  ///
  /// In en, this message translates to:
  /// **'First Glass'**
  String get badgeFirstGlass;

  /// No description provided for @badgeFirstGlassHint.
  ///
  /// In en, this message translates to:
  /// **'Log your first drink'**
  String get badgeFirstGlassHint;

  /// No description provided for @badgeGlassFull.
  ///
  /// In en, this message translates to:
  /// **'Glass Full'**
  String get badgeGlassFull;

  /// No description provided for @badgeGlassFullHint.
  ///
  /// In en, this message translates to:
  /// **'Reach your daily goal'**
  String get badgeGlassFullHint;

  /// No description provided for @badgeEarlyBird.
  ///
  /// In en, this message translates to:
  /// **'Early Bird'**
  String get badgeEarlyBird;

  /// No description provided for @badgeEarlyBirdHint.
  ///
  /// In en, this message translates to:
  /// **'Drink before 9 am'**
  String get badgeEarlyBirdHint;

  /// No description provided for @badgeStreak3.
  ///
  /// In en, this message translates to:
  /// **'3-Day Streak'**
  String get badgeStreak3;

  /// No description provided for @badgeStreak3Hint.
  ///
  /// In en, this message translates to:
  /// **'Goal 3 days in a row'**
  String get badgeStreak3Hint;

  /// No description provided for @badgeStreak7.
  ///
  /// In en, this message translates to:
  /// **'7-Day Streak'**
  String get badgeStreak7;

  /// No description provided for @badgeStreak7Hint.
  ///
  /// In en, this message translates to:
  /// **'Goal 7 days in a row'**
  String get badgeStreak7Hint;

  /// No description provided for @badgeStreak30.
  ///
  /// In en, this message translates to:
  /// **'30-Day Legend'**
  String get badgeStreak30;

  /// No description provided for @badgeStreak30Hint.
  ///
  /// In en, this message translates to:
  /// **'Goal 30 days in a row'**
  String get badgeStreak30Hint;

  /// No description provided for @level1.
  ///
  /// In en, this message translates to:
  /// **'Tiny Drop'**
  String get level1;

  /// No description provided for @level2.
  ///
  /// In en, this message translates to:
  /// **'Little Splash'**
  String get level2;

  /// No description provided for @level3.
  ///
  /// In en, this message translates to:
  /// **'First Wave'**
  String get level3;

  /// No description provided for @level4.
  ///
  /// In en, this message translates to:
  /// **'Steady Stream'**
  String get level4;

  /// No description provided for @level5.
  ///
  /// In en, this message translates to:
  /// **'Hydro Pro'**
  String get level5;

  /// No description provided for @level6.
  ///
  /// In en, this message translates to:
  /// **'Glass Master'**
  String get level6;

  /// No description provided for @level7.
  ///
  /// In en, this message translates to:
  /// **'River Runner'**
  String get level7;

  /// No description provided for @level8.
  ///
  /// In en, this message translates to:
  /// **'Ocean Keeper'**
  String get level8;

  /// No description provided for @level9.
  ///
  /// In en, this message translates to:
  /// **'Wateroo Legend'**
  String get level9;

  /// No description provided for @note1.
  ///
  /// In en, this message translates to:
  /// **'You did it! Glass full – and you took care of yourself today.'**
  String get note1;

  /// No description provided for @note2.
  ///
  /// In en, this message translates to:
  /// **'Hydrated and happy. That\'s a great day.'**
  String get note2;

  /// No description provided for @note3.
  ///
  /// In en, this message translates to:
  /// **'Two days of full glasses. A habit is starting.'**
  String get note3;

  /// No description provided for @note4.
  ///
  /// In en, this message translates to:
  /// **'Your body thanks you. Every single glass counts.'**
  String get note4;

  /// No description provided for @note5.
  ///
  /// In en, this message translates to:
  /// **'Five full glasses! You\'re on a roll.'**
  String get note5;

  /// No description provided for @note6.
  ///
  /// In en, this message translates to:
  /// **'Small steps, big difference. Keep going.'**
  String get note6;

  /// No description provided for @note7.
  ///
  /// In en, this message translates to:
  /// **'You\'re doing amazing. Same time tomorrow?'**
  String get note7;

  /// No description provided for @note8.
  ///
  /// In en, this message translates to:
  /// **'Water: the easiest win of the day – and you got it.'**
  String get note8;

  /// No description provided for @note9.
  ///
  /// In en, this message translates to:
  /// **'Nine days! Wateroo is proud of you.'**
  String get note9;

  /// No description provided for @note10.
  ///
  /// In en, this message translates to:
  /// **'Ten full glasses. You\'re a real Wateroo Legend in the making.'**
  String get note10;

  /// No description provided for @welcomeTitle.
  ///
  /// In en, this message translates to:
  /// **'Meet Wateroo'**
  String get welcomeTitle;

  /// No description provided for @welcomeBody.
  ///
  /// In en, this message translates to:
  /// **'Your thirsty little buddy. Gentle reminders, a glass that fills as you drink – and a little surprise every time it\'s full.'**
  String get welcomeBody;

  /// No description provided for @nameLabel.
  ///
  /// In en, this message translates to:
  /// **'What should Wateroo call you?'**
  String get nameLabel;

  /// No description provided for @nameHint.
  ///
  /// In en, this message translates to:
  /// **'Your first name (optional)'**
  String get nameHint;

  /// No description provided for @getStarted.
  ///
  /// In en, this message translates to:
  /// **'Get started'**
  String get getStarted;

  /// No description provided for @back.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get back;

  /// No description provided for @stepOf.
  ///
  /// In en, this message translates to:
  /// **'Step {step} of {total}'**
  String stepOf(int step, int total);

  /// No description provided for @goalQuestion.
  ///
  /// In en, this message translates to:
  /// **'How full should your glass get each day?'**
  String get goalQuestion;

  /// No description provided for @goalSub.
  ///
  /// In en, this message translates to:
  /// **'Pick a daily goal. You can change it anytime.'**
  String get goalSub;

  /// No description provided for @presetEasy.
  ///
  /// In en, this message translates to:
  /// **'Easy start'**
  String get presetEasy;

  /// No description provided for @presetEasySub.
  ///
  /// In en, this message translates to:
  /// **'Build the habit first'**
  String get presetEasySub;

  /// No description provided for @presetEveryday.
  ///
  /// In en, this message translates to:
  /// **'Everyday'**
  String get presetEveryday;

  /// No description provided for @presetEverydaySub.
  ///
  /// In en, this message translates to:
  /// **'A solid daily routine'**
  String get presetEverydaySub;

  /// No description provided for @presetActive.
  ///
  /// In en, this message translates to:
  /// **'Active'**
  String get presetActive;

  /// No description provided for @presetActiveSub.
  ///
  /// In en, this message translates to:
  /// **'Sport or a warm day'**
  String get presetActiveSub;

  /// No description provided for @presetPower.
  ///
  /// In en, this message translates to:
  /// **'Power'**
  String get presetPower;

  /// No description provided for @presetPowerSub.
  ///
  /// In en, this message translates to:
  /// **'Lots of movement'**
  String get presetPowerSub;

  /// No description provided for @continueButton.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get continueButton;

  /// No description provided for @litersShort.
  ///
  /// In en, this message translates to:
  /// **'{liters} L'**
  String litersShort(String liters);

  /// No description provided for @remindQuestion.
  ///
  /// In en, this message translates to:
  /// **'When should Wateroo remind you?'**
  String get remindQuestion;

  /// No description provided for @remindSub.
  ///
  /// In en, this message translates to:
  /// **'Between {from} and {to}. You can fine-tune this later in Reminders.'**
  String remindSub(String from, String to);

  /// No description provided for @everyNMinutes.
  ///
  /// In en, this message translates to:
  /// **'Every {count} minutes'**
  String everyNMinutes(int count);

  /// No description provided for @aboutPerDay.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{about 1 a day} other{about {count} a day}}'**
  String aboutPerDay(int count);

  /// No description provided for @previewLabel.
  ///
  /// In en, this message translates to:
  /// **'Your reminders will look like this'**
  String get previewLabel;

  /// No description provided for @allowNotifications.
  ///
  /// In en, this message translates to:
  /// **'Allow notifications'**
  String get allowNotifications;

  /// No description provided for @notNow.
  ///
  /// In en, this message translates to:
  /// **'Not now'**
  String get notNow;

  /// No description provided for @readyTitle.
  ///
  /// In en, this message translates to:
  /// **'You\'re all set!'**
  String get readyTitle;

  /// No description provided for @readySub.
  ///
  /// In en, this message translates to:
  /// **'Your glass is empty and ready. Let\'s fill it.'**
  String get readySub;

  /// No description provided for @readyRemindersOff.
  ///
  /// In en, this message translates to:
  /// **'Off – turn on anytime'**
  String get readyRemindersOff;

  /// No description provided for @readyEveryHour.
  ///
  /// In en, this message translates to:
  /// **'Every hour, {from} – {to}'**
  String readyEveryHour(String from, String to);

  /// No description provided for @readyEveryN.
  ///
  /// In en, this message translates to:
  /// **'Every {count} min, {from} – {to}'**
  String readyEveryN(int count, String from, String to);

  /// No description provided for @levelWord.
  ///
  /// In en, this message translates to:
  /// **'Level'**
  String get levelWord;

  /// No description provided for @levelWithTitle.
  ///
  /// In en, this message translates to:
  /// **'{level} · {title}'**
  String levelWithTitle(int level, String title);

  /// No description provided for @firstBadgeWaiting.
  ///
  /// In en, this message translates to:
  /// **'First badge waiting: log your first glass to unlock “{badge}”.'**
  String firstBadgeWaiting(String badge);

  /// No description provided for @startFirstGlass.
  ///
  /// In en, this message translates to:
  /// **'Start my first glass'**
  String get startFirstGlass;

  /// No description provided for @reminderA.
  ///
  /// In en, this message translates to:
  /// **'Time to drink water! Your glass is waiting.'**
  String get reminderA;

  /// No description provided for @reminderANamed.
  ///
  /// In en, this message translates to:
  /// **'{name}, time to drink water! Your glass is waiting.'**
  String reminderANamed(String name);

  /// No description provided for @reminderB.
  ///
  /// In en, this message translates to:
  /// **'A glass of water now? Your future self says thanks.'**
  String get reminderB;

  /// No description provided for @reminderBNamed.
  ///
  /// In en, this message translates to:
  /// **'{name}, a glass of water now? Your future self says thanks.'**
  String reminderBNamed(String name);

  /// No description provided for @reminderC.
  ///
  /// In en, this message translates to:
  /// **'Keep your streak alive – grab a drink!'**
  String get reminderC;

  /// No description provided for @reminderD.
  ///
  /// In en, this message translates to:
  /// **'Quick break: one glass of water, then back to it.'**
  String get reminderD;

  /// No description provided for @channelName.
  ///
  /// In en, this message translates to:
  /// **'Drink reminders'**
  String get channelName;

  /// No description provided for @channelDescription.
  ///
  /// In en, this message translates to:
  /// **'Gentle reminders to drink water'**
  String get channelDescription;

  /// No description provided for @settingsTitle.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settingsTitle;

  /// No description provided for @yourName.
  ///
  /// In en, this message translates to:
  /// **'Your name'**
  String get yourName;

  /// No description provided for @nameNotSet.
  ///
  /// In en, this message translates to:
  /// **'Not set'**
  String get nameNotSet;

  /// No description provided for @privacyPolicy.
  ///
  /// In en, this message translates to:
  /// **'Privacy policy'**
  String get privacyPolicy;

  /// No description provided for @imprint.
  ///
  /// In en, this message translates to:
  /// **'Imprint & contact'**
  String get imprint;

  /// No description provided for @dataNote.
  ///
  /// In en, this message translates to:
  /// **'All your data stays on this device. Wateroo has no account, no ads and no tracking.'**
  String get dataNote;

  /// No description provided for @medicalDisclaimer.
  ///
  /// In en, this message translates to:
  /// **'Wateroo helps you build a drinking habit. It is not a medical app – if you have health questions, please ask a doctor.'**
  String get medicalDisclaimer;

  /// No description provided for @version.
  ///
  /// In en, this message translates to:
  /// **'Version {version}'**
  String version(String version);

  /// No description provided for @deleteAllData.
  ///
  /// In en, this message translates to:
  /// **'Delete all data'**
  String get deleteAllData;

  /// No description provided for @deleteConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete all data?'**
  String get deleteConfirmTitle;

  /// No description provided for @deleteConfirmBody.
  ///
  /// In en, this message translates to:
  /// **'Your progress, badges and settings will be removed from this device. This can\'t be undone.'**
  String get deleteConfirmBody;

  /// No description provided for @delete.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get delete;

  /// No description provided for @linkFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t open the page. Please try again later.'**
  String get linkFailed;

  /// No description provided for @myGlasses.
  ///
  /// In en, this message translates to:
  /// **'My glasses'**
  String get myGlasses;

  /// No description provided for @addGlass.
  ///
  /// In en, this message translates to:
  /// **'Add glass'**
  String get addGlass;

  /// No description provided for @addGlassTitle.
  ///
  /// In en, this message translates to:
  /// **'Add a glass'**
  String get addGlassTitle;

  /// No description provided for @measureWithCamera.
  ///
  /// In en, this message translates to:
  /// **'Measure with camera'**
  String get measureWithCamera;

  /// No description provided for @measureWithCameraSub.
  ///
  /// In en, this message translates to:
  /// **'Photo with a bank card as a ruler'**
  String get measureWithCameraSub;

  /// No description provided for @enterSize.
  ///
  /// In en, this message translates to:
  /// **'Enter size'**
  String get enterSize;

  /// No description provided for @enterSizeSub.
  ///
  /// In en, this message translates to:
  /// **'If you know how much fits in'**
  String get enterSizeSub;

  /// No description provided for @glassName.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get glassName;

  /// No description provided for @glassNameHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. Favourite glass'**
  String get glassNameHint;

  /// No description provided for @defaultGlassName.
  ///
  /// In en, this message translates to:
  /// **'My glass'**
  String get defaultGlassName;

  /// No description provided for @saveGlass.
  ///
  /// In en, this message translates to:
  /// **'Save glass'**
  String get saveGlass;

  /// No description provided for @deleteGlass.
  ///
  /// In en, this message translates to:
  /// **'Delete {name}'**
  String deleteGlass(String name);

  /// No description provided for @measureTitle.
  ///
  /// In en, this message translates to:
  /// **'Measure a glass'**
  String get measureTitle;

  /// No description provided for @measureIntro.
  ///
  /// In en, this message translates to:
  /// **'Stand a bank card upright right next to the glass, at the same distance from the camera. Take the photo straight from the side, with the phone at the height of the glass.'**
  String get measureIntro;

  /// No description provided for @measureCardNote.
  ///
  /// In en, this message translates to:
  /// **'Any card in bank card size works (85.6 × 54 mm).'**
  String get measureCardNote;

  /// No description provided for @photoStaysOnPhone.
  ///
  /// In en, this message translates to:
  /// **'The photo stays on your phone and is not saved.'**
  String get photoStaysOnPhone;

  /// No description provided for @takePhoto.
  ///
  /// In en, this message translates to:
  /// **'Take photo'**
  String get takePhoto;

  /// No description provided for @choosePhoto.
  ///
  /// In en, this message translates to:
  /// **'Choose photo'**
  String get choosePhoto;

  /// No description provided for @stepCard.
  ///
  /// In en, this message translates to:
  /// **'Mark the card'**
  String get stepCard;

  /// No description provided for @stepCardHint.
  ///
  /// In en, this message translates to:
  /// **'Drag both dots to the ends of the card\'s long side.'**
  String get stepCardHint;

  /// No description provided for @stepGlass.
  ///
  /// In en, this message translates to:
  /// **'Mark the glass'**
  String get stepGlass;

  /// No description provided for @stepGlassHint.
  ///
  /// In en, this message translates to:
  /// **'Move the four dots to the inside of the glass: the rim at the top, the base at the bottom.'**
  String get stepGlassHint;

  /// No description provided for @next.
  ///
  /// In en, this message translates to:
  /// **'Next'**
  String get next;

  /// No description provided for @measureResultTitle.
  ///
  /// In en, this message translates to:
  /// **'Your glass holds about'**
  String get measureResultTitle;

  /// No description provided for @measureAccuracy.
  ///
  /// In en, this message translates to:
  /// **'An estimate, about ±15 %. Adjust it if you know better.'**
  String get measureAccuracy;

  /// No description provided for @retake.
  ///
  /// In en, this message translates to:
  /// **'New photo'**
  String get retake;

  /// No description provided for @photoFailed.
  ///
  /// In en, this message translates to:
  /// **'The photo couldn\'t be loaded. Please try another one.'**
  String get photoFailed;

  /// No description provided for @decreaseSize.
  ///
  /// In en, this message translates to:
  /// **'10 ml less'**
  String get decreaseSize;

  /// No description provided for @increaseSize.
  ///
  /// In en, this message translates to:
  /// **'10 ml more'**
  String get increaseSize;

  /// No description provided for @thoughtTitle.
  ///
  /// In en, this message translates to:
  /// **'Thought for today'**
  String get thoughtTitle;

  /// No description provided for @thoughtContinue.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get thoughtContinue;

  /// No description provided for @thoughtNotificationTitle.
  ///
  /// In en, this message translates to:
  /// **'Your thought for today'**
  String get thoughtNotificationTitle;

  /// No description provided for @thoughtChannelName.
  ///
  /// In en, this message translates to:
  /// **'Thought of the day'**
  String get thoughtChannelName;

  /// No description provided for @thoughtChannelDescription.
  ///
  /// In en, this message translates to:
  /// **'A short thought about water and gratitude every morning'**
  String get thoughtChannelDescription;

  /// No description provided for @thoughtSetting.
  ///
  /// In en, this message translates to:
  /// **'Thought of the day'**
  String get thoughtSetting;

  /// No description provided for @thoughtSettingSub.
  ///
  /// In en, this message translates to:
  /// **'Every morning at {time}: a short thought about water and gratitude. It also appears when you first open Wateroo each day.'**
  String thoughtSettingSub(String time);
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) => <String>[
    'de',
    'en',
    'es',
    'fr',
    'it',
    'pt',
    'tr',
  ].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'de':
      return AppLocalizationsDe();
    case 'en':
      return AppLocalizationsEn();
    case 'es':
      return AppLocalizationsEs();
    case 'fr':
      return AppLocalizationsFr();
    case 'it':
      return AppLocalizationsIt();
    case 'pt':
      return AppLocalizationsPt();
    case 'tr':
      return AppLocalizationsTr();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
