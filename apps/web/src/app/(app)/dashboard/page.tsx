import { KpiCards } from "@/components/analytics/kpi-cards";
import { HeadcountChart, RevenueChart } from "@/components/analytics/charts";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { TaskList } from "@/components/dashboard/task-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { projects } from "@/lib/mock-data";

const kpis = [
  { label: "Monthly revenue", value: "$620k", delta: "+5.1%", trend: "up" as const },
  { label: "Open pipeline", value: "$860k", delta: "+8.4%", trend: "up" as const },
  { label: "Active projects", value: "18", delta: "2 at risk", trend: "down" as const },
  { label: "Learning completion", value: "76%", delta: "+3.2%", trend: "up" as const },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Executive snapshot across revenue, people, delivery, and learning.
        </p>
      </div>

      <KpiCards metrics={kpis} />

      <div className="grid gap-4 xl:grid-cols-2">
        <RevenueChart />
        <HeadcountChart />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TaskList limit={6} />
        </div>
        <QuickActions />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ActivityFeed />
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Priority projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {projects.slice(0, 4).map((project) => (
              <div
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border/70 bg-background/40 px-3 py-2.5"
              >
                <div>
                  <p className="font-medium">{project.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {project.owner} · due {project.dueDate}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">{project.progress}%</span>
                  <Badge
                    variant={
                      project.status === "at_risk"
                        ? "warning"
                        : project.status === "active"
                          ? "success"
                          : "secondary"
                    }
                    className="capitalize"
                  >
                    {project.status.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
