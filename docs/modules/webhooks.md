# Webhooks module

Outbound webhook endpoints and delivery tracking for tenant integrations. Implementation: `apps/api/src/modules/webhooks/`.

Related: [Testing guide](../engineering/testing.md) · [API conventions](../engineering/api-conventions.md)

---

## Overview

| Model | Purpose |
|-------|---------|
| `WebhookEndpoint` | Subscriber URL, subscribed event types, signing secret |
| `WebhookDelivery` | Individual delivery attempt with payload and status |

Secrets are generated on endpoint creation (`whsec_…`) and returned **once**. List/detail responses expose only a `secretPreview` prefix.

---

## API routes

Base path: `/api/v1/webhooks` (requires auth + tenant context).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/endpoints` | List endpoints |
| POST | `/endpoints` | Create endpoint (returns full secret) |
| GET | `/endpoints/:id` | Endpoint detail |
| PATCH | `/endpoints/:id` | Update URL, events, active flag |
| DELETE | `/endpoints/:id` | Soft delete |
| POST | `/endpoints/:id/rotate-secret` | Rotate secret (returns new secret once) |
| GET | `/deliveries` | Paginated delivery log |
| GET | `/deliveries/:id` | Delivery detail |
| POST | `/deliveries/:id/retry` | Mark failed delivery for retry |
| POST | `/test` | Enqueue a test delivery and return signature header |

---

## Signature format

Payloads are signed with HMAC-SHA256. The signed content is:

```
{timestamp}.{raw_json_body}
```

Helpers in `service.ts`:

- `signPayload(secret, timestamp, body)` — hex digest
- `verifySignature(secret, timestamp, body, signature)` — constant-time compare

Test deliveries return a header suitable for client verification:

```
t=1700000000,v1=<hex_signature>
```

Receivers should:

1. Parse `t` and `v1` from the header
2. Recompute `signPayload(secret, t, rawBody)`
3. Compare with constant-time equality
4. Reject stale timestamps (recommended: ±5 minutes)

Unit tests: `apps/api/tests/unit/webhooks.signature.test.ts`.

---

## Delivery lifecycle

| Status | Meaning |
|--------|---------|
| `PENDING` | Queued, not yet delivered |
| `SUCCESS` | Subscriber returned 2xx |
| `FAILED` | Exhausted retries or hard failure |
| `RETRYING` | Scheduled for another attempt |

`retryDelivery` sets status to `RETRYING` and `nextRetryAt` ~60s ahead. Successful deliveries cannot be retried (`DELIVERY_DONE` conflict).

Background workers (future) should use `src/utils/retry.ts` for exponential backoff with jitter when calling subscriber URLs.

---

## Schemas

- `createEndpointSchema` — valid HTTPS URL, ≥1 event name, optional description
- `testDeliverySchema` — `endpointId`, optional `event` (default `ping`), optional payload
- `deliveryListSchema` — filter by `endpointId` and `status`

---

## Security

- Secrets never appear in list responses
- Signature verification uses `timingSafeEqual`
- Endpoints are tenant-scoped; cross-org access returns 404
- Rotate secrets without deleting endpoint history

---

## Caching and idempotency

Delivery deduplication and replay protection can use:

- `idempotencyCacheKey(orgId, 'webhooks.deliver', hash)` from `src/utils/cache-keys.ts`
- `hashIdempotencyKey(clientKey)` from `src/utils/idempotency.ts`

These utilities are available for workers enqueueing deliveries but are not yet wired into the HTTP layer.
