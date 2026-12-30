import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:wateroo/ui/screens/daily_thought.dart';

/// The thought of the day opens once a day on start; read it and close it.
Future<void> closeThought(WidgetTester tester) async {
  await tester.pumpAndSettle();
  final screen = find.byType(DailyThoughtScreen);
  expect(screen, findsOneWidget, reason: 'thought of the day on start');
  final button = find.descendant(
    of: screen,
    matching: find.byType(FilledButton),
  );
  await tester.ensureVisible(button);
  await tester.tap(button);
  await tester.pumpAndSettle();
  expect(screen, findsNothing);
}
