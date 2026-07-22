import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../network/api_client.dart';
import '../network/endpoints.dart';

class AuthState extends ChangeNotifier {
  AuthState(this._storage);

  final FlutterSecureStorage _storage;
  bool isAuthenticated = false;
  String? userEmail;
  String? organizationId;

  Future<void> bootstrap() async {
    final token = await _storage.read(key: 'access_token');
    isAuthenticated = token != null && token.isNotEmpty;
    userEmail = await _storage.read(key: 'user_email');
    organizationId = await _storage.read(key: 'organization_id');
    notifyListeners();
  }

  Future<void> setSession({
    required String accessToken,
    required String refreshToken,
    required String email,
    required String organizationId,
  }) async {
    await _storage.write(key: 'access_token', value: accessToken);
    await _storage.write(key: 'refresh_token', value: refreshToken);
    await _storage.write(key: 'user_email', value: email);
    await _storage.write(key: 'organization_id', value: organizationId);
    isAuthenticated = true;
    userEmail = email;
    this.organizationId = organizationId;
    notifyListeners();
  }

  Future<void> logout() async {
    await _storage.deleteAll();
    isAuthenticated = false;
    userEmail = null;
    organizationId = null;
    notifyListeners();
  }
}

final authStateProvider = ChangeNotifierProvider<AuthState>((ref) {
  final storage = ref.watch(secureStorageProvider);
  final state = AuthState(storage);
  state.bootstrap();
  return state;
});

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository(ref.watch(dioProvider), ref.watch(authStateProvider));
});

class AuthRepository {
  AuthRepository(this._dio, this._auth);

  final dynamic _dio;
  final AuthState _auth;

  Future<void> login(String email, String password) async {
    final response = await _dio.post(Endpoints.login, data: {
      'email': email,
      'password': password,
    });
    final data = response.data as Map<String, dynamic>;
    final orgs = (data['organizations'] as List?) ?? [];
    final orgId = orgs.isNotEmpty ? orgs.first['id'] as String : '';
    await _auth.setSession(
      accessToken: data['accessToken'] as String,
      refreshToken: data['refreshToken'] as String,
      email: email,
      organizationId: orgId,
    );
  }
}
