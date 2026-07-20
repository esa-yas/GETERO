"use client";

import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { Lead } from "@/types";

const stages: Lead["stage"][] = ["new", "qualified", "proposal", "negotiation", "won", "lost"];

export function LeadsBoard({ data }: { data: Lead[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {stages
        .filter((stage) => stage !== "won" && stage !== "lost")
        .map((stage) => {
          const items = data.filter((lead) => lead.stage === stage);
          return (
            <section key={stage} className="rounded-lg border border-border/80 bg-card/50 p-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold capitalize">{stage}</h3>
                <Badge variant="secondary">{items.length}</Badge>
              </div>
              <ul className="space-y-2">
                {items.map((lead) => (
                  <li
                    key={lead.id}
                    className="rounded-md border border-border/60 bg-background/50 p-3 transition-colors hover:border-teal-700/40"
                  >
                    <p className="font-medium">{lead.name}</p>
                    <p className="text-xs text-muted-foreground">{lead.company}</p>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-teal-300">{formatCurrency(lead.value)}</span>
                      <span className="text-muted-foreground">{lead.owner}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
    </div>
  );
}
