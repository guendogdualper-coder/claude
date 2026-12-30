import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:wateroo/logic/glass_measure.dart';
import 'package:wateroo/logic/reminders.dart';
import 'package:wateroo/main.dart';
import 'package:wateroo/state/app_state.dart';

import 'helpers.dart';

/// A plain 400 × 300 PNG standing in for a camera photo.
final testPhoto = base64Decode(
  'iVBORw0KGgoAAAANSUhEUgAAAZAAAAEsCAIAAABi1XKVAAAC9UlEQVR42u3UoREAMAgAsdL950QjkcwBl4zw4iOrH8AGXwLAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsADDkgAwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLCAywZ1gwUmvzUNBwAAAABJRU5ErkJggg==',
);

void main() {
  group('measuring', () {
    test('a truncated cone', () {
      // 8 cm rim, 6 cm base, 10 cm high: pi * 10 * (64 + 48 + 36) / 12
      expect(
        frustumMl(topDiameterCm: 8, bottomDiameterCm: 6, heightCm: 10),
        closeTo(387.46, 0.01),
      );
      // a cylinder: pi * r² * h
      expect(
        frustumMl(topDiameterCm: 7, bottomDiameterCm: 7, heightCm: 10),
        closeTo(384.85, 0.01),
      );
    });

    test('marks on a photo use the card as the ruler', () {
      // The card spans 112 px, so 1 px = 8.56 / 112 cm.
      const marks = GlassMarks(
        cardA: (x: 48, y: 246),
        cardB: (x: 160, y: 246),
        topLeft: (x: 220, y: 90),
        topRight: (x: 340, y: 90),
        bottomLeft: (x: 232, y: 240),
        bottomRight: (x: 328, y: 240),
      );
      expect(marks.topDiameterCm, closeTo(9.171, 0.001));
      expect(marks.bottomDiameterCm, closeTo(7.337, 0.001));
      expect(marks.heightCm, closeTo(11.464, 0.001));
      expect(marks.volumeMl, 620);
    });

    test('the same glass photographed bigger gives the same result', () {
      GlassMarks scaled(double f) => GlassMarks(
        cardA: (x: 48 * f, y: 246 * f),
        cardB: (x: 160 * f, y: 246 * f),
        topLeft: (x: 220 * f, y: 90 * f),
        topRight: (x: 340 * f, y: 90 * f),
        bottomLeft: (x: 232 * f, y: 240 * f),
        bottomRight: (x: 328 * f, y: 240 * f),
      );
      expect(scaled(3.7).volumeMl, scaled(1).volumeMl);
    });

    test('rounding and limits', () {
      expect(roundGlassMl(334), 330);
      expect(roundGlassMl(335), 340);
      expect(roundGlassMl(2), 50);
      expect(roundGlassMl(99999), 3000);
      expect(roundGlassMl(double.nan), 50);
      // A card marked as a single point must not divide by zero.
      const broken = GlassMarks(
        cardA: (x: 10, y: 10),
        cardB: (x: 10, y: 10),
        topLeft: (x: 0, y: 0),
        topRight: (x: 50, y: 0),
        bottomLeft: (x: 0, y: 50),
        bottomRight: (x: 50, y: 50),
      );
      expect(broken.volumeMl, 50);
    });
  });

  group('saved glasses', () {
    setUp(() => SharedPreferences.setMockInitialValues({}));

    test('are saved, restored, capped and deleted', () async {
      final prefs = await SharedPreferences.getInstance();
      final s = AppState(prefs: prefs, clock: () => DateTime(2026, 12, 1, 10));
      await s.completeOnboarding(
        name: '',
        goalMl: 2000,
        reminders: const ReminderSettings(),
      );
      for (var i = 0; i < AppState.maxGlasses + 2; i++) {
        await s.addGlass('Glass $i', 200 + i);
      }
      expect(s.glasses.length, AppState.maxGlasses);
      expect(s.glasses.first.name, 'Glass 2', reason: 'oldest dropped first');

      final restored = AppState(
        prefs: prefs,
        clock: () => DateTime(2026, 12, 1, 10),
      );
      expect(restored.glasses.map((g) => g.ml), s.glasses.map((g) => g.ml));

      await restored.removeGlass(restored.glasses.first.id);
      expect(restored.glasses.length, AppState.maxGlasses - 1);
    });
  });

  testWidgets('measure a glass with the camera, then drink from it', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(390, 844) * 3;
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    SharedPreferences.setMockInitialValues({
      'wateroo_state_v1': '{"onboarded":true,"goalMl":2000}',
    });
    final prefs = await SharedPreferences.getInstance();
    final state = AppState(
      prefs: prefs,
      clock: () => DateTime(2026, 12, 1, 10),
    );
    var usedCamera = false;
    await tester.pumpWidget(
      WaterooApp(
        state: state,
        locale: const Locale('en'),
        requestPermission: () async => true,
        photoPicker: ({required bool camera}) async {
          usedCamera = camera;
          return testPhoto;
        },
      ),
    );
    await closeThought(tester);

    await tester.scrollUntilVisible(find.text('Add glass'), 200);
    await tester.tap(find.text('Add glass'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Measure with camera'));
    await tester.pumpAndSettle();
    expect(find.text('Measure a glass'), findsOneWidget);

    // Decoding the photo is real async work, outside the fake clock.
    await tester.runAsync(() async {
      await tester.tap(find.text('Take photo'));
      for (
        var i = 0;
        i < 20 && find.text('Mark the card').evaluate().isEmpty;
        i++
      ) {
        await Future<void>.delayed(const Duration(milliseconds: 50));
        await tester.pump();
      }
    });
    await tester.pumpAndSettle();
    expect(usedCamera, isTrue);
    expect(find.text('Mark the card'), findsOneWidget);

    await tester.tap(find.text('Next'));
    await tester.pumpAndSettle();
    expect(find.text('Mark the glass'), findsOneWidget);
    await tester.tap(find.text('Next'));
    await tester.pumpAndSettle();

    // The default marks on a 400 × 300 photo give 620 ml (see the unit test).
    expect(find.text('620 ml'), findsOneWidget);
    await tester.tap(find.byTooltip('10 ml less'));
    await tester.pump();
    expect(find.text('610 ml'), findsOneWidget);
    await tester.enterText(find.byType(TextField), 'Big glass');
    await tester.tap(find.text('Save glass'));
    await tester.pumpAndSettle();

    expect(state.glasses.single.name, 'Big glass');
    expect(state.glasses.single.ml, 610);

    // Back on Today: the glass is a button that logs its amount.
    final chip = find.text('Big glass · 610 ml');
    await tester.scrollUntilVisible(chip, 200);
    await tester.tap(chip);
    await tester.pumpAndSettle();
    expect(state.todayMl, 610);
  });

  testWidgets('enter a glass size by hand', (tester) async {
    tester.view.physicalSize = const Size(390, 844) * 3;
    tester.view.devicePixelRatio = 3;
    addTearDown(tester.view.reset);
    SharedPreferences.setMockInitialValues({
      'wateroo_state_v1': '{"onboarded":true,"goalMl":2000}',
    });
    final prefs = await SharedPreferences.getInstance();
    final state = AppState(
      prefs: prefs,
      clock: () => DateTime(2026, 12, 1, 10),
    );
    await tester.pumpWidget(
      WaterooApp(
        state: state,
        locale: const Locale('de'),
        requestPermission: () async => true,
      ),
    );
    await closeThought(tester);
    await tester.scrollUntilVisible(find.text('Glas hinzufügen'), 200);
    await tester.tap(find.text('Glas hinzufügen'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Größe eingeben').first);
    await tester.pumpAndSettle();
    for (var i = 0; i < 8; i++) {
      await tester.tap(find.byTooltip('10 ml mehr'));
      await tester.pump();
    }
    expect(find.text('330 ml'), findsOneWidget);
    await tester.tap(find.text('Glas speichern'));
    await tester.pumpAndSettle();
    expect(state.glasses.single.ml, 330);
    expect(state.glasses.single.name, 'Mein Glas');
  });
}
