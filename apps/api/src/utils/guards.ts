import type { FastifyInstance, preHandlerHookHandler } from 'fastify';

/** Authenticate + resolve tenant organization context */
export function authTenant(app: FastifyInstance): preHandlerHookHandler[] {
  return [
    app.authenticate,
    async (request) => {
      await app.requireTenant(request);
    },
  ];
}

/** Authenticate + tenant + required permissions (all) */
export function authTenantPerm(
  app: FastifyInstance,
  ...permissions: string[]
): preHandlerHookHandler[] {
  return [...authTenant(app), app.requirePermission(...permissions)];
}
