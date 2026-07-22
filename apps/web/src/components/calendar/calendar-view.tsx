"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";
import type { CalendarEvent } from "@/types";

const typeVariant: Record<CalendarEvent["type"], "default" | "warning" | "danger" | "secondary" | "success"> = {
  meeting: "default",
  deadline: "danger",
  review: "warning",
  holiday: "success",
  reminder: "secondary",
};

function formatDuration(minutes: number) {
  if (minutes >= 1440) return "All day";
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  return `${minutes}m`;
}

export function CalendarView({ events }: { events: CalendarEvent[] }) {
  const [filter, setFilter] = useState<"all" | CalendarEvent["type"]>("all");

  const grouped = useMemo(() => {
    const filtered = filter === "all" ? events : events.filter((e) => e.type === filter);
    const byDate = new Map<string, CalendarEvent[]>();
    for (const event of [...filtered].sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`),
    )) {
      const list = byDate.get(event.date) ?? [];
      list.push(event);
      byDate.set(event.date, list);
    }
    return Array.from(byDate.entries());
  }, [events, filter]);

  const types: Array<"all" | CalendarEvent["type"]> = [
    "all",
    "meeting",
    "deadline",
    "review",
    "reminder",
    "holiday",
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={cn(
                "rounded-md border border-border/70 px-3 py-1.5 text-sm capitalize text-muted-foreground transition-colors hover:border-teal-700/50 hover:text-teal-100",
                filter === type && "border-teal-600/60 bg-teal-600/15 text-teal-100",
              )}
            >
              {type}
            </button>
          ))}
        </div>
        <Button size="sm">
          <CalendarClock className="h-4 w-4" />
          New event
        </Button>
      </div>

      {grouped.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No events match this filter.
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {grouped.map(([date, dayEvents]) => (
          <div key={date}>
            <div className="mb-2 flex items-baseline gap-2">
              <h3 className="font-display text-sm font-semibold">
                {formatDate(date, { weekday: "long", month: "long", day: "numeric" })}
              </h3>
              <span className="text-xs text-muted-foreground">{dayEvents.length} events</span>
            </div>
            <div className="space-y-2">
              {dayEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border/70 bg-card/60 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 text-sm font-medium tabular-nums text-muted-foreground">
                      {event.time}
                    </div>
                    <div>
                      <p className="font-medium">{event.title}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDuration(event.durationMinutes)}
                        </span>
                        {event.location !== "—" && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </span>
                        )}
                        {event.attendees.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {event.attendees.length}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Badge variant={typeVariant[event.type]} className="capitalize">
                    {event.type}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
