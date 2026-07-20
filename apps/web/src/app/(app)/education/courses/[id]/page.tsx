import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { courses } from "@/lib/mock-data";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = courses.find((c) => c.id === id);
  if (!course) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button asChild variant="ghost" className="mb-2 -ml-3 h-8 px-2 text-muted-foreground">
            <Link href="/education/courses">← Courses</Link>
          </Button>
          <h1 className="font-display text-2xl font-semibold">{course.title}</h1>
          <p className="text-sm text-muted-foreground">
            {course.category} · {course.durationHours} hours
          </p>
        </div>
        <Badge variant="outline" className="capitalize">
          {course.level}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Enrolled</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-3xl font-semibold">{course.enrolled}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Completion</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-3xl font-semibold text-teal-300">
            {course.completionRate}%
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Duration</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-3xl font-semibold">
            {course.durationHours}h
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Syllabus preview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. Orientation & learning outcomes</p>
          <p>2. Core concepts with workspace examples</p>
          <p>3. Applied exercises in Getero modules</p>
          <p>4. Assessment & certificate criteria</p>
        </CardContent>
      </Card>
    </div>
  );
}
