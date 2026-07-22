import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { PrismaClient, Prisma } from '@getero/database';
import type { z } from 'zod';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type {
  createEndpointSchema,
  deliveryListSchema,
  endpointListSchema,
  testDeliverySchema,
  updateEndpointSchema,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue {
  return (value ?? {}) as Prisma.InputJsonValue;
}

function generateSecret(): string {
  return `whsec_${randomBytes(24).toString('base64url')}`;
}

/** Compute the HMAC-SHA256 signature for a webhook payload. */
export function signPayload(secret: string, timestamp: number, body: string): string {
  const signedContent = `${timestamp}.${body}`;
  return createHmac('sha256', secret).update(signedContent).digest('hex');
}

/** Constant-time verification of a webhook signature. */
export function verifySignature(
  secret: string,
  timestamp: number,
  body: string,
  signature: string,
): boolean {
  const expected = signPayload(secret, timestamp, body);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export class WebhooksService {
  constructor(private readonly prisma: PrismaClient) {}

  async listEndpoints(organizationId: string, query: z.infer<typeof endpointListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.WebhookEndpointWhereInput = {
      organizationId,
      deletedAt: null,
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.webhookEndpoint.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.webhookEndpoint.count({ where }),
    ]);
    // Never leak the secret in list responses.
    return buildOffsetPage(
      rows.map(({ secret, ...rest }) => ({ ...rest, secretPreview: `${secret.slice(0, 10)}…` })),
      total,
      page,
      limit,
    );
  }

  async createEndpoint(
    organizationId: string,
    input: z.infer<typeof createEndpointSchema>,
  ) {
    const secret = generateSecret();
    const endpoint = await this.prisma.webhookEndpoint.create({
      data: {
        organizationId,
        url: input.url,
        events: input.events,
        description: input.description,
        isActive: input.isActive,
        secret,
      },
    });
    // Return the raw secret exactly once on creation.
    return { ...endpoint };
  }

  async getEndpoint(organizationId: string, id: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id, organizationId, deletedAt: null },
    });
    if (!endpoint) throw AppError.notFound('Webhook endpoint not found');
    const { secret, ...rest } = endpoint;
    return { ...rest, secretPreview: `${secret.slice(0, 10)}…` };
  }

  async updateEndpoint(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateEndpointSchema>,
  ) {
    await this.getEndpoint(organizationId, id);
    const endpoint = await this.prisma.webhookEndpoint.update({
      where: { id },
      data: {
        ...(input.url !== undefined ? { url: input.url } : {}),
        ...(input.events !== undefined ? { events: input.events } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });
    const { secret, ...rest } = endpoint;
    return { ...rest, secretPreview: `${secret.slice(0, 10)}…` };
  }

  async deleteEndpoint(organizationId: string, id: string) {
    await this.getEndpoint(organizationId, id);
    await this.prisma.webhookEndpoint.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    return { success: true };
  }

  async rotateSecret(organizationId: string, id: string) {
    await this.getEndpoint(organizationId, id);
    const secret = generateSecret();
    await this.prisma.webhookEndpoint.update({ where: { id }, data: { secret } });
    return { id, secret };
  }

  async listDeliveries(organizationId: string, query: z.infer<typeof deliveryListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.WebhookDeliveryWhereInput = {
      organizationId,
      ...(query.endpointId ? { endpointId: query.endpointId } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.webhookDelivery.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.webhookDelivery.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async getDelivery(organizationId: string, id: string) {
    const delivery = await this.prisma.webhookDelivery.findFirst({
      where: { id, organizationId },
    });
    if (!delivery) throw AppError.notFound('Delivery not found');
    return delivery;
  }

  async retryDelivery(organizationId: string, id: string) {
    const delivery = await this.getDelivery(organizationId, id);
    if (delivery.status === 'SUCCESS') {
      throw AppError.conflict('Delivery already succeeded', 'DELIVERY_DONE');
    }
    return this.prisma.webhookDelivery.update({
      where: { id },
      data: { status: 'RETRYING', nextRetryAt: new Date(Date.now() + 60_000) },
    });
  }

  async enqueueTest(organizationId: string, input: z.infer<typeof testDeliverySchema>) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id: input.endpointId, organizationId, deletedAt: null },
    });
    if (!endpoint) throw AppError.notFound('Webhook endpoint not found');
    const payload = { event: input.event, data: input.payload ?? { ok: true }, test: true };
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signPayload(endpoint.secret, timestamp, JSON.stringify(payload));
    const delivery = await this.prisma.webhookDelivery.create({
      data: {
        organizationId,
        endpointId: endpoint.id,
        event: input.event,
        payload: asJson(payload),
        status: 'PENDING',
      },
    });
    return { delivery, signatureHeader: `t=${timestamp},v1=${signature}` };
  }
}
