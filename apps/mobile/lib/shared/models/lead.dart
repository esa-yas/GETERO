import 'json_utils.dart';

/// CRM lead record. Mirrors `Lead` in the Prisma schema.
class Lead {
  const Lead({
    required this.id,
    required this.organizationId,
    required this.title,
    this.customerId,
    this.contactId,
    this.source,
    this.status = 'NEW',
    this.score = 0,
    this.ownerId,
    this.estimatedValue,
    this.convertedAt,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String title;
  final String? customerId;
  final String? contactId;
  final String? source;
  final String status;
  final int score;
  final String? ownerId;
  final double? estimatedValue;
  final DateTime? convertedAt;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory Lead.fromJson(Map<String, dynamic> json) {
    return Lead(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      title: json['title'] as String? ?? '',
      customerId: json['customerId'] as String?,
      contactId: json['contactId'] as String?,
      source: json['source'] as String?,
      status: json['status'] as String? ?? 'NEW',
      score: asInt(json['score']),
      ownerId: json['ownerId'] as String?,
      estimatedValue: asDouble(json['estimatedValue']),
      convertedAt: asDate(json['convertedAt']),
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'title': title,
        'customerId': customerId,
        'contactId': contactId,
        'source': source,
        'status': status,
        'score': score,
        'ownerId': ownerId,
        'estimatedValue': estimatedValue,
        'convertedAt': convertedAt?.toIso8601String(),
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
