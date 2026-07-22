import { HrSubnav, LeaveTable } from "@/components/hr/tables";
import { LeaveBoard } from "@/components/hr/leave-board";
import { leaveRequests } from "@/lib/mock-data";

export default function LeavePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Leave</h1>
        <p className="text-sm text-muted-foreground">Time-off requests and approval status.</p>
      </div>
      <HrSubnav />
      <LeaveBoard data={leaveRequests} />
      <div>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">All requests</h2>
        <LeaveTable data={leaveRequests} />
      </div>
    </div>
  );
}
