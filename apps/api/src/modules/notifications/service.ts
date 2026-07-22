import type { PrismaClient } from '../../lib/prisma.js';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import { mapNotification, mapNotificationListItem } from './mappers.js';
import type { listQuerySchema } from './schemas.js';

export class NotificationService {
  constructor(private readonly prisma: PrismaClient) {}

  async list(organizationId: string, userId: string, query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      userId,
      ...(query.unreadOnly ? { readAt: null as Date | null } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.channel ? { channel: query.channel } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.notification.count({ where }),
    ]);
    return buildOffsetPage(data.map(mapNotificationListItem), total, page, limit);
  }

  async markRead(organizationId: string, userId: string, id: string) {
    const row = await this.prisma.notification.findFirst({ where: { id, organizationId, userId } });
    if (!row) throw AppError.notFound('Notification not found');
    return mapNotification(
      await this.prisma.notification.update({
        where: { id },
        data: { readAt: new Date(), status: 'READ' },
      }),
    );
  }

  async markAllRead(organizationId: string, userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: { organizationId, userId, readAt: null },
      data: { readAt: new Date(), status: 'READ' },
    });
    return { success: true, updated: result.count };
  }
}
