# ADR-0012: Calendar & Scheduling Model

- **Status:** Accepted
- **Date:** 2026-02-03 (simulated Year 4)

## Context

Multiple modules need scheduling: CRM meetings, HR interviews/reviews, project milestones, and LMS live sessions. We want one calendar primitive rather than per-module ad-hoc date fields, with attendee RSVP and linkage back to source entities.

## Decision

- Introduce `CalendarEvent` and `EventAttendee` as shared, tenant-scoped primitives.
- `CalendarEvent` carries `startAt`/`endAt`/`timezone`/`allDay`, `status` (confirmed/tentative/cancelled), `visibility`, and optional `recurrenceRule` (RFC 5545 RRULE string, expanded at read time — not pre-materialized).
- **Polymorphic linkage** via `entityType`/`entityId` (e.g., `deal`/`<id>`) lets any module attach events without a foreign key per module. Indexed on `(entityType, entityId)`.
- `EventAttendee` holds RSVP `status` and `isOptional`; unique on `(eventId, userId)`.
- Organizer is a `User`; events are always scoped to an `Organization`.

## Consequences

**Positive**

- One scheduling surface, one API (`/api/v1/calendar`), reused across modules.
- Polymorphic linkage avoids schema churn as new modules add scheduling.

**Negative**

- Polymorphic references are not enforced by the DB; integrity is the service layer's responsibility.
- Recurrence expansion at read time adds compute; heavy recurring loads may need materialization later.
