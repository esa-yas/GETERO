"use client";

import { CheckCircle2, Circle, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { tasks } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import type { TaskItem } from "@/types";

const priorityVariant: Record<TaskItem["priority"], "danger" | "warning" | "secondary"> = {
  high: "danger",
  medium: "warning",
  low: "secondary",
};

const statusConfig: Record<
  TaskItem["status"],
  { label: string; icon: typeof Circle; variant: "outline" | "default" | "success" }
> = {
  todo: { label: "To do", icon: Circle, variant: "outline" },
  in_progress: { label: "In progress", icon: Clock3, variant: "default" },
  done: { label: "Done", icon: CheckCircle2, variant: "success" },
};

function sortTasks(items: TaskItem[]): TaskItem[] {
  const order = { high: 0, medium: 1, low: 2 };
  const statusOrder = { in_progress: 0, todo: 1, done: 2 };
  return [...items].sort((a, b) => {
    const byStatus = statusOrder[a.status] - statusOrder[b.status];
    if (byStatus !== 0) return byStatus;
    return order[a.priority] - order[b.priority];
  });
}

export function TaskList({ limit }: { limit?: number }) {
  const rows = sortTasks(limit ? tasks.slice(0, limit) : tasks);
  const openCount = tasks.filter((t) => t.status !== "done").length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base">My tasks</CardTitle>
        <Badge variant="outline">{openCount} open</Badge>
      </CardHeader>
      <CardContent className="px-0 pb-0 sm:px-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Task</TableHead>
              <TableHead className="hidden sm:table-cell">Assignee</TableHead>
              <TableHead>Due</TableHead>
              <TableHead className="hidden md:table-cell">Priority</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((task) => {
              const status = statusConfig[task.status];
              const StatusIcon = status.icon;
              return (
                <TableRow key={task.id}>
                  <TableCell className="max-w-[220px] font-medium">{task.title}</TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {task.assignee}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(task.due, { month: "short", day: "numeric" })}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant={priorityVariant[task.priority]} className="capitalize">
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant} className="gap-1 capitalize">
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
