import { CalendarView } from "@/components/calendar/calendar-view";
import { calendarEvents } from "@/lib/mock-data";

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Calendar</h1>
        <p className="text-sm text-muted-foreground">
          Meetings, deadlines, and reminders across your organization.
        </p>
      </div>
      <CalendarView events={calendarEvents} />
    </div>
  );
}
