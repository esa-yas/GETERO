import { randomBytes } from 'node:crypto';
import type { PrismaClient, Prisma } from '@getero/database';
import type { z } from 'zod';
import { AppError } from '../../utils/errors.js';
import { hashToken } from '../../utils/crypto.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { apiKeyListSchema, createApiKeySchema } from './schemas.js';

/** Generate a raw API key and its storable prefix + hash. */
export function mintApiKey(): { raw: string; prefix: string; hash: string } {
  const raw = `gk_live_${randomBytes(24).toString('base64url')}`;
  return { raw, prefix: raw.slice(0, 12), hash: hashToken(raw) };
}

export class IntegrationsService {
  constructor(private readonly prisma: PrismaClient) {}

  async listApiKeys(organizationId: string, query: z.infer<typeof apiKeyListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.ApiKeyWhereInput = {
      organizationId,
      ...(query.includeRevoked ? {} : { revokedAt: null }),
    };
    const [rows, total] = await Promise.all([
      this.prisma.apiKey.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.apiKey.count({ where }),
    ]);
    // Never expose keyHash.
    return buildOffsetPage(
      rows.map(({ keyHash, ...rest }) => rest),
      total,
      page,
      limit,
    );
  }

  async createApiKey(
    organizationId: string,
    userId: string,
    input: z.infer<typeof createApiKeySchema>,
  ) {
    const { raw, prefix, hash } = mintApiKey();
    const apiKey = await this.prisma.apiKey.create({
      data: {
        organizationId,
        userId,
        name: input.name,
        keyHash: hash,
        keyPrefix: prefix,
        scopes: input.scopes,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
      },
    });
    const { keyHash, ...rest } = apiKey;
    // Raw key is returned exactly once and never stored in plaintext.
    return { ...rest, key: raw };
  }

  async getApiKey(organizationId: string, id: string) {
    const key = await this.prisma.apiKey.findFirst({ where: { id, organizationId } });
    if (!key) throw AppError.notFound('API key not found');
    const { keyHash, ...rest } = key;
    return rest;
  }

  async revokeApiKey(organizationId: string, id: string) {
    await this.getApiKey(organizationId, id);
    await this.prisma.apiKey.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  async deleteApiKey(organizationId: string, id: string) {
    await this.getApiKey(organizationId, id);
    await this.prisma.apiKey.delete({ where: { id } });
    return { success: true };
  }

  /** Resolve an API key by raw value for gateway authentication. */
  async resolveByRaw(raw: string) {
    const hash = hashToken(raw);
    const key = await this.prisma.apiKey.findUnique({ where: { keyHash: hash } });
    if (!key || key.revokedAt) return null;
    if (key.expiresAt && key.expiresAt < new Date()) return null;
    await this.prisma.apiKey.update({
      where: { id: key.id },
      data: { lastUsedAt: new Date() },
    });
    return key;
  }
}
