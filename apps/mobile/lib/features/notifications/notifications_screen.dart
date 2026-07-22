import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/network/api_result.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../data/repositories/notifications_repository.dart';
import '../../shared/models/notification.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/error_view.dart';
import '../../shared/widgets/loading_list.dart';
import '../../shared/widgets/section_header.dart';

/// Offline-friendly demo notifications.
List<AppNotification> get _demoNotifications {
  final now = DateTime.now();
  return [
    AppNotification(
      id: 'n1',
      organizationId: 'org-1',
      userId: 'u1',
      title: 'Invoice paid',
      body: 'Harbor Logistics paid INV-2026-1042 (\$12,400).',
      createdAt: now.subtract(const Duration(minutes: 12)),
      status: 'READ',
      readAt: now.subtract(const Duration(minutes: 10)),
    ),
    AppNotification(
      id: 'n2',
      organizationId: 'org-1',
      userId: 'u1',
      title: 'Leave request pending',
      body: 'Sam Okonkwo requested 3 days PTO starting Aug 4.',
      createdAt: now.subtract(const Duration(hours: 1)),
      link: '/hr',
    ),
    AppNotification(
      id: 'n3',
      organizationId: 'org-1',
      userId: 'u1',
      title: 'Deal moved to Negotiation',
      body: 'Cedar Schools Upsell (\$22k) advanced in pipeline.',
      createdAt: now.subtract(const Duration(hours: 3)),
      link: '/crm',
    ),
    AppNotification(
      id: 'n4',
      organizationId: 'org-1',
      userId: 'u1',
      title: 'Project at risk',
      body: 'HRIS Migration slipped 4 days — review blockers.',
      createdAt: now.subtract(const Duration(hours: 5)),
      link: '/projects',
    ),
    AppNotification(
      id: 'n5',
      organizationId: 'org-1',
      userId: 'u1',
      title: 'Learning overdue',
      body: '124 learners are overdue on Security Foundations.',
      createdAt: now.subtract(const Duration(days: 1)),
      link: '/education',
    ),
  ];
}

class NotificationsScreen extends ConsumerStatefulWidget {
  const NotificationsScreen({super.key});

  @override
  ConsumerState<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends ConsumerState<NotificationsScreen> {
  List<AppNotification> _items = _demoNotifications;
  bool _loading = true;
  bool _usingDemo = true;
  String? _errorMessage;
  bool _unreadOnly = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _errorMessage = null;
    });

    final repo = ref.read(notificationsRepositoryProvider);
    final result = await repo.list(unreadOnly: _unreadOnly);

    if (!mounted) return;

    result.when(
      success: (page) {
        if (page.items.isNotEmpty) {
          _items = page.items;
          _usingDemo = false;
        } else if (!_usingDemo) {
          _items = [];
        }
        _errorMessage = null;
      },
      failure: (err) {
        if (!_usingDemo) _errorMessage = err.message;
      },
    );

    setState(() => _loading = false);
  }

  Future<void> _markAllRead() async {
    if (_usingDemo) {
      setState(() {
        _items = _items
            .map(
              (n) => AppNotification(
                id: n.id,
                organizationId: n.organizationId,
                userId: n.userId,
                title: n.title,
                channel: n.channel,
                status: 'READ',
                body: n.body,
                link: n.link,
                readAt: DateTime.now(),
                sentAt: n.sentAt,
                createdAt: n.createdAt,
                updatedAt: n.updatedAt,
              ),
            )
            .toList(growable: false);
      });
      return;
    }
    await ref.read(notificationsRepositoryProvider).markAllRead();
    await _load();
  }

  List<AppNotification> get _visible {
    if (!_unreadOnly) return _items;
    return _items.where((n) => !n.isRead).toList(growable: false);
  }

  int get _unreadCount => _items.where((n) => !n.isRead).length;

  @override
  Widget build(BuildContext context) {
    final visible = _visible;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          if (_unreadCount > 0)
            TextButton(
              onPressed: _markAllRead,
              child: const Text('Mark all read'),
            ),
        ],
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
            child: Row(
              children: [
                FilterChip(
                  label: Text('All (${_items.length})'),
                  selected: !_unreadOnly,
                  onSelected: (_) {
                    setState(() => _unreadOnly = false);
                    _load();
                  },
                ),
                const SizedBox(width: 8),
                FilterChip(
                  label: Text('Unread ($_unreadCount)'),
                  selected: _unreadOnly,
                  onSelected: (_) {
                    setState(() => _unreadOnly = true);
                    _load();
                  },
                ),
                if (_usingDemo) ...[
                  const Spacer(),
                  Chip(
                    label: const Text('Demo', style: TextStyle(fontSize: 11)),
                    backgroundColor: AppTheme.teal.withValues(alpha: 0.12),
                    side: BorderSide.none,
                    visualDensity: VisualDensity.compact,
                  ),
                ],
              ],
            ),
          ),
          Expanded(
            child: _loading
                ? const LoadingList()
                : _errorMessage != null
                    ? ErrorView(error: ApiException(message: _errorMessage!), onRetry: _load)
                    : visible.isEmpty
                        ? EmptyState(
                            title: 'All caught up',
                            subtitle: _unreadOnly
                                ? 'No unread notifications right now.'
                                : 'Notifications will appear here.',
                            icon: Icons.notifications_none_outlined,
                          )
                        : RefreshIndicator(
                            onRefresh: _load,
                            child: ListView(
                              padding: const EdgeInsets.all(16),
                              children: [
                                SectionHeader(
                                  title: _unreadOnly ? 'Unread' : 'Recent',
                                  subtitle: 'Stay on top of billing, HR, and delivery',
                                ),
                                ...visible.map((n) => _NotificationTile(notification: n)),
                              ],
                            ),
                          ),
          ),
        ],
      ),
    );
  }
}

class _NotificationTile extends StatelessWidget {
  const _NotificationTile({required this.notification});
  final AppNotification notification;

  IconData get _icon {
    final title = notification.title.toLowerCase();
    if (title.contains('invoice') || title.contains('paid')) {
      return Icons.payments_outlined;
    }
    if (title.contains('leave') || title.contains('hr')) {
      return Icons.badge_outlined;
    }
    if (title.contains('deal') || title.contains('pipeline')) {
      return Icons.handshake_outlined;
    }
    if (title.contains('project')) {
      return Icons.view_kanban_outlined;
    }
    if (title.contains('learn')) {
      return Icons.school_outlined;
    }
    return Icons.notifications_outlined;
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final unread = !notification.isRead;

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      color: unread
          ? AppTheme.teal.withValues(alpha: 0.06)
          : theme.colorScheme.surface,
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: CircleAvatar(
          backgroundColor: unread
              ? AppTheme.teal.withValues(alpha: 0.15)
              : theme.colorScheme.surfaceContainerHighest,
          child: Icon(_icon, color: AppTheme.teal, size: 20),
        ),
        title: Text(
          notification.title,
          style: TextStyle(
            fontWeight: unread ? FontWeight.w600 : FontWeight.w500,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (notification.body != null) ...[
              const SizedBox(height: 4),
              Text(notification.body!),
            ],
            const SizedBox(height: 6),
            Text(
              Formatters.relative(notification.createdAt),
              style: theme.textTheme.labelSmall?.copyWith(
                color: theme.colorScheme.onSurface.withValues(alpha: 0.55),
              ),
            ),
          ],
        ),
        trailing: unread
            ? Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: AppTheme.teal,
                  shape: BoxShape.circle,
                ),
              )
            : null,
        onTap: () {},
      ),
    );
  }
}
