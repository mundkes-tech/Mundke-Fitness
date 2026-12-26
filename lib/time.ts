import { formatTime, type OpeningDay, type Weekday } from "@/lib/gym";

/** Opening-hours logic runs in the gym's time zone, whatever the visitor's device says. */
export const GYM_TIME_ZONE = "Asia/Kolkata";

export const WEEKDAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MINUTES_PER_DAY = 24 * 60;

/** 1 = Monday ... 7 = Sunday, plus minutes since midnight, in the gym's time zone. */
export type ZonedTime = { day: number; minutes: number };

export function getZonedTime(date: Date, timeZone = GYM_TIME_ZONE): ZonedTime {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    day: WEEKDAYS.indexOf(value("weekday") as Weekday) + 1,
    minutes: Number(value("hour")) * 60 + Number(value("minute")),
  };
}

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Wraps 0 -> 7 and 8 -> 1. */
function wrapDay(day: number): number {
  return ((day - 1 + 7) % 7) + 1;
}

/** Opening interval of a day in minutes; closing past midnight runs over 1440. */
function intervalFor(hours: OpeningDay[], day: number): { start: number; end: number } | null {
  const entry = hours.find((item) => item.day === WEEKDAYS[day - 1]);
  if (!entry || "closed" in entry) return null;
  const start = toMinutes(entry.open);
  let end = toMinutes(entry.close);
  if (end <= start) end += MINUTES_PER_DAY;
  return { start, end };
}

export function getTodayHours(hours: OpeningDay[], now: ZonedTime): string {
  const entry = hours.find((item) => item.day === WEEKDAYS[now.day - 1]);
  if (!entry || "closed" in entry) return "Closed today";
  return `${formatTime(entry.open)} to ${formatTime(entry.close)}`;
}

export type OpenState = { open: boolean; label: string };

export function getOpenState(hours: OpeningDay[], now: ZonedTime): OpenState {
  const today = intervalFor(hours, now.day);
  if (today && now.minutes >= today.start && now.minutes < today.end) {
    return { open: true, label: `Open now, closes ${formatTime(minutesToTime(today.end))}` };
  }

  // Still inside yesterday's opening that runs past midnight.
  const yesterday = intervalFor(hours, wrapDay(now.day - 1));
  if (yesterday && yesterday.end > MINUTES_PER_DAY && now.minutes < yesterday.end - MINUTES_PER_DAY) {
    return { open: true, label: `Open now, closes ${formatTime(minutesToTime(yesterday.end))}` };
  }

  if (today && now.minutes < today.start) {
    return { open: false, label: `Closed, opens ${formatTime(minutesToTime(today.start))}` };
  }
  for (let offset = 1; offset <= 7; offset += 1) {
    const day = wrapDay(now.day + offset);
    const next = intervalFor(hours, day);
    if (next) {
      const when = offset === 1 ? "tomorrow" : WEEKDAYS[day - 1];
      return { open: false, label: `Closed, opens ${when} ${formatTime(minutesToTime(next.start))}` };
    }
  }
  return { open: false, label: "Closed" };
}

function minutesToTime(minutes: number): string {
  const wrapped = minutes % MINUTES_PER_DAY;
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
}
