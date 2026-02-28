"use client";

import * as React from "react";
import { format } from "date-fns";
import { Plus, Trash2 } from "@/components/icons";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
}

const getToday = () => format(new Date(), "yyyy-MM-dd");

export function CalendarPageClient() {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(new Date());
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => {
    const today = getToday();
    return [
      { id: "1", title: "Team standup", date: today, time: "10:00" },
      { id: "2", title: "Order review", date: today, time: "14:00" },
      { id: "3", title: "Stock check", date: today, time: "16:30" },
    ];
  });
  const [newTitle, setNewTitle] = React.useState("");
  const [newTime, setNewTime] = React.useState("");
  const [addOpen, setAddOpen] = React.useState(false);

  const selectedDateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null;
  const dayEvents = selectedDateStr ? events.filter((e) => e.date === selectedDateStr) : [];

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDateStr || !newTitle.trim()) {
      toast.error("Title required");
      return;
    }
    setEvents((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        title: newTitle.trim(),
        date: selectedDateStr,
        time: newTime.trim() || undefined,
      },
    ]);
    setNewTitle("");
    setNewTime("");
    setAddOpen(false);
    toast.success("Event added");
  };

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    toast.success("Event deleted");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Month</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            showOutsideDays
            className="rounded-md border"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>{selectedDate ? format(selectedDate, "EEEE, MMM d") : "Select a day"}</CardTitle>
          {selectedDateStr && (
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="size-4" />
                  Add
                </Button>
              </DialogTrigger>
              <DialogContent>
                <form onSubmit={handleAddEvent}>
                  <DialogHeader>
                    <DialogTitle>Add event</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Event title"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="time">Time (optional)</Label>
                      <Input
                        id="time"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        placeholder="e.g. 10:00"
                      />
                    </div>
                    <p className="text-muted-foreground text-sm">
                      Date: {selectedDate && format(selectedDate, "PPP")}
                    </p>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Add event</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </CardHeader>
        <CardContent>
          {!selectedDate ? (
            <p className="text-muted-foreground text-sm">Select a day on the calendar.</p>
          ) : dayEvents.length === 0 ? (
            <p className="text-muted-foreground text-sm">No events for this day.</p>
          ) : (
            <ScrollArea className="h-[280px]">
              <ul className="space-y-2">
                {dayEvents
                  .sort((a, b) => (a.time || "").localeCompare(b.time || ""))
                  .map((ev) => (
                    <li
                      key={ev.id}
                      className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2"
                    >
                      <div>
                        <p className="font-medium">{ev.title}</p>
                        {ev.time && <p className="text-muted-foreground text-xs">{ev.time}</p>}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => handleDeleteEvent(ev.id)}
                        aria-label="Delete event"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </li>
                  ))}
              </ul>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

