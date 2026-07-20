"use client";

import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { PipelineDeal } from "@/types";

const columns: PipelineDeal["stage"][] = [
  "discovery",
  "qualified",
  "proposal",
  "negotiation",
  "closed",
];

export function PipelineKanban({ data }: { data: PipelineDeal[] }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {columns.map((stage) => {
        const deals = data.filter((d) => d.stage === stage);
        const total = deals.reduce((sum, d) => sum + d.value, 0);
        return (
          <section
            key={stage}
            className="min-w-[260px] flex-1 rounded-lg border border-border/80 bg-card/40 p-3"
          >
            <div className="mb-3 space-y-1">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold capitalize">{stage}</h3>
                <Badge variant="outline">{deals.length}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{formatCurrency(total)}</p>
            </div>
            <ul className="space-y-2">
              {deals.map((deal) => (
                <li
                  key={deal.id}
                  className="rounded-md border border-border/70 bg-background/60 p-3 shadow-sm"
                >
                  <p className="font-medium leading-snug">{deal.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{deal.company}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-medium text-teal-300">{formatCurrency(deal.value)}</span>
                    <span className="text-muted-foreground">{deal.probability}%</span>
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">{deal.owner}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
