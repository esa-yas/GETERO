import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/utils/formatters.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/status_chip.dart';

class ProjectsScreen extends StatelessWidget {
  const ProjectsScreen({super.key});

  static const projects = [
    ('Platform Reliability', 'ACTIVE', 72, 'Marcus Li', '2026-08-15'),
    ('HRIS Migration', 'AT_RISK', 48, 'Ava Thompson', '2026-07-24'),
    ('Mobile v4', 'ACTIVE', 61, 'Daniel Cho', '2026-09-01'),
    ('Learning Paths v2', 'PLANNING', 12, 'Ava Thompson', '2026-10-01'),
    ('Billing Metering', 'ACTIVE', 85, 'Fatima Noor', '2026-07-30'),
    ('SSO Rollout', 'COMPLETED', 100, 'Marcus Li', '2026-06-15'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Projects')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Row(
            children: [
              Expanded(
                child: KpiCard(label: 'Active', value: '18', delta: '2 at risk', trend: 'down'),
              ),
              SizedBox(width: 10),
              Expanded(
                child: KpiCard(label: 'On track', value: '89%', trend: 'up', delta: '+3%'),
              ),
            ],
          ),
          const SizedBox(height: 16),
          ...projects.asMap().entries.map((entry) {
            final i = entry.key;
            final p = entry.value;
            final (name, status, progress, owner, due) = p;
            return Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => context.push('/projects/proj-${i + 1}'),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              name,
                              style: Theme.of(context).textTheme.titleMedium,
                            ),
                          ),
                          StatusChip(status: status),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        '$owner · due ${Formatters.date(DateTime.tryParse(due))}',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          Expanded(
                            child: LinearProgressIndicator(
                              value: progress / 100,
                              minHeight: 6,
                              borderRadius: BorderRadius.circular(4),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Text('$progress%'),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            );
          }),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        child: const Icon(Icons.add),
      ),
    );
  }
}
