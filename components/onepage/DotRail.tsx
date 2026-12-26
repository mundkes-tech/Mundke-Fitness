"use client";

import { cn } from "@/lib/cn";
import { useActiveSection } from "@/lib/use-active-section";

/**
 * Desktop only: one dot per section on the right edge, the active one in
 * saffron. Each dot is a real link (44px target) whose label shows on hover
 * and on keyboard focus. Built from the sections really on the page, so a
 * hidden or empty section has no dot. Hidden in reel mode.
 */
export function DotRail() {
  const { sections, active } = useActiveSection();
  if (sections.length < 2) return null;

  return (
    <nav aria-label="Sections" className="reel-hide fixed top-1/2 right-[max(8px,calc(var(--side)/2-22px))] z-40 hidden -translate-y-1/2 lg:block">
      <ol className="flex flex-col items-center">
        {sections.map((section) => {
          const current = section.id === active;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={current ? "location" : undefined}
                className="group relative flex size-11 items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block size-2.5 rounded-full border border-on-dark transition-transform duration-200 ease-snap",
                    current ? "scale-150 bg-accent" : "bg-surface-dark can-hover:group-hover:scale-125",
                  )}
                />
                <span
                  className={cn(
                    "pointer-events-none absolute right-11 rounded-md bg-surface-dark px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-on-dark",
                    "translate-x-1 opacity-0 transition duration-200 ease-snap",
                    "group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                  )}
                >
                  {section.label}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
