import type { FastifyInstance } from 'fastify';
import type { PrismaClient } from '../../lib/prisma.js';
import type { RedisStore } from '../../lib/redis.js';
import type { Env } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
import { generateToken, hashPassword, hashToken, slugify, verifyPassword } from '../../utils/crypto.js';
import type { LoginInput, LogoutInput, RefreshInput, RegisterInput } from './schemas.js';
import type { AccessTokenPayload, RefreshTokenPayload } from '../../plugins/auth.js';

function parseDurationToSeconds(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl.trim());
  if (!match) return 7 * 24 * 60 * 60;
  const n = Number(match[1]);
  const unit = match[2];
  switch (unit) {
    case 's':
      return n;
    case 'm':
      return n * 60;
    case 'h':
      return n * 60 * 60;
    case 'd':
      return n * 24 * 60 * 60;
    default:
      return 7 * 24 * 60 * 60;
  }
}

export interface AuthServiceDeps {
  prisma: PrismaClient;
  redisStore: RedisStore;
  env: Env;
  app: FastifyInstance;
}

export class AuthService {
  constructor(private readonly deps: AuthServiceDeps) {}

  private get prisma() {
    return this.deps.prisma;
  }

  private async signAccessToken(payload: Omit<AccessTokenPayload, 'type'>) {
    return this.deps.app.jwt.sign(
      { ...payload, type: 'access' } satisfies AccessTokenPayload,
      { expiresIn: this.deps.env.JWT_ACCESS_TTL },
    );
  }

  private async signRefreshToken(payload: Omit<RefreshTokenPayload, 'type'>) {
    return this.deps.app.jwt.sign(
      { ...payload, type: 'refresh' } satisfies RefreshTokenPayload,
      { expiresIn: this.deps.env.JWT_REFRESH_TTL },
    );
  }

  private async getUserOrganizations(userId: string) {
    const roles = await this.prisma.userRole.findMany({
      where: { userId },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            deletedAt: true,
          },
        },
        role: { select: { id: true, name: true, slug: true } },
      },
    });

    const byOrg = new Map<
      string,
      {
        id: string;
        name: string;
        slug: string;
        status: string;
        roles: Array<{ id: string; name: string; slug: string }>;
      }
    >();

    for (const row of roles) {
      const org = row.organization;
      if (!org || org.deletedAt) continue;
      const existing = byOrg.get(org.id);
      const role = { id: row.role.id, name: row.role.name, slug: row.role.slug };
      if (existing) {
        existing.roles.push(role);
      } else {
        byOrg.set(org.id, {
          id: org.id,
          name: org.name,
          slug: org.slug,
          status: String(org.status),
          roles: [role],
        });
      }
    }

    return [...byOrg.values()];
  }

  private serializeUser(user: {
    id: string;
    email: string;
    isActive?: boolean;
    emailVerified?: Date | null;
    createdAt?: Date;
    profile?: { firstName: string; lastName: string } | null;
  }) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.profile?.firstName ?? '',
      lastName: user.profile?.lastName ?? '',
      isActive: user.isActive,
      emailVerified: user.emailVerified ?? null,
      createdAt: user.createdAt,
    };
  }

  async register(input: RegisterInput) {
    const email = input.email.toLowerCase().trim();

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw AppError.conflict('Email already registered', 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(input.password);

    if (input.inviteToken) {
      return this.registerViaInvite(input, email, passwordHash);
    }

    return this.registerWithNewOrg(input, email, passwordHash);
  }

  private async registerViaInvite(input: RegisterInput, email: string, passwordHash: string) {
    const invitation = await this.prisma.invitation.findFirst({
      where: {
        token: input.inviteToken!,
        status: 'PENDING',
        expiresAt: { gt: new Date() },
      },
    });

    if (!invitation) {
      throw AppError.badRequest('Invalid or expired invitation', 'INVALID_INVITE');
    }

    if (invitation.email.toLowerCase() !== email) {
      throw AppError.badRequest('Invitation email does not match', 'INVITE_EMAIL_MISMATCH');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          isActive: true,
          profile: {
            create: {
              firstName: input.firstName,
              lastName: input.lastName,
            },
          },
        },
        include: { profile: true },
      });

      const roleId =
        invitation.roleId ??
        (
          await tx.role.findFirst({
            where: {
              organizationId: invitation.organizationId,
              slug: 'EMPLOYEE',
            },
            select: { id: true },
          })
        )?.id;

      if (!roleId) {
        throw AppError.internal('Default role missing for organization');
      }

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId,
          organizationId: invitation.organizationId,
        },
      });

      await tx.invitation.update({
        where: { id: invitation.id },
        data: { status: 'ACCEPTED', acceptedAt: new Date() },
      });

      return user;
    });

    return this.issueSession(result.id, invitation.organizationId);
  }

  private async registerWithNewOrg(input: RegisterInput, email: string, passwordHash: string) {
    const baseSlug = slugify(input.organizationName!);
    let slug = baseSlug || `org-${Date.now()}`;
    const slugTaken = await this.prisma.organization.findUnique({ where: { slug } });
    if (slugTaken) {
      slug = `${slug}-${Math.random().toString(36).slice(2, 7)}`;
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: input.organizationName!,
          slug,
          status: 'ACTIVE',
          settings: { create: {} },
        },
      });

      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          isActive: true,
          profile: {
            create: {
              firstName: input.firstName,
              lastName: input.lastName,
            },
          },
        },
        include: { profile: true },
      });

      let adminRole = await tx.role.findFirst({
        where: {
          OR: [
            { slug: 'ORG_ADMIN', organizationId: null },
            { slug: 'ORG_ADMIN', organizationId: org.id },
          ],
        },
      });

      if (!adminRole) {
        adminRole = await tx.role.create({
          data: {
            name: 'Organization Admin',
            slug: 'ORG_ADMIN',
            organizationId: org.id,
            isSystem: true,
            description: 'Full administrative access within the organization',
          },
        });

        const allPermissions = await tx.permission.findMany({ select: { id: true } });
        if (allPermissions.length > 0) {
          await tx.rolePermission.createMany({
            data: allPermissions.map((p) => ({
              roleId: adminRole!.id,
              permissionId: p.id,
            })),
            skipDuplicates: true,
          });
        }
      }

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: adminRole.id,
          organizationId: org.id,
        },
      });

      return { user, org };
    });

    return this.issueSession(result.user.id, result.org.id);
  }

  async login(input: LoginInput) {
    const email = input.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user || user.deletedAt || !user.passwordHash) {
      throw AppError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) {
      throw AppError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw AppError.forbidden('Account is not active', 'ACCOUNT_INACTIVE');
    }

    const organizations = await this.getUserOrganizations(user.id);
    if (organizations.length === 0) {
      throw AppError.forbidden('User has no organization memberships', 'NO_ORGANIZATION');
    }

    let organizationId = input.organizationId;
    if (organizationId) {
      const allowed = organizations.some((o) => o.id === organizationId);
      if (!allowed) {
        throw AppError.forbidden('Not a member of the requested organization', 'ORG_FORBIDDEN');
      }
    } else {
      organizationId = organizations[0]!.id;
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return this.issueSession(user.id, organizationId);
  }

  private async issueSession(userId: string, organizationId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { profile: true },
    });
    const organizations = await this.getUserOrganizations(userId);
    const jti = generateToken(16);

    const accessToken = await this.signAccessToken({
      sub: user.id,
      email: user.email,
      organizationId,
    });

    const refreshToken = await this.signRefreshToken({
      sub: user.id,
      jti,
    });

    const refreshTtl = parseDurationToSeconds(this.deps.env.JWT_REFRESH_TTL);
    const expiresAt = new Date(Date.now() + refreshTtl * 1000);

    await this.prisma.userSession.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt,
        userAgent: null,
        ipAddress: null,
      },
    });

    await this.deps.redisStore.cacheSession(user.id, { organizationId, jti }, refreshTtl);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer' as const,
      expiresIn: parseDurationToSeconds(this.deps.env.JWT_ACCESS_TTL),
      user: this.serializeUser(user),
      organizations,
      organizationId,
    };
  }

  async refresh(input: RefreshInput) {
    let payload: RefreshTokenPayload;
    try {
      payload = this.deps.app.jwt.verify<RefreshTokenPayload>(input.refreshToken);
    } catch {
      throw AppError.unauthorized('Invalid refresh token', 'INVALID_REFRESH');
    }

    if (payload.type !== 'refresh') {
      throw AppError.unauthorized('Invalid token type', 'INVALID_TOKEN_TYPE');
    }

    if (await this.deps.redisStore.isRefreshBlacklisted(payload.jti)) {
      throw AppError.unauthorized('Refresh token revoked', 'REFRESH_REVOKED');
    }

    const tokenHash = hashToken(input.refreshToken);
    const session = await this.prisma.userSession.findFirst({
      where: {
        userId: payload.sub,
        tokenHash,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    if (!session) {
      throw AppError.unauthorized('Refresh session not found or expired', 'REFRESH_INVALID');
    }

    const refreshTtl = parseDurationToSeconds(this.deps.env.JWT_REFRESH_TTL);
    await this.prisma.userSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    await this.deps.redisStore.blacklistRefreshToken(payload.jti, refreshTtl);

    const cached = await this.deps.redisStore.getSession<{ organizationId?: string }>(payload.sub);
    const organizations = await this.getUserOrganizations(payload.sub);
    const organizationId = cached?.organizationId ?? organizations[0]?.id;

    if (!organizationId) {
      throw AppError.forbidden('No organization available', 'NO_ORGANIZATION');
    }

    return this.issueSession(payload.sub, organizationId);
  }

  async logout(input: LogoutInput) {
    try {
      const payload = this.deps.app.jwt.verify<RefreshTokenPayload>(input.refreshToken);
      if (payload.type === 'refresh' && payload.jti) {
        const refreshTtl = parseDurationToSeconds(this.deps.env.JWT_REFRESH_TTL);
        await this.deps.redisStore.blacklistRefreshToken(payload.jti, refreshTtl);
        await this.deps.redisStore.clearSession(payload.sub);

        const tokenHash = hashToken(input.refreshToken);
        await this.prisma.userSession.updateMany({
          where: { userId: payload.sub, tokenHash, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
    } catch {
      // Idempotent logout — ignore invalid tokens
    }

    return { success: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      include: { profile: true },
    });
    if (!user) {
      throw AppError.notFound('User not found');
    }

    const organizations = await this.getUserOrganizations(userId);
    return {
      user: {
        ...this.serializeUser(user),
        profile: user.profile,
      },
      organizations,
    };
  }

  oauthStart(provider: 'google' | 'github' | 'microsoft', redirectUri?: string) {
    const state = generateToken(16);
    return {
      provider,
      authorizationUrl: `${this.deps.env.APP_URL}/api/v1/auth/oauth/${provider}/callback?state=${state}`,
      state,
      redirectUri: redirectUri ?? null,
      message: 'OAuth provider integration is configured as a stub in this environment',
    };
  }

  oauthCallback(provider: string) {
    return {
      provider,
      status: 'not_configured' as const,
      message: 'OAuth callback stub — configure provider credentials to enable social login',
    };
  }
}
