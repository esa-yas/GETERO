# Billing module

Tenant-scoped billing for plans, subscriptions, invoices, payments, and usage metering. Implementation: `apps/api/src/modules/billing/`.

Related: [ADR-0011: Billing & Subscriptions](../adr/ADR-0011-billing-subscriptions.md) · [Testing guide](../engineering/testing.md)

---

## Overview

| Resource | Purpose |
|----------|---------|
| `Plan` | Recurring price definition (global or per-tenant custom) |
| `Subscription` | Org enrollment in a plan with billing period windows |
| `Invoice` + `InvoiceLineItem` | Billable document with denormalized totals |
| `Payment` | Money movement (linked or standalone) |
| `UsageRecord` | Metered quantity for future usage-based billing |

All monetary values are **integer cents**. Currency is stored as a 3-letter ISO code alongside amounts.

---

## API routes

Base path: `/api/v1/billing` (requires auth + `x-organization-id` + billing permissions).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/plans` | List global and tenant plans |
| POST | `/plans` | Create a tenant-specific plan |
| GET | `/plans/:id` | Get plan by id |
| PATCH | `/plans/:id` | Update tenant plan (global plans are read-only) |
| GET | `/subscriptions` | List subscriptions |
| POST | `/subscriptions` | Create subscription |
| GET | `/subscriptions/:id` | Subscription detail + recent invoices |
| PATCH | `/subscriptions/:id` | Update quantity, status, metadata |
| POST | `/subscriptions/:id/cancel` | Cancel now or at period end |
| GET | `/invoices` | List invoices |
| POST | `/invoices` | Create invoice from line items |
| GET | `/invoices/:id` | Invoice with line items and payments |
| POST | `/invoices/:id/pay` | Record payment and mark paid |
| POST | `/invoices/:id/void` | Void an open invoice |
| GET | `/payments` | List payments |
| POST | `/payments` | Record a standalone payment |
| GET | `/usage` | List usage records |
| POST | `/usage` | Record usage |
| GET | `/summary` | MRR, ARR, outstanding balance, lifetime paid |

---

## Key behaviors

### Invoice totals

`computeInvoiceTotals(lineItems, taxRate)` sums line items, applies a flat tax rate in `[0, 1]`, and rounds tax to the nearest cent. Used when creating invoices so stored totals match what clients see.

### MRR normalization

`monthlyRecurringCents(amountCents, interval, quantity)` converts plan amounts to monthly recurring revenue:

- `MONTHLY` — amount × quantity
- `QUARTERLY` — (amount ÷ 3) × quantity
- `YEARLY` — (amount ÷ 12) × quantity

The `/summary` endpoint aggregates MRR across active and trialing subscriptions.

### Invoice numbering

Invoices receive numbers like `INV-2026-0001` scoped per organization. A collision guard appends a timestamp suffix if the generated number already exists.

### Payment processor seam

The domain model is processor-agnostic. `externalRef` on payments holds a future Stripe charge id. No card data touches the API.

---

## Schemas

Primary Zod schemas in `schemas.ts`:

- `createPlanSchema` — plan code must match `^[a-z0-9-]+$`
- `createSubscriptionSchema` — optional period overrides; defaults derived from plan interval
- `createInvoiceSchema` — requires ≥1 line item; `taxRate` bounded 0..1
- `payInvoiceSchema` — payment method enum + optional external reference

Unit tests: `apps/api/tests/unit/billing.service.test.ts`.

---

## Multi-tenancy

Every query filters by `organizationId` from the tenant context. Global plans (`organizationId = null`) are readable by all tenants but cannot be modified by tenant admins.

---

## Future work

- Proration on plan changes
- Tax jurisdiction service (replace flat `taxRate`)
- Stripe webhook ingestion for async payment status
- Idempotency keys on invoice creation (`src/utils/idempotency.ts`)
