import { ProjectGrid } from "@/components/projects/project-grid";
import { projects } from "@/lib/mock-data";

export default function ProjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Projects</h1>
        <p className="text-sm text-muted-foreground">Delivery portfolio with status and progress.</p>
      </div>
      <ProjectGrid data={projects} />
    </div>
  );
}
