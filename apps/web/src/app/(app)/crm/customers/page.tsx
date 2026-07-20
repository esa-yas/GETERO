import { CrmSubnav, CustomersTable } from "@/components/crm/customers-table";
import { customers } from "@/lib/mock-data";

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Customers</h1>
        <p className="text-sm text-muted-foreground">Account roster with commercial ownership.</p>
      </div>
      <CrmSubnav />
      <CustomersTable data={customers} />
    </div>
  );
}
