"use client";

import { CalendarCheck, Dumbbell, ListChecks, Salad, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { DOCK_ITEMS, type SectionId } from "@/lib/sections";
import { useActiveSection } from "@/lib/use-active-section";
import { PlayTour } from "./PlayTour";

const ICONS: Partial<Record<SectionId, LucideIcon>> = {
  programmes: Dumbbell,
  plans: ListChecks,
  diet: Salad,
  trial: CalendarCheck,
};

/**
 * Phones and tablets: a glass dock at the bottom with four sections and the
 * tour button; the current section is marked with a saffron bar and
 * aria-current. The page reserves its height (--dock-h, see globals.css), so
 * the dock never covers the last lines of content or the footer. Items whose
 * section is missing are left out once the page is known. Hidden in reel mode.
 */
export function Dock() {
  const { sections, active } = useActiveSection();
  const present = new Set(sections.map((s) => s.id));
  const items = DOCK_ITEMS.filter((item) => sections.length === 0 || present.has(item.id));

  return (
    <nav
      aria-label="Quick links"
      className="reel-hide fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(10px,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="glass-strong mx-auto flex h-16 max-w-md items-stretch rounded-2xl px-1">
        <ul className="flex flex-1 items-stretch">
          {items.map((item) => {
            const Icon = ICONS[item.id];
            const current = item.id === active;
            return (
              <li key={item.id} className="flex-1">
                <a
                  href={`#${item.id}`}
                  aria-current={current ? "location" : undefined}
                  className="focus-inset relative flex h-full min-w-11 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold tracking-wide text-on-dark uppercase"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-0 h-[3px] w-8 origin-center rounded-full bg-accent transition-transform duration-200 ease-snap",
                      current ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                  {Icon ? <Icon aria-hidden="true" className={cn("size-5", current ? "text-accent" : "text-muted-on-dark")} /> : null}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center border-l border-on-dark/15 pl-1">
          <PlayTour compact />
        </div>
      </div>
    </nav>
  );
}
