"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { easeSnap } from "./ease";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds. Use small steps (0.06 to 0.12) to stagger siblings. */
  delay?: number;
};

/** Rises and fades in once when scrolled into view. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: easeSnap, delay }}
    >
      {children}
    </motion.div>
  );
}
