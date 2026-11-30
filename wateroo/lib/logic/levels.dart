/// XP and levels: every drink moves you forward, a full glass gives a bonus.
/// Level titles are translated in the UI (see ui/texts.dart).
library;

/// XP for logging a drink: 1 XP per 25 ml (250 ml = 10 XP).
int xpForDrink(int ml) => (ml / 25).round();

/// Bonus XP the first time the daily goal is reached on a day.
const int goalBonusXp = 50;

/// Number of distinct level titles; higher levels keep the last title.
const int levelTitleCount = 9;

/// XP needed to go from [level] to the next one.
int xpToAdvance(int level) => 100 * level + 100;

class LevelInfo {
  const LevelInfo({
    required this.level,
    required this.xpIntoLevel,
    required this.xpForNext,
  });

  final int level;
  final int xpIntoLevel;
  final int xpForNext;

  int get xpRemaining => xpForNext - xpIntoLevel;
  double get progress => xpForNext == 0 ? 0 : xpIntoLevel / xpForNext;
}

LevelInfo levelFor(int totalXp) {
  var level = 1;
  var remaining = totalXp < 0 ? 0 : totalXp;
  while (remaining >= xpToAdvance(level)) {
    remaining -= xpToAdvance(level);
    level++;
  }
  return LevelInfo(
    level: level,
    xpIntoLevel: remaining,
    xpForNext: xpToAdvance(level),
  );
}
