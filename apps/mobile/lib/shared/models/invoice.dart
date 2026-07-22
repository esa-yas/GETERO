import 'json_utils.dart';

/// Billing invoice. Monetary values are integer cents as returned by the API.
class Invoice {
  const Invoice({
    required this.id,
    required this.number,
    required this.status,
    required this.totalCents,
    this.currency = 'USD',
    this.dueAt,
    this.issuedAt,
    this.paidAt,
  });

  final String id;
  final String number;
  final String status;
  final int totalCents;
  final String currency;
  final DateTime? dueAt;
  final DateTime? issuedAt;
  final DateTime? paidAt;

  bool get isPaid => status == 'PAID';
  bool get isOverdue =>
      !isPaid && dueAt != null && dueAt!.isBefore(DateTime.now()) && status == 'OPEN';

  factory Invoice.fromJson(Map<String, dynamic> json) => Invoice(
        id: json['id'] as String? ?? '',
        number: json['number'] as String? ?? '',
        status: json['status'] as String? ?? 'DRAFT',
        totalCents: asInt(json['totalCents']),
        currency: json['currency'] as String? ?? 'USD',
        dueAt: asDate(json['dueAt']),
        issuedAt: asDate(json['issuedAt']),
        paidAt: asDate(json['paidAt']),
      );
}

/// Billing KPI snapshot from `/api/v1/billing/summary`.
class BillingSummary {
  const BillingSummary({
    required this.mrrCents,
    required this.arrCents,
    this.outstandingInvoiceCount = 0,
    this.outstandingCents = 0,
    this.lifetimePaidCents = 0,
    this.activeSubscriptions = 0,
  });

  final int mrrCents;
  final int arrCents;
  final int outstandingInvoiceCount;
  final int outstandingCents;
  final int lifetimePaidCents;
  final int activeSubscriptions;

  factory BillingSummary.fromJson(Map<String, dynamic> json) => BillingSummary(
        mrrCents: asInt(json['mrrCents']),
        arrCents: asInt(json['arrCents']),
        outstandingInvoiceCount: asInt(json['outstandingInvoiceCount']),
        outstandingCents: asInt(json['outstandingCents']),
        lifetimePaidCents: asInt(json['lifetimePaidCents']),
        activeSubscriptions: asInt(json['activeSubscriptions']),
      );
}

/// Subscription summary shown on the billing screen.
class Subscription {
  const Subscription({
    required this.id,
    required this.status,
    required this.quantity,
    this.planName,
    this.currentPeriodEnd,
  });

  final String id;
  final String status;
  final int quantity;
  final String? planName;
  final DateTime? currentPeriodEnd;

  factory Subscription.fromJson(Map<String, dynamic> json) {
    final plan = json['plan'];
    return Subscription(
      id: json['id'] as String? ?? '',
      status: json['status'] as String? ?? 'ACTIVE',
      quantity: asInt(json['quantity'], 1),
      planName: plan is Map<String, dynamic> ? plan['name'] as String? : null,
      currentPeriodEnd: asDate(json['currentPeriodEnd']),
    );
  }
}
