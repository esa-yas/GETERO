/// Mirrors the API's offset pagination envelope: `{ data: [...], meta: {...} }`.
class PageMeta {
  const PageMeta({
    required this.page,
    required this.limit,
    required this.total,
    required this.totalPages,
    required this.hasNext,
    required this.hasPrev,
  });

  final int page;
  final int limit;
  final int total;
  final int totalPages;
  final bool hasNext;
  final bool hasPrev;

  factory PageMeta.fromJson(Map<String, dynamic> json) => PageMeta(
        page: (json['page'] as num?)?.toInt() ?? 1,
        limit: (json['limit'] as num?)?.toInt() ?? 20,
        total: (json['total'] as num?)?.toInt() ?? 0,
        totalPages: (json['totalPages'] as num?)?.toInt() ?? 1,
        hasNext: json['hasNext'] as bool? ?? false,
        hasPrev: json['hasPrev'] as bool? ?? false,
      );

  static const empty = PageMeta(
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  );
}

class Paginated<T> {
  const Paginated({required this.data, required this.meta});

  final List<T> data;
  final PageMeta meta;

  bool get isEmpty => data.isEmpty;
  int get length => data.length;

  factory Paginated.fromJson(
    Map<String, dynamic> json,
    T Function(Map<String, dynamic>) fromJson,
  ) {
    final rawData = json['data'];
    final items = <T>[];
    if (rawData is List) {
      for (final item in rawData) {
        if (item is Map<String, dynamic>) items.add(fromJson(item));
      }
    }
    final meta = json['meta'];
    return Paginated(
      data: items,
      meta: meta is Map<String, dynamic> ? PageMeta.fromJson(meta) : PageMeta.empty,
    );
  }

  static Paginated<T> empty<T>() => Paginated<T>(data: const [], meta: PageMeta.empty);
}
