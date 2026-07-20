import fp from 'fastify-plugin';
import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import type { PrismaClient } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';

declare module 'fastify' {
  interface FastifyRequest {
    organizationId: string;
    membership?: {
      userId: string;
      organizationId: string;
      roleIds: string[];
      permissions: string[];
    };
  }

  interface FastifyInstance {
    requireTenant: (request: FastifyRequest) => Promise<void>;
  }
}

const tenantPlugin: FastifyPluginAsync<{ prisma: PrismaClient }> = async (app, opts) => {
  app.decorate('requireTenant', async (request: FastifyRequest) => {
    if (!request.user?.sub) {
      throw AppError.unauthorized();
    }

    const headerOrg =
      typeof request.headers['x-organization-id'] === 'string'
        ? request.headers['x-organization-id']
        : undefined;

    const organizationId = headerOrg || request.user.organizationId;
    if (!organizationId) {
      throw AppError.badRequest(
        'Organization context required (x-organization-id header or token claim)',
        'ORG_CONTEXT_REQUIRED',
      );
    }

    const org = await opts.prisma.organization.findFirst({
      where: { id: organizationId, deletedAt: null },
      select: { id: true },
    });
    if (!org) {
      throw AppError.notFound('Organization not found', 'ORG_NOT_FOUND');
    }

    const roleRows = await opts.prisma.userRole.findMany({
      where: { userId: request.user.sub, organizationId },
      include: {
        role: {
          include: {
            rolePermissions: { include: { permission: true } },
          },
        },
      },
    });

    if (roleRows.length === 0) {
      throw AppError.forbidden('Not a member of this organization', 'ORG_MEMBERSHIP_REQUIRED');
    }

    const roleIds = roleRows.map((r) => r.roleId);
    const permissions = [
      ...new Set(roleRows.flatMap((r) => r.role.rolePermissions.map((rp) => rp.permission.code))),
    ];

    request.organizationId = organizationId;
    request.membership = {
      userId: request.user.sub,
      organizationId,
      roleIds,
      permissions,
    };
  });
};

export default fp(tenantPlugin, { name: 'tenant-plugin' });
