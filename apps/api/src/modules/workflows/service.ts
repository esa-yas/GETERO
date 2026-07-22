import type { PrismaClient, Prisma } from '@getero/database';
import type { z } from 'zod';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type {
  createDefinitionSchema,
  definitionListSchema,
  runListSchema,
  runWorkflowSchema,
  updateDefinitionSchema,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue {
  return (value ?? {}) as Prisma.InputJsonValue;
}

export class WorkflowsService {
  constructor(private readonly prisma: PrismaClient) {}

  async listDefinitions(
    organizationId: string,
    query: z.infer<typeof definitionListSchema>,
  ) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.WorkflowDefinitionWhereInput = {
      organizationId,
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.workflowDefinition.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
        include: { _count: { select: { runs: true } } },
      }),
      this.prisma.workflowDefinition.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createDefinition(
    organizationId: string,
    input: z.infer<typeof createDefinitionSchema>,
  ) {
    return this.prisma.workflowDefinition.create({
      data: {
        organizationId,
        name: input.name,
        description: input.description,
        trigger: asJson(input.trigger),
        definition: asJson(input.definition),
        status: 'DRAFT',
      },
    });
  }

  async getDefinition(organizationId: string, id: string) {
    const def = await this.prisma.workflowDefinition.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { runs: { orderBy: { createdAt: 'desc' }, take: 10 } },
    });
    if (!def) throw AppError.notFound('Workflow not found');
    return def;
  }

  async updateDefinition(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateDefinitionSchema>,
  ) {
    const current = await this.getDefinition(organizationId, id);
    const definitionChanged = input.definition !== undefined;
    return this.prisma.workflowDefinition.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.trigger !== undefined ? { trigger: asJson(input.trigger) } : {}),
        ...(input.definition !== undefined ? { definition: asJson(input.definition) } : {}),
        ...(definitionChanged ? { version: current.version + 1 } : {}),
      },
    });
  }

  async setStatus(
    organizationId: string,
    id: string,
    status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED',
  ) {
    await this.getDefinition(organizationId, id);
    return this.prisma.workflowDefinition.update({ where: { id }, data: { status } });
  }

  async deleteDefinition(organizationId: string, id: string) {
    await this.getDefinition(organizationId, id);
    await this.prisma.workflowDefinition.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });
    return { success: true };
  }

  async listRuns(organizationId: string, query: z.infer<typeof runListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.WorkflowRunWhereInput = {
      organizationId,
      ...(query.workflowId ? { workflowId: query.workflowId } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.workflowRun.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.workflowRun.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async getRun(organizationId: string, id: string) {
    const run = await this.prisma.workflowRun.findFirst({
      where: { id, organizationId },
      include: { workflow: { select: { id: true, name: true } } },
    });
    if (!run) throw AppError.notFound('Workflow run not found');
    return run;
  }

  /** Enqueue a run. Execution is handled asynchronously by the worker. */
  async triggerRun(
    organizationId: string,
    workflowId: string,
    triggeredById: string | undefined,
    input: z.infer<typeof runWorkflowSchema>,
  ) {
    const def = await this.getDefinition(organizationId, workflowId);
    if (def.status !== 'ACTIVE') {
      throw AppError.badRequest('Workflow is not active', 'WORKFLOW_INACTIVE');
    }
    return this.prisma.workflowRun.create({
      data: {
        organizationId,
        workflowId,
        triggeredById,
        status: 'PENDING',
        input: asJson(input.input),
      },
    });
  }

  async cancelRun(organizationId: string, id: string) {
    const run = await this.getRun(organizationId, id);
    if (run.status === 'SUCCEEDED' || run.status === 'FAILED') {
      throw AppError.conflict('Run already finished', 'RUN_FINISHED');
    }
    return this.prisma.workflowRun.update({
      where: { id },
      data: { status: 'CANCELLED', finishedAt: new Date() },
    });
  }
}
