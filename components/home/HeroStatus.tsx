"use client";

import { CountUp } from "@/components/onepage/CountUp";
import { cn } from "@/lib/cn";
import { gym } from "@/lib/gym";
import { getOpenState, getTodayHours } from "@/lib/time";
import { useGymTime } from "@/lib/use-gym-time";

/**
 * Hero glass panel: today's hours and the open-now state in Asia/Kolkata time,
 * plus the number of days a week the gym opens (counted up from the hours in
 * config, a real number). Server HTML shows neutral defaults; values fill in
 * after mount. Each value reserves its line, so the panel never changes height.
 */
export function HeroStatus() {
  const now = useGymTime();
  const state = now ? getOpenState(gym.hours, now) : null;
  const daysOpen = gym.hours.filter((entry) => !("closed" in entry)).length;

  return (
    <div data-surface="dark" className="glass relative rounded-2xl p-5 text-on-dark md:p-6">
      <p className="text-meta flex items-center justify-between gap-3 font-semibold text-fg-muted uppercase">
        Today at the gym
        <span className="tnum">IST</span>
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-rule pt-4">
        <div className="col-span-2">
          <dt className="text-meta text-fg-muted uppercase">Hours</dt>
          <dd className="tnum display mt-1 min-h-[1.1em] text-[clamp(1.75rem,2.4vw,2.25rem)] leading-[1.1] whitespace-nowrap">
            {now ? getTodayHours(gym.hours, now) : <a href="#contact" className="underline underline-offset-4">See hours</a>}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-meta text-fg-muted uppercase">Status</dt>
          <dd className="mt-1 flex min-h-[1.5em] items-start gap-2 font-medium">
            <span
              aria-hidden="true"
              className={cn("mt-[0.45em] inline-block size-2.5 shrink-0", state?.open ? "bg-accent-green-on-dark" : "border border-field")}
            />
            {state ? state.label : "Times shown in IST"}
          </dd>
        </div>
        <div className="flex flex-col gap-1 border-t border-rule pt-4">
          <dt className="text-meta text-fg-muted uppercase">Open</dt>
          <dd className="font-medium">
            <CountUp value={daysOpen} className="display tnum numeral-gradient text-[2.25rem] leading-none" /> days a week
          </dd>
        </div>
        <div className="flex flex-col gap-1 border-t border-rule pt-4">
          <dt className="text-meta text-fg-muted uppercase">Location</dt>
          <dd className="font-medium">{gym.location.text}</dd>
        </div>
      </dl>
    </div>
  );
}
