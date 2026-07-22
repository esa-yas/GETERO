"use client";

import { FormEvent, useState } from "react";
import { ChatPanel } from "@/components/ai/chat-panel";
import type { ChatMessage } from "@/types";

const STARTER: ChatMessage[] = [
  {
    id: "m0",
    role: "assistant",
    content:
      "I'm the Getero AI assistant. Ask about pipeline risk, headcount trends, project status, or generate an executive brief.",
    createdAt: new Date().toISOString(),
  },
];

async function mockAssistantReply(): Promise<ChatMessage> {
  await new Promise((r) => setTimeout(r, 700));
  return {
    id: `a_${Date.now()}`,
    role: "assistant",
    content:
      "Based on current workspace signals: pipeline coverage is 1.4× quota, two projects are at risk (HRIS migration, Learning paths), and leave backlog has 2 pending approvals. I can draft a leadership digest or open the related records.",
    createdAt: new Date().toISOString(),
  };
}

export function useAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(STARTER);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || pending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setPending(true);

    const reply = await mockAssistantReply();
    setMessages((prev) => [...prev, reply]);
    setPending(false);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await sendMessage(input);
  }

  return { messages, input, setInput, pending, sendMessage, onSubmit };
}

export function AiChat() {
  const chat = useAiChat();
  return (
    <ChatPanel
      messages={chat.messages}
      input={chat.input}
      pending={chat.pending}
      onInputChange={chat.setInput}
      onSubmit={chat.onSubmit}
      className="h-full min-h-[480px]"
    />
  );
}
