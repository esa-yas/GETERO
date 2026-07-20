# Getero Security Model

Security controls for the multi-tenant Getero platform across API, AI, web, and mobile.

---

## 1. Authentication

| Mechanism | Usage |
|-----------|--------|
| Email/password | Local/dev and non-federated orgs |
| OAuth/OIDC | Enterprise IdP federation |
| JWT access tokens | Short-lived API & AI credentials |
| Refresh tokens | Rotating; stored hashed server-side |
| Internal token | Service metrics bridge (`X-Internal-Token`) |

**Requirements**

- Validate `iss`, `aud`, `exp`, signature on every protected route  
- Prefer RS256 + JWKS in production; HS256 acceptable for local education  
- Lockout / backoff on repeated failed logins  
- MFA optional at organization policy level (roadmap)

---

## 2. Authorization (RBAC)

- Permissions namespaced by module (`crm:*`, `hrm:*`, `ai:*`, …)  
- Enforce on server; client checks are UX only  
- Deny by default  
- Platform admin break-glass is audited  

---

## 3. Tenant Isolation

- Row-level `organizationId` on all business tables  
- AI vector collections per tenant  
- Reject `X-Tenant-Id` mismatches vs JWT `orgId`  
- Automated tests for IDOR regressions  

See [MULTI_TENANCY.md](../architecture/MULTI_TENANCY.md).

---

## 4. Encryption

| Data | Control |
|------|---------|
| In transit | TLS 1.2+ at ingress; internal mTLS optional |
| At rest | Cloud disk encryption; Postgres TDE/provider KMS |
| Secrets | Env / secret manager; never commit `.env` |
| Passwords | Strong KDF (e.g. argon2/bcrypt) |
| Files | Encrypted object storage; signed short-lived URLs |

---

## 5. Rate Limits & Abuse

- Redis-backed token buckets at API edge  
- Stricter quotas on AI routes (`/v1/chat`, embeddings, ingest)  
- Per-IP and per-user/org dimensions  
- Payload size limits on ingest & transcript endpoints  

---

## 6. File Handling

- Allowlist MIME types and extensions  
- Max size limits; virus/malware scanning in production path  
- Store outside web root; serve via signed URLs  
- Strip active content from uploads where feasible  
- Tenant-prefixed object keys  

---

## 7. AI-Specific Risks

| Risk | Mitigation |
|------|------------|
| Prompt injection | System prompts + retrieval gating; don’t execute tools blindly |
| Data leakage across tenants | Collection isolation + authz |
| Secret exfiltration in logs | Redact tokens/keys; structured logging policy |
| Cost abuse | Quotas, max tokens, mock mode in non-prod |

---

## 8. Logging & Privacy

- Audit authentication, RBAC changes, exports, deletes  
- No raw passwords, JWTs, or full cardholder data in logs  
- Retention policy for audit and application logs  

---

## 9. Secure Development

- Dependency scanning in CI  
- Secret scanning  
- Least-privilege cloud IAM  
- Regular restore tests for backups  

---

## 10. Incident Contact (Template)

1. Declare incident severity (SEV1–SEV4)  
2. Follow [incident response runbook](../runbooks/incident-response.md)  
3. Rotate affected credentials  
4. Postmortem within 72 hours for SEV1/SEV2  

Related: [ADR-0003](../adr/ADR-0003-auth-jwt-oauth.md) · [ADR-0007](../adr/ADR-0007-rbac-model.md)
