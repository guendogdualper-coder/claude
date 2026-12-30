import 'package:material_ui/material_ui.dart';

import '../../content/thoughts.dart';
import '../../logic/daily_thought.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';

/// Today's thought in the app's language.
String thoughtOfTheDay(BuildContext context) {
  final list = thoughtsFor(Localizations.localeOf(context).languageCode);
  return list[thoughtIndexFor(AppScope.stateOf(context).now, list.length)];
}

/// Shows today's thought full screen; marks it as read when closed.
Future<void> showDailyThought(BuildContext context) {
  final state = AppScope.stateOf(context);
  return Navigator.of(context)
      .push(
        PageRouteBuilder<void>(
          fullscreenDialog: true,
          transitionDuration: const Duration(milliseconds: 450),
          reverseTransitionDuration: const Duration(milliseconds: 300),
          pageBuilder: (_, _, _) => const DailyThoughtScreen(),
          transitionsBuilder: (_, animation, _, child) => FadeTransition(
            opacity: CurvedAnimation(parent: animation, curve: Curves.easeOut),
            child: child,
          ),
        ),
      )
      .whenComplete(state.markThoughtSeen);
}

class DailyThoughtScreen extends StatelessWidget {
  const DailyThoughtScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final state = AppScope.stateOf(context);
    final date = MaterialLocalizations.of(context).formatFullDate(state.now);
    return Scaffold(
      backgroundColor: WColors.card,
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, box) => SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(28, 24, 28, 24),
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: box.maxHeight - 48),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    l.thoughtTitle,
                    textAlign: TextAlign.center,
                    style: body(15, weight: 600, color: WColors.accent),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    date,
                    textAlign: TextAlign.center,
                    style: body(14, color: WColors.secondary),
                  ),
                  const SizedBox(height: 48),
                  Center(
                    child: Container(
                      width: 64,
                      height: 64,
                      decoration: const BoxDecoration(
                        color: WColors.accentTint,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        Icons.water_drop_rounded,
                        color: WColors.water,
                        size: 32,
                      ),
                    ),
                  ),
                  const SizedBox(height: 32),
                  Semantics(
                    liveRegion: true,
                    child: Text(
                      thoughtOfTheDay(context),
                      textAlign: TextAlign.center,
                      style: display(28, weight: 600, height: 1.3),
                    ),
                  ),
                  const SizedBox(height: 48),
                  PrimaryButton(
                    label: l.thoughtContinue,
                    onPressed: () => Navigator.of(context).pop(),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Small card on Today to read the thought again.
class ThoughtCard extends StatelessWidget {
  const ThoughtCard({super.key});

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return Material(
      color: WColors.card,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: () => showDailyThought(context),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.water_drop_rounded, color: WColors.water),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l.thoughtTitle,
                      style: body(13, weight: 600, color: WColors.secondary),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      thoughtOfTheDay(context),
                      style: body(16, weight: 500, height: 1.4),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
