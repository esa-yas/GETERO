import 'package:flutter/material.dart';
import '../../core/utils/date_utils.dart';
import '../../core/utils/money_utils.dart';
import '../../shared/widgets/filter_chips.dart';
import '../../shared/widgets/kpi_card.dart';
import '../../shared/widgets/section_header.dart';

class AnalyticsScreen extends StatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  State<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends State<AnalyticsScreen> {
  String _period = '7M';

  static const periodFilters = [
    FilterChipOption(value: '3M', label: '3M'),
    FilterChipOption(value: '7M', label: '7M'),
    FilterChipOption(value: '12M', label: '12M'),
    FilterChipOption(value: 'YTD', label: 'YTD'),
  ];

  static const revenue = [
    ('Jan', 480),
    ('Feb', 510),
    ('Mar', 495),
    ('Apr', 540),
    ('May', 580),
    ('Jun', 605),
    ('Jul', 620),
  ];

  @override
  Widget build(BuildContext context) {
    final max = revenue.map((e) => e.$2).reduce((a, b) => a > b ? a : b);
    final latest = revenue.last.$2 * 1000.0;
    final previous = revenue[revenue.length - 2].$2 * 1000.0;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Analytics'),
        actions: [
          IconButton(icon: const Icon(Icons.download_outlined), onPressed: () {}),
          IconButton(icon: const Icon(Icons.share_outlined), onPressed: () {}),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          FilterChips(
            options: periodFilters,
            selected: _period,
            onSelected: (v) => setState(() => _period = v),
          ),
          const SizedBox(height: 12),
          Text(
            'Updated ${DateUtils.formatRelative(DateTime.now().subtract(const Duration(hours: 2)))}',
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: Theme.of(context).colorScheme.onSurface.withValues(alpha: 0.55),
                ),
          ),
          const SizedBox(height: 16),
          const Row(
            children: [
              Expanded(
                child: KpiCard(
                  label: 'MRR',
                  value: '\$62.4k',
                  delta: '+5.1%',
                  trend: 'up',
                ),
              ),
              SizedBox(width: 10),
              Expanded(
                child: KpiCard(
                  label: 'ARR',
                  value: '\$748.8k',
                  delta: '+11.4%',
                  trend: 'up',
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          const Row(
            children: [
              Expanded(
                child: KpiCard(
                  label: 'Win rate',
                  value: '28%',
                  delta: '-2.1%',
                  trend: 'down',
                ),
              ),
              SizedBox(width: 10),
              Expanded(
                child: KpiCard(
                  label: 'NPS',
                  value: '54',
                  delta: '+3',
                  trend: 'up',
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('MoM change', style: Theme.of(context).textTheme.labelMedium),
                        const SizedBox(height: 4),
                        Text(
                          MoneyUtils.formatDelta(latest - previous),
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                fontWeight: FontWeight.w600,
                                color: latest >= previous
                                    ? Colors.green.shade400
                                    : Colors.red.shade400,
                              ),
                        ),
                      ],
                    ),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Period', style: Theme.of(context).textTheme.labelMedium),
                        const SizedBox(height: 4),
                        Text(_period, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w600)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),
          SectionHeader(title: 'Revenue trend', subtitle: 'Monthly recurring revenue (\$k)'),
          const SizedBox(height: 12),
          SizedBox(
            height: 180,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                for (final (label, value) in revenue)
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 4),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          Expanded(
                            child: Align(
                              alignment: Alignment.bottomCenter,
                              child: FractionallySizedBox(
                                heightFactor: value / max,
                                widthFactor: 1,
                                child: DecoratedBox(
                                  decoration: BoxDecoration(
                                    color: Theme.of(context).colorScheme.primary.withValues(alpha: 0.75),
                                    borderRadius: const BorderRadius.vertical(top: Radius.circular(6)),
                                  ),
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(label, style: Theme.of(context).textTheme.labelSmall),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          SectionHeader(title: 'Module health', subtitle: 'Adoption score by module'),
          const SizedBox(height: 8),
          ...[
            ('CRM', 0.92),
            ('HR', 0.88),
            ('Projects', 0.81),
            ('Learning', 0.76),
            ('AI', 0.94),
          ].map(
            (row) => Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                title: Text(row.$1),
                subtitle: LinearProgressIndicator(
                  value: row.$2,
                  minHeight: 6,
                  borderRadius: BorderRadius.circular(4),
                ),
                trailing: Text('${(row.$2 * 100).round()}%'),
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: ListTile(
              leading: const Icon(Icons.insights_outlined),
              title: const Text('Export full report'),
              subtitle: const Text('PDF or CSV · scheduled delivery'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () {},
            ),
          ),
        ],
      ),
    );
  }
}
