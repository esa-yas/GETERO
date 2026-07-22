"use client";

import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { activityFeed } from "@/lib/mock-data";
import { initials } from "@/lib/utils";
import type { ActivityItem } from "@/types";

const moduleVariant: Record<string, "default" | "secondary" | "success" | "warning"> = {
  CRM: "default",
  Billing: "success",
  HR: "secondary",
  Projects: "warning",
  Education: "default",
};

function ActivityRow({ item }: { item: ActivityItem }) {
  return (
    <li className="flex gap-3 border-b border-border/60 px-1 py-3 last:border-0">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-teal-800/40 bg-teal-950/30 text-xs font-medium text-teal-200"
        aria-hidden
      >
        {initials(item.actor === "System" ? "SY" : item.actor)}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm leading-snug">
          <span className="font-medium">{item.actor}</span>{" "}
          <span className="text-muted-foreground">{item.action}</span>{" "}
          <span className="font-medium text-foreground/90">{item.target}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={moduleVariant[item.module] ?? "secondary"}>{item.module}</Badge>
          <span className="text-xs text-muted-foreground">{item.timestamp}</span>
        </div>
      </div>
    </li>
  );
}

export function ActivityFeed({ limit = 8 }: { limit?: number }) {
  const items = activityFeed.slice(0, limit);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4 text-teal-400" />
          Activity feed
        </CardTitle>
        <Badge variant="outline">{items.length} recent</Badge>
      </CardHeader>
      <CardContent className="flex-1 pt-0">
        <ScrollArea className="h-[min(420px,50vh)] pr-3">
          <ul>{items.map((item) => <ActivityRow key={item.id} item={item} />)}</ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
