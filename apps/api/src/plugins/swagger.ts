import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { FastifyPluginAsync } from 'fastify';
import type { Env } from '../config/env.js';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';

const swaggerPlugin: FastifyPluginAsync<{ env: Env }> = async (app, opts) => {
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(swagger, {
    openapi: {
      info: {
        title: opts.env.APP_NAME,
        description: 'Getero Enterprise OS API',
        version: '4.0.0',
      },
      servers: [{ url: opts.env.APP_URL }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
          organizationHeader: {
            type: 'apiKey',
            in: 'header',
            name: 'x-organization-id',
          },
        },
      },
      security: [{ bearerAuth: [], organizationHeader: [] }],
      tags: [
        { name: 'health', description: 'Health checks' },
        { name: 'auth', description: 'Authentication' },
        { name: 'organizations', description: 'Organizations, departments, teams' },
        { name: 'users', description: 'User management' },
        { name: 'rbac', description: 'Roles & permissions' },
        { name: 'crm', description: 'CRM' },
        { name: 'hrm', description: 'Human resources' },
        { name: 'projects', description: 'Project management' },
        { name: 'education', description: 'Learning management' },
        { name: 'ai', description: 'AI assistant' },
        { name: 'analytics', description: 'Analytics & dashboards' },
        { name: 'notifications', description: 'Notifications' },
        { name: 'audit', description: 'Audit logs' },
      ],
    },
    transform: jsonSchemaTransform,
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
    staticCSP: true,
  });
};

export default fp(swaggerPlugin, { name: 'swagger-plugin' });
