"use client";

import { Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { Workflow } from "@/types";

const statusVariant: Record<Workflow["status"], "success" | "warning" | "secondary"> = {
  active: "success",
  paused: "warning",
  draft: "secondary",
};

export function WorkflowsList({ data }: { data: Workflow[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {data.map((workflow) => (
        <Card key={workflow.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-teal-600/15 text-teal-300">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{workflow.name}</p>
                    <Badge variant={statusVariant[workflow.status]} className="capitalize">
                      {workflow.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{workflow.description}</p>
                </div>
              </div>
              <Switch defaultChecked={workflow.status === "active"} aria-label="Toggle workflow" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-center">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Trigger</p>
                <p className="mt-0.5 truncate text-xs font-medium" title={workflow.trigger}>
                  {workflow.trigger}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Runs</p>
                <p className="mt-0.5 text-xs font-medium">{workflow.runsThisMonth}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Success</p>
                <p className="mt-0.5 text-xs font-medium">
                  {workflow.runsThisMonth > 0 ? `${workflow.successRate}%` : "—"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
