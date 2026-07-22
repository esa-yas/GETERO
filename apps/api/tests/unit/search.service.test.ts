import { describe, expect, it, vi } from 'vitest';
import { SearchService } from '../../src/modules/search/service.js';
import {
  SEARCHABLE_TYPES,
  searchQuerySchema,
} from '../../src/modules/search/schemas.js';

describe('SEARCHABLE_TYPES', () => {
  it('lists all supported entity kinds', () => {
    expect(SEARCHABLE_TYPES).toEqual([
      'customer',
      'lead',
      'deal',
      'project',
      'task',
      'course',
      'employee',
      'document',
    ]);
  });

  it('has no duplicate entries', () => {
    expect(new Set(SEARCHABLE_TYPES).size).toBe(SEARCHABLE_TYPES.length);
  });
});

describe('searchQuerySchema', () => {
  it('accepts a minimal valid query', () => {
    const parsed = searchQuerySchema.parse({ q: 'acme' });
    expect(parsed).toEqual({ q: 'acme', limit: 10 });
  });

  it('coerces limit and caps at 50', () => {
    expect(searchQuerySchema.parse({ q: 'x', limit: '25' }).limit).toBe(25);
    expect(() => searchQuerySchema.parse({ q: 'x', limit: 51 })).toThrow();
  });

  it('rejects empty or oversized queries', () => {
    expect(() => searchQuerySchema.parse({ q: '' })).toThrow();
    expect(() => searchQuerySchema.parse({ q: 'a'.repeat(201) })).toThrow();
  });

  it('allows optional comma-separated types filter', () => {
    const parsed = searchQuerySchema.parse({ q: 'deal', types: 'customer,deal' });
    expect(parsed.types).toBe('customer,deal');
  });
});

describe('SearchService', () => {
  it('queries only requested entity types', async () => {
    const customerFindMany = vi.fn().mockResolvedValue([
      {
        id: 'cust-1',
        name: 'Acme Corp',
        industry: 'Manufacturing',
        updatedAt: new Date(),
      },
    ]);
    const leadFindMany = vi.fn().mockResolvedValue([]);

    const prisma = {
      customer: { findMany: customerFindMany },
      lead: { findMany: leadFindMany },
      deal: { findMany: vi.fn().mockResolvedValue([]) },
      project: { findMany: vi.fn().mockResolvedValue([]) },
      task: { findMany: vi.fn().mockResolvedValue([]) },
      course: { findMany: vi.fn().mockResolvedValue([]) },
      employee: { findMany: vi.fn().mockResolvedValue([]) },
      knowledgeDocument: { findMany: vi.fn().mockResolvedValue([]) },
    } as unknown as ConstructorParameters<typeof SearchService>[0];

    const service = new SearchService(prisma);
    const result = await service.search('org-1', 'acme', 5, 'customer');

    expect(customerFindMany).toHaveBeenCalledOnce();
    expect(leadFindMany).not.toHaveBeenCalled();
    expect(result.total).toBe(1);
    expect(result.groups[0]).toMatchObject({
      type: 'customer',
      count: 1,
      hits: [
        {
          type: 'customer',
          id: 'cust-1',
          title: 'Acme Corp',
          subtitle: 'Manufacturing',
          url: '/crm/customers?id=cust-1',
        },
      ],
    });
  });

  it('omits empty groups from the response', async () => {
    const prisma = {
      customer: { findMany: vi.fn().mockResolvedValue([]) },
      lead: { findMany: vi.fn().mockResolvedValue([]) },
      deal: { findMany: vi.fn().mockResolvedValue([]) },
      project: { findMany: vi.fn().mockResolvedValue([]) },
      task: { findMany: vi.fn().mockResolvedValue([]) },
      course: { findMany: vi.fn().mockResolvedValue([]) },
      employee: { findMany: vi.fn().mockResolvedValue([]) },
      knowledgeDocument: { findMany: vi.fn().mockResolvedValue([]) },
    } as unknown as ConstructorParameters<typeof SearchService>[0];

    const service = new SearchService(prisma);
    const result = await service.search('org-1', 'missing', 10);

    expect(result.total).toBe(0);
    expect(result.groups).toEqual([]);
  });
});
