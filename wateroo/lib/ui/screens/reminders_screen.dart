import 'package:material_ui/material_ui.dart';

import '../../logic/reminders.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';

class RemindersScreen extends StatelessWidget {
  const RemindersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppScope.stateOf(context);
    final l = context.l;
    final s = state.reminders;
    void update(ReminderSettings n) => state.setReminders(n);

    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
        children: [
          PageTitle(title: l.remindersTitle),
          const SizedBox(height: 16),
          Group(
            children: [
              SwitchListTile.adaptive(
                title: Text(l.remindMeToDrink, style: body(17)),
                value: s.enabled,
                activeTrackColor: WColors.switchOn,
                onChanged: (on) async {
                  if (!on) return update(s.copyWith(enabled: false));
                  final messenger = ScaffoldMessenger.of(context);
                  final blocked = l.notificationsBlocked;
                  final allowed = await AppScope.permissionOf(context)();
                  if (allowed) {
                    update(s.copyWith(enabled: true));
                  } else {
                    messenger.showSnackBar(SnackBar(content: Text(blocked)));
                  }
                },
              ),
            ],
          ),
          GroupFooter(
            s.enabled ? l.remindersPerDay(s.perDay) : l.remindersAreOff,
          ),
          GroupHeader(l.howOften),
          Group(
            children: [
              _ChoiceRow(
                label: l.everyHour,
                selected: s.mode == ReminderMode.hourly,
                onTap: () => update(s.copyWith(mode: ReminderMode.hourly)),
              ),
              _ChoiceRow(
                label: l.customInterval,
                selected: s.mode == ReminderMode.custom,
                onTap: () => update(s.copyWith(mode: ReminderMode.custom)),
              ),
              if (s.mode == ReminderMode.custom)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l.everyMinutesLabel,
                        style: body(13, color: WColors.secondary),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          for (final m in ReminderSettings.intervalChoices)
                            ChoiceChip(
                              label: Text(l.minutesShort(m)),
                              labelStyle: body(
                                15,
                                weight: 500,
                                color: s.intervalMinutes == m
                                    ? Colors.white
                                    : WColors.label,
                              ),
                              selected: s.intervalMinutes == m,
                              showCheckmark: false,
                              selectedColor: WColors.accent,
                              backgroundColor: WColors.fill,
                              side: BorderSide.none,
                              shape: const StadiumBorder(),
                              onSelected: (_) =>
                                  update(s.copyWith(intervalMinutes: m)),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
            ],
          ),
          GroupHeader(l.activeHours),
          Group(
            children: [
              _HourRow(
                label: l.fromLabel,
                hour: s.fromHour,
                minusTooltip: l.startEarlier,
                plusTooltip: l.startLater,
                onMinus: s.fromHour > 0
                    ? () => update(s.copyWith(fromHour: s.fromHour - 1))
                    : null,
                onPlus: s.fromHour < s.toHour - 1
                    ? () => update(s.copyWith(fromHour: s.fromHour + 1))
                    : null,
              ),
              _HourRow(
                label: l.untilLabel,
                hour: s.toHour,
                minusTooltip: l.endEarlier,
                plusTooltip: l.endLater,
                onMinus: s.toHour > s.fromHour + 1
                    ? () => update(s.copyWith(toHour: s.toHour - 1))
                    : null,
                onPlus: s.toHour < 23
                    ? () => update(s.copyWith(toHour: s.toHour + 1))
                    : null,
              ),
            ],
          ),
          const SizedBox(height: 24),
          Group(
            children: [
              SwitchListTile.adaptive(
                title: Text(l.pauseWhenFull, style: body(17)),
                value: s.pauseWhenFull,
                activeTrackColor: WColors.switchOn,
                onChanged: (v) => update(s.copyWith(pauseWhenFull: v)),
              ),
            ],
          ),
          GroupFooter(l.pauseWhenFullSub),
          const SizedBox(height: 24),
          Group(
            children: [
              SwitchListTile.adaptive(
                title: Text(l.thoughtSetting, style: body(17)),
                value: state.dailyThought,
                activeTrackColor: WColors.switchOn,
                onChanged: (on) async {
                  if (!on) return state.setDailyThought(false);
                  final messenger = ScaffoldMessenger.of(context);
                  final blocked = l.notificationsBlocked;
                  final allowed = await AppScope.permissionOf(context)();
                  await state.setDailyThought(true);
                  if (!allowed) {
                    messenger.showSnackBar(SnackBar(content: Text(blocked)));
                  }
                },
              ),
            ],
          ),
          GroupFooter(l.thoughtSettingSub(context.hour(s.fromHour))),
        ],
      ),
    );
  }
}

/// A list row with a checkmark when selected (iOS-style single choice).
class _ChoiceRow extends StatelessWidget {
  const _ChoiceRow({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      selected: selected,
      child: ListTile(
        title: Text(label, style: body(17)),
        trailing: selected
            ? const Icon(Icons.check_rounded, color: WColors.accent)
            : null,
        onTap: onTap,
      ),
    );
  }
}

class _HourRow extends StatelessWidget {
  const _HourRow({
    required this.label,
    required this.hour,
    required this.minusTooltip,
    required this.plusTooltip,
    required this.onMinus,
    required this.onPlus,
  });

  final String label;
  final int hour;
  final String minusTooltip;
  final String plusTooltip;
  final VoidCallback? onMinus;
  final VoidCallback? onPlus;

  @override
  Widget build(BuildContext context) {
    Widget btn(IconData icon, String tip, VoidCallback? onTap) => IconButton(
      tooltip: tip,
      onPressed: onTap,
      style: IconButton.styleFrom(
        backgroundColor: WColors.fill,
        foregroundColor: WColors.label,
        disabledBackgroundColor: WColors.ground,
        minimumSize: const Size(40, 40),
      ),
      icon: Icon(icon, size: 20),
    );
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Row(
        children: [
          Expanded(child: Text(label, style: body(17))),
          btn(Icons.remove_rounded, minusTooltip, onMinus),
          SizedBox(
            width: 92,
            child: Text(
              context.hour(hour),
              textAlign: TextAlign.center,
              style: body(17, weight: 500),
            ),
          ),
          btn(Icons.add_rounded, plusTooltip, onPlus),
        ],
      ),
    );
  }
}
