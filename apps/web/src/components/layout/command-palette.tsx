"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useDebounce } from "@/hooks/use-debounce";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  getRecentSearchSuggestions,
  searchIndex,
  type SearchIndexEntry,
} from "@/lib/search-index";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

export function CommandPalette() {
  const router = useRouter();
  const { commandOpen, setCommandOpen } = useUiStore();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 150);
  const [recentIds, setRecentIds] = useLocalStorage<string[]>("getero.recentSearch", []);
  const inputRef = useRef<HTMLInputElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const suggestions = useMemo(() => getRecentSearchSuggestions(), []);
  const groups = useMemo(() => searchIndex(debouncedQuery, 20), [debouncedQuery]);

  const flatResults = useMemo(
    () => groups.flatMap((g) => g.hits),
    [groups],
  );

  const displayItems: SearchIndexEntry[] = debouncedQuery.trim()
    ? flatResults
    : suggestions;

  useEffect(() => {
    setActiveIndex(0);
  }, [debouncedQuery, commandOpen]);

  useEffect(() => {
    if (commandOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 0);
      return () => window.clearTimeout(timer);
    }
    setQuery("");
    return undefined;
  }, [commandOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, setCommandOpen]);

  const navigate = useCallback(
    (entry: SearchIndexEntry) => {
      setRecentIds((prev) => {
        const next = [entry.id, ...prev.filter((id) => id !== entry.id)].slice(0, 8);
        return next;
      });
      setCommandOpen(false);
      router.push(entry.href);
    },
    [router, setCommandOpen, setRecentIds],
  );

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, displayItems.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && displayItems[activeIndex]) {
      e.preventDefault();
      navigate(displayItems[activeIndex]!);
    }
  }

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Command palette</DialogTitle>
          <DialogDescription>Search modules, records, and navigation</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 border-b border-border/80 px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search customers, deals, files, pages…"
            className="h-12 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
          <kbd className="hidden rounded border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">
            ESC
          </kbd>
        </div>

        <div className="max-h-[min(420px,60vh)] overflow-y-auto p-2">
          {!debouncedQuery.trim() && (
            <p className="px-2 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Quick navigation
            </p>
          )}

          {debouncedQuery.trim() && flatResults.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No results for &ldquo;{debouncedQuery}&rdquo;
            </p>
          )}

          {(debouncedQuery.trim() ? groups : [{ type: "Navigation" as const, hits: suggestions }]).map(
            ({ type, hits }) =>
              hits.length > 0 ? (
                <div key={type} className="mb-2">
                  {debouncedQuery.trim() ? (
                    <p className="px-2 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                      {type}
                    </p>
                  ) : null}
                  <ul className="space-y-0.5">
                    {hits.map((hit) => {
                      const globalIndex = displayItems.findIndex((d) => d.id === hit.id);
                      const active = globalIndex === activeIndex;
                      return (
                        <li key={hit.id}>
                          <button
                            type="button"
                            onClick={() => navigate(hit)}
                            onMouseEnter={() => setActiveIndex(globalIndex)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors",
                              active ? "bg-teal-950/40 text-foreground" : "hover:bg-secondary/60",
                            )}
                          >
                            <hit.Icon className="h-4 w-4 shrink-0 text-teal-300" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">{hit.title}</p>
                              <p className="truncate text-xs text-muted-foreground">{hit.subtitle}</p>
                            </div>
                            <Badge variant="secondary" className="shrink-0">
                              {hit.type}
                            </Badge>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null,
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border/80 px-4 py-2 text-[11px] text-muted-foreground">
          <span>{recentIds.length > 0 ? `${recentIds.length} recent searches saved` : "Tip: try “Harbor” or “invoice”"}</span>
          <span className="hidden sm:inline">
            <kbd className="rounded border border-border/70 px-1">↑↓</kbd> navigate ·{" "}
            <kbd className="rounded border border-border/70 px-1">↵</kbd> open
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
