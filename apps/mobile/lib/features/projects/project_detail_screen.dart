import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/utils/formatters.dart';
import '../../core/utils/money_utils.dart';
import '../../shared/models/project.dart';
import '../../shared/models/task.dart';
import '../../shared/widgets/app_scaffold.dart';
import '../../shared/widgets/filter_chips.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/section_header.dart';
import '../../shared/widgets/status_chip.dart';

/// Demo project detail until live API wiring lands on every screen.
Project get _demoProject => Project(
      id: 'proj-1',
      organizationId: 'org-1',
      name: 'Platform Reliability',
      code: 'PLAT-REL',
      description:
          'Improve uptime, reduce P95 latency, and ship SSO hardening for enterprise customers.',
      status: 'ACTIVE',
      startDate: DateTime(2026, 5, 1),
      endDate: DateTime(2026, 8, 15),
      budget: 240000,
      currency: 'USD',
      creatorId: 'user-marcus',
      createdAt: DateTime(2026, 4, 20),
      updatedAt: DateTime(2026, 7, 20),
    );

const _demoTasks = [
  Task(
    id: 't1',
    organizationId: 'org-1',
    projectId: 'proj-1',
    title: 'Implement token rotation for SSO',
    status: 'DONE',
    priority: 'HIGH',
    estimateHours: 16,
    dueDate: null,
  ),
  Task(
    id: 't2',
    organizationId: 'org-1',
    projectId: 'proj-1',
    title: 'Add Redis cache layer for session lookups',
    status: 'IN_REVIEW',
    priority: 'HIGH',
    estimateHours: 10,
  ),
  Task(
    id: 't3',
    organizationId: 'org-1',
    projectId: 'proj-1',
    title: 'Profile API gateway latency',
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    estimateHours: 8,
  ),
  Task(
    id: 't4',
    organizationId: 'org-1',
    projectId: 'proj-1',
    title: 'Update incident response runbook',
    status: 'TODO',
    priority: 'LOW',
    estimateHours: 4,
  ),
  Task(
    id: 't5',
    organizationId: 'org-1',
    projectId: 'proj-1',
    title: 'Load test staging cluster',
    status: 'DONE',
    priority: 'HIGH',
    estimateHours: 6,
  ),
];

class ProjectDetailScreen extends ConsumerStatefulWidget {
  const ProjectDetailScreen({super.key, this.projectId});

  final String? projectId;

  @override
  ConsumerState<ProjectDetailScreen> createState() => _ProjectDetailScreenState();
}

class _ProjectDetailScreenState extends ConsumerState<ProjectDetailScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  String _taskFilter = 'ALL';
  final Project _project = _demoProject;
  final List<Task> _tasks = _demoTasks;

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

  List<Task> get _filteredTasks {
    if (_taskFilter == 'ALL') return _tasks;
    return _tasks.where((t) => t.status == _taskFilter).toList();
  }

  int get _doneCount => _tasks.where((t) => t.status == 'DONE').length;

  double get _progress => _tasks.isEmpty ? 0 : _doneCount / _tasks.length;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final endDate = _project.endDate;
    final daysLeft = endDate != null ? DateUtils.daysBetween(DateTime.now(), endDate) : null;

    return AppScaffold(
      title: _project.name,
      showBack: true,
      onBack: () => context.pop(),
      actions: [
        IconButton(icon: const Icon(Icons.edit_outlined), onPressed: () {}),
        IconButton(icon: const Icon(Icons.more_vert), onPressed: () {}),
      ],
      bottom: TabBar(
        controller: _tabs,
        tabs: const [
          Tab(text: 'Overview'),
          Tab(text: 'Tasks'),
          Tab(text: 'Activity'),
        ],
      ),
      body: TabBarView(
        controller: _tabs,
        children: [
          _OverviewTab(
            project: _project,
            progress: _progress,
            doneCount: _doneCount,
            totalTasks: _tasks.length,
            daysLeft: daysLeft,
          ),
          _TasksTab(
            tasks: _filteredTasks,
            filter: _taskFilter,
            onFilterChanged: (v) => setState(() => _taskFilter = v),
          ),
          _ActivityTab(theme: theme),
        ],
      ),
    );
  }
}

class _OverviewTab extends StatelessWidget {
  const _OverviewTab({
    required this.project,
    required this.progress,
    required this.doneCount,
    required this.totalTasks,
    this.daysLeft,
  });

  final Project project;
  final double progress;
  final int doneCount;
  final int totalTasks;
  final int? daysLeft;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: KpiCard(
                label: 'Progress',
                value: '${(progress * 100).round()}%',
                icon: Icons.trending_up,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: KpiCard(
                label: 'Tasks done',
                value: '$doneCount / $totalTasks',
                icon: Icons.check_circle_outline,
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: KpiCard(
                label: 'Budget',
                value: MoneyUtils.format(project.budget ?? 0, currency: project.currency),
                icon: Icons.account_balance_wallet_outlined,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: KpiCard(
                label: 'Days left',
                value: daysLeft != null ? '$daysLeft' : '—',
                trend: daysLeft != null && daysLeft! < 14 ? 'down' : 'flat',
                icon: Icons.event_outlined,
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        project.name,
                        style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600),
                      ),
                    ),
                    StatusChip(status: project.status),
                  ],
                ),
                if (project.code != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    project.code!,
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: AppTheme.teal,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
                if (project.description != null) ...[
                  const SizedBox(height: 12),
                  Text(project.description!, style: theme.textTheme.bodyMedium),
                ],
                const SizedBox(height: 16),
                LinearProgressIndicator(
                  value: progress,
                  minHeight: 8,
                  borderRadius: BorderRadius.circular(4),
                ),
                const SizedBox(height: 12),
                _MetaRow(
                  icon: Icons.calendar_today_outlined,
                  label: 'Timeline',
                  value:
                      '${DateUtils.formatShort(project.startDate)} – ${DateUtils.formatShort(project.endDate)}',
                ),
                const SizedBox(height: 8),
                _MetaRow(
                  icon: Icons.update,
                  label: 'Updated',
                  value: DateUtils.formatRelative(project.updatedAt),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 20),
        const SectionHeader(title: 'Team', subtitle: '4 members'),
        ...['Marcus Li', 'Daniel Cho', 'Fatima Noor', 'Ava Thompson'].map(
          (name) => Card(
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: AppTheme.teal.withValues(alpha: 0.12),
                child: Text(Formatters.initials(name)),
              ),
              title: Text(name),
              subtitle: const Text('Contributor'),
              trailing: const Icon(Icons.chevron_right, size: 20),
              onTap: () {},
            ),
          ),
        ),
      ],
    );
  }
}

class _MetaRow extends StatelessWidget {
  const _MetaRow({required this.icon, required this.label, required this.value});

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Row(
      children: [
        Icon(icon, size: 16, color: theme.colorScheme.onSurface.withValues(alpha: 0.5)),
        const SizedBox(width: 8),
        Text('$label: ', style: theme.textTheme.bodySmall),
        Expanded(child: Text(value, style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.w500))),
      ],
    );
  }
}

class _TasksTab extends StatelessWidget {
  const _TasksTab({
    required this.tasks,
    required this.filter,
    required this.onFilterChanged,
  });

  final List<Task> tasks;
  final String filter;
  final ValueChanged<String> onFilterChanged;

  static const filters = [
    FilterChipOption(value: 'ALL', label: 'All'),
    FilterChipOption(value: 'TODO', label: 'To Do'),
    FilterChipOption(value: 'IN_PROGRESS', label: 'In Progress'),
    FilterChipOption(value: 'IN_REVIEW', label: 'In Review'),
    FilterChipOption(value: 'DONE', label: 'Done'),
  ];

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
          child: FilterChips(
            options: filters,
            selected: filter,
            onSelected: onFilterChanged,
          ),
        ),
        Expanded(
          child: ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: tasks.length,
            separatorBuilder: (_, __) => const SizedBox(height: 8),
            itemBuilder: (context, i) {
              final task = tasks[i];
              return Card(
                child: ListTile(
                  title: Text(task.title),
                  subtitle: Text(
                    [
                      if (task.estimateHours != null) '${task.estimateHours!.round()}h est.',
                      if (task.dueDate != null) 'Due ${DateUtils.formatShort(task.dueDate)}',
                    ].join(' · '),
                  ),
                  trailing: StatusChip(status: task.status),
                  onTap: () {},
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

class _ActivityTab extends StatelessWidget {
  const _ActivityTab({required this.theme});
  final ThemeData theme;

  static const activity = [
    ('Marcus Li', 'completed', 'Load test staging cluster', '2h ago'),
    ('Daniel Cho', 'moved to review', 'Redis cache layer', '5h ago'),
    ('Fatima Noor', 'commented', 'Budget reforecast approved', '1d ago'),
    ('Ava Thompson', 'added task', 'Security review sign-off', '2d ago'),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: activity.length,
      separatorBuilder: (_, __) => const SizedBox(height: 8),
      itemBuilder: (context, i) {
        final (actor, action, target, when) = activity[i];
        return Card(
          child: ListTile(
            leading: CircleAvatar(
              radius: 18,
              child: Text(Formatters.initials(actor), style: const TextStyle(fontSize: 12)),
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
