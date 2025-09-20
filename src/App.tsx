import { useState, useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
} from "date-fns";

// Types
interface CalendarEvent {
  id: string;
  title: string;
  dateISO: string; // yyyy-MM-dd
}
type EventsMap = Record<string, CalendarEvent[]>;

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<EventsMap>({});

  // Compute visible days for current month
  const visibleDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 0 }); // Sun
    const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  // Helpers
  const addEvent = (date: Date, title: string) => {
    const key = format(date, "yyyy-MM-dd");
    const newEvent: CalendarEvent = {
      id: crypto.randomUUID(),
      title,
      dateISO: key,
    };
    setEvents((prev) => ({
      ...prev,
      [key]: [...(prev[key] || []), newEvent],
    }));
  };

  const handleAddEvent = (date: Date) => {
    const title = window.prompt("Event title?");
    if (title) addEvent(date, title);
  };

  // Navigation
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const today = () => setCurrentDate(new Date());

  console.log("render", currentDate, events);
  console.table("objectskeysevents",Object.keys(events))
  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <button onClick={prevMonth}>◀</button>
        <h2>{format(currentDate, "MMMM yyyy")}</h2>
        <button onClick={nextMonth}>▶</button>
        <button onClick={today}>Today</button>
      </div>

      {/* Weekday row */}
      <div className="weekdays">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="weekday">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid">
        {visibleDays.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const dayEvents = events[key] || [];
          return (
            <div
              key={key}
              className={`cell ${
                !isSameMonth(day, currentDate) ? "faded" : ""
              } ${isToday(day) ? "today" : ""}`}
              onClick={() => handleAddEvent(day)}
            >
              <div className="date">{format(day, "d")}</div>
              {dayEvents.length > 0 && (
                <ul className="events">
                  {dayEvents.map((ev) => (
                    <li key={ev.id}>{ev.title}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
