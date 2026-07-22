import { Zap } from "lucide-react";
import { WorkflowRuns } from "@/components/workflows/workflow-runs";
import { WorkflowsList } from "@/components/workflows/workflows-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { workflowRuns, workflows } from "@/lib/mock-data";

export default function WorkflowsPage() {
  const active = workflows.filter((w) => w.status === "active").length;
  const totalRuns = workflows.reduce((sum, w) => sum + w.runsThisMonth, 0);
  const avgSuccess =
    workflows.filter((w) => w.runsThisMonth > 0).reduce((sum, w) => sum + w.successRate, 0) /
    Math.max(1, workflows.filter((w) => w.runsThisMonth > 0).length);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Workflows &amp; Automation</h1>
          <p className="text-sm text-muted-foreground">
            No-code automations triggered by events across every module.
          </p>
        </div>
        <Button>
          <Zap className="h-4 w-4" />
          New workflow
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active workflows</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-semibold">{active}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Runs this month</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-semibold">{totalRuns.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg. success rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-semibold">{avgSuccess.toFixed(1)}%</p>
          </CardContent>
        </Card>
      </div>

      <WorkflowsList data={workflows} />

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold">Recent runs</h2>
        <WorkflowRuns data={workflowRuns} />
      </div>
    </div>
  );
}
