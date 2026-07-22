import 'package:intl/intl.dart';

/// Currency and monetary formatting helpers for billing and CRM screens.
class MoneyUtils {
  const MoneyUtils._();

  static final NumberFormat _usdWhole =
      NumberFormat.currency(locale: 'en_US', symbol: '\$', decimalDigits: 0);
  static final NumberFormat _usdCents =
      NumberFormat.currency(locale: 'en_US', symbol: '\$', decimalDigits: 2);
  static final NumberFormat _compact =
      NumberFormat.compactCurrency(locale: 'en_US', symbol: '\$');

  static const currencySymbols = {
    'USD': '\$',
    'EUR': '€',
    'GBP': '£',
  };

  /// Format a dollar amount with optional currency code.
  static String format(num amount, {String currency = 'USD', bool cents = false}) {
    if (currency == 'USD') {
      return cents ? _usdCents.format(amount) : _usdWhole.format(amount);
    }
    final symbol = currencySymbols[currency] ?? currency;
    final formatter = NumberFormat.currency(
      locale: 'en_US',
      symbol: symbol,
      decimalDigits: cents ? 2 : 0,
    );
    return formatter.format(amount);
  }

  /// Format integer cents from API responses.
  static String formatCents(int cents, {String currency = 'USD'}) {
    return format(cents / 100, currency: currency, cents: true);
  }

  /// Compact notation ($1.2M, $62k).
  static String formatCompact(num amount) {
    if (amount.abs() >= 1_000_000) {
      return '\$${(amount / 1_000_000).toStringAsFixed(1)}M';
    }
    if (amount.abs() >= 1_000) {
      return '\$${(amount / 1_000).toStringAsFixed(1)}k';
    }
    return format(amount);
  }

  /// Parse "$1,234.56" or "1234.56" to double; null on failure.
  static double? tryParse(String? input) {
    if (input == null) return null;
    final cleaned = input.replaceAll(RegExp(r'[^\d.-]'), '');
    return double.tryParse(cleaned);
  }

  /// Parse cents string like "124000" to dollars.
  static double centsToAmount(int cents) => cents / 100;

  /// Sum a list of cent amounts.
  static int sumCents(Iterable<int> values) => values.fold(0, (a, b) => a + b);

  /// Format delta with sign (+$500, -$200).
  static String formatDelta(num delta, {String currency = 'USD'}) {
    final sign = delta >= 0 ? '+' : '';
    return '$sign${format(delta, currency: currency)}';
  }

  /// Format percentage of total.
  static String formatShare(num part, num total) {
    if (total == 0) return '0%';
    return '${((part / total) * 100).toStringAsFixed(1)}%';
  }

  /// MRR-style monthly from annual contract value.
  static double annualToMrr(num annual) => annual / 12;

  /// Annual from MRR.
  static double mrrToAnnual(num mrr) => mrr * 12;
}
