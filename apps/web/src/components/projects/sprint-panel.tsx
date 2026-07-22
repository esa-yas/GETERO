"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Circle,
  Flame,
  MoreHorizontal,
  Plus,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, formatDate } from "@/lib/utils";

export type SprintTaskStatus = "todo" | "in_progress" | "in_review" | "done";

export interface SprintTask {
  id: string;
  title: string;
  assignee?: string;
  storyPoints: number;
  status: SprintTaskStatus;
  priority: "low" | "medium" | "high";
  dueDate?: string;
}

export interface SprintBurndownPoint {
  day: string;
  ideal: number;
  actual: number;
}

export interface SprintData {
  id: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  committedPoints: number;
  completedPoints: number;
  velocity: number;
  avgVelocity: number;
  tasks: SprintTask[];
  burndown: SprintBurndownPoint[];
}

const statusLabels: Record<SprintTaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

const statusIcons: Record<SprintTaskStatus, typeof Circle> = {
  todo: Circle,
  in_progress: Flame,
  in_review: Target,
  done: CheckCircle2,
};

const priorityStyles: Record<SprintTask["priority"], string> = {
  low: "bg-slate-500/20 text-slate-300",
  medium: "bg-blue-500/20 text-blue-300",
  high: "bg-amber-500/20 text-amber-300",
};

const DEMO_SPRINT: SprintData = {
  id: "sprint-14",
  name: "Sprint 14 — Platform Reliability",
  goal: "Ship SSO hardening, reduce P95 latency below 400ms, and close 8 critical bugs.",
  startDate: "2026-07-07",
  endDate: "2026-07-21",
  committedPoints: 42,
  completedPoints: 28,
  velocity: 28,
  avgVelocity: 31,
  tasks: [
    { id: "t1", title: "Implement token rotation for SSO", assignee: "Marcus Li", storyPoints: 8, status: "done", priority: "high" },
    { id: "t2", title: "Add Redis cache layer for session lookups", assignee: "Daniel Cho", storyPoints: 5, status: "in_review", priority: "high", dueDate: "2026-07-18" },
    { id: "t3", title: "Profile API gateway latency", assignee: "Marcus Li", storyPoints: 3, status: "in_progress", priority: "medium" },
    { id: "t4", title: "Fix billing webhook retry storm", assignee: "Fatima Noor", storyPoints: 5, status: "in_progress", priority: "high", dueDate: "2026-07-19" },
    { id: "t5", title: "Update runbook for incident response", assignee: "Ava Thompson", storyPoints: 2, status: "todo", priority: "low" },
    { id: "t6", title: "Mobile offline sync edge cases", assignee: "Daniel Cho", storyPoints: 8, status: "todo", priority: "medium", dueDate: "2026-07-20" },
    { id: "t7", title: "Dashboard widget performance audit", assignee: "Marcus Li", storyPoints: 5, status: "done", priority: "medium" },
    { id: "t8", title: "Security review sign-off", assignee: "Priya Shah", storyPoints: 3, status: "todo", priority: "high", dueDate: "2026-07-21" },
    { id: "t9", title: "Load test staging cluster", assignee: "Marcus Li", storyPoints: 3, status: "done", priority: "high" },
  ],
  burndown: [
    { day: "Jul 7", ideal: 42, actual: 42 },
    { day: "Jul 8", ideal: 39, actual: 40 },
    { day: "Jul 9", ideal: 36, actual: 38 },
    { day: "Jul 10", ideal: 33, actual: 35 },
    { day: "Jul 11", ideal: 30, actual: 33 },
    { day: "Jul 12", ideal: 27, actual: 31 },
    { day: "Jul 13", ideal: 24, actual: 30 },
    { day: "Jul 14", ideal: 21, actual: 28 },
    { day: "Jul 15", ideal: 18, actual: 28 },
    { day: "Jul 16", ideal: 15, actual: 26 },
    { day: "Jul 17", ideal: 12, actual: 24 },
    { day: "Jul 18", ideal: 9, actual: 22 },
    { day: "Jul 19", ideal: 6, actual: 20 },
    { day: "Jul 20", ideal: 3, actual: 16 },
    { day: "Jul 21", ideal: 0, actual: 14 },
  ],
};

function BurndownChart({ data }: { data: SprintBurndownPoint[] }) {
  const max = Math.max(...data.flatMap((d) => [d.ideal, d.actual]), 1);
  const width = 100 / data.length;

  return (
    <div className="relative h-36 w-full">
      <div className="absolute inset-0 flex items-end gap-px">
        {data.map((point, i) => {
          const idealH = (point.ideal / max) * 100;
          const actualH = (point.actual / max) * 100;
          return (
            <div key={point.day} className="relative flex-1" style={{ minWidth: `${width}%` }}>
              <div
                className="absolute bottom-0 left-1/2 w-px -translate-x-1/2 bg-muted-foreground/20"
                style={{ height: `${idealH}%` }}
                title={`Ideal: ${point.ideal}`}
              />
              <div
                className={cn(
                  "absolute bottom-0 left-1/2 w-1.5 -translate-x-1/2 rounded-t-sm bg-teal-500/80",
                  i === data.length - 1 && "ring-1 ring-teal-400",
                )}
                style={{ height: `${actualH}%` }}
                title={`Actual: ${point.actual}`}
              />
            </div>
          );
        })}
      </div>
      <div className="absolute -bottom-5 left-0 right-0 flex justify-between text-[10px] text-muted-foreground">
        <span>{data[0]?.day}</span>
        <span>{data[data.length - 1]?.day}</span>
      </div>
    </div>
  );
}

function TaskRow({
  task,
  onStatusChange,
}: {
  task: SprintTask;
  onStatusChange: (id: string, status: SprintTaskStatus) => void;
}) {
  const Icon = statusIcons[task.status];
  const isOverdue =
    task.dueDate && task.status !== "done" && new Date(task.dueDate) < new Date();

  return (
    <div className="group flex items-center gap-3 rounded-md border border-border/60 bg-background/40 px-3 py-2.5 transition-colors hover:border-teal-700/30 hover:bg-teal-950/5">
      <Icon
        className={cn(
          "h-4 w-4 shrink-0",
          task.status === "done" && "text-emerald-400",
          task.status === "in_progress" && "text-amber-400",
          task.status === "in_review" && "text-purple-400",
          task.status === "todo" && "text-muted-foreground",
        )}
      />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm font-medium", task.status === "done" && "text-muted-foreground line-through")}>
          {task.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {task.assignee && (
            <span className="inline-flex items-center gap-1">
              <Users className="h-3 w-3" />
              {task.assignee}
            </span>
          )}
          {task.dueDate && (
            <span className={cn("inline-flex items-center gap-1", isOverdue && "text-red-400")}>
              {isOverdue && <AlertTriangle className="h-3 w-3" />}
              <Calendar className="h-3 w-3" />
              {formatDate(task.dueDate, { month: "short", day: "numeric" })}
            </span>
          )}
        </div>
      </div>
      <Badge variant="outline" className={cn("shrink-0 text-[10px]", priorityStyles[task.priority])}>
        {task.priority}
      </Badge>
      <Badge variant="secondary" className="shrink-0 tabular-nums">
        {task.storyPoints} sp
      </Badge>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(Object.keys(statusLabels) as SprintTaskStatus[]).map((s) => (
            <DropdownMenuItem key={s} onClick={() => onStatusChange(task.id, s)}>
              Mark {statusLabels[s]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export interface SprintPanelProps {
  sprint?: SprintData;
  onAddTask?: () => void;
  className?: string;
}

export function SprintPanel({ sprint: initial = DEMO_SPRINT, onAddTask, className }: SprintPanelProps) {
  const [sprint, setSprint] = useState(initial);
  const [filter, setFilter] = useState<SprintTaskStatus | "all">("all");

  const completionPct = sprint.committedPoints
    ? Math.round((sprint.completedPoints / sprint.committedPoints) * 100)
    : 0;

  const velocityDelta = sprint.avgVelocity
    ? Math.round(((sprint.velocity - sprint.avgVelocity) / sprint.avgVelocity) * 100)
    : 0;

  const daysRemaining = useMemo(() => {
    const end = new Date(sprint.endDate);
    const now = new Date();
    return Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000));
  }, [sprint.endDate]);

  const filteredTasks = useMemo(() => {
    if (filter === "all") return sprint.tasks;
    return sprint.tasks.filter((t) => t.status === filter);
  }, [sprint.tasks, filter]);

  const tasksByStatus = useMemo(() => {
    const counts: Record<SprintTaskStatus, number> = {
      todo: 0,
      in_progress: 0,
      in_review: 0,
      done: 0,
    };
    for (const t of sprint.tasks) counts[t.status] += 1;
    return counts;
  }, [sprint.tasks]);

  const handleStatusChange = (id: string, status: SprintTaskStatus) => {
    setSprint((prev) => {
      const tasks = prev.tasks.map((t) => (t.id === id ? { ...t, status } : t));
      const completedPoints = tasks
        .filter((t) => t.status === "done")
        .reduce((sum, t) => sum + t.storyPoints, 0);
      return { ...prev, tasks, completedPoints, velocity: completedPoints };
    });
  };

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{sprint.name}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{sprint.goal}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}
            </span>
            <Badge variant="outline">{daysRemaining} days left</Badge>
          </div>
        </div>
        <Button size="sm" onClick={onAddTask}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add task
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Committed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">{sprint.committedPoints} sp</p>
            <Progress value={completionPct} className="mt-2 h-1.5" />
            <p className="mt-1 text-xs text-muted-foreground">{completionPct}% complete</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums text-emerald-400">{sprint.completedPoints} sp</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {tasksByStatus.done} of {sprint.tasks.length} tasks done
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Velocity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-semibold tabular-nums">{sprint.velocity}</p>
              <span
                className={cn(
                  "inline-flex items-center text-xs",
                  velocityDelta >= 0 ? "text-emerald-400" : "text-amber-400",
                )}
              >
                <TrendingUp className="mr-0.5 h-3 w-3" />
                {velocityDelta >= 0 ? "+" : ""}
                {velocityDelta}% vs avg
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">3-sprint avg: {sprint.avgVelocity} sp</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Burndown</CardTitle>
          </CardHeader>
          <CardContent className="pb-6">
            <BurndownChart data={sprint.burndown} />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all" onClick={() => setFilter("all")}>
            All ({sprint.tasks.length})
          </TabsTrigger>
          {(Object.keys(statusLabels) as SprintTaskStatus[]).map((s) => (
            <TabsTrigger key={s} value={s} onClick={() => setFilter(s)}>
              {statusLabels[s]} ({tasksByStatus[s]})
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={filter} className="mt-4 space-y-2">
          {filteredTasks.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No tasks in this column.</p>
          ) : (
            filteredTasks.map((task) => (
              <TaskRow key={task.id} task={task} onStatusChange={handleStatusChange} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
