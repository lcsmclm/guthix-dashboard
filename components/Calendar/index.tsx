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
  const [showCalendars, setShowCalendars] = useState(false);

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

      setStatus(`Connected`);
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
    <div className="flex flex-col gap-2">
      <div className="flex gap-4">
        <div className="w-full border border-dashed pb-0 p-4">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next today",
              right: "title",
            }}
            events={fullCalendarEvents}
            height="auto"
            eventDisplay="block"
            dayMaxEvents={8}
            nowIndicator
            eventTimeFormat={{
              hour: "numeric",
              minute: "2-digit",
              meridiem: "short",
            }}
          />
        </div>

        <div className="border-dashed border p-2 block w-sm max-w-[380px]">
          <h2 className="text-md text-secondary mb-4 p-2 pb-0">
            Upcoming ({events.length})
          </h2>

          <div className="flex flex-col h-full max-h-[400px] overflow-y-auto">
            {events.map((event, index) => {
              const start = event.start?.dateTime || event.start?.date;

              const end = event.end?.dateTime || event.end?.date;

              const allDay = Boolean(event.start?.date);

              return (
                <div
                  key={`${event.calendarId}-${event.id}`}
                  className={`${index === events.length - 1 ? "border-b" : ""} flex items-center gap-4 border-t border-dashed border-stone p-2 py-1`}
                >
                  <div
                    className="h-10 w-0.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: event.calendarColor || "#3788d8",
                    }}
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">
                      {event.summary || "Untitled event"}
                    </p>

                    <p className="text-xs opacity-60">{event.calendarName}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xs">
                      {new Date(start!).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>

                    <p className="text-2xs opacity-60">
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
      </div>
      <div className="flex justify-between items-start ">
        <div className="flex w-full gap-4">
          <div>
            <p className="leading-none opacity-50 text-xs p-1">{status}</p>
          </div>

          {!isConnected && (
            <a
              href="/api/google"
              className="border flex-shrink-0 h-auto text-xs px-2 py-1"
            >
              Connect Google Calendar
            </a>
          )}
        </div>
        <div className="flex-shrink-1 w-full px-2 text-right">
          <h2
            className="text-xs cursor-pointer opacity-50"
            onClick={() => setShowCalendars(!showCalendars)}
          >
            Calendars ({calendars.length})
          </h2>

          {showCalendars && (
            <div className="flex gap-2 flex-wrap mt-4 justify-end">
              {calendars.map((calendar) => (
                <div
                  key={calendar.id}
                  className="flex items-center flex-shrink-0 gap-2 text-xs border-stone"
                >
                  <div
                    className="h-1 w-1 rounded-full"
                    style={{
                      backgroundColor: calendar.backgroundColor || "#3788d8",
                    }}
                  />

                  <span>{calendar.summary}</span>

                  <span className="text-xs opacity-50">
                    {calendar.accessRole}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
