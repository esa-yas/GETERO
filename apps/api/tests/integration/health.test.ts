import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AppInstance } from '../../src/app.js';
import { buildApp } from '../../src/app.js';
import { loadEnv, resetEnvCache } from '../../src/config/env.js';

describe('health endpoints', () => {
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
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.status).toBe('ok');
    expect(body.service).toBe('getero-api');
  });

  it('GET /live returns alive', async () => {
    const res = await app.inject({ method: 'GET', url: '/live' });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe('alive');
  });

  it('GET /ready returns readiness payload', async () => {
    const res = await app.inject({ method: 'GET', url: '/ready' });
    expect([200, 503]).toContain(res.statusCode);
    const body = res.json();
    expect(body.checks).toHaveProperty('database');
    expect(body.checks).toHaveProperty('redis');
  });
});
