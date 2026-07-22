/**
 * Cross-app constants for Getero modules, plans, and operational defaults.
 */

export const APP_NAME = "Getero" as const;
export const APP_TAGLINE = "AI-powered Enterprise Operating System" as const;
export const APP_VERSION = "4.0.0" as const;

export const API_VERSION = "v1" as const;
export const DEFAULT_PAGE_SIZE = 20 as const;
export const MAX_PAGE_SIZE = 100 as const;

export const MODULE_KEYS = [
  "organization",
  "crm",
  "hrm",
  "projects",
  "lms",
  "analytics",
  "ai",
  "billing",
  "calendar",
  "files",
  "workflows",
] as const;

export type ModuleKey = (typeof MODULE_KEYS)[number];

export const MODULE_LABELS: Record<ModuleKey, string> = {
  organization: "Organization",
  crm: "CRM",
  hrm: "Human Resources",
  projects: "Projects",
  lms: "Learning",
  analytics: "Analytics",
  ai: "AI Assistant",
  billing: "Billing",
  calendar: "Calendar",
  files: "Files",
  workflows: "Workflows",
};

export const PLAN_CODES = ["starter", "growth", "enterprise"] as const;
export type PlanCode = (typeof PLAN_CODES)[number];

export const PLAN_LIMITS: Record<
  PlanCode,
  {
    seats: number | null;
    apiCallsPerMonth: number;
    aiTokensPerMonth: number;
    storageGb: number;
    auditRetentionDays: number;
    webhooks: boolean;
    sso: boolean;
  }
> = {
  starter: {
    seats: 5,
    apiCallsPerMonth: 10_000,
    aiTokensPerMonth: 100_000,
    storageGb: 1,
    auditRetentionDays: 7,
    webhooks: false,
    sso: false,
  },
  growth: {
    seats: 50,
    apiCallsPerMonth: 250_000,
    aiTokensPerMonth: 1_000_000,
    storageGb: 50,
    auditRetentionDays: 90,
    webhooks: true,
    sso: false,
  },
  enterprise: {
    seats: null,
    apiCallsPerMonth: 1_000_000,
    aiTokensPerMonth: 5_000_000,
    storageGb: 100,
    auditRetentionDays: 3650,
    webhooks: true,
    sso: true,
  },
};

export const WEBHOOK_EVENT_TYPES = [
  "customer.created",
  "customer.updated",
  "deal.won",
  "deal.lost",
  "invoice.paid",
  "invoice.overdue",
  "employee.created",
  "leave.requested",
  "leave.approved",
  "project.completed",
  "course.completed",
  "workflow.failed",
] as const;

export type WebhookEventType = (typeof WEBHOOK_EVENT_TYPES)[number];

export const NOTIFICATION_CHANNELS = ["IN_APP", "EMAIL", "PUSH", "SLACK"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
] as const;

export const CURRENCY_CODES = ["USD", "EUR", "GBP", "AED", "SGD", "JPY"] as const;
export type CurrencyCode = (typeof CURRENCY_CODES)[number];

export const RATE_LIMITS = {
  anonymous: { windowMs: 60_000, max: 60 },
  authenticated: { windowMs: 60_000, max: 600 },
  ai: { windowMs: 60_000, max: 30 },
  webhooks: { windowMs: 60_000, max: 120 },
} as const;
