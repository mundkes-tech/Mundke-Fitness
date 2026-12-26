"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { registerLenis } from "@/lib/scroll-lock";

/** Lenis smooth scrolling, off whenever the visitor prefers reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const stop = () => {
      lenis?.destroy();
      lenis = null;
      registerLenis(null);
    };
    const sync = () => {
      if (query.matches) {
        stop();
      } else if (!lenis) {
        lenis = new Lenis({ autoRaf: true });
        registerLenis(lenis);
      }
    };

    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return null;
}
