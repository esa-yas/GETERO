import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_result.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../core/network/paginated.dart';
import '../../shared/models/course.dart';

class EducationRepository extends BaseRepository {
  EducationRepository(super.dio);

  Future<ApiResult<Paginated<Course>>> courses({
    String? search,
    String? level,
    int page = 1,
  }) {
    return getPage(
      Endpoints.courses,
      Course.fromJson,
      query: {
        'page': page,
        if (search != null && search.isNotEmpty) 'search': search,
        if (level != null) 'level': level,
      },
    );
  }

  Future<ApiResult<Course>> course(String id) =>
      getOne(Endpoints.course(id), Course.fromJson);

  Future<ApiResult<Course>> enroll(String courseId) => post(
        Endpoints.enrollments,
        {'courseId': courseId},
        Course.fromJson,
      );
}

final educationRepositoryProvider = Provider<EducationRepository>((ref) {
  return EducationRepository(ref.watch(dioProvider) as Dio);
});
