import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_provider.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/avatar_circle.dart';
import '../../shared/widgets/section_header.dart';

class MoreScreen extends ConsumerWidget {
  const MoreScreen({super.key});

  static const _links = [
    _MoreLink(
      label: 'Search',
      subtitle: 'Find customers, deals, and projects',
      icon: Icons.search,
      path: '/search',
    ),
    _MoreLink(
      label: 'Billing',
      subtitle: 'MRR, invoices, and subscriptions',
      icon: Icons.receipt_long_outlined,
      path: '/billing',
    ),
    _MoreLink(
      label: 'Notifications',
      subtitle: 'Alerts across modules',
      icon: Icons.notifications_outlined,
      path: '/notifications',
    ),
    _MoreLink(
      label: 'Analytics',
      subtitle: 'Revenue trends and module health',
      icon: Icons.insights_outlined,
      path: '/analytics',
    ),
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authStateProvider);
    final theme = Theme.of(context);
    final email = auth.userEmail ?? 'Signed in';

    return Scaffold(
      appBar: AppBar(title: const Text('More')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  AvatarCircle(name: email, size: 48),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          email,
                          style: theme.textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Organization ${auth.organizationId ?? '—'}',
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: theme.colorScheme.onSurface.withValues(alpha: 0.65),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),
          const SectionHeader(
            title: 'Workspace',
            subtitle: 'Tools and settings',
            padding: EdgeInsets.zero,
          ),
          const SizedBox(height: 8),
          ..._links.map(
            (link) => Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                leading: CircleAvatar(
                  backgroundColor: AppTheme.teal.withValues(alpha: 0.12),
                  child: Icon(link.icon, color: AppTheme.teal),
                ),
                title: Text(link.label),
                subtitle: Text(link.subtitle),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => context.push(link.path),
              ),
            ),
          ),
          const SizedBox(height: 24),
          const SectionHeader(
            title: 'Account',
            padding: EdgeInsets.zero,
          ),
          const SizedBox(height: 8),
          Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: theme.colorScheme.errorContainer.withValues(alpha: 0.35),
                child: Icon(Icons.logout, color: theme.colorScheme.error),
              ),
              title: const Text('Sign out'),
              subtitle: const Text('End your session on this device'),
              onTap: () async {
                await ref.read(authStateProvider).logout();
                if (context.mounted) context.go('/login');
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _MoreLink {
  const _MoreLink({
    required this.label,
    required this.subtitle,
    required this.icon,
    required this.path,
  });

  final String label;
  final String subtitle;
  final IconData icon;
  final String path;
}
