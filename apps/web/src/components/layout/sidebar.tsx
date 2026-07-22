"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronLeft,
  CreditCard,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Search,
  Settings,
  Sparkles,
  Users,
  UsersRound,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { OrgSwitcher } from "@/components/layout/org-switcher";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const nav = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Operations",
    items: [
      { href: "/crm", label: "CRM", icon: Briefcase },
      { href: "/hr", label: "HR", icon: Users },
      { href: "/projects", label: "Projects", icon: FolderKanban },
      { href: "/education", label: "Education", icon: BookOpen },
    ],
  },
  {
    label: "Workspace",
    items: [
      { href: "/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/files", label: "Files", icon: FileText },
      { href: "/search", label: "Search", icon: Search },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/ai", label: "AI Assistant", icon: Sparkles },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/reports", label: "Reports", icon: BarChart3 },
      { href: "/workflows", label: "Workflows", icon: Workflow },
    ],
  },
  {
    label: "Admin",
    items: [
      { href: "/billing", label: "Billing", icon: CreditCard },
      { href: "/settings/organization", label: "Organization", icon: Building2 },
      { href: "/settings/team", label: "Team", icon: UsersRound },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <aside
      className={cn(
        "relative flex h-full flex-col border-r border-border/80 bg-card/40 backdrop-blur-md transition-[width] duration-300",
        sidebarCollapsed ? "w-[72px]" : "w-64",
        className,
      )}
    >
      <div className="flex h-16 items-center justify-between gap-2 px-3">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5 overflow-hidden">
          <motion.span
            layout
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-teal-600 font-display text-sm font-bold text-white shadow-glow"
          >
            G
          </motion.span>
          {!sidebarCollapsed && (
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className="truncate font-display text-lg font-semibold tracking-tight"
            >
              Getero
            </motion.span>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="hidden h-8 w-8 shrink-0 lg:inline-flex"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft className={cn("transition-transform", sidebarCollapsed && "rotate-180")} />
        </Button>
      </div>

      <div className="px-3 pb-3">
        <OrgSwitcher collapsed={sidebarCollapsed} />
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-2 py-3">
        <nav className="space-y-5">
          {nav.map((group) => (
            <div key={group.label}>
              {!sidebarCollapsed && (
                <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {group.label}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "group relative flex items-center gap-3 rounded-md px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                          active && "bg-teal-600/15 text-teal-200 hover:bg-teal-600/20 hover:text-teal-100",
                          sidebarCollapsed && "justify-center px-0",
                        )}
                        title={sidebarCollapsed ? item.label : undefined}
                      >
                        {active && (
                          <motion.span
                            layoutId="nav-active"
                            className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-teal-400"
                          />
                        )}
                        <Icon className="h-4 w-4 shrink-0" />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </ScrollArea>
    </aside>
  );
}

export { nav as appNav };
