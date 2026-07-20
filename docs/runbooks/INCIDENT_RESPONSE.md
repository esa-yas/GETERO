# Incident Response Runbook

## Purpose

Standardize detection, triage, mitigation, and recovery for Getero production incidents.

## Severity

| SEV | Description | Response |
|-----|-------------|----------|
| SEV1 | Full outage or tenant data exposure | Immediate all-hands |
| SEV2 | Major feature down (auth, AI, payments) | 15-minute ack |
| SEV3 | Degraded performance / partial failure | Business hours |
| SEV4 | Minor defect | Backlog |

## Process

1. **Detect** — alert, customer report, or synthetic check  
2. **Acknowledge** — assign incident commander (IC) in ops channel  
3. **Triage** — identify blast radius (which tenants/services)  
4. **Mitigate** — rollback, feature flag, scale, revoke keys  
5. **Communicate** — status updates every 30 minutes for SEV1/2  
6. **Resolve** — confirm SLOs restored  
7. **Postmortem** — blameless write-up within 72 hours (SEV1/2)

## First Commands

```bash
# Pod status
kubectl -n getero get pods

# Recent AI logs
kubectl -n getero logs deploy/getero-ai --tail=200

# API logs
kubectl -n getero logs deploy/getero-api --tail=200

# Compose (local/staging-like)
docker compose ps
docker compose logs --tail=200 api ai-service
```

## Tenant Isolation Incidents

If cross-tenant data exposure is suspected:

1. Rotate JWT signing material after containment  
2. Disable affected API routes via feature flags if available  
3. Preserve audit logs — do not truncate  
4. Escalate to SEV1 and follow legal/comms playbook  

## Related

- [DEPLOY.md](./DEPLOY.md)  
- [ROLLBACK.md](./ROLLBACK.md)  
- [../security/SECURITY.md](../security/SECURITY.md)  
