import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_client.dart';
import '../../core/network/base_repository.dart';
import '../../core/network/endpoints.dart';
import '../../core/network/paginated.dart';
import '../../shared/models/invoice.dart';

class BillingRepository extends BaseRepository {
  BillingRepository(super.dio);

  Future<ApiResult<BillingSummary>> summary() =>
      getOne(Endpoints.billingSummary, BillingSummary.fromJson);

  Future<ApiResult<Paginated<Invoice>>> invoices({
    String? status,
    int page = 1,
  }) {
    return getPage(
      Endpoints.invoices,
      Invoice.fromJson,
      query: {
        'page': page,
        if (status != null) 'status': status,
      },
    );
  }

  Future<ApiResult<Invoice>> invoice(String id) =>
      getOne('${Endpoints.invoices}/$id', Invoice.fromJson);

  Future<ApiResult<List<Subscription>>> subscriptions() {
    return getList(
      Endpoints.subscriptions,
      Subscription.fromJson,
      envelopeKey: 'data',
    );
  }
}

final billingRepositoryProvider = Provider<BillingRepository>((ref) {
  return BillingRepository(ref.watch(dioProvider) as Dio);
});
