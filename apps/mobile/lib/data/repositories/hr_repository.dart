import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_result.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../core/network/paginated.dart';
import '../../shared/models/employee.dart';
import '../../shared/models/leave_request.dart';

class HrRepository extends BaseRepository {
  HrRepository(super.dio);

  Future<ApiResult<Paginated<Employee>>> employees({
    String? search,
    String? status,
    int page = 1,
  }) {
    return getPage(
      Endpoints.employees,
      Employee.fromJson,
      query: {
        'page': page,
        if (search != null && search.isNotEmpty) 'search': search,
        if (status != null) 'status': status,
      },
    );
  }

  Future<ApiResult<Employee>> employee(String id) =>
      getOne(Endpoints.employee(id), Employee.fromJson);

  Future<ApiResult<Paginated<LeaveRequest>>> leaveRequests({String? status, int page = 1}) {
    return getPage(
      Endpoints.leaveRequests,
      LeaveRequest.fromJson,
      query: {'page': page, if (status != null) 'status': status},
    );
  }

  Future<ApiResult<LeaveRequest>> requestLeave(Map<String, dynamic> body) =>
      post(Endpoints.leaveRequests, body, LeaveRequest.fromJson);

  Future<ApiResult<LeaveRequest>> decideLeave(String id, {required bool approve}) => patch(
        Endpoints.leaveRequest(id),
        {'status': approve ? 'APPROVED' : 'REJECTED'},
        LeaveRequest.fromJson,
      );
}

final hrRepositoryProvider = Provider<HrRepository>((ref) {
  return HrRepository(ref.watch(dioProvider) as Dio);
});
