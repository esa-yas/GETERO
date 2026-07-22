import 'json_utils.dart';

/// A single headline metric rendered on the dashboard and analytics screens.
class KpiMetric {
  const KpiMetric({
    required this.label,
    required this.value,
    this.delta,
    this.trend = 'flat',
  });

  final String label;
  final String value;
  final String? delta;

  /// One of `up`, `down`, `flat`.
  final String trend;

  bool get isUp => trend == 'up';
  bool get isDown => trend == 'down';

  factory KpiMetric.fromJson(Map<String, dynamic> json) => KpiMetric(
        label: json['label'] as String? ?? '',
        value: json['value']?.toString() ?? '—',
        delta: json['delta'] as String?,
        trend: json['trend'] as String? ?? 'flat',
      );

  Map<String, dynamic> toJson() => {
        'label': label,
        'value': value,
        'delta': delta,
        'trend': trend,
      };
}

/// A named point in a time series (revenue, headcount, etc.).
class SeriesPoint {
  const SeriesPoint({required this.label, required this.value});

  final String label;
  final double value;

  factory SeriesPoint.fromJson(Map<String, dynamic> json) => SeriesPoint(
        label: json['label'] as String? ?? json['month'] as String? ?? '',
        value: asDouble(json['value']) ?? 0,
      );
}
