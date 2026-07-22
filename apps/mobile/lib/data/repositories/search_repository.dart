import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_result.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../shared/models/search_hit.dart';

class SearchRepository extends BaseRepository {
  SearchRepository(super.dio);

  Future<ApiResult<SearchResults>> search(
    String query, {
    int limit = 24,
    List<String>? types,
  }) async {
    if (query.trim().isEmpty) {
      return ApiSuccess(SearchResults.empty(query));
    }
    return getOne(
      Endpoints.search,
      SearchResults.fromJson,
      query: {
        'q': query.trim(),
        'limit': limit,
        if (types != null && types.isNotEmpty) 'types': types.join(','),
      },
    );
  }

  Future<ApiResult<List<SearchHit>>> quickSearch(String query, {int limit = 8}) async {
    final result = await search(query, limit: limit);
    return result.map((r) => r.flatHits);
  }
}

final searchRepositoryProvider = Provider<SearchRepository>((ref) {
  return SearchRepository(ref.watch(dioProvider) as Dio);
});
