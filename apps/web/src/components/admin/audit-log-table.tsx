"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { AuditEntry } from "@/types";

const categoryVariant: Record<AuditEntry["category"], "default" | "warning" | "danger" | "secondary" | "success"> = {
  auth: "default",
  billing: "success",
  data: "secondary",
  settings: "warning",
  security: "danger",
};

const categories: Array<"all" | AuditEntry["category"]> = [
  "all",
  "auth",
  "data",
  "settings",
  "billing",
  "security",
];

export function AuditLogTable({ data }: { data: AuditEntry[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((entry) => {
      if (category !== "all" && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.actor.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q)
      );
    });
  }, [data, query, category]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((value) => (
            <button
              key={value}
              onClick={() => setCategory(value)}
              className={cn(
                "rounded-md border border-border/70 px-3 py-1.5 text-sm capitalize text-muted-foreground transition-colors hover:text-foreground",
                category === value && "border-teal-600/60 bg-teal-600/15 text-teal-100",
              )}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events…"
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-lg border border-border/80 bg-card/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>Result</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">{entry.timestamp}</TableCell>
                <TableCell className="font-medium">{entry.actor}</TableCell>
                <TableCell className="font-mono text-xs">{entry.action}</TableCell>
                <TableCell className="text-muted-foreground">{entry.target}</TableCell>
                <TableCell>
                  <Badge variant={categoryVariant[entry.category]} className="capitalize">
                    {entry.category}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{entry.ip}</TableCell>
                <TableCell>
                  <Badge variant={entry.status === "success" ? "success" : "danger"} className="capitalize">
                    {entry.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
