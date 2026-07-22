"use client";

import { Plus, Webhook as WebhookIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Webhook } from "@/types";

const deliveryVariant: Record<Webhook["lastStatus"], "success" | "danger" | "warning"> = {
  success: "success",
  failed: "danger",
  pending: "warning",
};

export function WebhooksPanel({ data }: { data: Webhook[] }) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <WebhookIcon className="h-5 w-5 text-teal-300" />
          <h2 className="font-display text-lg font-semibold">Webhooks</h2>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4" />
          Add endpoint
        </Button>
      </div>

      <div className="grid gap-3">
        {data.map((webhook) => (
          <Card key={webhook.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <code className="truncate font-mono text-sm">{webhook.url}</code>
                  <Badge variant={webhook.status === "active" ? "success" : "secondary"} className="capitalize">
                    {webhook.status}
                  </Badge>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {webhook.events.map((event) => (
                    <Badge key={event} variant="outline" className="font-mono text-[11px]">
                      {event}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>Last delivery</p>
                <div className="mt-0.5 flex items-center justify-end gap-2">
                  <Badge variant={deliveryVariant[webhook.lastStatus]} className="capitalize">
                    {webhook.lastStatus}
                  </Badge>
                  <span>{webhook.lastDeliveryAt ?? "—"}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
