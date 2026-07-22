import 'package:dio/dio.dart';

/// A lightweight functional result type used across repositories so UI layers
/// can render success, empty, and error states without try/catch noise.
sealed class ApiResult<T> {
  const ApiResult();

  bool get isSuccess => this is ApiSuccess<T>;
  bool get isFailure => this is ApiFailure<T>;

  /// Returns the value when successful, otherwise null.
  T? get valueOrNull => this is ApiSuccess<T> ? (this as ApiSuccess<T>).value : null;

  R when<R>({
    required R Function(T value) success,
    required R Function(ApiException error) failure,
  }) {
    final self = this;
    if (self is ApiSuccess<T>) return success(self.value);
    return failure((self as ApiFailure<T>).error);
  }

  /// Transform the success value while preserving failures.
  ApiResult<R> map<R>(R Function(T value) transform) {
    final self = this;
    if (self is ApiSuccess<T>) return ApiSuccess(transform(self.value));
    return ApiFailure((self as ApiFailure<T>).error);
  }
}

class ApiSuccess<T> extends ApiResult<T> {
  const ApiSuccess(this.value);
  final T value;
}

class ApiFailure<T> extends ApiResult<T> {
  const ApiFailure(this.error);
  final ApiException error;
}

/// Normalized error surfaced to the UI, decoupled from Dio internals.
class ApiException implements Exception {
  const ApiException({
    required this.message,
    this.statusCode,
    this.code,
    this.details,
  });

  final String message;
  final int? statusCode;
  final String? code;
  final Object? details;

  bool get isUnauthorized => statusCode == 401;
  bool get isForbidden => statusCode == 403;
  bool get isNotFound => statusCode == 404;
  bool get isNetwork => statusCode == null;

  /// Build a friendly exception from any thrown error, mapping Dio specifics.
  factory ApiException.from(Object error) {
    if (error is ApiException) return error;
    if (error is DioException) {
      final response = error.response;
      final data = response?.data;
      String message = error.message ?? 'Request failed';
      String? code;
      if (data is Map<String, dynamic>) {
        final err = data['error'];
        if (err is Map<String, dynamic>) {
          message = (err['message'] as String?) ?? message;
          code = err['code'] as String?;
        } else {
          message = (data['message'] as String?) ?? message;
          code = data['code'] as String?;
        }
      }
      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.receiveTimeout:
        case DioExceptionType.sendTimeout:
          message = 'The request timed out. Check your connection.';
          break;
        case DioExceptionType.connectionError:
          message = 'Unable to reach Getero servers.';
          break;
        default:
          break;
      }
      return ApiException(
        message: message,
        statusCode: response?.statusCode,
        code: code,
        details: data,
      );
    }
    return ApiException(message: error.toString());
  }

  @override
  String toString() => 'ApiException($statusCode, $code): $message';
}
