import { useMemo, useSyncExternalStore } from "react";
import { getZonedTime, type ZonedTime } from "@/lib/time";

/*
 * Current minute in the gym's time zone, for client components.
 * The server snapshot is null, so the server HTML and the hydration pass render
 * the neutral default; the real time fills in right after mount (no mismatch).
 */

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => listeners.forEach((notify) => notify()), 20_000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

const currentMinute = () => Math.floor(Date.now() / 60_000);
const serverMinute = () => null;

/** Current minute (epoch minutes) on the client; null on the server and during hydration. */
export function useCurrentMinute(): number | null {
  return useSyncExternalStore(subscribe, currentMinute, serverMinute);
}

export function useGymTime(): ZonedTime | null {
  const minute = useCurrentMinute();
  return useMemo(() => (minute === null ? null : getZonedTime(new Date(minute * 60_000))), [minute]);
}
