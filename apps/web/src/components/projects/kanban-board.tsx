"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Calendar,
  GripVertical,
  MoreHorizontal,
  Plus,
  User,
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
import { cn, formatDate } from "@/lib/utils";

export type KanbanColumnId = "backlog" | "todo" | "in_progress" | "in_review" | "done";

export interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  column: KanbanColumnId;
  priority: "low" | "medium" | "high" | "urgent";
  assignee?: string;
  assigneeAvatar?: string;
  dueDate?: string;
  labels?: string[];
  storyPoints?: number;
  subtaskTotal?: number;
  subtaskDone?: number;
}

export interface KanbanColumn {
  id: KanbanColumnId;
  title: string;
  wipLimit?: number;
  color: string;
}

const DEFAULT_COLUMNS: KanbanColumn[] = [
  { id: "backlog", title: "Backlog", color: "border-slate-500/30 bg-slate-500/5" },
  { id: "todo", title: "To Do", wipLimit: 10, color: "border-blue-600/30 bg-blue-950/15" },
  { id: "in_progress", title: "In Progress", wipLimit: 5, color: "border-amber-600/30 bg-amber-950/15" },
  { id: "in_review", title: "In Review", wipLimit: 4, color: "border-purple-600/30 bg-purple-950/15" },
  { id: "done", title: "Done", color: "border-emerald-600/30 bg-emerald-950/15" },
];

const priorityStyles: Record<KanbanTask["priority"], string> = {
  low: "bg-slate-500/20 text-slate-300",
  medium: "bg-blue-500/20 text-blue-300",
  high: "bg-amber-500/20 text-amber-300",
  urgent: "bg-red-500/20 text-red-300",
};

function TaskCard({
  task,
  selected,
  onSelect,
  onMove,
}: {
  task: KanbanTask;
  selected: boolean;
  onSelect: (id: string) => void;
  onMove: (taskId: string, column: KanbanColumnId) => void;
}) {
  const subtaskPct =
    task.subtaskTotal && task.subtaskTotal > 0
      ? Math.round(((task.subtaskDone ?? 0) / task.subtaskTotal) * 100)
      : null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(task.id)}
      onKeyDown={(e) => e.key === "Enter" && onSelect(task.id)}
      className={cn(
        "group rounded-md border border-border/70 bg-background/60 p-3 shadow-sm transition-all hover:border-teal-700/40 hover:bg-teal-950/10",
        selected && "ring-1 ring-teal-500/50",
      )}
    >
      <div className="flex items-start gap-2">
        <GripVertical
          className="mt-0.5 h-4 w-4 shrink-0 cursor-grab text-muted-foreground/40 opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium leading-snug">{task.title}</p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {DEFAULT_COLUMNS.filter((c) => c.id !== task.column).map((col) => (
                  <DropdownMenuItem key={col.id} onClick={() => onMove(task.id, col.id)}>
                    Move to {col.title}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {task.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
          )}

          {task.labels && task.labels.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {task.labels.map((label) => (
                <Badge key={label} variant="outline" className="text-[10px]">
                  {label}
                </Badge>
              ))}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <Badge className={cn("text-[10px]", priorityStyles[task.priority])}>
              {task.priority}
            </Badge>
            {task.storyPoints != null && (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px]">{task.storyPoints} SP</span>
            )}
          </div>

          {subtaskPct != null && (
            <div className="mt-2">
              <div className="mb-1 flex justify-between text-[10px] text-muted-foreground">
                <span>Subtasks</span>
                <span>
                  {task.subtaskDone}/{task.subtaskTotal}
                </span>
              </div>
              <Progress value={subtaskPct} className="h-1" />
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            {task.assignee ? (
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {task.assignee}
              </span>
            ) : (
              <span>Unassigned</span>
            )}
            {task.dueDate && (
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KanbanColumnView({
  column,
  tasks,
  selectedId,
  onSelect,
  onMove,
  onAddTask,
}: {
  column: KanbanColumn;
  tasks: KanbanTask[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (taskId: string, column: KanbanColumnId) => void;
  onAddTask: (column: KanbanColumnId) => void;
}) {
  const overWip = column.wipLimit != null && tasks.length > column.wipLimit;

  return (
    <div className={cn("flex min-w-[280px] flex-1 flex-col rounded-lg border p-3", column.color)}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{column.title}</h3>
          <Badge variant="secondary" className={cn("text-xs", overWip && "bg-red-500/20 text-red-300")}>
            {tasks.length}
            {column.wipLimit != null && ` / ${column.wipLimit}`}
          </Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onAddTask(column.id)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            selected={selectedId === task.id}
            onSelect={onSelect}
            onMove={onMove}
          />
        ))}
        {tasks.length === 0 && (
          <p className="py-8 text-center text-xs text-muted-foreground">No tasks</p>
        )}
      </div>
    </div>
  );
}

export interface KanbanBoardProps {
  tasks: KanbanTask[];
  columns?: KanbanColumn[];
  onTaskMove?: (taskId: string, column: KanbanColumnId) => void;
  onTaskSelect?: (task: KanbanTask) => void;
  onAddTask?: (column: KanbanColumnId) => void;
  className?: string;
}

export function KanbanBoard({
  tasks: initialTasks,
  columns = DEFAULT_COLUMNS,
  onTaskMove,
  onTaskSelect,
  onAddTask,
  className,
}: KanbanBoardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tasksByColumn = useMemo(() => {
    const map = Object.fromEntries(columns.map((c) => [c.id, [] as KanbanTask[]])) as Record<
      KanbanColumnId,
      KanbanTask[]
    >;
    for (const task of tasks) {
      map[task.column]?.push(task);
    }
    return map;
  }, [tasks, columns]);

  const summary = useMemo(() => {
    const total = tasks.length;
    const done = tasksByColumn.done?.length ?? 0;
    const inProgress = tasksByColumn.in_progress?.length ?? 0;
    const totalPoints = tasks.reduce((s, t) => s + (t.storyPoints ?? 0), 0);
    const donePoints = (tasksByColumn.done ?? []).reduce((s, t) => s + (t.storyPoints ?? 0), 0);
    return { total, done, inProgress, totalPoints, donePoints, velocity: donePoints };
  }, [tasks, tasksByColumn]);

  const handleMove = useCallback(
    (taskId: string, column: KanbanColumnId) => {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, column } : t)));
      onTaskMove?.(taskId, column);
    },
    [onTaskMove],
  );

  const handleSelect = useCallback(
    (id: string) => {
      setSelectedId(id);
      const task = tasks.find((t) => t.id === id);
      if (task) onTaskSelect?.(task);
    },
    [tasks, onTaskSelect],
  );

  const handleAddTask = useCallback(
    (column: KanbanColumnId) => {
      onAddTask?.(column);
    },
    [onAddTask],
  );

  return (
    <div className={cn("space-y-4", className)}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{summary.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In progress</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-400">{summary.inProgress}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-400">{summary.done}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Story points</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {summary.donePoints}
              <span className="text-base font-normal text-muted-foreground"> / {summary.totalPoints}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <KanbanColumnView
            key={column.id}
            column={column}
            tasks={tasksByColumn[column.id] ?? []}
            selectedId={selectedId}
            onSelect={handleSelect}
            onMove={handleMove}
            onAddTask={handleAddTask}
          />
        ))}
      </div>
    </div>
  );
}
