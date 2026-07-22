import 'package:intl/intl.dart';

/// Shared formatting helpers for currency, dates, and numbers so every screen
/// renders values consistently with the web client.
class Formatters {
  const Formatters._();

  static final NumberFormat _currency =
      NumberFormat.currency(locale: 'en_US', symbol: '\$', decimalDigits: 0);
  static final NumberFormat _currencyCents =
      NumberFormat.currency(locale: 'en_US', symbol: '\$', decimalDigits: 2);
  static final NumberFormat _compact = NumberFormat.compact(locale: 'en_US');
  static final NumberFormat _decimal = NumberFormat.decimalPattern('en_US');
  static final NumberFormat _percent = NumberFormat.percentPattern('en_US');

  static String currency(num value) => _currency.format(value);

  /// Format an amount stored in integer cents (as the billing API returns).
  static String currencyFromCents(int cents) => _currencyCents.format(cents / 100);

  static String compact(num value) => _compact.format(value);

  static String number(num value) => _decimal.format(value);

  static String percent(double ratio) => _percent.format(ratio);

  static String percentFromWhole(num whole) => '${whole.toStringAsFixed(1)}%';

  static String date(DateTime? value) {
    if (value == null) return '—';
    return DateFormat.yMMMd('en_US').format(value.toLocal());
  }

  static String dateTime(DateTime? value) {
    if (value == null) return '—';
    return DateFormat.yMMMd('en_US').add_jm().format(value.toLocal());
  }

  static String time(DateTime? value) {
    if (value == null) return '—';
    return DateFormat.jm('en_US').format(value.toLocal());
  }

  static String relative(DateTime? value) {
    if (value == null) return '—';
    final now = DateTime.now();
    final diff = now.difference(value);
    if (diff.inSeconds < 60) return 'just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    if (diff.inDays < 7) return '${diff.inDays}d ago';
    return date(value);
  }

  static String initials(String name) {
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
    if (parts.isEmpty) return '?';
    if (parts.length == 1) return parts.first.substring(0, 1).toUpperCase();
    return (parts.first.substring(0, 1) + parts.last.substring(0, 1)).toUpperCase();
  }

  static String titleCase(String value) {
    return value
        .replaceAll('_', ' ')
        .split(' ')
        .where((w) => w.isNotEmpty)
        .map((w) => w[0].toUpperCase() + w.substring(1).toLowerCase())
        .join(' ');
  }
}
