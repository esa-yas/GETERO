import { AuditLogTable } from "@/components/admin/audit-log-table";
import { auditLog } from "@/lib/mock-data";

export default function AuditLogPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Audit log</h1>
        <p className="text-sm text-muted-foreground">
          Every security-relevant action, retained for compliance.
        </p>
      </div>
      <AuditLogTable data={auditLog} />
    </div>
  );
}
