import type { PrismaClient } from '@getero/database';
import { SEARCHABLE_TYPES, type SearchableType } from './schemas.js';

export interface SearchHit {
  type: SearchableType;
  id: string;
  title: string;
  subtitle?: string;
  url: string;
}

export interface SearchResults {
  query: string;
  total: number;
  groups: Array<{ type: SearchableType; count: number; hits: SearchHit[] }>;
}

export class SearchService {
  constructor(private readonly prisma: PrismaClient) {}

  async search(
    organizationId: string,
    q: string,
    limit: number,
    types?: string,
  ): Promise<SearchResults> {
    const requested = new Set<SearchableType>(
      types
        ? (types.split(',').map((t) => t.trim()).filter(Boolean) as SearchableType[])
        : [...SEARCHABLE_TYPES],
    );
    const contains = { contains: q, mode: 'insensitive' as const };

    const tasks: Array<Promise<{ type: SearchableType; hits: SearchHit[] }>> = [];

    if (requested.has('customer')) {
      tasks.push(
        this.prisma.customer
          .findMany({
            where: { organizationId, deletedAt: null, OR: [{ name: contains }, { industry: contains }] },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'customer' as const,
            hits: rows.map((c) => ({
              type: 'customer' as const,
              id: c.id,
              title: c.name,
              subtitle: c.industry ?? undefined,
              url: `/crm/customers?id=${c.id}`,
            })),
          })),
      );
    }

    if (requested.has('lead')) {
      tasks.push(
        this.prisma.lead
          .findMany({
            where: { organizationId, OR: [{ title: contains }, { source: contains }] },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'lead' as const,
            hits: rows.map((l) => ({
              type: 'lead' as const,
              id: l.id,
              title: l.title,
              subtitle: l.status,
              url: `/crm/leads?id=${l.id}`,
            })),
          })),
      );
    }

    if (requested.has('deal')) {
      tasks.push(
        this.prisma.deal
          .findMany({
            where: { organizationId, name: contains },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'deal' as const,
            hits: rows.map((d) => ({
              type: 'deal' as const,
              id: d.id,
              title: d.name,
              subtitle: d.status,
              url: `/crm/pipeline?id=${d.id}`,
            })),
          })),
      );
    }

    if (requested.has('project')) {
      tasks.push(
        this.prisma.project
          .findMany({
            where: { organizationId, deletedAt: null, OR: [{ name: contains }, { description: contains }] },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'project' as const,
            hits: rows.map((p) => ({
              type: 'project' as const,
              id: p.id,
              title: p.name,
              subtitle: p.status,
              url: `/projects/${p.id}`,
            })),
          })),
      );
    }

    if (requested.has('task')) {
      tasks.push(
        this.prisma.task
          .findMany({
            where: { organizationId, title: contains },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'task' as const,
            hits: rows.map((t) => ({
              type: 'task' as const,
              id: t.id,
              title: t.title,
              subtitle: t.status,
              url: `/projects/${t.projectId}?task=${t.id}`,
            })),
          })),
      );
    }

    if (requested.has('course')) {
      tasks.push(
        this.prisma.course
          .findMany({
            where: { organizationId, deletedAt: null, OR: [{ title: contains }, { description: contains }] },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'course' as const,
            hits: rows.map((c) => ({
              type: 'course' as const,
              id: c.id,
              title: c.title,
              subtitle: c.status,
              url: `/education/courses/${c.id}`,
            })),
          })),
      );
    }

    if (requested.has('employee')) {
      tasks.push(
        this.prisma.employee
          .findMany({
            where: { organizationId, deletedAt: null, employeeNumber: contains },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'employee' as const,
            hits: rows.map((e) => ({
              type: 'employee' as const,
              id: e.id,
              title: e.employeeNumber ?? e.id,
              subtitle: e.status,
              url: `/hr/employees?id=${e.id}`,
            })),
          })),
      );
    }

    if (requested.has('document')) {
      tasks.push(
        this.prisma.knowledgeDocument
          .findMany({
            where: { organizationId, title: contains },
            take: limit,
            orderBy: { updatedAt: 'desc' },
          })
          .then((rows) => ({
            type: 'document' as const,
            hits: rows.map((d) => ({
              type: 'document' as const,
              id: d.id,
              title: d.title,
              subtitle: d.status,
              url: `/ai?document=${d.id}`,
            })),
          })),
      );
    }

    const settled = await Promise.all(tasks);
    const groups = settled
      .filter((g) => g.hits.length > 0)
      .map((g) => ({ type: g.type, count: g.hits.length, hits: g.hits }));
    const total = groups.reduce((sum, g) => sum + g.count, 0);
    return { query: q, total, groups };
  }
}
