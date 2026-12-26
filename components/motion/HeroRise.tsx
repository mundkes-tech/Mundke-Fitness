import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The hero's entrance: a CSS animation (globals.css, .hero-rise) instead of a
 * framer reveal, so it starts on first paint rather than after hydration and
 * the hero text is the early largest paint. Only runs under html.js (set by the
 * head script before paint); without JavaScript the content is simply shown.
 */
export function HeroRise({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <div className={cn("hero-rise", className)} style={{ "--d": `${delay}s` } as CSSProperties}>
      {children}
    </div>
  );
}
