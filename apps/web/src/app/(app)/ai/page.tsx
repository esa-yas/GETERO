import { AiChat } from "@/components/ai/chat";

export default function AiPage() {
  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-4xl flex-col space-y-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">AI Assistant</h1>
        <p className="text-sm text-muted-foreground">
          Ask about pipeline risk, headcount, projects, or draft an executive brief.
        </p>
      </div>
      <div className="min-h-0 flex-1">
        <AiChat />
      </div>
    </div>
  );
}
