import { HrSubnav } from "@/components/hr/tables";
import { EmployeesTable } from "@/components/hr/employees-table";
import { employees } from "@/lib/mock-data";

export default function EmployeesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Employees</h1>
        <p className="text-sm text-muted-foreground">Workforce directory across departments.</p>
      </div>
      <HrSubnav />
      <EmployeesTable data={employees} />
    </div>
  );
}
