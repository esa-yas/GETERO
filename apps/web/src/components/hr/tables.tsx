"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Employee, LeaveRequest, Review } from "@/types";

export function HrSubnav() {
  const links = [
    { href: "/hr", label: "Overview" },
    { href: "/hr/employees", label: "Employees" },
    { href: "/hr/leave", label: "Leave" },
    { href: "/hr/reviews", label: "Reviews" },
  ];
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-md border border-border/70 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-teal-700/50 hover:bg-teal-600/10 hover:text-teal-100"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}

export function EmployeesTable({ data }: { data: Employee[] }) {
  return (
    <div className="rounded-lg border border-border/80 bg-card/60">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Start date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{employee.name}</p>
                  <p className="text-xs text-muted-foreground">{employee.email}</p>
                </div>
              </TableCell>
              <TableCell>{employee.title}</TableCell>
              <TableCell>{employee.department}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    employee.status === "active"
                      ? "success"
                      : employee.status === "on_leave"
                        ? "warning"
                        : "danger"
                  }
                  className="capitalize"
                >
                  {employee.status.replace("_", " ")}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">{employee.startDate}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function LeaveTable({ data }: { data: LeaveRequest[] }) {
  return (
    <div className="rounded-lg border border-border/80 bg-card/60">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Dates</TableHead>
            <TableHead>Days</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.employee}</TableCell>
              <TableCell className="capitalize">{item.type}</TableCell>
              <TableCell className="text-muted-foreground">
                {item.startDate} → {item.endDate}
              </TableCell>
              <TableCell>{item.days}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    item.status === "approved"
                      ? "success"
                      : item.status === "pending"
                        ? "warning"
                        : "danger"
                  }
                  className="capitalize"
                >
                  {item.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function ReviewsTable({ data }: { data: Review[] }) {
  return (
    <div className="rounded-lg border border-border/80 bg-card/60">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Reviewer</TableHead>
            <TableHead>Cycle</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.employee}</TableCell>
              <TableCell>{item.reviewer}</TableCell>
              <TableCell>{item.cycle}</TableCell>
              <TableCell className="text-teal-300">{item.rating.toFixed(1)}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="capitalize">
                  {item.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
