import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { BillingService } from './service.js';
import {
  cancelSubscriptionSchema,
  createInvoiceSchema,
  createPaymentSchema,
  createPlanSchema,
  createSubscriptionSchema,
  createUsageSchema,
  idParamsSchema,
  invoiceListSchema,
  payInvoiceSchema,
  paymentListSchema,
  planListSchema,
  subscriptionListSchema,
  updatePlanSchema,
  updateSubscriptionSchema,
  usageListSchema,
} from './schemas.js';

export interface BillingRoutesOpts {
  prisma: PrismaClient;
}

const billingRoutes: FastifyPluginAsync<BillingRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new BillingService(opts.prisma);
  const READ = 'org:read';
  const WRITE = 'org:manage';

  // Summary
  r.get('/summary', { schema: { tags: ['billing'], summary: 'Billing summary (MRR, ARR, outstanding)' }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.summary(request.organizationId));

  // Plans
  r.get('/plans', { schema: { tags: ['billing'], querystring: planListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listPlans(request.organizationId, request.query));
  r.post('/plans', { schema: { tags: ['billing'], body: createPlanSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.createPlan(request.organizationId, request.body)));
  r.get('/plans/:id', { schema: { tags: ['billing'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getPlan(request.organizationId, request.params.id));
  r.patch('/plans/:id', { schema: { tags: ['billing'], params: idParamsSchema, body: updatePlanSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.updatePlan(request.organizationId, request.params.id, request.body));

  // Subscriptions
  r.get('/subscriptions', { schema: { tags: ['billing'], querystring: subscriptionListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listSubscriptions(request.organizationId, request.query));
  r.post('/subscriptions', { schema: { tags: ['billing'], body: createSubscriptionSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.createSubscription(request.organizationId, request.body)));
  r.get('/subscriptions/:id', { schema: { tags: ['billing'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getSubscription(request.organizationId, request.params.id));
  r.patch('/subscriptions/:id', { schema: { tags: ['billing'], params: idParamsSchema, body: updateSubscriptionSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.updateSubscription(request.organizationId, request.params.id, request.body));
  r.post('/subscriptions/:id/cancel', { schema: { tags: ['billing'], params: idParamsSchema, body: cancelSubscriptionSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.cancelSubscription(request.organizationId, request.params.id, request.body.atPeriodEnd));

  // Invoices
  r.get('/invoices', { schema: { tags: ['billing'], querystring: invoiceListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listInvoices(request.organizationId, request.query));
  r.post('/invoices', { schema: { tags: ['billing'], body: createInvoiceSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.createInvoice(request.organizationId, request.body)));
  r.get('/invoices/:id', { schema: { tags: ['billing'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getInvoice(request.organizationId, request.params.id));
  r.post('/invoices/:id/pay', { schema: { tags: ['billing'], params: idParamsSchema, body: payInvoiceSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.payInvoice(request.organizationId, request.params.id, request.body));
  r.post('/invoices/:id/void', { schema: { tags: ['billing'], params: idParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.voidInvoice(request.organizationId, request.params.id));

  // Payments
  r.get('/payments', { schema: { tags: ['billing'], querystring: paymentListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listPayments(request.organizationId, request.query));
  r.post('/payments', { schema: { tags: ['billing'], body: createPaymentSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.createPayment(request.organizationId, request.body)));

  // Usage
  r.get('/usage', { schema: { tags: ['billing'], querystring: usageListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listUsage(request.organizationId, request.query));
  r.post('/usage', { schema: { tags: ['billing'], body: createUsageSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.recordUsage(request.organizationId, request.body)));
};

export default billingRoutes;
