import type { PrismaClient } from '../../lib/prisma.js';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type { assignRoleSchema, listQuerySchema, unassignRoleSchema } from './schemas.js';

export class RbacService {
  constructor(private readonly prisma: PrismaClient) {}

  async listRoles(organizationId: string, query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const whereFixed = {
      deletedAt: null as Date | null,
      AND: [
        { OR: [{ organizationId }, { organizationId: null, isSystem: true }] },
        ...(query.search
          ? [
              {
                OR: [
                  { name: { contains: query.search, mode: 'insensitive' as const } },
                  { slug: { contains: query.search, mode: 'insensitive' as const } },
                ],
              },
            ]
          : []),
      ],
    };
    const [data, total] = await Promise.all([
      this.prisma.role.findMany({
        where: whereFixed,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
        include: {
          rolePermissions: { include: { permission: true } },
        },
      }),
      this.prisma.role.count({ where: whereFixed }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async listPermissions(query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = query.search
      ? {
          OR: [
            { code: { contains: query.search, mode: 'insensitive' as const } },
            { module: { contains: query.search, mode: 'insensitive' as const } },
            { action: { contains: query.search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const [data, total] = await Promise.all([
      this.prisma.permission.findMany({ where, skip, take, orderBy: [{ module: 'asc' }, { action: 'asc' }] }),
      this.prisma.permission.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async assignRole(organizationId: string, input: z.infer<typeof assignRoleSchema>) {
    const role = await this.prisma.role.findFirst({
      where: {
        id: input.roleId,
        deletedAt: null,
        OR: [{ organizationId }, { organizationId: null }],
      },
    });
    if (!role) throw AppError.notFound('Role not found');

    const user = await this.prisma.user.findFirst({ where: { id: input.userId, deletedAt: null } });
    if (!user) throw AppError.notFound('User not found');

    return this.prisma.userRole.upsert({
      where: {
        organizationId_userId_roleId: {
          organizationId,
          userId: input.userId,
          roleId: input.roleId,
        },
      },
      create: {
        organizationId,
        userId: input.userId,
        roleId: input.roleId,
      },
      update: {},
      include: { role: true },
    });
  }

  async unassignRole(organizationId: string, input: z.infer<typeof unassignRoleSchema>) {
    const existing = await this.prisma.userRole.findUnique({
      where: {
        organizationId_userId_roleId: {
          organizationId,
          userId: input.userId,
          roleId: input.roleId,
        },
      },
    });
    if (!existing) throw AppError.notFound('Role assignment not found');
    await this.prisma.userRole.delete({ where: { id: existing.id } });
    return { success: true };
  }
}
