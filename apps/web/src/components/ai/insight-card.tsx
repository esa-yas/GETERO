"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Lightbulb,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type InsightSeverity = "info" | "warning" | "critical" | "positive";

export type AiInsight = {
  id: string;
  title: string;
  summary: string;
  severity: InsightSeverity;
  metric?: string;
  delta?: string;
  trend?: "up" | "down" | "flat";
  module: string;
  href?: string;
  actionLabel?: string;
};

const severityStyles: Record<
  InsightSeverity,
  { badge: "secondary" | "warning" | "danger" | "success"; icon: typeof Lightbulb }
> = {
  info: { badge: "secondary", icon: Lightbulb },
  warning: { badge: "warning", icon: AlertTriangle },
  critical: { badge: "danger", icon: AlertTriangle },
  positive: { badge: "success", icon: TrendingUp },
};

export const DEFAULT_INSIGHTS: AiInsight[] = [
  {
    id: "ins_1",
    title: "Pipeline coverage below target",
    summary: "Weighted pipeline is 1.4× quota but two enterprise deals slipped from negotiation.",
    severity: "warning",
    metric: "1.4×",
    delta: "-2 deals",
    trend: "down",
    module: "CRM",
    href: "/crm/pipeline",
    actionLabel: "Review pipeline",
  },
  {
    id: "ins_2",
    title: "HRIS migration at risk",
    summary: "Integration milestones are 12 days behind; vendor API rate limits are blocking sync.",
    severity: "critical",
    metric: "42%",
    delta: "12d slip",
    trend: "down",
    module: "Projects",
    href: "/projects",
    actionLabel: "Open project",
  },
  {
    id: "ins_3",
    title: "Leave coverage gap",
    summary: "Two pending approvals overlap with revenue team QBR week — consider delegate coverage.",
    severity: "warning",
    metric: "2 pending",
    module: "HR",
    href: "/hr/leave",
    actionLabel: "View leave",
  },
  {
    id: "ins_4",
    title: "Learning completion improving",
    summary: "Mandatory security training reached 94% completion, up 8 points vs last month.",
    severity: "positive",
    metric: "94%",
    delta: "+8 pts",
    trend: "up",
    module: "Education",
    href: "/education",
    actionLabel: "View courses",
  },
  {
    id: "ins_5",
    title: "Expansion opportunity",
    summary: "Meridian Aerospace usage exceeds seat allocation — upsell conversation recommended.",
    severity: "info",
    metric: "$15.6k MRR",
    trend: "up",
    module: "Billing",
    href: "/billing",
    actionLabel: "View account",
  },
];

export type InsightCardProps = {
  insight: AiInsight;
  compact?: boolean;
  className?: string;
};

export function InsightCard({ insight, compact = false, className }: InsightCardProps) {
  const style = severityStyles[insight.severity];
  const Icon = style.icon;
  const TrendIcon =
    insight.trend === "up" ? TrendingUp : insight.trend === "down" ? TrendingDown : null;

  return (
    <Card className={cn("border-border/80 bg-card/60", className)}>
      <CardHeader className={compact ? "pb-2" : undefined}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div>
              <CardTitle className="text-sm font-medium leading-snug">{insight.title}</CardTitle>
              {!compact && (
                <p className="mt-1 text-xs text-muted-foreground">{insight.summary}</p>
              )}
            </div>
          </div>
          <Badge variant={style.badge} className="shrink-0 capitalize text-[10px]">
            {insight.severity}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className={cn("space-y-2", compact && "pt-0")}>
        {compact && <p className="text-xs text-muted-foreground">{insight.summary}</p>}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="outline">{insight.module}</Badge>
          {insight.metric ? (
            <span className="font-medium tabular-nums text-teal-300">{insight.metric}</span>
          ) : null}
          {insight.delta ? (
            <span className="flex items-center gap-0.5 text-muted-foreground">
              {TrendIcon ? <TrendIcon className="h-3 w-3" /> : null}
              {insight.delta}
            </span>
          ) : null}
        </div>
      </CardContent>

      {insight.href ? (
        <CardFooter className="pt-0">
          <Button variant="ghost" size="sm" className="h-8 gap-1 px-2 text-xs" asChild>
            <Link href={insight.href}>
              {insight.actionLabel ?? "View details"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}

export type InsightListProps = {
  insights?: AiInsight[];
  compact?: boolean;
  className?: string;
};

export function InsightList({
  insights = DEFAULT_INSIGHTS,
  compact = false,
  className,
}: InsightListProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <p className="text-sm font-medium">Workspace insights</p>
      {insights.map((insight) => (
        <InsightCard key={insight.id} insight={insight} compact={compact} />
      ))}
    </div>
  );
}
