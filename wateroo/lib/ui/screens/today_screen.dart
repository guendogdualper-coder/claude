import 'package:material_ui/material_ui.dart';

import '../../logic/dates.dart';
import '../../logic/levels.dart';
import '../../state/app_state.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';
import '../widgets/glass.dart';
import 'settings_screen.dart';

class TodayScreen extends StatelessWidget {
  const TodayScreen({super.key, required this.onOpenRewards});

  final VoidCallback onOpenRewards;

  @override
  Widget build(BuildContext context) {
    final state = AppScope.stateOf(context);
    final l = context.l;
    final pct = (state.todayProgress * 100).round().clamp(0, 999);
    final full = state.goalReachedToday;

    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      context.greeting(state.now, state.name),
                      style: body(14, weight: 500, color: WColors.textSubtle),
                    ),
                    Text(l.todayTitle, style: display(32)),
                  ],
                ),
              ),
              _LevelChip(level: state.level.level, onTap: onOpenRewards),
              const SizedBox(width: 4),
              IconButton(
                tooltip: l.settingsTitle,
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => const SettingsScreen(),
                  ),
                ),
                icon: const Icon(
                  Icons.settings_outlined,
                  color: WColors.deepWater,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              _InfoChip(
                icon: Icons.water_drop,
                text: l.streakChip(state.streak),
              ),
              _InfoChip(
                icon: Icons.schedule,
                text: _reminderText(context, state),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: WColors.deepWater,
              borderRadius: BorderRadius.circular(28),
            ),
            child: Column(
              children: [
                GlassView(
                  fill: state.todayProgress,
                  sparkle: full,
                  semanticLabel: l.glassSemantics(pct.clamp(0, 100)),
                ),
                const SizedBox(height: 8),
                Text(
                  '${context.ml(state.todayMl)} ml',
                  style: display(36, color: Colors.white, height: 1),
                ),
                const SizedBox(height: 6),
                InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: () => editGoal(context),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 6,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Flexible(
                          child: Text(
                            l.ofGoal(context.ml(state.goalMl), pct),
                            textAlign: TextAlign.center,
                            style: body(15, color: WColors.onDeepMuted),
                          ),
                        ),
                        const SizedBox(width: 6),
                        Icon(
                          Icons.edit_outlined,
                          size: 16,
                          color: WColors.onDeepMuted,
                          semanticLabel: l.editGoal,
                        ),
                      ],
                    ),
                  ),
                ),
                if (full) ...[
                  const SizedBox(height: 4),
                  Text(
                    l.glassFullGreatJob,
                    textAlign: TextAlign.center,
                    style: body(15, weight: 600, color: WColors.sparkle),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 20),
          Row(
            children: [
              Expanded(child: Text(l.addDrink, style: body(15, weight: 600))),
              if (state.canUndo)
                TextButton(
                  onPressed: state.undoLastDrink,
                  child: Text(
                    l.undoLast,
                    style: body(14, weight: 500, color: WColors.actionBlue),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              for (final (ml, primary) in const [
                (150, false),
                (250, true),
                (500, false),
              ]) ...[
                if (ml != 150) const SizedBox(width: 10),
                Expanded(
                  child: _AddButton(
                    label: '+${context.ml(ml)} ml',
                    primary: primary,
                    onPressed: () => _add(context, state, ml),
                  ),
                ),
              ],
            ],
          ),
          // Confirmation of the last drink, right under the buttons (a snack
          // bar would cover them on small phones).
          if (state.lastDrinkMl != null) ...[
            const SizedBox(height: 10),
            Semantics(
              liveRegion: true,
              child: Text(
                l.drinkLogged(
                  context.ml(state.lastDrinkMl!),
                  state.lastDrinkXp!,
                ),
                textAlign: TextAlign.center,
                style: body(14, weight: 600, color: WColors.goalGreen),
              ),
            ),
          ],
        ],
      ),
    );
  }

  String _reminderText(BuildContext context, AppState state) {
    final l = context.l;
    if (!state.reminders.enabled) return l.remindersOffChip;
    final next = state.nextReminderTime;
    if (next == null) return l.noRemindersPlanned;
    if (state.goalReachedToday && dayKey(next) != state.todayKey) {
      return l.doneForToday;
    }
    return l.nextReminder(context.time(TimeOfDay.fromDateTime(next)));
  }

  Future<void> _add(BuildContext context, AppState state, int ml) async {
    final result = await state.addDrink(ml);
    if (result.worthCelebrating && context.mounted) {
      await celebrate(context, result);
    }
  }
}

/// Shows the "glass full / level up / new badge / note" sheet.
Future<void> celebrate(BuildContext context, DrinkResult result) {
  return showModalBottomSheet<void>(
    context: context,
    backgroundColor: WColors.deepWater,
    showDragHandle: true,
    // Lets the sheet grow past half the screen when a note is shown.
    isScrollControlled: true,
    builder: (_) => _CelebrationSheet(result: result),
  );
}

/// Opens the daily goal sheet; celebrates if the new goal fills the glass.
Future<void> editGoal(BuildContext context) async {
  final state = AppScope.stateOf(context);
  final result = await showModalBottomSheet<DrinkResult?>(
    context: context,
    showDragHandle: true,
    isScrollControlled: true,
    backgroundColor: Colors.white,
    builder: (_) => _GoalSheet(initial: state.goalMl, onSave: state.setGoal),
  );
  if (result != null && context.mounted) await celebrate(context, result);
}

class _LevelChip extends StatelessWidget {
  const _LevelChip({required this.level, required this.onTap});

  final int level;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: WColors.deepWater,
      borderRadius: BorderRadius.circular(999),
      child: InkWell(
        borderRadius: BorderRadius.circular(999),
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 44),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(
                  Icons.star_rounded,
                  size: 18,
                  color: WColors.sparkle,
                ),
                const SizedBox(width: 6),
                Text(
                  context.l.levelChip(level),
                  style: body(14, weight: 600, color: Colors.white),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _InfoChip extends StatelessWidget {
  const _InfoChip({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 15, color: WColors.brightBlue),
          const SizedBox(width: 6),
          Flexible(child: Text(text, style: body(13, weight: 600))),
        ],
      ),
    );
  }
}

class _AddButton extends StatelessWidget {
  const _AddButton({
    required this.label,
    required this.primary,
    required this.onPressed,
  });

  final String label;
  final bool primary;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 56,
      child: FilledButton(
        style: FilledButton.styleFrom(
          backgroundColor: primary ? WColors.actionBlue : WColors.ice,
          foregroundColor: primary ? Colors.white : WColors.deepWater,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          padding: EdgeInsets.zero,
          textStyle: body(16, weight: 600),
        ),
        onPressed: onPressed,
        child: FittedBox(child: Text(label)),
      ),
    );
  }
}

class _CelebrationSheet extends StatelessWidget {
  const _CelebrationSheet({required this.result});

  final DrinkResult result;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final name = AppScope.stateOf(context).name;
    final lines = <(IconData, String, String)>[
      if (result.goalJustReached)
        (
          Icons.local_drink_rounded,
          l.celebrateGlassFull,
          l.celebrateGlassFullSub(goalBonusXp),
        ),
      if (result.levelUpTo != null)
        (
          Icons.star_rounded,
          l.celebrateLevelUp,
          l.celebrateLevelUpSub(
            result.levelUpTo!,
            context.levelTitle(result.levelUpTo!),
          ),
        ),
      for (final id in result.newBadges)
        (
          Icons.military_tech_rounded,
          l.celebrateNewBadge,
          context.badgeName(id),
        ),
    ];
    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const GlassView(fill: 1, size: 120, sparkle: true),
            const SizedBox(height: 8),
            for (final (icon, title, sub) in lines)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 6),
                child: Row(
                  children: [
                    Icon(icon, color: WColors.sparkle, size: 28),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(title, style: display(20, color: Colors.white)),
                          Text(
                            sub,
                            style: body(14, color: WColors.onDeepMuted),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            if (result.noteIndex != null) ...[
              const SizedBox(height: 12),
              NoteCard(
                title: context.noteTitle(result.noteIndex! + 1, name),
                text: context.note(result.noteIndex!),
              ),
            ],
            const SizedBox(height: 16),
            PrimaryButton(
              label: l.keepGoing,
              background: WColors.splash,
              foreground: WColors.deepWater,
              onPressed: () => Navigator.of(context).pop(),
            ),
          ],
        ),
      ),
    );
  }
}

/// A daily note card: shown when the glass gets full and in Rewards.
class NoteCard extends StatelessWidget {
  const NoteCard({super.key, required this.title, required this.text});

  final String title;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFFFFF4F6),
        borderRadius: BorderRadius.circular(18),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(
            Icons.favorite_rounded,
            color: Color(0xFFE0446A),
            size: 24,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: body(12, weight: 600, color: const Color(0xFFB0284F)),
                ),
                const SizedBox(height: 4),
                Text(text, style: body(16, weight: 500, height: 1.4)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _GoalSheet extends StatefulWidget {
  const _GoalSheet({required this.initial, required this.onSave});

  final int initial;
  final Future<DrinkResult?> Function(int) onSave;

  @override
  State<_GoalSheet> createState() => _GoalSheetState();
}

class _GoalSheetState extends State<_GoalSheet> {
  late int _goal = widget.initial;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(l.dailyGoal, style: display(24)),
            const SizedBox(height: 16),
            GoalStepper(
              value: _goal,
              onChanged: (v) => setState(() => _goal = v),
            ),
            const SizedBox(height: 20),
            PrimaryButton(
              label: l.save,
              onPressed: () async {
                final result = await widget.onSave(_goal);
                if (context.mounted) Navigator.of(context).pop(result);
              },
            ),
          ],
        ),
      ),
    );
  }
}

/// − 2,000 ml + control, shared by onboarding, the goal sheet and settings.
class GoalStepper extends StatelessWidget {
  const GoalStepper({super.key, required this.value, required this.onChanged});

  final int value;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    Widget step(IconData icon, String label, int delta) => IconButton.filled(
      style: IconButton.styleFrom(
        backgroundColor: WColors.deepWaterLight,
        foregroundColor: Colors.white,
        minimumSize: const Size(48, 48),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
      tooltip: label,
      onPressed: () => onChanged((value + delta).clamp(500, 5000)),
      icon: Icon(icon),
    );
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: BoxDecoration(
        color: WColors.deepWater,
        borderRadius: BorderRadius.circular(24),
      ),
      child: Row(
        children: [
          step(Icons.remove, l.decreaseGoal, -250),
          Expanded(
            child: Column(
              children: [
                Text(
                  context.ml(value),
                  style: display(40, color: Colors.white, height: 1),
                ),
                const SizedBox(height: 4),
                Text(l.mlPerDay, style: body(13, color: WColors.onDeepMuted)),
              ],
            ),
          ),
          step(Icons.add, l.increaseGoal, 250),
        ],
      ),
    );
  }
}
