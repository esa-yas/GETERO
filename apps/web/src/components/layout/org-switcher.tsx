"use client";

import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const DEMO_ORGS = [
  { id: "org_acme", name: "Acme Industrial", slug: "acme", plan: "enterprise" as const },
  { id: "org_north", name: "Northwind Labs", slug: "northwind", plan: "growth" as const },
];

export function OrgSwitcher({ collapsed }: { collapsed?: boolean }) {
  const { organizations, activeOrgId, setActiveOrgId, user } = useAuth();
  const orgs = organizations.length ? organizations : DEMO_ORGS;
  const active = orgs.find((o) => o.id === (activeOrgId ?? user?.organizationId)) ?? orgs[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-11 w-full justify-between border-border/80 bg-background/40 px-2.5",
            collapsed && "justify-center px-0",
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-secondary">
              <Building2 className="h-3.5 w-3.5 text-teal-300" />
            </span>
            {!collapsed && (
              <span className="min-w-0 text-left">
                <span className="block truncate text-sm font-medium">{active?.name ?? "Organization"}</span>
                <span className="block truncate text-[11px] capitalize text-muted-foreground">
                  {active?.plan ?? "workspace"}
                </span>
              </span>
            )}
          </span>
          {!collapsed && <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start">
        <DropdownMenuLabel>Switch organization</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {orgs.map((org) => (
          <DropdownMenuItem key={org.id} onClick={() => setActiveOrgId(org.id)}>
            <Building2 className="mr-2 h-4 w-4 text-muted-foreground" />
            <span className="flex-1 truncate">{org.name}</span>
            {active?.id === org.id ? <Check className="h-4 w-4 text-teal-400" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
