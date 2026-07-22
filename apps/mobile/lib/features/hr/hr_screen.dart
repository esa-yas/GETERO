import 'package:flutter/material.dart';
import '../../core/utils/formatters.dart';
import '../../shared/widgets/filter_chips.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/search_field.dart';
import '../../shared/widgets/status_chip.dart';

class HrScreen extends StatefulWidget {
  const HrScreen({super.key});

  @override
  State<HrScreen> createState() => _HrScreenState();
}

class _HrScreenState extends State<HrScreen> with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  String _peopleQuery = '';
  String _deptFilter = 'ALL';

  static const deptFilters = [
    FilterChipOption(value: 'ALL', label: 'All'),
    FilterChipOption(value: 'Revenue', label: 'Revenue'),
    FilterChipOption(value: 'Product', label: 'Product'),
    FilterChipOption(value: 'People', label: 'People'),
    FilterChipOption(value: 'Finance', label: 'Finance'),
  ];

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
    return Scaffold(
      appBar: AppBar(
        title: const Text('HR'),
        bottom: TabBar(
          controller: _tabs,
          tabs: const [
            Tab(text: 'People'),
            Tab(text: 'Leave'),
            Tab(text: 'Reviews'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabs,
        children: [
          _PeopleTab(
            query: _peopleQuery,
            deptFilter: _deptFilter,
            onQueryChanged: (v) => setState(() => _peopleQuery = v),
            onDeptChanged: (v) => setState(() => _deptFilter = v),
          ),
          const _LeaveTab(),
          const _ReviewsTab(),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {},
        icon: const Icon(Icons.person_add_alt_1),
        label: const Text('Add person'),
      ),
    );
  }
}

class _PeopleTab extends StatelessWidget {
  const _PeopleTab({
    required this.query,
    required this.deptFilter,
    required this.onQueryChanged,
    required this.onDeptChanged,
  });

  final String query;
  final String deptFilter;
  final ValueChanged<String> onQueryChanged;
  final ValueChanged<String> onDeptChanged;

  static const people = [
    ('Priya Shah', 'VP Sales', 'Revenue', 'ACTIVE'),
    ('Ava Thompson', 'Head of People', 'People', 'ACTIVE'),
    ('Marcus Li', 'Engineering Lead', 'Product', 'ACTIVE'),
    ('Sam Okonkwo', 'Account Executive', 'Revenue', 'ON_LEAVE'),
    ('Daniel Cho', 'Product Designer', 'Product', 'ACTIVE'),
    ('Fatima Noor', 'CFO', 'Finance', 'ACTIVE'),
  ];

  List<(String, String, String, String)> get _filtered {
    final q = query.trim().toLowerCase();
    return people.where((p) {
      if (deptFilter != 'ALL' && p.$3 != deptFilter) return false;
      if (q.isEmpty) return true;
      return p.$1.toLowerCase().contains(q) || p.$2.toLowerCase().contains(q);
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SearchField(hintText: 'Search people…', onChanged: onQueryChanged),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
          child: FilterChips(
            options: _HrScreenState.deptFilters,
            selected: deptFilter,
            onSelected: onDeptChanged,
          ),
        ),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const Row(
                children: [
                  Expanded(
                    child: KpiCard(label: 'Headcount', value: '218', delta: '+4', trend: 'up'),
                  ),
                  SizedBox(width: 10),
                  Expanded(
                    child: KpiCard(label: 'On leave', value: '6', trend: 'flat'),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              ..._filtered.map(
                (p) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    leading: CircleAvatar(child: Text(Formatters.initials(p.$1))),
                    title: Text(p.$1),
                    subtitle: Text('${p.$2} · ${p.$3}'),
                    trailing: StatusChip(status: p.$4),
                    onTap: () {},
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _LeaveTab extends StatelessWidget {
  const _LeaveTab();

  static const requests = [
    ('Sam Okonkwo', 'Vacation', 'Jul 20 – Jul 28', 'PENDING', 5),
    ('Leah Kim', 'Sick', 'Jul 18 – Jul 19', 'APPROVED', 2),
    ('Omar Hassan', 'Personal', 'Aug 1 – Aug 2', 'PENDING', 2),
    ('Priya Shah', 'Parental', 'Sep 1 – Nov 30', 'APPROVED', 90),
  ];

  @override
  Widget build(BuildContext context) {
    final pending = requests.where((r) => r.$4 == 'PENDING').length;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: KpiCard(label: 'Pending', value: '$pending', icon: Icons.pending_actions),
            ),
            const SizedBox(width: 10),
            const Expanded(
              child: KpiCard(label: 'Approved (30d)', value: '12', trend: 'up', delta: '+2'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        ...requests.map(
          (r) => Card(
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              title: Text(r.$1),
              subtitle: Text('${r.$2} · ${r.$3} · ${r.$5} days'),
              trailing: StatusChip(status: r.$4),
              onTap: () {},
            ),
          ),
        ),
      ],
    );
  }
}

class _ReviewsTab extends StatelessWidget {
  const _ReviewsTab();

  static const reviews = [
    ('Marcus Li', 'H1 2026', 4.5, 'SUBMITTED'),
    ('Daniel Cho', 'H1 2026', 4.2, 'CALIBRATED'),
    ('Sam Okonkwo', 'H1 2026', 3.8, 'DRAFT'),
    ('Ava Thompson', 'H1 2026', 4.7, 'COMPLETE'),
  ];

  @override
  Widget build(BuildContext context) {
    final draft = reviews.where((r) => r.$4 == 'DRAFT').length;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: KpiCard(label: 'Cycle', value: 'H1 2026', icon: Icons.event_note_outlined),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: KpiCard(label: 'Drafts', value: '$draft', trend: 'down', delta: 'Due Jul 31'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        ...reviews.map(
          (r) => Card(
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              title: Text(r.$1),
              subtitle: Text('${r.$2} · ${r.$3} / 5.0'),
              trailing: StatusChip(status: r.$4),
              onTap: () {},
            ),
          ),
        ),
      ],
    );
  }
}
