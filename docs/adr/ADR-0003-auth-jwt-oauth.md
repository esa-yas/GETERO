# ADR-0003: Authentication — JWT + OAuth

- **Status:** Accepted  
- **Date:** 2022-02-20 (simulated Year 1)  

## Context

Clients include browser SPA/Next.js, Flutter mobile, and service-to-service calls (API → AI). We need federated login for enterprises and simple local auth for development/education.

## Decision

- **Primary session credential:** signed JWT (HS256 in dev; RS256 viable in prod) containing `sub`, `orgId`, `roles`, `permissions`.  
- **Federation:** OAuth 2.0 / OIDC against external IdPs; API exchanges IdP tokens for Getero JWTs.  
- **AI service:** validates the same JWT (shared secret/JWKS) rather than inventing a second identity system.  
- **Internal calls:** optional `X-Internal-Token` for trusted metric fetches.

## Consequences

**Positive**

- Stateless horizontal scale for API/AI  
- Consistent auth story across clients  
- Works offline for educational local demos  

**Negative**

- JWT revocation requires short TTL + refresh or denylist  
- Secret rotation must be coordinated across API and AI  
- Careful audience/issuer validation required  
