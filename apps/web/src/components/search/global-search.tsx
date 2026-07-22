"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  BookOpen,
  FileText,
  FolderKanban,
  Search as SearchIcon,
  Target,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  courses,
  customers,
  files,
  leads,
  pipelineDeals,
  projects,
} from "@/lib/mock-data";

type Hit = {
  type: string;
  id: string;
  title: string;
  subtitle: string;
  href: string;
  Icon: typeof Briefcase;
};

function buildIndex(): Hit[] {
  return [
    ...customers.map((c) => ({
      type: "Customer",
      id: c.id,
      title: c.name,
      subtitle: `${c.company} · ${c.status}`,
      href: "/crm/customers",
      Icon: Briefcase,
    })),
    ...leads.map((l) => ({
      type: "Lead",
      id: l.id,
      title: l.name,
      subtitle: `${l.company} · ${l.stage}`,
      href: "/crm/leads",
      Icon: Target,
    })),
    ...pipelineDeals.map((d) => ({
      type: "Deal",
      id: d.id,
      title: d.title,
      subtitle: `${d.company} · ${d.stage}`,
      href: "/crm/pipeline",
      Icon: Target,
    })),
    ...projects.map((p) => ({
      type: "Project",
      id: p.id,
      title: p.name,
      subtitle: `${p.owner} · ${p.status}`,
      href: `/projects/${p.id}`,
      Icon: FolderKanban,
    })),
    ...courses.map((c) => ({
      type: "Course",
      id: c.id,
      title: c.title,
      subtitle: `${c.category} · ${c.level}`,
      href: `/education/courses/${c.id}`,
      Icon: BookOpen,
    })),
    ...files.map((f) => ({
      type: "File",
      id: f.id,
      title: f.name,
      subtitle: `${f.owner} · ${f.kind}`,
      href: "/files",
      Icon: FileText,
    })),
  ];
}

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const index = useMemo(buildIndex, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return index.filter(
      (hit) =>
        hit.title.toLowerCase().includes(q) || hit.subtitle.toLowerCase().includes(q),
    );
  }, [index, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Hit[]>();
    for (const hit of results) {
      const list = map.get(hit.type) ?? [];
      list.push(hit);
      map.set(hit.type, list);
    }
    return Array.from(map.entries());
  }, [results]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <SearchIcon className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type to search everything…"
          className="h-12 pl-11 text-base"
        />
      </div>

      {query.trim() && (
        <p className="text-sm text-muted-foreground">
          {results.length} result{results.length === 1 ? "" : "s"} for &ldquo;{query}&rdquo;
        </p>
      )}

      {!query.trim() && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <Users className="h-8 w-8 text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground">
              Start typing to search across all modules.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-5">
        {grouped.map(([type, hits]) => (
          <div key={type}>
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {type} ({hits.length})
            </p>
            <div className="divide-y divide-border/60 rounded-lg border border-border/80 bg-card/60">
              {hits.map((hit) => (
                <Link
                  key={`${hit.type}-${hit.id}`}
                  href={hit.href}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/60"
                >
                  <hit.Icon className="h-4 w-4 shrink-0 text-teal-300" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{hit.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{hit.subtitle}</p>
                  </div>
                  <Badge variant="secondary">{hit.type}</Badge>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
