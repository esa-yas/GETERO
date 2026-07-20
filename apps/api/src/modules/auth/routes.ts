import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../lib/prisma.js';
import type { RedisStore } from '../../lib/redis.js';
import type { Env } from '../../config/env.js';
import { AuthService } from './service.js';
import {
  loginSchema,
  logoutSchema,
  oauthStartSchema,
  refreshSchema,
  registerSchema,
} from './schemas.js';

export interface AuthRoutesOpts {
  prisma: PrismaClient;
  redisStore: RedisStore;
  env: Env;
}

const authRoutes: FastifyPluginAsync<AuthRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new AuthService({
    prisma: opts.prisma,
    redisStore: opts.redisStore,
    env: opts.env,
    app,
  });

  r.post(
    '/register',
    {
      schema: {
        tags: ['auth'],
        summary: 'Register a new user (create org or accept invite)',
        security: [],
        body: registerSchema,
        response: {
          201: z.object({
            accessToken: z.string(),
            refreshToken: z.string(),
            tokenType: z.literal('Bearer'),
            expiresIn: z.number(),
            user: z.record(z.unknown()),
            organizations: z.array(z.record(z.unknown())),
            organizationId: z.string(),
          }),
        },
      },
      config: { rateLimit: { max: 10, timeWindow: '1m' } },
    },
    async (request, reply) => {
      const result = await service.register(request.body);
      return reply.status(201).send(result);
    },
  );

  r.post(
    '/login',
    {
      schema: {
        tags: ['auth'],
        summary: 'Login with email and password',
        security: [],
        body: loginSchema,
      },
      config: { rateLimit: { max: 20, timeWindow: '1m' } },
    },
    async (request) => service.login(request.body),
  );

  r.post(
    '/refresh',
    {
      schema: {
        tags: ['auth'],
        summary: 'Rotate refresh token and issue new access token',
        security: [],
        body: refreshSchema,
      },
    },
    async (request) => service.refresh(request.body),
  );

  r.post(
    '/logout',
    {
      schema: {
        tags: ['auth'],
        summary: 'Logout and blacklist refresh token',
        security: [],
        body: logoutSchema,
      },
    },
    async (request) => service.logout(request.body),
  );

  r.get(
    '/me',
    {
      schema: {
        tags: ['auth'],
        summary: 'Current authenticated user',
      },
      preHandler: [app.authenticate],
    },
    async (request) => service.me(request.user.sub),
  );

  r.post(
    '/oauth/start',
    {
      schema: {
        tags: ['auth'],
        summary: 'Start OAuth flow (stub)',
        security: [],
        body: oauthStartSchema,
      },
    },
    async (request) => service.oauthStart(request.body.provider, request.body.redirectUri),
  );

  r.get(
    '/oauth/:provider/callback',
    {
      schema: {
        tags: ['auth'],
        summary: 'OAuth callback (stub)',
        security: [],
        params: z.object({ provider: z.string() }),
      },
    },
    async (request) => service.oauthCallback(request.params.provider),
  );
};

export default authRoutes;
