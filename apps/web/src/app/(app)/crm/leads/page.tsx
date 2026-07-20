import { CrmSubnav } from "@/components/crm/customers-table";
import { LeadsBoard } from "@/components/crm/leads-board";
import { leads } from "@/lib/mock-data";

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Leads</h1>
        <p className="text-sm text-muted-foreground">Qualify inbound and outbound demand by stage.</p>
      </div>
      <CrmSubnav />
      <LeadsBoard data={leads} />
    </div>
  );
}
