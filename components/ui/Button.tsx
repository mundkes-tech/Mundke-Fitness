"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const MotionLink = motion.create(Link);

type Variant = "accent" | "dark" | "outline" | "outlineDark";

/* Colour never transitions: the hover fill is a pseudo-element wiping in with transform. */
const variants: Record<Variant, string> = {
  accent: "bg-accent text-on-accent before:bg-surface-light",
  dark: "bg-surface-dark text-on-dark before:bg-panel-dark",
  outline: "border border-field text-fg before:bg-panel",
  /* For accent and light surfaces. */
  outlineDark: "border-2 border-ink text-ink before:bg-surface-light",
};

type CommonProps = {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  /** Show the arrow icon. */
  arrow?: boolean;
  /** Optional leading icon (decorative). */
  icon?: ReactNode;
};

type ButtonProps =
  | (CommonProps & { href: string; onClick?: never; external?: boolean; "data-hash"?: string })
  | (CommonProps & { href?: never; onClick: () => void; external?: never; "data-hash"?: never; type?: "button" | "submit" });

function canMagnetise(): boolean {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Snap-hover button with a magnetic pull on desktop pointers. */
export function Button({ children, variant = "accent", className, arrow = true, icon, ...rest }: ButtonProps) {
  const rect = useRef<DOMRect | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 22, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 22, mass: 0.4 });

  const handlers = {
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      rect.current = canMagnetise() ? event.currentTarget.getBoundingClientRect() : null;
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const r = rect.current;
      if (!r) return;
      x.set((event.clientX - (r.left + r.width / 2)) * 0.22);
      y.set((event.clientY - (r.top + r.height / 2)) * 0.32);
    },
    onPointerLeave: () => {
      rect.current = null;
      x.set(0);
      y.set(0);
    },
  };

  const classes = cn(
    "group relative isolate inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden px-6",
    "display text-lg tracking-[0.04em] whitespace-nowrap",
    "before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0",
    "before:transition-transform before:duration-200 before:ease-snap hover:before:scale-y-100",
    variants[variant],
    className,
  );

  const content = (
    <>
      {icon ? <span aria-hidden="true" className="-ml-1 inline-flex">{icon}</span> : null}
      <span>{children}</span>
      {arrow ? (
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 transition-transform duration-200 ease-snap group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={2.25}
        />
      ) : null}
    </>
  );

  if (rest.href !== undefined) {
    const externalProps = rest.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
    // In-page links stay plain anchors: HashNav scrolls and applies hints (and they work without JS).
    if (rest.href.startsWith("#")) {
      return (
        <motion.a href={rest.href} data-hash={rest["data-hash"]} className={classes} style={{ x: springX, y: springY }} {...handlers}>
          {content}
        </motion.a>
      );
    }
    return (
      <MotionLink href={rest.href} className={classes} style={{ x: springX, y: springY }} {...externalProps} {...handlers}>
        {content}
      </MotionLink>
    );
  }

  return (
    <motion.button type={rest.type ?? "button"} onClick={rest.onClick} className={classes} style={{ x: springX, y: springY }} {...handlers}>
      {content}
    </motion.button>
  );
}
