/**
 * Shared permission keys used by API RBAC and web capability checks.
 */
export const PERMISSIONS = [
  "org:read",
  "org:write",
  "org:billing",
  "users:read",
  "users:write",
  "rbac:manage",
  "crm:customers:read",
  "crm:customers:write",
  "crm:leads:read",
  "crm:leads:write",
  "crm:deals:read",
  "crm:deals:write",
  "crm:pipeline:manage",
  "hrm:employees:read",
  "hrm:employees:write",
  "hrm:attendance:write",
  "hrm:leave:approve",
  "hrm:reviews:write",
  "projects:read",
  "projects:write",
  "projects:admin",
  "education:courses:read",
  "education:courses:write",
  "education:teach",
  "education:grade",
  "ai:chat",
  "ai:ingest",
  "ai:reports",
  "analytics:read",
  "analytics:manage",
  "audit:read",
  "notifications:read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_KEYS = [
  "SUPER_ADMIN",
  "ORG_ADMIN",
  "MANAGER",
  "EMPLOYEE",
  "INSTRUCTOR",
  "STUDENT",
  "SALES_REP",
] as const;

export type RoleKey = (typeof ROLE_KEYS)[number];
