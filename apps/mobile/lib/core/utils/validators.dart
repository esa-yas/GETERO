/// Pure validation helpers for auth forms — no Flutter dependencies.
library;

/// Discrete password strength levels returned by [passwordStrength].
enum PasswordStrength {
  empty,
  weak,
  fair,
  strong,
}

/// RFC 5322–inspired email pattern (practical subset for client-side checks).
final RegExp _emailPattern = RegExp(
  r"^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}"
  r'[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$',
);

/// Returns true when [email] is non-empty and matches a valid email shape.
bool isValidEmail(String email) {
  final trimmed = email.trim();
  if (trimmed.isEmpty || trimmed.length > 254) return false;
  return _emailPattern.hasMatch(trimmed);
}

/// Evaluates password complexity without enforcing policy server-side.
PasswordStrength passwordStrength(String password) {
  if (password.isEmpty) return PasswordStrength.empty;
  var score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (RegExp(r'[a-z]').hasMatch(password) && RegExp(r'[A-Z]').hasMatch(password)) {
    score++;
  }
  if (RegExp(r'\d').hasMatch(password)) score++;
  if (RegExp(r'[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\;/`~]').hasMatch(password)) {
    score++;
  }
  if (score <= 2) return PasswordStrength.weak;
  if (score <= 4) return PasswordStrength.fair;
  return PasswordStrength.strong;
}

/// Minimum bar for sign-up / password change: 8+ chars with mixed case and digit.
bool isStrongEnoughPassword(String password) {
  if (password.length < 8) return false;
  if (!RegExp(r'[a-z]').hasMatch(password)) return false;
  if (!RegExp(r'[A-Z]').hasMatch(password)) return false;
  if (!RegExp(r'\d').hasMatch(password)) return false;
  return true;
}

/// Human-readable validation message, or null when valid.
String? validateEmail(String email) {
  final trimmed = email.trim();
  if (trimmed.isEmpty) return 'Email is required';
  if (!isValidEmail(trimmed)) return 'Enter a valid email address';
  return null;
}

/// Human-readable validation message, or null when valid.
String? validatePassword(String password, {bool requireStrong = false}) {
  if (password.isEmpty) return 'Password is required';
  if (password.length < 8) return 'Use at least 8 characters';
  if (requireStrong && !isStrongEnoughPassword(password)) {
    return 'Include upper and lower case letters and a number';
  }
  return null;
}
