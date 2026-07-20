# Data Model Overview

Logical data model for Getero’s PostgreSQL schema (Prisma). Names are conceptual; exact Prisma models live in `packages/database`.

---

## Core Identity & Tenancy

```mermaid
erDiagram
  Organization ||--o{ Membership : has
  Organization ||--o{ Department : has
  User ||--o{ Membership : joins
  Role ||--o{ MembershipRole : assigned
  Membership ||--o{ MembershipRole : has
  Permission ||--o{ RolePermission : grants
  Role ||--o{ RolePermission : includes
  Organization ||--o{ AuditEvent : records

  Organization {
    string id
    string slug
    string name
    string plan
  }
  User {
    string id
    string email
    string passwordHash
  }
  Membership {
    string id
    string organizationId
    string userId
    string status
  }
```

---

## CRM

| Entity | Purpose |
|--------|---------|
| `Lead` | Inbound interest |
| `Account` | Customer/company |
| `Contact` | People at accounts |
| `Opportunity` | Pipeline deals |
| `Activity` | Calls, emails, notes |
| `Pipeline` / `Stage` | Sales process |

All entities include `organizationId`, `createdAt`, `updatedAt`, soft-delete where appropriate.

---

## HRM

| Entity | Purpose |
|--------|---------|
| `Employee` | Employment profile (may link to `User`) |
| `Contract` | Employment terms |
| `AttendanceRecord` | Time & attendance |
| `LeaveRequest` | PTO workflow |
| `PerformanceReview` | Reviews & ratings |
| `Skill` / `EmployeeSkill` | Skills graph |
| `Goal` | OKRs / goals |

---

## Projects

| Entity | Purpose |
|--------|---------|
| `Project` | Container |
| `Sprint` | Timeboxed iteration |
| `Task` | Work item |
| `Milestone` | Delivery markers |
| `TimeEntry` | Time tracking |
| `ProjectFile` | Attachments metadata |

---

## Education (LMS)

| Entity | Purpose |
|--------|---------|
| `Course` | Catalog item |
| `Lesson` | Learning unit |
| `LearningPath` | Ordered courses |
| `Enrollment` | Learner progress |
| `Assignment` / `Submission` | Work products |
| `Exam` / `ExamAttempt` | Assessments |
| `Certificate` | Completion credential |

---

## AI & Knowledge

| Entity / Store | Purpose |
|----------------|---------|
| `KnowledgeDocument` | Source doc metadata in Postgres |
| `KnowledgeChunk` (optional) | Chunk metadata pointers |
| Vector collection | Embeddings in Chroma/pgvector |
| `AiConversation` | Chat threads |
| `AiMessage` | Messages + citations JSON |

---

## Analytics & Audit

| Entity | Purpose |
|--------|---------|
| `ReportDefinition` | Saved reports |
| `Dashboard` / `Widget` | BI layout |
| `AuditEvent` | Who/what/when/where |
| `OutboxEvent` | Reliable integration events |

---

## Indexing & Constraints (Guidelines)

- Unique `(organizationId, slug)` or `(organizationId, email)` where relevant  
- Composite indexes on `(organizationId, updatedAt)` for list endpoints  
- Foreign keys always within the same organization (enforced in app + DB where possible)  

Related: [MULTI_TENANCY.md](./MULTI_TENANCY.md) · [ADR-0004](../adr/ADR-0004-prisma-orm.md)
