import 'package:flutter_test/flutter_test.dart';
import 'package:getero_mobile/core/utils/validators.dart';

void main() {
  group('isValidEmail', () {
    test('accepts common valid addresses', () {
      expect(isValidEmail('admin@getero.local'), isTrue);
      expect(isValidEmail('user.name+tag@example.com'), isTrue);
      expect(isValidEmail('ops@sub.domain.co'), isTrue);
    });

    test('rejects invalid addresses', () {
      expect(isValidEmail(''), isFalse);
      expect(isValidEmail('not-an-email'), isFalse);
      expect(isValidEmail('@missing-local.com'), isFalse);
      expect(isValidEmail('user@'), isFalse);
      expect(isValidEmail('user@.com'), isFalse);
    });

    test('trims whitespace before validating', () {
      expect(isValidEmail('  admin@getero.local  '), isTrue);
    });
  });

  group('passwordStrength', () {
    test('returns empty for blank input', () {
      expect(passwordStrength(''), PasswordStrength.empty);
    });

    test('classifies weak passwords', () {
      expect(passwordStrength('abc'), PasswordStrength.weak);
      expect(passwordStrength('password'), PasswordStrength.weak);
    });

    test('classifies fair passwords', () {
      expect(passwordStrength('Password1'), PasswordStrength.fair);
    });

    test('classifies strong passwords', () {
      expect(passwordStrength('Str0ng!Pass'), PasswordStrength.strong);
      expect(passwordStrength('Enterprise-2026!'), PasswordStrength.strong);
    });
  });

  group('isStrongEnoughPassword', () {
    test('requires length and character mix', () {
      expect(isStrongEnoughPassword('short1A'), isFalse);
      expect(isStrongEnoughPassword('alllowercase1'), isFalse);
      expect(isStrongEnoughPassword('ALLUPPERCASE1'), isFalse);
      expect(isStrongEnoughPassword('NoDigitsHere'), isFalse);
      expect(isStrongEnoughPassword('ValidPass1'), isTrue);
    });
  });

  group('validateEmail', () {
    test('returns null for valid email', () {
      expect(validateEmail('admin@getero.local'), isNull);
    });

    test('returns message for empty or invalid', () {
      expect(validateEmail(''), isNotNull);
      expect(validateEmail('bad'), isNotNull);
    });
  });

  group('validatePassword', () {
    test('returns null for acceptable password', () {
      expect(validatePassword('password'), isNull);
    });

    test('enforces minimum length', () {
      expect(validatePassword('abc'), isNotNull);
    });

    test('can require strong policy', () {
      expect(validatePassword('password', requireStrong: true), isNotNull);
      expect(validatePassword('ValidPass1', requireStrong: true), isNull);
    });
  });
}
