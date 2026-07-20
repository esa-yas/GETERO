import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { KpiMetric } from "@/types";

export function KpiCards({ metrics }: { metrics: KpiMetric[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon =
          metric.trend === "up" ? ArrowUpRight : metric.trend === "down" ? ArrowDownRight : ArrowRight;
        return (
          <Card key={metric.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between gap-2">
                <p className="font-display text-2xl font-semibold tracking-tight">{metric.value}</p>
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-xs",
                    metric.trend === "up" && "text-emerald-300",
                    metric.trend === "down" && "text-rose-300",
                    metric.trend === "flat" && "text-muted-foreground",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {metric.delta}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
