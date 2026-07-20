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
