import fp from 'fastify-plugin';
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';

/**
 * Redacts sensitive fields from request/response logging payloads.
 */
const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'secret',
  'apiKey',
  'ssn',
  'creditCard',
]);

function sensitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sensitizeValue);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEYS.has(k) ? '[REDACTED]' : sensitizeValue(v);
    }
    return out;
  }
  return value;
}

export function sensitize(payload: unknown): unknown {
  return sensitizeValue(payload);
}

const sensitizePlugin: FastifyPluginAsync = async (app) => {
  app.decorate('sensitize', sensitize);

  app.addHook('preSerialization', async (_request: FastifyRequest, _reply: FastifyReply, payload) => {
    // Keep response intact for clients; redaction is applied in structured logs only.
    return payload;
  });
};

declare module 'fastify' {
  interface FastifyInstance {
    sensitize: typeof sensitize;
  }
}

export default fp(sensitizePlugin, { name: 'sensitize-plugin' });
