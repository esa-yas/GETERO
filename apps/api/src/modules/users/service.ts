import type { PrismaClient } from '../../lib/prisma.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type { listUsersQuerySchema } from './schemas.js';

export class UserService {
  constructor(private readonly prisma: PrismaClient) {}

  async listOrgUsers(organizationId: string, query: z.infer<typeof listUsersQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const memberships = await this.prisma.userRole.findMany({
      where: {
        organizationId,
        ...(query.search
          ? {
              user: {
                OR: [
                  { email: { contains: query.search, mode: 'insensitive' } },
                  { profile: { firstName: { contains: query.search, mode: 'insensitive' } } },
                  { profile: { lastName: { contains: query.search, mode: 'insensitive' } } },
                ],
              },
            }
          : {}),
      },
      include: {
        user: { include: { profile: true } },
        role: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: query.sortOrder },
    });

    const byUser = new Map<
      string,
      {
        id: string;
        email: string;
        isActive: boolean;
        profile: unknown;
        roles: Array<{ id: string; name: string; slug: string }>;
      }
    >();

    for (const m of memberships) {
      if (m.user.deletedAt) continue;
      const existing = byUser.get(m.userId);
      const role = { id: m.role.id, name: m.role.name, slug: m.role.slug };
      if (existing) {
        existing.roles.push(role);
      } else {
        byUser.set(m.userId, {
          id: m.user.id,
          email: m.user.email,
          isActive: m.user.isActive,
          profile: m.user.profile,
          roles: [role],
        });
      }
    }

    const all = [...byUser.values()];
    const total = all.length;
    const data = all.slice(skip, skip + take);
    return buildOffsetPage(data, total, page, limit);
  }
}
