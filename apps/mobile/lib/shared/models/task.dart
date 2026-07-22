import 'json_utils.dart';

/// Project task record. Mirrors `Task` in the Prisma schema.
class Task {
  const Task({
    required this.id,
    required this.organizationId,
    required this.projectId,
    required this.title,
    this.columnId,
    this.sprintId,
    this.milestoneId,
    this.parentId,
    this.description,
    this.status = 'TODO',
    this.priority = 'MEDIUM',
    this.estimateHours,
    this.position = 0,
    this.dueDate,
    this.completedAt,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String projectId;
  final String title;
  final String? columnId;
  final String? sprintId;
  final String? milestoneId;
  final String? parentId;
  final String? description;
  final String status;
  final String priority;
  final double? estimateHours;
  final int position;
  final DateTime? dueDate;
  final DateTime? completedAt;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory Task.fromJson(Map<String, dynamic> json) {
    return Task(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      projectId: json['projectId'] as String? ?? '',
      title: json['title'] as String? ?? '',
      columnId: json['columnId'] as String?,
      sprintId: json['sprintId'] as String?,
      milestoneId: json['milestoneId'] as String?,
      parentId: json['parentId'] as String?,
      description: json['description'] as String?,
      status: json['status'] as String? ?? 'TODO',
      priority: json['priority'] as String? ?? 'MEDIUM',
      estimateHours: asDouble(json['estimateHours']),
      position: asInt(json['position']),
      dueDate: asDate(json['dueDate']),
      completedAt: asDate(json['completedAt']),
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'projectId': projectId,
        'title': title,
        'columnId': columnId,
        'sprintId': sprintId,
        'milestoneId': milestoneId,
        'parentId': parentId,
        'description': description,
        'status': status,
        'priority': priority,
        'estimateHours': estimateHours,
        'position': position,
        'dueDate': dueDate?.toIso8601String(),
        'completedAt': completedAt?.toIso8601String(),
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
