"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  Filter,
  GraduationCap,
  Search,
  Star,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Course } from "@/types";

export interface CourseWithProgress extends Course {
  progress?: number;
  enrolledByUser?: boolean;
  rating?: number;
  instructor?: string;
}

export interface CourseGridProps {
  data: CourseWithProgress[];
  className?: string;
  showFilters?: boolean;
}

type LevelFilter = "all" | Course["level"];
type CategoryFilter = "all" | string;
type ProgressFilter = "all" | "in_progress" | "not_started" | "completed";

const levelStyles: Record<Course["level"], string> = {
  beginner: "bg-emerald-500/15 text-emerald-300 border-emerald-600/30",
  intermediate: "bg-blue-500/15 text-blue-300 border-blue-600/30",
  advanced: "bg-purple-500/15 text-purple-300 border-purple-600/30",
};

function ProgressBadge({ progress }: { progress?: number }) {
  if (progress === undefined) return null;
  if (progress >= 100) {
    return (
      <Badge className="bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/20">
        Completed
      </Badge>
    );
  }
  if (progress > 0) {
    return (
      <Badge variant="outline" className="border-teal-600/40 text-teal-300">
        {progress}% done
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="text-muted-foreground">
      Not started
    </Badge>
  );
}

function CourseCard({ course }: { course: CourseWithProgress }) {
  const progress = course.progress ?? 0;

  return (
    <Link href={`/education/courses/${course.id}`} className="group block h-full">
      <Card className="flex h-full flex-col transition-all hover:border-teal-700/50 hover:shadow-md hover:shadow-teal-950/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <CardTitle className="line-clamp-2 text-base leading-snug group-hover:text-teal-300">
                {course.title}
              </CardTitle>
              {course.instructor && (
                <p className="mt-1 text-xs text-muted-foreground">{course.instructor}</p>
              )}
            </div>
            <Badge variant="outline" className={cn("shrink-0 capitalize", levelStyles[course.level])}>
              {course.level}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-normal">
              {course.category}
            </Badge>
            <ProgressBadge progress={course.progress} />
          </div>
          {progress > 0 && progress < 100 && (
            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Your progress</span>
                <span className="tabular-nums">{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-teal-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {course.durationHours}h
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {course.enrolled.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5" />
              {course.completionRate}% completion
            </span>
            {course.rating !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {course.rating.toFixed(1)}
              </span>
            )}
          </div>
        </CardContent>
        <CardFooter className="border-t border-border/50 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-400 group-hover:underline">
            <BookOpen className="h-3.5 w-3.5" />
            {course.enrolledByUser ? "Continue learning" : "View course"}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export function CourseGrid({ data, className, showFilters = true }: CourseGridProps) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<LevelFilter>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>("all");

  const categories = useMemo(() => {
    const set = new Set(data.map((c) => c.category));
    return [...set].sort();
  }, [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((course) => {
      if (level !== "all" && course.level !== level) return false;
      if (category !== "all" && course.category !== category) return false;
      const p = course.progress ?? 0;
      if (progressFilter === "completed" && p < 100) return false;
      if (progressFilter === "in_progress" && (p <= 0 || p >= 100)) return false;
      if (progressFilter === "not_started" && p > 0) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        (course.instructor?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [data, query, level, category, progressFilter]);

  const stats = useMemo(() => {
    const enrolled = data.filter((c) => (c.progress ?? 0) > 0).length;
    const completed = data.filter((c) => (c.progress ?? 0) >= 100).length;
    return { total: data.length, enrolled, completed };
  }, [data]);

  return (
    <div className={cn("space-y-6", className)}>
      {showFilters && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Course catalog</h2>
              <p className="text-sm text-muted-foreground">
                {stats.total} courses · {stats.enrolled} in progress · {stats.completed} completed
              </p>
            </div>
            <Button variant="outline" size="sm" className="lg:hidden">
              <Filter className="mr-1.5 h-4 w-4" />
              Filters
            </Button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search courses…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={level}
              onValueChange={(v) => setLevel(v as LevelFilter)}
              className="w-full sm:w-[140px]"
            >
              <SelectItem value="all">All levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </Select>
            <Select value={category} onValueChange={setCategory} className="w-full sm:w-[160px]">
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </Select>
            <Select
              value={progressFilter}
              onValueChange={(v) => setProgressFilter(v as ProgressFilter)}
              className="w-full sm:w-[160px]"
            >
              <SelectItem value="all">All progress</SelectItem>
              <SelectItem value="not_started">Not started</SelectItem>
              <SelectItem value="in_progress">In progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </Select>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-16 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium">No courses match your filters</p>
          <p className="mt-1 text-xs text-muted-foreground">Try adjusting search or filter criteria.</p>
          <Button
            variant="link"
            size="sm"
            className="mt-2"
            onClick={() => {
              setQuery("");
              setLevel("all");
              setCategory("all");
              setProgressFilter("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
