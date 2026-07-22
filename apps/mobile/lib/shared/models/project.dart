import 'json_utils.dart';

/// Project record. Mirrors `Project` in the Prisma schema.
class Project {
  const Project({
    required this.id,
    required this.organizationId,
    required this.name,
    this.code,
    this.description,
    this.status = 'PLANNING',
    this.startDate,
    this.endDate,
    this.budget,
    this.currency = 'USD',
    this.creatorId,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String name;
  final String? code;
  final String? description;
  final String status;
  final DateTime? startDate;
  final DateTime? endDate;
  final double? budget;
  final String currency;
  final String? creatorId;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory Project.fromJson(Map<String, dynamic> json) {
    return Project(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      name: json['name'] as String? ?? '',
      code: json['code'] as String?,
      description: json['description'] as String?,
      status: json['status'] as String? ?? 'PLANNING',
      startDate: asDate(json['startDate']),
      endDate: asDate(json['endDate']),
      budget: asDouble(json['budget']),
      currency: json['currency'] as String? ?? 'USD',
      creatorId: json['creatorId'] as String?,
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'name': name,
        'code': code,
        'description': description,
        'status': status,
        'startDate': startDate?.toIso8601String(),
        'endDate': endDate?.toIso8601String(),
        'budget': budget,
        'currency': currency,
        'creatorId': creatorId,
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
