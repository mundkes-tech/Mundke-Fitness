"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useMotionOk } from "@/lib/use-motion-ok";

/**
 * A vertical timeline whose line draws as you scroll through it (scaleY,
 * transform only) over a faint full-length rule. With reduced motion the line
 * is simply complete.
 */
export function DrawLine({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.4 });

  return (
    <div ref={ref} className={`relative ${className ?? ""}`}>
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-0.5 bg-line-light" />
      <motion.span
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-0 w-0.5 origin-top bg-ink"
        style={{ scaleY: motionOk ? scaleY : 1 }}
      />
      {children}
    </div>
  );
}
