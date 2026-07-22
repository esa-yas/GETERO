import 'json_utils.dart';

/// HR leave request record. Mirrors `LeaveRequest` in the Prisma schema.
class LeaveRequest {
  const LeaveRequest({
    required this.id,
    required this.organizationId,
    required this.employeeId,
    required this.type,
    required this.startDate,
    required this.endDate,
    this.status = 'PENDING',
    this.days = 0,
    this.reason,
    this.approverId,
    this.decidedAt,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String employeeId;
  final String type;
  final String status;
  final DateTime? startDate;
  final DateTime? endDate;
  final double days;
  final String? reason;
  final String? approverId;
  final DateTime? decidedAt;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory LeaveRequest.fromJson(Map<String, dynamic> json) {
    return LeaveRequest(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      employeeId: json['employeeId'] as String? ?? '',
      type: json['type'] as String? ?? 'ANNUAL',
      status: json['status'] as String? ?? 'PENDING',
      startDate: asDate(json['startDate']),
      endDate: asDate(json['endDate']),
      days: asDouble(json['days']) ?? 0,
      reason: json['reason'] as String?,
      approverId: json['approverId'] as String?,
      decidedAt: asDate(json['decidedAt']),
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'employeeId': employeeId,
        'type': type,
        'status': status,
        'startDate': startDate?.toIso8601String(),
        'endDate': endDate?.toIso8601String(),
        'days': days,
        'reason': reason,
        'approverId': approverId,
        'decidedAt': decidedAt?.toIso8601String(),
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
