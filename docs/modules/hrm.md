# HRM Module

Human resource management: employee records, org structure, leave, attendance, performance reviews, skills, and mandatory training enrollments. API implementation: `apps/api/src/modules/hrm/`; schemas: `packages/shared/src/schemas/hrm.ts`.

---

## Overview

| Entity | Purpose |
|--------|---------|
| **Employee** | Links a `User` to org HR record |
| **Department / Team** | Org structure and reporting lines |
| **EmploymentContract** | Contract type, dates, compensation |
| **LeaveRequest / LeaveBalance** | Time-off workflow and balances |
| **AttendanceRecord** | Daily presence tracking |
| **PerformanceReview** | Periodic review cycles |
| **EmployeeGoal** | OKR-style individual goals |
| **Skill / EmployeeSkill** | Competency matrix |
| **TrainingEnrollment** | HR-assigned course completion |

Employees are 1:1 with users (`userId` unique). A user without an `Employee` row is not on the HR roster.

---

## Employee Status

| Status | Meaning |
|--------|---------|
| `ACTIVE` | Currently employed |
| `ON_LEAVE` | Extended leave (HR-set) |
| `PROBATION` | Probationary period |
| `TERMINATED` | Separated; record retained |

Termination emits `hrm.employee.terminated` with `terminationDate`.

---

## Leave Workflow

```mermaid
stateDiagram-v2
  [*] --> PENDING: Employee submits
  PENDING --> APPROVED: Manager approves
  PENDING --> REJECTED: Manager rejects
  PENDING --> CANCELLED: Employee cancels
  APPROVED --> [*]
  REJECTED --> [*]
  CANCELLED --> [*]
```

**Rules:**

- `days` computed from `startDate` / `endDate` (business-day calendar configurable per org)  
- Balance check: `entitled - used - pending >= requested days`  
- Overlapping approved leave rejected (`HRM_LEAVE_OVERLAP`)  
- Approver must hold `hrm:approve` (typically manager role)  

Events: `hrm.leave.requested`, `hrm.leave.approved`, `hrm.leave.rejected`.

---

## API Routes

Base: `/api/v1/hrm`

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/employees` | `hrm:read` | Employee directory |
| GET | `/employees/:id` | `hrm:read` | Profile + manager chain |
| POST | `/employees` | `hrm:manage` | Onboard employee |
| GET | `/leave-requests` | `hrm:read` | List (filter by status) |
| POST | `/leave-requests` | `hrm:write` | Submit request |
| POST | `/leave-requests/:id/approve` | `hrm:approve` | Approve |
| POST | `/leave-requests/:id/reject` | `hrm:approve` | Reject |
| GET | `/leave-balances` | `hrm:read` | Balances by employee/year |
| GET | `/reviews` | `hrm:read` | Performance reviews |
| POST | `/reviews` | `hrm:manage` | Start review cycle |
| GET | `/goals` | `hrm:read` | Employee goals |

Self-service routes allow employees with `hrm:write` to submit leave for their own `employeeId` only.

---

## Permissions

| Permission | Typical holder |
|------------|----------------|
| `hrm:read` | All employees — directory, own leave |
| `hrm:write` | Self-service leave, profile updates |
| `hrm:approve` | Managers — leave and review sign-off |
| `hrm:manage` | HR admin — onboarding, contracts, reviews |

---

## Org Structure

- **Departments** support hierarchy via `parentId` and optional `managerId` (User)  
- **Teams** belong to departments; **TeamMember** links users  
- **Employee.managerId** forms the reporting chain (self-referential)  

Engineering → Platform team and Sales → Enterprise Sales are seeded in demo data.

---

## Performance & Goals

- Reviews progress `DRAFT → IN_PROGRESS → COMPLETED`  
- `overallRating` on 0–5 scale; `goals` JSON for structured criteria  
- Employee goals track `progress` 0–100 and `GoalStatus`  

Mobile managers receive push/in-app notifications on pending approvals.

---

## Integration Points

- **LMS** — `TrainingEnrollment` ties HR compliance training to `Course`  
- **Projects** — time entries optionally billable per employee department  
- **Calendar** — approved leave blocks availability (future sync)  
- **AI** — sentiment on review comments; attrition risk signals  

---

## Seed Data

Acme Corp seed includes:

- Three employees (admin, sales rep, instructor)  
- Annual leave balance and approved vacation for sales rep  
- H1 performance review for admin  
- TypeScript skill on admin employee  

---

## Related

- [education.md](./education.md) — LMS and training enrollments  
- [projects.md](./projects.md) — delivery teams and time tracking  
- Shared events: `hrm.*` in `packages/shared/src/events.ts`  
