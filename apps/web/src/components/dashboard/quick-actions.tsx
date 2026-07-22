"use client";

import Link from "next/link";
import {
  BarChart3,
  Briefcase,
  CreditCard,
  FolderKanban,
  Plus,
  Sparkles,
  UserPlus,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const actions = [
  {
    label: "New lead",
    description: "Capture inbound interest",
    href: "/crm/leads",
    icon: UserPlus,
    accent: "text-teal-300",
  },
  {
    label: "Create project",
    description: "Kick off delivery work",
    href: "/projects",
    icon: FolderKanban,
    accent: "text-teal-300",
  },
  {
    label: "Log activity",
    description: "Update CRM timeline",
    href: "/crm",
    icon: Briefcase,
    accent: "text-teal-300",
  },
  {
    label: "Run workflow",
    description: "Trigger automation",
    href: "/workflows",
    icon: Zap,
    accent: "text-amber-300",
  },
  {
    label: "Ask AI",
    description: "Draft or summarize",
    href: "/ai",
    icon: Sparkles,
    accent: "text-violet-300",
  },
  {
    label: "View analytics",
    description: "Open KPI dashboard",
    href: "/analytics",
    icon: BarChart3,
    accent: "text-teal-300",
  },
  {
    label: "Issue invoice",
    description: "Billing workspace",
    href: "/billing",
    icon: CreditCard,
    accent: "text-emerald-300",
  },
  {
    label: "Add task",
    description: "Track follow-ups",
    href: "/dashboard",
    icon: Plus,
    accent: "text-teal-300",
  },
] as const;

export function QuickActions() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Quick actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2 sm:grid-cols-2">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              className="h-auto justify-start gap-3 border-border/70 bg-background/40 px-3 py-2.5 text-left hover:border-teal-700/40 hover:bg-teal-950/20"
              asChild
            >
              <Link href={action.href}>
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/60 bg-card/80",
                    action.accent,
                  )}
                >
                  <action.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{action.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {action.description}
                  </span>
                </span>
              </Link>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
