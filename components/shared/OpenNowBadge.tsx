"use client";

import { cn } from "@/lib/cn";
import { gym } from "@/lib/gym";
import { getOpenState } from "@/lib/time";
import { useGymTime } from "@/lib/use-gym-time";

/**
 * Open-now state in Asia/Kolkata time. Server HTML shows a neutral label and
 * the real state fills in after mount. One fixed-height line on its own row,
 * so the change never moves anything.
 */
export function OpenNowBadge({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const now = useGymTime();
  const state = now ? getOpenState(gym.hours, now) : null;

  return (
    <p
      className={cn(
        "text-meta inline-flex h-11 items-center gap-3 border px-4 font-semibold whitespace-nowrap uppercase",
        tone === "dark" ? "border-line-dark bg-surface-dark text-on-dark" : "border-line-light text-ink",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-2.5 shrink-0",
          state?.open ? (tone === "dark" ? "bg-accent" : "bg-surface-dark") : tone === "dark" ? "border border-field" : "border border-ink",
        )}
      />
      <span className="tnum">{state ? state.label : "Hours in India Standard Time"}</span>
    </p>
  );
}
