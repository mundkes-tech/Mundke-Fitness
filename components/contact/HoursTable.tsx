"use client";

import { cn } from "@/lib/cn";
import { formatTime, gym, type Weekday } from "@/lib/gym";
import { WEEKDAYS } from "@/lib/time";
import { useGymTime } from "@/lib/use-gym-time";

const dayNames: Record<Weekday, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

/**
 * Opening hours from lib/gym.ts as a plain table. Today (Asia/Kolkata) is
 * highlighted after mount; the "Today" column exists on every row, so the
 * highlight never changes the layout.
 */
export function HoursTable() {
  const now = useGymTime();
  const today = now ? WEEKDAYS[now.day - 1] : null;

  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">Opening hours, India Standard Time</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Hours</th>
        </tr>
      </thead>
      <tbody className="border-t border-rule">
        {gym.hours.map((entry) => {
          const isToday = entry.day === today;
          return (
            <tr key={entry.day} className={cn("border-b border-rule", isToday && "bg-accent text-on-accent")}>
              <th scope="row" className="py-3 pl-3 font-medium">
                <span className="flex items-center gap-3">
                  {dayNames[entry.day]}
                  <span
                    aria-hidden={!isToday}
                    className={cn("text-meta bg-surface-dark px-2 font-semibold text-accent uppercase", !isToday && "invisible")}
                  >
                    Today
                  </span>
                </span>
              </th>
              <td className="tnum py-3 pr-3 text-right">
                {"closed" in entry ? "Closed" : `${formatTime(entry.open)} to ${formatTime(entry.close)}`}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
