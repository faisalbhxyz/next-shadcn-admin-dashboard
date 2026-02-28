import { CalendarPageClient } from "./_components/calendar-page-client";

export default function CalendarPage() {
  return (
    <div className="@container/main flex flex-col gap-4">
      <h1 className="font-semibold text-2xl">Calendar</h1>
      <CalendarPageClient />
    </div>
  );
}
