"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Clock,
  Pause,
  Play,
  Plus,
  Square,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { cn, formatDate, formatDuration } from "@/lib/utils";

export interface TimeProject {
  id: string;
  name: string;
  color: string;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  description: string;
  startedAt: string;
  endedAt?: string;
  durationMs: number;
  billable: boolean;
}

const DEMO_PROJECTS: TimeProject[] = [
  { id: "p1", name: "Platform Reliability", color: "bg-teal-500" },
  { id: "p2", name: "Mobile v4", color: "bg-blue-500" },
  { id: "p3", name: "HRIS Migration", color: "bg-purple-500" },
  { id: "p4", name: "Internal / Admin", color: "bg-slate-500" },
];

const DEMO_ENTRIES: TimeEntry[] = [
  {
    id: "e1",
    projectId: "p1",
    description: "SSO token rotation implementation",
    startedAt: "2026-07-22T09:00:00Z",
    endedAt: "2026-07-22T11:30:00Z",
    durationMs: 9_000_000,
    billable: true,
  },
  {
    id: "e2",
    projectId: "p2",
    description: "Offline sync QA pass",
    startedAt: "2026-07-22T13:00:00Z",
    endedAt: "2026-07-22T14:15:00Z",
    durationMs: 4_500_000,
    billable: true,
  },
  {
    id: "e3",
    projectId: "p4",
    description: "Sprint planning & standup",
    startedAt: "2026-07-22T08:30:00Z",
    endedAt: "2026-07-22T09:00:00Z",
    durationMs: 1_800_000,
    billable: false,
  },
  {
    id: "e4",
    projectId: "p1",
    description: "Latency profiling on API gateway",
    startedAt: "2026-07-21T14:00:00Z",
    endedAt: "2026-07-21T17:00:00Z",
    durationMs: 10_800_000,
    billable: true,
  },
  {
    id: "e5",
    projectId: "p3",
    description: "Data migration dry run",
    startedAt: "2026-07-21T10:00:00Z",
    endedAt: "2026-07-21T12:00:00Z",
    durationMs: 7_200_000,
    billable: true,
  },
];

function formatTimer(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
}

function entryDateKey(iso: string): string {
  return iso.slice(0, 10);
}

export interface TimeTrackerProps {
  projects?: TimeProject[];
  initialEntries?: TimeEntry[];
  className?: string;
}

export function TimeTracker({
  projects = DEMO_PROJECTS,
  initialEntries = DEMO_ENTRIES,
  className,
}: TimeTrackerProps) {
  const [entries, setEntries] = useState(initialEntries);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [selectedProject, setSelectedProject] = useState(projects[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [billable, setBillable] = useState(true);

  const activeEntry = entries.find((e) => e.id === activeEntryId);

  useEffect(() => {
    if (!activeEntry) return;
    const start = new Date(activeEntry.startedAt).getTime();
    const tick = () => setElapsedMs(Date.now() - start);
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [activeEntry]);

  const todayKey = new Date().toISOString().slice(0, 10);

  const todayEntries = useMemo(
    () => entries.filter((e) => entryDateKey(e.startedAt) === todayKey),
    [entries, todayKey],
  );

  const todayTotalMs = todayEntries.reduce((sum, e) => {
    if (e.id === activeEntryId) return sum + elapsedMs;
    return sum + e.durationMs;
  }, 0);

  const allocation = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      const ms = e.id === activeEntryId ? elapsedMs : e.durationMs;
      map.set(e.projectId, (map.get(e.projectId) ?? 0) + ms);
    }
    const total = [...map.values()].reduce((a, b) => a + b, 0) || 1;
    return projects
      .map((p) => ({
        project: p,
        ms: map.get(p.id) ?? 0,
        pct: Math.round(((map.get(p.id) ?? 0) / total) * 100),
      }))
      .filter((a) => a.ms > 0)
      .sort((a, b) => b.ms - a.ms);
  }, [entries, projects, activeEntryId, elapsedMs]);

  const groupedByDay = useMemo(() => {
    const groups = new Map<string, TimeEntry[]>();
    for (const e of entries) {
      const key = entryDateKey(e.startedAt);
      const list = groups.get(key) ?? [];
      list.push(e);
      groups.set(key, list);
    }
    return [...groups.entries()].sort(([a], [b]) => b.localeCompare(a));
  }, [entries]);

  const startTimer = useCallback(() => {
    if (activeEntryId) return;
    const id = `e-${Date.now()}`;
    const entry: TimeEntry = {
      id,
      projectId: selectedProject,
      description: description.trim() || "Untitled entry",
      startedAt: new Date().toISOString(),
      durationMs: 0,
      billable,
    };
    setEntries((prev) => [entry, ...prev]);
    setActiveEntryId(id);
    setElapsedMs(0);
  }, [activeEntryId, selectedProject, description, billable]);

  const stopTimer = useCallback(() => {
    if (!activeEntryId) return;
    setEntries((prev) =>
      prev.map((e) =>
        e.id === activeEntryId
          ? { ...e, endedAt: new Date().toISOString(), durationMs: elapsedMs }
          : e,
      ),
    );
    setActiveEntryId(null);
    setElapsedMs(0);
    setDescription("");
  }, [activeEntryId, elapsedMs]);

  const deleteEntry = (id: string) => {
    if (activeEntryId === id) {
      setActiveEntryId(null);
      setElapsedMs(0);
    }
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const projectById = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects],
  );

  return (
    <div className={cn("space-y-6", className)}>
      <Card className="border-teal-800/30 bg-teal-950/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4 text-teal-400" />
            Time tracker
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[180px] flex-1">
              <label className="mb-1 block text-xs text-muted-foreground">Project</label>
              <Select value={selectedProject} onValueChange={setSelectedProject} disabled={!!activeEntryId}>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </Select>
            </div>
            <div className="min-w-[220px] flex-[2]">
              <label className="mb-1 block text-xs text-muted-foreground">Description</label>
              <Input
                placeholder="What are you working on?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={!!activeEntryId}
              />
            </div>
            <Button
              variant={billable ? "default" : "outline"}
              size="sm"
              onClick={() => setBillable((b) => !b)}
              disabled={!!activeEntryId}
            >
              {billable ? "Billable" : "Non-billable"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border/60 bg-background/50 p-4">
            <div>
              <p className="font-mono text-3xl font-semibold tabular-nums tracking-tight">
                {formatTimer(activeEntryId ? elapsedMs : 0)}
              </p>
              {activeEntry && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {projectById[activeEntry.projectId]?.name} · {activeEntry.description}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {!activeEntryId ? (
                <Button onClick={startTimer} disabled={!selectedProject}>
                  <Play className="mr-1.5 h-4 w-4" />
                  Start
                </Button>
              ) : (
                <>
                  <Button variant="outline" onClick={stopTimer}>
                    <Square className="mr-1.5 h-4 w-4" />
                    Stop
                  </Button>
                  <Button variant="secondary" onClick={stopTimer}>
                    <Pause className="mr-1.5 h-4 w-4" />
                    Save
                  </Button>
                </>
              )}
              <Button variant="ghost" size="icon" title="Manual entry">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Today&apos;s total</span>
            <span className="font-medium tabular-nums">{formatDuration(todayTotalMs)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Project allocation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {allocation.length === 0 ? (
              <p className="text-sm text-muted-foreground">No time logged yet.</p>
            ) : (
              allocation.map(({ project, ms, pct }) => (
                <div key={project.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2">
                      <span className={cn("h-2 w-2 rounded-full", project.color)} />
                      {project.name}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {formatDuration(ms)} · {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", project.color)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Daily log</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {groupedByDay.map(([day, dayEntries]) => {
              const dayTotal = dayEntries.reduce(
                (s, e) => s + (e.id === activeEntryId ? elapsedMs : e.durationMs),
                0,
              );
              return (
                <div key={day}>
                  <div className="mb-2 flex items-center justify-between">
                    <h4 className="text-sm font-medium">{formatDate(day)}</h4>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {formatDuration(dayTotal)}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {dayEntries.map((entry) => {
                      const project = projectById[entry.projectId];
                      const isRunning = entry.id === activeEntryId;
                      const duration = isRunning ? elapsedMs : entry.durationMs;
                      return (
                        <div
                          key={entry.id}
                          className="group flex items-center gap-3 rounded-md border border-border/50 px-3 py-2 text-sm"
                        >
                          <span className={cn("h-2 w-2 shrink-0 rounded-full", project?.color ?? "bg-muted")} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{entry.description}</p>
                            <p className="text-xs text-muted-foreground">{project?.name}</p>
                          </div>
                          {entry.billable && (
                            <Badge variant="outline" className="shrink-0 text-[10px]">
                              Billable
                            </Badge>
                          )}
                          {isRunning && (
                            <Badge className="shrink-0 bg-teal-600/20 text-teal-300">Running</Badge>
                          )}
                          <span className="shrink-0 tabular-nums text-muted-foreground">
                            {formatDuration(duration)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100"
                            onClick={() => deleteEntry(entry.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
