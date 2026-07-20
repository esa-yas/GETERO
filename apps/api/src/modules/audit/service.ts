import type { PrismaClient } from '../../lib/prisma.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type { auditQuerySchema } from './schemas.js';

export class AuditService {
  constructor(private readonly prisma: PrismaClient) {}

  async list(organizationId: string, query: z.infer<typeof auditQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      ...(query.action ? { action: query.action } : {}),
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.entityId ? { entityId: query.entityId } : {}),
      ...(query.userId ? { userId: query.userId } : {}),
      ...(query.from || query.to
        ? {
            createdAt: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(query.to) } : {}),
            },
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.auditLog.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }
}
