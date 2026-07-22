import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../data/repositories/search_repository.dart';
import '../../shared/models/search_hit.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/section_header.dart';

/// Local demo hits for offline search UX.
SearchResults _demoSearch(String query) {
  final q = query.toLowerCase();
  const all = [
    SearchHit(type: 'customer', id: 'c1', title: 'Harbor Logistics', subtitle: 'Logistics', url: '/crm'),
    SearchHit(type: 'customer', id: 'c2', title: 'Polaris Retail', subtitle: 'Retail', url: '/crm'),
    SearchHit(type: 'deal', id: 'd1', title: 'Cedar Schools Upsell', subtitle: 'Negotiation', url: '/crm'),
    SearchHit(type: 'employee', id: 'e1', title: 'Priya Shah', subtitle: 'Sales Director', url: '/hr'),
    SearchHit(type: 'project', id: 'p1', title: 'HRIS Migration', subtitle: 'At risk', url: '/projects'),
    SearchHit(type: 'course', id: 'co1', title: 'Security Foundations', subtitle: 'Mandatory', url: '/education'),
    SearchHit(type: 'invoice', id: 'i1', title: 'INV-2026-1042', subtitle: 'Paid', url: '/billing'),
  ];
  final hits = all
      .where(
        (h) =>
            h.title.toLowerCase().contains(q) ||
            (h.subtitle?.toLowerCase().contains(q) ?? false) ||
            h.type.contains(q),
      )
      .toList(growable: false);
  return SearchResults(
    query: query,
    total: hits.length,
    groups: hits.isEmpty
        ? const []
        : [
            SearchGroup(type: 'mixed', count: hits.length, hits: hits),
          ],
  );
}

class SearchScreen extends ConsumerStatefulWidget {
  const SearchScreen({super.key});

  @override
  ConsumerState<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends ConsumerState<SearchScreen> {
  final _controller = TextEditingController();
  Timer? _debounce;
  SearchResults? _results;
  bool _loading = false;
  bool _usingDemo = false;
  String _lastQuery = '';

  static const _recent = [
    'Harbor Logistics',
    'HRIS Migration',
    'invoice',
    'Priya Shah',
  ];

  @override
  void initState() {
    super.initState();
    _controller.addListener(_onQueryChanged);
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _onQueryChanged() {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 350), () {
      _runSearch(_controller.text.trim());
    });
  }

  Future<void> _runSearch(String query) async {
    if (query.isEmpty) {
      setState(() {
        _results = null;
        _loading = false;
        _lastQuery = '';
      });
      return;
    }

    setState(() {
      _loading = true;
      _lastQuery = query;
    });

    final repo = ref.read(searchRepositoryProvider);
    final result = await repo.search(query);

    if (!mounted || _lastQuery != query) return;

    result.when(
      success: (data) {
        if (data.total > 0) {
          _results = data;
          _usingDemo = false;
        } else {
          _results = _demoSearch(query);
          _usingDemo = true;
        }
      },
      failure: (_) {
        _results = _demoSearch(query);
        _usingDemo = true;
      },
    );

    setState(() => _loading = false);
  }

  IconData _iconFor(SearchHit hit) {
    switch (hit.iconHint) {
      case IconHint.customer:
        return Icons.business_outlined;
      case IconHint.lead:
        return Icons.person_search_outlined;
      case IconHint.deal:
        return Icons.handshake_outlined;
      case IconHint.employee:
        return Icons.badge_outlined;
      case IconHint.project:
        return Icons.view_kanban_outlined;
      case IconHint.course:
        return Icons.school_outlined;
      case IconHint.invoice:
        return Icons.receipt_long_outlined;
      case IconHint.file:
        return Icons.insert_drive_file_outlined;
      case IconHint.unknown:
        return Icons.search;
    }
  }

  void _openHit(SearchHit hit) {
    final path = hit.url.split('?').first;
    if (path.startsWith('/')) {
      context.go(path);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final results = _results;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Search'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(72),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
            child: TextField(
              controller: _controller,
              autofocus: true,
              decoration: InputDecoration(
                hintText: 'Search customers, deals, projects…',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _controller.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear),
                        onPressed: () {
                          _controller.clear();
                          setState(() => _results = null);
                        },
                      )
                    : null,
              ),
            ),
          ),
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : results == null
              ? ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    SectionHeader(title: 'Recent searches', padding: EdgeInsets.zero),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: _recent.map((term) {
                        return ActionChip(
                          label: Text(term),
                          onPressed: () {
                            _controller.text = term;
                            _runSearch(term);
                          },
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 24),
                    SectionHeader(
                      title: 'Quick links',
                      subtitle: 'Jump to a module',
                      padding: EdgeInsets.zero,
                    ),
                    const SizedBox(height: 8),
                    ...[
                      ('CRM', Icons.people_outline, '/crm'),
                      ('Projects', Icons.view_kanban_outlined, '/projects'),
                      ('Billing', Icons.receipt_long_outlined, '/billing'),
                      ('AI Assistant', Icons.auto_awesome_outlined, '/ai'),
                    ].map(
                      (row) => Card(
                        margin: const EdgeInsets.only(bottom: 8),
                        child: ListTile(
                          leading: Icon(row.$2, color: AppTheme.teal),
                          title: Text(row.$1),
                          trailing: const Icon(Icons.chevron_right),
                          onTap: () => context.go(row.$3),
                        ),
                      ),
                    ),
                  ],
                )
              : results.total == 0
                  ? EmptyState(
                      title: 'No results',
                      subtitle: 'Try a different keyword or check spelling.',
                      icon: Icons.search_off_outlined,
                    )
                  : ListView(
                      padding: const EdgeInsets.all(16),
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                '${results.total} result${results.total == 1 ? '' : 's'} for “$_lastQuery”',
                                style: theme.textTheme.bodyMedium?.copyWith(
                                  color: theme.colorScheme.onSurface.withValues(alpha: 0.7),
                                ),
                              ),
                            ),
                            if (_usingDemo)
                              Chip(
                                label: const Text('Demo', style: TextStyle(fontSize: 11)),
                                backgroundColor: AppTheme.teal.withValues(alpha: 0.12),
                                side: BorderSide.none,
                                visualDensity: VisualDensity.compact,
                              ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        ...results.flatHits.map(
                          (hit) => Card(
                            margin: const EdgeInsets.only(bottom: 8),
                            child: ListTile(
                              leading: CircleAvatar(
                                backgroundColor: AppTheme.teal.withValues(alpha: 0.12),
                                child: Icon(_iconFor(hit), color: AppTheme.teal, size: 20),
                              ),
                              title: Text(hit.title),
                              subtitle: Text(
                                [hit.subtitle, hit.type].whereType<String>().join(' · '),
                              ),
                              trailing: const Icon(Icons.chevron_right),
                              onTap: () => _openHit(hit),
                            ),
                          ),
                        ),
                      ],
                    ),
    );
  }
}
