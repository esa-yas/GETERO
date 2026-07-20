import type { PrismaClient } from '../../lib/prisma.js';
import { AppError } from '../../utils/errors.js';
import { generateToken, slugify } from '../../utils/crypto.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type {
  createDepartmentSchema,
  createInvitationSchema,
  createOrganizationSchema,
  createTeamSchema,
  listQuerySchema,
  updateDepartmentSchema,
  updateOrganizationSchema,
  updateTeamSchema,
} from './schemas.js';

export class OrganizationService {
  constructor(private readonly prisma: PrismaClient) {}

  async get(organizationId: string) {
    const org = await this.prisma.organization.findFirst({
      where: { id: organizationId, deletedAt: null },
      include: { settings: true },
    });
    if (!org) throw AppError.notFound('Organization not found');
    return org;
  }

  async update(organizationId: string, input: z.infer<typeof updateOrganizationSchema>) {
    await this.get(organizationId);
    return this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: { settings: true },
    });
  }

  async createForUser(userId: string, input: z.infer<typeof createOrganizationSchema>) {
    let slug = input.slug ?? slugify(input.name);
    const taken = await this.prisma.organization.findUnique({ where: { slug } });
    if (taken) slug = `${slug}-${Math.random().toString(36).slice(2, 7)}`;

    return this.prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: input.name,
          slug,
          status: 'ACTIVE',
          settings: { create: {} },
        },
      });

      let adminRole = await tx.role.findFirst({
        where: {
          slug: 'ORG_ADMIN',
          OR: [{ organizationId: null }, { organizationId: org.id }],
        },
      });
      if (!adminRole) {
        adminRole = await tx.role.create({
          data: {
            name: 'Organization Admin',
            slug: 'ORG_ADMIN',
            organizationId: org.id,
            isSystem: true,
          },
        });
      }

      await tx.userRole.create({
        data: { userId, roleId: adminRole.id, organizationId: org.id },
      });

      return org;
    });
  }

  async listDepartments(organizationId: string, query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.search
        ? { name: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.department.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.department.count({ where }),
    ]);

    return buildOffsetPage(data, total, page, limit);
  }

  async createDepartment(
    organizationId: string,
    input: z.infer<typeof createDepartmentSchema>,
  ) {
    return this.prisma.department.create({
      data: {
        organizationId,
        name: input.name,
        description: input.description,
        parentId: input.parentId,
        managerId: input.managerId,
      },
    });
  }

  async getDepartment(organizationId: string, id: string) {
    const dept = await this.prisma.department.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!dept) throw AppError.notFound('Department not found');
    return dept;
  }

  async updateDepartment(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateDepartmentSchema>,
  ) {
    await this.getDepartment(organizationId, id);
    return this.prisma.department.update({
      where: { id },
      data: input,
    });
  }

  async deleteDepartment(organizationId: string, id: string) {
    await this.getDepartment(organizationId, id);
    await this.prisma.department.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async listTeams(organizationId: string, query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.search
        ? { name: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.team.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
        include: { members: true },
      }),
      this.prisma.team.count({ where }),
    ]);

    return buildOffsetPage(data, total, page, limit);
  }

  async createTeam(organizationId: string, input: z.infer<typeof createTeamSchema>) {
    return this.prisma.team.create({
      data: {
        organizationId,
        name: input.name,
        description: input.description,
        departmentId: input.departmentId,
        leadId: input.leadId,
      },
    });
  }

  async getTeam(organizationId: string, id: string) {
    const team = await this.prisma.team.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { members: true },
    });
    if (!team) throw AppError.notFound('Team not found');
    return team;
  }

  async updateTeam(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateTeamSchema>,
  ) {
    await this.getTeam(organizationId, id);
    return this.prisma.team.update({ where: { id }, data: input });
  }

  async deleteTeam(organizationId: string, id: string) {
    await this.getTeam(organizationId, id);
    await this.prisma.team.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async listInvitations(organizationId: string, query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId };
    const [data, total] = await Promise.all([
      this.prisma.invitation.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.invitation.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createInvitation(
    organizationId: string,
    invitedById: string,
    input: z.infer<typeof createInvitationSchema>,
  ) {
    const email = input.email.toLowerCase().trim();
    const existing = await this.prisma.invitation.findFirst({
      where: { organizationId, email, status: 'PENDING' },
    });
    if (existing) {
      throw AppError.conflict('Pending invitation already exists for this email');
    }

    const role = await this.prisma.role.findFirst({
      where: {
        id: input.roleId,
        OR: [{ organizationId }, { organizationId: null }],
      },
    });
    if (!role) throw AppError.badRequest('Invalid role for invitation', 'INVALID_ROLE');

    const token = generateToken(24);
    return this.prisma.invitation.create({
      data: {
        organizationId,
        email,
        token,
        roleId: input.roleId,
        invitedById,
        status: 'PENDING',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
  }

  async revokeInvitation(organizationId: string, id: string) {
    const invite = await this.prisma.invitation.findFirst({
      where: { id, organizationId },
    });
    if (!invite) throw AppError.notFound('Invitation not found');
    return this.prisma.invitation.update({
      where: { id },
      data: { status: 'REVOKED' },
    });
  }
}
