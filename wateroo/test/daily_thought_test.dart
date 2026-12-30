import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wateroo/content/thoughts.dart';
import 'package:wateroo/logic/daily_thought.dart';
import 'package:wateroo/logic/reminders.dart';
import 'package:wateroo/state/app_state.dart';

class _Scheduler implements ReminderScheduler {
  bool? dailyThought;
  bool? seenToday;

  @override
  Future<void> reschedule(
    ReminderSettings settings, {
    required bool goalReachedToday,
    required DateTime now,
    required String name,
    required bool dailyThought,
    required bool thoughtSeenToday,
  }) async {
    this.dailyThought = dailyThought;
    seenToday = thoughtSeenToday;
  }

  @override
  Future<void> cancelAll() async {}
}

void main() {
  test('a year of days uses every thought exactly once', () {
    for (final count in [365, 3, 100, 366]) {
      final seen = <int>{};
      for (var d = 0; d < count; d++) {
        seen.add(thoughtIndexFor(DateTime(2027, 3, 1 + d), count));
      }
      expect(seen.length, count, reason: '$count thoughts');
    }
  });

  test('neighbouring days are far apart in the list', () {
    final a = thoughtIndexFor(DateTime(2027, 5, 10), 365);
    final b = thoughtIndexFor(DateTime(2027, 5, 11), 365);
    expect((a - b).abs(), greaterThan(20));
  });

  test('same day, same thought – also at night and across DST', () {
    expect(
      thoughtIndexFor(DateTime(2027, 3, 28, 0, 5), 365),
      thoughtIndexFor(DateTime(2027, 3, 28, 23, 55), 365),
    );
  });

  test('every language has thoughts', () {
    for (final lang in ['en', 'de', 'es', 'fr', 'it', 'pt', 'tr', 'xx']) {
      expect(thoughtsFor(lang), isNotEmpty, reason: lang);
    }
  });

  test('due once a day, remembered, and passed to the scheduler', () async {
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    var clock = DateTime(2027, 1, 5, 9);
    final scheduler = _Scheduler();
    final s = AppState(prefs: prefs, scheduler: scheduler, clock: () => clock);
    expect(s.thoughtDue, isFalse, reason: 'not before onboarding');

    await s.completeOnboarding(
      name: '',
      goalMl: 2000,
      reminders: const ReminderSettings(),
    );
    expect(s.thoughtDue, isTrue);
    expect(scheduler.dailyThought, isTrue);
    expect(scheduler.seenToday, isFalse);

    await s.markThoughtSeen();
    expect(s.thoughtDue, isFalse);
    expect(scheduler.seenToday, isTrue);

    final again = AppState(prefs: prefs, clock: () => clock);
    expect(again.thoughtDue, isFalse, reason: 'saved');

    clock = DateTime(2027, 1, 6, 7);
    expect(s.thoughtDue, isTrue, reason: 'new day');

    await s.setDailyThought(false);
    expect(scheduler.dailyThought, isFalse);
    expect(AppState(prefs: prefs, clock: () => clock).dailyThought, isFalse);
  });
}
