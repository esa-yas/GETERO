import { z } from 'zod';

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(200),
  types: z.string().optional(), // comma-separated entity types
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;

export const SEARCHABLE_TYPES = [
  'customer',
  'lead',
  'deal',
  'project',
  'task',
  'course',
  'employee',
  'document',
] as const;

export type SearchableType = (typeof SEARCHABLE_TYPES)[number];
