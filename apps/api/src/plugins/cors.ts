import fp from 'fastify-plugin';
import cors from '@fastify/cors';
import type { FastifyPluginAsync } from 'fastify';
import type { Env } from '../config/env.js';

const corsPlugin: FastifyPluginAsync<{ env: Env }> = async (app, opts) => {
  const origins = opts.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);

  await app.register(cors, {
    origin: origins.length === 1 && origins[0] === '*' ? true : origins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-organization-id',
      'x-request-id',
      'x-correlation-id',
    ],
    exposedHeaders: ['x-request-id'],
  });
};

export default fp(corsPlugin, { name: 'cors-plugin' });
