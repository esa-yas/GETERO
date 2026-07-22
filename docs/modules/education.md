# Education (LMS) Module

Learning management: courses, modules, lessons, enrollments, assignments, exams, certificates, and learning paths. API prefix: `/api/v1/lms`. Shared schemas: `packages/shared/src/schemas/education.ts`.

Also referred to as **LMS** in code (`lms` module key) and mobile (`education` feature).

---

## Overview

| Entity | Purpose |
|--------|---------|
| **Course** | Published learning product with slug |
| **CourseModule** | Section grouping within a course |
| **Lesson** | Content unit (markdown, video) |
| **Enrollment** | User enrolled in a course |
| **TrainingEnrollment** | HR-mandatory assignment via Employee |
| **Assignment / Submission** | Graded coursework |
| **Exam / ExamAttempt** | Timed assessments |
| **Certificate** | Completion credential |
| **LearningPath** | Ordered sequence of courses |
| **LessonProgress / CourseProgress** | Completion tracking |

Courses are tenant-scoped with unique `(organizationId, slug)`.

---

## Course Lifecycle

```
DRAFT → PUBLISHED → ARCHIVED
```

- **DRAFT** — authoring in progress; invisible to learners  
- **PUBLISHED** — open for enrollment (`publishedAt` set)  
- **ARCHIVED** — read-only; no new enrollments  

Instructors hold `lms:instruct` to publish and grade.

---

## Content Model

```
Course
 └── CourseModule (ordered by position)
      └── Lesson (markdown | video | quiz)
```

Lessons store `contentType`, optional `videoUrl`, and `durationMins`. Progress rolls up:

- **LessonProgress** — per-user completion %  
- **CourseProgress** — aggregate across published lessons  

---

## Enrollment Types

| Type | Model | Trigger |
|------|-------|---------|
| Self-enroll | `Enrollment` | User with `lms:enroll` |
| HR-assigned | `TrainingEnrollment` | HR admin links employee + course |
| Path-based | `LearningPathCourse` | Sequential unlock (future) |

Statuses: `ACTIVE`, `COMPLETED`, `DROPPED`, `SUSPENDED` (enrollment) / `ENROLLED`, `IN_PROGRESS`, `COMPLETED`, `DROPPED` (training).

---

## Assessments

### Assignments

- States: `DRAFT → PUBLISHED → CLOSED`  
- Submissions: `DRAFT → SUBMITTED → GRADED → RETURNED`  
- `maxScore` default 100; instructor feedback on grade  

### Exams

- Question types: multiple choice, true/false, short answer, essay  
- `durationMins`, `passingScore`, `maxAttempts` enforced  
- Attempt status: `IN_PROGRESS → SUBMITTED → GRADED`  

Errors: `LMS_ASSIGNMENT_PAST_DUE`, `LMS_EXAM_MAX_ATTEMPTS`.

---

## API Routes

Base: `/api/v1/lms`

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/courses` | `lms:read` | Catalog (published) |
| POST | `/courses` | `lms:write` | Create course |
| GET | `/courses/:slug` | `lms:read` | Course detail + modules |
| POST | `/courses/:id/publish` | `lms:instruct` | Publish course |
| POST | `/enrollments` | `lms:enroll` | Self-enroll |
| GET | `/my/enrollments` | `lms:read` | Current user's courses |
| POST | `/assignments/:id/submit` | `lms:enroll` | Submit assignment |
| POST | `/exams/:id/attempts` | `lms:enroll` | Start exam attempt |
| GET | `/certificates` | `lms:read` | User certificates |

Catalog endpoints respect org feature flag `lms` in `OrganizationSettings.features`.

---

## Permissions

| Permission | Role |
|------------|------|
| `lms:read` | View catalog and own progress |
| `lms:enroll` | Enroll in published courses |
| `lms:write` | Author content |
| `lms:instruct` | Publish, grade, issue certificates |
| `lms:manage` | Full LMS admin |

---

## AI Tutor Integration

The AI service **tutor agent** receives course/lesson context for:

- Explaining concepts at adjustable depth  
- Generating practice questions  
- Summarizing lesson content  

Chat requests can include `context.courseId` and `context.lessonId` (see AI module docs).

---

## Certificates

Issued on course completion when all required lessons and assessments pass:

- Unique `certificateNo` per org  
- Status: `ISSUED`, `REVOKED`, `EXPIRED`  
- Optional `expiresAt` for compliance recertification  

Webhook: `course.completed` (see `WEBHOOK_EVENT_TYPES`).

---

## Seed Data

Acme Corp includes:

- **Getero Fundamentals** — published, one module/lesson, sales rep enrolled  
- **Enterprise AI Workflows** — advanced course with RAG design assignment  
- Admin `TrainingEnrollment` in progress on fundamentals  

---

## Related

- [hrm.md](./hrm.md) — mandatory training via `TrainingEnrollment`  
- [ai.md](./ai.md) — tutor agent and knowledge ingest for course materials  
- Shared schemas: `packages/shared/src/schemas/education.ts`  
