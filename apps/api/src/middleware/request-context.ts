import fp from 'fastify-plugin';
import type { FastifyPluginAsync } from 'fastify';
import { randomUUID } from 'node:crypto';

declare module 'fastify' {
  interface FastifyRequest {
    requestId: string;
    startTime: bigint;
  }
}

const requestContextPlugin: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request) => {
    const headerId = request.headers['x-request-id'];
    request.requestId =
      typeof headerId === 'string' && headerId.length > 0 ? headerId : randomUUID();
    request.startTime = process.hrtime.bigint();
    request.log = request.log.child({ requestId: request.requestId });
  });

  app.addHook('onSend', async (request, reply, payload) => {
    reply.header('x-request-id', request.requestId);
    return payload;
  });

  app.addHook('onResponse', async (request, reply) => {
    const durationMs = Number(process.hrtime.bigint() - request.startTime) / 1_000_000;
    request.log.info(
      {
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        durationMs: Math.round(durationMs * 100) / 100,
      },
      'request completed',
    );
  });
};

export default fp(requestContextPlugin, { name: 'request-context' });
