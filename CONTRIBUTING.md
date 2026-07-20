# Contributing to Getero

Thank you for contributing. Getero is structured as a pnpm monorepo with clear module boundaries.

## Educational history notice

This repository includes a **simulated multi-year Git history** for learning. Do not treat historical commit authorship or dates as a literal commercial product chronology. See `README.md` and `docs/architecture/SIMULATED_TIMELINE.md`.

## Development workflow

1. Fork / branch from `main` using `feat/`, `fix/`, `docs/`, or `chore/` prefixes.
2. `pnpm install` and `pnpm docker:up`.
3. `pnpm db:generate && pnpm db:migrate && pnpm db:seed`.
4. Run `pnpm dev:api` and `pnpm dev:web`.
5. Add tests for behavioral changes.
6. Open a PR with summary, test plan, and risk notes.

## Code standards

- TypeScript strict mode for JS/TS packages.
- Tenant isolation on every org-scoped query (`organizationId`).
- Prefer explicit errors (`AppError`) over thrown strings.
- No secrets in commits; use `.env.example` as the contract.
- Keep PRs focused; large cross-module changes need an ADR.

## Modules

| Area | Path |
|------|------|
| API | `apps/api` |
| Web | `apps/web` |
| AI | `apps/ai-service` |
| Mobile | `apps/mobile` |
| Schema | `packages/database` |

## Commit messages

Use clear, imperative subjects (optionally conventional prefixes):

- `feat: add leave approval workflow`
- `fix: resolve CRM search pagination total`
- `security: enforce tenant filter on deal list`

## Security

Report vulnerabilities privately to the maintainers. Do not file public issues for exploitable defects.
