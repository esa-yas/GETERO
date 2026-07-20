import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { projects } from "@/lib/mock-data";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  if (!project) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button asChild variant="ghost" className="mb-2 -ml-3 h-8 px-2 text-muted-foreground">
            <Link href="/projects">← Projects</Link>
          </Button>
          <h1 className="font-display text-2xl font-semibold">{project.name}</h1>
          <p className="text-sm text-muted-foreground">
            Owned by {project.owner} · due {project.dueDate}
          </p>
        </div>
        <Badge className="capitalize">{project.status.replace("_", " ")}</Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Progress</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-3xl font-semibold">{project.progress}%</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Team</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-3xl font-semibold">{project.members}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Due date</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-2xl font-semibold">{project.dueDate}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workstreams</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Discovery & requirements — complete</p>
          <p>• Implementation sprints — in progress</p>
          <p>• Stakeholder UAT — queued</p>
          <p>• Launch readiness — not started</p>
        </CardContent>
      </Card>
    </div>
  );
}
