"use client";

import {
  BarChart3,
  Briefcase,
  FileText,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type SuggestedPrompt = {
  id: string;
  label: string;
  prompt: string;
  category: "revenue" | "people" | "delivery" | "learning" | "executive";
  icon?: typeof Sparkles;
};

const DEFAULT_PROMPTS: SuggestedPrompt[] = [
  {
    id: "sp_1",
    label: "Pipeline risk",
    prompt: "Which deals are at risk of slipping this quarter and why?",
    category: "revenue",
    icon: Briefcase,
  },
  {
    id: "sp_2",
    label: "Revenue digest",
    prompt: "Summarize MRR trends, churn signals, and expansion opportunities for leadership.",
    category: "revenue",
    icon: BarChart3,
  },
  {
    id: "sp_3",
    label: "Headcount trends",
    prompt: "What is our current headcount by department and who is on leave?",
    category: "people",
    icon: Users,
  },
  {
    id: "sp_4",
    label: "Leave backlog",
    prompt: "List pending leave requests and flag any coverage gaps for the next two weeks.",
    category: "people",
    icon: Users,
  },
  {
    id: "sp_5",
    label: "Project status",
    prompt: "Which active projects are at risk and what blockers are reported?",
    category: "delivery",
    icon: FileText,
  },
  {
    id: "sp_6",
    label: "Learning gaps",
    prompt: "Which mandatory courses have the lowest completion rates this month?",
    category: "learning",
    icon: GraduationCap,
  },
  {
    id: "sp_7",
    label: "Executive brief",
    prompt: "Draft a one-page executive brief covering revenue, people, delivery, and learning KPIs.",
    category: "executive",
    icon: Sparkles,
  },
  {
    id: "sp_8",
    label: "Customer health",
    prompt: "Identify accounts with declining engagement or overdue renewals.",
    category: "revenue",
    icon: Briefcase,
  },
];

const categoryLabels: Record<SuggestedPrompt["category"], string> = {
  revenue: "Revenue",
  people: "People",
  delivery: "Delivery",
  learning: "Learning",
  executive: "Executive",
};

export type SuggestedPromptsProps = {
  prompts?: SuggestedPrompt[];
  onSelect: (prompt: string) => void;
  disabled?: boolean;
  className?: string;
};

export function SuggestedPrompts({
  prompts = DEFAULT_PROMPTS,
  onSelect,
  disabled = false,
  className,
}: SuggestedPromptsProps) {
  const grouped = prompts.reduce<Record<string, SuggestedPrompt[]>>((acc, item) => {
    const key = item.category;
    acc[key] = acc[key] ?? [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-teal-400" />
        <p className="text-sm font-medium">Suggested prompts</p>
      </div>

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category}>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {categoryLabels[category as SuggestedPrompt["category"]]}
          </p>
          <div className="flex flex-wrap gap-2">
            {items.map((item) => {
              const Icon = item.icon ?? Sparkles;
              return (
                <Button
                  key={item.id}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled}
                  onClick={() => onSelect(item.prompt)}
                  className="h-auto max-w-full justify-start gap-2 whitespace-normal py-2 text-left text-xs"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                  <span>{item.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export { DEFAULT_PROMPTS };
