/// Calendar-day helpers. Days are stored as `yyyy-MM-dd` keys in local time.
library;

String dayKey(DateTime t) {
  final m = t.month.toString().padLeft(2, '0');
  final d = t.day.toString().padLeft(2, '0');
  return '${t.year}-$m-$d';
}

DateTime parseDayKey(String key) {
  final parts = key.split('-');
  return DateTime(
    int.parse(parts[0]),
    int.parse(parts[1]),
    int.parse(parts[2]),
  );
}

/// The key of the day before [key]. Uses calendar arithmetic, so it is safe
/// across daylight-saving changes.
String previousDayKey(String key) {
  final d = parseDayKey(key);
  return dayKey(DateTime(d.year, d.month, d.day - 1));
}
