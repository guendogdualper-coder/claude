import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wateroo/l10n/app_localizations.dart';
import 'package:wateroo/main.dart';

import 'helpers.dart';

import 'package:wateroo/state/app_state.dart';

void setPhone(WidgetTester tester, {Size size = const Size(390, 844)}) {
  tester.view.physicalSize = size * 3;
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);
}

/// A user on day 4 of a streak with two badges and three notes.
String savedProgress({bool goalReachedToday = false}) => jsonEncode({
  'onboarded': true,
  'name': 'Alexandra-Marie',
  'goalMl': 2000,
  'reminders': {'enabled': true, 'mode': 'custom', 'intervalMinutes': 45},
  'dayTotals': {'2026-11-21': 2000, '2026-11-22': 2250, '2026-11-23': 2000},
  'goalDays': [
    '2026-11-21',
    '2026-11-22',
    '2026-11-23',
    if (goalReachedToday) '2026-11-24',
  ],
  'totalXp': 940,
  'badges': {'first_glass': '2026-11-21', 'glass_full': '2026-11-21'},
});

void main() {
  testWidgets('onboarding → fill the glass → celebration → rewards', (
    tester,
  ) async {
    setPhone(tester);
    SharedPreferences.setMockInitialValues({});
    final prefs = await SharedPreferences.getInstance();
    final state = AppState(
      prefs: prefs,
      clock: () => DateTime(2026, 11, 24, 10),
    );
    var permissionAsked = false;
    await tester.pumpWidget(
      WaterooApp(
        state: state,
        locale: const Locale('en'),
        requestPermission: () async {
          permissionAsked = true;
          return true;
        },
      ),
    );

    // 1 Welcome: asks for an optional name.
    expect(find.text('Meet Wateroo'), findsOneWidget);
    await tester.enterText(find.byType(TextField), 'Alex');
    await tester.tap(find.text('Get started'));
    await tester.pumpAndSettle();

    // 2 Goal: pick "Easy start" (1.5 L), then fine-tune down to 1,000 ml
    await tester.tap(find.text('Easy start'));
    await tester.pump();
    expect(find.text('1,500'), findsOneWidget);
    await tester.tap(find.byTooltip('Decrease by 250 ml'));
    await tester.pump();
    await tester.tap(find.byTooltip('Decrease by 250 ml'));
    await tester.pump();
    expect(find.text('1,000'), findsOneWidget);
    await tester.tap(find.text('Continue'));
    await tester.pumpAndSettle();

    // 3 Reminders: the preview uses the name; every 30 minutes; allow
    expect(
      find.text('Alex, time to drink water! Your glass is waiting.'),
      findsOneWidget,
    );
    await tester.tap(find.text('Every 30 minutes'));
    await tester.tap(find.text('Allow notifications'));
    await tester.pumpAndSettle();
    expect(permissionAsked, isTrue);

    // 4 Ready shows the choices
    expect(find.text('You\'re all set!'), findsOneWidget);
    expect(find.text('1,000 ml'), findsOneWidget);
    expect(find.text('Every 30 min, 8:00 AM – 10:00 PM'), findsOneWidget);
    await tester.tap(find.text('Start my first glass'));
    await closeThought(tester);

    expect(state.onboarded, isTrue);
    expect(state.name, 'Alex');
    expect(state.goalMl, 1000);
    expect(state.reminders.everyMinutes, 30);

    // Today greets by name
    expect(find.text('Good morning, Alex'), findsOneWidget);
    expect(find.text('0 ml'), findsOneWidget);

    // First drink unlocks a badge → celebration sheet
    await tester.tap(find.text('+500 ml'));
    await tester.pumpAndSettle();
    expect(find.text('New badge'), findsOneWidget);
    expect(find.text('First Glass'), findsOneWidget);
    await tester.tap(find.text('Keep going'));
    await tester.pumpAndSettle();
    expect(find.text('500 ml'), findsOneWidget);

    // Second drink fills the glass and unlocks note #1
    await tester.tap(find.text('+500 ml'));
    await tester.pumpAndSettle();
    expect(find.text('Glass full!'), findsOneWidget);
    expect(find.text('Note #1'), findsOneWidget);
    await tester.tap(find.text('Keep going'));
    await tester.pumpAndSettle();
    expect(find.text('Glass full! Great job.'), findsOneWidget);
    expect(find.text('1,000 ml'), findsOneWidget);

    // Rewards tab shows badges and the note collection
    await tester.tap(find.text('Rewards').last);
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Badges · 2 of 6'), 300);
    expect(find.text('1-day streak'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('Note #1'), 300);
    expect(find.text('Notes · 1 of 10'), findsOneWidget);
  });

  testWidgets('reminders screen updates the plan; blocked permission', (
    tester,
  ) async {
    setPhone(tester);
    SharedPreferences.setMockInitialValues({
      'wateroo_state_v1':
          '{"onboarded":true,"goalMl":2000,"reminders":{"enabled":false,'
          '"mode":"hourly"}}',
    });
    final prefs = await SharedPreferences.getInstance();
    final state = AppState(
      prefs: prefs,
      clock: () => DateTime(2026, 11, 24, 10),
    );
    var allow = false;
    await tester.pumpWidget(
      WaterooApp(
        state: state,
        locale: const Locale('en'),
        requestPermission: () async => allow,
      ),
    );
    await closeThought(tester);
    await tester.tap(find.text('Reminders').last);
    await tester.pumpAndSettle();

    // Turning reminders on while notifications are blocked keeps them off.
    await tester.tap(find.text('Remind me to drink'));
    await tester.pumpAndSettle();
    expect(state.reminders.enabled, isFalse);
    expect(find.textContaining('Notifications are turned off'), findsOneWidget);

    allow = true;
    await tester.tap(find.text('Remind me to drink'));
    await tester.pumpAndSettle();
    expect(state.reminders.enabled, isTrue);
    expect(find.text('About 15 reminders a day'), findsOneWidget);

    await tester.tap(find.text('Custom'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('30 min'));
    await tester.pumpAndSettle();
    expect(state.reminders.everyMinutes, 30);
    expect(find.text('About 29 reminders a day'), findsOneWidget);

    await tester.tap(find.byTooltip('End earlier'));
    await tester.pumpAndSettle();
    expect(state.reminders.toHour, 21);
  });

  testWidgets('settings: rename, then delete all data', (tester) async {
    setPhone(tester);
    SharedPreferences.setMockInitialValues({
      'wateroo_state_v1': savedProgress(),
    });
    final prefs = await SharedPreferences.getInstance();
    final state = AppState(
      prefs: prefs,
      clock: () => DateTime(2026, 11, 24, 15),
    );
    await tester.pumpWidget(
      WaterooApp(
        state: state,
        locale: const Locale('en'),
        requestPermission: () async => true,
      ),
    );
    await closeThought(tester);
    expect(find.text('Good afternoon, Alexandra-Marie'), findsOneWidget);

    await tester.tap(find.byTooltip('Settings'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Your name'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'Sam');
    await tester.tap(find.text('Save'));
    await tester.pumpAndSettle();
    expect(state.name, 'Sam');

    await tester.tap(find.text('Delete all data'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Delete'));
    await tester.pumpAndSettle();
    expect(state.onboarded, isFalse);
    expect(find.text('Meet Wateroo'), findsOneWidget);
  });

  // Every language, on a small phone: walk through all screens. Text that
  // overflows its box makes Flutter report an error, which fails the test.
  for (final locale in AppLocalizations.supportedLocales) {
    for (final textScale in const [1.0, 1.3]) {
      testWidgets('all screens fit in ${locale.languageCode} '
          '(text ×$textScale)', (tester) async {
        setPhone(tester, size: const Size(360, 740));
        tester.platformDispatcher.textScaleFactorTestValue = textScale;
        addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
        final l = lookupAppLocalizations(locale);

        // Onboarding
        SharedPreferences.setMockInitialValues({});
        var prefs = await SharedPreferences.getInstance();
        var state = AppState(
          prefs: prefs,
          clock: () => DateTime(2026, 11, 24, 10),
        );
        await tester.pumpWidget(
          WaterooApp(
            key: UniqueKey(),
            state: state,
            locale: locale,
            requestPermission: () async => true,
          ),
        );
        await tester.pumpAndSettle();
        await tester.enterText(find.byType(TextField), 'Alexandra-Marie');
        await tester.tap(find.text(l.getStarted));
        await tester.pumpAndSettle();
        await tester.tap(find.text(l.continueButton));
        await tester.pumpAndSettle();
        await tester.tap(find.text(l.allowNotifications));
        await tester.pumpAndSettle();
        expect(find.text(l.readyTitle), findsOneWidget);

        // Main screens with progress
        SharedPreferences.setMockInitialValues({
          'wateroo_state_v1': savedProgress(),
        });
        prefs = await SharedPreferences.getInstance();
        state = AppState(prefs: prefs, clock: () => DateTime(2026, 11, 24, 10));
        await tester.pumpWidget(
          WaterooApp(
            key: UniqueKey(),
            state: state,
            locale: locale,
            requestPermission: () async => true,
          ),
        );
        await tester.pumpAndSettle();
        // The thought of the day comes first and must fit, too.
        expect(find.text(l.thoughtTitle), findsOneWidget);
        await closeThought(tester);
        expect(find.text(l.todayTitle), findsWidgets);

        // Fill the glass: celebration with level-up and note #4
        final add500 = find.text('+500 ml');
        await tester.scrollUntilVisible(add500, 200);
        // The first drink completes a 3-day streak (badge sheet); the fourth
        // fills the glass. Close sheets in between, like a person would.
        for (var i = 0; i < 4; i++) {
          if (find.text(l.keepGoing).evaluate().isNotEmpty) {
            await tester.tap(find.text(l.keepGoing));
            await tester.pumpAndSettle();
          }
          await tester.scrollUntilVisible(add500, 200);
          await tester.tap(add500);
          await tester.pumpAndSettle();
        }
        expect(find.text(l.celebrateGlassFull), findsOneWidget);
        expect(find.text(l.note4), findsOneWidget);
        await tester.tap(find.text(l.keepGoing));
        await tester.pumpAndSettle();

        await tester.tap(find.text(l.tabReminders).last);
        await tester.pumpAndSettle();
        expect(find.text(l.remindersTitle), findsWidgets);

        await tester.tap(find.text(l.tabRewards).last);
        await tester.pumpAndSettle();
        await tester.scrollUntilVisible(find.text(l.note4), 300);

        await tester.tap(find.text(l.tabToday).last);
        await tester.pumpAndSettle();
        await tester.scrollUntilVisible(find.byTooltip(l.settingsTitle), -300);
        await tester.tap(find.byTooltip(l.settingsTitle));
        await tester.pumpAndSettle();
        await tester.scrollUntilVisible(
          find.text(l.dataNote),
          200,
          scrollable: find.byType(Scrollable).last,
        );
        await tester.scrollUntilVisible(
          find.text(l.deleteAllData),
          200,
          scrollable: find.byType(Scrollable).last,
        );
      });
    }
  }
}
