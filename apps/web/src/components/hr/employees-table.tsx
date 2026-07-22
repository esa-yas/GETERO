"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, initials } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Employee } from "@/types";

export type EmployeesTableProps = {
  data: Employee[];
  onRowClick?: (employee: Employee) => void;
};

type SortKey = "name" | "department" | "startDate" | "status";
type StatusFilter = "all" | Employee["status"];

function compareEmployees(a: Employee, b: Employee, key: SortKey): number {
  const av = a[key];
  const bv = b[key];
  return String(av).localeCompare(String(bv));
}

export function EmployeesTable({ data, onRowClick }: EmployeesTableProps) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState<string>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);

  const departments = useMemo(
    () => Array.from(new Set(data.map((e) => e.department))).sort(),
    [data],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = data.filter((employee) => {
      if (department !== "all" && employee.department !== department) return false;
      if (status !== "all" && employee.status !== status) return false;
      if (!q) return true;
      return (
        employee.name.toLowerCase().includes(q) ||
        employee.email.toLowerCase().includes(q) ||
        employee.title.toLowerCase().includes(q) ||
        employee.department.toLowerCase().includes(q)
      );
    });
    rows = [...rows].sort((a, b) => {
      const cmp = compareEmployees(a, b, sortKey);
      return sortAsc ? cmp : -cmp;
    });
    return rows;
  }, [data, query, department, status, sortKey, sortAsc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const statusVariant = (value: Employee["status"]) => {
    if (value === "active") return "success" as const;
    if (value === "on_leave") return "warning" as const;
    return "danger" as const;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, title, or email…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className={cn(
              "h-9 rounded-md border border-border/70 bg-background/60 px-3 text-sm",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
            )}
            aria-label="Filter by department"
          >
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className={cn(
              "h-9 rounded-md border border-border/70 bg-background/60 px-3 text-sm",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40",
            )}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="on_leave">On leave</option>
            <option value="terminated">Terminated</option>
          </select>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {data.length} employees
      </p>

      <div className="rounded-lg border border-border/80 bg-card/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-7 px-1" onClick={() => toggleSort("name")}>
                  Employee {sortKey === "name" ? (sortAsc ? "↑" : "↓") : ""}
                </Button>
              </TableHead>
              <TableHead>Title</TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-7 px-1" onClick={() => toggleSort("department")}>
                  Department {sortKey === "department" ? (sortAsc ? "↑" : "↓") : ""}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-7 px-1" onClick={() => toggleSort("status")}>
                  Status {sortKey === "status" ? (sortAsc ? "↑" : "↓") : ""}
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" className="h-7 px-1" onClick={() => toggleSort("startDate")}>
                  Start date {sortKey === "startDate" ? (sortAsc ? "↑" : "↓") : ""}
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((employee) => (
              <TableRow
                key={employee.id}
                className={onRowClick ? "cursor-pointer hover:bg-secondary/40" : undefined}
                onClick={() => onRowClick?.(employee)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-[10px]">{initials(employee.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{employee.name}</p>
                      <p className="text-xs text-muted-foreground">{employee.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{employee.title}</TableCell>
                <TableCell>{employee.department}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant(employee.status)} className="capitalize">
                    {employee.status.replace("_", " ")}
                  </Badge>
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">{employee.startDate}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  No employees match your filters.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
