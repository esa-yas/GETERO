import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/filter_chips.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/search_field.dart';
import '../../shared/widgets/section_header.dart';
import '../../shared/widgets/status_chip.dart';

class EducationScreen extends StatefulWidget {
  const EducationScreen({super.key});

  @override
  State<EducationScreen> createState() => _EducationScreenState();
}

class _EducationScreenState extends State<EducationScreen> {
  String _query = '';
  String _levelFilter = 'ALL';

  static const courses = [
    ('Enterprise Security Foundations', 'Security', 'BEGINNER', 1240, 0.82),
    ('Sales Methodology 2026', 'Revenue', 'INTERMEDIATE', 860, 0.71),
    ('Leadership Essentials', 'People', 'ADVANCED', 420, 0.64),
    ('Data Literacy for Managers', 'Analytics', 'INTERMEDIATE', 530, 0.58),
    ('Customer Success Playbook', 'Revenue', 'BEGINNER', 910, 0.77),
    ('Flutter Mobile Patterns', 'Engineering', 'ADVANCED', 210, 0.69),
  ];

  static const levelFilters = [
    FilterChipOption(value: 'ALL', label: 'All'),
    FilterChipOption(value: 'BEGINNER', label: 'Beginner'),
    FilterChipOption(value: 'INTERMEDIATE', label: 'Intermediate'),
    FilterChipOption(value: 'ADVANCED', label: 'Advanced'),
  ];

  List<(String, String, String, int, double)> get _filtered {
    final q = _query.trim().toLowerCase();
    return courses.where((c) {
      final (title, category, level, _, _) = c;
      if (_levelFilter != 'ALL' && level != _levelFilter) return false;
      if (q.isEmpty) return true;
      return title.toLowerCase().contains(q) || category.toLowerCase().contains(q);
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Learning'),
        actions: [
          IconButton(
            icon: const Icon(Icons.auto_awesome_outlined),
            tooltip: 'AI Tutor',
            onPressed: () => context.push('/ai'),
          ),
        ],
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SearchField(
            hintText: 'Search courses…',
            onChanged: (v) => setState(() => _query = v),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
            child: FilterChips(
              options: levelFilters,
              selected: _levelFilter,
              onSelected: (v) => setState(() => _levelFilter = v),
            ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
              children: [
                const Row(
                  children: [
                    Expanded(
                      child: KpiCard(label: 'Completion', value: '76%', delta: '+3.2%', trend: 'up'),
                    ),
                    SizedBox(width: 10),
                    Expanded(
                      child: KpiCard(label: 'Active learners', value: '1,842', trend: 'up', delta: '+48'),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                SectionHeader(
                  title: 'Your courses',
                  subtitle: '${_filtered.length} available',
                  actionLabel: 'Catalog',
                  onAction: () {},
                ),
                if (_filtered.isEmpty)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 32),
                    child: Center(
                      child: Text(
                        'No courses match your filters',
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: Theme.of(context).colorScheme.onSurface.withValues(alpha: 0.6),
                            ),
                      ),
                    ),
                  )
                else
                  ..._filtered.map((c) {
                    final (title, category, level, enrolled, completion) = c;
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(12),
                        onTap: () {},
                        child: Padding(
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(title, style: Theme.of(context).textTheme.titleMedium),
                                  ),
                                  StatusChip(status: level),
                                ],
                              ),
                              const SizedBox(height: 6),
                              Text(
                                '$category · $enrolled enrolled',
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                              const SizedBox(height: 10),
                              LinearProgressIndicator(
                                value: completion,
                                minHeight: 6,
                                borderRadius: BorderRadius.circular(4),
                                color: AppTheme.teal,
                              ),
                              const SizedBox(height: 4),
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text('${(completion * 100).round()}% complete'),
                                  Text(
                                    completion >= 1.0 ? 'Review' : 'Continue',
                                    style: TextStyle(
                                      color: AppTheme.teal,
                                      fontWeight: FontWeight.w600,
                                      fontSize: Theme.of(context).textTheme.labelLarge?.fontSize,
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  }),
                const SizedBox(height: 8),
                Card(
                  color: AppTheme.teal.withValues(alpha: 0.08),
                  child: ListTile(
                    leading: Icon(Icons.school_outlined, color: AppTheme.teal),
                    title: const Text('Recommended path'),
                    subtitle: const Text('Security Foundations → CRM Playbook → Leadership'),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () {},
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
