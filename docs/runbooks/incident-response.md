# Incident Response Runbook

Standardize detection, triage, mitigation, communication, and recovery for Getero production incidents.

> **Canonical reference:** This document supersedes [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md). Keep both in sync when process changes.

---

## Purpose

Provide a repeatable playbook so on-call engineers can:

- Assess severity and blast radius quickly  
- Mitigate customer impact before root-cause analysis  
- Preserve evidence for postmortems  
- Communicate consistently with stakeholders  

---

## Severity Definitions

| SEV | Description | Examples | Response target |
|-----|-------------|----------|-----------------|
| **SEV1** | Full platform outage or confirmed data breach | API down for all tenants; cross-tenant data exposure | Immediate all-hands; IC within 5 min |
| **SEV2** | Major feature unavailable | Auth broken; AI down; payments failing | Ack within 15 min |
| **SEV3** | Degraded performance or partial failure | Slow dashboards; single module errors | Business hours; ack within 1 hr |
| **SEV4** | Minor defect, workaround exists | UI glitch, non-critical report delay | Backlog |

When in doubt, **escalate up** — downgrading is easier than recovering from under-response.

---

## Roles

| Role | Responsibility |
|------|----------------|
| **Incident Commander (IC)** | Coordinates response, assigns tasks, owns timeline |
| **Technical Lead** | Drives debugging, proposes mitigations |
| **Communications** | Status updates to customers/internal channels |
| **Scribe** | Timeline notes, commands run, decision log |

IC is the first senior engineer on scene unless explicitly delegated.

---

## Response Process

```mermaid
flowchart TD
  A[Detect] --> B[Acknowledge]
  B --> C[Triage]
  C --> D[Mitigate]
  D --> E[Communicate]
  E --> F{Resolved?}
  F -->|No| C
  F -->|Yes| G[Resolve]
  G --> H[Postmortem]
```

1. **Detect** — PagerDuty, Grafana alert, synthetic check, customer report  
2. **Acknowledge** — Claim incident in ops channel; assign IC  
3. **Triage** — Which services, which tenants, since when  
4. **Mitigate** — Rollback, scale, disable feature, revoke keys  
5. **Communicate** — SEV1/2 updates every 30 minutes minimum  
6. **Resolve** — Confirm SLOs and error budgets restored  
7. **Postmortem** — Blameless write-up within 72 hours (SEV1/2)  

---

## First 15 Minutes Checklist

- [ ] Ack incident and assign IC  
- [ ] Identify affected environment (prod/staging)  
- [ ] Check recent deploys — correlate with start time  
- [ ] Run health checks (API, AI, Postgres, Redis)  
- [ ] Estimate tenant blast radius  
- [ ] Start incident doc with timeline  
- [ ] Notify comms lead for SEV1/2  

---

## Diagnostic Commands

### Kubernetes (production)

```bash
# Pod status
kubectl -n getero get pods -o wide

# Recent events
kubectl -n getero get events --sort-by='.lastTimestamp' | tail -30

# API logs
kubectl -n getero logs deploy/getero-api --tail=200 --since=15m

# AI service logs
kubectl -n getero logs deploy/getero-ai --tail=200 --since=15m

# Restart storm check
kubectl -n getero describe deploy/getero-api | grep -A5 Conditions
```

### Docker Compose (local / staging-like)

```bash
docker compose ps
docker compose logs --tail=200 api ai-service postgres redis
curl -sf localhost:3000/health && echo "API OK"
curl -sf localhost:8001/health && echo "AI OK"
```

### Database

```bash
# Connection count (via bastion)
psql "$DATABASE_URL" -c "SELECT count(*) FROM pg_stat_activity;"

# Recent slow queries (if pg_stat_statements enabled)
psql "$DATABASE_URL" -c "SELECT query, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"
```

---

## Common Scenarios

### API 5xx spike after deploy

1. Check rollout status: `kubectl rollout status deploy/getero-api`  
2. Compare error logs for stack traces / migration failures  
3. **Mitigate:** rollback to previous image digest ([rollback.md](./rollback.md))  
4. If migration-related, assess forward-fix vs rollback with DBA  

### AI service timeouts

1. Check `/ready` — vector store and Redis connectivity  
2. Verify `OPENAI_API_KEY` secret not expired  
3. **Mitigate:** scale AI replicas; enable mock mode only in non-prod  
4. Communicate: chat degraded, core CRM/HRM still available  

### Auth failures (401/403 spike)

1. Check JWT secret rotation — API and AI must match  
2. Verify Redis session store reachable  
3. **Mitigate:** rollback auth-related config; extend token TTL temporarily if safe  

### Database connection exhaustion

1. Check API replica count × pool size vs Postgres `max_connections`  
2. Look for long-running queries blocking pool  
3. **Mitigate:** scale API down temporarily; kill offending queries; raise limit if justified  

---

## Tenant Isolation Incidents

If cross-tenant data exposure is **suspected or confirmed**:

1. **SEV1 immediately** — page security lead and legal  
2. Preserve audit logs — **do not truncate or rotate**  
3. Disable affected routes via feature flag or ingress rule  
4. Rotate JWT signing keys after containment  
5. Identify affected org IDs and notification requirements  
6. Document every query path that bypassed `organizationId` filter  

Forensics package: request IDs, audit rows, Prisma query logs, deployment SHA.

---

## Communication Templates

**Initial (internal):**

> SEV{N} — {brief description}. IC: @{name}. Started ~{time} UTC. Investigating impact on {services}. Next update in 30 min.

**Customer-facing (status page):**

> We are investigating reports of {symptom}. Some customers may experience {impact}. We will update within 30 minutes.

**Resolved:**

> The incident affecting {symptom} has been resolved as of {time} UTC. Root cause: {one line}. Postmortem to follow for SEV1/2.

---

## Postmortem Requirements

SEV1 and SEV2 require a blameless postmortem within 72 hours:

- Timeline (UTC)  
- Root cause and contributing factors  
- What went well / what didn't  
- Action items with owners and due dates  

Store postmortems in `docs/incidents/YYYY-MM-DD-title.md`.

---

## Related

- [deploy.md](./deploy.md) — deployment procedure  
- [rollback.md](./rollback.md) — rollback steps  
- [../security/SECURITY.md](../security/SECURITY.md)  
- [../engineering/observability.md](../engineering/observability.md)  
