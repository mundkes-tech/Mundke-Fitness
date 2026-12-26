"use client";

import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * reducedMotion="user": with prefers-reduced-motion on, transform animations
 * jump to their end state and only opacity fades remain. Initial states stay
 * identical on server and client, so there is no hydration mismatch.
 * LazyMotion with domAnimation: components use the light `m.*` (no layout or
 * drag code in the page bundle). `strict` throws if a full `motion.*` slips in.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
