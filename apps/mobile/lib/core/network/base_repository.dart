import 'package:dio/dio.dart';
import 'api_result.dart';
import 'paginated.dart';

/// Base class providing typed, exception-safe HTTP helpers to repositories.
///
/// Every method returns an [ApiResult] so callers never need try/catch and can
/// exhaustively handle success and failure via [ApiResult.when].
abstract class BaseRepository {
  BaseRepository(this.dio);

  final Dio dio;

  Future<ApiResult<Paginated<T>>> getPage<T>(
    String path,
    T Function(Map<String, dynamic>) fromJson, {
    Map<String, dynamic>? query,
  }) async {
    try {
      final response = await dio.get(path, queryParameters: query);
      final data = response.data as Map<String, dynamic>;
      return ApiSuccess(Paginated.fromJson(data, fromJson));
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }

  Future<ApiResult<List<T>>> getList<T>(
    String path,
    T Function(Map<String, dynamic>) fromJson, {
    Map<String, dynamic>? query,
    String? envelopeKey,
  }) async {
    try {
      final response = await dio.get(path, queryParameters: query);
      final body = response.data;
      final List<dynamic> raw;
      if (body is List) {
        raw = body;
      } else if (body is Map<String, dynamic>) {
        raw = (body[envelopeKey ?? 'data'] as List?) ?? const [];
      } else {
        raw = const [];
      }
      final items = raw
          .whereType<Map<String, dynamic>>()
          .map(fromJson)
          .toList(growable: false);
      return ApiSuccess(items);
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }

  Future<ApiResult<T>> getOne<T>(
    String path,
    T Function(Map<String, dynamic>) fromJson, {
    Map<String, dynamic>? query,
  }) async {
    try {
      final response = await dio.get(path, queryParameters: query);
      return ApiSuccess(fromJson(response.data as Map<String, dynamic>));
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }

  Future<ApiResult<T>> post<T>(
    String path,
    Map<String, dynamic> body,
    T Function(Map<String, dynamic>) fromJson,
  ) async {
    try {
      final response = await dio.post(path, data: body);
      return ApiSuccess(fromJson(response.data as Map<String, dynamic>));
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }

  Future<ApiResult<T>> patch<T>(
    String path,
    Map<String, dynamic> body,
    T Function(Map<String, dynamic>) fromJson,
  ) async {
    try {
      final response = await dio.patch(path, data: body);
      return ApiSuccess(fromJson(response.data as Map<String, dynamic>));
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }

  Future<ApiResult<void>> delete(String path) async {
    try {
      await dio.delete(path);
      return const ApiSuccess(null);
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }
}
