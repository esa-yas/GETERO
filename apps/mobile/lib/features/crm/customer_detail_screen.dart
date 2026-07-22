import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/utils/formatters.dart';
import '../../core/utils/money_utils.dart';
import '../../shared/models/customer.dart';
import '../../shared/widgets/app_scaffold.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/metric_row.dart';
import '../../shared/widgets/section_header.dart';
import '../../shared/widgets/status_chip.dart';

Customer get _demoCustomer => Customer(
      id: 'cust-1',
      organizationId: 'org-1',
      name: 'Harbor Logistics',
      legalName: 'Harbor Logistics Group LLC',
      website: 'https://harborlogistics.com',
      industry: 'Logistics',
      size: '500-1000',
      status: 'ACTIVE',
      ownerId: 'user-priya',
      annualRevenue: 12800000,
      createdAt: DateTime(2024, 3, 15),
      updatedAt: DateTime(2026, 7, 18),
    );

class CustomerDetailScreen extends ConsumerStatefulWidget {
  const CustomerDetailScreen({super.key, this.customerId});

  final String? customerId;

  @override
  ConsumerState<CustomerDetailScreen> createState() => _CustomerDetailScreenState();
}

class _CustomerDetailScreenState extends ConsumerState<CustomerDetailScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  final Customer _customer = _demoCustomer;

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabs.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    const mrr = 12800.0;
    const healthScore = 87;

    return AppScaffold(
      title: _customer.name,
      showBack: true,
      onBack: () => context.pop(),
      actions: [
        IconButton(icon: const Icon(Icons.email_outlined), onPressed: () {}),
        IconButton(icon: const Icon(Icons.phone_outlined), onPressed: () {}),
        IconButton(icon: const Icon(Icons.more_vert), onPressed: () {}),
      ],
      bottom: TabBar(
        controller: _tabs,
        tabs: const [
          Tab(text: 'Overview'),
          Tab(text: 'Deals'),
          Tab(text: 'Activity'),
        ],
      ),
      body: TabBarView(
        controller: _tabs,
        children: [
          _OverviewTab(customer: _customer, mrr: mrr, healthScore: healthScore),
          const _DealsTab(),
          _ActivityTab(theme: theme),
        ],
      ),
    );
  }
}

class _OverviewTab extends StatelessWidget {
  const _OverviewTab({
    required this.customer,
    required this.mrr,
    required this.healthScore,
  });

  final Customer customer;
  final double mrr;
  final int healthScore;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            CircleAvatar(
              radius: 32,
              backgroundColor: AppTheme.teal.withValues(alpha: 0.15),
              child: Text(
                Formatters.initials(customer.name),
                style: theme.textTheme.titleLarge?.copyWith(
                  color: AppTheme.teal,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(customer.name, style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 4),
                  Text(
                    '${customer.industry ?? '—'} · ${customer.size ?? 'Unknown size'}',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: theme.colorScheme.onSurface.withValues(alpha: 0.65),
                    ),
                  ),
                  const SizedBox(height: 8),
                  StatusChip(status: customer.status),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        Row(
          children: [
            Expanded(
              child: KpiCard(
                label: 'MRR',
                value: Formatters.currency(mrr),
                delta: '+5.1%',
                trend: 'up',
                icon: Icons.attach_money,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: KpiCard(
                label: 'Health',
                value: '$healthScore',
                delta: 'Strong',
                trend: 'up',
                icon: Icons.favorite_outline,
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        Card(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Column(
              children: [
                MetricRow(
                  label: 'Annual revenue',
                  value: MoneyUtils.formatCompact(customer.annualRevenue ?? 0),
                  icon: Icons.business_outlined,
                ),
                Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                MetricRow(
                  label: 'Website',
                  value: customer.website?.replaceFirst('https://', '') ?? '—',
                  icon: Icons.language,
                ),
                Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                MetricRow(
                  label: 'Account owner',
                  value: 'Priya Shah',
                  icon: Icons.person_outline,
                ),
                Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                MetricRow(
                  label: 'Customer since',
                  value: DateUtils.formatShort(customer.createdAt),
                  icon: Icons.calendar_today_outlined,
                ),
                Divider(height: 1, color: theme.dividerColor.withValues(alpha: 0.5)),
                MetricRow(
                  label: 'Last updated',
                  value: DateUtils.formatRelative(customer.updatedAt),
                  icon: Icons.update,
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 24),
        const SectionHeader(title: 'Contacts', subtitle: '3 people'),
        ...[
          ('Jane Doe', 'VP Operations', 'jane.doe@harborlogistics.com'),
          ('Tom Reyes', 'IT Director', 'tom.reyes@harborlogistics.com'),
          ('Lisa Park', 'Procurement', 'lisa.park@harborlogistics.com'),
        ].map(
          (c) => Card(
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              leading: CircleAvatar(child: Text(Formatters.initials(c.$1))),
              title: Text(c.$1),
              subtitle: Text('${c.$2}\n${c.$3}'),
              isThreeLine: true,
              trailing: IconButton(
                icon: const Icon(Icons.mail_outline, size: 20),
                onPressed: () {},
              ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        const SectionHeader(title: 'Notes'),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Text(
              'Renewal discussion scheduled for Aug 5. Champion is Jane Doe. '
              'Interested in expanding to HR module. No competitive threat flagged.',
              style: theme.textTheme.bodyMedium,
            ),
          ),
        ),
      ],
    );
  }
}

class _DealsTab extends StatelessWidget {
  const _DealsTab();

  static const deals = [
    ('Platform Renewal 2026', 'NEGOTIATION', 156000),
    ('HR Module Add-on', 'PROPOSAL', 42000),
    ('Training Package', 'WON', 18000),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: deals.length,
      separatorBuilder: (_, __) => const SizedBox(height: 8),
      itemBuilder: (context, i) {
        final (title, stage, value) = deals[i];
        return Card(
          child: ListTile(
            title: Text(title),
            subtitle: Text(Formatters.currency(value)),
            trailing: StatusChip(status: stage),
            onTap: () {},
          ),
        );
      },
    );
  }
}

class _ActivityTab extends StatelessWidget {
  const _ActivityTab({required this.theme});
  final ThemeData theme;

  static const items = [
    ('Priya Shah', 'logged a call', 'Renewal prep with Jane Doe', '3h ago'),
    ('System', 'invoice paid', 'INV-2026-1042 · \$12,400', '2d ago'),
    ('Marcus Li', 'support ticket closed', 'SSO configuration', '5d ago'),
    ('Jane Doe', 'attended webinar', 'Enterprise Security Foundations', '1w ago'),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: items.length,
      separatorBuilder: (_, __) => const SizedBox(height: 8),
      itemBuilder: (context, i) {
        final (actor, action, target, when) = items[i];
        return Card(
          child: ListTile(
            leading: CircleAvatar(
              radius: 18,
              child: Text(Formatters.initials(actor), style: const TextStyle(fontSize: 11)),
            ),
            title: Text('$actor $action'),
            subtitle: Text(target),
            trailing: Text(when, style: theme.textTheme.labelSmall),
          ),
        );
      },
    );
  }
}
