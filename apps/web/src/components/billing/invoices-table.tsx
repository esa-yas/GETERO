"use client";

import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice } from "@/types";

const statusVariant: Record<Invoice["status"], "success" | "warning" | "danger" | "secondary" | "outline"> = {
  paid: "success",
  open: "warning",
  overdue: "danger",
  draft: "secondary",
  void: "outline",
};

export function InvoicesTable({ data }: { data: Invoice[] }) {
  return (
    <div className="rounded-lg border border-border/80 bg-card/60">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Issued</TableHead>
            <TableHead>Due</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">{invoice.number}</TableCell>
              <TableCell>{invoice.customer}</TableCell>
              <TableCell>{formatCurrency(invoice.amount)}</TableCell>
              <TableCell>
                <Badge variant={statusVariant[invoice.status]} className="capitalize">
                  {invoice.status}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">{formatDate(invoice.issuedAt)}</TableCell>
              <TableCell className="text-muted-foreground">{formatDate(invoice.dueAt)}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon" aria-label={`Download ${invoice.number}`}>
                  <Download className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
