import type { PrismaClient, Prisma } from '@getero/database';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs, offsetPaginationSchema } from '../../utils/pagination.js';
import type { z } from 'zod';
import type {
  createCustomerSchema,
  createDealSchema,
  createLeadSchema,
  createOpportunitySchema,
  createPipelineSchema,
  customerListSchema,
  leadListSchema,
  updateCustomerSchema,
  updateDealSchema,
  updateLeadSchema,
  updateOpportunitySchema,
  updatePipelineSchema,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
}

export class CrmService {
  constructor(private readonly prisma: PrismaClient) {}

  async listCustomers(organizationId: string, query: z.infer<typeof customerListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' as const } },
              { legalName: { contains: query.search, mode: 'insensitive' as const } },
              { industry: { contains: query.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.customer.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.customer.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createCustomer(organizationId: string, input: z.infer<typeof createCustomerSchema>) {
    return this.prisma.customer.create({
      data: {
        organizationId,
        name: input.name,
        legalName: input.legalName,
        website: input.website || null,
        industry: input.industry,
        size: input.size,
        status: input.status,
        ownerId: input.ownerId,
        annualRevenue: input.annualRevenue,
        metadata: asJson(input.metadata) ?? {},
      },
    });
  }

  async getCustomer(organizationId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { contacts: true, notes: true },
    });
    if (!customer) throw AppError.notFound('Customer not found');
    return customer;
  }

  async updateCustomer(organizationId: string, id: string, input: z.infer<typeof updateCustomerSchema>) {
    await this.getCustomer(organizationId, id);
    const data: Prisma.CustomerUncheckedUpdateInput = {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.legalName !== undefined ? { legalName: input.legalName } : {}),
      ...(input.website !== undefined ? { website: input.website || null } : {}),
      ...(input.industry !== undefined ? { industry: input.industry } : {}),
      ...(input.size !== undefined ? { size: input.size } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.ownerId !== undefined ? { ownerId: input.ownerId } : {}),
      ...(input.annualRevenue !== undefined ? { annualRevenue: input.annualRevenue } : {}),
      ...(input.metadata !== undefined ? { metadata: asJson(input.metadata) } : {}),
    };
    return this.prisma.customer.update({ where: { id }, data });
  }

  async deleteCustomer(organizationId: string, id: string) {
    await this.getCustomer(organizationId, id);
    await this.prisma.customer.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listLeads(organizationId: string, query: z.infer<typeof leadListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = {
      organizationId,
      deletedAt: null as Date | null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.source ? { source: query.source } : {}),
      ...(query.search
        ? { title: { contains: query.search, mode: 'insensitive' as const } }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.lead.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.lead.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createLead(organizationId: string, input: z.infer<typeof createLeadSchema>) {
    return this.prisma.lead.create({
      data: {
        organizationId,
        title: input.title,
        customerId: input.customerId,
        contactId: input.contactId,
        source: input.source,
        status: input.status,
        score: input.score ?? 0,
        ownerId: input.ownerId,
        estimatedValue: input.estimatedValue,
        metadata: asJson(input.metadata) ?? {},
      },
    });
  }

  async getLead(organizationId: string, id: string) {
    const lead = await this.prisma.lead.findFirst({ where: { id, organizationId, deletedAt: null } });
    if (!lead) throw AppError.notFound('Lead not found');
    return lead;
  }

  async updateLead(organizationId: string, id: string, input: z.infer<typeof updateLeadSchema>) {
    await this.getLead(organizationId, id);
    const data: Prisma.LeadUncheckedUpdateInput = {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.customerId !== undefined ? { customerId: input.customerId } : {}),
      ...(input.contactId !== undefined ? { contactId: input.contactId } : {}),
      ...(input.source !== undefined ? { source: input.source } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.score !== undefined ? { score: input.score } : {}),
      ...(input.ownerId !== undefined ? { ownerId: input.ownerId } : {}),
      ...(input.estimatedValue !== undefined ? { estimatedValue: input.estimatedValue } : {}),
      ...(input.metadata !== undefined ? { metadata: asJson(input.metadata) } : {}),
    };
    return this.prisma.lead.update({ where: { id }, data });
  }

  async deleteLead(organizationId: string, id: string) {
    await this.getLead(organizationId, id);
    await this.prisma.lead.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listOpportunities(organizationId: string, query: z.infer<typeof offsetPaginationSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId, deletedAt: null as Date | null };
    const [data, total] = await Promise.all([
      this.prisma.opportunity.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.opportunity.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createOpportunity(organizationId: string, input: z.infer<typeof createOpportunitySchema>) {
    return this.prisma.opportunity.create({
      data: {
        organizationId,
        name: input.name,
        customerId: input.customerId,
        leadId: input.leadId,
        pipelineId: input.pipelineId,
        stageId: input.stageId,
        amount: input.amount,
        probability: input.probability ?? 0,
        expectedClose: input.expectedClose ? new Date(input.expectedClose) : undefined,
        ownerId: input.ownerId,
        status: input.status ?? 'OPEN',
      },
    });
  }

  async getOpportunity(organizationId: string, id: string) {
    const row = await this.prisma.opportunity.findFirst({ where: { id, organizationId, deletedAt: null } });
    if (!row) throw AppError.notFound('Opportunity not found');
    return row;
  }

  async updateOpportunity(organizationId: string, id: string, input: z.infer<typeof updateOpportunitySchema>) {
    await this.getOpportunity(organizationId, id);
    const { expectedClose, ...rest } = input;
    return this.prisma.opportunity.update({
      where: { id },
      data: {
        ...rest,
        ...(expectedClose ? { expectedClose: new Date(expectedClose) } : {}),
      },
    });
  }

  async deleteOpportunity(organizationId: string, id: string) {
    await this.getOpportunity(organizationId, id);
    await this.prisma.opportunity.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listDeals(organizationId: string, query: z.infer<typeof offsetPaginationSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId, deletedAt: null as Date | null };
    const [data, total] = await Promise.all([
      this.prisma.deal.findMany({ where, skip, take, orderBy: { createdAt: query.sortOrder } }),
      this.prisma.deal.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createDeal(organizationId: string, input: z.infer<typeof createDealSchema>) {
    return this.prisma.deal.create({
      data: {
        organizationId,
        name: input.name,
        customerId: input.customerId,
        contactId: input.contactId,
        opportunityId: input.opportunityId,
        pipelineId: input.pipelineId,
        stageId: input.stageId,
        amount: input.amount,
        currency: input.currency,
        status: input.status,
        closedAt: input.closedAt ? new Date(input.closedAt) : undefined,
        expectedClose: input.expectedClose ? new Date(input.expectedClose) : undefined,
        ownerId: input.ownerId,
      },
    });
  }

  async getDeal(organizationId: string, id: string) {
    const deal = await this.prisma.deal.findFirst({ where: { id, organizationId, deletedAt: null } });
    if (!deal) throw AppError.notFound('Deal not found');
    return deal;
  }

  async updateDeal(organizationId: string, id: string, input: z.infer<typeof updateDealSchema>) {
    await this.getDeal(organizationId, id);
    const { closedAt, expectedClose, ...rest } = input;
    return this.prisma.deal.update({
      where: { id },
      data: {
        ...rest,
        ...(closedAt ? { closedAt: new Date(closedAt) } : {}),
        ...(expectedClose ? { expectedClose: new Date(expectedClose) } : {}),
      },
    });
  }

  async deleteDeal(organizationId: string, id: string) {
    await this.getDeal(organizationId, id);
    await this.prisma.deal.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async listPipelines(organizationId: string) {
    return this.prisma.pipeline.findMany({
      where: { organizationId, deletedAt: null },
      include: { stages: { orderBy: { position: 'asc' } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createPipeline(organizationId: string, input: z.infer<typeof createPipelineSchema>) {
    return this.prisma.pipeline.create({
      data: {
        organizationId,
        name: input.name,
        description: input.description,
        isDefault: input.isDefault ?? false,
        stages: input.stages?.length
          ? {
              create: input.stages.map((s, i) => ({
                organizationId,
                name: s.name,
                position: s.position ?? i,
                probability: s.probability ?? 0,
                isWon: s.isWon ?? false,
                isLost: s.isLost ?? false,
              })),
            }
          : undefined,
      },
      include: { stages: { orderBy: { position: 'asc' } } },
    });
  }

  async getPipeline(organizationId: string, id: string) {
    const pipeline = await this.prisma.pipeline.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { stages: { orderBy: { position: 'asc' } } },
    });
    if (!pipeline) throw AppError.notFound('Pipeline not found');
    return pipeline;
  }

  async updatePipeline(organizationId: string, id: string, input: z.infer<typeof updatePipelineSchema>) {
    await this.getPipeline(organizationId, id);
    return this.prisma.pipeline.update({
      where: { id },
      data: input,
      include: { stages: { orderBy: { position: 'asc' } } },
    });
  }

  async deletePipeline(organizationId: string, id: string) {
    await this.getPipeline(organizationId, id);
    await this.prisma.pipeline.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }
}
