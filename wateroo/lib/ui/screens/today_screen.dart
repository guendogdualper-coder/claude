import 'package:material_ui/material_ui.dart';

import '../../logic/dates.dart';
import '../../logic/levels.dart';
import '../../state/app_state.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';
import '../widgets/glass.dart';
import 'daily_thought.dart';
import 'glasses.dart';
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
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
        children: [
          PageTitle(
            overline: context.greeting(state.now, state.name),
            title: l.todayTitle,
            trailing: IconButton(
              tooltip: l.settingsTitle,
              onPressed: () => Navigator.of(context).push(
                MaterialPageRoute<void>(builder: (_) => const SettingsScreen()),
              ),
              icon: const Icon(Icons.settings_outlined, color: WColors.accent),
            ),
          ),
          const SizedBox(height: 16),
          CardBox(
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 16),
            child: Column(
              children: [
                Row(
                  children: [
                    _Pill(
                      icon: Icons.local_fire_department_rounded,
                      iconColor: const Color(0xFFFF9500),
                      text: l.streakChip(state.streak),
                    ),
                    const Spacer(),
                    _LevelPill(level: state.level.level, onTap: onOpenRewards),
                  ],
                ),
                const SizedBox(height: 8),
                GlassView(
                  fill: state.todayProgress,
                  sparkle: full,
                  size: 210,
                  semanticLabel: l.glassSemantics(pct.clamp(0, 100)),
                ),
                Text(
                  '${context.ml(state.todayMl)} ml',
                  style: display(44, height: 1.05),
                ),
                const SizedBox(height: 4),
                InkWell(
                  borderRadius: BorderRadius.circular(10),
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
                            style: body(16, color: WColors.secondary),
                          ),
                        ),
                        const SizedBox(width: 6),
                        Icon(
                          Icons.edit_outlined,
                          size: 16,
                          color: WColors.accent,
                          semanticLabel: l.editGoal,
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                ClipRRect(
                  borderRadius: BorderRadius.circular(999),
                  child: LinearProgressIndicator(
                    value: state.todayProgress.clamp(0, 1),
                    minHeight: 6,
                    backgroundColor: WColors.fill,
                    color: full ? WColors.success : WColors.water,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  full ? l.glassFullGreatJob : _reminderText(context, state),
                  textAlign: TextAlign.center,
                  style: body(
                    14,
                    weight: full ? 600 : 400,
                    color: full ? WColors.success : WColors.secondary,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          // Fixed height: the undo button appearing must not move the buttons.
          SizedBox(
            height: 48,
            child: Row(
              children: [
                Expanded(child: Text(l.addDrink, style: display(20))),
                if (state.canUndo)
                  TextButton(
                    onPressed: state.undoLastDrink,
                    child: Text(
                      l.undoLast,
                      style: body(15, weight: 500, color: WColors.accent),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              for (final ml in const [150, 250, 500]) ...[
                if (ml != 150) const SizedBox(width: 10),
                Expanded(
                  child: _AddButton(
                    label: '+${context.ml(ml)} ml',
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
                style: body(14, weight: 500, color: WColors.success),
              ),
            ),
          ],
          const SizedBox(height: 24),
          Text(l.myGlasses, style: display(20)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final g in state.glasses)
                _GlassChip(
                  label: '${g.name} · ${context.ml(g.ml)} ml',
                  onTap: () => _add(context, state, g.ml),
                ),
              ActionChip(
                avatar: const Icon(Icons.add_rounded, color: WColors.accent),
                label: Text(l.addGlass),
                labelStyle: body(15, weight: 500, color: WColors.accent),
                backgroundColor: WColors.card,
                side: const BorderSide(color: WColors.separator),
                shape: const StadiumBorder(),
                onPressed: () => showAddGlass(context),
              ),
            ],
          ),
          const SizedBox(height: 24),
          const ThoughtCard(),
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
    isScrollControlled: true,
    builder: (_) => _GoalSheet(initial: state.goalMl, onSave: state.setGoal),
  );
  if (result != null && context.mounted) await celebrate(context, result);
}

class _Pill extends StatelessWidget {
  const _Pill({
    required this.icon,
    required this.iconColor,
    required this.text,
  });

  final IconData icon;
  final Color iconColor;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Flexible(
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 18, color: iconColor),
          const SizedBox(width: 4),
          Flexible(
            child: Text(
              text,
              style: body(14, weight: 500, color: WColors.secondary),
            ),
          ),
        ],
      ),
    );
  }
}

class _LevelPill extends StatelessWidget {
  const _LevelPill({required this.level, required this.onTap});

  final int level;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: WColors.accentTint,
      shape: const StadiumBorder(),
      child: InkWell(
        customBorder: const StadiumBorder(),
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 36),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.star_rounded, size: 16, color: WColors.accent),
                const SizedBox(width: 4),
                Text(
                  context.l.levelChip(level),
                  style: body(14, weight: 600, color: WColors.accent),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _AddButton extends StatelessWidget {
  const _AddButton({required this.label, required this.onPressed});

  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 56,
      child: FilledButton(
        style: FilledButton.styleFrom(
          backgroundColor: WColors.card,
          foregroundColor: WColors.accent,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          padding: EdgeInsets.zero,
          textStyle: body(17, weight: 600),
        ),
        onPressed: onPressed,
        child: FittedBox(child: Text(label)),
      ),
    );
  }
}

class _GlassChip extends StatelessWidget {
  const _GlassChip({required this.label, required this.onTap});

  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      avatar: const Icon(Icons.local_drink_outlined, color: WColors.accent),
      label: Text(label),
      labelStyle: body(15, weight: 500),
      backgroundColor: WColors.card,
      side: BorderSide.none,
      shape: const StadiumBorder(),
      onPressed: onTap,
    );
  }
}

class _CelebrationSheet extends StatelessWidget {
  const _CelebrationSheet({required this.result});

  final DrinkResult result;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final lines = <(IconData, Color, String, String)>[
      if (result.goalJustReached)
        (
          Icons.local_drink_rounded,
          WColors.water,
          l.celebrateGlassFull,
          l.celebrateGlassFullSub(goalBonusXp),
        ),
      if (result.levelUpTo != null)
        (
          Icons.star_rounded,
          WColors.accent,
          l.celebrateLevelUp,
          l.celebrateLevelUpSub(
            result.levelUpTo!,
            context.levelTitle(result.levelUpTo!),
          ),
        ),
      for (final id in result.newBadges)
        (
          Icons.military_tech_rounded,
          const Color(0xFFFF9500),
          l.celebrateNewBadge,
          context.badgeName(id),
        ),
    ];
    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const GlassView(fill: 1, size: 130, sparkle: true),
            const SizedBox(height: 8),
            for (final (icon, color, title, sub) in lines)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 7),
                child: Row(
                  children: [
                    Icon(icon, color: color, size: 30),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(title, style: display(20)),
                          Text(sub, style: body(15, color: WColors.secondary)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            if (result.noteIndex != null) ...[
              const SizedBox(height: 12),
              NoteCard(
                title: context.noteTitle(result.noteIndex! + 1),
                text: context.note(result.noteIndex!),
                tinted: true,
              ),
            ],
            const SizedBox(height: 20),
            PrimaryButton(
              label: l.keepGoing,
              onPressed: () => Navigator.of(context).pop(),
            ),
          ],
        ),
      ),
    );
  }
}

/// A daily note: shown when the glass gets full and in Rewards.
class NoteCard extends StatelessWidget {
  const NoteCard({
    super.key,
    required this.title,
    required this.text,
    this.tinted = false,
  });

  final String title;
  final String text;

  /// On a white sheet the note gets a light background to stand out.
  final bool tinted;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: tinted ? WColors.ground : WColors.card,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.favorite_rounded, color: WColors.heart, size: 22),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: body(13, weight: 600, color: WColors.secondary),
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
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(l.dailyGoal, style: display(22)),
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
    Widget step(IconData icon, String label, int delta) =>
        IconButton.filledTonal(
          style: IconButton.styleFrom(
            backgroundColor: WColors.fill,
            foregroundColor: WColors.label,
            minimumSize: const Size(48, 48),
          ),
          tooltip: label,
          onPressed: () => onChanged((value + delta).clamp(500, 5000)),
          icon: Icon(icon),
        );
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
      decoration: BoxDecoration(
        color: WColors.ground,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          step(Icons.remove_rounded, l.decreaseGoal, -250),
          Expanded(
            child: Column(
              children: [
                Text(context.ml(value), style: display(40, height: 1)),
                const SizedBox(height: 4),
                Text(l.mlPerDay, style: body(13, color: WColors.secondary)),
              ],
            ),
          ),
          step(Icons.add_rounded, l.increaseGoal, 250),
        ],
      ),
    );
  }
}
