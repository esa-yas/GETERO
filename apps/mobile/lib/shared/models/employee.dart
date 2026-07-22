import 'json_utils.dart';

/// HR employee record. Mirrors `Employee` in the Prisma schema.
class Employee {
  const Employee({
    required this.id,
    required this.organizationId,
    required this.userId,
    this.departmentId,
    this.employeeNumber,
    this.status = 'ACTIVE',
    this.hireDate,
    this.terminationDate,
    this.managerId,
    this.displayName,
    this.jobTitle,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String userId;
  final String? departmentId;
  final String? employeeNumber;
  final String status;
  final DateTime? hireDate;
  final DateTime? terminationDate;
  final String? managerId;

  /// Derived/joined fields the API may include for display convenience.
  final String? displayName;
  final String? jobTitle;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory Employee.fromJson(Map<String, dynamic> json) {
    return Employee(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      userId: json['userId'] as String? ?? '',
      departmentId: json['departmentId'] as String?,
      employeeNumber: json['employeeNumber'] as String?,
      status: json['status'] as String? ?? 'ACTIVE',
      hireDate: asDate(json['hireDate']),
      terminationDate: asDate(json['terminationDate']),
      managerId: json['managerId'] as String?,
      displayName: json['displayName'] as String?,
      jobTitle: json['jobTitle'] as String?,
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'userId': userId,
        'departmentId': departmentId,
        'employeeNumber': employeeNumber,
        'status': status,
        'hireDate': hireDate?.toIso8601String(),
        'terminationDate': terminationDate?.toIso8601String(),
        'managerId': managerId,
        'displayName': displayName,
        'jobTitle': jobTitle,
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
