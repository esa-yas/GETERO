"use client";

import { ChatPanel } from "@/components/ai/chat-panel";
import { useAiChat } from "@/components/ai/chat";
import { InsightList } from "@/components/ai/insight-card";
import { SuggestedPrompts } from "@/components/ai/suggested-prompts";

export default function AiPage() {
  const chat = useAiChat();

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-6xl flex-col space-y-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">AI Assistant</h1>
        <p className="text-sm text-muted-foreground">
          Ask about pipeline risk, headcount, projects, or draft an executive brief.
        </p>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-h-0 flex-col gap-4">
          <SuggestedPrompts
            disabled={chat.pending}
            onSelect={(prompt) => void chat.sendMessage(prompt)}
          />
          <div className="min-h-0 flex-1">
            <ChatPanel
              messages={chat.messages}
              input={chat.input}
              pending={chat.pending}
              onInputChange={chat.setInput}
              onSubmit={chat.onSubmit}
              className="h-full min-h-[480px]"
            />
          </div>
        </div>
        <aside className="hidden min-h-0 overflow-y-auto xl:block">
          <InsightList compact />
        </aside>
      </div>
    </div>
  );
}
