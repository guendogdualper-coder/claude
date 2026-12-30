import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../logic/badges.dart';
import '../logic/dates.dart';
import '../logic/levels.dart';
import '../logic/reminders.dart';
import '../logic/streaks.dart';

/// Something that turns reminder settings into scheduled notifications.
abstract class ReminderScheduler {
  Future<void> reschedule(
    ReminderSettings settings, {
    required bool goalReachedToday,
    required DateTime now,
    required String name,
    required bool dailyThought,
    required bool thoughtSeenToday,
  });

  Future<void> cancelAll();
}

/// What happened when a drink was logged – used for the celebrations.
class DrinkResult {
  const DrinkResult({
    required this.ml,
    required this.xpGained,
    required this.goalJustReached,
    required this.newBadges,
    required this.levelUpTo,
    this.noteIndex,
  });

  final int ml;
  final int xpGained;
  final bool goalJustReached;
  final List<String> newBadges;

  /// The new level if this drink caused a level-up, otherwise null.
  final int? levelUpTo;

  /// The daily note this drink unlocked (0-based), if any.
  final int? noteIndex;

  bool get worthCelebrating =>
      goalJustReached || levelUpTo != null || newBadges.isNotEmpty;
}

/// A glass the user saved with its size, e.g. "Favourite glass, 330 ml".
class SavedGlass {
  const SavedGlass({required this.id, required this.name, required this.ml});

  final String id;
  final String name;
  final int ml;

  Map<String, Object> toJson() => {'id': id, 'name': name, 'ml': ml};

  static SavedGlass? fromJson(Object? j) {
    if (j is! Map) return null;
    final id = j['id'], name = j['name'], ml = j['ml'];
    if (id is! String || name is! String || ml is! int) return null;
    return SavedGlass(id: id, name: name, ml: ml.clamp(50, 3000));
  }
}

class _UndoEntry {
  _UndoEntry(this.day, this.ml, this.xp, this.goalJustReached);
  final String day;
  final int ml;
  final int xp;
  final bool goalJustReached;
}

class AppState extends ChangeNotifier {
  AppState({required this._prefs, this._scheduler, DateTime Function()? clock})
    : _clock = clock ?? DateTime.now {
    _load();
    _shownDay = todayKey;
  }

  static const _storageKey = 'wateroo_state_v1';

  final SharedPreferences _prefs;
  final ReminderScheduler? _scheduler;
  final DateTime Function() _clock;

  bool _onboarded = false;
  String _name = '';
  int _goalMl = 2000;
  ReminderSettings _reminders = const ReminderSettings();
  final Map<String, int> _dayTotals = {};
  final Set<String> _goalDays = {};
  int _totalXp = 0;
  final Map<String, String> _badges = {}; // badge id -> day key
  final List<SavedGlass> _glasses = [];
  bool _dailyThought = true;
  String? _thoughtSeenDay;
  _UndoEntry? _lastDrink;
  late String _shownDay;

  // ---- Read access -------------------------------------------------------

  DateTime get now => _clock();
  String get todayKey => dayKey(now);

  bool get onboarded => _onboarded;
  String get name => _name;
  int get goalMl => _goalMl;
  ReminderSettings get reminders => _reminders;

  int get todayMl => _dayTotals[todayKey] ?? 0;
  double get todayProgress => _goalMl == 0 ? 0 : todayMl / _goalMl;
  bool get goalReachedToday => _goalDays.contains(todayKey);
  bool goalReachedOn(String day) => _goalDays.contains(day);

  int get totalXp => _totalXp;
  LevelInfo get level => levelFor(_totalXp);

  int get streak => currentStreak(_goalDays, now);
  int get longestStreak => bestStreak(_goalDays);

  Map<String, String> get unlockedBadges => Map.unmodifiable(_badges);

  /// Daily notes unlocked so far: one per day the glass was filled.
  /// Whether a "thought of the day" notification comes every morning.
  bool get dailyThought => _dailyThought;

  /// The thought of the day still has to be shown today (once per day,
  /// when the app is opened).
  bool get thoughtDue => _onboarded && _thoughtSeenDay != todayKey;

  /// The user's saved glasses, newest last.
  List<SavedGlass> get glasses => List.unmodifiable(_glasses);

  /// At most this many saved glasses (they show as buttons on Today).
  static const maxGlasses = 8;

  int get notesUnlocked =>
      _goalDays.length < noteCount ? _goalDays.length : noteCount;

  bool get canUndo => _lastDrink != null && _lastDrink!.day == todayKey;

  /// The last drink of today (for the confirmation under the buttons).
  int? get lastDrinkMl => canUndo ? _lastDrink!.ml : null;
  int? get lastDrinkXp => canUndo ? _lastDrink!.xp : null;

  DateTime? get nextReminderTime =>
      nextReminder(now, _reminders, goalReachedToday: goalReachedToday);

  // ---- Actions -----------------------------------------------------------

  Future<void> completeOnboarding({
    required String name,
    required int goalMl,
    required ReminderSettings reminders,
  }) async {
    _onboarded = true;
    _name = name.trim();
    _goalMl = goalMl.clamp(500, 5000);
    _reminders = reminders;
    await _commit();
  }

  Future<void> setName(String name) async {
    _name = name.trim();
    await _commit();
  }

  /// Changes the daily goal. Lowering it below what was drunk today fills
  /// the glass right away (with bonus, badges and note), like a drink would.
  Future<DrinkResult?> setGoal(int ml) async {
    _goalMl = ml.clamp(500, 5000);
    final result = _checkGoal(now, drankMl: 0, drinkXp: 0);
    await _commit();
    return result.goalJustReached ? result : null;
  }

  Future<void> addGlass(String name, int ml) async {
    if (_glasses.length >= maxGlasses) _glasses.removeAt(0);
    // Unique even when two glasses are added in the same instant.
    var n = 0;
    String id() => '${now.microsecondsSinceEpoch}-$n';
    while (_glasses.any((g) => g.id == id())) {
      n++;
    }
    _glasses.add(
      SavedGlass(id: id(), name: name.trim(), ml: ml.clamp(50, 3000)),
    );
    await _commit();
  }

  Future<void> setDailyThought(bool on) async {
    _dailyThought = on;
    await _commit();
  }

  /// The thought of the day was read; it isn't shown again until tomorrow.
  Future<void> markThoughtSeen() async {
    if (_thoughtSeenDay == todayKey) return;
    _thoughtSeenDay = todayKey;
    await _commit();
  }

  Future<void> removeGlass(String id) async {
    _glasses.removeWhere((g) => g.id == id);
    await _commit();
  }

  Future<void> setReminders(ReminderSettings settings) async {
    _reminders = settings;
    await _commit();
  }

  Future<DrinkResult> addDrink(int ml) async {
    final t = now;
    final day = dayKey(t);
    _dayTotals[day] = (_dayTotals[day] ?? 0) + ml;
    final result = _checkGoal(t, drankMl: ml, drinkXp: xpForDrink(ml));
    _lastDrink = _UndoEntry(day, ml, result.xpGained, result.goalJustReached);
    await _commit();
    return result;
  }

  /// Applies XP, the goal bonus and new badges for the day of [t].
  DrinkResult _checkGoal(
    DateTime t, {
    required int drankMl,
    required int drinkXp,
  }) {
    final day = dayKey(t);
    final levelBefore = level.level;
    var xp = drinkXp;
    var goalJustReached = false;
    if (!_goalDays.contains(day) && (_dayTotals[day] ?? 0) >= _goalMl) {
      _goalDays.add(day);
      xp += goalBonusXp;
      goalJustReached = true;
    }
    _totalXp += xp;

    final earned = earnedBadges(
      hasDrunk: drankMl > 0 || (_dayTotals[day] ?? 0) > 0,
      drinkTime: t,
      goalDayCount: _goalDays.length,
      streak: currentStreak(_goalDays, t),
    );
    // Early Bird needs an actual drink before 9, not a goal change.
    if (drankMl == 0) earned.remove('early_bird');
    final newBadges = [
      for (final id in badgeIds)
        if (earned.contains(id) && !_badges.containsKey(id)) id,
    ];
    for (final id in newBadges) {
      _badges[id] = day;
    }
    final levelAfter = level.level;
    return DrinkResult(
      ml: drankMl,
      xpGained: xp,
      goalJustReached: goalJustReached,
      newBadges: newBadges,
      levelUpTo: levelAfter > levelBefore ? levelAfter : null,
      noteIndex: goalJustReached && _goalDays.length <= noteCount
          ? _goalDays.length - 1
          : null,
    );
  }

  /// Takes back the last drink of today. Badges already earned are kept.
  Future<void> undoLastDrink() async {
    final last = _lastDrink;
    if (last == null || last.day != todayKey) return;
    _dayTotals[last.day] = ((_dayTotals[last.day] ?? 0) - last.ml).clamp(
      0,
      1 << 30,
    );
    _totalXp = (_totalXp - last.xp).clamp(0, 1 << 30);
    if (last.goalJustReached) _goalDays.remove(last.day);
    _lastDrink = null;
    await _commit();
  }

  /// Removes everything from this device and starts over with onboarding.
  Future<void> deleteAllData() async {
    _onboarded = false;
    _name = '';
    _goalMl = 2000;
    _reminders = const ReminderSettings();
    _dayTotals.clear();
    _goalDays.clear();
    _totalXp = 0;
    _badges.clear();
    _glasses.clear();
    _dailyThought = true;
    _thoughtSeenDay = null;
    _lastDrink = null;
    await _prefs.remove(_storageKey);
    try {
      await _scheduler?.cancelAll();
    } catch (e) {
      debugPrint('Wateroo: could not cancel reminders ($e).');
    }
    notifyListeners();
  }

  /// Call when the app comes back to the foreground: a new day may have
  /// started, and reminders need refreshing.
  Future<void> refresh() async {
    _shownDay = todayKey;
    notifyListeners();
    await _reschedule();
  }

  /// Call about once a minute while the app is open: keeps "next reminder"
  /// current and starts a fresh day at midnight.
  void tick() {
    if (todayKey != _shownDay) {
      unawaited(refresh());
    } else {
      notifyListeners();
    }
  }

  // ---- Persistence -------------------------------------------------------

  void _load() {
    try {
      // getString throws if the stored value has another type.
      final raw = _prefs.getString(_storageKey);
      if (raw == null) return;
      final j = jsonDecode(raw) as Map<String, dynamic>;
      _onboarded = j['onboarded'] as bool? ?? false;
      _name = j['name'] as String? ?? _name;
      _goalMl = (j['goalMl'] as int? ?? 2000).clamp(500, 5000);
      _reminders = ReminderSettings.fromJson(
        (j['reminders'] as Map?)?.cast<String, dynamic>() ?? const {},
      );
      _dayTotals.addAll(
        (j['dayTotals'] as Map? ?? const {}).map(
          (k, v) => MapEntry(k as String, v as int),
        ),
      );
      _goalDays.addAll((j['goalDays'] as List? ?? const []).cast<String>());
      _totalXp = j['totalXp'] as int? ?? 0;
      _badges.addAll(
        (j['badges'] as Map? ?? const {}).map(
          (k, v) => MapEntry(k as String, v as String),
        ),
      );
      _glasses.addAll(
        (j['glasses'] as List? ?? const []).map(SavedGlass.fromJson).nonNulls,
      );
      _dailyThought = j['dailyThought'] as bool? ?? true;
      _thoughtSeenDay = j['thoughtSeen'] as String?;
    } catch (e) {
      debugPrint('Wateroo: could not read saved state ($e). Starting fresh.');
    }
  }

  Future<void> _commit() async {
    notifyListeners();
    await _prefs.setString(
      _storageKey,
      jsonEncode({
        'onboarded': _onboarded,
        'name': _name,
        'goalMl': _goalMl,
        'reminders': _reminders.toJson(),
        'dayTotals': _dayTotals,
        'goalDays': _goalDays.toList()..sort(),
        'totalXp': _totalXp,
        'badges': _badges,
        'glasses': [for (final g in _glasses) g.toJson()],
        'dailyThought': _dailyThought,
        'thoughtSeen': ?_thoughtSeenDay,
      }),
    );
    // Planning notifications can take a moment; the UI doesn't wait for it.
    unawaited(_reschedule());
  }

  Future<void> _reschedule() async {
    if (!_onboarded) return;
    try {
      await _scheduler?.reschedule(
        _reminders,
        goalReachedToday: goalReachedToday,
        now: now,
        name: _name,
        dailyThought: _dailyThought,
        thoughtSeenToday: _thoughtSeenDay == todayKey,
      );
    } catch (e) {
      debugPrint('Wateroo: could not schedule reminders ($e).');
    }
  }
}
