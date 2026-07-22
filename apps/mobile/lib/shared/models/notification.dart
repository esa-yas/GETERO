import 'json_utils.dart';

/// In-app notification record. Mirrors `Notification` in the Prisma schema.
class AppNotification {
  const AppNotification({
    required this.id,
    required this.organizationId,
    required this.userId,
    required this.title,
    this.channel = 'IN_APP',
    this.status = 'PENDING',
    this.body,
    this.link,
    this.readAt,
    this.sentAt,
    this.createdAt,
    this.updatedAt,
  });

  final String id;
  final String organizationId;
  final String userId;
  final String title;
  final String channel;
  final String status;
  final String? body;
  final String? link;
  final DateTime? readAt;
  final DateTime? sentAt;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  bool get isRead => readAt != null || status == 'READ';

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: json['id'] as String? ?? '',
      organizationId: json['organizationId'] as String? ?? '',
      userId: json['userId'] as String? ?? '',
      title: json['title'] as String? ?? '',
      channel: json['channel'] as String? ?? 'IN_APP',
      status: json['status'] as String? ?? 'PENDING',
      body: json['body'] as String?,
      link: json['link'] as String?,
      readAt: asDate(json['readAt']),
      sentAt: asDate(json['sentAt']),
      createdAt: asDate(json['createdAt']),
      updatedAt: asDate(json['updatedAt']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'organizationId': organizationId,
        'userId': userId,
        'title': title,
        'channel': channel,
        'status': status,
        'body': body,
        'link': link,
        'readAt': readAt?.toIso8601String(),
        'sentAt': sentAt?.toIso8601String(),
        'createdAt': createdAt?.toIso8601String(),
        'updatedAt': updatedAt?.toIso8601String(),
      };
}
