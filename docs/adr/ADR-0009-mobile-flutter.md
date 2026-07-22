# ADR-0009: Mobile — Flutter Choice

- **Status:** Accepted  
- **Date:** 2024-02-01 (simulated Year 4)  

## Context

Getero needs iOS/Android clients for approvals, CRM lite, notifications, and learning. Options: React Native, Flutter, native Kotlin/Swift.

## Decision

Use **Flutter / Dart** for `apps/mobile`:

- Single codebase with strong UI consistency  
- Good performance for form-heavy enterprise flows  
- Clear separation from the Next.js web stack (avoids forcing RN into the monorepo JS graph)  
- Strong offline-capable UX for approvals and field workflows
## Consequences

**Positive**

- Productive cross-platform UI  
- Distinct mobile architecture module in the monorepo  

**Negative**

- Second UI language/tooling chain  
- Some packages duplication vs web design system (bridge via API contracts + `@getero/shared` ideas)  
