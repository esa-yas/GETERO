import { ApiKeysPanel } from "@/components/admin/api-keys-panel";
import { WebhooksPanel } from "@/components/admin/webhooks-panel";
import { apiKeys, webhooks } from "@/lib/mock-data";

export default function DeveloperPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold">Developer</h1>
        <p className="text-sm text-muted-foreground">
          Programmatic access with scoped API keys and event webhooks.
        </p>
      </div>
      <ApiKeysPanel data={apiKeys} />
      <WebhooksPanel data={webhooks} />
    </div>
  );
}
