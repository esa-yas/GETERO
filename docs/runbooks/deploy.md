# Deploy Runbook

## Environments

| Env | Purpose | Trigger |
|-----|---------|---------|
| local | Developer machines | `docker compose` / `pnpm dev:*` |
| staging | Pre-prod validation | CD on `main` or staging branch |
| production | Live tenants | Tagged release / manual approval |

## Preconditions

- [ ] CI green on commit SHA  
- [ ] Migrations reviewed (`packages/database`)  
- [ ] Secrets present in target environment  
- [ ] Rollback plan identified (previous image digest) — see [ROLLBACK.md](./ROLLBACK.md)

## Local / Compose

```bash
cp .env.example .env
docker compose up -d --build
pnpm db:migrate
pnpm db:seed
```

## Kubernetes Deploy

```bash
kubectl apply -f infrastructure/k8s/namespace.yaml
kubectl apply -f infrastructure/k8s/

# Wait for rollouts
kubectl -n getero rollout status deploy/getero-api
kubectl -n getero rollout status deploy/getero-web
kubectl -n getero rollout status deploy/getero-ai
```

## Database Migrations

```bash
# From CI job or bastion with network access
pnpm db:migrate
```

Run migrations **before** switching traffic when additive; for breaking changes use expand/contract.

## AI Service Notes

- Ensure `JWT_SECRET` / JWKS matches API  
- Warm vector backend health (`/ready`)  
- Confirm `OPENAI_API_KEY` only in envs that should bill LLM usage  

## Verification Checklist

- [ ] `/health` OK on API & AI  
- [ ] Login works on web  
- [ ] Sample CRM list for seed tenant  
- [ ] AI `/v1/chat` returns (mock or live)  
- [ ] Dashboards show traffic  

## Related

- [ROLLBACK.md](./ROLLBACK.md)  
- [INCIDENT_RESPONSE.md](./INCIDENT_RESPONSE.md)  
