import 'package:material_ui/material_ui.dart';

import '../../logic/badges.dart';
import '../../logic/dates.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';
import 'today_screen.dart' show NoteCard;

class RewardsScreen extends StatelessWidget {
  const RewardsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppScope.stateOf(context);
    final l = context.l;
    final lvl = state.level;
    final unlocked = state.unlockedBadges;
    final today = state.now;
    final last7 = [
      for (var i = 6; i >= 0; i--)
        DateTime(today.year, today.month, today.day - i),
    ];
    final notes = state.notesUnlocked;

    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
        children: [
          PageTitle(title: l.rewardsTitle),
          const SizedBox(height: 16),
          CardBox(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            l.levelLabel(lvl.level),
                            style: body(
                              13,
                              weight: 600,
                              color: WColors.secondary,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            context.levelTitle(lvl.level),
                            style: display(26),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      width: 52,
                      height: 52,
                      decoration: const BoxDecoration(
                        color: WColors.accentTint,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        Icons.star_rounded,
                        size: 30,
                        color: WColors.accent,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                ClipRRect(
                  borderRadius: BorderRadius.circular(999),
                  child: LinearProgressIndicator(
                    value: lvl.progress,
                    minHeight: 8,
                    backgroundColor: WColors.fill,
                    color: WColors.accent,
                    semanticsLabel: l.xpToNextLevel,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  l.xpProgress(
                    lvl.xpIntoLevel,
                    lvl.xpForNext,
                    lvl.xpRemaining,
                    context.levelTitle(lvl.level + 1),
                  ),
                  style: body(14, color: WColors.secondary),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          CardBox(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.end,
                  spacing: 12,
                  children: [
                    Text(l.streakTitle(state.streak), style: display(20)),
                    Text(
                      l.bestStreak(state.longestStreak),
                      style: body(14, color: WColors.secondary),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    for (final d in last7)
                      Expanded(
                        child: _DayDot(
                          label: dayKey(d) == state.todayKey
                              ? l.todayShort
                              : context.weekdayInitial(d),
                          semantics: (state.goalReachedOn(dayKey(d))
                              ? l.dayGoalReached
                              : l.dayGoalNotReached)(context.shortDate(d)),
                          done: state.goalReachedOn(dayKey(d)),
                          today: dayKey(d) == state.todayKey,
                        ),
                      ),
                  ],
                ),
              ],
            ),
          ),
          GroupHeader(l.badgesCount(unlocked.length, badgeIds.length)),
          // Rows of three; each row grows with its text (large font sizes).
          for (var i = 0; i < badgeIds.length; i += 3)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (var j = i; j < i + 3; j++) ...[
                      if (j > i) const SizedBox(width: 10),
                      Expanded(
                        child: j < badgeIds.length
                            ? _BadgeTile(
                                id: badgeIds[j],
                                unlockedOn: unlocked[badgeIds[j]],
                              )
                            : const SizedBox.shrink(),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          GroupHeader(l.notesHeader(notes, noteCount)),
          for (var i = notes - 1; i >= 0; i--)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: NoteCard(
                title: context.noteTitle(i + 1),
                text: context.note(i),
              ),
            ),
          if (notes < noteCount)
            CardBox(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  const Icon(
                    Icons.lock_outline_rounded,
                    color: WColors.tertiary,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      state.goalReachedToday
                          ? l.noteLockedTomorrow(notes + 1)
                          : l.noteLockedToday(notes + 1),
                      style: body(15, color: WColors.secondary),
                    ),
                  ),
                ],
              ),
            ),
          GroupFooter(l.notesExplain),
        ],
      ),
    );
  }
}

class _DayDot extends StatelessWidget {
  const _DayDot({
    required this.label,
    required this.semantics,
    required this.done,
    required this.today,
  });

  final String label;
  final String semantics;
  final bool done;
  final bool today;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: semantics,
      excludeSemantics: true,
      child: Column(
        children: [
          Container(
            width: 34,
            height: 34,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: done ? WColors.water : WColors.fill,
              border: today && !done
                  ? Border.all(color: WColors.water, width: 2)
                  : null,
            ),
            child: done
                ? const Icon(Icons.check_rounded, color: Colors.white, size: 18)
                : null,
          ),
          const SizedBox(height: 6),
          Text(
            label,
            textAlign: TextAlign.center,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: body(
              12,
              weight: today ? 600 : 400,
              color: today ? WColors.label : WColors.secondary,
            ),
          ),
        ],
      ),
    );
  }
}

class _BadgeTile extends StatelessWidget {
  const _BadgeTile({required this.id, required this.unlockedOn});

  final String id;
  final String? unlockedOn;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final on = unlockedOn != null;
    final name = context.badgeName(id);
    final sub = on
        ? context.shortDate(parseDayKey(unlockedOn!))
        : context.badgeHint(id);
    return Semantics(
      label: on ? l.badgeUnlocked(name, sub) : l.badgeLocked(name, sub),
      excludeSemantics: true,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 14),
        decoration: BoxDecoration(
          color: WColors.card,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: on ? WColors.accentTint : WColors.fill,
              ),
              child: Icon(
                on ? Icons.water_drop_rounded : Icons.lock_outline_rounded,
                color: on ? WColors.accent : WColors.tertiary,
                size: 24,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              name,
              textAlign: TextAlign.center,
              style: body(13, weight: 600, height: 1.2),
            ),
            const SizedBox(height: 2),
            Text(
              sub,
              textAlign: TextAlign.center,
              style: body(12, color: WColors.secondary),
            ),
          ],
        ),
      ),
    );
  }
}
