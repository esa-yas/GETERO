/**
 * Typed filter/query builder for Prisma-style where clauses.
 * Supports composable AND/OR groups, field operators, and safe serialization.
 */

export type FilterOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in'
  | 'nin'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'between'
  | 'isNull'
  | 'isNotNull';

export interface FieldFilter<T = unknown> {
  field: string;
  operator: FilterOperator;
  value?: T;
  values?: T[];
  caseInsensitive?: boolean;
}

export interface FilterGroup {
  logic: 'and' | 'or';
  filters: Array<FieldFilter | FilterGroup>;
}

export interface SortSpec {
  field: string;
  direction: 'asc' | 'desc';
}

export interface QuerySpec {
  filters?: FilterGroup | FieldFilter[];
  sort?: SortSpec[];
  page?: number;
  limit?: number;
  fields?: string[];
  search?: { fields: string[]; term: string };
}

export type WhereClause = Record<string, unknown>;

const TEXT_OPERATORS: FilterOperator[] = ['contains', 'startsWith', 'endsWith'];

function isFilterGroup(item: FieldFilter | FilterGroup): item is FilterGroup {
  return 'logic' in item && 'filters' in item;
}

function buildFieldCondition(filter: FieldFilter): WhereClause {
  const { field, operator, value, values, caseInsensitive = true } = filter;
  const textMode = caseInsensitive && TEXT_OPERATORS.includes(operator) ? { mode: 'insensitive' } : {};

  switch (operator) {
    case 'eq':
      return { [field]: value };
    case 'neq':
      return { [field]: { not: value } };
    case 'gt':
      return { [field]: { gt: value } };
    case 'gte':
      return { [field]: { gte: value } };
    case 'lt':
      return { [field]: { lt: value } };
    case 'lte':
      return { [field]: { lte: value } };
    case 'in':
      return { [field]: { in: values ?? (Array.isArray(value) ? value : [value]) } };
    case 'nin':
      return { [field]: { notIn: values ?? (Array.isArray(value) ? value : [value]) } };
    case 'contains':
      return { [field]: { contains: String(value ?? ''), ...textMode } };
    case 'startsWith':
      return { [field]: { startsWith: String(value ?? ''), ...textMode } };
    case 'endsWith':
      return { [field]: { endsWith: String(value ?? ''), ...textMode } };
    case 'between': {
      const arr = values ?? (Array.isArray(value) ? value : []);
      const [min, max] = arr;
      return { [field]: { gte: min, lte: max } };
    }
    case 'isNull':
      return { [field]: null };
    case 'isNotNull':
      return { [field]: { not: null } };
    default:
      return {};
  }
}

function buildGroup(group: FilterGroup): WhereClause {
  const parts = group.filters
    .map((f) => (isFilterGroup(f) ? buildGroup(f) : buildFieldCondition(f)))
    .filter((p) => Object.keys(p).length > 0);

  if (parts.length === 0) return {};
  if (parts.length === 1) return parts[0]!;
  return group.logic === 'or' ? { OR: parts } : { AND: parts };
}

/** Convert a QuerySpec into a Prisma-compatible where object. */
export function buildWhere(spec: QuerySpec, base: WhereClause = {}): WhereClause {
  const parts: WhereClause[] = [];
  if (Object.keys(base).length > 0) parts.push(base);

  if (spec.filters) {
    const group: FilterGroup = Array.isArray(spec.filters)
      ? { logic: 'and', filters: spec.filters }
      : spec.filters;
    const built = buildGroup(group);
    if (Object.keys(built).length > 0) parts.push(built);
  }

  if (spec.search?.term.trim()) {
    const term = spec.search.term.trim();
    const orClauses = spec.search.fields.map((field) =>
      buildFieldCondition({ field, operator: 'contains', value: term }),
    );
    parts.push({ OR: orClauses });
  }

  if (parts.length === 0) return {};
  if (parts.length === 1) return parts[0]!;
  return { AND: parts };
}

export function buildOrderBy(sort?: SortSpec[]): Record<string, 'asc' | 'desc'>[] {
  if (!sort?.length) return [{ createdAt: 'desc' }];
  return sort.map((s) => ({ [s.field]: s.direction }));
}

export function buildPagination(spec: QuerySpec): { skip: number; take: number; page: number; limit: number } {
  const page = Math.max(1, spec.page ?? 1);
  const limit = Math.min(100, Math.max(1, spec.limit ?? 20));
  return { skip: (page - 1) * limit, take: limit, page, limit };
}

export function buildSelect(fields?: string[]): Record<string, true> | undefined {
  if (!fields?.length) return undefined;
  return Object.fromEntries(fields.map((f) => [f, true as const]));
}

/** Fluent builder for ergonomic query construction in services. */
export class QueryBuilder {
  private spec: QuerySpec = {};
  private baseWhere: WhereClause = {};

  static create(base?: WhereClause): QueryBuilder {
    const qb = new QueryBuilder();
    if (base) qb.baseWhere = { ...base };
    return qb;
  }

  where(base: WhereClause): this {
    this.baseWhere = { ...this.baseWhere, ...base };
    return this;
  }

  filter(field: string, operator: FilterOperator, value?: unknown, values?: unknown[]): this {
    const list: FieldFilter[] = Array.isArray(this.spec.filters)
      ? [...this.spec.filters]
      : [];
    list.push({ field, operator, value, values });
    this.spec.filters = list;
    return this;
  }

  eq(field: string, value: unknown): this {
    return this.filter(field, 'eq', value);
  }

  in(field: string, values: unknown[]): this {
    return this.filter(field, 'in', undefined, values);
  }

  contains(field: string, value: string): this {
    return this.filter(field, 'contains', value);
  }

  between(field: string, min: unknown, max: unknown): this {
    return this.filter(field, 'between', undefined, [min, max]);
  }

  and(...groups: FilterGroup[]): this {
    this.spec.filters = { logic: 'and', filters: groups.flatMap((g) => g.filters) };
    return this;
  }

  or(...filters: FieldFilter[]): this {
    this.spec.filters = { logic: 'or', filters };
    return this;
  }

  search(fields: string[], term: string): this {
    this.spec.search = { fields, term };
    return this;
  }

  sort(field: string, direction: 'asc' | 'desc' = 'asc'): this {
    this.spec.sort = [...(this.spec.sort ?? []), { field, direction }];
    return this;
  }

  page(page: number, limit?: number): this {
    this.spec.page = page;
    if (limit !== undefined) this.spec.limit = limit;
    return this;
  }

  select(...fields: string[]): this {
    this.spec.fields = fields;
    return this;
  }

  build(): {
    where: WhereClause;
    orderBy: Record<string, 'asc' | 'desc'>[];
    skip: number;
    take: number;
    page: number;
    limit: number;
    select?: Record<string, true>;
  } {
    const { skip, take, page, limit } = buildPagination(this.spec);
    return {
      where: buildWhere(this.spec, this.baseWhere),
      orderBy: buildOrderBy(this.spec.sort),
      skip,
      take,
      page,
      limit,
      select: buildSelect(this.spec.fields),
    };
  }
}

/** Parse URL search params into a QuerySpec (for list endpoints). */
export function parseQueryParams(params: Record<string, string | string[] | undefined>): QuerySpec {
  const spec: QuerySpec = {};
  const page = params.page ? Number(params.page) : undefined;
  const limit = params.limit ? Number(params.limit) : undefined;
  if (page) spec.page = page;
  if (limit) spec.limit = limit;

  const sortBy = typeof params.sortBy === 'string' ? params.sortBy : undefined;
  const sortOrder = params.sortOrder === 'asc' || params.sortOrder === 'desc' ? params.sortOrder : 'desc';
  if (sortBy) spec.sort = [{ field: sortBy, direction: sortOrder }];

  const q = typeof params.q === 'string' ? params.q : undefined;
  const searchFields =
    typeof params.searchFields === 'string' ? params.searchFields.split(',') : ['name'];
  if (q) spec.search = { fields: searchFields, term: q };

  return spec;
}

/** Merge two where clauses with AND semantics. */
export function mergeWhere(a: WhereClause, b: WhereClause): WhereClause {
  if (Object.keys(a).length === 0) return b;
  if (Object.keys(b).length === 0) return a;
  return { AND: [a, b] };
}

/** Strip undefined/null entries from a plain object (for clean JSON). */
export function compactWhere(clause: WhereClause): WhereClause {
  const out: WhereClause = {};
  for (const [key, val] of Object.entries(clause)) {
    if (val === undefined) continue;
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      const nested = compactWhere(val as WhereClause);
      if (Object.keys(nested).length > 0) out[key] = nested;
    } else {
      out[key] = val;
    }
  }
  return out;
}

/** Validate that only allowed fields appear in filters (prevent injection via field names). */
export function assertAllowedFields(filters: FieldFilter[], allowed: Set<string>): void {
  for (const f of filters) {
    if (!allowed.has(f.field)) {
      throw new Error(`Disallowed filter field: ${f.field}`);
    }
  }
}

export function collectFieldFilters(group: FilterGroup | FieldFilter[]): FieldFilter[] {
  if (Array.isArray(group)) return group;
  const out: FieldFilter[] = [];
  for (const item of group.filters) {
    if (isFilterGroup(item)) out.push(...collectFieldFilters(item));
    else out.push(item);
  }
  return out;
}

/** Serialize QuerySpec to a stable cache key fragment. */
export function querySpecCacheKey(spec: QuerySpec): string {
  return JSON.stringify({
    f: spec.filters,
    s: spec.sort,
    p: spec.page,
    l: spec.limit,
    q: spec.search,
    fields: spec.fields,
  });
}
