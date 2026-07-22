import 'json_utils.dart';

/// CRM customer/account record. Mirrors `Customer` in the Prisma schema.
class Customer {
  const Customer({
    required this.id,
    required this.organizationId,
    required this.name,
    this.legalName,
    this.website,
    this.industry,
    this.size,
    this.status = 'PROSPECT',
    this.ownerId,
    this.annualRevenue,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String name;
  final String? legalName;
  final String? website;
  final String? industry;
  final String? size;
  final String status;
  final String? ownerId;
  final double? annualRevenue;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory Customer.fromJson(Map<String, dynamic> json) {
    return Customer(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      name: json['name'] as String? ?? '',
      legalName: json['legalName'] as String?,
      website: json['website'] as String?,
      industry: json['industry'] as String?,
      size: json['size'] as String?,
      status: json['status'] as String? ?? 'PROSPECT',
      ownerId: json['ownerId'] as String?,
      annualRevenue: asDouble(json['annualRevenue']),
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'name': name,
        'legalName': legalName,
        'website': website,
        'industry': industry,
        'size': size,
        'status': status,
        'ownerId': ownerId,
        'annualRevenue': annualRevenue,
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };

  Customer copyWith({String? name, String? status}) => Customer(
        id: id,
        organizationId: organizationId,
        name: name ?? this.name,
        legalName: legalName,
        website: website,
        industry: industry,
        size: size,
        status: status ?? this.status,
        ownerId: ownerId,
        annualRevenue: annualRevenue,
        createdAt: createdAt,
        updatedAt: updatedAt,
      );
}
