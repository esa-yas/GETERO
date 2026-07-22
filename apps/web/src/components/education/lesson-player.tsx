"use client";

import { useCallback, useMemo, useState } from "react";
import {
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  FileText,
  List,
  StickyNote,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatDate } from "@/lib/utils";

export interface LessonSection {
  id: string;
  title: string;
  type: "video" | "reading" | "quiz" | "lab";
  durationMinutes: number;
  content: string;
  completed?: boolean;
}

export interface LessonData {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  moduleTitle: string;
  sections: LessonSection[];
  updatedAt: string;
}

const sectionTypeLabels: Record<LessonSection["type"], string> = {
  video: "Video",
  reading: "Reading",
  quiz: "Quiz",
  lab: "Hands-on lab",
};

const sectionTypeStyles: Record<LessonSection["type"], string> = {
  video: "bg-blue-500/15 text-blue-300",
  reading: "bg-slate-500/15 text-slate-300",
  quiz: "bg-amber-500/15 text-amber-300",
  lab: "bg-teal-500/15 text-teal-300",
};

const DEMO_LESSON: LessonData = {
  id: "lesson-3",
  courseId: "course-sec",
  courseTitle: "Enterprise Security Foundations",
  title: "Identity & Access Management Basics",
  moduleTitle: "Module 2 — Access Control",
  updatedAt: "2026-07-15T10:00:00Z",
  sections: [
    {
      id: "s1",
      title: "Introduction to IAM",
      type: "video",
      durationMinutes: 8,
      completed: true,
      content:
        "Identity and Access Management (IAM) is the discipline of ensuring the right individuals access the right resources at the right times for the right reasons. In enterprise SaaS like Getero, IAM spans user provisioning, role-based access control (RBAC), SSO, and audit logging.\n\nKey concepts:\n• Authentication vs authorization\n• Principle of least privilege\n• Separation of duties\n• Session lifecycle management",
    },
    {
      id: "s2",
      title: "RBAC in Getero",
      type: "reading",
      durationMinutes: 12,
      completed: true,
      content:
        "Getero implements RBAC through organization-scoped roles: Owner, Admin, Manager, Member, and Viewer. Permissions are granular — for example, `crm:write` vs `crm:read`.\n\nWhen designing access policies:\n1. Map job functions to role templates\n2. Use custom roles for regulated industries\n3. Review quarterly with HR and security\n4. Enable MFA for all admin roles\n\nReference: Getero Security Whitepaper §4.2",
    },
    {
      id: "s3",
      title: "SSO configuration walkthrough",
      type: "lab",
      durationMinutes: 20,
      completed: false,
      content:
        "In this lab you will configure SAML SSO for a sandbox organization.\n\nSteps:\n1. Navigate to Settings → Security → SSO\n2. Upload your IdP metadata XML\n3. Map SAML attributes to Getero user fields\n4. Test login with a non-production account\n5. Enable enforced SSO for the org\n\nSuccess criteria: Test user can sign in via IdP and receives correct role assignment.",
    },
    {
      id: "s4",
      title: "Knowledge check",
      type: "quiz",
      durationMinutes: 5,
      completed: false,
      content:
        "Practice questions (ungraded):\n\n1. What is the difference between authentication and authorization?\n2. Name three Getero roles and one permission each controls.\n3. Why should MFA be required for admin roles?\n4. What audit events should you monitor after enabling SSO?",
    },
  ],
};

function SectionNav({
  sections,
  activeId,
  onSelect,
}: {
  sections: LessonSection[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <nav className="space-y-1">
      {sections.map((section, index) => {
        const isActive = section.id === activeId;
        const Icon = section.completed ? CheckCircle2 : Circle;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelect(section.id)}
            className={cn(
              "flex w-full items-start gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors",
              isActive
                ? "bg-teal-950/30 text-teal-200"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
            )}
          >
            <Icon
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                section.completed ? "text-emerald-400" : "text-muted-foreground/50",
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {index + 1}. {section.title}
              </p>
              <div className="mt-0.5 flex items-center gap-2">
                <Badge variant="outline" className={cn("text-[10px]", sectionTypeStyles[section.type])}>
                  {sectionTypeLabels[section.type]}
                </Badge>
                <span className="text-xs">{section.durationMinutes}m</span>
              </div>
            </div>
          </button>
        );
      })}
    </nav>
  );
}

export interface LessonPlayerProps {
  lesson?: LessonData;
  initialNotes?: string;
  onComplete?: (sectionId: string) => void;
  className?: string;
}

export function LessonPlayer({
  lesson: initial = DEMO_LESSON,
  initialNotes = "",
  onComplete,
  className,
}: LessonPlayerProps) {
  const [lesson, setLesson] = useState(initial);
  const [activeSectionId, setActiveSectionId] = useState(lesson.sections[0]?.id ?? "");
  const [notes, setNotes] = useState(initialNotes);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeIndex = lesson.sections.findIndex((s) => s.id === activeSectionId);
  const activeSection = lesson.sections[activeIndex];

  const progressPct = useMemo(() => {
    const done = lesson.sections.filter((s) => s.completed).length;
    return Math.round((done / lesson.sections.length) * 100);
  }, [lesson.sections]);

  const markComplete = useCallback(() => {
    if (!activeSection) return;
    setLesson((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === activeSection.id ? { ...s, completed: true } : s,
      ),
    }));
    onComplete?.(activeSection.id);
  }, [activeSection, onComplete]);

  const goToSection = (direction: "prev" | "next") => {
    const nextIndex = direction === "prev" ? activeIndex - 1 : activeIndex + 1;
    if (nextIndex >= 0 && nextIndex < lesson.sections.length) {
      setActiveSectionId(lesson.sections[nextIndex]!.id);
    }
  };

  if (!activeSection) {
    return (
      <div className={cn("py-12 text-center text-muted-foreground", className)}>
        No lesson sections available.
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-4 lg:flex-row", className)}>
      {sidebarOpen && (
        <Card className="w-full shrink-0 lg:w-72">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <List className="h-4 w-4" />
                Sections
              </CardTitle>
              <Badge variant="outline" className="tabular-nums">
                {progressPct}%
              </Badge>
            </div>
            <Progress value={progressPct} className="mt-2 h-1" />
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[320px] pr-3">
              <SectionNav
                sections={lesson.sections}
                activeId={activeSectionId}
                onSelect={setActiveSectionId}
              />
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      <div className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">{lesson.courseTitle}</p>
            <h1 className="text-xl font-semibold tracking-tight">{lesson.title}</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {lesson.moduleTitle} · Updated {formatDate(lesson.updatedAt)}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSidebarOpen((o) => !o)}>
            <List className="mr-1.5 h-4 w-4" />
            {sidebarOpen ? "Hide outline" : "Show outline"}
          </Button>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-teal-400" />
              <CardTitle className="text-base">{activeSection.title}</CardTitle>
            </div>
            <Badge className={cn("capitalize", sectionTypeStyles[activeSection.type])}>
              {sectionTypeLabels[activeSection.type]}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm prose-invert max-w-none">
              {activeSection.content.split("\n\n").map((paragraph, i) => (
                <p key={i} className="mb-4 text-sm leading-relaxed text-foreground/90 last:mb-0">
                  {paragraph.split("\n").map((line, j) => (
                    <span key={j}>
                      {line}
                      {j < paragraph.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => goToSection("prev")}
              disabled={activeIndex <= 0}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => goToSection("next")}
              disabled={activeIndex >= lesson.sections.length - 1}
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          {!activeSection.completed ? (
            <Button size="sm" onClick={markComplete}>
              <CheckCircle2 className="mr-1.5 h-4 w-4" />
              Mark complete
            </Button>
          ) : (
            <Badge className="bg-emerald-600/20 text-emerald-300">
              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
              Completed
            </Badge>
          )}
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <StickyNote className="h-4 w-4" />
              My notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Capture key takeaways, questions, or action items…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="resize-none"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <BookMarked className="h-3.5 w-3.5" />
                Saved locally for this session
              </span>
              <span>{notes.length} characters</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
