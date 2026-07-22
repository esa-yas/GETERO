import { FilesBrowser } from "@/components/files/files-browser";
import { files } from "@/lib/mock-data";

export default function FilesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Files</h1>
        <p className="text-sm text-muted-foreground">
          Secure document storage with organization-wide sharing.
        </p>
      </div>
      <FilesBrowser data={files} />
    </div>
  );
}
