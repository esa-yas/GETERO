import Link from "next/link";
import { CrmSubnav } from "@/components/crm/customers-table";
import { KpiCards } from "@/components/analytics/kpi-cards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { customers, leads, pipelineDeals } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export default function CrmPage() {
  const openPipeline = pipelineDeals
    .filter((d) => d.stage !== "closed")
    .reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">CRM</h1>
        <p className="text-sm text-muted-foreground">
          Customers, leads, and revenue pipeline in one operating view.
        </p>
      </div>
      <CrmSubnav />
      <KpiCards
        metrics={[
          { label: "Active customers", value: String(customers.filter((c) => c.status === "active").length), delta: "+2 MoM", trend: "up" },
          { label: "Open leads", value: String(leads.length), delta: "4 new", trend: "up" },
          { label: "Pipeline value", value: formatCurrency(openPipeline), delta: "+12%", trend: "up" },
          { label: "Win rate", value: "31%", delta: "+1.4pt", trend: "up" },
        ]}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { href: "/crm/customers", title: "Customers", body: "Account health, MRR, and ownership." },
          { href: "/crm/leads", title: "Leads", body: "Stage-based qualification board." },
          { href: "/crm/pipeline", title: "Pipeline", body: "Kanban opportunities through close." },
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
