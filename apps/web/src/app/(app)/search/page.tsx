import { GlobalSearch } from "@/components/search/global-search";

export default function SearchPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Search</h1>
        <p className="text-sm text-muted-foreground">
          Find customers, deals, projects, courses, files, and more across Getero.
        </p>
      </div>
      <GlobalSearch />
    </div>
  );
}
