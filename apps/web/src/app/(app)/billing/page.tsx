import { Check } from "lucide-react";
import { KpiCards } from "@/components/analytics/kpi-cards";
import { InvoicesTable } from "@/components/billing/invoices-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { billingSummary, invoices, plans, subscription } from "@/lib/mock-data";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { KpiMetric } from "@/types";

const kpis: KpiMetric[] = [
  { label: "MRR", value: formatCurrency(billingSummary.mrr), delta: billingSummary.mrrDelta, trend: "up" },
  { label: "ARR", value: formatCurrency(billingSummary.arr), delta: billingSummary.arrDelta, trend: "up" },
  {
    label: "Outstanding",
    value: formatCurrency(billingSummary.outstanding),
    delta: `${billingSummary.outstandingCount} invoices`,
    trend: "down",
  },
  {
    label: "Next invoice",
    value: formatCurrency(billingSummary.nextInvoiceAmount),
    delta: formatDate(billingSummary.nextInvoiceDate),
    trend: "flat",
  },
];

const statusVariant = {
  active: "success" as const,
  trialing: "warning" as const,
  past_due: "danger" as const,
  canceled: "secondary" as const,
};

export default function BillingPage() {
  const seatUsage = Math.round((subscription.seatsUsed / subscription.seats) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Billing &amp; Subscriptions</h1>
          <p className="text-sm text-muted-foreground">
            Manage your plan, seats, payment method, and invoices.
          </p>
        </div>
        <Button variant="outline">Manage payment method</Button>
      </div>

      <KpiCards metrics={kpis} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Current subscription</CardTitle>
              <Badge variant={statusVariant[subscription.status]} className="capitalize">
                {subscription.status.replace("_", " ")}
              </Badge>
            </div>
            <CardDescription>
              {subscription.plan} plan · {formatCurrency(subscription.amount)}/{subscription.interval} ·
              renews {formatDate(subscription.renewsAt)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Seat usage</span>
                <span className="font-medium">
                  {subscription.seatsUsed} / {subscription.seats} seats
                </span>
              </div>
              <Progress value={seatUsage} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-border/70 bg-background/40 p-3">
                <p className="text-xs text-muted-foreground">Payment method</p>
                <p className="mt-1 text-sm font-medium">{billingSummary.paymentMethod}</p>
              </div>
              <div className="rounded-md border border-border/70 bg-background/40 p-3">
                <p className="text-xs text-muted-foreground">Billing interval</p>
                <p className="mt-1 text-sm font-medium capitalize">{subscription.interval}ly</p>
              </div>
              <div className="rounded-md border border-border/70 bg-background/40 p-3">
                <p className="text-xs text-muted-foreground">Next charge</p>
                <p className="mt-1 text-sm font-medium">{formatDate(billingSummary.nextInvoiceDate)}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="gap-2">
            <Button variant="outline" size="sm">
              Change plan
            </Button>
            <Button variant="ghost" size="sm" className="text-rose-300 hover:text-rose-200">
              Cancel subscription
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Usage this period</CardTitle>
            <CardDescription>Metered against plan limits.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "API calls", used: 842_000, limit: 1_000_000 },
              { label: "AI tokens", used: 3_100_000, limit: 5_000_000 },
              { label: "File storage", used: 62, limit: 100, unit: "GB" },
            ].map((row) => {
              const pct = Math.round((row.used / row.limit) * 100);
              return (
                <div key={row.label}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-medium">{pct}%</span>
                  </div>
                  <Progress value={pct} />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold">Plans</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={cn(
                "flex flex-col",
                plan.highlighted && "border-teal-600/50 shadow-glow",
              )}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  {plan.current && <Badge variant="success">Current</Badge>}
                </div>
                <div className="flex items-end gap-1">
                  <span className="font-display text-3xl font-semibold">
                    {plan.price === 0 ? "Free" : formatCurrency(plan.price)}
                  </span>
                  {plan.price > 0 && (
                    <span className="pb-1 text-sm text-muted-foreground">/seat/{plan.interval}</span>
                  )}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-2 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                  disabled={plan.current}
                >
                  {plan.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg font-semibold">Invoices</h2>
        <InvoicesTable data={invoices} />
      </div>
    </div>
  );
}
