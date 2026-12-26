"use client";

import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { startTour, stopTour, useTourRunning } from "@/lib/tour";

/**
 * Small glass button that starts or stops the tour. Hidden with reduced
 * motion (CSS, so the server and first client render match) and in reel mode
 * it stays visible only in the hero, where it is part of the recording.
 */
export function PlayTour({ className, compact = false }: { className?: string; compact?: boolean }) {
  const running = useTourRunning();
  return (
    <button
      type="button"
      onClick={() => (running ? stopTour() : startTour())}
      className={cn(
        "tour-button inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full text-sm font-semibold tracking-wide text-on-dark uppercase",
        compact ? "px-3" : "glass px-5",
        className,
      )}
    >
      {running ? <Pause aria-hidden="true" className="size-4 text-accent" /> : <Play aria-hidden="true" className="size-4 text-accent" />}
      <span className={compact ? "sr-only" : undefined}>{running ? "Stop tour" : "Play tour"}</span>
    </button>
  );
}
