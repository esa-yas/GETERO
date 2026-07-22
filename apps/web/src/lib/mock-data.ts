import type {
  Invoice,
  BillingPlan,
  Subscription,
  CalendarEvent,
  FileItem,
  Workflow,
  WorkflowRun,
  AuditEntry,
  ApiKey,
  Webhook,
  AppNotification,
  SavedReport,
  ActivityItem,
  TaskItem,
  TeamMember,
} from "@/types";

export const customers = [
  {
    id: "cus_01",
    name: "Elena Marquez",
    company: "Harbor Logistics",
    email: "elena@harbor.log",
    status: "active" as const,
    mrr: 12800,
    owner: "Sam Okonkwo",
    lastContactAt: "2026-07-18",
  },
  {
    id: "cus_02",
    name: "Jonah Reed",
    company: "Brightline Health",
    email: "jreed@brightline.health",
    status: "active" as const,
    mrr: 9400,
    owner: "Priya Shah",
    lastContactAt: "2026-07-20",
  },
  {
    id: "cus_03",
    name: "Maya Chen",
    company: "Northwind Labs",
    email: "maya@northwind.io",
    status: "prospect" as const,
    mrr: 0,
    owner: "Sam Okonkwo",
    lastContactAt: "2026-07-15",
  },
  {
    id: "cus_04",
    name: "Omar Farouk",
    company: "Atlas Fabrication",
    email: "omar@atlasfab.com",
    status: "churned" as const,
    mrr: 0,
    owner: "Leah Kim",
    lastContactAt: "2026-05-02",
  },
  {
    id: "cus_05",
    name: "Sofia Bergman",
    company: "Polaris Retail",
    email: "sofia@polaris.retail",
    status: "active" as const,
    mrr: 21200,
    owner: "Priya Shah",
    lastContactAt: "2026-07-21",
  },
];

export const leads = [
  { id: "lead_1", name: "Chris Dalton", company: "Vertex Energy", value: 48000, stage: "new" as const, owner: "Sam Okonkwo", source: "Inbound" },
  { id: "lead_2", name: "Nina Alvarez", company: "Cascade Bank", value: 120000, stage: "qualified" as const, owner: "Priya Shah", source: "Partner" },
  { id: "lead_3", name: "Tom Hughes", company: "Kinetic Media", value: 36000, stage: "proposal" as const, owner: "Leah Kim", source: "Event" },
  { id: "lead_4", name: "Aisha Rahman", company: "Cedar Schools", value: 78000, stage: "negotiation" as const, owner: "Sam Okonkwo", source: "Outbound" },
  { id: "lead_5", name: "Ben Ortiz", company: "Lumen Robotics", value: 95000, stage: "qualified" as const, owner: "Priya Shah", source: "Referral" },
  { id: "lead_6", name: "Grace Park", company: "Summit Foods", value: 54000, stage: "new" as const, owner: "Leah Kim", source: "Inbound" },
];

export const pipelineDeals = [
  { id: "deal_1", title: "ERP rollout", company: "Harbor Logistics", value: 186000, stage: "negotiation" as const, probability: 70, owner: "Sam Okonkwo" },
  { id: "deal_2", title: "LMS enterprise", company: "Cedar Schools", value: 92000, stage: "proposal" as const, probability: 55, owner: "Priya Shah" },
  { id: "deal_3", title: "CRM expansion", company: "Polaris Retail", value: 64000, stage: "qualified" as const, probability: 40, owner: "Leah Kim" },
  { id: "deal_4", title: "AI pilot", company: "Northwind Labs", value: 45000, stage: "discovery" as const, probability: 25, owner: "Sam Okonkwo" },
  { id: "deal_5", title: "HR suite", company: "Brightline Health", value: 110000, stage: "negotiation" as const, probability: 65, owner: "Priya Shah" },
  { id: "deal_6", title: "Analytics pack", company: "Vertex Energy", value: 38000, stage: "closed" as const, probability: 100, owner: "Leah Kim" },
];

export const employees = [
  { id: "emp_1", name: "Ava Thompson", title: "Head of People", department: "People", email: "ava@getero.local", status: "active" as const, startDate: "2022-03-14" },
  { id: "emp_2", name: "Marcus Li", title: "Senior Engineer", department: "Engineering", email: "marcus@getero.local", status: "active" as const, startDate: "2023-01-09" },
  { id: "emp_3", name: "Helena Ruiz", title: "Sales Manager", department: "Revenue", email: "helena@getero.local", status: "on_leave" as const, startDate: "2021-08-22" },
  { id: "emp_4", name: "Daniel Cho", title: "Product Designer", department: "Design", email: "daniel@getero.local", status: "active" as const, startDate: "2024-02-01" },
  { id: "emp_5", name: "Fatima Noor", title: "Finance Lead", department: "Finance", email: "fatima@getero.local", status: "active" as const, startDate: "2020-11-16" },
];

export const leaveRequests = [
  { id: "lv_1", employee: "Helena Ruiz", type: "vacation" as const, startDate: "2026-07-20", endDate: "2026-07-31", status: "approved" as const, days: 10 },
  { id: "lv_2", employee: "Marcus Li", type: "personal" as const, startDate: "2026-08-04", endDate: "2026-08-05", status: "pending" as const, days: 2 },
  { id: "lv_3", employee: "Daniel Cho", type: "sick" as const, startDate: "2026-07-18", endDate: "2026-07-19", status: "approved" as const, days: 2 },
  { id: "lv_4", employee: "Ava Thompson", type: "parental" as const, startDate: "2026-09-01", endDate: "2026-11-30", status: "pending" as const, days: 64 },
];

export const reviews = [
  { id: "rev_1", employee: "Marcus Li", reviewer: "Ava Thompson", cycle: "H1 2026", rating: 4.6, status: "complete" as const },
  { id: "rev_2", employee: "Daniel Cho", reviewer: "Ava Thompson", cycle: "H1 2026", rating: 4.2, status: "calibrated" as const },
  { id: "rev_3", employee: "Helena Ruiz", reviewer: "Fatima Noor", cycle: "H1 2026", rating: 4.8, status: "submitted" as const },
  { id: "rev_4", employee: "Fatima Noor", reviewer: "Ava Thompson", cycle: "H1 2026", rating: 4.5, status: "draft" as const },
];

export const projects = [
  { id: "prj_1", name: "Customer 360 rollout", status: "active" as const, progress: 68, owner: "Priya Shah", dueDate: "2026-09-15", members: 8 },
  { id: "prj_2", name: "HRIS migration", status: "at_risk" as const, progress: 42, owner: "Ava Thompson", dueDate: "2026-08-30", members: 5 },
  { id: "prj_3", name: "Learning paths v2", status: "planning" as const, progress: 18, owner: "Daniel Cho", dueDate: "2026-10-12", members: 4 },
  { id: "prj_4", name: "Revenue analytics", status: "active" as const, progress: 81, owner: "Fatima Noor", dueDate: "2026-08-08", members: 6 },
  { id: "prj_5", name: "Mobile field app", status: "completed" as const, progress: 100, owner: "Marcus Li", dueDate: "2026-06-01", members: 7 },
];

export const courses = [
  { id: "crs_1", title: "Enterprise CRM mastery", category: "Revenue", durationHours: 6, enrolled: 214, completionRate: 72, level: "intermediate" as const },
  { id: "crs_2", title: "Manager coaching essentials", category: "People", durationHours: 4, enrolled: 98, completionRate: 81, level: "beginner" as const },
  { id: "crs_3", title: "Project delivery systems", category: "Operations", durationHours: 8, enrolled: 156, completionRate: 64, level: "advanced" as const },
  { id: "crs_4", title: "AI literacy for operators", category: "AI", durationHours: 3, enrolled: 320, completionRate: 88, level: "beginner" as const },
];

export const revenueSeries = [
  { month: "Jan", revenue: 420, pipeline: 610 },
  { month: "Feb", revenue: 455, pipeline: 640 },
  { month: "Mar", revenue: 490, pipeline: 700 },
  { month: "Apr", revenue: 510, pipeline: 720 },
  { month: "May", revenue: 548, pipeline: 760 },
  { month: "Jun", revenue: 590, pipeline: 810 },
  { month: "Jul", revenue: 620, pipeline: 860 },
];

export const headcountSeries = [
  { month: "Jan", hires: 4, attrition: 1 },
  { month: "Feb", hires: 3, attrition: 2 },
  { month: "Mar", hires: 6, attrition: 1 },
  { month: "Apr", hires: 2, attrition: 1 },
  { month: "May", hires: 5, attrition: 3 },
  { month: "Jun", hires: 4, attrition: 1 },
  { month: "Jul", hires: 7, attrition: 2 },
];

export const moduleUsage = [
  { name: "CRM", value: 34 },
  { name: "Projects", value: 22 },
  { name: "HR", value: 18 },
  { name: "Education", value: 14 },
  { name: "AI", value: 12 },
];

export const funnelSeries = [
  { stage: "Visitors", value: 18400 },
  { stage: "Signups", value: 6200 },
  { stage: "Activated", value: 3450 },
  { stage: "Paying", value: 1280 },
  { stage: "Expansion", value: 410 },
];

// ── Billing ────────────────────────────────────────────────────────────────
export const subscription: Subscription = {
  plan: "Enterprise",
  status: "active",
  seats: 250,
  seatsUsed: 218,
  amount: 7480,
  interval: "month",
  renewsAt: "2026-08-01",
};

export const billingSummary = {
  mrr: 62400,
  arr: 748800,
  mrrDelta: "+5.1%",
  arrDelta: "+11.4%",
  outstanding: 18650,
  outstandingCount: 3,
  nextInvoiceAmount: 7480,
  nextInvoiceDate: "2026-08-01",
  paymentMethod: "Visa •••• 4242",
};

export const invoices: Invoice[] = [
  { id: "inv_1041", number: "INV-2026-1041", customer: "Harbor Logistics", amount: 12800, status: "paid", issuedAt: "2026-07-01", dueAt: "2026-07-15" },
  { id: "inv_1042", number: "INV-2026-1042", customer: "Polaris Retail", amount: 21200, status: "paid", issuedAt: "2026-07-01", dueAt: "2026-07-15" },
  { id: "inv_1043", number: "INV-2026-1043", customer: "Brightline Health", amount: 9400, status: "open", issuedAt: "2026-07-05", dueAt: "2026-07-25" },
  { id: "inv_1044", number: "INV-2026-1044", customer: "Cedar Schools", amount: 6250, status: "overdue", issuedAt: "2026-06-10", dueAt: "2026-06-24" },
  { id: "inv_1045", number: "INV-2026-1045", customer: "Vertex Energy", amount: 3000, status: "overdue", issuedAt: "2026-06-18", dueAt: "2026-07-02" },
  { id: "inv_1046", number: "INV-2026-1046", customer: "Northwind Labs", amount: 4500, status: "draft", issuedAt: "2026-07-20", dueAt: "2026-08-03" },
  { id: "inv_1047", number: "INV-2026-1047", customer: "Lumen Robotics", amount: 15400, status: "paid", issuedAt: "2026-06-01", dueAt: "2026-06-15" },
  { id: "inv_1048", number: "INV-2026-1048", customer: "Summit Foods", amount: 9400, status: "open", issuedAt: "2026-07-12", dueAt: "2026-07-26" },
  { id: "inv_1049", number: "INV-2026-1049", customer: "Kinetic Media", amount: 5200, status: "void", issuedAt: "2026-05-20", dueAt: "2026-06-03" },
];

export const plans: BillingPlan[] = [
  {
    id: "plan_starter",
    name: "Starter",
    price: 0,
    interval: "month",
    description: "For small teams evaluating Getero across a single module.",
    features: ["Up to 5 seats", "CRM & Projects", "Community support", "1 GB file storage", "7-day audit retention"],
    cta: "Downgrade",
  },
  {
    id: "plan_growth",
    name: "Growth",
    price: 49,
    interval: "month",
    description: "Scaling operations that need automation and analytics.",
    features: ["Up to 50 seats", "All operational modules", "Workflows & automation", "Standard analytics", "Email support", "90-day audit retention"],
    cta: "Switch to Growth",
  },
  {
    id: "plan_enterprise",
    name: "Enterprise",
    price: 149,
    interval: "month",
    description: "Advanced governance, SSO, and dedicated support at scale.",
    features: ["Unlimited seats", "Advanced RBAC & SSO", "Custom workflows", "Full analytics & reports", "API & webhooks", "Priority 24/7 support", "Unlimited audit retention"],
    highlighted: true,
    cta: "Current plan",
    current: true,
  },
];

// ── Calendar ─────────────────────────────────────────────────────────────────
export const calendarEvents: CalendarEvent[] = [
  { id: "evt_1", title: "Weekly revenue sync", date: "2026-07-22", time: "09:30", durationMinutes: 45, type: "meeting", attendees: ["Priya Shah", "Sam Okonkwo", "Fatima Noor"], location: "Zoom" },
  { id: "evt_2", title: "Harbor Logistics QBR", date: "2026-07-22", time: "14:00", durationMinutes: 60, type: "meeting", attendees: ["Sam Okonkwo", "Elena Marquez"], location: "Client HQ" },
  { id: "evt_3", title: "HRIS migration cutover", date: "2026-07-24", time: "18:00", durationMinutes: 120, type: "deadline", attendees: ["Ava Thompson", "Marcus Li"], location: "War room" },
  { id: "evt_4", title: "H1 performance calibration", date: "2026-07-27", time: "11:00", durationMinutes: 90, type: "review", attendees: ["Ava Thompson", "Fatima Noor"], location: "Room 4B" },
  { id: "evt_5", title: "Product design critique", date: "2026-07-28", time: "15:30", durationMinutes: 60, type: "meeting", attendees: ["Daniel Cho", "Marcus Li"], location: "Figma" },
  { id: "evt_6", title: "Cedar Schools proposal due", date: "2026-07-29", time: "17:00", durationMinutes: 30, type: "deadline", attendees: ["Priya Shah"], location: "—" },
  { id: "evt_7", title: "Company all-hands", date: "2026-07-30", time: "10:00", durationMinutes: 60, type: "meeting", attendees: ["Everyone"], location: "Main hall" },
  { id: "evt_8", title: "Summer holiday", date: "2026-07-31", time: "00:00", durationMinutes: 1440, type: "holiday", attendees: [], location: "—" },
  { id: "evt_9", title: "Renewal reminder — Enterprise", date: "2026-08-01", time: "08:00", durationMinutes: 15, type: "reminder", attendees: ["Fatima Noor"], location: "—" },
  { id: "evt_10", title: "Learning paths v2 kickoff", date: "2026-07-23", time: "13:00", durationMinutes: 45, type: "meeting", attendees: ["Daniel Cho", "Ava Thompson"], location: "Zoom" },
];

// ── Files ──────────────────────────────────────────────────────────────────
export const files: FileItem[] = [
  { id: "file_1", name: "FY26 Board Deck", kind: "presentation", size: 8_400_000, owner: "Fatima Noor", updatedAt: "2026-07-21", shared: true },
  { id: "file_2", name: "Customer Contracts", kind: "folder", size: 0, owner: "Priya Shah", updatedAt: "2026-07-20", shared: true },
  { id: "file_3", name: "Harbor Logistics MSA.pdf", kind: "pdf", size: 1_240_000, owner: "Sam Okonkwo", updatedAt: "2026-07-19", shared: true },
  { id: "file_4", name: "Revenue Model Q3", kind: "spreadsheet", size: 640_000, owner: "Fatima Noor", updatedAt: "2026-07-18", shared: false },
  { id: "file_5", name: "Brand Guidelines", kind: "document", size: 320_000, owner: "Daniel Cho", updatedAt: "2026-07-15", shared: true },
  { id: "file_6", name: "Product screenshots", kind: "image", size: 4_100_000, owner: "Daniel Cho", updatedAt: "2026-07-14", shared: false },
  { id: "file_7", name: "HRIS export.zip", kind: "archive", size: 22_800_000, owner: "Ava Thompson", updatedAt: "2026-07-12", shared: false },
  { id: "file_8", name: "Onboarding Handbook", kind: "document", size: 890_000, owner: "Ava Thompson", updatedAt: "2026-07-10", shared: true },
  { id: "file_9", name: "Pipeline Forecast", kind: "spreadsheet", size: 720_000, owner: "Priya Shah", updatedAt: "2026-07-09", shared: true },
  { id: "file_10", name: "Security Audit 2026.pdf", kind: "pdf", size: 2_050_000, owner: "Marcus Li", updatedAt: "2026-07-05", shared: false },
];

// ── Workflows ────────────────────────────────────────────────────────────────
export const workflows: Workflow[] = [
  { id: "wf_1", name: "Lead auto-assignment", description: "Route inbound leads to reps by territory and load.", trigger: "New lead created", status: "active", runsThisMonth: 342, successRate: 99.1, lastRunAt: "2026-07-22 08:41" },
  { id: "wf_2", name: "Overdue invoice reminder", description: "Email finance and customer when an invoice passes due date.", trigger: "Invoice overdue", status: "active", runsThisMonth: 46, successRate: 100, lastRunAt: "2026-07-22 06:00" },
  { id: "wf_3", name: "Onboarding checklist", description: "Provision accounts and assign training on new hire.", trigger: "Employee created", status: "active", runsThisMonth: 7, successRate: 100, lastRunAt: "2026-07-21 09:15" },
  { id: "wf_4", name: "Churn risk alert", description: "Notify CSM when account health drops below threshold.", trigger: "Health score < 60", status: "paused", runsThisMonth: 12, successRate: 91.6, lastRunAt: "2026-07-18 12:30" },
  { id: "wf_5", name: "Weekly exec digest", description: "Compile KPIs and send a Monday morning summary.", trigger: "Schedule · Mon 07:00", status: "active", runsThisMonth: 4, successRate: 100, lastRunAt: "2026-07-20 07:00" },
  { id: "wf_6", name: "Deal-won Slack post", description: "Celebrate closed-won deals in #wins.", trigger: "Deal stage = closed", status: "draft", runsThisMonth: 0, successRate: 0, lastRunAt: "—" },
];

export const workflowRuns: WorkflowRun[] = [
  { id: "run_1", workflow: "Lead auto-assignment", status: "success", trigger: "New lead created", startedAt: "2026-07-22 08:41", durationMs: 820 },
  { id: "run_2", workflow: "Overdue invoice reminder", status: "success", trigger: "Invoice overdue", startedAt: "2026-07-22 06:00", durationMs: 1450 },
  { id: "run_3", workflow: "Lead auto-assignment", status: "success", trigger: "New lead created", startedAt: "2026-07-22 05:12", durationMs: 760 },
  { id: "run_4", workflow: "Churn risk alert", status: "failed", trigger: "Health score < 60", startedAt: "2026-07-18 12:30", durationMs: 300 },
  { id: "run_5", workflow: "Onboarding checklist", status: "success", trigger: "Employee created", startedAt: "2026-07-21 09:15", durationMs: 5400 },
  { id: "run_6", workflow: "Weekly exec digest", status: "success", trigger: "Schedule", startedAt: "2026-07-20 07:00", durationMs: 3200 },
  { id: "run_7", workflow: "Lead auto-assignment", status: "running", trigger: "New lead created", startedAt: "2026-07-22 08:59", durationMs: 0 },
];

// ── Admin / Audit ────────────────────────────────────────────────────────────
export const auditLog: AuditEntry[] = [
  { id: "aud_1", actor: "admin@getero.local", action: "user.role.updated", target: "leah@getero.local", category: "settings", ip: "203.0.113.24", status: "success", timestamp: "2026-07-22 08:52" },
  { id: "aud_2", actor: "priya@getero.local", action: "customer.exported", target: "customers.csv", category: "data", ip: "198.51.100.9", status: "success", timestamp: "2026-07-22 08:10" },
  { id: "aud_3", actor: "system", action: "invoice.paid", target: "INV-2026-1042", category: "billing", ip: "—", status: "success", timestamp: "2026-07-22 07:31" },
  { id: "aud_4", actor: "unknown", action: "auth.login.failed", target: "admin@getero.local", category: "auth", ip: "185.220.101.7", status: "failure", timestamp: "2026-07-22 03:14" },
  { id: "aud_5", actor: "marcus@getero.local", action: "apikey.created", target: "sk_live_prod", category: "security", ip: "203.0.113.24", status: "success", timestamp: "2026-07-21 16:45" },
  { id: "aud_6", actor: "sam@getero.local", action: "deal.deleted", target: "deal_9", category: "data", ip: "203.0.113.88", status: "success", timestamp: "2026-07-21 14:22" },
  { id: "aud_7", actor: "admin@getero.local", action: "webhook.disabled", target: "wh_2", category: "settings", ip: "203.0.113.24", status: "success", timestamp: "2026-07-21 11:03" },
  { id: "aud_8", actor: "ava@getero.local", action: "auth.login", target: "ava@getero.local", category: "auth", ip: "198.51.100.42", status: "success", timestamp: "2026-07-21 09:00" },
  { id: "aud_9", actor: "unknown", action: "auth.mfa.failed", target: "fatima@getero.local", category: "security", ip: "185.220.101.7", status: "failure", timestamp: "2026-07-20 22:47" },
  { id: "aud_10", actor: "fatima@getero.local", action: "billing.plan.changed", target: "Enterprise", category: "billing", ip: "198.51.100.9", status: "success", timestamp: "2026-07-20 10:15" },
];

export const apiKeys: ApiKey[] = [
  { id: "key_1", name: "Production server", prefix: "sk_live_a1b2", scopes: ["read", "write"], createdAt: "2026-01-12", lastUsedAt: "2026-07-22", status: "active" },
  { id: "key_2", name: "Analytics ETL", prefix: "sk_live_9f8e", scopes: ["read"], createdAt: "2026-03-04", lastUsedAt: "2026-07-21", status: "active" },
  { id: "key_3", name: "Zapier integration", prefix: "sk_live_3c2d", scopes: ["read", "write"], createdAt: "2026-05-19", lastUsedAt: "2026-07-19", status: "active" },
  { id: "key_4", name: "Legacy import", prefix: "sk_live_77aa", scopes: ["read", "write"], createdAt: "2025-11-01", lastUsedAt: null, status: "revoked" },
];

export const webhooks: Webhook[] = [
  { id: "wh_1", url: "https://hooks.acme.io/getero/deals", events: ["deal.won", "deal.lost"], status: "active", lastDeliveryAt: "2026-07-22 08:40", lastStatus: "success" },
  { id: "wh_2", url: "https://ops.internal/getero/invoices", events: ["invoice.paid", "invoice.overdue"], status: "disabled", lastDeliveryAt: "2026-07-19 10:00", lastStatus: "failed" },
  { id: "wh_3", url: "https://slack.hooks/getero/wins", events: ["deal.won"], status: "active", lastDeliveryAt: "2026-07-21 14:22", lastStatus: "success" },
  { id: "wh_4", url: "https://audit.vault/getero/security", events: ["auth.login.failed", "apikey.created"], status: "active", lastDeliveryAt: null, lastStatus: "pending" },
];

// ── Notifications ────────────────────────────────────────────────────────────
export const notifications: AppNotification[] = [
  { id: "ntf_1", title: "Priya mentioned you", body: "@you can you review the Cedar Schools proposal before EOD?", category: "mention", read: false, actor: "Priya Shah", timestamp: "2026-07-22 08:55", href: "/crm/pipeline" },
  { id: "ntf_2", title: "Invoice overdue", body: "INV-2026-1044 for Cedar Schools is 28 days overdue.", category: "billing", read: false, actor: "System", timestamp: "2026-07-22 06:00", href: "/billing/invoices" },
  { id: "ntf_3", title: "New device sign-in", body: "A new sign-in from Chrome on macOS was detected.", category: "security", read: false, actor: "System", timestamp: "2026-07-22 03:14", href: "/admin/audit-log" },
  { id: "ntf_4", title: "Task assigned", body: "You were assigned 'Finalize Q3 revenue model'.", category: "task", read: true, actor: "Fatima Noor", timestamp: "2026-07-21 17:20", href: "/dashboard" },
  { id: "ntf_5", title: "Workflow failed", body: "'Churn risk alert' failed on its last run.", category: "system", read: true, actor: "System", timestamp: "2026-07-18 12:30", href: "/workflows" },
  { id: "ntf_6", title: "Deal won 🎉", body: "Vertex Energy — Analytics pack closed at $38,000.", category: "system", read: true, actor: "Leah Kim", timestamp: "2026-07-18 09:11", href: "/crm/pipeline" },
  { id: "ntf_7", title: "Seat limit approaching", body: "You are using 218 of 250 seats on Enterprise.", category: "billing", read: true, actor: "System", timestamp: "2026-07-17 08:00", href: "/billing/plans" },
];

// ── Reports ──────────────────────────────────────────────────────────────────
export const savedReports: SavedReport[] = [
  { id: "rep_1", name: "Revenue vs pipeline", description: "Monthly booked revenue against open pipeline.", module: "Revenue", visual: "line", owner: "Fatima Noor", updatedAt: "2026-07-21", schedule: "weekly" },
  { id: "rep_2", name: "Headcount movement", description: "Hires and attrition trended by month.", module: "People", visual: "bar", owner: "Ava Thompson", updatedAt: "2026-07-20", schedule: "monthly" },
  { id: "rep_3", name: "Module engagement", description: "Weekly active usage share by module.", module: "Product", visual: "pie", owner: "Marcus Li", updatedAt: "2026-07-19", schedule: "weekly" },
  { id: "rep_4", name: "Conversion funnel", description: "Visitor-to-expansion funnel with drop-off.", module: "Growth", visual: "bar", owner: "Priya Shah", updatedAt: "2026-07-18", schedule: "daily" },
  { id: "rep_5", name: "Overdue receivables", description: "Aging report for open and overdue invoices.", module: "Finance", visual: "table", owner: "Fatima Noor", updatedAt: "2026-07-15", schedule: "daily" },
  { id: "rep_6", name: "Course completion", description: "Enrollment and completion by course.", module: "Education", visual: "table", owner: "Daniel Cho", updatedAt: "2026-07-11", schedule: "manual" },
];

// ── Dashboard extras ─────────────────────────────────────────────────────────
export const activityFeed: ActivityItem[] = [
  { id: "act_1", actor: "Priya Shah", action: "closed deal", target: "HR suite — Brightline Health", module: "CRM", timestamp: "12m ago" },
  { id: "act_2", actor: "System", action: "collected payment for", target: "INV-2026-1042", module: "Billing", timestamp: "38m ago" },
  { id: "act_3", actor: "Ava Thompson", action: "approved leave for", target: "Helena Ruiz", module: "HR", timestamp: "1h ago" },
  { id: "act_4", actor: "Marcus Li", action: "shipped milestone on", target: "Mobile field app", module: "Projects", timestamp: "2h ago" },
  { id: "act_5", actor: "Daniel Cho", action: "published course", target: "AI literacy for operators", module: "Education", timestamp: "3h ago" },
  { id: "act_6", actor: "Sam Okonkwo", action: "added lead", target: "Grace Park — Summit Foods", module: "CRM", timestamp: "5h ago" },
];

export const tasks: TaskItem[] = [
  { id: "task_1", title: "Finalize Q3 revenue model", assignee: "Fatima Noor", due: "2026-07-24", priority: "high", status: "in_progress" },
  { id: "task_2", title: "Review Cedar Schools proposal", assignee: "Priya Shah", due: "2026-07-23", priority: "high", status: "todo" },
  { id: "task_3", title: "Prepare board deck appendix", assignee: "Fatima Noor", due: "2026-07-25", priority: "medium", status: "todo" },
  { id: "task_4", title: "Close HRIS migration tickets", assignee: "Marcus Li", due: "2026-07-24", priority: "high", status: "in_progress" },
  { id: "task_5", title: "Publish onboarding handbook v3", assignee: "Ava Thompson", due: "2026-07-28", priority: "low", status: "done" },
  { id: "task_6", title: "QBR follow-up: Harbor Logistics", assignee: "Sam Okonkwo", due: "2026-07-26", priority: "medium", status: "todo" },
];

// ── Roles & Team (settings) ──────────────────────────────────────────────────
export const permissionCatalog = [
  { key: "crm", label: "CRM" },
  { key: "hr", label: "HR" },
  { key: "projects", label: "Projects" },
  { key: "education", label: "Education" },
  { key: "analytics", label: "Analytics" },
  { key: "ai", label: "AI" },
  { key: "settings", label: "Settings" },
  { key: "billing", label: "Billing" },
] as const;

export type PermissionLevel = "none" | "read" | "write" | "admin";

export const rolePermissionMatrix: {
  role: string;
  levels: Record<string, PermissionLevel>;
}[] = [
  { role: "Owner", levels: { crm: "admin", hr: "admin", projects: "admin", education: "admin", analytics: "admin", ai: "admin", settings: "admin", billing: "admin" } },
  { role: "Admin", levels: { crm: "write", hr: "write", projects: "write", education: "write", analytics: "read", ai: "write", settings: "admin", billing: "write" } },
  { role: "Manager", levels: { crm: "write", hr: "read", projects: "write", education: "read", analytics: "read", ai: "write", settings: "none", billing: "none" } },
  { role: "Member", levels: { crm: "read", hr: "read", projects: "read", education: "read", analytics: "read", ai: "write", settings: "none", billing: "none" } },
  { role: "Viewer", levels: { crm: "read", hr: "read", projects: "read", education: "read", analytics: "read", ai: "none", settings: "none", billing: "none" } },
];

export const teamMembers: TeamMember[] = [
  { id: "tm_1", name: "Demo Admin", email: "admin@getero.local", role: "owner", department: "Executive", status: "active", lastActive: "2m ago" },
  { id: "tm_2", name: "Priya Shah", email: "priya@getero.local", role: "admin", department: "Revenue", status: "active", lastActive: "18m ago" },
  { id: "tm_3", name: "Sam Okonkwo", email: "sam@getero.local", role: "manager", department: "Revenue", status: "active", lastActive: "1h ago" },
  { id: "tm_4", name: "Ava Thompson", email: "ava@getero.local", role: "manager", department: "People", status: "active", lastActive: "3h ago" },
  { id: "tm_5", name: "Marcus Li", email: "marcus@getero.local", role: "member", department: "Engineering", status: "active", lastActive: "5h ago" },
  { id: "tm_6", name: "Daniel Cho", email: "daniel@getero.local", role: "member", department: "Design", status: "active", lastActive: "1d ago" },
  { id: "tm_7", name: "Leah Kim", email: "leah@getero.local", role: "member", department: "Revenue", status: "invited", lastActive: "—" },
  { id: "tm_8", name: "Fatima Noor", email: "fatima@getero.local", role: "admin", department: "Finance", status: "active", lastActive: "45m ago" },
];
