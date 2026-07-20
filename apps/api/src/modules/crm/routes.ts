import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { offsetPaginationSchema } from '../../utils/pagination.js';
import { CrmService } from './service.js';
import {
  createCustomerSchema,
  createDealSchema,
  createLeadSchema,
  createOpportunitySchema,
  createPipelineSchema,
  customerListSchema,
  idParamsSchema,
  leadListSchema,
  updateCustomerSchema,
  updateDealSchema,
  updateLeadSchema,
  updateOpportunitySchema,
  updatePipelineSchema,
} from './schemas.js';

export interface CrmRoutesOpts {
  prisma: PrismaClient;
}

const crmRoutes: FastifyPluginAsync<CrmRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new CrmService(opts.prisma);

  r.get('/customers', { schema: { tags: ['crm'], querystring: customerListSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.listCustomers(request.organizationId, request.query));
  r.post('/customers', { schema: { tags: ['crm'], body: createCustomerSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request, reply) => reply.status(201).send(await service.createCustomer(request.organizationId, request.body)));
  r.get('/customers/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.getCustomer(request.organizationId, request.params.id));
  r.patch('/customers/:id', { schema: { tags: ['crm'], params: idParamsSchema, body: updateCustomerSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request) => service.updateCustomer(request.organizationId, request.params.id, request.body));
  r.delete('/customers/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:delete') },
    async (request) => service.deleteCustomer(request.organizationId, request.params.id));

  r.get('/leads', { schema: { tags: ['crm'], querystring: leadListSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.listLeads(request.organizationId, request.query));
  r.post('/leads', { schema: { tags: ['crm'], body: createLeadSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request, reply) => reply.status(201).send(await service.createLead(request.organizationId, request.body)));
  r.get('/leads/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.getLead(request.organizationId, request.params.id));
  r.patch('/leads/:id', { schema: { tags: ['crm'], params: idParamsSchema, body: updateLeadSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request) => service.updateLead(request.organizationId, request.params.id, request.body));
  r.delete('/leads/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:delete') },
    async (request) => service.deleteLead(request.organizationId, request.params.id));

  r.get('/opportunities', { schema: { tags: ['crm'], querystring: offsetPaginationSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.listOpportunities(request.organizationId, request.query));
  r.post('/opportunities', { schema: { tags: ['crm'], body: createOpportunitySchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request, reply) => reply.status(201).send(await service.createOpportunity(request.organizationId, request.body)));
  r.get('/opportunities/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.getOpportunity(request.organizationId, request.params.id));
  r.patch('/opportunities/:id', { schema: { tags: ['crm'], params: idParamsSchema, body: updateOpportunitySchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request) => service.updateOpportunity(request.organizationId, request.params.id, request.body));
  r.delete('/opportunities/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:delete') },
    async (request) => service.deleteOpportunity(request.organizationId, request.params.id));

  r.get('/deals', { schema: { tags: ['crm'], querystring: offsetPaginationSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.listDeals(request.organizationId, request.query));
  r.post('/deals', { schema: { tags: ['crm'], body: createDealSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request, reply) => reply.status(201).send(await service.createDeal(request.organizationId, request.body)));
  r.get('/deals/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.getDeal(request.organizationId, request.params.id));
  r.patch('/deals/:id', { schema: { tags: ['crm'], params: idParamsSchema, body: updateDealSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request) => service.updateDeal(request.organizationId, request.params.id, request.body));
  r.delete('/deals/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:delete') },
    async (request) => service.deleteDeal(request.organizationId, request.params.id));

  r.get('/pipelines', { schema: { tags: ['crm'], summary: 'List pipelines' }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.listPipelines(request.organizationId));
  r.post('/pipelines', { schema: { tags: ['crm'], body: createPipelineSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request, reply) => reply.status(201).send(await service.createPipeline(request.organizationId, request.body)));
  r.get('/pipelines/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:read') },
    async (request) => service.getPipeline(request.organizationId, request.params.id));
  r.patch('/pipelines/:id', { schema: { tags: ['crm'], params: idParamsSchema, body: updatePipelineSchema }, preHandler: authTenantPerm(app, 'crm:write') },
    async (request) => service.updatePipeline(request.organizationId, request.params.id, request.body));
  r.delete('/pipelines/:id', { schema: { tags: ['crm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'crm:delete') },
    async (request) => service.deletePipeline(request.organizationId, request.params.id));
};

export default crmRoutes;
