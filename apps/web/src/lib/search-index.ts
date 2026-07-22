import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarDays,
  CreditCard,
  FileText,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  Settings,
  Sparkles,
  Target,
  Users,
  Webhook,
  Workflow,
} from "lucide-react";
import {
  activityFeed,
  apiKeys,
  auditLog,
  calendarEvents,
  courses,
  customers,
  employees,
  files,
  invoices,
  leads,
  notifications,
  pipelineDeals,
  projects,
  savedReports,
  tasks,
  teamMembers,
  webhooks,
  workflows,
} from "@/lib/mock-data";

export type SearchEntityType =
  | "Customer"
  | "Lead"
  | "Deal"
  | "Employee"
  | "Project"
  | "Course"
  | "File"
  | "Invoice"
  | "Event"
  | "Workflow"
  | "Report"
  | "Task"
  | "Notification"
  | "Team member"
  | "Audit"
  | "API key"
  | "Webhook"
  | "Activity"
  | "Navigation";

export interface SearchIndexEntry {
  id: string;
  type: SearchEntityType;
  title: string;
  subtitle: string;
  keywords: string[];
  href: string;
  Icon: LucideIcon;
  scoreBoost?: number;
}

export interface SearchGroup {
  type: SearchEntityType;
  hits: SearchIndexEntry[];
}

const NAV_ENTRIES: SearchIndexEntry[] = [
  { id: "nav_dashboard", type: "Navigation", title: "Dashboard", subtitle: "Executive overview", keywords: ["home", "overview"], href: "/dashboard", Icon: LayoutDashboard, scoreBoost: 2 },
  { id: "nav_crm", type: "Navigation", title: "CRM", subtitle: "Customers, leads, pipeline", keywords: ["sales", "revenue"], href: "/crm", Icon: Briefcase, scoreBoost: 2 },
  { id: "nav_hr", type: "Navigation", title: "HR", subtitle: "People, leave, reviews", keywords: ["people", "employees"], href: "/hr", Icon: Users, scoreBoost: 2 },
  { id: "nav_projects", type: "Navigation", title: "Projects", subtitle: "Delivery and milestones", keywords: ["delivery"], href: "/projects", Icon: FolderKanban, scoreBoost: 2 },
  { id: "nav_education", type: "Navigation", title: "Education", subtitle: "Courses and learning", keywords: ["learning", "training"], href: "/education", Icon: BookOpen, scoreBoost: 2 },
  { id: "nav_calendar", type: "Navigation", title: "Calendar", subtitle: "Meetings and deadlines", keywords: ["schedule"], href: "/calendar", Icon: CalendarDays, scoreBoost: 2 },
  { id: "nav_files", type: "Navigation", title: "Files", subtitle: "Documents and assets", keywords: ["documents"], href: "/files", Icon: FileText, scoreBoost: 2 },
  { id: "nav_analytics", type: "Navigation", title: "Analytics", subtitle: "KPIs and charts", keywords: ["metrics", "insights"], href: "/analytics", Icon: BarChart3, scoreBoost: 2 },
  { id: "nav_ai", type: "Navigation", title: "AI Assistant", subtitle: "Ask Getero AI", keywords: ["chat", "copilot"], href: "/ai", Icon: Sparkles, scoreBoost: 2 },
  { id: "nav_workflows", type: "Navigation", title: "Workflows", subtitle: "Automation rules", keywords: ["automation"], href: "/workflows", Icon: Workflow, scoreBoost: 2 },
  { id: "nav_billing", type: "Navigation", title: "Billing", subtitle: "Plans and invoices", keywords: ["subscription"], href: "/billing", Icon: CreditCard, scoreBoost: 2 },
  { id: "nav_settings", type: "Navigation", title: "Settings", subtitle: "Organization preferences", keywords: ["admin", "config"], href: "/settings", Icon: Settings, scoreBoost: 2 },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s,./\-_]+/)
    .filter(Boolean);
}

function buildKeywords(...parts: Array<string | undefined>): string[] {
  const joined = parts.filter(Boolean).join(" ");
  return Array.from(new Set(tokenize(joined)));
}

export function buildSearchIndex(): SearchIndexEntry[] {
  const entries: SearchIndexEntry[] = [...NAV_ENTRIES];

  for (const c of customers) {
    entries.push({
      id: c.id,
      type: "Customer",
      title: c.name,
      subtitle: `${c.company} · ${c.status} · ${c.owner}`,
      keywords: buildKeywords(c.name, c.company, c.email, c.owner, c.status),
      href: "/crm/customers",
      Icon: Briefcase,
    });
  }

  for (const l of leads) {
    entries.push({
      id: l.id,
      type: "Lead",
      title: l.name,
      subtitle: `${l.company} · ${l.stage} · ${l.source}`,
      keywords: buildKeywords(l.name, l.company, l.owner, l.stage, l.source),
      href: "/crm/leads",
      Icon: Target,
    });
  }

  for (const d of pipelineDeals) {
    entries.push({
      id: d.id,
      type: "Deal",
      title: d.title,
      subtitle: `${d.company} · ${d.stage} · ${d.owner}`,
      keywords: buildKeywords(d.title, d.company, d.owner, d.stage),
      href: "/crm/pipeline",
      Icon: Target,
    });
  }

  for (const e of employees) {
    entries.push({
      id: e.id,
      type: "Employee",
      title: e.name,
      subtitle: `${e.title} · ${e.department}`,
      keywords: buildKeywords(e.name, e.title, e.department, e.email, e.status),
      href: "/hr/employees",
      Icon: Users,
    });
  }

  for (const p of projects) {
    entries.push({
      id: p.id,
      type: "Project",
      title: p.name,
      subtitle: `${p.owner} · ${p.status} · ${p.progress}%`,
      keywords: buildKeywords(p.name, p.owner, p.status),
      href: `/projects/${p.id}`,
      Icon: FolderKanban,
    });
  }

  for (const c of courses) {
    entries.push({
      id: c.id,
      type: "Course",
      title: c.title,
      subtitle: `${c.category} · ${c.level} · ${c.enrolled} enrolled`,
      keywords: buildKeywords(c.title, c.category, c.level),
      href: `/education/courses/${c.id}`,
      Icon: BookOpen,
    });
  }

  for (const f of files) {
    entries.push({
      id: f.id,
      type: "File",
      title: f.name,
      subtitle: `${f.owner} · ${f.kind}`,
      keywords: buildKeywords(f.name, f.owner, f.kind),
      href: "/files",
      Icon: FileText,
    });
  }

  for (const inv of invoices) {
    entries.push({
      id: inv.id,
      type: "Invoice",
      title: inv.number,
      subtitle: `${inv.customer} · ${inv.status} · $${inv.amount.toLocaleString()}`,
      keywords: buildKeywords(inv.number, inv.customer, inv.status),
      href: "/billing",
      Icon: CreditCard,
    });
  }

  for (const evt of calendarEvents) {
    entries.push({
      id: evt.id,
      type: "Event",
      title: evt.title,
      subtitle: `${evt.date} ${evt.time} · ${evt.type}`,
      keywords: buildKeywords(evt.title, evt.type, evt.location, ...evt.attendees),
      href: "/calendar",
      Icon: CalendarDays,
    });
  }

  for (const wf of workflows) {
    entries.push({
      id: wf.id,
      type: "Workflow",
      title: wf.name,
      subtitle: `${wf.trigger} · ${wf.status}`,
      keywords: buildKeywords(wf.name, wf.description, wf.trigger, wf.status),
      href: "/workflows",
      Icon: Workflow,
    });
  }

  for (const rep of savedReports) {
    entries.push({
      id: rep.id,
      type: "Report",
      title: rep.name,
      subtitle: `${rep.module} · ${rep.visual} · ${rep.owner}`,
      keywords: buildKeywords(rep.name, rep.description, rep.module, rep.owner),
      href: "/reports",
      Icon: BarChart3,
    });
  }

  for (const t of tasks) {
    entries.push({
      id: t.id,
      type: "Task",
      title: t.title,
      subtitle: `${t.assignee} · due ${t.due} · ${t.priority}`,
      keywords: buildKeywords(t.title, t.assignee, t.priority, t.status),
      href: "/dashboard",
      Icon: Target,
    });
  }

  for (const n of notifications) {
    entries.push({
      id: n.id,
      type: "Notification",
      title: n.title,
      subtitle: n.body,
      keywords: buildKeywords(n.title, n.body, n.category, n.actor),
      href: n.href ?? "/notifications",
      Icon: Bell,
    });
  }

  for (const tm of teamMembers) {
    entries.push({
      id: tm.id,
      type: "Team member",
      title: tm.name,
      subtitle: `${tm.email} · ${tm.role} · ${tm.department}`,
      keywords: buildKeywords(tm.name, tm.email, tm.role, tm.department),
      href: "/settings/team",
      Icon: Users,
    });
  }

  for (const a of auditLog) {
    entries.push({
      id: a.id,
      type: "Audit",
      title: a.action,
      subtitle: `${a.actor} → ${a.target} · ${a.timestamp}`,
      keywords: buildKeywords(a.action, a.actor, a.target, a.category, a.status),
      href: "/settings/audit",
      Icon: Settings,
    });
  }

  for (const k of apiKeys) {
    entries.push({
      id: k.id,
      type: "API key",
      title: k.name,
      subtitle: `${k.prefix} · ${k.status}`,
      keywords: buildKeywords(k.name, k.prefix, ...k.scopes, k.status),
      href: "/settings/developer",
      Icon: KeyRound,
    });
  }

  for (const w of webhooks) {
    entries.push({
      id: w.id,
      type: "Webhook",
      title: w.url,
      subtitle: `${w.events.join(", ")} · ${w.status}`,
      keywords: buildKeywords(w.url, ...w.events, w.status),
      href: "/settings/developer",
      Icon: Webhook,
    });
  }

  for (const act of activityFeed) {
    entries.push({
      id: act.id,
      type: "Activity",
      title: `${act.actor} ${act.action}`,
      subtitle: `${act.target} · ${act.module}`,
      keywords: buildKeywords(act.actor, act.action, act.target, act.module),
      href: "/dashboard",
      Icon: Sparkles,
    });
  }

  return entries;
}

function scoreEntry(entry: SearchIndexEntry, queryTokens: string[]): number {
  const haystack = [
    entry.title,
    entry.subtitle,
    ...entry.keywords,
    entry.type,
  ]
    .join(" ")
    .toLowerCase();

  let score = entry.scoreBoost ?? 0;

  for (const token of queryTokens) {
    if (entry.title.toLowerCase().startsWith(token)) score += 12;
    else if (entry.title.toLowerCase().includes(token)) score += 8;
    else if (haystack.includes(token)) score += 4;
  }

  return score;
}

export function searchIndex(query: string, limit = 24): SearchGroup[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const tokens = tokenize(trimmed);
  const index = buildSearchIndex();

  const scored = index
    .map((entry) => ({ entry, score: scoreEntry(entry, tokens) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  const grouped = new Map<SearchEntityType, SearchIndexEntry[]>();
  for (const { entry } of scored) {
    const list = grouped.get(entry.type) ?? [];
    list.push(entry);
    grouped.set(entry.type, list);
  }

  return Array.from(grouped.entries()).map(([type, hits]) => ({ type, hits }));
}

export function getRecentSearchSuggestions(): SearchIndexEntry[] {
  return buildSearchIndex()
    .filter((e) => e.type === "Navigation")
    .slice(0, 6);
}

// Singleton cache for client-side reuse
let cachedIndex: SearchIndexEntry[] | null = null;

export function getCachedSearchIndex(): SearchIndexEntry[] {
  if (!cachedIndex) cachedIndex = buildSearchIndex();
  return cachedIndex;
}

export function clearSearchIndexCache(): void {
  cachedIndex = null;
}
