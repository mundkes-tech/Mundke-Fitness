"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { useMotionOk } from "@/lib/use-motion-ok";
import { cn } from "@/lib/cn";

/**
 * Gentle parallax for a photo: it moves a few percent against the scroll
 * (transform only). The frame is slightly taller than its box so no edge ever
 * shows. Off with reduced motion (switched after mount, so the server and
 * first client render match).
 */
export function Parallax({ children, className, range = 6 }: { children: ReactNode; className?: string; range?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useMotionOk();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${range}%`, `${range}%`]);

  return (
    <div ref={ref} className={cn("absolute inset-0 overflow-hidden", className)}>
      <motion.div className="absolute inset-x-0 -inset-y-[8%]" style={{ y: on ? y : 0 }}>
        {children}
      </motion.div>
    </div>
  );
}
