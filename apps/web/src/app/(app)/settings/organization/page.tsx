"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";

export default function OrganizationSettingsPage() {
  const { user, organizations, activeOrgId } = useAuth();
  const org =
    organizations.find((o) => o.id === activeOrgId) ?? user?.organization ?? null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Button asChild variant="ghost" className="mb-2 -ml-3 h-8 px-2 text-muted-foreground">
          <Link href="/settings">← Settings</Link>
        </Button>
        <h1 className="font-display text-2xl font-semibold">Organization</h1>
        <p className="text-sm text-muted-foreground">Tenant identity and workspace defaults.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Profile</CardTitle>
          {org ? (
            <Badge variant="outline" className="capitalize">
              {org.plan}
            </Badge>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="org-name">
              Organization name
            </label>
            <Input id="org-name" defaultValue={org?.name ?? "Acme Industrial"} />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="org-slug">
              Slug
            </label>
            <Input id="org-slug" defaultValue={org?.slug ?? "acme"} />
          </div>
          <Button type="button">Save changes</Button>
        </CardContent>
      </Card>
    </div>
  );
}
