import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });

export const customerListSchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
  status: z.enum(['PROSPECT', 'ACTIVE', 'INACTIVE', 'CHURNED']).optional(),
});

export const createCustomerSchema = z.object({
  name: z.string().min(1).max(300),
  legalName: z.string().max(300).optional(),
  website: z.string().url().optional().or(z.literal('')),
  industry: z.string().max(100).optional(),
  size: z.string().max(50).optional(),
  status: z.enum(['PROSPECT', 'ACTIVE', 'INACTIVE', 'CHURNED']).default('PROSPECT'),
  ownerId: z.string().optional(),
  annualRevenue: z.number().nonnegative().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const leadListSchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'UNQUALIFIED', 'CONVERTED', 'LOST']).optional(),
  source: z.string().optional(),
});

export const createLeadSchema = z.object({
  title: z.string().min(1).max(300),
  customerId: z.string().optional(),
  contactId: z.string().optional(),
  source: z.string().max(100).optional(),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'UNQUALIFIED', 'CONVERTED', 'LOST']).default('NEW'),
  score: z.number().int().min(0).max(100).optional(),
  ownerId: z.string().optional(),
  estimatedValue: z.number().nonnegative().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

export const createOpportunitySchema = z.object({
  name: z.string().min(1).max(300),
  customerId: z.string().optional(),
  leadId: z.string().optional(),
  pipelineId: z.string().optional(),
  stageId: z.string().optional(),
  amount: z.number().nonnegative().optional(),
  probability: z.number().int().min(0).max(100).optional(),
  expectedClose: z.string().datetime().optional(),
  ownerId: z.string().optional(),
  status: z.enum(['OPEN', 'WON', 'LOST', 'ABANDONED']).optional(),
});

export const updateOpportunitySchema = createOpportunitySchema.partial();

export const createDealSchema = z.object({
  name: z.string().min(1).max(300),
  customerId: z.string().optional(),
  contactId: z.string().optional(),
  opportunityId: z.string().optional(),
  pipelineId: z.string().min(1),
  stageId: z.string().min(1),
  amount: z.number().nonnegative().optional(),
  currency: z.string().length(3).default('USD'),
  status: z.enum(['OPEN', 'WON', 'LOST', 'ON_HOLD']).default('OPEN'),
  closedAt: z.string().datetime().optional(),
  expectedClose: z.string().datetime().optional(),
  ownerId: z.string().optional(),
});

export const updateDealSchema = createDealSchema.partial();

export const createPipelineSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  isDefault: z.boolean().optional(),
  stages: z
    .array(
      z.object({
        name: z.string().min(1).max(200),
        position: z.number().int().nonnegative().optional(),
        probability: z.number().int().min(0).max(100).optional(),
        isWon: z.boolean().optional(),
        isLost: z.boolean().optional(),
      }),
    )
    .optional(),
});

export const updatePipelineSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  isDefault: z.boolean().optional(),
});
