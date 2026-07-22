# ADR-0011: Billing & Subscriptions Model

- **Status:** Accepted
- **Date:** 2025-11-14 (simulated Year 4)

## Context

Getero needs to monetize per organization with plans, recurring subscriptions, invoices, and payments. Requirements: multi-currency-ready, seat-based limits, usage metering, and a clean seam to plug an external payment processor (Stripe-style) later without leaking processor concepts into the domain.

## Decision

- Model billing entirely in our own schema: `Plan`, `Subscription`, `Invoice`, `InvoiceLineItem`, `Payment`, `UsageRecord`.
- Store all monetary values as **integer cents** (`amountCents`, `totalCents`) to avoid floating-point drift; currency held alongside as an ISO code.
- `Plan` is global by default (`organizationId = null`) but supports per-tenant custom plans (`organizationId` set) — enables enterprise bespoke pricing.
- `Subscription` owns the billing period window (`currentPeriodStart/End`) and trial/cancel state; it references a `Plan` and belongs to an `Organization`.
- `Invoice` carries denormalized `subtotalCents`/`taxCents`/`totalCents` plus nested `InvoiceLineItem[]`; `number` is globally unique for external references.
- `Payment` is decoupled from `Invoice` (nullable link) so standalone/credit payments are representable. `externalRef` holds the processor charge id.
- `UsageRecord` captures metered dimensions (e.g., `active_users`) for future usage-based billing.
- All tenant-scoped billing queries filter by `organizationId`; processor integration is isolated behind the `billing` service.

## Consequences

**Positive**

- Deterministic money math (cents), audit-friendly invoices, processor-agnostic domain.
- Seat limits and usage records enable enforcement and metered billing later.

**Negative**

- We reimplement some processor bookkeeping (invoice numbering, proration) ourselves.
- Tax handling is simplified (flat field) and will need a tax service for real jurisdictions.
