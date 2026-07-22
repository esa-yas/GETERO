import 'package:intl/intl.dart';

/// Date parsing, formatting, and range helpers aligned with the web client.
class DateUtils {
  const DateUtils._();

  static final DateFormat _short = DateFormat.yMMMd('en_US');
  static final DateFormat _long = DateFormat.yMMMMd('en_US');
  static final DateFormat _monthYear = DateFormat.yMMM('en_US');
  static final DateFormat _iso = DateFormat('yyyy-MM-dd');
  static final DateFormat _time = DateFormat.jm('en_US');
  static final DateFormat _dateTime = DateFormat.yMMMd('en_US').add_jm();

  /// Format as "Jul 22, 2026" or em dash when null.
  static String formatShort(DateTime? value) {
    if (value == null) return '—';
    return _short.format(value.toLocal());
  }

  /// Format as "July 22, 2026".
  static String formatLong(DateTime? value) {
    if (value == null) return '—';
    return _long.format(value.toLocal());
  }

  /// Format as "Jul 2026".
  static String formatMonthYear(DateTime? value) {
    if (value == null) return '—';
    return _monthYear.format(value.toLocal());
  }

  /// ISO date string yyyy-MM-dd.
  static String formatIso(DateTime? value) {
    if (value == null) return '';
    return _iso.format(value.toLocal());
  }

  static String formatTime(DateTime? value) {
    if (value == null) return '—';
    return _time.format(value.toLocal());
  }

  static String formatDateTime(DateTime? value) {
    if (value == null) return '—';
    return _dateTime.format(value.toLocal());
  }

  /// Human-readable relative time ("3h ago", "just now").
  static String formatRelative(DateTime? value) {
    if (value == null) return '—';
    final now = DateTime.now();
    final diff = now.difference(value.toLocal());
    if (diff.inSeconds < 60) return 'just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    if (diff.inDays < 7) return '${diff.inDays}d ago';
    if (diff.inDays < 30) return '${(diff.inDays / 7).floor()}w ago';
    return formatShort(value);
  }

  /// Calendar days between two dates (end − start).
  static int daysBetween(DateTime start, DateTime end) {
    final s = DateTime(start.year, start.month, start.day);
    final e = DateTime(end.year, end.month, end.day);
    return e.difference(s).inDays;
  }

  /// Whether [date] falls on today in local time.
  static bool isToday(DateTime date) {
    final now = DateTime.now();
    final local = date.toLocal();
    return local.year == now.year && local.month == now.month && local.day == now.day;
  }

  /// Start of day in local timezone.
  static DateTime startOfDay(DateTime date) {
    final local = date.toLocal();
    return DateTime(local.year, local.month, local.day);
  }

  /// End of day in local timezone.
  static DateTime endOfDay(DateTime date) {
    final start = startOfDay(date);
    return start.add(const Duration(days: 1)).subtract(const Duration(milliseconds: 1));
  }

  /// Parse ISO-ish strings; returns null on failure.
  static DateTime? tryParse(String? input) {
    if (input == null || input.trim().isEmpty) return null;
    return DateTime.tryParse(input);
  }

  /// Format a date range compactly.
  static String formatRange(DateTime? start, DateTime? end) {
    if (start == null && end == null) return '—';
    if (start != null && end != null) {
      if (start.year == end.year && start.month == end.month) {
        return '${DateFormat.MMMd('en_US').format(start.toLocal())} – ${end.day}, ${end.year}';
      }
      return '${formatShort(start)} – ${formatShort(end)}';
    }
    return formatShort(start ?? end);
  }

  /// Week label like "Week of Jul 7".
  static String weekLabel(DateTime date) {
    final start = startOfDay(date).subtract(Duration(days: date.weekday - 1));
    return 'Week of ${DateFormat.MMMd('en_US').format(start)}';
  }
}
