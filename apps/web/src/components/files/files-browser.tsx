"use client";

import { useMemo, useState } from "react";
import {
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  Presentation,
  Search,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatBytes, formatDate } from "@/lib/utils";
import type { FileItem } from "@/types";

const kindIcon = {
  folder: Folder,
  document: FileText,
  spreadsheet: FileSpreadsheet,
  pdf: FileText,
  image: FileImage,
  archive: FileArchive,
  presentation: Presentation,
} as const;

const kindColor = {
  folder: "text-amber-300",
  document: "text-sky-300",
  spreadsheet: "text-emerald-300",
  pdf: "text-rose-300",
  image: "text-violet-300",
  archive: "text-orange-300",
  presentation: "text-teal-300",
} as const;

export function FilesBrowser({ data }: { data: FileItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (f) => f.name.toLowerCase().includes(q) || f.owner.toLowerCase().includes(q),
    );
  }, [data, query]);

  const totalBytes = data.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files and folders…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {data.length} items · {formatBytes(totalBytes)}
          </span>
          <Button size="sm">
            <Upload className="h-4 w-4" />
            Upload
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-border/80 bg-card/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Modified</TableHead>
              <TableHead>Visibility</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((file) => {
              const Icon = kindIcon[file.kind];
              return (
                <TableRow key={file.id} className="cursor-pointer">
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 shrink-0 ${kindColor[file.kind]}`} />
                      <span className="font-medium">{file.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{file.owner}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {file.kind === "folder" ? "—" : formatBytes(file.size)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(file.updatedAt)}</TableCell>
                  <TableCell>
                    <Badge variant={file.shared ? "success" : "secondary"}>
                      {file.shared ? "Shared" : "Private"}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
