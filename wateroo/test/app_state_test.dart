import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wateroo/logic/reminders.dart';
import 'package:wateroo/state/app_state.dart';

class FakeScheduler implements ReminderScheduler {
  int calls = 0;
  int cancels = 0;
  bool? lastGoalReached;
  String? lastName;

  @override
  Future<void> reschedule(
    ReminderSettings settings, {
    required bool goalReachedToday,
    required DateTime now,
    required String name,
    required bool dailyThought,
    required bool thoughtSeenToday,
  }) async {
    calls++;
    lastGoalReached = goalReachedToday;
    lastName = name;
  }

  @override
  Future<void> cancelAll() async => cancels++;
}

void main() {
  late DateTime clock;
  late FakeScheduler scheduler;

  Future<AppState> makeState() async {
    final prefs = await SharedPreferences.getInstance();
    return AppState(prefs: prefs, scheduler: scheduler, clock: () => clock);
  }

  Future<AppState> onboarded({int goal = 1000, String name = ''}) async {
    final s = await makeState();
    await s.completeOnboarding(
      name: name,
      goalMl: goal,
      reminders: const ReminderSettings(),
    );
    return s;
  }

  setUp(() {
    SharedPreferences.setMockInitialValues({});
    clock = DateTime(2026, 11, 24, 10);
    scheduler = FakeScheduler();
  });

  test('drinks add up, give XP and reach the goal once', () async {
    final s = await onboarded();

    final r1 = await s.addDrink(500);
    expect(s.todayMl, 500);
    expect(r1.xpGained, 20);
    expect(r1.goalJustReached, isFalse);
    expect(r1.newBadges, ['first_glass']);
    expect(r1.noteIndex, isNull);

    final r2 = await s.addDrink(500);
    expect(r2.goalJustReached, isTrue);
    expect(r2.xpGained, 20 + 50);
    expect(r2.newBadges, ['glass_full']);
    expect(r2.noteIndex, 0);
    expect(s.goalReachedToday, isTrue);
    expect(scheduler.lastGoalReached, isTrue);

    final r3 = await s.addDrink(250);
    expect(r3.goalJustReached, isFalse, reason: 'bonus only once a day');
    expect(s.totalXp, 20 + 70 + 10);
  });

  test('lowering the goal below today\'s amount fills the glass', () async {
    final s = await onboarded(goal: 2000);
    await s.addDrink(500);
    await s.addDrink(500);
    expect(s.goalReachedToday, isFalse);

    final result = await s.setGoal(1000);
    expect(result, isNotNull);
    expect(result!.goalJustReached, isTrue);
    expect(result.newBadges, contains('glass_full'));
    expect(s.goalReachedToday, isTrue);
    expect(s.totalXp, 40 + 50);

    // Raising it again keeps the day (it was earned), no second bonus.
    expect(await s.setGoal(3000), isNull);
    expect(s.goalReachedToday, isTrue);
    expect(s.totalXp, 40 + 50);
  });

  test('changing the goal never awards Early Bird', () async {
    clock = DateTime(2026, 11, 24, 7);
    final s = await onboarded(goal: 2000);
    clock = DateTime(2026, 11, 24, 7, 30);
    await s.setGoal(1500);
    expect(s.unlockedBadges.containsKey('early_bird'), isFalse);
  });

  test('each full glass unlocks the next note, one per day', () async {
    final s = await onboarded(goal: 500);
    expect(s.notesUnlocked, 0);
    expect((await s.addDrink(500)).noteIndex, 0);
    expect((await s.addDrink(250)).noteIndex, isNull);
    clock = DateTime(2026, 11, 25, 10);
    expect((await s.addDrink(500)).noteIndex, 1);
    expect(s.notesUnlocked, 2);
  });

  test('undo takes back the drink, XP and goal', () async {
    final s = await onboarded(goal: 500);
    await s.addDrink(500);
    expect(s.goalReachedToday, isTrue);
    expect(s.canUndo, isTrue);

    await s.undoLastDrink();
    expect(s.todayMl, 0);
    expect(s.totalXp, 0);
    expect(s.goalReachedToday, isFalse);
    expect(s.notesUnlocked, 0);
    expect(s.canUndo, isFalse);
    await s.undoLastDrink(); // nothing left to undo – no change
    expect(s.todayMl, 0);
  });

  test('a new day starts empty and the streak continues', () async {
    final s = await onboarded(goal: 500);
    for (var day = 0; day < 3; day++) {
      clock = DateTime(2026, 11, 22 + day, 10);
      await s.addDrink(500);
    }
    expect(s.streak, 3);
    expect(s.unlockedBadges.containsKey('streak_3'), isTrue);

    clock = DateTime(2026, 11, 25, 9);
    expect(s.todayMl, 0);
    expect(s.streak, 3, reason: 'today is still open');
    expect(s.canUndo, isFalse, reason: "yesterday's drink can't be undone");

    clock = DateTime(2026, 11, 26, 9);
    expect(s.streak, 0);
    expect(s.longestStreak, 3);
  });

  test('tick refreshes reminders when the day changes', () async {
    final s = await onboarded();
    final before = scheduler.calls;
    s.tick(); // same day: only redraws
    expect(scheduler.calls, before);
    clock = DateTime(2026, 11, 25, 0, 1);
    s.tick();
    await Future<void>.delayed(Duration.zero);
    expect(scheduler.calls, before + 1);
  });

  test('level up is reported', () async {
    final s = await onboarded(goal: 5000);
    DrinkResult? levelUp;
    for (var i = 0; i < 10 && levelUp == null; i++) {
      final r = await s.addDrink(500); // 20 XP each
      if (r.levelUpTo != null) levelUp = r;
    }
    expect(levelUp?.levelUpTo, 2);
    expect(s.level.level, 2);
  });

  test('everything is saved and restored', () async {
    final s = await makeState();
    await s.completeOnboarding(
      name: '  Alex ',
      goalMl: 2500,
      reminders: const ReminderSettings(
        mode: ReminderMode.custom,
        intervalMinutes: 30,
      ),
    );
    await s.addDrink(250);
    expect(scheduler.lastName, 'Alex');

    final restored = await makeState();
    expect(restored.onboarded, isTrue);
    expect(restored.name, 'Alex');
    expect(restored.goalMl, 2500);
    expect(restored.todayMl, 250);
    expect(restored.totalXp, 10);
    expect(restored.reminders.intervalMinutes, 30);
    expect(restored.unlockedBadges.keys, contains('first_glass'));
  });

  test('delete all data starts over', () async {
    final s = await onboarded(name: 'Alex');
    await s.addDrink(500);
    await s.deleteAllData();
    expect(s.onboarded, isFalse);
    expect(s.name, '');
    expect(s.todayMl, 0);
    expect(s.totalXp, 0);
    expect(s.unlockedBadges, isEmpty);
    expect(scheduler.cancels, 1);

    final reloaded = await makeState();
    expect(reloaded.onboarded, isFalse);
    expect(reloaded.todayMl, 0);
  });

  test('broken or out-of-range saved data does not crash the app', () async {
    SharedPreferences.setMockInitialValues({'wateroo_state_v1': '{not json'});
    final s = await makeState();
    expect(s.onboarded, isFalse);
    expect(s.todayMl, 0);

    SharedPreferences.setMockInitialValues({
      'wateroo_state_v1': '{"onboarded":true,"goalMl":0}',
    });
    final odd = await makeState();
    expect(odd.goalMl, 500, reason: 'goal is clamped, no division by zero');
  });

  test('reminders are not scheduled before onboarding', () async {
    final s = await makeState();
    await s.setGoal(1500);
    expect(scheduler.calls, 0);
    await s.completeOnboarding(
      name: '',
      goalMl: 1500,
      reminders: const ReminderSettings(),
    );
    expect(scheduler.calls, 1);
  });
}
