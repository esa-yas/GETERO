import { createHmac, randomBytes } from 'node:crypto';
import type { PrismaClient, Prisma } from '@getero/database';
import type { z } from 'zod';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type {
  downloadUrlSchema,
  fileListSchema,
  registerFileSchema,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
}

/** Serialize a FileAsset for JSON transport (BigInt -> number). */
function serialize<T extends { sizeBytes: bigint }>(file: T) {
  return { ...file, sizeBytes: Number(file.sizeBytes) };
}

const SIGNING_SECRET =
  process.env.FILE_SIGNING_SECRET ?? process.env.JWT_SECRET ?? 'dev-file-signing-secret';

export class FilesService {
  constructor(private readonly prisma: PrismaClient) {}

  async list(organizationId: string, query: z.infer<typeof fileListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.FileAssetWhereInput = {
      organizationId,
      deletedAt: null,
      ...(query.search
        ? { name: { contains: query.search, mode: 'insensitive' } }
        : {}),
      ...(query.entityType || query.entityId
        ? {
            metadata: {
              path: query.entityType ? ['entityType'] : ['entityId'],
              equals: query.entityType ?? query.entityId,
            },
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.fileAsset.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.fileAsset.count({ where }),
    ]);
    return buildOffsetPage(rows.map(serialize), total, page, limit);
  }

  /**
   * Register file metadata and return a (mock) presigned upload target.
   * A real implementation would call the object-store SDK to mint the URL.
   */
  async register(
    organizationId: string,
    uploaderId: string,
    input: z.infer<typeof registerFileSchema>,
  ) {
    const storageKey = `org/${organizationId}/${Date.now()}-${randomBytes(6).toString('hex')}/${input.name}`;
    const metadata = {
      ...(input.metadata ?? {}),
      ...(input.entityType ? { entityType: input.entityType } : {}),
      ...(input.entityId ? { entityId: input.entityId } : {}),
    };
    const file = await this.prisma.fileAsset.create({
      data: {
        organizationId,
        uploaderId,
        name: input.name,
        mimeType: input.mimeType,
        sizeBytes: BigInt(input.sizeBytes),
        storageKey,
        checksum: input.checksum,
        metadata: asJson(metadata) ?? {},
      },
    });
    const uploadUrl = this.signUrl(storageKey, 900, 'PUT');
    return { file: serialize(file), upload: { url: uploadUrl, method: 'PUT', expiresIn: 900 } };
  }

  async get(organizationId: string, id: string) {
    const file = await this.prisma.fileAsset.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!file) throw AppError.notFound('File not found');
    return serialize(file);
  }

  async remove(organizationId: string, id: string) {
    await this.get(organizationId, id);
    await this.prisma.fileAsset.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async downloadUrl(
    organizationId: string,
    id: string,
    input: z.infer<typeof downloadUrlSchema>,
  ) {
    const file = await this.get(organizationId, id);
    const url = this.signUrl(file.storageKey, input.expiresInSeconds, 'GET');
    return { url, method: 'GET', expiresIn: input.expiresInSeconds };
  }

  /** Produce a signed, expiring URL string (object-store agnostic). */
  private signUrl(storageKey: string, expiresInSeconds: number, method: string): string {
    const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const payload = `${method}:${storageKey}:${expires}`;
    const signature = createHmac('sha256', SIGNING_SECRET).update(payload).digest('hex');
    const base = process.env.FILE_STORAGE_BASE_URL ?? 'https://files.getero.local';
    const params = new URLSearchParams({ expires: String(expires), signature });
    return `${base}/${encodeURI(storageKey)}?${params.toString()}`;
  }
}
