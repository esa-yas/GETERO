import { KpiCards } from "@/components/analytics/kpi-cards";
import {
  HeadcountChart,
  ModuleUsageChart,
  RevenueChart,
} from "@/components/analytics/charts";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Cross-module KPIs for revenue, people, and product engagement.
        </p>
      </div>

      <KpiCards
        metrics={[
          { label: "ARR", value: "$7.4M", delta: "+11%", trend: "up" },
          { label: "Net retention", value: "118%", delta: "+2pt", trend: "up" },
          { label: "Active seats", value: "2,418", delta: "+64", trend: "up" },
          { label: "Time to value", value: "12d", delta: "-1.5d", trend: "up" },
        ]}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <RevenueChart />
        <HeadcountChart />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ModuleUsageChart />
      </div>
    </div>
  );
}
