import { getLenis } from "@/lib/scroll-lock";

/**
 * Scrolls to the top of an element. Sections clear the fixed top bar with
 * their own top padding, so a section lands flush with the top of the screen
 * (a clean frame for screen recordings). Lenis when it runs, otherwise native;
 * instant when the visitor prefers reduced motion.
 */
export function scrollToElement(el: HTMLElement, { duration }: { duration?: number } = {}): void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSection = el.matches("[data-section]");
  const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
  const offset = isSection ? 0 : -(header + 16);
  const lenis = getLenis();
  if (lenis && !reduced) {
    lenis.scrollTo(el, { offset, duration: duration ?? 1.1 });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}
