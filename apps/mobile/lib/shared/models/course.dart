import 'json_utils.dart';

/// LMS course record. Mirrors `Course` in the Prisma schema.
class Course {
  const Course({
    required this.id,
    required this.organizationId,
    required this.title,
    required this.slug,
    this.instructorId,
    this.description,
    this.status = 'DRAFT',
    this.thumbnailUrl,
    this.durationHours,
    this.publishedAt,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String title;
  final String slug;
  final String? instructorId;
  final String? description;
  final String status;
  final String? thumbnailUrl;
  final double? durationHours;
  final DateTime? publishedAt;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  factory Course.fromJson(Map<String, dynamic> json) {
    return Course(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      title: json['title'] as String? ?? '',
      slug: json['slug'] as String? ?? '',
      instructorId: json['instructorId'] as String?,
      description: json['description'] as String?,
      status: json['status'] as String? ?? 'DRAFT',
      thumbnailUrl: json['thumbnailUrl'] as String?,
      durationHours: asDouble(json['durationHours']),
      publishedAt: asDate(json['publishedAt']),
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'title': title,
        'slug': slug,
        'instructorId': instructorId,
        'description': description,
        'status': status,
        'thumbnailUrl': thumbnailUrl,
        'durationHours': durationHours,
        'publishedAt': publishedAt?.toIso8601String(),
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
