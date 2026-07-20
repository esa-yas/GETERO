"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Course } from "@/types";

export function CourseGrid({ data }: { data: Course[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {data.map((course) => (
        <Link key={course.id} href={`/education/courses/${course.id}`}>
          <Card className="h-full transition-colors hover:border-teal-700/40">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{course.title}</CardTitle>
                <Badge variant="outline" className="capitalize shrink-0">
                  {course.level}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>{course.category}</p>
              <div className="flex justify-between">
                <span>{course.durationHours}h</span>
                <span>{course.enrolled} enrolled</span>
              </div>
              <p className="text-teal-300">{course.completionRate}% completion</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
