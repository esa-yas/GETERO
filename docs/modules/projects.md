# Projects Module

Project delivery: portfolios, kanban boards, sprints, milestones, tasks, time tracking, and file attachments. API: `apps/api/src/modules/projects/`; schemas: `packages/shared/src/schemas/projects.ts`.

---

## Overview

| Entity | Purpose |
|--------|---------|
| **Project** | Top-level delivery container with budget and dates |
| **ProjectMember** | Team roles — OWNER, MANAGER, CONTRIBUTOR, VIEWER |
| **KanbanColumn** | Board columns with optional WIP limits |
| **Task** | Work items with status, priority, assignees |
| **Sprint** | Time-boxed iteration (Scrum-style) |
| **Milestone** | Major deliverable checkpoints |
| **TimeEntry** | Logged hours per task/project |
| **ProjectFile** | Attachments stored by `storageKey` |
| **TaskComment** | Threaded discussion on tasks |

Projects use unique `code` per org (e.g. `PLT-4`) for cross-module references.

---

## Project Lifecycle

```
PLANNING → ACTIVE → ON_HOLD → COMPLETED → ARCHIVED
                      ↘ CANCELLED
```

- **PLANNING** — chartering, backlog grooming  
- **ACTIVE** — primary delivery state  
- **ON_HOLD** — paused (resource reallocation)  
- **COMPLETED** — all milestones done; read-only except reports  
- **ARCHIVED** — hidden from default lists  

Completion emits `projects.project.completed`.

---

## Task Workflow

Kanban columns map to `TaskStatus` but are configurable per project. Default columns:

| Column | Typical status |
|--------|----------------|
| Backlog | BACKLOG / TODO |
| In Progress | IN_PROGRESS |
| Review | IN_REVIEW |
| Done | DONE |

Tasks support:

- **Assignees** — many-to-many via `TaskAssignee`  
- **Sprint** — optional `sprintId` for iteration planning  
- **Milestone** — optional grouping for release trains  
- **Parent/child** — sub-task hierarchy via `parentId`  
- **WIP limits** — enforced on column move (`PROJECTS_WIP_LIMIT_EXCEEDED`)  

---

## API Routes

Base: `/api/v1/projects`

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/projects` | `projects:read` | List projects |
| POST | `/projects` | `projects:write` | Create project |
| GET | `/projects/:id` | `projects:read` | Detail + members |
| GET | `/projects/:id/board` | `projects:read` | Kanban columns + tasks |
| POST | `/projects/:id/tasks` | `projects:write` | Create task |
| PATCH | `/tasks/:id` | `projects:write` | Update task / move column |
| POST | `/tasks/:id/assignees` | `projects:write` | Add assignee |
| GET | `/projects/:id/sprints` | `projects:read` | Sprint list |
| POST | `/time-entries` | `projects:write` | Log time |
| GET | `/time-entries` | `projects:read` | Timesheet report |

Board moves are optimistic on web; server validates WIP and permissions.

---

## Permissions

| Permission | Grants |
|------------|--------|
| `projects:read` | View projects and tasks |
| `projects:write` | Create/update tasks, log time |
| `projects:manage` | Project settings, members, columns |

Project **OWNER** role implies manage within that project regardless of global role.

---

## Time Tracking

`TimeEntry` fields:

- `hours` — decimal hours (max precision 2)  
- `billable` — default true; used for client billing exports  
- `date` — work date (not necessarily createdAt)  

Aggregations feed analytics dashboards and optional invoice line items.

---

## Domain Events

From `@getero/shared` `events.ts`:

- `projects.project.created`, `projects.project.completed`  
- `projects.task.created`, `projects.task.completed`, `projects.task.assigned`  
- `projects.sprint.started`, `projects.sprint.completed`  
- `projects.milestone.reached`  
- `projects.time.logged`  

---

## Client Surfaces

- **Web** — project list, kanban board, sprint burndown (analytics widget)  
- **Mobile** — assigned tasks, quick time entry, status updates  

Shared models: `apps/mobile/lib/shared/models/project.dart`, `task.dart`.

---

## Seed Data

**Getero Platform v4** (`PLT-4`) project includes:

- Four kanban columns, active Sprint 12  
- Tasks for schema work and documentation  
- Completed "Schema freeze" milestone  
- Sample time entry on schema task  

---

## Related

- [crm.md](./crm.md) — customer-linked projects (future)  
- [hrm.md](./hrm.md) — employee capacity and departments  
- [ai.md](./ai.md) — NL status reports across projects  
