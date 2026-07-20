import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const members = [
  { name: "Demo Admin", email: "admin@getero.local", role: "owner", status: "active" },
  { name: "Priya Shah", email: "priya@getero.local", role: "admin", status: "active" },
  { name: "Sam Okonkwo", email: "sam@getero.local", role: "manager", status: "active" },
  { name: "Leah Kim", email: "leah@getero.local", role: "member", status: "invited" },
];

export default function TeamSettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Button asChild variant="ghost" className="mb-2 -ml-3 h-8 px-2 text-muted-foreground">
            <Link href="/settings">← Settings</Link>
          </Button>
          <h1 className="font-display text-2xl font-semibold">Team</h1>
          <p className="text-sm text-muted-foreground">People with access to this workspace.</p>
        </div>
        <Button>Invite member</Button>
      </div>

      <div className="rounded-lg border border-border/80 bg-card/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((m) => (
              <TableRow key={m.email}>
                <TableCell>
                  <div>
                    <p className="font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  </div>
                </TableCell>
                <TableCell className="capitalize">{m.role}</TableCell>
                <TableCell>
                  <Badge variant={m.status === "active" ? "success" : "warning"} className="capitalize">
                    {m.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
