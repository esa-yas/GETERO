# Calendar module

Shared scheduling primitives for CRM meetings, HR interviews, project milestones, and LMS sessions. Implementation: `apps/api/src/modules/calendar/`.

Related: [ADR-0012: Calendar & Scheduling](../adr/ADR-0012-calendar-scheduling.md) · [Testing guide](../engineering/testing.md)

---

## Overview

| Model | Purpose |
|-------|---------|
| `CalendarEvent` | Tenant-scoped event with time range, status, visibility, optional recurrence |
| `EventAttendee` | User RSVP row; unique per `(eventId, userId)` |

Events link back to source records via optional `entityType` / `entityId` (polymorphic reference). The database does not enforce referential integrity on these fields — the service layer owns consistency.

---

## API routes

Base path: `/api/v1/calendar` (requires auth + tenant context).

| Method | Path | Description |
|--------|------|-------------|
| GET | `/events` | Paginated list with optional date range and filters |
| POST | `/events` | Create event; organizer auto-added as accepted attendee |
| GET | `/events/:id` | Event with attendees (includes user email) |
| PATCH | `/events/:id` | Partial update |
| DELETE | `/events/:id` | Soft delete; status set to `CANCELLED` |
| POST | `/events/:id/attendees` | Add or update attendee |
| PATCH | `/events/:id/attendees/:userId/rsvp` | Update RSVP status |
| DELETE | `/events/:id/attendees/:userId` | Remove attendee |

---

## Validation

### Schema layer (`createEventSchema`)

- `title` — required, 1–300 chars
- `startAt` / `endAt` — ISO 8601 datetimes
- `meetingUrl` — valid URL or empty string
- Defaults: `allDay=false`, `timezone=UTC`, `status=CONFIRMED`, `visibility=PRIVATE`
- Optional: `attendeeIds`, `recurrenceRule` (RFC 5545 RRULE string), `metadata`

List queries use `eventListSchema` with optional `from`, `to`, `status`, and entity filters plus offset pagination.

### Service layer

`CalendarService.createEvent` rejects ranges where `endAt < startAt` with:

- HTTP 400
- Code `INVALID_EVENT_RANGE`

Equal start and end timestamps are allowed (zero-duration events).

Unit tests: `apps/api/tests/unit/calendar.validation.test.ts`.

---

## Attendees

On create, the organizer is always included in the attendee set with status `ACCEPTED`. Additional `attendeeIds` receive status `INVITED`.

RSVP statuses: `INVITED`, `ACCEPTED`, `DECLINED`, `TENTATIVE`.

---

## Recurrence

`recurrenceRule` stores an RRULE string. Recurring instances are expanded at read time (not pre-materialized). Heavy recurrence loads may require materialization later — see ADR-0012 consequences.

---

## Soft delete

Deleted events set `deletedAt` and `status = CANCELLED`. List endpoints exclude soft-deleted rows.

---

## Integration points

Any module can attach events by setting `entityType` and `entityId` when creating an event, for example:

```json
{
  "title": "Discovery call",
  "startAt": "2026-07-22T14:00:00.000Z",
  "endAt": "2026-07-22T15:00:00.000Z",
  "entityType": "deal",
  "entityId": "deal_abc123"
}
```

Filter lists with `?entityType=deal&entityId=deal_abc123`.
