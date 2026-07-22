import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/utils/formatters.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/status_chip.dart';

/// Demo CRM snapshot used until live API wiring lands on every screen.
class _DemoCustomer {
  const _DemoCustomer(this.name, this.industry, this.status, this.mrr);
  final String name;
  final String industry;
  final String status;
  final double mrr;
}

const _demoCustomers = [
  _DemoCustomer('Harbor Logistics', 'Logistics', 'ACTIVE', 12800),
  _DemoCustomer('Polaris Retail', 'Retail', 'ACTIVE', 21200),
  _DemoCustomer('Brightline Health', 'Healthcare', 'PROSPECT', 9400),
  _DemoCustomer('Cedar Schools', 'Education', 'ACTIVE', 6250),
  _DemoCustomer('Vertex Energy', 'Energy', 'CHURNED', 3000),
  _DemoCustomer('Northwind Labs', 'Biotech', 'ACTIVE', 15400),
  _DemoCustomer('Lumen Robotics', 'Manufacturing', 'PROSPECT', 8700),
  _DemoCustomer('Summit Foods', 'CPG', 'ACTIVE', 11200),
];

class CrmScreen extends ConsumerStatefulWidget {
  const CrmScreen({super.key});

  @override
  ConsumerState<CrmScreen> createState() => _CrmScreenState();
}

class _CrmScreenState extends ConsumerState<CrmScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  String _query = '';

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

  List<_DemoCustomer> get _filtered {
    final q = _query.trim().toLowerCase();
    if (q.isEmpty) return _demoCustomers;
    return _demoCustomers
        .where(
          (c) =>
              c.name.toLowerCase().contains(q) ||
              c.industry.toLowerCase().contains(q),
        )
        .toList();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('CRM'),
        bottom: TabBar(
          controller: _tabs,
          tabs: const [
            Tab(text: 'Customers'),
            Tab(text: 'Leads'),
            Tab(text: 'Pipeline'),
          ],
        ),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: TextField(
              onChanged: (v) => setState(() => _query = v),
              decoration: const InputDecoration(
                hintText: 'Search customers…',
                prefixIcon: Icon(Icons.search),
                isDense: true,
              ),
            ),
          ),
          Expanded(
            child: TabBarView(
              controller: _tabs,
              children: [
                _CustomersTab(customers: _filtered),
                const _LeadsTab(),
                const _PipelineTab(),
              ],
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {},
        icon: const Icon(Icons.person_add_alt_1),
        label: const Text('Add'),
      ),
    );
  }
}

class _CustomersTab extends StatelessWidget {
  const _CustomersTab({required this.customers});
  final List<_DemoCustomer> customers;

  @override
  Widget build(BuildContext context) {
    final totalMrr = customers.fold<double>(0, (s, c) => s + c.mrr);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: KpiCard(
                label: 'Accounts',
                value: '${customers.length}',
                icon: Icons.business,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: KpiCard(
                label: 'MRR',
                value: Formatters.currency(totalMrr),
                delta: '+5.1%',
                trend: 'up',
                icon: Icons.attach_money,
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        ...customers.asMap().entries.map(
          (entry) {
            final c = entry.value;
            return Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: ListTile(
                leading: CircleAvatar(
                  backgroundColor: Theme.of(context).colorScheme.primaryContainer,
                  child: Text(Formatters.initials(c.name)),
                ),
                title: Text(c.name),
                subtitle: Text('${c.industry} · ${Formatters.currency(c.mrr)} MRR'),
                trailing: StatusChip(status: c.status),
                onTap: () => context.push('/crm/customers/cust-${entry.key + 1}'),
              ),
            );
          },
        ),
      ],
    );
  }
}

class _LeadsTab extends StatelessWidget {
  const _LeadsTab();

  static const leads = [
    ('Northwind Expansion', 'Qualified', 48000),
    ('Cedar Schools Upsell', 'Proposal', 22000),
    ('Brightline Pilot', 'New', 15000),
    ('Summit Foods Renewal', 'Negotiation', 36000),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: leads.length,
      separatorBuilder: (_, __) => const SizedBox(height: 8),
      itemBuilder: (context, i) {
        final (title, stage, value) = leads[i];
        return Card(
          child: ListTile(
            title: Text(title),
            subtitle: Text(Formatters.currency(value)),
            trailing: StatusChip(status: stage),
          ),
        );
      },
    );
  }
}

class _PipelineTab extends StatelessWidget {
  const _PipelineTab();

  static const stages = [
    ('Discovery', 3, 120000),
    ('Qualified', 5, 340000),
    ('Proposal', 4, 280000),
    ('Negotiation', 2, 190000),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: stages.length,
      separatorBuilder: (_, __) => const SizedBox(height: 8),
      itemBuilder: (context, i) {
        final (name, count, value) = stages[i];
        return Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(name, style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 4),
                      Text('$count deals'),
                    ],
                  ),
                ),
                Text(
                  Formatters.currency(value),
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}
