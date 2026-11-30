import 'package:intl/intl.dart';
import 'package:material_ui/material_ui.dart';

import '../config.dart';
import '../l10n/app_localizations.dart';
import '../logic/levels.dart';
import '../personal.dart';

/// Translated texts and locale-aware formatting used across the screens.
extension WaterooTexts on BuildContext {
  AppLocalizations get l => AppLocalizations.of(this);

  /// 1250 -> "1,250" (en) / "1.250" (de).
  String ml(int value) =>
      NumberFormat.decimalPattern(l.localeName).format(value);

  /// 2500 -> "2.5" (en) / "2,5" (de).
  String liters(int ml) => NumberFormat('0.##', l.localeName).format(ml / 1000);

  /// A clock time in the phone's style: "8:00 AM" or "08:00".
  String time(TimeOfDay t) => MaterialLocalizations.of(this).formatTimeOfDay(
    t,
    alwaysUse24HourFormat: MediaQuery.alwaysUse24HourFormatOf(this),
  );

  String hour(int h) => time(TimeOfDay(hour: h, minute: 0));

  /// "Nov 24" / "24. Nov."
  String shortDate(DateTime d) =>
      MaterialLocalizations.of(this).formatShortMonthDay(d);

  /// One-letter weekday: M T W …
  String weekdayInitial(DateTime d) =>
      MaterialLocalizations.of(this).narrowWeekdays[d.weekday % 7];

  /// "Good morning" or "Good morning, Seda".
  String greeting(DateTime now, String name) {
    final h = now.hour;
    final part = h < 5
        ? l.greetingNight
        : h < 12
        ? l.greetingMorning
        : h < 18
        ? l.greetingAfternoon
        : l.greetingEvening;
    return name.isEmpty ? part : l.greetingWithName(part, name);
  }

  String levelTitle(int level) {
    final i = (level - 1).clamp(0, levelTitleCount - 1);
    return [
      l.level1,
      l.level2,
      l.level3,
      l.level4,
      l.level5,
      l.level6,
      l.level7,
      l.level8,
      l.level9,
    ][i];
  }

  String badgeName(String id) => switch (id) {
    'first_glass' => l.badgeFirstGlass,
    'glass_full' => l.badgeGlassFull,
    'early_bird' => l.badgeEarlyBird,
    'streak_3' => l.badgeStreak3,
    'streak_7' => l.badgeStreak7,
    _ => l.badgeStreak30,
  };

  String badgeHint(String id) => switch (id) {
    'first_glass' => l.badgeFirstGlassHint,
    'glass_full' => l.badgeGlassFullHint,
    'early_bird' => l.badgeEarlyBirdHint,
    'streak_3' => l.badgeStreak3Hint,
    'streak_7' => l.badgeStreak7Hint,
    _ => l.badgeStreak30Hint,
  };

  /// The daily note [index] (0-based). The Seda edition uses her love notes.
  String note(int index) {
    if (sedaEdition) return sedaLoveNotes[index];
    return [
      l.note1,
      l.note2,
      l.note3,
      l.note4,
      l.note5,
      l.note6,
      l.note7,
      l.note8,
      l.note9,
      l.note10,
    ][index];
  }

  /// "Note #3" or, in the Seda edition, "Note #3 for Seda".
  String noteTitle(int number, String name) => sedaEdition && name.isNotEmpty
      ? l.noteTitleFor(number, name)
      : l.noteTitle(number);
}
