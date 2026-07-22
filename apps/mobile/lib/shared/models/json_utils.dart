/// Small, dependency-free JSON coercion helpers shared by the data models.
///
/// The API returns Prisma `Decimal` values as either numbers or strings and
/// `DateTime` values as ISO-8601 strings, so parsing is intentionally lenient.

/// Coerces a dynamic JSON value into a nullable [double].
double? asDouble(dynamic value) {
  if (value == null) return null;
  if (value is num) return value.toDouble();
  if (value is String) return double.tryParse(value);
  return null;
}

/// Coerces a dynamic JSON value into an [int], defaulting to [fallback].
int asInt(dynamic value, [int fallback = 0]) {
  if (value is num) return value.toInt();
  if (value is String) return int.tryParse(value) ?? fallback;
  return fallback;
}

/// Coerces a dynamic JSON value into a [bool], defaulting to [fallback].
bool asBool(dynamic value, [bool fallback = false]) {
  if (value is bool) return value;
  if (value is String) return value.toLowerCase() == 'true';
  return fallback;
}

/// Parses an ISO-8601 string (or passes through a [DateTime]) into a nullable
/// [DateTime].
DateTime? asDate(dynamic value) {
  if (value == null) return null;
  if (value is DateTime) return value;
  if (value is String) return DateTime.tryParse(value);
  return null;
}
