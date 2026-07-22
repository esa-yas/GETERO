# Deploy Runbook

Procedures for deploying Getero to local, staging, and production environments.

---

## Environments

| Env | Purpose | Trigger | URL pattern |
|-----|---------|---------|-------------|
| **local** | Developer machines | Manual | `localhost:3000` / `:8001` |
| **staging** | Pre-prod validation | CD on `main` | `staging.getero.example` |
| **production** | Live tenants | Tagged release + approval | `app.getero.example` |

---

## Preconditions (All Non-Local Deploys)

- [ ] CI green on target commit SHA  
- [ ] Database migrations reviewed (`packages/database/prisma/migrations/`)  
- [ ] `@getero/shared` builds cleanly (`pnpm --filter @getero/shared typecheck`)  
- [ ] Secrets present in target environment (JWT, DB, Redis, OpenAI)  
- [ ] Rollback plan documented — previous image digest noted  
- [ ] Change window communicated for production (if required)  

---

## Local / Docker Compose

```bash
cp .env.example .env
# Edit DATABASE_URL, JWT_SECRET as needed

docker compose up -d --build
pnpm install
pnpm db:migrate
pnpm db:seed

# Verify
curl -sf localhost:3000/health
curl -sf localhost:8001/health
```

Default credentials after seed: `admin@getero.local` / `ChangeMe!Admin1`.

---

## Build Artifacts

Monorepo build order:

```bash
pnpm install --frozen-lockfile
pnpm --filter @getero/shared build
pnpm --filter @getero/database exec prisma generate
pnpm --filter @getero/api build
pnpm --filter @getero/web build
# AI service: Docker image build (see apps/ai-service/Dockerfile)
```

CI should cache pnpm store and Prisma client generation.

---

## Staging Deploy (Kubernetes)

```bash
export IMAGE_TAG=$(git rev-parse --short HEAD)

# Build & push (example — adjust registry)
docker build -t registry.example/getero/api:$IMAGE_TAG -f apps/api/Dockerfile .
docker build -t registry.example/getero/web:$IMAGE_TAG -f apps/web/Dockerfile .
docker build -t registry.example/getero/ai:$IMAGE_TAG -f apps/ai-service/Dockerfile .
docker push registry.example/getero/api:$IMAGE_TAG
# ... push web, ai

# Apply manifests with tag substitution
kubectl -n getero-staging set image deploy/getero-api api=registry.example/getero/api:$IMAGE_TAG
kubectl -n getero-staging set image deploy/getero-web web=registry.example/getero/web:$IMAGE_TAG
kubectl -n getero-staging set image deploy/getero-ai ai=registry.example/getero/ai:$IMAGE_TAG
```

Or apply full manifest set:

```bash
kubectl apply -f infrastructure/k8s/namespace.yaml
kubectl apply -f infrastructure/k8s/
```

### Wait for rollouts

```bash
kubectl -n getero-staging rollout status deploy/getero-api --timeout=300s
kubectl -n getero-staging rollout status deploy/getero-web --timeout=300s
kubectl -n getero-staging rollout status deploy/getero-ai --timeout=300s
```

---

## Production Deploy

Production requires **manual approval** after staging verification.

1. Tag release: `git tag v4.x.y && git push origin v4.x.y`  
2. CI builds immutable images tagged with version + SHA  
3. Run migrations (see below) **before** traffic switch for additive changes  
4. Rolling update with `maxUnavailable: 0`, `maxSurge: 1`  
5. Run verification checklist  
6. Monitor error rate and latency for 30 minutes  

If verification fails → [rollback.md](./rollback.md) immediately.

---

## Database Migrations

```bash
# From CI job or bastion with DATABASE_URL
pnpm db:migrate
```

### Migration strategy

| Change type | Deploy order |
|-------------|--------------|
| Additive (new column/table) | Migrate → deploy app |
| Expand/contract (rename, type change) | Multi-phase across releases |
| Destructive drop | Ensure app no longer reads column; backup first |

Never run destructive migrations without verified backup and rollback script.

### Seed (non-production only)

```bash
pnpm db:seed   # staging/dev — NOT production
```

---

## Service-Specific Notes

### API (`apps/api`)

- Requires `DATABASE_URL`, `JWT_SECRET`, `REDIS_URL`  
- Prisma client must be generated in image build  
- Health: `GET /health`  

### Web (`apps/web`)

- Set `NEXT_PUBLIC_API_URL` at build time  
- Static assets served from CDN in production  
- Health: root page or `/api/health` if configured  

### AI Service (`apps/ai-service`)

- `JWT_SECRET` must match API  
- `OPENAI_API_KEY` only in envs that should bill LLM usage  
- Warm vector backend: `GET /ready` before marking deploy complete  
- Mock mode acceptable in staging without key  

---

## Verification Checklist

After every deploy:

- [ ] `GET /health` returns 200 on API  
- [ ] `GET /health` and `GET /ready` on AI service  
- [ ] Login flow works on web (JWT issued)  
- [ ] `x-organization-id` routes return data for seed tenant  
- [ ] CRM customer list loads (`/api/v1/crm/customers`)  
- [ ] AI chat returns response (mock or live)  
- [ ] No elevated 5xx rate in Grafana (15 min window)  
- [ ] Database migration version matches expected  

---

## Feature Flags & Gradual Rollout

Organization features stored in `OrganizationSettings.features` JSON:

```json
{ "crm": true, "hrm": true, "ai": true }
```

For risky features, enable per staging org first, then pilot tenants, then global default in seed/settings template.

---

## Rollback Triggers

Rollback immediately if:

- Error rate > 5% for 5 minutes post-deploy  
- Auth completely broken  
- Migration failure mid-deploy  
- Cross-tenant data leak suspected  

See [rollback.md](./rollback.md) for commands.

---

## Related

- [incident-response.md](./incident-response.md)  
- [rollback.md](./rollback.md)  
- [../architecture/overview.md](../architecture/overview.md)  
- [../engineering/observability.md](../engineering/observability.md)  
