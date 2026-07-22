"use client";

import { useState } from "react";
import {
  AtSign,
  Bell,
  CheckCheck,
  CreditCard,
  ListTodo,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/types";

const categoryMeta = {
  mention: { Icon: AtSign, color: "text-sky-300" },
  system: { Icon: Bell, color: "text-muted-foreground" },
  billing: { Icon: CreditCard, color: "text-emerald-300" },
  task: { Icon: ListTodo, color: "text-teal-300" },
  security: { Icon: ShieldAlert, color: "text-rose-300" },
} as const;

export function NotificationsList({ data }: { data: AppNotification[] }) {
  const [items, setItems] = useState(data);
  const [tab, setTab] = useState<"all" | "unread">("all");

  const visible = tab === "unread" ? items.filter((n) => !n.read) : items;
  const unreadCount = items.filter((n) => !n.read).length;

  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  const toggleRead = (id: string) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["all", "unread"] as const).map((value) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={cn(
                "rounded-md border border-border/70 px-3 py-1.5 text-sm capitalize text-muted-foreground transition-colors hover:text-foreground",
                tab === value && "border-teal-600/60 bg-teal-600/15 text-teal-100",
              )}
            >
              {value}
              {value === "unread" && unreadCount > 0 && (
                <span className="ml-1.5 rounded-full bg-teal-600/30 px-1.5 text-xs">{unreadCount}</span>
              )}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={markAllRead} disabled={unreadCount === 0}>
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </Button>
      </div>

      <div className="divide-y divide-border/60 rounded-lg border border-border/80 bg-card/60">
        {visible.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">You&rsquo;re all caught up.</p>
        )}
        {visible.map((item) => {
          const meta = categoryMeta[item.category];
          return (
            <button
              key={item.id}
              onClick={() => toggleRead(item.id)}
              className={cn(
                "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/40",
                !item.read && "bg-teal-600/[0.06]",
              )}
            >
              <div className={cn("mt-0.5", meta.color)}>
                <meta.Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className={cn("truncate text-sm", !item.read && "font-semibold")}>{item.title}</p>
                  {!item.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />}
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.body}</p>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <Badge variant="secondary" className="capitalize">
                    {item.category}
                  </Badge>
                  <span>{item.actor}</span>
                  <span>·</span>
                  <span>{item.timestamp}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
