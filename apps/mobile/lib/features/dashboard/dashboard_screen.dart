import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../shared/widgets/kpi_card.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  static const activity = [
    ('Priya Shah', 'closed deal Harbor Logistics QBR', 'CRM', '12m ago'),
    ('Marcus Li', 'merged PR for billing metering', 'Projects', '34m ago'),
    ('Ava Thompson', 'approved leave for Sam Okonkwo', 'HR', '1h ago'),
    ('Daniel Cho', 'published Learning Paths v2 outline', 'Education', '2h ago'),
    ('Fatima Noor', 'paid invoice INV-2026-1042', 'Billing', '3h ago'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Getero'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () => context.push('/notifications'),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'Good morning',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
          ),
          const SizedBox(height: 4),
          Text(
            'Executive snapshot across revenue, people, and delivery.',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: Theme.of(context).colorScheme.onSurface.withValues(alpha: 0.65),
                ),
          ),
          const SizedBox(height: 16),
          const Row(
            children: [
              Expanded(
                child: KpiCard(
                  label: 'Monthly revenue',
                  value: '\$620k',
                  delta: '+5.1%',
                  trend: 'up',
                  icon: Icons.attach_money,
                ),
              ),
              SizedBox(width: 10),
              Expanded(
                child: KpiCard(
                  label: 'Open pipeline',
                  value: '\$860k',
                  delta: '+8.4%',
                  trend: 'up',
                  icon: Icons.trending_up,
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          const Row(
            children: [
              Expanded(
                child: KpiCard(
                  label: 'Active projects',
                  value: '18',
                  delta: '2 at risk',
                  trend: 'down',
                  icon: Icons.view_kanban_outlined,
                ),
              ),
              SizedBox(width: 10),
              Expanded(
                child: KpiCard(
                  label: 'Learning',
                  value: '76%',
                  delta: '+3.2%',
                  trend: 'up',
                  icon: Icons.school_outlined,
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          Text('Recent activity', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 10),
          ...activity.map(
            (a) => Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                title: Text('${a.$1} ${a.$2}'),
                subtitle: Text('${a.$3} · ${a.$4}'),
                leading: const Icon(Icons.bolt_outlined),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
