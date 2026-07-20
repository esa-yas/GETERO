import Link from "next/link";
import { CourseGrid } from "@/components/education/course-grid";
import { Button } from "@/components/ui/button";
import { courses } from "@/lib/mock-data";

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Button asChild variant="ghost" className="mb-2 -ml-3 h-8 px-2 text-muted-foreground">
            <Link href="/education">← Education</Link>
          </Button>
          <h1 className="font-display text-2xl font-semibold">Course catalog</h1>
          <p className="text-sm text-muted-foreground">
            Browse and assign learning content across teams.
          </p>
        </div>
      </div>
      <CourseGrid data={courses} />
    </div>
  );
}
