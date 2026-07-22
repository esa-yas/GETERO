"use client";

import { useMemo, useState } from "react";
import { GripVertical, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, formatCurrency } from "@/lib/utils";
import type { PipelineDeal } from "@/types";

const STAGES: PipelineDeal["stage"][] = [
  "discovery",
  "qualified",
  "proposal",
  "negotiation",
  "closed",
];

const stageLabels: Record<PipelineDeal["stage"], string> = {
  discovery: "Discovery",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  closed: "Closed won",
};

const stageAccent: Record<PipelineDeal["stage"], string> = {
  discovery: "border-slate-500/30 bg-slate-500/5",
  qualified: "border-teal-700/30 bg-teal-950/20",
  proposal: "border-cyan-600/30 bg-cyan-950/15",
  negotiation: "border-amber-600/30 bg-amber-950/15",
  closed: "border-emerald-600/30 bg-emerald-950/15",
};

function weightedValue(deals: PipelineDeal[]): number {
  return deals.reduce((sum, d) => sum + (d.value * d.probability) / 100, 0);
}

function DealCard({
  deal,
  selected,
  onSelect,
}: {
  deal: PipelineDeal;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(deal.id)}
      className={cn(
        "w-full rounded-md border border-border/70 bg-background/60 p-3 text-left shadow-sm transition-colors hover:border-teal-700/40 hover:bg-teal-950/10",
        selected && "ring-1 ring-teal-500/50",
      )}
    >
      <div className="flex items-start gap-2">
        <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-medium leading-snug">{deal.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{deal.company}</p>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-teal-300">{formatCurrency(deal.value)}</span>
            <Badge variant="outline">{deal.probability}%</Badge>
          </div>
          <Progress value={deal.probability} className="mt-2 h-1.5" />
          <p className="mt-2 text-[11px] text-muted-foreground">{deal.owner}</p>
        </div>
      </div>
    </button>
  );
}

export function PipelineBoard({ data }: { data: PipelineDeal[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const columns = useMemo(() => {
    return STAGES.map((stage) => {
      const deals = data.filter((d) => d.stage === stage);
      const total = deals.reduce((sum, d) => sum + d.value, 0);
      const weighted = weightedValue(deals);
      return { stage, deals, total, weighted };
    });
  }, [data]);

  const pipelineTotal = data.reduce((sum, d) => sum + d.value, 0);
  const weightedTotal = weightedValue(data);
  const selected = data.find((d) => d.id === selectedId);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="border-teal-800/30 bg-teal-950/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Open pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-semibold text-teal-200">
              {formatCurrency(pipelineTotal)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Weighted forecast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-semibold">{formatCurrency(weightedTotal)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5" />
              Active deals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-semibold">{data.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {columns.map(({ stage, deals, total, weighted }) => (
          <section
            key={stage}
            className={cn(
              "min-w-[280px] flex-1 rounded-lg border p-3",
              stageAccent[stage],
            )}
          >
            <div className="mb-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold">{stageLabels[stage]}</h3>
                <Badge variant="outline">{deals.length}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(total)} · weighted {formatCurrency(weighted)}
              </p>
            </div>
            <ul className="space-y-2">
              {deals.map((deal) => (
                <li key={deal.id}>
                  <DealCard deal={deal} selected={selectedId === deal.id} onSelect={setSelectedId} />
                </li>
              ))}
              {deals.length === 0 && (
                <li className="rounded-md border border-dashed border-border/60 px-3 py-6 text-center text-xs text-muted-foreground">
                  No deals in this stage
                </li>
              )}
            </ul>
          </section>
        ))}
      </div>

      {selected ? (
        <Card className="border-teal-800/30">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p className="font-medium">{selected.title}</p>
              <p className="text-sm text-muted-foreground">
                {selected.company} · {stageLabels[selected.stage]} · owned by {selected.owner}
              </p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="font-semibold text-teal-300">{formatCurrency(selected.value)}</span>
              <Badge variant="secondary">{selected.probability}% probability</Badge>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
