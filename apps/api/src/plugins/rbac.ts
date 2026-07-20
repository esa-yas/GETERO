import fp from 'fastify-plugin';
import type { FastifyPluginAsync, FastifyRequest, preHandlerHookHandler } from 'fastify';
import { AppError } from '../utils/errors.js';

declare module 'fastify' {
  interface FastifyInstance {
    requirePermission: (...permissions: string[]) => preHandlerHookHandler;
    requireAnyPermission: (...permissions: string[]) => preHandlerHookHandler;
  }
}

/**
 * Supports:
 * - exact: crm:read
 * - fine-grained: crm:leads:read (satisfied by crm:read or crm:manage)
 * - wildcards: crm:* / *
 */
export function hasPermission(granted: string[], required: string): boolean {
  if (granted.includes('*')) return true;
  if (granted.includes(required)) return true;

  const parts = required.split(':');
  if (parts.length === 0) return false;

  const moduleName = parts[0]!;

  if (granted.includes(`${moduleName}:*`)) return true;
  if (granted.includes(`${moduleName}:manage`)) return true;

  // crm:leads:read → also accept crm:read / crm:write (write implies read for same module)
  if (parts.length >= 3) {
    const action = parts[parts.length - 1]!;
    if (granted.includes(`${moduleName}:${action}`)) return true;
    if (action === 'read' && granted.includes(`${moduleName}:write`)) return true;
  }

  for (let i = parts.length - 1; i > 0; i--) {
    const wildcard = `${parts.slice(0, i).join(':')}:*`;
    if (granted.includes(wildcard)) return true;
  }

  return false;
}

const rbacPlugin: FastifyPluginAsync = async (app) => {
  app.decorate('requirePermission', (...permissions: string[]): preHandlerHookHandler => {
    return async (request: FastifyRequest) => {
      if (!request.membership) {
        throw AppError.forbidden('Tenant context required', 'TENANT_REQUIRED');
      }
      const granted = request.membership.permissions;
      const missing = permissions.filter((p) => !hasPermission(granted, p));
      if (missing.length > 0) {
        throw AppError.forbidden(
          `Missing required permission(s): ${missing.join(', ')}`,
          'PERMISSION_DENIED',
        );
      }
    };
  });

  app.decorate('requireAnyPermission', (...permissions: string[]): preHandlerHookHandler => {
    return async (request: FastifyRequest) => {
      if (!request.membership) {
        throw AppError.forbidden('Tenant context required', 'TENANT_REQUIRED');
      }
      const granted = request.membership.permissions;
      const ok = permissions.some((p) => hasPermission(granted, p));
      if (!ok) {
        throw AppError.forbidden(
          `Requires one of: ${permissions.join(', ')}`,
          'PERMISSION_DENIED',
        );
      }
    };
  });
};

export default fp(rbacPlugin, { name: 'rbac-plugin' });
