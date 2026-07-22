import {
  BarChart3,
  LineChart,
  PieChart,
  Plus,
  Table as TableIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { savedReports } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import type { SavedReport } from "@/types";

const visualIcon: Record<SavedReport["visual"], typeof LineChart> = {
  line: LineChart,
  bar: BarChart3,
  pie: PieChart,
  table: TableIcon,
};

const scheduleVariant: Record<SavedReport["schedule"], "secondary" | "default" | "success" | "warning"> = {
  manual: "secondary",
  daily: "default",
  weekly: "success",
  monthly: "warning",
};

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Saved and scheduled reports across every business domain.
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          New report
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {savedReports.map((report) => {
          const Icon = visualIcon[report.visual];
          return (
            <Card key={report.id} className="transition-colors hover:border-teal-700/40">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-600/15 text-teal-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant={scheduleVariant[report.schedule]} className="capitalize">
                    {report.schedule}
                  </Badge>
                </div>
                <CardTitle className="mt-3 text-base">{report.name}</CardTitle>
                <CardDescription>{report.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="capitalize">{report.module}</span>
                <span>Updated {formatDate(report.updatedAt)}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
