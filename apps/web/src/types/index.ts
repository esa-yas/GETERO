export type Role = "owner" | "admin" | "manager" | "member" | "viewer";

export type Permission =
  | "crm:read"
  | "crm:write"
  | "hr:read"
  | "hr:write"
  | "projects:read"
  | "projects:write"
  | "education:read"
  | "education:write"
  | "analytics:read"
  | "ai:use"
  | "settings:manage"
  | "org:manage";

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: "starter" | "growth" | "enterprise";
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  role: Role;
  permissions: Permission[];
  organizationId: string;
  organization?: Organization;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  status: "active" | "churned" | "prospect";
  mrr: number;
  owner: string;
  lastContactAt: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  value: number;
  stage: "new" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
  owner: string;
  source: string;
}

export interface PipelineDeal {
  id: string;
  title: string;
  company: string;
  value: number;
  stage: "discovery" | "qualified" | "proposal" | "negotiation" | "closed";
  probability: number;
  owner: string;
}

export interface Employee {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  status: "active" | "on_leave" | "terminated";
  startDate: string;
}

export interface LeaveRequest {
  id: string;
  employee: string;
  type: "vacation" | "sick" | "personal" | "parental";
  startDate: string;
  endDate: string;
  status: "pending" | "approved" | "rejected";
  days: number;
}

export interface Review {
  id: string;
  employee: string;
  reviewer: string;
  cycle: string;
  rating: number;
  status: "draft" | "submitted" | "calibrated" | "complete";
}

export interface Project {
  id: string;
  name: string;
  status: "planning" | "active" | "at_risk" | "completed";
  progress: number;
  owner: string;
  dueDate: string;
  members: number;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  durationHours: number;
  enrolled: number;
  completionRate: number;
  level: "beginner" | "intermediate" | "advanced";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

export interface KpiMetric {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "flat";
}

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  amount: number;
  status: "paid" | "open" | "overdue" | "draft" | "void";
  issuedAt: string;
  dueAt: string;
}

export interface BillingPlan {
  id: string;
  name: string;
  price: number;
  interval: "month" | "year";
  description: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
  current?: boolean;
}

export interface Subscription {
  plan: string;
  status: "active" | "trialing" | "past_due" | "canceled";
  seats: number;
  seatsUsed: number;
  amount: number;
  interval: "month" | "year";
  renewsAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  type: "meeting" | "deadline" | "review" | "holiday" | "reminder";
  attendees: string[];
  location: string;
}

export interface FileItem {
  id: string;
  name: string;
  kind: "folder" | "document" | "spreadsheet" | "pdf" | "image" | "archive" | "presentation";
  size: number;
  owner: string;
  updatedAt: string;
  shared: boolean;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  status: "active" | "paused" | "draft";
  runsThisMonth: number;
  successRate: number;
  lastRunAt: string;
}

export interface WorkflowRun {
  id: string;
  workflow: string;
  status: "success" | "failed" | "running";
  trigger: string;
  startedAt: string;
  durationMs: number;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  category: "auth" | "billing" | "data" | "settings" | "security";
  ip: string;
  status: "success" | "failure";
  timestamp: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsedAt: string | null;
  status: "active" | "revoked";
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: "active" | "disabled";
  lastDeliveryAt: string | null;
  lastStatus: "success" | "failed" | "pending";
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: "mention" | "system" | "billing" | "task" | "security";
  read: boolean;
  actor: string;
  timestamp: string;
  href?: string;
}

export interface SavedReport {
  id: string;
  name: string;
  description: string;
  module: string;
  visual: "line" | "bar" | "pie" | "table";
  owner: string;
  updatedAt: string;
  schedule: "manual" | "daily" | "weekly" | "monthly";
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  module: string;
  timestamp: string;
}

export interface TaskItem {
  id: string;
  title: string;
  assignee: string;
  due: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  status: "active" | "invited" | "suspended";
  lastActive: string;
}
