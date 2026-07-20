import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AuthService } from '../../src/modules/auth/service.js';
import { AppError } from '../../src/utils/errors.js';

function createMockDeps() {
  const jwt = {
    sign: vi.fn((payload: unknown) => `signed:${JSON.stringify(payload)}`),
    verify: vi.fn(),
  };

  const prisma = {
    user: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    userRole: { findMany: vi.fn().mockResolvedValue([]), create: vi.fn() },
    userSession: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    organization: { create: vi.fn(), findUnique: vi.fn() },
    invitation: { findFirst: vi.fn(), update: vi.fn() },
    role: { findFirst: vi.fn(), create: vi.fn() },
    permission: { findMany: vi.fn().mockResolvedValue([]) },
    rolePermission: { createMany: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn(async (fn: (tx: unknown) => unknown) => fn(prisma)),
  };

  const redisStore = {
    cacheSession: vi.fn(),
    getSession: vi.fn(),
    clearSession: vi.fn(),
    blacklistRefreshToken: vi.fn(),
    isRefreshBlacklisted: vi.fn().mockResolvedValue(false),
  };

  const app = { jwt } as never;
  const env = {
    JWT_ACCESS_TTL: '15m',
    JWT_REFRESH_TTL: '7d',
    APP_URL: 'http://localhost:4000',
  } as never;

  return { prisma, redisStore, app, env, jwt };
}

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects login for unknown users', async () => {
    const deps = createMockDeps();
    deps.prisma.user.findUnique.mockResolvedValue(null);
    const service = new AuthService(deps as never);

    await expect(
      service.login({ email: 'nobody@example.com', password: 'password123' }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it('returns me payload for existing user', async () => {
    const deps = createMockDeps();
    deps.prisma.user.findFirst.mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      isActive: true,
      emailVerified: null,
      createdAt: new Date(),
      profile: { firstName: 'Ada', lastName: 'Lovelace', displayName: 'Ada' },
    });
    deps.prisma.userRole.findMany.mockResolvedValue([
      {
        organization: { id: 'o1', name: 'Acme', slug: 'acme', status: 'ACTIVE' },
        role: { id: 'r1', name: 'Admin', slug: 'ORG_ADMIN' },
      },
    ]);

    const service = new AuthService(deps as never);
    const result = await service.me('u1');
    expect(result.user.email).toBe('a@b.com');
    expect(result.organizations).toHaveLength(1);
  });

  it('returns oauth stub payload', () => {
    const deps = createMockDeps();
    const service = new AuthService(deps as never);
    const start = service.oauthStart('google');
    expect(start.provider).toBe('google');
    expect(start.authorizationUrl).toContain('/oauth/google/callback');
  });
});
