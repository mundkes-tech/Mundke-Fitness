import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "dark" | "surface" | "light" | "accent";
type Edge = "none" | "top" | "bottom" | "both";

const variants: Record<Variant, string> = {
  dark: "bg-surface-dark text-on-dark",
  surface: "bg-surface-dark-alt text-on-dark",
  light: "bg-surface-light text-ink",
  accent: "bg-accent text-on-accent",
};

type SectionProps = {
  variant?: Variant;
  /** Diagonal clip-path edge; overlaps the neighbouring section by --slant. */
  edge?: Edge;
  id?: string;
  labelledBy?: string;
  className?: string;
  /**
   * A top-level section of the one page: at least one screen tall, listed in
   * the dot rail and dock (lib/sections.ts gives the label), and the target of
   * its #id. Default true when an id is given.
   */
  screen?: boolean;
  /** Its data is missing: it shows the quiet "not available" message and gets no dot or dock item. */
  empty?: boolean;
  children: ReactNode;
};

export function Section({ variant = "dark", edge = "none", id, labelledBy, className, screen = Boolean(id), empty = false, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-edge={edge}
      data-section={screen ? "" : undefined}
      data-section-empty={screen && empty ? "" : undefined}
      data-surface={variant === "light" || variant === "accent" ? variant : "dark"}
      className={cn("section", screen && "screen", variants[variant], className)}
    >
      {children}
    </section>
  );
}
