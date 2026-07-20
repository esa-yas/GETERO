import Link from "next/link";
import { CourseGrid } from "@/components/education/course-grid";
import { KpiCards } from "@/components/analytics/kpi-cards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { courses } from "@/lib/mock-data";

export default function EducationPage() {
  const avgCompletion = Math.round(
    courses.reduce((sum, c) => sum + c.completionRate, 0) / courses.length,
  );
  const enrolled = courses.reduce((sum, c) => sum + c.enrolled, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Education</h1>
          <p className="text-sm text-muted-foreground">
            Learning paths, courses, and completion across your organization.
          </p>
        </div>
        <Button asChild>
          <Link href="/education/courses">Browse catalog</Link>
        </Button>
      </div>

      <KpiCards
        metrics={[
          { label: "Courses", value: String(courses.length), delta: "2 new", trend: "up" },
          { label: "Enrolled learners", value: String(enrolled), delta: "+48", trend: "up" },
          { label: "Avg completion", value: `${avgCompletion}%`, delta: "+3.2%", trend: "up" },
          { label: "AI tutor sessions", value: "1.2k", delta: "+18%", trend: "up" },
        ]}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Featured courses</CardTitle>
          <Link href="/education/courses" className="text-sm text-teal-300 hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          <CourseGrid data={courses.slice(0, 3)} />
        </CardContent>
      </Card>
    </div>
  );
}
