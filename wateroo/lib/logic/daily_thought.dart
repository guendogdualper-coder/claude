/// Which "thought of the day" belongs to a date.
///
/// Every calendar day gets one thought; with 365 thoughts none repeats within
/// a year. Neighbouring days are spread across the list (a fixed stride that
/// shares no factor with the count), so themes don't come in a row.
library;

/// Day 0 of the rotation.
final _start = DateTime.utc(2026, 1, 1);

/// Index into a list of [count] thoughts for the local calendar day of [day].
int thoughtIndexFor(DateTime day, int count) {
  if (count <= 0) return 0;
  final n = DateTime.utc(
    day.year,
    day.month,
    day.day,
  ).difference(_start).inDays;
  var stride = 151 % count;
  while (stride == 0 || _gcd(stride, count) != 1) {
    stride++;
    if (stride >= count) stride = 1;
  }
  return ((n % count) * stride) % count;
}

int _gcd(int a, int b) => b == 0 ? a : _gcd(b, a % b);
