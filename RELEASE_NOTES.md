# Release Notes — Getero 4.0.0

**Codename:** Horizon  
**Simulated era:** Mature product stage (Year 4)  
**Date:** 2026-07-22

## Highlights

- Unified enterprise modules: Organization, CRM, HRM, Projects, Education (LMS), AI Assistant, Analytics
- Multi-tenant RBAC with audit logging and activity tracking
- Fastify API gateway with OpenAPI docs at `/docs`
- Python FastAPI AI microservice (RAG, analytics agent, tutor, workflows)
- Next.js 15 web console and Flutter mobile client
- Docker Compose local stack and Kubernetes-ready manifests
- CI/CD workflows for build, test, and staged deploy

## Upgrade notes

1. Apply Prisma migrations (`pnpm db:migrate:deploy`).
2. Rotate JWT secrets via your secret manager — do not use `.env.example` values.
3. Re-index knowledge documents after upgrading the AI service vector schema.

## Educational notice

Repository Git history prior to the product-tree merge commits is a **simulated** multi-year engineering timeline for learning. See `README.md`.
