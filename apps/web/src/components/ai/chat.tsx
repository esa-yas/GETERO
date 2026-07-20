"use client";

import { FormEvent, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

const starter: ChatMessage[] = [
  {
    id: "m0",
    role: "assistant",
    content:
      "I'm the Getero AI assistant. Ask about pipeline risk, headcount trends, project status, or generate an executive brief.",
    createdAt: new Date().toISOString(),
  },
];

export function AiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(starter);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || pending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setPending(true);

    // Placeholder response until AI service is wired
    await new Promise((r) => setTimeout(r, 700));
    const reply: ChatMessage = {
      id: `a_${Date.now()}`,
      role: "assistant",
      content:
        "Based on current workspace signals: pipeline coverage is 1.4× quota, two projects are at risk (HRIS migration, Learning paths), and leave backlog has 2 pending approvals. I can draft a leadership digest or open the related records.",
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, reply]);
    setPending(false);
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col overflow-hidden rounded-xl border border-border/80 bg-card/50">
      <div className="flex items-center gap-2 border-b border-border/70 px-4 py-3">
        <Sparkles className="h-4 w-4 text-teal-400" />
        <div>
          <p className="font-display text-sm font-semibold">AI Business Assistant</p>
          <p className="text-xs text-muted-foreground">RAG-backed answers across CRM, HR, projects & learning</p>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed",
                  message.role === "user"
                    ? "ml-auto bg-teal-600/25 text-teal-50"
                    : "mr-auto border border-border/70 bg-background/60 text-foreground",
                )}
              >
                {message.content}
              </motion.div>
            ))}
          </AnimatePresence>
          {pending ? (
            <div className="mr-auto rounded-lg border border-border/70 bg-background/60 px-3.5 py-2.5 text-sm text-muted-foreground">
              Thinking…
            </div>
          ) : null}
        </div>
      </ScrollArea>

      <form onSubmit={onSubmit} className="border-t border-border/70 p-4">
        <div className="mx-auto flex max-w-3xl gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about revenue, people, projects, or learning…"
            disabled={pending}
          />
          <Button type="submit" disabled={pending || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
