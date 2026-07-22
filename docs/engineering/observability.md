# Observability

How Getero instruments the Fastify API and related services for logs, metrics, and traces. Goal: debug production incidents with `requestId` correlation from edge to database.

Related: [Incident response runbook](../runbooks/incident-response.md) · [API conventions](./api-conventions.md)

---

## Logging

### Logger setup

The API uses **Pino** via `apps/api/src/lib/logger.ts`:

- Service name in base fields: `{ service: 'getero-api' }`  
- Level from `LOG_LEVEL` env (default `info` in production)  
- Pretty printing in development (`pino-pretty`)  
- Redaction of secrets: `authorization`, cookies, tokens, passwords  

### Request lifecycle

`apps/api/src/middleware/request-context.ts` attaches:

| Field | Source |
|-------|--------|
| `requestId` | `x-request-id` header or generated UUID |
| `startTime` | `process.hrtime.bigint()` for latency |

On response completion, an info log is emitted:

```json
{
  "requestId": "…",
  "method": "GET",
  "url": "/billing/invoices",
  "statusCode": 200,
  "durationMs": 42.15,
  "msg": "request completed"
}
```

Child loggers inherit `requestId` for downstream service calls.

### What to log

| Level | Examples |
|-------|----------|
| `debug` | Query plans, cache hits, feature flags |
| `info` | Request completion, subscription state changes, webhook delivery |
| `warn` | Retryable failures, deprecated route usage, slow queries (>1s) |
| `error` | Unhandled exceptions, payment failures, external API 5xx |

**Do not log:** full JWTs, PAN/card data, passwords, raw PII beyond user id/email in audit contexts.

Operational errors thrown as `AppError` are **not** error-logged unless unexpected; they return structured JSON to the client.

---

## Metrics

### Request metrics (recommended)

Export per-route counters and histograms:

| Metric | Labels | Purpose |
|--------|--------|---------|
| `http_requests_total` | `method`, `route`, `status` | Traffic & error rates |
| `http_request_duration_seconds` | `method`, `route` | Latency SLOs |
| `auth_failures_total` | `reason` | Token / tenant issues |
| `rate_limit_hits_total` | `route` | Abuse detection |

Fastify hooks in `onResponse` are the natural instrumentation point alongside existing duration logging.

### Domain metrics

| Area | Examples |
|------|----------|
| Billing | `subscriptions_active`, `invoices_outstanding_cents`, `payments_failed_total` |
| Calendar | `events_created_total`, `rsvp_updates_total` |
| AI proxy | `ai_requests_total`, `ai_latency_seconds`, `rag_ingest_documents_total` |
| Webhooks | `webhook_deliveries_total`, `webhook_retries_total` |

Prefer gauges for state (active subscriptions) and counters for events (payments succeeded).

### Health endpoints

| Route | Use |
|-------|-----|
| `GET /health` | Liveness — process up |
| `GET /ready` | Readiness — DB + Redis reachable |

Orchestrators should use `/ready` for traffic routing.

---

## Traces

Distributed tracing is not yet wired by default; follow these conventions when adding OpenTelemetry:

1. Propagate `x-request-id` (or W3C `traceparent`) from web/mobile clients  
2. Create a span per HTTP request named `{method} {route}`  
3. Child spans for Prisma queries, Redis, outbound HTTP (AI service, webhooks)  
4. Set attributes: `tenant.id`, `user.id`, `http.status_code`  
5. Record exceptions on `AppError` only when `isOperational === false`  

Sampling: 100% in staging, head-based 1–10% in production unless debugging an incident.

---

## Correlation workflow

When investigating an issue:

1. Get `requestId` from the client error payload or `x-request-id` response header  
2. Search logs: `{ requestId: "…" }`  
3. Follow into webhook delivery logs / background job id if async  
4. Cross-reference audit log entries for the same org + timestamp  

Example client-visible error:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Invoice not found",
    "requestId": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
  }
}
```

---

## Alerts (starting set)

| Signal | Threshold | Action |
|--------|-----------|--------|
| 5xx rate | >1% for 5m | Page on-call |
| p95 latency | >2s for 10m | Investigate DB / downstream |
| Auth failure spike | 3× baseline | Possible credential attack |
| Webhook backlog | retries >1000 | Check endpoint health |
| DB connection errors | any sustained | Failover / pool tuning |

Tune thresholds per environment.

---

## Local development

```bash
LOG_LEVEL=debug pnpm --filter @getero/api dev
```

Pretty logs include timestamps and colorized levels. Set `x-request-id` in curl to test correlation:

```bash
curl -H "x-request-id: local-test-1" http://localhost:4000/health
```

---

## AI microservice

The Python AI service (`apps/ai-service`) should mirror:

- Structured JSON logs  
- `x-request-id` / tenant id in log context  
- `/health` and `/ready` endpoints  
- Never log document bodies at info level in production  

Cross-service calls from the API should forward auth headers and request id.
