# Getero Threat Model

Structured threat analysis for the Getero Enterprise OS using STRIDE per major component. Complements [SECURITY.md](./SECURITY.md) and [multi-tenancy](../engineering/multi-tenancy.md).

**Scope:** Production deployment (Kubernetes), API v4, AI service, web and mobile clients.  
**Out of scope:** Customer on-prem integrations, third-party IdP internals.  
**Last reviewed:** 2026-07-22  

---

## 1. System context

```
                    ┌─────────────┐
                    │   IdP/OAuth │
                    └──────┬──────┘
                           │
    Users ──► CDN/Ingress ──► Web (Next.js)
                    │              │
                    │              ▼
                    ├────────► API (Fastify) ◄──► Postgres
                    │              │
                    │              ├──► Redis
                    │              │
                    ▼              ▼
              Mobile (Flutter)   AI Service (Python)
                                      │
                                      ▼
                                 Vector DB (Chroma)
                                      │
                                      ▼
                                 Object storage (files)
```

**Trust boundaries:**

1. Internet ↔ Ingress (TLS termination)  
2. Ingress ↔ application pods (cluster network)  
3. API ↔ Postgres/Redis (data plane)  
4. API ↔ AI service (internal token)  
5. Tenant A ↔ Tenant B (logical isolation)  

---

## 2. Asset inventory

| Asset | Classification | Impact if compromised |
|-------|----------------|-------------------------|
| JWT signing keys | Critical | Full account takeover |
| Refresh token store | Critical | Persistent session hijack |
| Postgres business data | Critical | Cross-tenant data breach |
| Vector embeddings | High | Semantic leakage of documents |
| File objects | High | Confidential document exposure |
| Webhook signing secrets | High | Forged event injection |
| API keys (developer) | High | Automated data exfiltration |
| Audit logs | High | Forensics loss, compliance failure |
| LLM API keys | Medium | Cost abuse, model prompt leak |
| Redis session/cache | Medium | Session fixation, cache poisoning |

---

## 3. STRIDE — API layer

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-API-01 | Spoofing | Attacker forges JWT | RS256 + JWKS, short TTL, `iss`/`aud` validation | Key rotation delay |
| T-API-02 | Tampering | Modify request body in transit | TLS 1.2+, HSTS | Misconfigured TLS |
| T-API-03 | Repudiation | User denies destructive action | Immutable audit log with actor + IP | Log tampering if DB compromised |
| T-API-04 | Info disclosure | IDOR on `/crm/customers/:id` | Org scoping on all queries; automated IDOR tests | New endpoint regression |
| T-API-05 | DoS | Flood `/v1/ai/chat` | Rate limits (Redis), payload caps, WAF | LLM cost spike during attack |
| T-API-06 | Elevation | Member assigns admin role | RBAC on `/rbac/*`; deny by default | Compromised admin account |
| T-API-07 | Spoofing | Wrong `X-Organization-Id` | Must match JWT `orgId`; reject mismatch | Client bug sending wrong header |
| T-API-08 | Info disclosure | Verbose stack traces | Error handler sanitization plugin | Debug mode in prod misconfig |

---

## 4. STRIDE — Multi-tenancy

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-TEN-01 | Info disclosure | Cross-tenant row read | `organizationId` on all business tables; query guards | ORM raw query bypass |
| T-TEN-02 | Info disclosure | Cross-tenant search | Search index partitioned by org | Index misconfiguration |
| T-TEN-03 | Info disclosure | AI RAG retrieves wrong tenant docs | Collection name includes org ID; retrieval filter | Embedding service bug |
| T-TEN-04 | Tampering | Webhook delivers to wrong org endpoint | Endpoint scoped to org; signed payloads | Admin misconfiguration |
| T-TEN-05 | Elevation | Platform admin accesses tenant without audit | Break-glass role; mandatory audit event | Insider abuse |

**Test cases:** `apps/api/tests` IDOR regression suite; seed two orgs and assert 404/403 on cross-access.

---

## 5. STRIDE — Authentication

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-AUTH-01 | Spoofing | Credential stuffing | Lockout/backoff; optional MFA (roadmap) | Weak user passwords |
| T-AUTH-02 | Info disclosure | User enumeration on login | Generic error messages | Timing side channels |
| T-AUTH-03 | Tampering | Refresh token reuse | Rotating refresh; hash at rest | DB leak exposes hashes |
| T-AUTH-04 | Spoofing | OAuth state fixation | State parameter; PKCE | Misconfigured OAuth client |
| T-AUTH-05 | Elevation | JWT alg none attack | Explicit allowed algs | Library misconfiguration |

---

## 6. STRIDE — AI service

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-AI-01 | Info disclosure | Prompt injection exfiltrates system prompt | Prompt hardening; refuse override instructions | Novel jailbreaks |
| T-AI-02 | Info disclosure | RAG returns other tenant chunks | Tenant-scoped collections; metadata filter | Retrieval bug |
| T-AI-03 | Tampering | User uploads malicious PDF for ingest | MIME allowlist; size limits; sandbox parse | Zero-day parser vuln |
| T-AI-04 | DoS | Large document ingest | Queue + rate limit; async processing | Storage fill |
| T-AI-05 | Info disclosure | Model memorization of PII | Minimize PII in prompts; retention policy | Provider-side logging |
| T-AI-06 | Repudiation | Unlogged AI recommendation acted upon | Log prompt hash, model, tenant, user ID | Log volume cost |

See `apps/ai-service/app/prompts/` for refusal and safety templates.

---

## 7. STRIDE — Web & mobile clients

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-UI-01 | Info disclosure | XSS steals token from localStorage | HttpOnly cookies (target); CSP on web | Current demo auth store |
| T-UI-02 | Tampering | CSRF on state-changing API | SameSite cookies; CSRF token (API) | Cross-origin misconfig |
| T-UI-03 | Info disclosure | Sensitive data in client bundle | No secrets in `NEXT_PUBLIC_*` | Misplaced env vars |
| T-UI-04 | Elevation | UI shows admin actions to viewer | Server-side RBAC; UI is UX only | Confused deputy UX |
| T-MOB-01 | Info disclosure | Token in mobile logs | Secure storage; disable verbose logs in prod | Debug builds |

---

## 8. STRIDE — Webhooks & integrations

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-WH-01 | Spoofing | Fake webhook to customer endpoint | HMAC signature with timestamp; replay window | Shared secret leak |
| T-WH-02 | Tampering | MITM on webhook delivery | TLS to customer URL; pin optional | Customer insecure endpoint |
| T-WH-03 | DoS | Webhook retry storm | Exponential backoff; max attempts; DLQ | Customer downtime amplifies queue |
| T-WH-04 | Info disclosure | Webhook payload over-sharing | Event-specific payload schemas | Over-broad event subscription |
| T-INT-01 | Spoofing | Rogue API key | Key rotation; scoped permissions; audit | Leaked key in git |

Example payloads: `apps/api/src/docs/examples.ts` → `webhookExamples`.

---

## 9. STRIDE — Infrastructure (Kubernetes)

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-K8S-01 | Elevation | Compromised pod → cluster admin | RBAC least privilege; no default SA tokens | CVE in K8s |
| T-K8S-02 | Info disclosure | Secrets in ConfigMap | Secrets in K8s Secret / external vault | `configmap.yaml` has non-secret config only |
| T-K8S-03 | Tampering | Lateral movement pod-to-pod | NetworkPolicy default deny | Mislabeled namespaces |
| T-K8S-04 | DoS | Resource exhaustion | HPA, limits/requests, PDB | Traffic spike beyond max replicas |
| T-K8S-05 | Info disclosure | Public ingress to admin routes | Ingress path rules; internal-only AI metrics | Misconfigured ingress |

Manifests: `infrastructure/k8s/`.

---

## 10. STRIDE — Data at rest & backups

| Threat | Category | Description | Mitigation | Residual risk |
|--------|----------|-------------|------------|---------------|
| T-DATA-01 | Info disclosure | Unencrypted backup leak | Encrypted volumes; backup encryption | Operator error |
| T-DATA-02 | Tampering | Restore of stale malicious backup | Backup integrity checks; PITR | RPO gap |
| T-DATA-03 | Info disclosure | Postgres SQL injection | Parameterized queries (Prisma) | Raw SQL extensions |

---

## 11. Attack trees (selected)

### AT-1: Cross-tenant data access

```
Goal: Read Customer record from Org B while authenticated as Org A
├── [AND] Valid JWT for Org A
├── Try IDOR on GET /crm/customers/{orgB_customer_id}
│   ├── Blocked: query includes organizationId = orgA → 404
│   └── Bypass attempt: omit org header
│       └── Blocked: 401/403 from tenant plugin
└── Try search API with orgB keywords
    └── Blocked: index scoped to orgA
```

### AT-2: Webhook secret forgery

```
Goal: Trigger customer ERP action with fake event
├── Need valid HMAC(secret, payload)
│   ├── Brute force secret → infeasible (256-bit)
│   ├── Leak from logs → mitigated: log prefix only
│   └── Leak from DB → requires DB compromise (separate tree)
└── Replay old delivery
    └── Blocked: timestamp tolerance window
```

---

## 12. Risk register (prioritized)

| ID | Risk | Likelihood | Impact | Priority | Owner |
|----|------|------------|--------|----------|-------|
| R-01 | Cross-tenant IDOR regression | Medium | Critical | P0 | API team |
| R-02 | AI prompt injection data leak | Medium | High | P0 | AI team |
| R-03 | JWT secret in repo | Low | Critical | P0 | Platform |
| R-04 | Webhook secret leak | Low | High | P1 | Integrations |
| R-05 | LLM cost abuse | Medium | Medium | P1 | AI team |
| R-06 | XSS in web client | Low | High | P1 | Web team |
| R-07 | Insufficient audit retention | Low | Medium | P2 | Compliance |

---

## 13. Security testing matrix

| Control | Unit | Integration | E2E | Pentest |
|---------|------|-------------|-----|---------|
| RBAC enforcement | ✓ | ✓ | Partial | ✓ |
| Tenant isolation | ✓ | ✓ | — | ✓ |
| Rate limiting | ✓ | ✓ | — | ✓ |
| Webhook signatures | ✓ | ✓ | — | ✓ |
| AI tenant RAG | ✓ | ✓ | — | ✓ |
| Auth flows | ✓ | ✓ | login.spec.ts | ✓ |

Run `./scripts/dev/smoke-check.sh` after deploy for baseline health.

---

## 14. Incident response hooks

| Event | Detection | Response |
|-------|-----------|----------|
| Suspected cross-tenant access | Audit anomaly alert | Disable affected accounts; rotate keys |
| Webhook secret leak | Customer report / scan | Rotate endpoint secret; replay audit |
| LLM cost spike | Billing alert on provider | Rate limit; disable AI routes temporarily |
| K8s pod compromise | Falco / cloud alert | Isolate namespace; rotate secrets |

See [incident-response runbook](../runbooks/incident-response.md).

---

## 15. Review cadence

- **Quarterly:** Full threat model review with eng + security  
- **Per epic:** STRIDE row for new external surface  
- **Post-incident:** Update within 5 business days  
- **Pre-SOC2:** Map controls to CC6/CC7 criteria  

---

## Related documents

- [SECURITY.md](./SECURITY.md)  
- [RBAC matrix](./rbac-matrix.md)  
- [Observability](../engineering/observability.md)  
- [Multi-tenancy](../engineering/multi-tenancy.md)  
