"use client";

import { useCallback, useEffect, useState } from "react";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";

type Calendar = {
  id: string;
  summary: string;
  backgroundColor?: string;
  accessRole?: string;
};

type CalendarEvent = {
  id: string;
  summary?: string;
  start?: {
    dateTime?: string;
    date?: string;
  };
  end?: {
    dateTime?: string;
    date?: string;
  };
  calendarId: string;
  calendarName: string;
  calendarColor?: string;
};

export default function GoogleCalendar() {
  const [status, setStatus] = useState("Loading...");
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const loadCalendar = useCallback(async () => {
    try {
      const response = await fetch("/api/google", {
        method: "POST",
        cache: "no-store",
      });

      if (response.status === 401) {
        setIsConnected(false);
        setStatus("Not connected");
        return;
      }

      if (!response.ok) {
        throw new Error("Calendar request failed");
      }

      const data = await response.json();

      setCalendars(data.calendars);
      setEvents(data.events);
      setIsConnected(true);

      setStatus(`Connected — ${data.events.length} upcoming events`);
    } catch (error) {
      console.error(error);
      setStatus("Calendar refresh failed");
    }
  }, []);

  useEffect(() => {
    loadCalendar();

    const interval = window.setInterval(loadCalendar, 10_000);

    return () => window.clearInterval(interval);
  }, [loadCalendar]);

  const fullCalendarEvents = events.map((event) => ({
    id: `${event.calendarId}-${event.id}`,
    title: event.summary || "Untitled event",
    start: event.start?.dateTime || event.start?.date,
    end: event.end?.dateTime || event.end?.date,
    allDay: Boolean(event.start?.date),
    backgroundColor: event.calendarColor || "#3788d8",
    borderColor: event.calendarColor || "#3788d8",
    extendedProps: {
      calendarName: event.calendarName,
    },
  }));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xl">Google Calendar</p>
          <h1 className="text-[3rem] leading-none">{status}</h1>
        </div>

        {!isConnected && (
          <a
            href="/api/google"
            className="border border-[var(--accent)] px-4 py-2"
          >
            Connect Google Calendar
          </a>
        )}
      </div>

      <div className="border border-[var(--accent)] p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={fullCalendarEvents}
          height="auto"
          eventDisplay="block"
          dayMaxEvents={4}
          nowIndicator
          eventTimeFormat={{
            hour: "numeric",
            minute: "2-digit",
            meridiem: "short",
          }}
        />
      </div>

      <div>
        <h2 className="text-2xl mb-4">Upcoming Events ({events.length})</h2>

        <div className="flex flex-col gap-3">
          {events.map((event) => {
            const start = event.start?.dateTime || event.start?.date;

            const end = event.end?.dateTime || event.end?.date;

            const allDay = Boolean(event.start?.date);

            return (
              <div
                key={`${event.calendarId}-${event.id}`}
                className="flex items-center gap-4 border border-[var(--accent)] p-4"
              >
                <div
                  className="h-10 w-1 rounded-full shrink-0"
                  style={{
                    backgroundColor: event.calendarColor || "#3788d8",
                  }}
                />

                <div className="flex-1 min-w-0">
                  <p className="text-lg font-medium truncate">
                    {event.summary || "Untitled event"}
                  </p>

                  <p className="text-sm opacity-60">{event.calendarName}</p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm">
                    {new Date(start!).toLocaleDateString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>

                  <p className="text-sm opacity-60">
                    {allDay
                      ? "All day"
                      : `${new Date(start!).toLocaleTimeString(undefined, {
                          hour: "numeric",
                          minute: "2-digit",
                        })} – ${new Date(end!).toLocaleTimeString(undefined, {
                          hour: "numeric",
                          minute: "2-digit",
                        })}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="text-2xl mb-4">Calendars ({calendars.length})</h2>

        <div className="flex flex-col gap-2">
          {calendars.map((calendar) => (
            <div
              key={calendar.id}
              className="flex items-center gap-3 border border-[var(--accent)] p-3"
            >
              <div
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: calendar.backgroundColor || "#3788d8",
                }}
              />

              <span>{calendar.summary}</span>

              <span className="text-sm opacity-50">{calendar.accessRole}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
