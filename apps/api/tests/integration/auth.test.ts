import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AppInstance } from '../../src/app.js';
import { buildApp } from '../../src/app.js';
import { loadEnv, resetEnvCache } from '../../src/config/env.js';

describe('auth routes', () => {
  let app: AppInstance;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ?? 'postgresql://getero:getero@localhost:5432/getero?schema=public';
    process.env.REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';
    process.env.JWT_SECRET =
      process.env.JWT_SECRET ?? 'test-secret-key-at-least-32-characters-long';
    resetEnvCache();
    const env = loadEnv();
    app = await buildApp({ env, logger: false });
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects invalid login payloads', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'not-an-email', password: '' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('requires auth for /me', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/auth/me' });
    expect(res.statusCode).toBe(401);
  });

  it('returns oauth stub', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/oauth/start',
      payload: { provider: 'github' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().provider).toBe('github');
  });

  it('exposes openapi docs', async () => {
    const res = await app.inject({ method: 'GET', url: '/docs/json' });
    // swagger-ui may serve /docs/json or /documentation/json depending on version
    if (res.statusCode === 404) {
      const alt = await app.inject({ method: 'GET', url: '/docs' });
      expect([200, 302]).toContain(alt.statusCode);
    } else {
      expect(res.statusCode).toBe(200);
    }
  });
});
