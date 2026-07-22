import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_result.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../core/network/paginated.dart';
import '../../shared/models/ai_message.dart';

class AiRepository extends BaseRepository {
  AiRepository(super.dio);

  Future<ApiResult<Paginated<AiConversation>>> conversations({
    String? search,
    int page = 1,
  }) {
    return getPage(
      Endpoints.aiConversations,
      AiConversation.fromJson,
      query: {
        'page': page,
        if (search != null && search.isNotEmpty) 'search': search,
      },
    );
  }

  Future<ApiResult<AiConversation>> conversation(String id) =>
      getOne(Endpoints.aiConversation(id), AiConversation.fromJson);

  Future<ApiResult<AiConversation>> createConversation({
    String? title,
    String? initialMessage,
  }) {
    return post(
      Endpoints.aiConversations,
      {
        if (title != null) 'title': title,
        if (initialMessage != null) 'message': initialMessage,
      },
      AiConversation.fromJson,
    );
  }

  Future<ApiResult<List<AiMessage>>> messages(String conversationId) {
    return getList(
      Endpoints.aiMessages(conversationId),
      AiMessage.fromJson,
      envelopeKey: 'data',
    );
  }

  Future<ApiResult<AiMessage>> sendMessage(
    String conversationId,
    String content,
  ) {
    return post(
      Endpoints.aiMessages(conversationId),
      {'content': content, 'role': 'user'},
      AiMessage.fromJson,
    );
  }

  Future<ApiResult<void>> deleteConversation(String id) =>
      delete(Endpoints.aiConversation(id));
}

final aiRepositoryProvider = Provider<AiRepository>((ref) {
  return AiRepository(ref.watch(dioProvider) as Dio);
});
