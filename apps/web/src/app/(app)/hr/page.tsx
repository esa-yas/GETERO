import Link from "next/link";
import { HrSubnav } from "@/components/hr/tables";
import { KpiCards } from "@/components/analytics/kpi-cards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { employees, leaveRequests, reviews } from "@/lib/mock-data";

export default function HrPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">HR</h1>
        <p className="text-sm text-muted-foreground">People operations, leave, and performance cycles.</p>
      </div>
      <HrSubnav />
      <KpiCards
        metrics={[
          { label: "Headcount", value: String(employees.length), delta: "+3 MoM", trend: "up" },
          { label: "On leave", value: String(employees.filter((e) => e.status === "on_leave").length), delta: "stable", trend: "flat" },
          { label: "Pending leave", value: String(leaveRequests.filter((l) => l.status === "pending").length), delta: "needs review", trend: "down" },
          { label: "Reviews open", value: String(reviews.filter((r) => r.status !== "complete").length), delta: "H1 cycle", trend: "flat" },
        ]}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { href: "/hr/employees", title: "Employees", body: "Directory, roles, and employment status." },
          { href: "/hr/leave", title: "Leave", body: "Requests, balances, and approvals." },
          { href: "/hr/reviews", title: "Reviews", body: "Performance cycles and calibration." },
        ].map((item) => (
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
