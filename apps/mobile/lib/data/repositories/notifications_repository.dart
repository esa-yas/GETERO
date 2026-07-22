import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_result.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../core/network/paginated.dart';
import '../../shared/models/notification.dart';

class NotificationsRepository extends BaseRepository {
  NotificationsRepository(super.dio);

  Future<ApiResult<Paginated<AppNotification>>> list({
    bool? unreadOnly,
    int page = 1,
  }) {
    return getPage(
      Endpoints.notifications,
      AppNotification.fromJson,
      query: {
        'page': page,
        if (unreadOnly == true) 'unread': true,
      },
    );
  }

  Future<ApiResult<AppNotification>> markRead(String id) {
    return patch(
      Endpoints.notificationRead(id),
      const {},
      AppNotification.fromJson,
    );
  }

  Future<ApiResult<void>> markAllRead() async {
    try {
      await dio.post(Endpoints.notificationsReadAll, data: const {});
      return const ApiSuccess(null);
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }

  Future<ApiResult<int>> unreadCount() async {
    try {
      final response = await dio.get(
        Endpoints.notifications,
        queryParameters: const {'unread': true, 'page': 1, 'limit': 1},
      );
      final data = response.data as Map<String, dynamic>;
      final meta = data['meta'] as Map<String, dynamic>?;
      final total = meta?['total'] ?? data['total'] ?? 0;
      return ApiSuccess((total as num).toInt());
    } catch (error) {
      return ApiFailure(ApiException.from(error));
    }
  }
}

final notificationsRepositoryProvider = Provider<NotificationsRepository>((ref) {
  return NotificationsRepository(ref.watch(dioProvider) as Dio);
});
