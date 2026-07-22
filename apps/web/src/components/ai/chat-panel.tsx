"use client";

import { FormEvent, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

export type ChatPanelProps = {
  messages: ChatMessage[];
  input: string;
  pending: boolean;
  onInputChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  title?: string;
  subtitle?: string;
  placeholder?: string;
  className?: string;
};

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function ChatPanel({
  messages,
  input,
  pending,
  onInputChange,
  onSubmit,
  title = "AI Business Assistant",
  subtitle = "RAG-backed answers across CRM, HR, projects & learning",
  placeholder = "Ask about revenue, people, projects, or learning…",
  className,
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        onSubmit(e as unknown as FormEvent);
      }
    },
    [onSubmit],
  );

  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-xl border border-border/80 bg-card/50",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-border/70 px-4 py-3">
        <Sparkles className="h-4 w-4 text-teal-400" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold">{title}</p>
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="rounded-full border border-teal-700/40 bg-teal-600/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-teal-300">
          Beta
        </span>
      </div>

      <ScrollArea className="flex-1 px-4 py-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-2.5",
                  message.role === "user" ? "flex-row-reverse" : "flex-row",
                )}
              >
                <div
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
                    message.role === "user"
                      ? "border-teal-700/40 bg-teal-600/20"
                      : "border-border/70 bg-background/60",
                  )}
                >
                  {message.role === "user" ? (
                    <User className="h-3.5 w-3.5 text-teal-200" />
                  ) : (
                    <Bot className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </div>
                <div
                  className={cn(
                    "max-w-[80%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed",
                    message.role === "user"
                      ? "bg-teal-600/25 text-teal-50"
                      : "border border-border/70 bg-background/60 text-foreground",
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <p
                    className={cn(
                      "mt-1.5 text-[10px] tabular-nums",
                      message.role === "user" ? "text-teal-200/60" : "text-muted-foreground",
                    )}
                  >
                    {formatTimestamp(message.createdAt)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {pending ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-2.5"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border/70 bg-background/60">
                <Bot className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <div className="rounded-lg border border-border/70 bg-background/60 px-3.5 py-2.5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  Thinking
                  <span className="animate-pulse">…</span>
                </span>
              </div>
            </motion.div>
          ) : null}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <form onSubmit={onSubmit} className="border-t border-border/70 p-4">
        <div className="mx-auto flex max-w-3xl gap-2">
          <Input
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={pending}
            aria-label="Message to AI assistant"
          />
          <Button type="submit" disabled={pending || !input.trim()} aria-label="Send message">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mx-auto mt-2 max-w-3xl text-center text-[10px] text-muted-foreground">
          AI responses may reference workspace data. Verify critical decisions with source records.
        </p>
      </form>
    </div>
  );
}
