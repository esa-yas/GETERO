import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/api_result.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../core/network/paginated.dart';
import '../../shared/models/customer.dart';
import '../../shared/models/deal.dart';
import '../../shared/models/lead.dart';

class CrmRepository extends BaseRepository {
  CrmRepository(super.dio);

  Future<ApiResult<Paginated<Customer>>> customers({
    String? search,
    String? status,
    int page = 1,
  }) {
    return getPage(
      Endpoints.customers,
      Customer.fromJson,
      query: {
        'page': page,
        if (search != null && search.isNotEmpty) 'search': search,
        if (status != null) 'status': status,
      },
    );
  }

  Future<ApiResult<Customer>> customer(String id) =>
      getOne(Endpoints.customer(id), Customer.fromJson);

  Future<ApiResult<Customer>> createCustomer(Map<String, dynamic> body) =>
      post(Endpoints.customers, body, Customer.fromJson);

  Future<ApiResult<Customer>> updateCustomer(String id, Map<String, dynamic> body) =>
      patch(Endpoints.customer(id), body, Customer.fromJson);

  Future<ApiResult<void>> deleteCustomer(String id) => delete(Endpoints.customer(id));

  Future<ApiResult<Paginated<Lead>>> leads({String? status, int page = 1}) {
    return getPage(
      Endpoints.leads,
      Lead.fromJson,
      query: {'page': page, if (status != null) 'status': status},
    );
  }

  Future<ApiResult<Lead>> createLead(Map<String, dynamic> body) =>
      post(Endpoints.leads, body, Lead.fromJson);

  Future<ApiResult<Paginated<Deal>>> deals({int page = 1}) =>
      getPage(Endpoints.deals, Deal.fromJson, query: {'page': page});
}

final crmRepositoryProvider = Provider<CrmRepository>((ref) {
  return CrmRepository(ref.watch(dioProvider) as Dio);
});
