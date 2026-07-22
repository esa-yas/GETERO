import 'json_utils.dart';

/// A single result from the global tenant-scoped search API.
class SearchHit {
  const SearchHit({
    required this.type,
    required this.id,
    required this.title,
    this.subtitle,
    this.url = '',
  });

  final String type;
  final String id;
  final String title;
  final String? subtitle;
  final String url;

  IconHint get iconHint => IconHint.forType(type);

  factory SearchHit.fromJson(Map<String, dynamic> json) => SearchHit(
        type: json['type'] as String? ?? 'unknown',
        id: json['id'] as String? ?? '',
        title: json['title'] as String? ?? '',
        subtitle: json['subtitle'] as String?,
        url: json['url'] as String? ?? '',
      );
}

/// Grouped search results returned by `/api/v1/search`.
class SearchGroup {
  const SearchGroup({
    required this.type,
    required this.count,
    required this.hits,
  });

  final String type;
  final int count;
  final List<SearchHit> hits;

  factory SearchGroup.fromJson(Map<String, dynamic> json) {
    final raw = json['hits'] as List? ?? const [];
    return SearchGroup(
      type: json['type'] as String? ?? '',
      count: asInt(json['count']),
      hits: raw
          .whereType<Map<String, dynamic>>()
          .map(SearchHit.fromJson)
          .toList(growable: false),
    );
  }
}

class SearchResults {
  const SearchResults({
    required this.query,
    required this.total,
    required this.groups,
  });

  final String query;
  final int total;
  final List<SearchGroup> groups;

  List<SearchHit> get flatHits =>
      groups.expand((g) => g.hits).toList(growable: false);

  factory SearchResults.fromJson(Map<String, dynamic> json) {
    final raw = json['groups'] as List? ?? const [];
    return SearchResults(
      query: json['query'] as String? ?? '',
      total: asInt(json['total']),
      groups: raw
          .whereType<Map<String, dynamic>>()
          .map(SearchGroup.fromJson)
          .toList(growable: false),
    );
  }

  factory SearchResults.empty(String query) =>
      SearchResults(query: query, total: 0, groups: const []);
}

/// Maps searchable entity types to Material icons for list tiles.
enum IconHint {
  customer,
  lead,
  deal,
  employee,
  project,
  course,
  invoice,
  file,
  unknown;

  static IconHint forType(String type) {
    switch (type.toLowerCase()) {
      case 'customer':
        return IconHint.customer;
      case 'lead':
        return IconHint.lead;
      case 'deal':
        return IconHint.deal;
      case 'employee':
        return IconHint.employee;
      case 'project':
        return IconHint.project;
      case 'course':
        return IconHint.course;
      case 'invoice':
        return IconHint.invoice;
      case 'file':
        return IconHint.file;
      default:
        return IconHint.unknown;
    }
  }
}
