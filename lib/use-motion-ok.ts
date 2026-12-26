"use client";

import { useEffect, useState } from "react";

/**
 * True unless the visitor prefers reduced motion. Starts true on the server
 * and the first client render (identical markup, no hydration mismatch) and
 * is corrected right after mount.
 */
export function useMotionOk(): boolean {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setOk(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return ok;
}
