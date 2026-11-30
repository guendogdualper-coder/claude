/// Badges the user can unlock. Names and hints are translated in the UI
/// (see ui/texts.dart).
library;

const List<String> badgeIds = [
  'first_glass',
  'glass_full',
  'early_bird',
  'streak_3',
  'streak_7',
  'streak_30',
];

/// Which badges the current situation earns. The caller filters out the ones
/// already unlocked.
Set<String> earnedBadges({
  required bool hasDrunk,
  required DateTime drinkTime,
  required int goalDayCount,
  required int streak,
}) {
  return {
    if (hasDrunk) 'first_glass',
    if (hasDrunk && drinkTime.hour < 9) 'early_bird',
    if (goalDayCount >= 1) 'glass_full',
    if (streak >= 3) 'streak_3',
    if (streak >= 7) 'streak_7',
    if (streak >= 30) 'streak_30',
  };
}

/// How many daily notes there are; one unlocks per day the goal is reached.
const int noteCount = 10;
