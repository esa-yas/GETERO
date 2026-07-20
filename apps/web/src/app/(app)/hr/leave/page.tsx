import { HrSubnav, LeaveTable } from "@/components/hr/tables";
import { leaveRequests } from "@/lib/mock-data";

export default function LeavePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Leave</h1>
        <p className="text-sm text-muted-foreground">Time-off requests and approval status.</p>
      </div>
      <HrSubnav />
      <LeaveTable data={leaveRequests} />
    </div>
  );
}
