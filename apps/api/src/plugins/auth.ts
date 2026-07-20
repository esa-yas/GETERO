import fp from 'fastify-plugin';
import fjwt from '@fastify/jwt';
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import type { Env } from '../config/env.js';
import type { RedisStore } from '../lib/redis.js';
import { AppError } from '../utils/errors.js';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  organizationId?: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: 'refresh';
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: AccessTokenPayload | RefreshTokenPayload;
    user: AccessTokenPayload;
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

const authPlugin: FastifyPluginAsync<{ env: Env; redisStore: RedisStore }> = async (app, opts) => {
  await app.register(fjwt, {
    secret: opts.env.JWT_SECRET,
    sign: {
      expiresIn: opts.env.JWT_ACCESS_TTL,
    },
  });

  app.decorate('authenticate', async (request: FastifyRequest, _reply: FastifyReply) => {
    try {
      const payload = await request.jwtVerify<AccessTokenPayload>();
      if (payload.type !== 'access') {
        throw AppError.unauthorized('Invalid token type', 'INVALID_TOKEN_TYPE');
      }
      request.user = payload;
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw AppError.unauthorized('Invalid or expired access token', 'INVALID_TOKEN');
    }
  });
};

export default fp(authPlugin, { name: 'auth-plugin' });
