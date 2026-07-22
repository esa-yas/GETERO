import type { PrismaClient, Prisma } from '@getero/database';
import type { Env } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type { createConversationSchema, listQuerySchema, sendMessageSchema } from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
}

export class AiService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly env: Env,
  ) {}

  private async proxyAi(path: string, body: unknown): Promise<unknown | null> {
    if (!this.env.AI_SERVICE_URL) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.env.AI_SERVICE_TIMEOUT_MS);
    try {
      const res = await fetch(`${this.env.AI_SERVICE_URL}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      return (await res.json()) as unknown;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async listConversations(organizationId: string, userId: string, query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      userId,
      deletedAt: null as Date | null,
      ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.aiConversation.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
        include: { messages: { orderBy: { createdAt: 'asc' }, take: 1 } },
      }),
      this.prisma.aiConversation.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createConversation(
    organizationId: string,
    userId: string,
    input: z.infer<typeof createConversationSchema>,
  ) {
    const conversation = await this.prisma.aiConversation.create({
      data: {
        organizationId,
        userId,
        title: input.title ?? input.message.slice(0, 80),
        context: asJson(input.context) ?? {},
        messages: {
          create: {
            organizationId,
            role: 'USER',
            content: input.message,
          },
        },
      },
      include: { messages: true },
    });

    const proxied = await this.proxyAi('/v1/chat', {
      organizationId,
      userId,
      conversationId: conversation.id,
      message: input.message,
      context: input.context,
    });

    const assistantContent =
      proxied && typeof proxied === 'object' && proxied !== null && 'reply' in proxied
        ? String((proxied as { reply: unknown }).reply)
        : 'AI service unavailable — stub response. Configure AI_SERVICE_URL to enable live replies.';

    const assistant = await this.prisma.aiMessage.create({
      data: {
        organizationId,
        conversationId: conversation.id,
        role: 'ASSISTANT',
        content: assistantContent,
        tokenUsage: proxied && typeof proxied === 'object' && proxied !== null && 'usage' in proxied
          ? asJson((proxied as { usage: unknown }).usage)
          : undefined,
      },
    });

    return { ...conversation, messages: [...conversation.messages, assistant], proxied: Boolean(proxied) };
  }

  async getConversation(organizationId: string, userId: string, id: string) {
    const row = await this.prisma.aiConversation.findFirst({
      where: { id, organizationId, userId, deletedAt: null },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!row) throw AppError.notFound('Conversation not found');
    return row;
  }

  async sendMessage(
    organizationId: string,
    userId: string,
    conversationId: string,
    input: z.infer<typeof sendMessageSchema>,
  ) {
    await this.getConversation(organizationId, userId, conversationId);
    const userMsg = await this.prisma.aiMessage.create({
      data: {
        organizationId,
        conversationId,
        role: 'USER',
        content: input.message,
      },
    });

    const proxied = await this.proxyAi('/v1/chat', {
      organizationId,
      userId,
      conversationId,
      message: input.message,
    });

    const assistantContent =
      proxied && typeof proxied === 'object' && proxied !== null && 'reply' in proxied
        ? String((proxied as { reply: unknown }).reply)
        : 'AI service unavailable — stub response.';

    const assistant = await this.prisma.aiMessage.create({
      data: {
        organizationId,
        conversationId,
        role: 'ASSISTANT',
        content: assistantContent,
      },
    });

    return { userMessage: userMsg, assistantMessage: assistant, proxied: Boolean(proxied) };
  }

  async deleteConversation(organizationId: string, userId: string, id: string) {
    await this.getConversation(organizationId, userId, id);
    await this.prisma.aiConversation.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listDocuments(organizationId: string, query: z.infer<typeof listQuerySchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.knowledgeDocument.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.knowledgeDocument.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }
}
