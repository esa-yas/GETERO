import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const roles = [
  {
    name: "Owner",
    description: "Full tenant control including billing and destructive actions.",
    permissions: ["org:manage", "settings:manage", "crm:*", "hr:*", "projects:*", "ai:use"],
  },
  {
    name: "Admin",
    description: "Manage members, roles, and all operational modules.",
    permissions: ["settings:manage", "crm:*", "hr:*", "projects:*", "education:*", "analytics:read"],
  },
  {
    name: "Manager",
    description: "Read/write within assigned modules; limited settings.",
    permissions: ["crm:read", "crm:write", "hr:read", "projects:read", "projects:write", "ai:use"],
  },
  {
    name: "Member",
    description: "Day-to-day contributor access across shared workspaces.",
    permissions: ["crm:read", "hr:read", "projects:read", "education:read", "ai:use"],
  },
  {
    name: "Viewer",
    description: "Read-only dashboards and records.",
    permissions: ["crm:read", "hr:read", "projects:read", "analytics:read"],
  },
];

export default function RolesSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" className="mb-2 -ml-3 h-8 px-2 text-muted-foreground">
          <Link href="/settings">← Settings</Link>
        </Button>
        <h1 className="font-display text-2xl font-semibold">Roles & permissions</h1>
        <p className="text-sm text-muted-foreground">
          RBAC templates enforced by the API; UI checks are convenience only.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {roles.map((role) => (
          <Card key={role.name}>
            <CardHeader>
              <CardTitle className="text-base">{role.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{role.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {role.permissions.map((p) => (
                  <Badge key={p} variant="secondary" className="font-mono text-[11px]">
                    {p}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
