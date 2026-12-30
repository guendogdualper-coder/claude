import 'dart:convert';
import 'dart:ui' show Color, PlatformDispatcher;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart' show basicLocaleListResolution;
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_timezone/flutter_timezone.dart';
import 'package:timezone/data/latest_all.dart' as tzdata;
import 'package:timezone/timezone.dart' as tz;

import '../content/thoughts.dart';
import '../l10n/app_localizations.dart';
import '../logic/daily_thought.dart';
import '../logic/dates.dart';
import '../logic/reminders.dart';
import '../state/app_state.dart';

/// Schedules Wateroo's drink reminders as local notifications.
///
/// Reminders are one-off notifications for today and the next two days,
/// refreshed whenever the app opens or something relevant changes.
class NotificationService implements ReminderScheduler {
  final FlutterLocalNotificationsPlugin _plugin =
      FlutterLocalNotificationsPlugin();
  bool _ready = false;
  String? _lastPlan;

  /// Local notifications are only wired up for the phone apps.
  bool get _supported =>
      !kIsWeb &&
      (defaultTargetPlatform == TargetPlatform.android ||
          defaultTargetPlatform == TargetPlatform.iOS);

  Future<void> init() async {
    if (!_supported) return;
    tzdata.initializeTimeZones();
    try {
      final zone = await FlutterTimezone.getLocalTimezone();
      tz.setLocalLocation(tz.getLocation(zone.identifier));
    } catch (e) {
      debugPrint('Wateroo: unknown time zone, using UTC ($e).');
    }
    await _plugin.initialize(
      settings: const InitializationSettings(
        android: AndroidInitializationSettings('@drawable/ic_stat_wateroo'),
        // Permission is asked for during onboarding, not at app start.
        iOS: DarwinInitializationSettings(
          requestAlertPermission: false,
          requestBadgePermission: false,
          requestSoundPermission: false,
        ),
      ),
    );
    _ready = true;
  }

  /// Shows the system permission dialog (or returns the earlier answer).
  /// Returns whether notifications are allowed.
  Future<bool> requestPermission() async {
    if (!_ready) return false;
    if (defaultTargetPlatform == TargetPlatform.android) {
      final android = _plugin
          .resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin
          >();
      return await android?.requestNotificationsPermission() ?? false;
    }
    final ios = _plugin
        .resolvePlatformSpecificImplementation<
          IOSFlutterLocalNotificationsPlugin
        >();
    return await ios?.requestPermissions(alert: true, sound: true) ?? false;
  }

  /// Texts in the phone's language (falls back to English).
  static AppLocalizations _texts() => lookupAppLocalizations(
    basicLocaleListResolution(
      PlatformDispatcher.instance.locales,
      AppLocalizations.supportedLocales,
    ),
  );

  /// The rotating reminder messages, with the user's name where it fits.
  static List<String> messages(AppLocalizations l, String name) => [
    name.isEmpty ? l.reminderA : l.reminderANamed(name),
    l.reminderC,
    name.isEmpty ? l.reminderB : l.reminderBNamed(name),
    l.reminderD,
  ];

  @override
  Future<void> reschedule(
    ReminderSettings settings, {
    required bool goalReachedToday,
    required DateTime now,
    required String name,
    required bool dailyThought,
    required bool thoughtSeenToday,
  }) async {
    if (!_ready) return;
    final l = _texts();
    // Skip the work when nothing that affects the plan has changed.
    final plan = jsonEncode([
      settings.toJson(),
      goalReachedToday,
      dayKey(now),
      name,
      l.localeName,
      dailyThought,
      thoughtSeenToday,
    ]);
    if (plan == _lastPlan) return;
    _lastPlan = plan;

    final details = NotificationDetails(
      android: AndroidNotificationDetails(
        'reminders',
        l.channelName,
        channelDescription: l.channelDescription,
        icon: '@drawable/ic_stat_wateroo',
        color: const Color(0xFF1F8FD1),
        importance: Importance.defaultImportance,
      ),
      iOS: const DarwinNotificationDetails(),
    );
    final texts = messages(l, name);
    await _plugin.cancelAllPendingNotifications();

    // The thought of the day: one notification per morning at the start of
    // the active hours, for today (unless already read) and the next 2 days.
    final thoughtTimes = <DateTime>[];
    if (dailyThought) {
      final thoughts = thoughtsFor(l.localeName);
      for (var d = 0; d < 3; d++) {
        final t = DateTime(now.year, now.month, now.day + d, settings.fromHour);
        if (!t.isAfter(now) || (d == 0 && thoughtSeenToday)) continue;
        thoughtTimes.add(t);
        final thought = thoughts[thoughtIndexFor(t, thoughts.length)];
        await _plugin.zonedSchedule(
          id: 100 + d,
          title: l.thoughtNotificationTitle,
          body: thought,
          scheduledDate: tz.TZDateTime.from(t, tz.local),
          notificationDetails: NotificationDetails(
            android: AndroidNotificationDetails(
              'thoughts',
              l.thoughtChannelName,
              channelDescription: l.thoughtChannelDescription,
              icon: '@drawable/ic_stat_wateroo',
              color: const Color(0xFF1F8FD1),
              importance: Importance.defaultImportance,
              // Long thoughts are shown in full when expanded.
              styleInformation: BigTextStyleInformation(thought),
            ),
            iOS: const DarwinNotificationDetails(),
          ),
          androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
        );
      }
    }

    // A drink reminder at the very same minute would arrive as a second
    // buzz; the thought takes its place.
    final times = upcomingReminders(
      now,
      settings,
      goalReachedToday: goalReachedToday,
    ).where((t) => !thoughtTimes.contains(t)).toList();
    for (var i = 0; i < times.length; i++) {
      await _plugin.zonedSchedule(
        id: i + 1,
        title: 'Wateroo',
        body: texts[i % texts.length],
        scheduledDate: tz.TZDateTime.from(times[i], tz.local),
        notificationDetails: details,
        androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
      );
    }
  }

  @override
  Future<void> cancelAll() async {
    _lastPlan = null;
    if (!_ready) return;
    await _plugin.cancelAllPendingNotifications();
  }
}
