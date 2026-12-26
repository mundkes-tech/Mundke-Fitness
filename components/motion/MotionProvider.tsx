"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * reducedMotion="user": with prefers-reduced-motion on, transform animations
 * jump to their end state and only opacity fades remain. Initial states stay
 * identical on server and client, so there is no hydration mismatch.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
