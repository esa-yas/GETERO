import { CrmSubnav } from "@/components/crm/customers-table";
import { PipelineKanban } from "@/components/crm/pipeline-kanban";
import { pipelineDeals } from "@/lib/mock-data";

export default function PipelinePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Pipeline</h1>
        <p className="text-sm text-muted-foreground">Opportunity kanban from discovery to close.</p>
      </div>
      <CrmSubnav />
      <PipelineKanban data={pipelineDeals} />
    </div>
  );
}
