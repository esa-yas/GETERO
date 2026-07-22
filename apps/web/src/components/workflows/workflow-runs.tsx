"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDuration } from "@/lib/utils";
import type { WorkflowRun } from "@/types";

const statusMeta = {
  success: { variant: "success" as const, Icon: CheckCircle2 },
  failed: { variant: "danger" as const, Icon: XCircle },
  running: { variant: "warning" as const, Icon: Loader2 },
};

export function WorkflowRuns({ data }: { data: WorkflowRun[] }) {
  return (
    <div className="rounded-lg border border-border/80 bg-card/60">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Workflow</TableHead>
            <TableHead>Trigger</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Started</TableHead>
            <TableHead>Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((run) => {
            const meta = statusMeta[run.status];
            return (
              <TableRow key={run.id}>
                <TableCell className="font-medium">{run.workflow}</TableCell>
                <TableCell className="text-muted-foreground">{run.trigger}</TableCell>
                <TableCell>
                  <Badge variant={meta.variant} className="inline-flex items-center gap-1 capitalize">
                    <meta.Icon className={`h-3 w-3 ${run.status === "running" ? "animate-spin" : ""}`} />
                    {run.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{run.startedAt}</TableCell>
                <TableCell className="text-muted-foreground">
                  {run.status === "running" ? "—" : formatDuration(run.durationMs)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
