import { NotificationsList } from "@/components/notifications/notifications-list";
import { notifications } from "@/lib/mock-data";

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">
          Mentions, system events, and alerts across your workspace.
        </p>
      </div>
      <NotificationsList data={notifications} />
    </div>
  );
}
