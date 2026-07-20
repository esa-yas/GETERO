# Changelog

All notable changes to Getero are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Note:** Version milestones below align with the [simulated educational timeline](docs/architecture/SIMULATED_TIMELINE.md). Dates reflect the simulated product eras, not a live commercial release calendar.

## [4.0.0] — 2026-07 — Mature Product

### Added
- Flutter mobile applications (iOS/Android) for core workflows
- Advanced AI automation agents and workflow orchestration
- Enterprise SSO (SAML/OIDC) expansion and session policies
- Production observability stack (metrics, traces, alert runbooks)
- Large-scale query optimization and read-replica guidance

### Security
- Hardened tenant isolation checks across all domain modules
- Secure file handling pipeline with virus-scan hooks
- Rate limiting and abuse detection refinements

### Changed
- Documentation overhaul for operators and platform engineers
- Kubernetes manifests promoted to production-ready profiles

## [3.0.0] — 2025 — Enterprise Stage

### Added
- AI Business Assistant (RAG knowledge, NL analytics queries)
- Analytics platform (executive, revenue, HR, learning, projects)
- Microservice boundary for AI workloads (FastAPI)
- Cloud deployment architecture and monitoring readiness

### Changed
- API gateway patterns for multi-service routing
- Redis-backed caching and WebSocket fan-out

## [2.0.0] — 2024 — Growth Stage

### Added
- CRM (leads, pipeline, opportunities, deals)
- HRM (attendance, leave, reviews, skills, goals)
- Project management (Kanban, sprints, time tracking)
- Education / LMS (courses, exams, certificates, progress)

### Improved
- RBAC granularity and audit log coverage
- Integration and unit test suites
- Database indexing strategies for multi-tenant queries

## [1.0.0] — 2023 — Foundation MVP

### Added
- Monorepo foundation (apps + packages)
- Multi-tenant organizations, departments, teams
- Authentication (JWT sessions, OAuth scaffolding)
- Core RBAC and activity tracking
- PostgreSQL schema via Prisma with seed data

### Fixed
- Early race conditions in session refresh
- Tenant context leakage in list endpoints (post-MVP hardening)

## [0.1.0] — 2022 — Project Initialization

### Added
- Repository bootstrap, ADRs, and architecture baseline
- Docker Compose for local Postgres/Redis
- CI skeleton and coding standards
