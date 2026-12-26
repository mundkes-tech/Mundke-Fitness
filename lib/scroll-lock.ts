import type Lenis from "lenis";

/**
 * Reference-counted scroll lock shared by overlays (mobile menu).
 * Pauses Lenis as well as native scrolling, and always restores both.
 */

let lenis: Lenis | null = null;
let locks = 0;

export function registerLenis(instance: Lenis | null): void {
  lenis = instance;
  if (instance && locks > 0) instance.stop();
}

export function lockScroll(): void {
  locks += 1;
  if (locks === 1) {
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
  }
}

export function unlockScroll(): void {
  locks = Math.max(0, locks - 1);
  if (locks === 0) {
    document.documentElement.style.overflow = "";
    lenis?.start();
  }
}

/** The running Lenis instance, or null (reduced motion, or before mount). */
export function getLenis(): Lenis | null {
  return lenis;
}
