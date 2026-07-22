import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });

export const fileListSchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
});

export const registerFileSchema = z.object({
  name: z.string().min(1).max(500),
  mimeType: z.string().max(200).optional(),
  sizeBytes: z.number().int().nonnegative().default(0),
  entityType: z.string().max(100).optional(),
  entityId: z.string().max(100).optional(),
  checksum: z.string().max(128).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const downloadUrlSchema = z.object({
  expiresInSeconds: z.number().int().min(60).max(86400).default(900),
});
