"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Check, Clock, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LeaveRequest } from "@/types";

type BoardColumn = "pending" | "approved" | "rejected";

const COLUMNS: { id: BoardColumn; label: string; icon: typeof Clock }[] = [
  { id: "pending", label: "Pending approval", icon: Clock },
  { id: "approved", label: "Approved", icon: Check },
  { id: "rejected", label: "Rejected", icon: X },
];

const typeLabels: Record<LeaveRequest["type"], string> = {
  vacation: "Vacation",
  sick: "Sick leave",
  personal: "Personal",
  parental: "Parental",
};

export type LeaveBoardProps = {
  data: LeaveRequest[];
  onApprove?: (request: LeaveRequest) => void;
  onReject?: (request: LeaveRequest) => void;
};

function LeaveCard({
  request,
  column,
  onApprove,
  onReject,
}: {
  request: LeaveRequest;
  column: BoardColumn;
  onApprove?: (request: LeaveRequest) => void;
  onReject?: (request: LeaveRequest) => void;
}) {
  return (
    <Card className="border-border/70 bg-background/50 shadow-none">
      <CardHeader className="space-y-1 p-3 pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-medium">{request.employee}</CardTitle>
          <Badge variant="outline" className="capitalize text-[10px]">
            {typeLabels[request.type]}
          </Badge>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="h-3 w-3" />
          {request.startDate} → {request.endDate}
        </p>
      </CardHeader>
      <CardContent className="space-y-3 p-3 pt-0">
        <p className="text-xs text-muted-foreground">
          {request.days} day{request.days === 1 ? "" : "s"}
        </p>
        {column === "pending" && (onApprove || onReject) ? (
          <div className="flex gap-2">
            {onApprove ? (
              <Button
                size="sm"
                variant="outline"
                className="h-7 flex-1 text-xs"
                onClick={() => onApprove(request)}
              >
                Approve
              </Button>
            ) : null}
            {onReject ? (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 flex-1 text-xs text-rose-300"
                onClick={() => onReject(request)}
              >
                Reject
              </Button>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function LeaveBoard({ data, onApprove, onReject }: LeaveBoardProps) {
  const [typeFilter, setTypeFilter] = useState<LeaveRequest["type"] | "all">("all");

  const filtered = useMemo(() => {
    if (typeFilter === "all") return data;
    return data.filter((item) => item.type === typeFilter);
  }, [data, typeFilter]);

  const byColumn = useMemo(() => {
    const map: Record<BoardColumn, LeaveRequest[]> = {
      pending: [],
      approved: [],
      rejected: [],
    };
    for (const item of filtered) {
      map[item.status].push(item);
    }
    return map;
  }, [filtered]);

  const pendingDays = byColumn.pending.reduce((sum, item) => sum + item.days, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "vacation", "sick", "personal", "parental"] as const).map((value) => (
            <Button
              key={value}
              size="sm"
              variant={typeFilter === value ? "default" : "outline"}
              className="h-8 capitalize text-xs"
              onClick={() => setTypeFilter(value)}
            >
              {value === "all" ? "All types" : typeLabels[value]}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {byColumn.pending.length} pending · {pendingDays} days awaiting approval
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((column) => {
          const items = byColumn[column.id];
          const Icon = column.icon;
          return (
            <div key={column.id} className="space-y-3">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">{column.label}</p>
                <Badge variant="secondary" className="ml-auto tabular-nums">
                  {items.length}
                </Badge>
              </div>
              <div
                className={cn(
                  "min-h-[200px] space-y-2 rounded-lg border border-dashed p-3",
                  column.id === "pending" && "border-amber-700/30 bg-amber-950/10",
                  column.id === "approved" && "border-teal-700/30 bg-teal-950/10",
                  column.id === "rejected" && "border-rose-700/30 bg-rose-950/10",
                )}
              >
                {items.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">No requests</p>
                ) : (
                  items.map((request) => (
                    <LeaveCard
                      key={request.id}
                      request={request}
                      column={column.id}
                      onApprove={onApprove}
                      onReject={onReject}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
