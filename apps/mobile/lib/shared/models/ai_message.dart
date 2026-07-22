import 'json_utils.dart';

/// A single turn in an AI assistant conversation.
class AiMessage {
  const AiMessage({
    required this.id,
    required this.role,
    required this.content,
    this.createdAt,
    this.pending = false,
  });

  final String id;
  final String role; // 'user' | 'assistant' | 'system'
  final String content;
  final DateTime? createdAt;
  final bool pending;

  bool get isUser => role == 'user';
  bool get isAssistant => role == 'assistant';

  factory AiMessage.fromJson(Map<String, dynamic> json) => AiMessage(
        id: json['id'] as String? ?? '',
        role: json['role'] as String? ?? 'assistant',
        content: json['content'] as String? ?? '',
        createdAt: asDate(json['createdAt']),
      );

  AiMessage copyWith({String? content, bool? pending}) => AiMessage(
        id: id,
        role: role,
        content: content ?? this.content,
        createdAt: createdAt,
        pending: pending ?? this.pending,
      );
}

/// A conversation container grouping AI messages.
class AiConversation {
  const AiConversation({
    required this.id,
    required this.title,
    this.updatedAt,
    this.messageCount = 0,
  });

  final String id;
  final String title;
  final DateTime? updatedAt;
  final int messageCount;

  factory AiConversation.fromJson(Map<String, dynamic> json) => AiConversation(
        id: json['id'] as String? ?? '',
        title: json['title'] as String? ?? 'Untitled conversation',
        updatedAt: asDate(json['updatedAt']),
        messageCount: asInt(json['messageCount']),
      );
}
