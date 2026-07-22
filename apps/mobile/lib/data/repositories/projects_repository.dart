import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_result.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../core/network/paginated.dart';
import '../../shared/models/project.dart';
import '../../shared/models/task.dart';

class ProjectsRepository extends BaseRepository {
  ProjectsRepository(super.dio);

  Future<ApiResult<Paginated<Project>>> projects({String? status, int page = 1}) {
    return getPage(
      Endpoints.projects,
      Project.fromJson,
      query: {'page': page, if (status != null) 'status': status},
    );
  }

  Future<ApiResult<Project>> project(String id) =>
      getOne(Endpoints.project(id), Project.fromJson);

  Future<ApiResult<Project>> createProject(Map<String, dynamic> body) =>
      post(Endpoints.projects, body, Project.fromJson);

  Future<ApiResult<Paginated<Task>>> tasks(String projectId, {String? status, int page = 1}) {
    return getPage(
      Endpoints.projectTasks(projectId),
      Task.fromJson,
      query: {'page': page, if (status != null) 'status': status},
    );
  }

  Future<ApiResult<Task>> createTask(String projectId, Map<String, dynamic> body) =>
      post(Endpoints.projectTasks(projectId), body, Task.fromJson);
}

final projectsRepositoryProvider = Provider<ProjectsRepository>((ref) {
  return ProjectsRepository(ref.watch(dioProvider) as Dio);
});
