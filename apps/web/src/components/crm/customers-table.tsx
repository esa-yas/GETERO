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
import { formatCurrency } from "@/lib/utils";
import type { Customer } from "@/types";

const statusVariant = {
  active: "success" as const,
  prospect: "warning" as const,
  churned: "danger" as const,
};

export function CustomersTable({ data }: { data: Customer[] }) {
  return (
    <div className="rounded-lg border border-border/80 bg-card/60">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>MRR</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Last contact</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-xs text-muted-foreground">{customer.email}</p>
                </div>
              </TableCell>
              <TableCell>{customer.company}</TableCell>
              <TableCell>
                <Badge variant={statusVariant[customer.status]} className="capitalize">
                  {customer.status}
                </Badge>
              </TableCell>
              <TableCell>{formatCurrency(customer.mrr)}</TableCell>
              <TableCell>{customer.owner}</TableCell>
              <TableCell className="text-muted-foreground">{customer.lastContactAt}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function CrmSubnav() {
  const links = [
    { href: "/crm", label: "Overview" },
    { href: "/crm/customers", label: "Customers" },
    { href: "/crm/leads", label: "Leads" },
    { href: "/crm/pipeline", label: "Pipeline" },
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
