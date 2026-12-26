"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Slow light behind glass: two soft radial washes (saffron and light green),
 * one on phones. They drift with transform only, pause while off screen
 * (data-paused) and do not move at all with reduced motion (globals.css).
 * Never blurred with a filter: the softness is in the gradient itself.
 */
export function Blobs({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.removeAttribute("data-paused");
      else el.setAttribute("data-paused", "");
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" data-paused="" className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      {/* Phones: lower, behind the glass panel, so it never sits under plain muted text. */}
      <span className="blob blob-saffron top-[58%] left-[30%] size-[min(70vw,46rem)] md:top-[8%] md:left-[52%]" />
      <span className="blob blob-green top-[45%] left-[-12%] size-[min(80vw,52rem)]" />
    </div>
  );
}
