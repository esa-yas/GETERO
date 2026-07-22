import 'json_utils.dart';

/// CRM deal record. Mirrors `Deal` in the Prisma schema.
class Deal {
  const Deal({
    required this.id,
    required this.organizationId,
    required this.pipelineId,
    required this.stageId,
    required this.name,
    this.customerId,
    this.contactId,
    this.opportunityId,
    this.status = 'OPEN',
    this.amount,
    this.currency = 'USD',
    this.ownerId,
    this.closedAt,
    this.expectedClose,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String pipelineId;
  final String stageId;
  final String name;
  final String? customerId;
  final String? contactId;
  final String? opportunityId;
  final String status;
  final double? amount;
  final String currency;
  final String? ownerId;
  final DateTime? closedAt;
  final DateTime? expectedClose;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory Deal.fromJson(Map<String, dynamic> json) {
    return Deal(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      pipelineId: json['pipelineId'] as String? ?? '',
      stageId: json['stageId'] as String? ?? '',
      name: json['name'] as String? ?? '',
      customerId: json['customerId'] as String?,
      contactId: json['contactId'] as String?,
      opportunityId: json['opportunityId'] as String?,
      status: json['status'] as String? ?? 'OPEN',
      amount: asDouble(json['amount']),
      currency: json['currency'] as String? ?? 'USD',
      ownerId: json['ownerId'] as String?,
      closedAt: asDate(json['closedAt']),
      expectedClose: asDate(json['expectedClose']),
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'pipelineId': pipelineId,
        'stageId': stageId,
        'name': name,
        'customerId': customerId,
        'contactId': contactId,
        'opportunityId': opportunityId,
        'status': status,
        'amount': amount,
        'currency': currency,
        'ownerId': ownerId,
        'closedAt': closedAt?.toIso8601String(),
        'expectedClose': expectedClose?.toIso8601String(),
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
