/**
 * Domain event type definitions for Getero.
 *
 * Events follow a typed envelope pattern: every event has a discriminated `type`
 * string and a module-specific payload. These types are consumed by the API
 * outbox, webhook dispatcher, audit logger, and analytics pipelines.
 *
 * @see docs/adr/ADR-0008-event-audit-logging.md
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Envelope & metadata
// ---------------------------------------------------------------------------

export const eventMetadataSchema = z.object({
  organizationId: z.string().min(1),
  actorId: z.string().nullable().optional(),
  actorType: z.enum(["user", "system", "api_key", "workflow"]).default("user"),
  correlationId: z.string().optional(),
  causationId: z.string().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  source: z.string().optional(),
});

export type EventMetadata = z.infer<typeof eventMetadataSchema>;

export const domainEventEnvelopeSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  version: z.literal(1).default(1),
  occurredAt: z.string().datetime(),
  metadata: eventMetadataSchema,
  payload: z.record(z.unknown()),
});

export type DomainEventEnvelope = z.infer<typeof domainEventEnvelopeSchema>;

// ---------------------------------------------------------------------------
// CRM events
// ---------------------------------------------------------------------------

export const crmEventTypes = [
  "crm.customer.created",
  "crm.customer.updated",
  "crm.customer.deleted",
  "crm.customer.status_changed",
  "crm.contact.created",
  "crm.contact.updated",
  "crm.lead.created",
  "crm.lead.qualified",
  "crm.lead.converted",
  "crm.lead.lost",
  "crm.deal.created",
  "crm.deal.stage_changed",
  "crm.deal.won",
  "crm.deal.lost",
  "crm.deal.activity_logged",
  "crm.pipeline.created",
] as const;

export type CrmEventType = (typeof crmEventTypes)[number];

export const crmCustomerPayloadSchema = z.object({
  customerId: z.string().min(1),
  name: z.string(),
  status: z.enum(["PROSPECT", "ACTIVE", "INACTIVE", "CHURNED"]),
  ownerId: z.string().nullable().optional(),
  previousStatus: z.enum(["PROSPECT", "ACTIVE", "INACTIVE", "CHURNED"]).optional(),
});

export const crmContactPayloadSchema = z.object({
  contactId: z.string().min(1),
  customerId: z.string().nullable().optional(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email().nullable().optional(),
});

export const crmLeadPayloadSchema = z.object({
  leadId: z.string().min(1),
  title: z.string(),
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "UNQUALIFIED", "CONVERTED", "LOST"]),
  score: z.number().int().min(0).max(100).optional(),
  estimatedValue: z.number().nonnegative().nullable().optional(),
  customerId: z.string().nullable().optional(),
});

export const crmDealPayloadSchema = z.object({
  dealId: z.string().min(1),
  name: z.string(),
  status: z.enum(["OPEN", "WON", "LOST", "ON_HOLD"]),
  amount: z.number().nonnegative().nullable().optional(),
  currency: z.string().length(3).default("USD"),
  customerId: z.string().nullable().optional(),
  pipelineId: z.string().optional(),
  stageId: z.string().optional(),
  previousStageId: z.string().optional(),
  ownerId: z.string().nullable().optional(),
  closedAt: z.string().datetime().nullable().optional(),
});

export const crmDealActivityPayloadSchema = z.object({
  dealId: z.string().min(1),
  activityId: z.string().min(1),
  type: z.enum(["CALL", "EMAIL", "MEETING", "NOTE", "TASK", "OTHER"]),
  subject: z.string().nullable().optional(),
});

export type CrmCustomerEventPayload = z.infer<typeof crmCustomerPayloadSchema>;
export type CrmContactEventPayload = z.infer<typeof crmContactPayloadSchema>;
export type CrmLeadEventPayload = z.infer<typeof crmLeadPayloadSchema>;
export type CrmDealEventPayload = z.infer<typeof crmDealPayloadSchema>;
export type CrmDealActivityEventPayload = z.infer<typeof crmDealActivityPayloadSchema>;

export type CrmDomainEvent =
  | { type: "crm.customer.created"; payload: CrmCustomerEventPayload }
  | { type: "crm.customer.updated"; payload: CrmCustomerEventPayload }
  | { type: "crm.customer.deleted"; payload: Pick<CrmCustomerEventPayload, "customerId" | "name"> }
  | { type: "crm.customer.status_changed"; payload: CrmCustomerEventPayload }
  | { type: "crm.contact.created"; payload: CrmContactEventPayload }
  | { type: "crm.contact.updated"; payload: CrmContactEventPayload }
  | { type: "crm.lead.created"; payload: CrmLeadEventPayload }
  | { type: "crm.lead.qualified"; payload: CrmLeadEventPayload }
  | { type: "crm.lead.converted"; payload: CrmLeadEventPayload & { customerId: string } }
  | { type: "crm.lead.lost"; payload: CrmLeadEventPayload }
  | { type: "crm.deal.created"; payload: CrmDealEventPayload }
  | { type: "crm.deal.stage_changed"; payload: CrmDealEventPayload }
  | { type: "crm.deal.won"; payload: CrmDealEventPayload }
  | { type: "crm.deal.lost"; payload: CrmDealEventPayload }
  | { type: "crm.deal.activity_logged"; payload: CrmDealActivityEventPayload }
  | { type: "crm.pipeline.created"; payload: { pipelineId: string; name: string; isDefault: boolean } };

// ---------------------------------------------------------------------------
// HRM events
// ---------------------------------------------------------------------------

export const hrmEventTypes = [
  "hrm.employee.created",
  "hrm.employee.updated",
  "hrm.employee.terminated",
  "hrm.leave.requested",
  "hrm.leave.approved",
  "hrm.leave.rejected",
  "hrm.leave.cancelled",
  "hrm.attendance.recorded",
  "hrm.review.started",
  "hrm.review.completed",
  "hrm.goal.created",
  "hrm.goal.completed",
  "hrm.contract.signed",
] as const;

export type HrmEventType = (typeof hrmEventTypes)[number];

export const hrmEmployeePayloadSchema = z.object({
  employeeId: z.string().min(1),
  userId: z.string().min(1),
  departmentId: z.string().nullable().optional(),
  status: z.enum(["ACTIVE", "ON_LEAVE", "TERMINATED", "PROBATION"]),
  employeeNumber: z.string().nullable().optional(),
});

export const hrmLeavePayloadSchema = z.object({
  leaveRequestId: z.string().min(1),
  employeeId: z.string().min(1),
  type: z.enum(["ANNUAL", "SICK", "PERSONAL", "PARENTAL", "UNPAID", "OTHER"]),
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]),
  startDate: z.string(),
  endDate: z.string(),
  days: z.number().positive(),
  approverId: z.string().nullable().optional(),
});

export const hrmAttendancePayloadSchema = z.object({
  attendanceId: z.string().min(1),
  employeeId: z.string().min(1),
  date: z.string(),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "HALF_DAY", "REMOTE", "HOLIDAY"]),
});

export const hrmReviewPayloadSchema = z.object({
  reviewId: z.string().min(1),
  employeeId: z.string().min(1),
  reviewerId: z.string().nullable().optional(),
  status: z.enum(["DRAFT", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
  overallRating: z.number().min(0).max(5).nullable().optional(),
});

export type HrmEmployeeEventPayload = z.infer<typeof hrmEmployeePayloadSchema>;
export type HrmLeaveEventPayload = z.infer<typeof hrmLeavePayloadSchema>;
export type HrmAttendanceEventPayload = z.infer<typeof hrmAttendancePayloadSchema>;
export type HrmReviewEventPayload = z.infer<typeof hrmReviewPayloadSchema>;

export type HrmDomainEvent =
  | { type: "hrm.employee.created"; payload: HrmEmployeeEventPayload }
  | { type: "hrm.employee.updated"; payload: HrmEmployeeEventPayload }
  | { type: "hrm.employee.terminated"; payload: HrmEmployeeEventPayload & { terminationDate: string } }
  | { type: "hrm.leave.requested"; payload: HrmLeaveEventPayload }
  | { type: "hrm.leave.approved"; payload: HrmLeaveEventPayload }
  | { type: "hrm.leave.rejected"; payload: HrmLeaveEventPayload }
  | { type: "hrm.leave.cancelled"; payload: HrmLeaveEventPayload }
  | { type: "hrm.attendance.recorded"; payload: HrmAttendanceEventPayload }
  | { type: "hrm.review.started"; payload: HrmReviewEventPayload }
  | { type: "hrm.review.completed"; payload: HrmReviewEventPayload }
  | { type: "hrm.goal.created"; payload: { goalId: string; employeeId: string; title: string } }
  | { type: "hrm.goal.completed"; payload: { goalId: string; employeeId: string; title: string } }
  | { type: "hrm.contract.signed"; payload: { contractId: string; employeeId: string; type: string } };

// ---------------------------------------------------------------------------
// Billing events
// ---------------------------------------------------------------------------

export const billingEventTypes = [
  "billing.subscription.created",
  "billing.subscription.updated",
  "billing.subscription.cancelled",
  "billing.subscription.renewed",
  "billing.invoice.created",
  "billing.invoice.issued",
  "billing.invoice.paid",
  "billing.invoice.overdue",
  "billing.invoice.voided",
  "billing.payment.succeeded",
  "billing.payment.failed",
  "billing.usage.recorded",
  "billing.plan.changed",
] as const;

export type BillingEventType = (typeof billingEventTypes)[number];

export const billingSubscriptionPayloadSchema = z.object({
  subscriptionId: z.string().min(1),
  planId: z.string().min(1),
  planCode: z.string().optional(),
  status: z.enum(["TRIALING", "ACTIVE", "PAST_DUE", "CANCELED", "UNPAID", "PAUSED"]),
  quantity: z.number().int().positive(),
  currentPeriodEnd: z.string().datetime(),
  cancelAtPeriodEnd: z.boolean().optional(),
});

export const billingInvoicePayloadSchema = z.object({
  invoiceId: z.string().min(1),
  number: z.string(),
  status: z.enum(["DRAFT", "OPEN", "PAID", "VOID", "UNCOLLECTIBLE", "REFUNDED"]),
  currency: z.string().length(3),
  totalCents: z.number().int().nonnegative(),
  subscriptionId: z.string().nullable().optional(),
  dueAt: z.string().datetime().nullable().optional(),
});

export const billingPaymentPayloadSchema = z.object({
  paymentId: z.string().min(1),
  invoiceId: z.string().nullable().optional(),
  amountCents: z.number().int().positive(),
  currency: z.string().length(3),
  status: z.enum(["PENDING", "SUCCEEDED", "FAILED", "REFUNDED", "PARTIALLY_REFUNDED"]),
  method: z.enum(["CARD", "BANK_TRANSFER", "INVOICE", "WALLET", "OTHER"]).optional(),
  failureReason: z.string().nullable().optional(),
});

export const billingUsagePayloadSchema = z.object({
  usageRecordId: z.string().min(1),
  subscriptionId: z.string().nullable().optional(),
  metric: z.string().min(1),
  quantity: z.number().int().nonnegative(),
  recordedAt: z.string().datetime(),
});

export type BillingSubscriptionEventPayload = z.infer<typeof billingSubscriptionPayloadSchema>;
export type BillingInvoiceEventPayload = z.infer<typeof billingInvoicePayloadSchema>;
export type BillingPaymentEventPayload = z.infer<typeof billingPaymentPayloadSchema>;
export type BillingUsageEventPayload = z.infer<typeof billingUsagePayloadSchema>;

export type BillingDomainEvent =
  | { type: "billing.subscription.created"; payload: BillingSubscriptionEventPayload }
  | { type: "billing.subscription.updated"; payload: BillingSubscriptionEventPayload }
  | { type: "billing.subscription.cancelled"; payload: BillingSubscriptionEventPayload }
  | { type: "billing.subscription.renewed"; payload: BillingSubscriptionEventPayload }
  | { type: "billing.invoice.created"; payload: BillingInvoiceEventPayload }
  | { type: "billing.invoice.issued"; payload: BillingInvoiceEventPayload }
  | { type: "billing.invoice.paid"; payload: BillingInvoiceEventPayload }
  | { type: "billing.invoice.overdue"; payload: BillingInvoiceEventPayload }
  | { type: "billing.invoice.voided"; payload: BillingInvoiceEventPayload }
  | { type: "billing.payment.succeeded"; payload: BillingPaymentEventPayload }
  | { type: "billing.payment.failed"; payload: BillingPaymentEventPayload }
  | { type: "billing.usage.recorded"; payload: BillingUsageEventPayload }
  | { type: "billing.plan.changed"; payload: { subscriptionId: string; previousPlanId: string; newPlanId: string } };

// ---------------------------------------------------------------------------
// Projects events
// ---------------------------------------------------------------------------

export const projectsEventTypes = [
  "projects.project.created",
  "projects.project.updated",
  "projects.project.completed",
  "projects.project.archived",
  "projects.task.created",
  "projects.task.updated",
  "projects.task.completed",
  "projects.task.assigned",
  "projects.sprint.started",
  "projects.sprint.completed",
  "projects.milestone.reached",
  "projects.time.logged",
  "projects.comment.added",
] as const;

export type ProjectsEventType = (typeof projectsEventTypes)[number];

export const projectsProjectPayloadSchema = z.object({
  projectId: z.string().min(1),
  name: z.string(),
  code: z.string().nullable().optional(),
  status: z.enum(["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED", "ARCHIVED"]),
  creatorId: z.string().nullable().optional(),
});

export const projectsTaskPayloadSchema = z.object({
  taskId: z.string().min(1),
  projectId: z.string().min(1),
  title: z.string(),
  status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "CANCELLED"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  assigneeIds: z.array(z.string()).optional(),
  columnId: z.string().nullable().optional(),
  sprintId: z.string().nullable().optional(),
});

export const projectsSprintPayloadSchema = z.object({
  sprintId: z.string().min(1),
  projectId: z.string().min(1),
  name: z.string(),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"]),
});

export const projectsTimeEntryPayloadSchema = z.object({
  timeEntryId: z.string().min(1),
  projectId: z.string().min(1),
  taskId: z.string().nullable().optional(),
  userId: z.string().min(1),
  hours: z.number().positive(),
  date: z.string(),
  billable: z.boolean(),
});

export type ProjectsProjectEventPayload = z.infer<typeof projectsProjectPayloadSchema>;
export type ProjectsTaskEventPayload = z.infer<typeof projectsTaskPayloadSchema>;
export type ProjectsSprintEventPayload = z.infer<typeof projectsSprintPayloadSchema>;
export type ProjectsTimeEntryEventPayload = z.infer<typeof projectsTimeEntryPayloadSchema>;

export type ProjectsDomainEvent =
  | { type: "projects.project.created"; payload: ProjectsProjectEventPayload }
  | { type: "projects.project.updated"; payload: ProjectsProjectEventPayload }
  | { type: "projects.project.completed"; payload: ProjectsProjectEventPayload }
  | { type: "projects.project.archived"; payload: ProjectsProjectEventPayload }
  | { type: "projects.task.created"; payload: ProjectsTaskEventPayload }
  | { type: "projects.task.updated"; payload: ProjectsTaskEventPayload }
  | { type: "projects.task.completed"; payload: ProjectsTaskEventPayload }
  | { type: "projects.task.assigned"; payload: ProjectsTaskEventPayload }
  | { type: "projects.sprint.started"; payload: ProjectsSprintEventPayload }
  | { type: "projects.sprint.completed"; payload: ProjectsSprintEventPayload }
  | { type: "projects.milestone.reached"; payload: { milestoneId: string; projectId: string; name: string } }
  | { type: "projects.time.logged"; payload: ProjectsTimeEntryEventPayload }
  | { type: "projects.comment.added"; payload: { commentId: string; taskId: string; authorId: string } };

// ---------------------------------------------------------------------------
// Union helpers
// ---------------------------------------------------------------------------

export const allDomainEventTypes = [
  ...crmEventTypes,
  ...hrmEventTypes,
  ...billingEventTypes,
  ...projectsEventTypes,
] as const;

export type DomainEventType =
  | CrmEventType
  | HrmEventType
  | BillingEventType
  | ProjectsEventType;

export type DomainEvent = CrmDomainEvent | HrmDomainEvent | BillingDomainEvent | ProjectsDomainEvent;

export function isDomainEventType(value: string): value is DomainEventType {
  return (allDomainEventTypes as readonly string[]).includes(value);
}

export function eventModuleFromType(type: DomainEventType): string {
  return type.split(".")[0] ?? "unknown";
}

export function createEventEnvelope<T extends DomainEvent>(
  event: T,
  metadata: EventMetadata,
  options?: { id?: string; occurredAt?: string },
): DomainEventEnvelope {
  const id =
    options?.id ??
    (typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);

  return {
    id,
    type: event.type,
    version: 1,
    occurredAt: options?.occurredAt ?? new Date().toISOString(),
    metadata,
    payload: event.payload as Record<string, unknown>,
  };
}
