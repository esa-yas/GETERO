import { z } from "zod";

export const searchEntityTypeSchema = z.enum([
  "customer",
  "lead",
  "deal",
  "employee",
  "project",
  "task",
  "course",
  "document",
  "invoice",
  "user",
  "notification",
  "file",
]);

export const searchHitSchema = z.object({
  id: z.string().min(1),
  entityType: searchEntityTypeSchema,
  title: z.string(),
  subtitle: z.string().nullable().optional(),
  url: z.string().optional(),
  score: z.number().min(0).max(1),
  highlights: z.array(
    z.object({
      field: z.string(),
      snippet: z.string(),
    }),
  ).default([]),
  metadata: z.record(z.unknown()).default({}),
});

export type SearchHit = z.infer<typeof searchHitSchema>;

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(500),
  types: z.array(searchEntityTypeSchema).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  fuzzy: z.coerce.boolean().default(true),
  filters: z.record(z.unknown()).optional(),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;

export const searchResponseSchema = z.object({
  query: z.string(),
  tookMs: z.number().nonnegative(),
  hits: z.array(searchHitSchema),
  facets: z.record(
    z.array(z.object({ value: z.string(), count: z.number().int().nonnegative() })),
  ).default({}),
  suggestions: z.array(z.string()).default([]),
});

export type SearchResponse = z.infer<typeof searchResponseSchema>;

export const searchIndexDocumentSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  entityType: searchEntityTypeSchema,
  title: z.string().min(1),
  body: z.string().default(""),
  tags: z.array(z.string()).default([]),
  metadata: z.record(z.unknown()).default({}),
  updatedAt: z.string().datetime(),
});

export type SearchIndexDocument = z.infer<typeof searchIndexDocumentSchema>;

export const searchReindexSchema = z.object({
  entityTypes: z.array(searchEntityTypeSchema).optional(),
  since: z.string().datetime().optional(),
  batchSize: z.number().int().min(10).max(1000).default(100),
});

export const recentSearchSchema = z.object({
  query: z.string(),
  searchedAt: z.string().datetime(),
  resultCount: z.number().int().nonnegative(),
});

export type RecentSearch = z.infer<typeof recentSearchSchema>;

export const savedSearchSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  name: z.string().min(1).max(100),
  query: searchQuerySchema,
  createdAt: z.string().datetime(),
});

export type SavedSearch = z.infer<typeof savedSearchSchema>;
