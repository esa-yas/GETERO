import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sections = [
  {
    href: "/settings/organization",
    title: "Organization",
    body: "Name, plan, branding, and tenant preferences.",
  },
  {
    href: "/settings/team",
    title: "Team",
    body: "Invite members, manage seats, and department mapping.",
  },
  {
    href: "/settings/roles",
    title: "Roles & permissions",
    body: "RBAC roles for CRM, HR, projects, education, and AI.",
  },
  {
    href: "/settings/developer",
    title: "Developer",
    body: "API keys, webhooks, and integration credentials.",
  },
  {
    href: "/settings/audit",
    title: "Audit log",
    body: "Immutable record of security and data events.",
  },
  {
    href: "/billing",
    title: "Billing",
    body: "Plan, seats, invoices, and payment method.",
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your Getero workspace and access controls.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {sections.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="h-full transition-colors hover:border-teal-700/40">
              <CardHeader>
                <CardTitle className="text-base">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{item.body}</CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
