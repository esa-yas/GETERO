# Getero

**AI-powered Enterprise Operating System**

Getero unifies ERP, CRM, HRM, Project Management, Business Intelligence, Learning Management, and an AI Business Assistant into a single multi-tenant platform for modern organizations.

---

## Educational Notice — Simulated Development History

> **Important:** This repository’s Git history represents a **simulated 4-year engineering timeline** created for educational purposes. It demonstrates how a large enterprise application evolves—architecture decisions, module growth, technical debt, refactoring, security hardening, and production readiness—not a literal chronology of a single live product team. Commit dates, author patterns, and volume (~37,897 commits) are intentionally constructed to teach students realistic large-scale software evolution.

The product codebase itself is a real, production-oriented architecture intended for study and extension.

---

## Platform Overview

| Module | Capabilities |
|--------|--------------|
| **Organization** | Multi-tenant orgs, departments, teams, hierarchy, RBAC, audit logs |
| **CRM** | Leads, pipeline, opportunities, deals, communications, sales analytics |
| **HRM** | Employees, contracts, attendance, leave, reviews, skills, goals |
| **Projects** | Projects, tasks, Kanban, sprints, milestones, time tracking, files |
| **Education (LMS)** | Courses, lessons, paths, assignments, exams, certificates, AI tutor |
| **AI Assistant** | RAG knowledge base, NL queries, reports, meeting summaries, workflows |
| **Analytics** | Executive dashboards, revenue/HR/learning/project KPIs, custom reports |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Web | Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, React Query, Zustand, Framer Motion |
| API | Node.js, Fastify, TypeScript, Prisma, PostgreSQL, Redis, WebSockets |
| AI | Python FastAPI, LangChain/LangGraph, vector store, RAG agents |
| Mobile | Flutter / Dart |
| Infra | Docker, Docker Compose, Kubernetes-ready manifests, CI/CD |

## Monorepo Structure

```
getero/
├── apps/
│   ├── web/           # Next.js enterprise web application
│   ├── api/           # Fastify API gateway & domain services
│   ├── ai-service/    # Python AI / RAG microservices
│   └── mobile/        # Flutter mobile clients
├── packages/
│   ├── database/      # Prisma schema, migrations, seed
│   ├── shared/        # Shared types, validators, constants
│   ├── ui/            # Shared design-system components
│   └── config/        # Shared TS / ESLint / Tailwind configs
├── infrastructure/    # Docker, K8s, Terraform, monitoring
├── docs/              # Architecture, ADRs, roadmap, runbooks
├── scripts/           # DevOps & educational history tooling
└── tests/             # Cross-cutting integration & e2e suites
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- Python 3.11+ (AI service)
- Flutter 3.24+ (mobile, optional)

### Local development

```bash
# Install dependencies
pnpm install

# Start infrastructure (Postgres, Redis, vector DB)
pnpm docker:up

# Generate Prisma client & run migrations
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# Start API + web (separate terminals also fine)
pnpm dev:api
pnpm dev:web

# AI service
pnpm dev:ai
```

- Web: http://localhost:3000  
- API: http://localhost:4000  
- API docs: http://localhost:4000/docs  
- AI service: http://localhost:8000/docs  

Default seed admin: `admin@getero.local` / `ChangeMe!Admin1`

## Documentation

- [Architecture Overview](docs/architecture/README.md)
- [Architecture Decision Records](docs/adr/README.md)
- [Feature Roadmap](docs/roadmap/ROADMAP.md)
- [Security Model](docs/security/SECURITY.md)
- [API Documentation](docs/api/README.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Simulated Timeline](docs/architecture/SIMULATED_TIMELINE.md)

## Development Phases (Product)

1. Foundation architecture  
2. Authentication & organizations  
3. CRM  
4. HR system  
5. Project management  
6. Education platform  
7. AI features  
8. Analytics  
9. Mobile applications  
10. Production optimization  

## Simulated Engineering Timeline

| Year | Stage | Focus |
|------|-------|--------|
| Year 1 | Foundation | Init, ADRs, DB, auth, MVP, early fixes |
| Year 2 | Growth | Business modules, APIs, perf, security, tests |
| Year 3 | Enterprise | Microservices, AI, analytics, cloud, monitoring |
| Year 4 | Mature | Enterprise hardening, mobile, automation, prod readiness |

See [SIMULATED_TIMELINE.md](docs/architecture/SIMULATED_TIMELINE.md) for the educational narrative.

## License

Proprietary — All rights reserved. Educational use of this repository’s structure and simulated history is permitted for learning.
