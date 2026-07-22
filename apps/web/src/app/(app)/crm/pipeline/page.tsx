import { CrmSubnav } from "@/components/crm/customers-table";
import { PipelineBoard } from "@/components/crm/pipeline-board";
import { pipelineDeals } from "@/lib/mock-data";

export default function PipelinePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Pipeline</h1>
        <p className="text-sm text-muted-foreground">
          Opportunity board with weighted forecast from discovery to close.
        </p>
      </div>
      <CrmSubnav />
      <PipelineBoard data={pipelineDeals} />
    </div>
  );
}
