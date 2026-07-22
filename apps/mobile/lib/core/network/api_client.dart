import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../config/app_config.dart';
import 'endpoints.dart';

final secureStorageProvider = Provider<FlutterSecureStorage>((ref) {
  return const FlutterSecureStorage();
});

/// Shared Dio instance with auth headers, optional debug logging, and token refresh.
final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(
    BaseOptions(
      baseUrl: AppConfig.apiBaseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 30),
      headers: const {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ),
  );

  if (kDebugMode) {
    dio.interceptors.add(
      LogInterceptor(
        requestBody: true,
        responseBody: false,
        logPrint: (obj) => debugPrint('[Getero API] $obj'),
      ),
    );
  }

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        final storage = ref.read(secureStorageProvider);
        final token = await storage.read(key: 'access_token');
        final orgId = await storage.read(key: 'organization_id');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        if (orgId != null) {
          options.headers['x-organization-id'] = orgId;
        }
        handler.next(options);
      },
      onError: (error, handler) async {
        final response = error.response;
        if (response?.statusCode != 401) {
          handler.next(error);
          return;
        }

        final storage = ref.read(secureStorageProvider);
        final refreshToken = await storage.read(key: 'refresh_token');
        if (refreshToken == null || refreshToken.isEmpty) {
          handler.next(error);
          return;
        }

        try {
          final refreshDio = Dio(
            BaseOptions(
              baseUrl: AppConfig.apiBaseUrl,
              headers: const {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
              },
            ),
          );
          final refreshResponse = await refreshDio.post(
            Endpoints.refresh,
            data: {'refreshToken': refreshToken},
          );
          final data = refreshResponse.data as Map<String, dynamic>;
          final newAccess = data['accessToken'] as String?;
          final newRefresh = data['refreshToken'] as String? ?? refreshToken;
          if (newAccess == null) {
            handler.next(error);
            return;
          }
          await storage.write(key: 'access_token', value: newAccess);
          await storage.write(key: 'refresh_token', value: newRefresh);

          final request = error.requestOptions;
          request.headers['Authorization'] = 'Bearer $newAccess';
          final retryResponse = await dio.fetch(request);
          handler.resolve(retryResponse);
        } catch (_) {
          handler.next(error);
        }
      },
    ),
  );

  return dio;
});
